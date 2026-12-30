'use strict';
// 122101 formal v1 §2–6 independent-validator negative probes.
// The early exam fixture is handwritten, not generated; additional stage
// probes use the real generator only to obtain valid positives before corrupting.
const A=require('node:assert/strict');
const {test}=require('node:test');
const E=require('../mathlab/mathlab_engine.js');
const M=require('../mathlab/122101_mathlab.js');
const meta=M.metadata, copy=x=>structuredClone(x);
const int=n=>({kind:'integer',digits:String(Math.abs(n))});
const variable=v=>({kind:'variable',name:v});
const term=(n,k,v='x')=>{
 let leaf=k==='N'?int(n):Math.abs(n)===1?variable(v):{kind:'binary',op:'*',left:int(n),right:variable(v),multiplicationStyle:'implicit'};
 return n<0?{kind:'group',child:{kind:'unary',op:'-',child:leaf}}:leaf;
};
const Q=(num,id,values,ops,kinds='M'.repeat(values.length),v='x')=>{
 let expression=term(values[0],kinds[0],v),m=0,n=0;
 for(let i=0;i<values.length;i++){
   const a=(i&&ops[i-1]==='-'?-1:1)*values[i];
   if(kinds[i]==='M')m+=a;else n+=a;
   if(i)expression={kind:'binary',op:ops[i-1],left:expression,right:term(values[i],kinds[i],v)};
 }
 return {type:'linear',number:num,id:String(id),variable:v,expression,answer:{variable:v,coefficient:[m,1],constant:[n,1]},attrs:{}};
};
function early(){
 const request={material:'122101',mode:'exam',phase:'early',seed:'d'.repeat(32),count:10,previous:[]};
 const questions=[
  Q(1,1,[3,-1],['+']),Q(2,2,[-3,2],['+']),Q(3,3,[-2,-3],['+']),
  Q(4,4,[3,1],['-']),Q(5,5,[2,-3],['-']),Q(6,6,[-2,3],['-']),
  Q(7,7,[-5,-2],['-']),Q(8,8,[2,3,5],['+','-']),
  Q(9,8,[3,2,4],['-','+']),Q(10,8,[-4,3,2],['+','-'])
 ];
 const set={material:request.material,mode:request.mode,phase:request.phase,seed:request.seed,generationVersion:meta.generationVersion,problemSetId:meta.problemSetId,questions,plan:{drawId:null,zeroTarget:1,signTarget:'minus'}};
 return{request,set};
}
function rejects(name,code,mutate){
 test(name,()=>{const {request,set}=early();A.equal(M.validate(request,set).ok,true,'positive handwritten fixture');mutate(request,set);const out=M.validate(request,set);A.equal(out.ok,false);A(out.errors.some(x=>x.code===code),JSON.stringify(out.errors));});
}
test('positive early: education difference addition-negative versus subtraction-positive',()=>{
 const {request,set}=early();const a=M.validate(request,set);A(a.ok,JSON.stringify(a.errors));A.equal(a.metrics.frequency.squaredSum,Object.values(a.metrics.frequency.counts).reduce((s,n)=>s+n*n,0));A.equal(a.metrics.previousOverlap,0);
 const history={...request,previous:copy(set.questions)};const b=M.validate(history,set);A(b.ok,JSON.stringify(b.errors));A.equal(b.metrics.previousOverlap,10,'history overlap is an effort goal, never a fixed prohibition');
});
rejects('V01 forged ID','QUESTION',(r,s)=>s.questions[0].id='4');
rejects('V02 wrong coefficient','QUESTION',(r,s)=>s.questions[0].answer.coefficient[0]=8);
rejects('V03 wrong constant','QUESTION',(r,s)=>s.questions[0].answer.constant[0]=1);
rejects('V04 wrong letter','QUESTION',(r,s)=>s.questions[0].variable='a');
rejects('V05 forged attrs','QUESTION',(r,s)=>s.questions[0].attrs={form:'MM'});
rejects('V06 original 0 coefficient','QUESTION',(r,s)=>s.questions[0].expression.left.left.digits='0');
rejects('V07 explicit coefficient one','QUESTION',(r,s)=>s.questions[3].expression.right={kind:'binary',op:'*',left:int(1),right:variable('x'),multiplicationStyle:'implicit'});
rejects('V08 explicit multiply instead of standard coefficient','QUESTION',(r,s)=>s.questions[0].expression.left.multiplicationStyle='explicit');
rejects('V09 positive parentheses not permitted','QUESTION',(r,s)=>s.questions[0].expression.left={kind:'group',child:s.questions[0].expression.left});
rejects('V10 multi-term parentheses not permitted','QUESTION',(r,s)=>s.questions[0].expression={kind:'group',child:s.questions[0].expression});
rejects('V11 mixed variable in raw AST','QUESTION',(r,s)=>s.questions[0].expression.left.right.name='a');
rejects('V12 decimal original','QUESTION',(r,s)=>s.questions[0].expression.left.left={kind:'decimal',whole:'3',fractional:'0'});
rejects('V13 fraction original','QUESTION',(r,s)=>s.questions[0].expression.left.left={kind:'fraction',numerator:int(6),denominator:int(2)});
rejects('V14 out-of-range original with otherwise correct answer','QUESTION',(r,s)=>s.questions[0]=Q(1,1,[10,-1],['+']));
rejects('V15 unapproved 2-term MN','QUESTION',(r,s)=>s.questions[0]=Q(1,1,[3,-1],['+'],'MN'));
rejects('V16 wrong number','QUESTION',(r,s)=>s.questions[0].number=2);
rejects('V17 mode/phase mismatch','ENVELOPE',(r,s)=>s.phase='middle');
rejects('V18 incomplete data','ENVELOPE',(r,s)=>s.questions.pop());
rejects('V19 plan zero forged','PLAN-ZERO',(r,s)=>s.plan.zeroTarget=0);
rejects('V20 plan sign forged','PLAN-SIGN',(r,s)=>s.plan.signTarget='plus');
rejects('V21 mismatched seed','ENVELOPE',(r,s)=>s.seed='e'.repeat(32));
rejects('V22 same question permuted, raw operations preserved','E-DUP',(r,s)=>s.questions[1]=Q(2,2,[-1,3],['+']));
rejects('V23 duplicate in prior set is invalid history','E-HISTORY-DUP',(r,s)=>{r.previous=copy(s.questions);r.previous[1]=Q(2,2,[-1,3],['+'])});
rejects('V24 historical length invalid','ENVELOPE',(r,s)=>{r.previous=[copy(s.questions[0])]});
rejects('V25 effective signs not raw sign counts','E-SIGN',(r,s)=>s.questions[8]=Q(9,8,[3,2,4],['+','+']));
rejects('V26 wrong ID composition','E-ID',(r,s)=>s.questions[0]=Q(1,0,[4,3],['+']));
rejects('V27 exam term order','E-ORDER',(r,s)=>{let q=s.questions[0];s.questions[0]=s.questions[9];s.questions[9]=q;s.questions[0].number=1;s.questions[9].number=10});
rejects('V28 extra ±1 answer','E-ONE',(r,s)=>s.questions[3]=Q(4,4,[4,3],['-']));
rejects('V29 extra whole zero','E-ZERO',(r,s)=>s.questions[8]=Q(9,8,[3,2,1],['-','-']));
test('formal product stage 1–5 positives, historical duplicates, quotas and block order',async()=>{
 let previous=[];
 for(let phase=1;phase<=5;phase++){
  const r={material:'122101',mode:'practice',phase,count:100,seed:E.practiceSeed(meta,phase),previous:copy(previous)};
  const g=await E.execute(r,M);A(g.ok,JSON.stringify(g));const s=g.set;A(M.validate(r,s).ok,JSON.stringify(M.validate(r,s).errors));
  const m=copy(s);m.questions[0].attrs={forged:true};A.equal(M.validate(r,m).ok,false);
  if(phase===1){const z=copy(s);[z.questions[0],z.questions[5]]=[z.questions[5],z.questions[0]];z.questions[0].number=1;z.questions[5].number=6;A(M.validate(r,z).errors.some(x=>x.code==='P-ORDER'))}
  if(phase===2){const z=copy(s);const q=z.questions.find(x=>x.variable==='a');q.variable='x';q.answer.variable='x';function visit(n){if(n.kind==='variable')n.name='x';for(const c of [n.left,n.right,n.child])if(c)visit(c)}visit(q.expression);const out=M.validate(r,z);A(out.errors.some(x=>x.code==='P-IDLETTER'));A(out.errors.some(x=>x.code==='P-LETTER'))}
  if(phase>=2){const z=copy(s),q=copy(previous[0]);q.number=(phase-1)*100+1;z.questions[0]=q;A(M.validate(r,z).errors.some(x=>x.code==='P-DUP'))}
  if(phase===3){const z=copy(s);z.questions[0]=Q(201,4,[12,10],['-']);A(M.validate(r,z).errors.some(x=>x.code==='QUESTION'&&x.detail.includes('two-digit')))}
  previous.push(...s.questions);
 }
 A.equal(previous.length,500);
});
test('formal product middle/late positives, forged late draw and two digit count',async()=>{
 for(const phase of ['middle','late']){
  const r={material:'122101',mode:'exam',phase,seed:'e'.repeat(32),count:8,previous:[]},g=await E.execute(r,M);A(g.ok,JSON.stringify(g));A(M.validate(r,g.set).ok);
  const s=copy(g.set);
  if(phase==='late'){s.plan.drawId=s.plan.drawId===4?5:4;A(M.validate(r,s).errors.some(x=>x.code==='PLAN-DRAW'));const z=copy(g.set);z.questions[0]=Q(1,4,[12,10],['-']);A(M.validate(r,z).errors.some(x=>x.code==='QUESTION'&&x.detail.includes('two-digit')))}
  else{const z=copy(s);z.questions[0]=Q(1,9,[3,4,2],['+','-'],'MNM');A.equal(M.validate(r,z).ok,false)}
 }
});
