'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),path=require('node:path'),base=path.resolve('stage117-candidate/mathlab');
const J=require(base+'/mathlab_judgment.js'),M=require(base+'/112104_mathlab.js'),E=require(base+'/mathlab_engine.js');
const q={number:1,id:'0',terms:[[1,4],[1,6]],ops:['+'],attrs:{},answer:[5,12]};
const n24='(6)/(24)+(4)/(24)',n36='(9)/(36)+(6)/(36)',n48='(12)/(48)+(8)/(48)',n60='(15)/(60)+(10)/(60)',n72='(18)/(72)+(12)/(72)',lc='(3)/(12)+(2)/(12)',comb='(3+2)/(12)',fin='(5)/(12)';
const attempt=(mode='practice',phase=null)=>J.create({adapter:M,question:q,mode,phase:mode==='practice'?null:phase,roundNumber:mode==='practice'?1:null,token:'x'});
function s(a,input,displayKey=input,saved=true){const p=a.begin(input,'x',{displayKey});assert.ok(p.ok,p.reason);const r=a.finish(p,{saved,token:'x'});assert.equal(r.ok,saved,r.code);return {p,r}}
function triple(a){s(a,n24);s(a,n36);return s(a,n48)}
test('actual 112104 example: first and concrete second, third save only, direct result withheld then manual full LCM success',()=>{
 const a=attempt(),before=a.snapshot(),first=s(a,n24);assert.equal(first.p.judged.reason,'nonLeastCommonDenominator');assert.equal(first.r.state.pendingSupport.message,'通分の分母を見直そう。');assert.equal(first.p.requiresSave,false);
 let duplicate=s(a,n36,n24);assert.equal(duplicate.r.state.pendingSupport.count,1);const second=s(a,n36);assert.equal(second.p.requiresSave,false);assert.equal(second.r.state.pendingSupport.message,'4と6の倍数を小さい順に調べ、最初の共通する数を探そう。');
 let third=s(a,n48);assert.ok(third.p.pendingSupportPenalty);assert.equal(third.r.result,'pending');assert.deepEqual(third.r.state.pendingSupport.model,{input:lc,stage:2,model:true});assert.equal(third.r.state.forceTarget,before.forceTarget);assert.equal(third.r.state.currentStage,before.currentStage);assert.equal(third.r.state.reachedStage,before.reachedStage);assert.deepEqual(third.r.state.answerHistory,[]);assert.equal(third.r.state.materialIncorrectCount,1);assert.equal(third.r.state.ordinaryIncorrectCount,0);
 let subsequent=s(a,n60);assert.equal(subsequent.p.requiresSave,false);assert.deepEqual(subsequent.r.state.pendingSupport.model,third.r.state.pendingSupport.model);let blocked=s(a,fin);assert.equal(blocked.p.judged.reason,'requiredStep');assert.equal(blocked.p.requiresSave,false);
 let full=s(a,lc);assert.equal(full.p.judged.pendingSupportAccepted,true);assert.equal(full.r.state.pendingSupport.required,false);assert.equal(full.r.state.pendingSupport.model,null);assert.equal(full.r.state.reachedStage,2);const done=s(a,fin);assert.equal(done.r.result,'correct');assert.equal(done.r.state.materialIncorrectCount,1);assert.equal(done.r.state.ordinaryIncorrectCount,0);assert.equal(done.r.state.locked,true);
});
test('actual full numerator expression combined with LCM is accepted manually, no stage force invented',()=>{
 const a=attempt();triple(a);let x=s(a,comb);assert.equal(x.r.result,'intermediate');assert.equal(x.p.judged.stage,3);assert.equal(x.p.judged.answerStage,2);assert.equal(x.p.judged.pendingSupportAccepted,true);assert.equal(x.r.state.pendingSupport.required,false);assert.equal(x.r.state.forceTarget,null);assert.deepEqual(x.r.state.acceptedSteps,[comb]);assert.equal(s(a,fin).r.result,'correct');
});
test('actual save failure rolls back all new state, retry third yields exactly one mistake, support survives ordinary wrong',()=>{
 const a=attempt();s(a,n24);s(a,n36);let before=a.snapshot();let bad=s(a,n48,n48,false);assert.equal(bad.r.code,'SAVE_FAILED');assert.deepEqual(a.snapshot(),before);
 let third=s(a,n48);assert.ok(third.p.pendingSupportPenalty);let one=s(a,'4');assert.equal(one.r.result,'incorrect');assert.equal(one.r.state.ordinaryIncorrectCount,1);assert.equal(one.r.state.materialIncorrectCount,2);assert.equal(one.r.state.forceTarget,null);assert.deepEqual(one.r.state.pendingSupport.model,third.r.state.pendingSupport.model);assert.equal(one.r.state.pendingSupport.message,'次の通分式を入力しよう。');
 let two=s(a,'3');assert.equal(two.r.result,'incorrect');assert.equal(two.r.state.ordinaryIncorrectCount,2);assert.equal(two.r.state.materialIncorrectCount,3);assert.equal(two.r.state.forceTarget,2);assert.deepEqual(two.r.state.forcedModel,two.r.state.pendingSupport.model);assert.equal(s(a,lc).r.state.forceTarget,null);
});
test('actual nonLCM plus numerator combined counts; invalid math breaks consecutive and counts only real wrong',()=>{
 const a=attempt();let first=s(a,'(6+4)/(24)');assert.equal(first.p.judged.reason,'nonLeastCommonDenominator');let wrong=s(a,'(6)/(24)+(5)/(24)');assert.equal(wrong.r.result,'incorrect');assert.equal(wrong.r.state.pendingSupport.count,0);assert.equal(wrong.r.state.ordinaryIncorrectCount,1);
 s(a,n36);s(a,n48);let third=s(a,n60);assert.equal(third.p.pendingSupportPenalty,true);assert.equal(third.r.state.materialIncorrectCount,2);assert.equal(third.r.state.ordinaryIncorrectCount,1);assert.equal(third.r.state.forceTarget,null);
});
test('actual exam early/late non-LCM retains pending history but no support state or penalty; ordinary wrong unchanged',()=>{
 for(const phase of ['early','late']){const a=attempt('exam',phase);for(const x of [n24,n36,n48,n72]){const z=s(a,x);assert.equal(z.p.judged.reason,'nonLeastCommonDenominator');assert.equal(z.p.requiresSave,false);assert.equal(Object.hasOwn(z.r.state,'pendingSupport'),false);assert.equal(z.r.state.materialIncorrectCount,0);}
 assert.deepEqual(a.snapshot().answerHistory.map(x=>x.result),Array(4).fill('pending'));assert.equal(s(a,'4').r.state.materialIncorrectCount,1);}
});
test('actual drill direct final before support permitted, after support manual full LCM required',()=>{
 const make=()=>J.create({adapter:M,question:{...q,number:201},mode:'practice',roundNumber:3,phase:null,token:'x'});
 let a=make();assert.equal(s(a,fin).r.result,'correct');a=make();triple(a);assert.equal(s(a,fin).p.judged.reason,'requiredStep');assert.equal(s(a,lc).r.result,'intermediate');assert.equal(s(a,fin).r.result,'correct');
});
test('actual adapter verdict in real exam runtime: pending does not reset timers or consume LP/TP; expiry has precedence',()=>{
 const Runtime=require(base+'/mathlab_exam_runtime.js');
 for(const phase of ['early','late']){
  let clock=1000;const runtime=Runtime.create({now:()=>clock});const cfg=E.resolveExamConfig(M.metadata,phase);const start=runtime.begin({phase,examConfig:cfg});assert.ok(start.ok);const token=start.state.token;assert.ok(runtime.generationSucceeded(token).ok);assert.ok(runtime.firstRendered(token).ok);
  const before=runtime.snapshot(),a=attempt('exam',phase);let revision=0;
  for(const input of [n24,n36,n48,n72]){clock+=500;let verdict=s(a,input).p.judged;const r=runtime.judge({token,rowEpoch:before.rowEpoch,at:clock,verdict,input,inputRevision:++revision});assert.equal(r.event,'pending');assert.equal(runtime.snapshot().rowDeadline,before.rowDeadline);assert.equal(runtime.snapshot().deadline,before.deadline);assert.equal(runtime.snapshot().lp,5);assert.equal(runtime.snapshot().tp,3);}
  let snap=runtime.snapshot();assert.equal(snap.questions[0].answers.length,4);assert.ok(snap.questions[0].answers.every(x=>x.result==='pending'));
  const verdict=J.classify(M,a.context(n24));clock=snap.rowDeadline;let expiry=runtime.judge({token,rowEpoch:snap.rowEpoch,at:clock,verdict,input:n24,inputRevision:++revision});assert.equal(expiry.event,'rowTimeout');assert.equal(runtime.snapshot().tp,2);assert.equal(runtime.snapshot().lp,5);assert.equal(runtime.snapshot().questions[0].answers.at(-1).result,'rowTimeout');
 }
});
