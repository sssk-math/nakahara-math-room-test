const test=require('node:test'),assert=require('node:assert/strict');
const J=require('../mathlab_judgment.js');
const q={number:1,id:'0',terms:[[1,2],[1,3]],ops:['+'],attrs:{},answer:[5,6]};
function fixture({forced=2,legacy=false,model='5/6'}={}){
 const calls={judge:0,forced:0,model:0,wrong:0,contexts:[]};
 const adapter={
 metadata:{materialId:'112104',materialName:'合成',generationVersion:1,problemSetId:'fixture',learningStageEnd:2,learningClearRate:.8,prerequisiteMaterials:[],allowedInputKeys:[],supportsExam:true,supportsStageNavigation:true,examConfig:{questionCount:6,rowTimeSeconds:45,totalTimeSeconds:300,lpLimit:5,tpLimit:3,rowTimeoutMode:'cumulative',phases:['early','late'],transitions:[{phase:'late',completedStage:2,cumulativeStars:200}]}},
 getInitialStage:()=>0,
 judgeInput(ctx){calls.judge++;calls.contexts.push(ctx);
  if(ctx.input==='pending')return {result:'pending',stage:null,reason:'requiredStep'};
  if(ctx.input==='step1')return {result:'intermediate',stage:1};
  if(ctx.input==='step2')return {result:'intermediate',stage:2};
  if(ctx.input==='correct')return {result:'correct',stage:3};
  if(ctx.input==='ignored')return {result:'ignored',stage:null};
  return {result:'incorrect',stage:null};
 },
 getIncorrectStage(ctx){calls.wrong++;return ctx.input==='wrong2'?2:1;},
 getForcedStage(ctx){calls.forced++;assert(ctx.materialIncorrectCount>=2);return forced;},
 getForcedModel(ctx){calls.model++;assert(ctx.materialIncorrectCount>=2);assert(ctx.forceTarget===ctx.currentStage);return model;}
 };
 return {adapter,calls,legacy};
}
function attempt(options={},params={}){const f=fixture(options),a=J.create({adapter:f.adapter,question:q,mode:'practice',phase:null,roundNumber:1,token:'one',legacy:options.legacy===true,...params});return {...f,a};}
function submit(a,input,saved=true){const plan=a.begin(input,'one');assert.equal(plan.ok,true,plan.reason);const r=a.finish(plan,{saved,token:'one'});return {plan,r};}
test('state starts at 0; real input context, five verdicts, accepted stages, no recursive judges',()=>{
 const {a,calls}=attempt();assert.equal(a.snapshot().reachedStage,0);assert.equal(a.snapshot().currentStage,1);
 const blank=submit(a,'  ');assert.equal(blank.r.result,'ignored');assert.equal(calls.judge,0);assert.equal(blank.plan.requiresSave,false);assert.equal(a.snapshot().materialIncorrectCount,0);
 const p=submit(a,'step1');assert.deepEqual(p.r.state.acceptedStageSteps,[{input:'step1',stage:1}]);assert.equal(p.r.state.reachedStage,1);assert.equal(p.r.state.currentStage,2);assert.equal(p.plan.requiresSave,false);
 const next=submit(a,'step2');assert.deepEqual(calls.contexts[1].acceptedSteps,['step1']);assert.equal(next.r.state.reachedStage,2);
 const fin=submit(a,'correct');assert.equal(fin.r.state.locked,true);assert.equal(fin.r.state.materialIncorrectCount,0);assert.equal(fin.plan.requiresSave,true);assert.equal(calls.judge,3);
 assert.equal(a.begin('correct','one').code,'STALE_RESPONSE');
});
test('new forced target begins with 0 and immediate model, then 1 then 2, model strictly once and no grade/input history mutation',()=>{
 const {a,calls}=attempt();
 assert.equal(submit(a,'wrong1-1').r.model,null);
 const p=a.begin('wrong1-2','one');assert.equal(p.ok,true);assert.equal(calls.forced,0);assert.equal(calls.model,0);assert.equal(a.snapshot().materialIncorrectCount,1);
 const forced=a.finish(p,{saved:true,token:'one'});assert.equal(forced.forceChanged,true);assert.equal(forced.state.forceTarget,2);assert.equal(forced.state.materialIncorrectCount,2);assert.equal(forced.state.stageIncorrectCount,0);assert.deepEqual(forced.model,{input:'5/6',stage:2,model:true});assert.deepEqual(forced.state.forcedModel,forced.model);
 const third=submit(a,'wrong1-3').r;assert.equal(third.state.stageIncorrectCount,1);assert.equal(third.model,null);assert.deepEqual(third.state.forcedModel,forced.model);assert.equal(calls.model,1);
 const p2=a.begin('wrong1-4','one');assert.equal(p2.model,null);assert.equal(calls.model,1);
 const r=a.finish(p2,{saved:true,token:'one'});assert.equal(r.model,null);assert.deepEqual(r.state.forcedModel,forced.model);assert.equal(r.state.materialIncorrectCount,4);assert.equal(r.state.stageIncorrectCount,2);assert.equal(calls.model,1);assert.equal(calls.judge,4);
 assert.deepEqual(r.state.acceptedSteps,[]);assert.equal(r.state.answerHistory.length,4);assert.equal(r.state.answerHistory.every(x=>x.result==='incorrect'),true);assert.equal(r.state.locked,false);
 assert.equal(submit(a,'wrong2').r.model,null);assert.equal(calls.forced,1);assert.equal(calls.model,1);
 // A forced intermediate is manually submitted, never automatically received.
 const step=submit(a,'step2').r;assert.equal(step.result,'intermediate');assert.equal(step.state.forceTarget,null);assert.deepEqual(step.state.wrongStageCounts,{});assert.deepEqual(step.state.modelShown,{});assert.equal(step.state.forcedModel,null);assert.equal(step.state.materialIncorrectCount,5);
});
test('different target errors do not create a two-count model; legacy no-force same stage 2 never displays a model',()=>{
 const {a,calls}=attempt({forced:null,legacy:true});assert.equal(submit(a,'wrong1').r.model,null);assert.equal(submit(a,'wrong2').r.model,null);assert.equal(calls.model,0);
 const third=submit(a,'wrong1').r;assert.equal(third.model,null);assert.equal(third.state.forcedModel,null);assert.equal(third.state.materialIncorrectCount,3);assert.equal(third.state.stageIncorrectCount,2);assert.equal(third.state.acceptedSteps.length,0);assert.equal(submit(a,'wrong1').r.model,null);assert.equal(calls.model,0);
});
test('save failure rolls all state back; no force/model provider before successful save',()=>{
 const {a,calls}=attempt();submit(a,'wrong1-1');let before=a.snapshot();let plan=a.begin('wrong1-2','one');
 assert.equal(plan.requiresSave,true);assert.equal(a.begin('wrong1-3','one').code,'PENDING_JUDGMENT');assert.deepEqual(a.finish(plan,{saved:false,token:'one'}),{ok:false,code:'SAVE_FAILED'});assert.deepEqual(a.snapshot(),before);assert.equal(calls.forced,0);
 const entered=submit(a,'wrong1-4').r;assert.equal(entered.model.model,true);submit(a,'wrong1-5');before=a.snapshot();plan=a.begin('wrong1-6','one');assert.equal(calls.model,1);assert.equal(a.finish(plan,{saved:false,token:'one'}).code,'SAVE_FAILED');assert.deepEqual(a.snapshot(),before);assert.equal(calls.model,1);
 const ok=submit(a,'wrong1-7').r;assert.equal(ok.model,null);assert.deepEqual(ok.state.forcedModel,entered.model);assert.equal(calls.model,1);
});
test('failed correct save rolls locked/history back and manual retry succeeds',()=>{
 const {a}=attempt();const before=a.snapshot();assert.equal(submit(a,'correct',false).r.code,'SAVE_FAILED');assert.deepEqual(a.snapshot(),before);assert.equal(submit(a,'correct').r.state.locked,true);
});
test('numeric forced target barrier: correct jump returns pending with no save/count/history change',()=>{
 const {a}=attempt();submit(a,'wrong1-1');submit(a,'wrong1-2');const before=a.snapshot();const r=submit(a,'correct');assert.equal(r.r.result,'pending');assert.equal(r.plan.requiresSave,false);assert.deepEqual(a.snapshot(),before);
});
test('exam five classifications preserve no force/model and strictly phase context; empty/pending actual judge history',()=>{
 const {a,calls}=attempt({}, {mode:'exam',phase:'late',roundNumber:null});for(const x of ['','pending','wrong1-1','wrong1-2','step1','correct']){
  const {plan,r}=submit(a,x);assert.equal(plan.requiresSave,false);assert.equal(r.model,null);assert.equal(r.state.forceTarget,null);assert.equal(r.state.forcedModel,null);
 }
 assert.equal(calls.forced,0);assert.equal(calls.model,0);assert.equal(calls.wrong,0);assert.equal(calls.judge,5);
 const state=a.snapshot();assert.equal(state.materialIncorrectCount,2);assert.equal(state.answerHistory.length,6);assert.deepEqual(state.answerHistory.map(x=>x.result),['ignored','pending','incorrect','incorrect','intermediate','correct']);assert(calls.contexts.every(c=>c.mode==='exam'&&c.phase==='late'&&c.roundNumber===null));
});
test('stale token, wrong-plan and cancellation never commit; snapshot not mutable',()=>{
 const {a}=attempt();const before=a.snapshot();assert.equal(a.begin('wrong1','other').code,'STALE_RESPONSE');
 const p=a.begin('wrong1','one');assert.equal(a.finish({...p},{token:'one'}).code,'STALE_RESPONSE');assert.equal(a.finish(p,{token:'wrong'}).code,'STALE_RESPONSE');assert.deepEqual(a.snapshot(),before);
 a.cancel();assert.equal(a.finish(p,{saved:true,token:'one'}).code,'STALE_RESPONSE');assert.deepEqual(a.snapshot(),before);assert.equal(a.begin('wrong1','one').code,'STALE_RESPONSE');
});
test('blank/invalid required model surfaces support error without fabricating or rolling saved actual mistake back',()=>{
 const {a,calls}=attempt({model:''});submit(a,'wrong1-1');submit(a,'wrong1-2');submit(a,'wrong1-3');const r=submit(a,'wrong1-4').r;
 assert.equal(r.model,null);assert.equal(typeof r.supportError,'string');assert.equal(r.state.materialIncorrectCount,4);assert.equal(r.state.answerHistory.length,4);assert.equal(r.state.modelShown[2],undefined);assert.equal(r.state.forcedModel,null);assert.ok(calls.model>=1);
});
test('malformed result/context and wrong mathematical question are rejected',()=>{
 const {adapter}=fixture();assert.throws(()=>J.create({adapter,question:{...q,answer:[1,1]},roundNumber:1,token:1}));
 assert.throws(()=>J.create({adapter,question:q,mode:'exam',phase:'middle',roundNumber:null,token:1}));
 adapter.judgeInput=()=>({result:'intermediate',stage:null});const a=J.create({adapter,question:q,roundNumber:1,token:1});assert.equal(a.begin('x',1).code,'JUDGMENT_FAILED');
});
test('legacy optional initial and incorrect-stage APIs preserved; no model for exam',()=>{
 const {adapter,calls}=fixture({legacy:true,forced:'final'});delete adapter.getInitialStage;delete adapter.getIncorrectStage;
 const a=J.create({adapter,question:{legacy:true},roundNumber:1,token:'one',legacy:true});submit(a,'wrong1-1');assert.equal(submit(a,'wrong1-2').r.state.forceTarget,'final');submit(a,'wrong1-3');assert.equal(submit(a,'wrong1-4').r.model,null);assert.equal(a.snapshot().forcedModel,null);assert.equal(calls.model,0);
});
test('already-final stage has no new forced destination; two wrongs do not disclose final answer',()=>{
 const {adapter,calls}=fixture({forced:'final'});adapter.getInitialStage=()=> 'final';adapter.getIncorrectStage=()=> 'final';
 const a=J.create({adapter,question:q,roundNumber:1,token:'one'});
 assert.equal(a.snapshot().currentStage,'final');const first=submit(a,'wrong1-1').r;assert.equal(first.model,null);assert.equal(first.state.stageIncorrectCount,1);
 const second=submit(a,'wrong1-2').r;assert.equal(second.forceChanged,false);assert.equal(second.state.forceTarget,null);assert.equal(second.state.stageIncorrectCount,2);assert.equal(second.model,null);assert.equal(second.state.forcedModel,null);assert.equal(calls.model,0);
 assert.equal(submit(a,'wrong1-3').r.model,null);assert.equal(calls.model,0);
});
test('numeric same-stage first forced activation starts at zero; accepted pending does not consume',()=>{
 const {a}=attempt({forced:1});submit(a,'wrong1-1');const second=submit(a,'wrong1-2').r;
 assert.equal(second.forceChanged,true);assert.equal(second.state.stageIncorrectCount,0);assert.equal(second.model.stage,1);assert.deepEqual(second.state.forcedModel,second.model);
 const before=a.snapshot();const pending=submit(a,'pending');assert.equal(pending.r.result,'pending');assert.equal(pending.plan.requiresSave,false);assert.deepEqual(a.snapshot(),before);
 assert.equal(submit(a,'wrong1-3').r.model,null);const fourth=submit(a,'wrong1-4').r;assert.equal(fourth.model,null);assert.deepEqual(fourth.state.forcedModel,second.model);
});
test('permitted earlier intermediate does not restart outstanding force target or lose its own count/model',()=>{
 const {a,calls}=attempt({forced:3});submit(a,'wrong1-1');const entered=submit(a,'wrong1-2').r;assert.deepEqual(entered.model,{input:'5/6',stage:3,model:true});
 assert.equal(a.snapshot().forceTarget,3);assert.equal(a.snapshot().currentStage,1);assert.equal(a.snapshot().reachedStage,0);assert.equal(a.snapshot().stageIncorrectCount,0);
 assert.equal(submit(a,'wrong1-3').r.state.wrongStageCounts[3],1);
 const step=submit(a,'step1').r;assert.equal(step.state.reachedStage,1);assert.equal(step.state.currentStage,2);assert.equal(step.state.forceTarget,3);assert.equal(step.state.wrongStageCounts[3],1);assert.equal(step.state.stageIncorrectCount,1);assert.deepEqual(step.state.forcedModel,entered.model);
 const model=submit(a,'wrong1-4').r;assert.equal(model.model,null);assert.deepEqual(model.state.forcedModel,entered.model);assert.equal(model.state.wrongStageCounts[3],2);assert.equal(calls.forced,1);assert.equal(calls.model,1);
 const further=submit(a,'step2').r;assert.equal(further.state.forceTarget,3);assert.equal(further.state.modelShown[3],true);assert.deepEqual(further.state.forcedModel,entered.model);assert.equal(further.state.wrongStageCounts[3],2);
 assert.equal(submit(a,'wrong1-5').r.model,null);assert.equal(calls.model,1);
});

// ver.7.17 explicitly suppresses a consecutive identical submitted wrong expression.
test('unchanged wrong expression no-op; changed wrong still increments and forces',()=>{const {a}=attempt();submit(a,'wrong1');const before=a.snapshot();const dup=a.begin('wrong1','one');assert.equal(dup.ok,true);assert.equal(dup.requiresSave,false);const ignored=a.finish(dup,{saved:true,token:'one'});assert.equal(ignored.result,'ignored');assert.deepEqual(a.snapshot(),before);const changed=submit(a,'wrong1-edited').r;assert.equal(changed.state.materialIncorrectCount,2);assert.equal(changed.forceChanged,true);});
