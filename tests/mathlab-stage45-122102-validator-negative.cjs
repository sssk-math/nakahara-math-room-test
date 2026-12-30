'use strict';
const A=require('node:assert/strict'),{test}=require('node:test');
const E=require('../mathlab/mathlab_engine.js'),M=require('../mathlab/122102_mathlab.js'),meta=M.metadata,copy=x=>structuredClone(x);
const integer=n=>({kind:'integer',digits:String(Math.abs(n))}),letter=v=>({kind:'variable',name:v});
const atom=(k,n,d,v)=>{let a=d===1?integer(n):{kind:'fraction',numerator:integer(n),denominator:integer(d)};let t=k==='M'?(Math.abs(n)===1&&d===1?letter(v):{kind:'binary',op:'*',left:a,right:letter(v),multiplicationStyle:'implicit'}):a;return n<0?{kind:'group',child:{kind:'unary',op:'-',child:t}}:t};
const gcd=(a,b)=>{a=Math.abs(a);b=Math.abs(b);while(b){[a,b]=[b,a%b]}return a};
const add=([a,b],[c,d])=>{let n=a*d+c*b,m=b*d,g=gcd(n,m);return[n/g,m/g]};
function Q(number,id,terms,v='x'){
 let expression,m=[0,1],n=[0,1];for(let i=0;i<terms.length;i++){const[k,o,a,d]=terms[i],x=atom(k,a,d,v);expression=i?{kind:'binary',op:o===1?'+':'-',left:expression,right:x}:x;if(k==='M')m=add(m,[o*a,d]);else n=add(n,[o*a,d])}
 return{type:'linear',number,id:String(id),variable:v,expression,answer:{variable:v,coefficient:m,constant:n},attrs:{}};
}
function fixture(){
 // Independently retained approved 122102 preflight early set, represented
 // as exact AST; no product generator/validator helper is used.
 const spec=[
 [4,[['M',1,1,4],['M',-1,2,9]]],[7,[['M',1,-3,4],['M',-1,-8,7]]],
 [6,[['M',1,-4,5],['M',-1,1,5]]],[3,[['M',1,-3,7],['M',1,-7,1]]],
 [2,[['M',1,-5,8],['M',1,4,1]]],[5,[['M',1,4,9],['M',-1,-8,3]]],
 [8,[['M',1,-3,8],['M',-1,7,6],['M',1,1,1]]],[8,[['M',1,-5,6],['M',-1,-9,2],['M',-1,-7,3]]]
 ];
 const r={material:'122102',mode:'exam',phase:'early',seed:'e'.repeat(32),count:8,previous:[]};
 const s={material:r.material,mode:r.mode,phase:r.phase,seed:r.seed,generationVersion:1,problemSetId:'122102-main',questions:spec.map(([id,t],i)=>Q(i+1,id,t)),plan:{drawId:1,drawForm:null}};
 return[r,s];
}
function reject(name,code,mutate){test(name,()=>{let[r,s]=fixture();let valid=M.validate(r,s);A(valid.ok,JSON.stringify(valid.errors));mutate(r,s);const bad=M.validate(r,s);A.equal(bad.ok,false);A(bad.errors.some(e=>e.code===code),JSON.stringify(bad.errors))})}
test('positive approved prior AST fixture, previous overlap allowed as objective',()=>{
 let[r,s]=fixture();A(M.validate(r,s).ok);r.previous=copy(s.questions);const v=M.validate(r,s);A(v.ok,JSON.stringify(v.errors));A.equal(v.metrics.previousOverlap,8);
 A.equal(v.metrics.fractionCount,15);A.equal(v.metrics.properCount,10);
});
reject('V01 wrong original ID','ID',(r,s)=>s.questions[0].id='5');
reject('V02 forged attrs','ATTRS',(r,s)=>s.questions[0].attrs={main:1});
reject('V03 wrong coefficient','ANSWER',(r,s)=>s.questions[0].answer.coefficient=[2,36]);
reject('V04 wrong constant','ANSWER',(r,s)=>s.questions[0].answer.constant=[1,1]);
reject('V05 unreduced answer mathematically equal','ANSWER',(r,s)=>s.questions[0].answer.coefficient=[2,72]);
reject('V06 zero numerator','OPERAND',(r,s)=>s.questions[0].expression.left.left.numerator.digits='0');
reject('V07 zero denominator','OPERAND',(r,s)=>s.questions[0].expression.left.left.denominator.digits='0');
reject('V08 denominator one fractional form','FRACTION',(r,s)=>s.questions[0].expression.left.left.denominator.digits='1');
reject('V09 negative denominator','OPERAND',(r,s)=>s.questions[0].expression.left.left.denominator={kind:'unary',op:'-',child:integer(4)});
reject('V10 reducible original','UNREDUCED',(r,s)=>s.questions[0]=Q(1,4,[['M',1,2,4],['M',-1,2,9]]));
reject('V11 improper original > numerator cap','RANGE',(r,s)=>s.questions[0]=Q(1,4,[['M',1,10,3],['M',-1,2,9]]));
reject('V12 denominator cap','RANGE',(r,s)=>s.questions[0]=Q(1,4,[['M',1,1,10],['M',-1,2,9]]));
reject('V13 integer cap','RANGE',(r,s)=>s.questions[0]=Q(1,4,[['M',1,10,1],['M',-1,2,9]]));
reject('V14 same-kind LCM cap','LCM',(r,s)=>s.questions[0]=Q(1,4,[['M',1,1,7],['M',-1,2,9]]));
reject('V15 scaled numerator cap','SCALED_NUMERATOR',(r,s)=>s.questions[6]=Q(7,8,[['M',1,9,1],['M',1,1,4],['M',-1,2,9]]));
reject('V16 scaled signed sum cap','SCALED_SUM',(r,s)=>s.questions[6]=Q(7,8,[['M',1,9,1],['M',1,8,1],['M',1,1,9]]));
reject('V17 singleton fractional N does not make a fractional calculation','FRACTION_REQUIRED',(r,s)=>s.questions[6]=Q(7,9,[['M',1,3,1],['N',1,1,2],['M',-1,5,1]]));
reject('V18 all integer operands forbidden','FRACTION_REQUIRED',(r,s)=>s.questions[0]=Q(1,4,[['M',1,7,1],['M',-1,3,1]]));
reject('V19 wrong variable in expression','FORM',(r,s)=>s.questions[0].expression.left.right.name='a');
reject('V20 exam letter a invalid','LETTER',(r,s)=>s.questions[0]=Q(1,4,[['M',1,1,4],['M',-1,2,9]],'a'));
reject('V21 explicit multiplication not coefficient separation','FORM',(r,s)=>s.questions[0].expression.left.multiplicationStyle='explicit');
reject('V22 fraction numerator with sum forbidden','OPERAND',(r,s)=>s.questions[0].expression.left.left.numerator={kind:'binary',op:'+',left:integer(1),right:integer(2)});
reject('V23 fraction numerator with variable forbidden','OPERAND',(r,s)=>s.questions[0].expression.left.left.numerator=letter('x'));
reject('V24 explicit coefficient one','FORM',(r,s)=>s.questions[0].expression.left.left=integer(1));
reject('V25 positive parenthesis','FORM',(r,s)=>s.questions[0].expression.left={kind:'group',child:s.questions[0].expression.left});
reject('V26 multigroup parenthesis','FORM',(r,s)=>s.questions[0].expression={kind:'group',child:s.questions[0].expression});
reject('V27 unknown layout','ID',(r,s)=>s.questions[0]=Q(1,4,[['M',1,1,4],['N',-1,2,9]]));
reject('V28 wrong main denominator distribution','E-CLASS',(r,s)=>s.questions[0]=Q(1,4,[['M',1,1,4],['M',-1,3,4]]));
reject('V29 wrong term×fraction distribution','E-TF',(r,s)=>s.questions[0]=Q(1,4,[['M',1,2,1],['M',-1,1,4]]));
reject('V30 wrong proper/improper quotas','E-FRACTION-KIND',(r,s)=>s.questions[0]=Q(1,4,[['M',1,5,4],['M',-1,2,9]]));
reject('V31 wrong effective signs','E-SIGN',(r,s)=>s.questions[6]=Q(7,8,[['M',1,1,8],['M',1,2,3],['M',1,1,1]]));
reject('V32 missing ±1 answer','E-SPECIAL',(r,s)=>s.questions[2]=Q(3,6,[['M',1,-3,5],['M',-1,1,5]]));
reject('V33 duplicate within exam','E-DUP',(r,s)=>{s.questions[7]=copy(s.questions[6]);s.questions[7].number=8});
reject('V34 duplicated history rejected','E-HISTORY-DUP',(r,s)=>{r.previous=copy(s.questions);r.previous[7]=copy(r.previous[6]);r.previous[7].number=8});
reject('V35 incomplete history','HISTORY',(r,s)=>r.previous=[copy(s.questions[0])]);
reject('V36 forged omitted ID draw','PLAN-DRAW',(r,s)=>s.plan.drawId=2);
reject('V37 invalid plan extra key','PLAN',(r,s)=>s.plan.zeroTarget=0);
reject('V38 wrong generationVersion','ENVELOPE',(r,s)=>s.generationVersion=2);
reject('V39 wrong problemSetId','ENVELOPE',(r,s)=>s.problemSetId='old');
reject('V40 wrong question count','ENVELOPE',(r,s)=>s.questions.pop());
reject('V41 decimal input prohibited','OPERAND',(r,s)=>s.questions[0].expression.left.left={kind:'decimal',whole:'1',fractional:'5'});
test('identity: letter/order normalized, education distinction and total sign reversal retained',()=>{
 const a=Q(1,1,[['M',1,3,4],['M',1,-1,3]]),b=Q(1,2,[['M',1,-1,3],['M',1,3,4]],'a'),c=Q(1,4,[['M',1,3,4],['M',-1,1,3]]),d=Q(1,2,[['M',1,-3,4],['M',1,1,3]]);
 A.equal(M.getQuestionIdentity(a),M.getQuestionIdentity(b));A.notEqual(M.getQuestionIdentity(a),M.getQuestionIdentity(c));A.notEqual(M.getQuestionIdentity(a),M.getQuestionIdentity(d));
});
test('formal production five stages, exact history, ID11/ID12 cross quotas, order',async()=>{
 let previous=[];
 for(let phase=1;phase<=5;phase++){
  const r={material:'122102',mode:'practice',phase,count:100,seed:E.practiceSeed(meta,phase),previous:copy(previous)},g=await E.execute(r,M);A(g.ok,JSON.stringify(g));const s=g.set;A(M.validate(r,s).ok);
  const wrong=copy(s);wrong.questions[0].attrs={main:5};A(M.validate(r,wrong).errors.some(e=>e.code==='ATTRS'));
  const fake=copy(s),fakeR=copy(r);fake.seed=fakeR.seed='noncanonical-practice-seed';A(M.validate(fakeR,fake).errors.some(e=>e.code==='SEED'));
  if(phase===1){
   const z=copy(s);z.questions[0]=Q(1,0,[['M',1,1,4],['M',1,1,3]]);z.questions[4]=Q(5,0,[['M',1,1,3],['M',1,1,3]]);A(M.validate(r,z).errors.some(e=>e.code==='P-DIFFICULTY'));
  }
  if(phase===2){
   const fracCount=n=>n?.kind==='fraction'?1:sumChildren(n);function sumChildren(n){return n&&typeof n==='object'?['child','left','right','numerator','denominator'].reduce((a,k)=>a+fracCount(n[k]),0):0}
   const z=copy(s),j=z.questions.findIndex(q=>q.id==='11'&&fracCount(q.expression)>1),old=z.questions[j];A(j>=0);z.questions[j]=Q(old.number,11,[['M',1,1,1],['M',1,1,2],['M',-1,2,1],['M',1,3,1]],old.variable);
   A(M.validate(r,z).errors.some(e=>e.code==='P-ID11-FRAC'));
   const k=copy(s),jj=k.questions.findIndex(q=>q.id==='12'&&fracCount(q.expression)>1),a=k.questions[jj];
   k.questions[jj]=Q(a.number,12,[['M',1,2,1],['N',1,1,2],['M',1,3,1],['N',-1,2,1]],a.variable,'MNMN');A(M.validate(r,k).errors.some(e=>e.code==='P-ID12-FRAC'));
  }
  if(phase>1){const z=copy(s),dup=copy(previous[0]);dup.number=(phase-1)*100+1;z.questions[0]=dup;A(M.validate(r,z).errors.some(e=>e.code==='P-DUP'))}
  previous.push(...s.questions);
 }
 A.equal(previous.length,500);
});
test('formal production middle/late exam and latest answer cap',async()=>{
 for(const phase of ['middle','late']){
  const r={material:'122102',mode:'exam',phase,seed:'a'.repeat(32),count:6,previous:[]},g=await E.execute(r,M);A(g.ok,JSON.stringify(g));const s=g.set;A(M.validate(r,s).ok);
  const z=copy(s);z.plan.drawForm=z.plan.drawForm==='MNNM'?'NMMN':'MNNM';A(M.validate(r,z).errors.some(e=>e.code==='PLAN-DRAW'));
  if(phase==='late'){const t=copy(s),i=t.questions.findIndex(q=>q.id==='11');t.questions[i]=Q(i+1,11,[['M',1,15,2],['M',1,15,2],['M',1,15,2],['M',1,1,1]]);A(M.validate(r,t).errors.some(e=>e.code==='ANSWER_RANGE'))}
 }
});
