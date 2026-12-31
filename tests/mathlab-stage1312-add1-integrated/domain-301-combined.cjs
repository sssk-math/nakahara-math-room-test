const path=require('path'),fs=require('fs');
const dir=path.resolve(process.argv[2]||'stage1312add1/candidate/mathlab');
const A=require(dir+'/122301_mathlab.js'),L=require(dir+'/mathlab_linear.js');
const gcd=(a,b)=>b?gcd(b,a%b):Math.abs(a);
function rat(a,b){const g=gcd(a,b);return[a/g,b/g]}
function int(v){return{kind:'integer',digits:String(Math.abs(v))}}
function vr(v){return{kind:'variable',name:v}}
function bin(op,left,right,style){return{kind:'binary',op,left,right,...(op==='*'?{multiplicationStyle:style||'explicit'}:{})}}
function mAst(n,v){return Math.abs(n)===1?vr(v):bin('*',int(n),vr(v),'implicit')}
function addAst(ms,cs,d,v,firstVariable){let a=firstVariable?ms:cs,b=firstVariable?cs:ms;let ta=firstVariable?mAst(a,v):int(a),tb=firstVariable?int(b):mAst(b,v);if(a<0)ta={kind:'unary',op:'-',child:ta};return{kind:'fraction',numerator:bin(b<0?'-':'+',ta,tb),denominator:int(d)}}
function count(n){switch(n.kind){case'integer':return n.digits.length;case'decimal':return n.whole.length+1+n.fractional.length;case'variable':return 1;case'unary':return 1+count(n.child);case'group':return 2+count(n.child);case'fraction':return 1+count(n.numerator)+count(n.denominator);case'binary':return (n.multiplicationStyle==='implicit'?0:1)+count(n.left)+count(n.right);default:throw Error(n.kind)}}
const val=(cap)=>Array.from({length:cap*2+1},(_,j)=>j-cap).filter(Boolean);

// Independent rational oracle: evaluate parsed expression at x=0 and x=1.
// AST parsing remains the actual product parser, arithmetic is independent.
const abs=x=>x<0n?-x:x, bg=(a,b)=>{a=abs(a);b=abs(b);while(b){const t=a%b;a=b;b=t}return a};
function R(n,d=1n){if(!d)throw Error('div0');if(d<0n){n=-n;d=-d}const g=bg(n,d);return [n/g,d/g]}
const P=(a,b)=>R(a[0]*b[1]+b[0]*a[1],a[1]*b[1]),M=(a,b)=>R(a[0]*b[0],a[1]*b[1]),D=(a,b)=>R(a[0]*b[1],a[1]*b[0]),N=a=>[-a[0],a[1]];
function independently(n,z){
 switch(n.kind){
 case 'integer':return R(BigInt(n.digits));
 case 'decimal':return R(BigInt(n.whole+n.fractional),10n**BigInt(n.fractional.length));
 case 'variable':return R(BigInt(z));
 case 'group':return independently(n.child,z);
 case 'unary':{const a=independently(n.child,z);return n.op==='-'?N(a):a}
 case 'fraction':return D(independently(n.numerator,z),independently(n.denominator,z));
 case 'binary':{const a=independently(n.left,z),b=independently(n.right,z);return n.op==='+'?P(a,b):n.op==='-'?P(a,N(b)):n.op==='*'?M(a,b):D(a,b)}
 default:throw Error(n.kind);
 }}
const same=(a,b)=>a[0]===b[0]&&a[1]===b[1];
function exact(n,q){const a=q.answer.coefficient.map(BigInt),b=q.answer.constant.map(BigInt);return same(independently(n,0),b)&&same(independently(n,1),P(a,b))}
function numerator(m,n,v){return (m===1?v:m===-1?'-'+v:m+v)+(n>0?'+':'')+n}
function combined(q){const [a,ad]=q.answer.coefficient,[b,bd]=q.answer.constant;if(!a||!b)return null;const d=ad*bd/gcd(ad,bd);if(d===1)return null;return '('+numerator(a*d/ad,b*d/bd,q.variable)+')/('+d+')'}

