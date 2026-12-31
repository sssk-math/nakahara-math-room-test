'use strict';
const test=require('node:test'),A=require('node:assert/strict'),path=require('node:path'),base=path.resolve('stage117-candidate/mathlab');
const J=require(base+'/mathlab_judgment.js'),E=require(base+'/mathlab_engine.js'),S=require(base+'/mathlab_storage_schema.js'),R=require(base+'/mathlab_records.js');
globalThis.window=globalThis;require(base+'/mathlab_access.js');require(base+'/mathlab_badges.js');
const q={number:1,id:'0',terms:[[1,4],[1,6]],ops:['+'],attrs:{},answer:[5,12]},reason='nonLeastCommonDenominator',config={reason,firstMessage:'通分の分母を見直そう。',modelMessage:'次の通分式を入力しよう。'},model='(3)/(12)+(2)/(12)',hint='4と6の倍数を小さい順に調べ、最初の共通する数を探そう。';
function fixture({enabled=true,forced=2,mode='practice',initial=0}={}){
 const calls={judge:[],pending:[],forced:[],model:[]};
 const adapter={metadata:{materialId:'112104',materialName:'検証合成',generationVersion:5,problemSetId:'fixture',learningStageEnd:2,learningClearRate:.8,prerequisiteMaterials:[],allowedInputKeys:[],supportsExam:true,supportsStageNavigation:true,examConfig:{questionCount:6,rowTimeSeconds:45,totalTimeSeconds:300,lpLimit:5,tpLimit:3,rowTimeoutMode:'cumulative',phases:['early','late'],transitions:[{phase:'late',completedStage:2,cumulativeStars:200}]},...(enabled?{pendingSupport:config}:{})},
 getInitialStage:()=>initial,
 judgeInput(ctx){
  calls.judge.push(ctx);
  if(/^非LCM/.test(ctx.input))return {result:'pending',stage:null,reason};
  if(ctx.input==='otherPending')return {result:'pending',stage:null,reason:'requiredStep'};
  if(ctx.input==='ignored')return {result:'ignored',stage:null,reason:'empty'};
  if(ctx.input==='step1')return {result:'intermediate',stage:1};
  if(ctx.input==='LCM'||ctx.input==='combined')return {result:'intermediate',stage:ctx.input==='LCM'?2:3,...(ctx.input==='combined'?{answerStage:2}:{}),...(ctx.pendingSupportRequired?{pendingSupportAccepted:true}:{})};
  if(ctx.input==='final'||ctx.input==='aggregate')return ctx.pendingSupportRequired?{result:'pending',stage:null,reason:'requiredStep'}:{result:'correct',stage:5};
  return {result:'incorrect',stage:null};
 },
 getPendingSupport(ctx){calls.pending.push(ctx);return ctx.mode==='practice'&&(ctx.forceTarget===null||ctx.forceTarget===2)&&ctx.reachedStage<2?{reason,hint,model,stage:2}:null},
 getIncorrectStage:()=>2,
 getForcedStage(ctx){calls.forced.push(ctx);return forced},
 getForcedModel(ctx){calls.model.push(ctx);return forced===1?'firstStep':model}
 };
 const a=J.create({adapter,question:q,mode,phase:mode==='practice'?null:'late',roundNumber:mode==='practice'?1:null,token:'one'});
 return {a,adapter,calls};
}
function begin(a,x,key=x){const p=a.begin(x,'one',{displayKey:key});A.equal(p.ok,true,p.reason);return p}
function submit(a,x,key=x,saved=true){const p=begin(a,x,key),r=a.finish(p,{saved,token:'one'});A.equal(r.ok,saved,r.code);return {p,r}}
function triple(a){submit(a,'非LCM24');submit(a,'非LCM36');return submit(a,'非LCM48')}
test('opt-in registration and exact context boundary; other materials and exam have no extra state',()=>{
 const {a,adapter}=fixture();A.equal(a.context('').pendingSupportRequired,false);A.ok(E.metadataValid(adapter.metadata));A.equal(E.judgeContextValid({...a.context(''),pendingSupportRequired:'true'},adapter),false);
 A.equal(E.metadataValid({...adapter.metadata,pendingSupport:{...config,extra:1}}),false);
 A.equal(E.getPendingSupport(adapter,a.context('非LCM24')),null);A.equal(E.getPendingSupport(adapter,{...a.context('非LCM24'),pendingSupportReason:'other'}),null);
 A.throws(()=>J.create({adapter:{...adapter,metadata:{...adapter.metadata,pendingSupport:[]}},question:q,roundNumber:1,token:'one'}),/PendingSupportRegistration/);
 const off=fixture({enabled:false}).a;A.equal(Object.hasOwn(off.snapshot(),'pendingSupport'),false);A.equal(Object.hasOwn(off.context(''),'pendingSupportRequired'),false);A.equal(Object.hasOwn(off.snapshot(),'ordinaryIncorrectCount'),false);
 const exam=fixture({mode:'exam'}).a;A.equal(Object.hasOwn(exam.snapshot(),'pendingSupport'),false);A.equal(Object.hasOwn(exam.context(''),'pendingSupportRequired'),false);
});
test('three distinct pending entries; third only requires save; no accepted/history/model autofill, no force/stage change',()=>{
 const {a,calls}=fixture(),before=a.snapshot();
 const first=submit(a,'非LCM24');A.equal(first.r.result,'pending');A.equal(first.r.state.pendingSupport.message,config.firstMessage);A.equal(first.p.requiresSave,false);A.equal(first.r.state.pendingSupport.model,null);
 const same=submit(a,'非LCM24 raw differs','非LCM24');A.equal(same.r.state.pendingSupport.count,1);A.equal(same.p.requiresSave,false);
 const two=submit(a,'非LCM36');A.equal(two.r.state.pendingSupport.count,2);A.equal(two.r.state.pendingSupport.message,hint);A.equal(two.r.state.pendingSupport.model,null);
 let p=begin(a,'非LCM48');A.equal(p.result,'pending');A.equal(p.requiresSave,true);A.equal(p.pendingSupportPenalty,true);A.equal(p.candidate.materialIncorrectCount,1);A.equal(a.snapshot().materialIncorrectCount,0);A.equal(a.snapshot().pendingSupport.model,null);
 const r=a.finish(p,{token:'one'});A.ok(r.ok);A.equal(r.state.pendingSupport.required,true);A.equal(r.state.pendingSupport.penalized,true);A.equal(r.state.pendingSupport.message,config.modelMessage);A.deepEqual(r.state.pendingSupport.model,{input:model,stage:2,model:true});A.equal(r.state.ordinaryIncorrectCount,0);A.equal(r.state.stageIncorrectCount,0);A.equal(r.state.reachedStage,before.reachedStage);A.equal(r.state.currentStage,before.currentStage);A.equal(r.state.forceTarget,null);A.deepEqual(r.state.answerHistory,[]);A.deepEqual(r.state.acceptedSteps,[]);A.equal(a.context('x').materialIncorrectCount,0);A.equal(calls.forced.length,0);A.equal(calls.model.length,0);
 const four=submit(a,'非LCM60');A.equal(four.p.pendingSupportPenalty,false);A.equal(four.p.requiresSave,false);A.equal(four.r.state.materialIncorrectCount,1);A.deepEqual(four.r.state.pendingSupport.model,r.state.pendingSupport.model);
});
test('ignored/blank preserve consecutive count; normal wrong, other pending and real intermediate reset it',()=>{
 const {a}=fixture();submit(a,'非LCM24');submit(a,'');submit(a,'ignored');A.equal(a.snapshot().pendingSupport.count,1);submit(a,'非LCM36');submit(a,'otherPending');A.equal(a.snapshot().pendingSupport.count,0);
 submit(a,'非LCM48');submit(a,'wrong1');A.equal(a.snapshot().pendingSupport.count,0);A.equal(a.snapshot().ordinaryIncorrectCount,1);submit(a,'非LCM60');A.equal(a.snapshot().pendingSupport.count,1);submit(a,'step1');A.equal(a.snapshot().pendingSupport.count,0);
});
test('save failure restores pending2 and model hidden; retried third commits exactly once, stale finish forbidden',()=>{
 const {a}=fixture();submit(a,'非LCM24');submit(a,'非LCM36');const before=a.snapshot();const p=begin(a,'非LCM48');
 A.equal(a.begin('非LCM60','one').code,'PENDING_JUDGMENT');A.equal(a.finish(p,{token:'other'}).code,'STALE_RESPONSE');
 A.equal(a.finish(p,{saved:false,token:'one'}).code,'SAVE_FAILED');A.deepEqual(a.snapshot(),before);A.equal(a.finish(p,{token:'one'}).code,'STALE_RESPONSE');
 const r=submit(a,'非LCM48');A.equal(r.p.pendingSupportPenalty,true);A.equal(r.r.state.materialIncorrectCount,1);A.equal(a.finish(r.p,{token:'one'}).code,'STALE_RESPONSE');A.equal(submit(a,'非LCM48').p.requiresSave,false);
});
test('manual explicit LCM required until accepted; final and aggregate direct are pending; both ordinary and combined LCM accepted',()=>{
 for(const input of ['LCM','combined']){
  const {a}=fixture();triple(a);const before=a.snapshot();for(const x of ['final','aggregate','otherPending','ignored']){let z=submit(a,x);A.equal(z.p.requiresSave,false);A.equal(a.snapshot().pendingSupport.required,true);A.deepEqual(a.snapshot().pendingSupport.model,before.pendingSupport.model);}
  const s=submit(a,input).r.state;A.equal(s.pendingSupport.required,false);A.equal(s.pendingSupport.model,null);A.equal(s.pendingSupport.penalized,true);A.equal(s.materialIncorrectCount,1);A.equal(s.ordinaryIncorrectCount,0);A.deepEqual(s.acceptedSteps,[input]);A.equal(submit(a,'final').r.state.locked,true);
 }
});
test('actual wrong threshold excludes support penalty; existing force model takes precedence, accepted LCM clears both when target=2',()=>{
 const {a,calls}=fixture();triple(a);let one=submit(a,'wrong1').r;A.equal(one.state.materialIncorrectCount,2);A.equal(one.state.ordinaryIncorrectCount,1);A.equal(one.state.forceTarget,null);A.equal(calls.forced.length,0);
 let duplicate=submit(a,'wrong1').r;A.equal(duplicate.result,'ignored');A.equal(duplicate.state.materialIncorrectCount,2);
 let two=submit(a,'wrong2').r;A.equal(two.state.materialIncorrectCount,3);A.equal(two.state.ordinaryIncorrectCount,2);A.equal(two.state.forceTarget,2);A.equal(calls.forced.length,1);A.equal(calls.forced[0].materialIncorrectCount,2);
 A.equal(two.state.pendingSupport.required,true);A.equal(two.state.pendingSupport.message,config.modelMessage);A.deepEqual(two.state.pendingSupport.model,two.state.forcedModel);
 const done=submit(a,'combined').r.state;A.equal(done.forceTarget,null);A.equal(done.forcedModel,null);A.equal(done.pendingSupport.model,null);
});
test('earlier normal forced target blocks support accumulation; after manual earlier step the policy starts',()=>{
 const {a}=fixture({forced:1});submit(a,'wrong1');submit(a,'wrong2');A.equal(a.snapshot().forceTarget,1);
 for(const x of ['非LCM24','非LCM36','非LCM48']){const p=submit(a,x);A.equal(p.p.requiresSave,false);A.equal(p.r.state.pendingSupport.count,0);}
 A.equal(a.snapshot().materialIncorrectCount,2);A.equal(submit(a,'step1').r.state.forceTarget,null);A.equal(triple(a).r.state.pendingSupport.required,true);
});
test('exam never invokes provider, never creates practice support state, pending events retained and LP counts unaffected',()=>{
 const {a,calls}=fixture({mode:'exam'});for(const x of ['非LCM24','非LCM36','非LCM48','非LCM60']){const z=submit(a,x);A.equal(z.p.requiresSave,false);A.equal(z.r.result,'pending');}
 A.equal(calls.pending.length,0);A.equal(a.snapshot().materialIncorrectCount,0);A.deepEqual(a.snapshot().answerHistory.map(x=>x.result),Array(4).fill('pending'));A.equal(Object.hasOwn(a.snapshot(),'pendingSupport'),false);
});
test('new attempt and cancel reset support; malformed provider and acceptance rejected',()=>{
 const {a,adapter}=fixture();triple(a);a.cancel();A.equal(a.begin('LCM','one').code,'STALE_RESPONSE');A.equal(fixture().a.snapshot().pendingSupport.count,0);
 const fresh=fixture();fresh.adapter.getPendingSupport=()=>({reason,hint,model,stage:0});A.equal(fresh.a.begin('非LCM24','one').code,'JUDGMENT_FAILED');A.equal(fresh.a.snapshot().pendingSupport.count,0);
 const off=fixture({enabled:false});off.adapter.judgeInput=()=>({result:'intermediate',stage:2,pendingSupportAccepted:true});A.equal(off.a.begin('LCM','one').code,'JUDGMENT_FAILED');
 const exam=fixture({mode:'exam'});exam.adapter.judgeInput=()=>({result:'intermediate',stage:2,pendingSupportAccepted:true});A.equal(exam.a.begin('LCM','one').code,'JUDGMENT_FAILED');
});
test('existing real record contract: third pending maps once to mistake save, no row fabricated, no-miss protection & retry upgrade',()=>{
 const pe='1'.repeat(32),ee='2'.repeat(32),d=S.newRecord({materialId:'112104',practiceEpoch:pe,examEpoch:ee}),questionOrder=Array.from({length:100},(_,i)=>'q'+i);
 d.round.currentRound={roundNumber:1,generationVersion:5,problemSetId:'fixture',questionOrder,questions:Object.fromEntries(questionOrder.map((id,i)=>[id,{number:i+1}])),progress:{},currentQuestionIndex:0,noMissClearCount:0,clearCount:0};
 d.extension={keep:1};d.exam.other='preserve';
 const before=JSON.stringify(d),params={materialId:'112104',resetEpoch:pe,generationVersion:5,problemSetId:'fixture',roundNumber:1,questionId:'q0',retryingClear:false,notebookEntries:[],now:'2026-12-31T00:00:00Z',learningStageEnd:2,badgeEvaluator:null};
 const {a}=fixture();submit(a,'非LCM24');submit(a,'非LCM36');const p=begin(a,'非LCM48');A.ok(p.pendingSupportPenalty);let saved=R.preparePracticeCommit(before,{...params,correct:false,materialIncorrectCount:p.candidate.materialIncorrectCount});A.equal(a.finish(p,{token:'one'}).ok,true);
 let rec=JSON.parse(saved.raw);A.equal(rec.practice.totalIncorrect,1);A.equal(rec.round.currentRound.progress.q0.hasFirstAttemptMistake,true);A.equal(Object.hasOwn(rec.round.currentRound.progress.q0,'notebookEntries'),false);A.deepEqual(rec.exam,d.exam);A.deepEqual(rec.extension,d.extension);A.equal(JSON.stringify(d),before);
 submit(a,'非LCM60');submit(a,'LCM');const fin=begin(a,'final');saved=R.preparePracticeCommit(saved.raw,{...params,correct:true,materialIncorrectCount:fin.candidate.materialIncorrectCount,notebookEntries:[{rightTex:'LCM',correct:true}]});a.finish(fin,{token:'one'});rec=JSON.parse(saved.raw);A.equal(rec.practice.totalIncorrect,1);A.equal(rec.round.currentRound.progress.q0.isCleared,true);A.equal(rec.round.currentRound.progress.q0.latestClearNoMiss,false);A.equal(rec.round.currentRound.clearCount,1);A.deepEqual(rec.round.currentRound.progress.q0.notebookEntries,[{rightTex:'LCM',correct:true}]);
 const retry=fixture().a,pass=begin(retry,'final');saved=R.preparePracticeCommit(saved.raw,{...params,correct:true,retryingClear:true,materialIncorrectCount:pass.candidate.materialIncorrectCount});retry.finish(pass,{token:'one'});rec=JSON.parse(saved.raw);A.equal(rec.practice.totalIncorrect,1);A.equal(rec.round.currentRound.progress.q0.latestClearNoMiss,true);A.equal(rec.round.currentRound.progress.q0.hasFirstAttemptMistake,true);A.deepEqual(rec.exam,d.exam);
});
