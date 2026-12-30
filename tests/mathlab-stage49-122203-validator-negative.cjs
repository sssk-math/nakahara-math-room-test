'use strict';
const path=require('path'),fs=require('fs'),A=require('assert'),crypto=require('crypto');
const Module=require('module');
const base=path.resolve(process.env.MATHLAB_ROOT||(fs.existsSync(path.resolve(__dirname,'../mathlab/122203_mathlab.js'))?path.resolve(__dirname,'../mathlab'):fs.existsSync(path.resolve('stage49-root/repo/mathlab/122203_mathlab.js'))?'stage49-root/repo/mathlab':'stage48-root/repo/mathlab'));
const L=require(base+'/mathlab_linear'),E=require(base+'/mathlab_engine'),product=base+'/122203_mathlab.js',formal=fs.existsSync(product)&&process.env.PROVISIONAL!=='1';
const G=formal?require(product):require('../stage49-gen/work/generator')(E,L);
let V;
if(formal){
 // Public set verifier is obtained from actual immutable formal export.
 // A separate test-only in-memory module exposes its private reader; no
 // product file is edited and no public runtime helper is added.
 const raw=fs.readFileSync(product,'utf8'),before='validate:make122203Validator().validate',after='validate:make122203Validator().validate,__testReadOne:make122203Validator().readOne';
 A.equal(raw.split(before).length,2);
 const mod=new Module(product,module);mod.filename=product;mod.paths=Module._nodeModulePaths(base);mod._compile(raw.replace(before,after),product);
 A(!Object.prototype.hasOwnProperty.call(G,'__testReadOne'));V={validate:G.validate,readOne:mod.exports.__testReadOne}
}else V=require('./validator')();
const sourceSHA=crypto.createHash('sha256').update(fs.readFileSync(formal?product:path.resolve('stage49-gen/work/generator.js'))).digest('hex');
const tests=[],clone=x=>JSON.parse(JSON.stringify(x));
function t(name,f){try{f();tests.push({name,ok:true})}catch(e){tests.push({name,ok:false,message:e.message})}}
function sample(expression,id,st=3,num=1){
 const answer=L.evaluate(expression,'x');return {type:'linear',number:num,id:String(id),variable:'x',expression,answer,attrs:{}}
}
const int=n=>({kind:'integer',digits:String(Math.abs(n))}),u=x=>({kind:'unary',op:'-',child:x}), group=x=>({kind:'group',child:x}),var_=()=>({kind:'variable',name:'x'}),bin=(op,left,right,style)=>({kind:'binary',op,left,right,...(op==='*'?{multiplicationStyle:style||'explicit'}:{})}),mono=n=>{let y=Math.abs(n)===1?var_():bin('*',int(n),var_(),'implicit');return n<0?u(y):y},f=(n,d)=>({kind:'fraction',numerator:n,denominator:int(d)}),poly=(a,b,letterFirst=true)=>letterFirst?bin(b<0?'-':'+',mono(a),int(b)):bin(a<0?'-':'+',b<0?u(int(b)):int(b),mono(Math.abs(a))),scale=(a,b,d,n,m=1,o='*',left=false,first=true)=>{const p=d===1?group(poly(a,b,first)):f(poly(a,b,first),d),num=m===1?int(n):f(int(n),m),k=n<0?group(u(num)):num;return left?bin(o,k,p,d===1?'implicit':'explicit'):bin(o,p,k)};
function valid(id,expression,st=3){return V.readOne(sample(expression,id,st),1,st)}
function invalid(name,id,expression,st=3){t(name,()=>{A.throws(()=>valid(id,expression,st))})}
t('D1 each term reduction but whole not',()=>{const q=valid(0,scale(2,3,4,2),1);A(q.D1);A.equal(q.answerClass,1)});
t('D1 integerization',()=>{const q=valid(0,scale(2,3,3,3),1);A(q.D1);A.equal(q.answerClass,0)});
t('D1 none when gcd all 1',()=>{const q=valid(0,scale(1,1,5,2),1);A(!q.D1);A.equal(q.answerClass,2)});
t('D1 common denominator final reduction without individual reduction',()=>{const q=valid(12,bin('+',scale(1,1,1,2,1,'/'),scale(1,1,1,2,1,'/')));A(q.D1);A.equal(q.answerClass,0)});
t('E08 +− allowed practice',()=>A.equal(valid(8,bin('-',bin('+',scale(2,-5,1,3,1,'*',true),mono(4)),int(7)),2).relation,'mixed'));
t('E08 −+ allowed practice',()=>A.equal(valid(8,bin('+',bin('-',scale(2,-5,1,3,1,'*',true),mono(4)),int(7)),2).relation,'mixed'));
t('E09 ID11 M single',()=>A.equal(valid(11,bin('+',scale(6,-9,1,3,1,'/'),mono(4)),2).single,'M'));
t('E09 ID11 N single',()=>A.equal(valid(11,bin('+',scale(6,-9,1,3,1,'/'),int(4)),2).single,'N'));
t('fractional monomial cancellation type',()=>{let q=valid(11,bin('-',scale(2,1,1,2,1,'/'),mono(1)));A.equal(q.answerClass,2);A.equal(q.cancel,1)});
t('node order and variable-normalized identity same',()=>A.equal(valid(0,scale(2,3,5,2),3).key,valid(2,scale(2,3,5,2,1,'*',true),3).key));
t('NM group order normalized same',()=>A.equal(valid(0,scale(2,3,5,2),3).key,valid(0,scale(2,3,5,2,1,'*',false,false),3).key));
t('outer relation actual subtraction vs negative scalar differs',()=>A.notEqual(valid(10,bin('-',scale(2,3,1,2,1,'*',true),scale(3,4,1,3,1,'*',true))).key,valid(9,bin('+',scale(2,3,1,2,1,'*',true),scale(3,4,1,-3,1,'*',true))).key));
invalid('whole unreduced original fraction',0,scale(2,4,6,2),1);
invalid('S1 negative first numerator',1,scale(-2,3,5,-2),1);
invalid('S1 N first numerator',0,scale(2,3,5,2,1,'*',false,false),1);
invalid('S1 fraction scalar',0,scale(2,3,5,2,3),1);
invalid('S2 scalar right',6,bin('+',scale(2,3,1,2),mono(4)),2);
invalid('S2 singleton before group',6,bin('+',mono(4),scale(2,3,1,2,1,'*',true)),2);
invalid('plus scalar 1 forbidden',0,scale(2,3,5,1),3);
invalid('integer scalar beyond 9 S3',0,scale(2,3,5,10),3);
invalid('integer scalar beyond 12 S4',0,scale(2,3,5,13),4);
invalid('unreduced fractional scalar',0,scale(2,3,5,2,4),3);
invalid('denominator 10 S3',0,scale(2,3,10,2),3);
invalid('coefficient >12 S3',0,scale(13,3,5,2),3);
invalid('ID orientation forged',2,scale(2,3,5,2),3);
invalid('ID6 wrong singleton',6,bin('+',scale(2,3,1,2,1,'*',true),int(3)),3);
invalid('ID8 one singleton',8,bin('+',scale(2,3,1,2,1,'*',true),int(3)),3);
invalid('ID9 wrong outer subtraction',9,bin('-',scale(2,3,1,2,1,'*',true),scale(3,4,1,2,1,'*',true)),3);
invalid('ID12 mixed operation',12,bin('+',scale(2,3,1,2,1,'*',true),scale(3,4,1,2,1,'/')),3);
const req={material:'122203',mode:'practice',phase:1,seed:E.practiceSeed(G.metadata,1),count:100,previous:[]},set=G.generate(req);t('valid official practice stage1',()=>A(V.validate(req,set).ok));
function bad(name,mut){t(name,()=>{const a=clone(req),b=clone(set);mut(a,b);A.equal(V.validate(a,b).ok,false)})}
bad('wrong answer numerator',(r,s)=>s.questions[0].answer.coefficient[0]++);
bad('nonreduced answer',(r,s)=>{let a=s.questions[0].answer.coefficient;a[0]*=2;a[1]*=2});
bad('forged attrs',(r,s)=>s.questions[0].attrs.fake=true);
bad('forged ID',(r,s)=>s.questions[0].id='14');
bad('invalid number',(r,s)=>s.questions[0].number=200);
bad('wrong phase count',(r,s)=>r.count=99);
bad('wrong practice seed',(r,s)=>{r.seed='wrong';s.seed='wrong'});
bad('wrong gen version',(r,s)=>s.generationVersion=2);
bad('forged plan',(r,s)=>s.plan.fake=true);
bad('math duplicate in block',(r,s)=>s.questions[1]={...clone(s.questions[0]),number:2});
bad('fixed stage letter count',(r,s)=>{const q=s.questions.find(q=>q.variable!=='x');const str=JSON.stringify(q).replaceAll('"name":"'+q.variable+'"','"name":"x"').replaceAll('"variable":"'+q.variable+'"','"variable":"x"');s.questions[q.number-1]=JSON.parse(str)});
bad('block order swapped',(r,s)=>[s.questions[0],s.questions[5]]=[{...s.questions[5],number:1},{...s.questions[0],number:6}]);
for(const p of ['early','late']){
 const r={material:'122203',mode:'exam',phase:p,count:p==='early'?6:5,seed:'validator-neg-'+p,previous:[]};const s=G.generate(r);t('valid exam '+p,()=>A(V.validate(r,s).ok));
 t('wrong exam order '+p,()=>{const z=clone(s),a=z.questions[0],b=z.questions[z.questions.length-1];z.questions[0]={...b,number:1};z.questions[z.questions.length-1]={...a,number:z.questions.length};A.equal(V.validate(r,z).ok,false)});
 t('wrong exam history '+p,()=>A.equal(V.validate({...r,previous:[s.questions[0]]},s).ok,false));
}
t('forged late seed with unchanged otherwise valid fixed allocation',()=>{const r={material:'122203',mode:'exam',phase:'late',count:5,seed:'validator-neg-late',previous:[]},z=G.generate(r);let k=0,found=false;for(;k<100;k++){const seed='draw-forgery-'+k,rr={...r,seed},ss={...z,seed};const v=V.validate(rr,ss);if(!v.ok&&v.errors[0].detail==='E-LATE-DRAW-SEED'){found=true;break}}A(found)});
const r={formal,sourceSHA,tests,pass:tests.filter(x=>x.ok).length,total:tests.length};if(process.env.NEGATIVE_OUT)fs.writeFileSync(process.env.NEGATIVE_OUT,JSON.stringify(r,null,2));else if(fs.existsSync('stage49-validator'))fs.writeFileSync('stage49-validator/negative-result.json',JSON.stringify(r,null,2));console.log({pass:r.pass,total:r.total,fail:tests.filter(x=>!x.ok)});if(r.pass!==r.total)process.exitCode=1;