let stats={};const shard=Number(process.env.SHARD_INDEX||0),shards=Number(process.env.SHARD_COUNT||1);let ordinal=0,executed=0;
function model(q,phase,w){const stat=stats[phase]??={eligible:0,judgedModels:0,maxModel:null,maxFinal:null,maxExpression:null,errors:0,examples:[],stageCounts:{}};stat.eligible++;stat.oracleOK??=0;stat.t2??={pass:0,failed:0};stat.singleFinal??={pass:0,failed:0};stat.lcm??={pass:0,failed:0};stat.nonLCM??={pass:0,failed:0};
 const ctx={question:q,mode:'practice',roundNumber:1,phase:null,forceTarget:null,acceptedSteps:[],acceptedStageSteps:[],reachedStage:0,currentStage:1,input:''};
 const update=(field,n,text,result,previous)=>{if(!stat[field]||stat[field].nodes<n)stat[field]={nodes:n,text,q,w,result,previous:previous.slice()}};
 const err=e=>{stat.errors++;if(stat.examples.length<5)stat.examples.push(e)};
 update('maxExpression',count(q.expression),A.getQuestionLabel(q),'expression',[]);
 if(!exact(q.expression,q))err({q,w,error:'independent question oracle'});
 const fresh={...ctx,mode:'exam'};
 const alt=combined(q);
 if(alt){const r=A.judgeInput({...fresh,input:alt});if(r.result==='correct'&&exact(L.parseInput(alt,q.variable),q))stat.singleFinal.pass++;else{stat.singleFinal.failed++;err({q,alt,r,error:'single final'})}}
 if(q.id==='9'){
  const [m1,n1,d1,m2,n2,d2,out]=w,LCD=d1*d2/gcd(d1,d2);
  for(const [D,bucket] of [[LCD,'lcm'], ...(LCD!==d1*d2?[[d1*d2,'nonLCM']]:[])]){
   const expr='('+numerator(m1*D/d1,n1*D/d1,q.variable)+')/('+D+')'+(out===1?'+':'-')+'('+numerator(m2*D/d2,n2*D/d2,q.variable)+')/('+D+')';
   const r=A.judgeInput({...fresh,input:expr}),target=bucket==='lcm'?'intermediate':'pending';
   if(r.result===target&&exact(L.parseInput(expr,q.variable),q))stat[bucket].pass++;else{stat[bucket].failed++;err({q,expr,r,error:bucket})}
  }
 }
 for(let j=0;j<8;j++){
   let t,model;
   try{t=A.getForcedStage(ctx);model=A.getForcedModel({...ctx,forceTarget:t});const verdict=A.judgeInput({...ctx,input:model}),parsed=L.parseInput(model,q.variable),nodes=count(parsed);
    if(exact(parsed,q))stat.oracleOK++;else err({q,model,t,error:'independent math mismatch'});
    if(j===0&&t!=='final'){
      const bad=model.replace(/\d+/,x=>x+'×1×1');
      const r=A.judgeInput({...fresh,input:bad});
      if(bad!==model&&r.result==='incorrect'&&exact(L.parseInput(bad,q.variable),q))stat.t2.pass++;else{stat.t2.failed++;err({q,model,bad,r,error:'unnecessary unit'})}
    }
    if(t==='final'){update('maxFinal',nodes,model,verdict.result,ctx.acceptedSteps);if(verdict.result!=='correct')err({q,model,t,verdict});return;}
    if(verdict.result!=='intermediate'){err({q,model,t,verdict});return}
    update('maxModel',nodes,model,verdict.result,ctx.acceptedSteps);stat.judgedModels++;stat.stageCounts[j+1]=(stat.stageCounts[j+1]||0)+1;
    ctx.acceptedSteps.push(model);ctx.acceptedStageSteps.push({input:model,stage:verdict.stage});ctx.reachedStage=verdict.stage;ctx.currentStage=verdict.stage+1;
   }catch(e){err({q,model,t,error:String(e)});return}
 }
 err({q,error:'loop'});
}
for(const id of [8,9])for(let d1=2;d1<=9;d1++)for(let d2=2;d2<=9;d2++){
 if(d1*d2>9||((id===8)!==(d1===d2)))continue;
 let c1=Math.floor(9/d2),c2=Math.floor(9/d1);
 for(const m1 of val(c1))for(const n1 of val(c1))for(const m2 of val(c2))for(const n2 of val(c2))for(const out of [1,-1]){
  if(gcd(gcd(m1,n1),d1)>1||gcd(gcd(m2,n2),d2)>1)continue;
  const coeff=rat(m1*d2+out*m2*d1,d1*d2),constant=rat(n1*d2+out*n2*d1,d1*d2);
  if([coeff,constant].some(([n,d])=>Math.abs(n)>30||d>36))continue;
  for(const a of [true,false])for(const b of [true,false]){
    const v='x',q={type:'linear',number:1,id:String(id),variable:v,expression:bin(out===1?'+':'-',addAst(m1,n1,d1,v,a),addAst(m2,n2,d2,v,b)),answer:{variable:v,coefficient:coeff,constant},attrs:{rangeStage:1}};
    if(ordinal++%shards===shard){model(q,id,[m1,n1,d1,m2,n2,d2,out,a,b]);if(++executed%2000===0)console.error('domain progress',shard,executed);}
  }
 }
}
console.log(JSON.stringify(stats,null,2));if(Object.values(stats).some(x=>x.errors))process.exitCode=1
