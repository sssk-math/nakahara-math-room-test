// Independent contract expectations from approved common specification ch. 6, 8.2
// and material ch. 7/8. No real materials, profile or Library are accessed.
'use strict';
const A=require('node:assert/strict'),fs=require('node:fs'),crypto=require('node:crypto');
const E=require('../mathlab/mathlab_engine.js');
const q={number:1,id:'0',terms:[[2,1],[3,1]],ops:['+'],answer:[5,1],attrs:{}};
const metadata=(id='112102')=>({materialId:id,materialName:'合成',generationVersion:1,problemSetId:'synthetic',learningStageEnd:1,learningClearRate:.8,prerequisiteMaterials:['112101'],allowedInputKeys:['1','2'],supportsExam:true,supportsStageNavigation:true,examConfig:{questionCount:id==='112202'?8:10,rowTimeSeconds:id==='112202'?30:20,totalTimeSeconds:300,lpLimit:5,tpLimit:3,rowTimeoutMode:'cumulative',phases:id==='112202'?['early','middle','late']:['early','late'],transitions:id==='112202'?[{phase:'middle',completedStage:1,cumulativeStars:100},{phase:'late',completedStage:3,cumulativeStars:300}]:[{phase:'late',completedStage:2,cumulativeStars:200}]}});
const fixture=()=>({metadata:metadata(),getQuestionIdentity:(q,c)=>c.mode+':'+c.phase+':'+q.id,getQuestionLabel:q=>q.terms.map(x=>x[0]).join('+'),getForcedModel:c=>c.currentStage==='final'?'5':'2+3',getInitialStage:()=>0,getIncorrectStage:()=>1,getForcedStage:()=>2,getNormalHint:()=>null,getForcedHint:()=>'',getOperationHint:()=>null,judgeInput:()=>({result:'correct',stage:2})});
const context=(mode='practice',phase=mode==='practice'?null:'early')=>({question:structuredClone(q),input:'5',mode,phase,roundNumber:mode==='practice'?1:null,acceptedSteps:[],acceptedStageSteps:[],answerHistory:[],reachedStage:0,currentStage:1,stageIncorrectCount:0,materialIncorrectCount:0,forceTarget:null});
const results=[];function t(name,f){try{f();results.push({name,pass:true});}catch(e){results.push({name,pass:false,error:e.message});console.log('FAIL',name,e.message);process.exitCode=1}}
const rejectIdentity=(c,value='key')=>{const a=fixture();let called=0;a.getQuestionIdentity=()=>{called++;return value};A.throws(()=>E.getQuestionIdentity(a,q,c));A.equal(called,0)};
for(const c of [undefined,null,{}, {mode:'bad',phase:1},{mode:'practice'},{mode:'practice',phase:null},{mode:'practice',phase:0},{mode:'practice',phase:6},{mode:'practice',phase:'early'},{mode:'exam',phase:1},{mode:'exam',phase:'middle'},{mode:'exam',phase:'bad'}, {mode:'exam',phase:null}])t('J06 reject '+JSON.stringify(c),()=>rejectIdentity(c));
for(const phase of [1,2,3,4,5])t('J06 practice explicit '+phase,()=>A.equal(E.getQuestionIdentity(fixture(),q,{mode:'practice',phase}),'practice:'+phase+':0'));
for(const phase of ['early','late'])t('J06 exam explicit '+phase,()=>A.equal(E.getQuestionIdentity(fixture(),q,{mode:'exam',phase}),'exam:'+phase+':0'));
t('J06 middle only 3-phase registered fixture',()=>{const a=fixture();a.metadata=metadata('112202');A.equal(E.getQuestionIdentity(a,q,{mode:'exam',phase:'middle'}),'exam:middle:0');});
for(const v of ['', '  ', null, 0, [], {},undefined])t('J06 invalid identity result '+JSON.stringify(v),()=>{const a=fixture();a.getQuestionIdentity=()=>v;A.throws(()=>E.getQuestionIdentity(a,q,{mode:'practice',phase:1}));});
for(const v of ['', '  ', null, 0, [], {},undefined])t('J05 invalid target model '+JSON.stringify(v),()=>{const a=fixture();a.getForcedModel=()=>v;A.throws(()=>E.getForcedModel(a,context()));});
t('J05 missing provider',()=>{const a=fixture();delete a.getForcedModel;A.throws(()=>E.getForcedModel(a,context()));});
t('J05 exam model forbidden without invocation',()=>{const a=fixture();let count=0;a.getForcedModel=()=>{count++;return '5'};A.throws(()=>E.getForcedModel(a,context('exam')));A.equal(count,0);});
t('J05 nonempty model copied context / no adjudication',()=>{const a=fixture(),c=context();const before=JSON.stringify(c);let called=0;a.judgeInput=()=>{called++;return {result:'correct',stage:2}};a.getForcedModel=x=>{x.acceptedSteps.push('bad');x.materialIncorrectCount=99;return '2+3'};A.equal(E.getForcedModel(a,c),'2+3');A.equal(JSON.stringify(c),before);A.equal(called,0);});
t('J05 final stage model string',()=>{const c=context();c.currentStage='final';A.equal(E.getForcedModel(fixture(),c),'5')});
for(const m of ['getNormalHint','getForcedHint','getOperationHint'])t(m+' null remains allowed',()=>{const a=fixture();a[m]=()=>null;A.equal(E[m](a,context()),null)});
for(const m of ['getInitialStage','getForcedStage','getIncorrectStage'])for(const stage of [0,1,5,'final'])t(m+' approved stage '+stage,()=>{const a=fixture();a[m]=()=>stage;A.equal(E[m](a,context()),stage)});
for(const mode of ['practice','exam'])for(const input of ['', ' ', '\u3000', '\n\t'])t(mode+' empty bypass '+JSON.stringify(input),()=>{const a=fixture();let called=0;a.judgeInput=()=>{called++;return {result:'correct',stage:2}};const c=context(mode);c.input=input;A.deepEqual(E.judgeInput(c,a),{result:'ignored',stage:null,reason:'empty'});A.equal(called,0);});
for(const mode of ['practice','exam'])for(const [result,stage] of [['correct',2],['intermediate',1],['incorrect',null],['ignored',null]])t(mode+' structured result '+result,()=>{const a=fixture();a.judgeInput=()=>({result,stage});A.deepEqual(E.judgeInput(context(mode),a),{result,stage})});
for(const mode of ['practice','exam'])for(const reason of ['requiredStep','range'])t(mode+' valid pending '+reason,()=>{const a=fixture();a.judgeInput=()=>({result:'pending',stage:null,reason});A.deepEqual(E.judgeInput(context(mode),a),{result:'pending',stage:null,reason});});
for(const result of [null,{}, {result:'unknown',stage:1},{result:'correct',stage:-1},{result:'incorrect',stage:'bad'},{result:'pending',stage:null,reason:0}])t('invalid JudgeResult '+JSON.stringify(result),()=>{const a=fixture();a.judgeInput=()=>result;A.throws(()=>E.judgeInput(context(),a));});
const corrections=[
 ['112102 prereq missing','112102',m=>m.prerequisiteMaterials=[]],
 ['112102 count','112102',m=>m.examConfig.questionCount=9],
 ['112102 row','112102',m=>m.examConfig.rowTimeSeconds=30],
 ['112102 late stage','112102',m=>m.examConfig.transitions[0].completedStage=3],
 ['112102 late stars','112102',m=>m.examConfig.transitions[0].cumulativeStars=100],
 ['112202 middle missing','112202',m=>{m.examConfig.phases=['early','late'];m.examConfig.transitions.shift()}]
];
for(const [label,id,alter] of corrections)t('M04 expected specific '+label,()=>{const wanted=metadata(id);const m=structuredClone(wanted);alter(m);A.equal(E.metadataMatchesExpected(m,wanted),false);});
const J=require('../mathlab/mathlab_judgment.js');
const makeAttempt=({mode='practice',legacy=false,adapter=fixture(),token='attempt-1'}={})=>J.create({adapter,question:q,mode,phase:mode==='exam'?'early':null,roundNumber:mode==='practice'?1:null,token,legacy});
const commit=(attempt,input,saved=true,token='attempt-1')=>{const plan=attempt.begin(input,token);A.equal(plan.ok,true,plan.reason||plan.code);return attempt.finish(plan,{saved,token});};
const scripted=()=>{
 let modelCalls=0,judgeCalls=0,forcedCalls=0;
 const a=fixture();
 a.judgeInput=c=>{judgeCalls++;return c.input==='2+3'?{result:'intermediate',stage:2}:c.input==='5'?{result:'correct',stage:3}:c.input==='pending'?{result:'pending',stage:null,reason:'requiredStep'}:{result:'incorrect',stage:null};};
 a.getIncorrectStage=c=>c.input==='wrong-stage-2'?2:1;
 a.getForcedStage=()=>{forcedCalls++;return 2};
 a.getForcedModel=c=>{modelCalls++;return c.currentStage==='final'?'5':'2+3'};
 return {a,calls:()=>({modelCalls,judgeCalls,forcedCalls})};
};
t('J2 empty and correct-required-step pending do not consume exercise counters/history',()=>{
 const {a,calls}=scripted(),u=makeAttempt({adapter:a});const before=u.snapshot();
 A.equal(commit(u,'').result,'ignored');A.deepEqual(u.snapshot(),before);A.equal(calls().judgeCalls,0);
 A.equal(commit(u,'pending').result,'pending');A.deepEqual(u.snapshot(),before);A.equal(calls().modelCalls,0);
});
t('J2 failed save restores entire state including force flags and histories',()=>{
 const {a,calls}=scripted(),u=makeAttempt({adapter:a});A.equal(commit(u,'wrong-1').ok,true);
 const before=u.snapshot(),candidate=u.begin('wrong-2','attempt-1');A.equal(candidate.ok,true);A.equal(candidate.requiresSave,true);A.equal(candidate.forceChanged,false);A.equal(calls().forcedCalls,0);
 A.deepEqual(u.snapshot(),before);A.equal(u.finish(candidate,{saved:false,token:'attempt-1'}).code,'SAVE_FAILED');A.deepEqual(u.snapshot(),before);A.equal(calls().forcedCalls,0);A.equal(calls().modelCalls,0);
});
t('J2 distinct erroneous stages, force arrival zero, second overall error immediate model once / no acceptance',()=>{
 const {a,calls}=scripted(),u=makeAttempt({adapter:a});
 const one=commit(u,'wrong-1'); A.equal(one.state.materialIncorrectCount,1);A.equal(one.state.wrongStageCounts['1'],1);A.equal(one.model,null);
 const two=commit(u,'wrong-stage-2');A.equal(two.state.materialIncorrectCount,2);A.equal(two.state.forceTarget,2);A.equal(two.state.stageIncorrectCount,0);A.deepEqual(two.state.wrongStageCounts,{});A.deepEqual(two.model,{input:'2+3',stage:2,model:true});A.deepEqual(two.state.forcedModel,two.model);A.equal(two.state.modelShown['2'],true);
 const three=commit(u,'wrong-2');A.equal(three.state.stageIncorrectCount,1);A.equal(three.model,null);A.deepEqual(three.state.forcedModel,two.model);
 const four=commit(u,'wrong-3');A.equal(four.state.stageIncorrectCount,2);A.equal(four.model,null);A.deepEqual(four.state.forcedModel,two.model);
 A.equal(calls().modelCalls,1);A.equal(calls().forcedCalls,1);A.equal(calls().judgeCalls,4);
 A.deepEqual(four.state.acceptedSteps,[]);A.equal(four.state.answerHistory.length,4);A.equal(four.state.materialIncorrectCount,4);A.equal(four.state.locked,false);
 const five=commit(u,'wrong-4');A.equal(five.model,null);A.equal(calls().modelCalls,1);A.equal(five.state.stageIncorrectCount,3);A.deepEqual(five.state.forcedModel,two.model);
 const step=commit(u,'2+3');A.equal(step.state.forceTarget,null);A.deepEqual(step.state.modelShown,{});A.equal(step.state.forcedModel,null);A.equal(step.state.stageIncorrectCount,0);A.equal(step.state.materialIncorrectCount,5);
 const final=commit(u,'5');A.equal(final.state.locked,true);A.equal(final.state.materialIncorrectCount,5);A.equal(u.begin('5','attempt-1').ok,false);
});
t('J2 no forced move path, no model provider invocation (legacy explicit absence)',()=>{
 const {a,calls}=scripted();a.getForcedStage=()=>null;const u=makeAttempt({adapter:a,legacy:true});
 A.equal(commit(u,'wrong-1').model,null);const two=commit(u,'wrong-2');A.equal(two.model,null);A.equal(two.state.forceTarget,null);A.equal(two.state.forcedModel,null);
 A.equal(commit(u,'wrong-3').model,null);A.equal(calls().modelCalls,0);A.equal(u.snapshot().materialIncorrectCount,3);
});
t('J2 direct-final stage with no new intermediate destination never displays final answer',()=>{
 const {a,calls}=scripted();a.getInitialStage=()=> 'final';a.getIncorrectStage=()=> 'final';a.getForcedStage=()=> 'final';const u=makeAttempt({adapter:a});
 const first=commit(u,'wrong-1');A.equal(first.state.currentStage,'final');A.equal(first.model,null);
 const second=commit(u,'wrong-2');A.equal(second.forceChanged,false);A.equal(second.model,null);A.equal(second.state.forcedModel,null);A.equal(second.state.materialIncorrectCount,2);
 A.equal(commit(u,'wrong-3').model,null);A.equal(calls().modelCalls,0);
});
t('J2 unavailable model after save preserves actual mistake and avoids false acceptance',()=>{
 const {a}=scripted();a.getForcedStage=()=>2;a.getForcedModel=()=>null;
 const u=makeAttempt({adapter:a});A.equal(commit(u,'wrong-1').ok,true);
 const second=commit(u,'wrong-2');A.equal(second.ok,true);A.equal(typeof second.supportError,'string');A.equal(second.model,null);
 A.equal(second.state.materialIncorrectCount,2);A.equal(second.state.forceTarget,2);A.equal(second.state.forcedModel,null);A.equal(second.state.answerHistory.length,2);A.deepEqual(second.state.acceptedSteps,[]);A.equal(second.state.locked,false);
});
t('J2 permitted earlier intermediate does not reset continuing forced destination count/model marker',()=>{
 const {a,calls}=scripted();a.getForcedStage=()=>3;a.getForcedModel=()=>{return 'target-model'};
 a.judgeInput=c=>c.input==='earlier'?{result:'intermediate',stage:1}:c.input==='middle'?{result:'intermediate',stage:2}:c.input==='target'?{result:'intermediate',stage:3}:{result:'incorrect',stage:null};
 const u=makeAttempt({adapter:a});commit(u,'wrong-1');const moved=commit(u,'wrong-2');A.equal(moved.state.forceTarget,3);A.deepEqual(moved.model,{input:'target-model',stage:3,model:true});A.deepEqual(moved.state.forcedModel,moved.model);
 commit(u,'wrong-3');const early=commit(u,'earlier');A.equal(early.state.forceTarget,3);A.equal(early.state.wrongStageCounts['3'],1);A.deepEqual(early.state.forcedModel,moved.model);
 const second=commit(u,'wrong-4');A.equal(second.model,null);A.deepEqual(second.state.forcedModel,moved.model);
 const middle=commit(u,'middle');A.equal(middle.state.forceTarget,3);A.equal(middle.state.modelShown['3'],true);A.deepEqual(middle.state.forcedModel,moved.model);
 A.equal(commit(u,'wrong-5').model,null);const target=commit(u,'target');A.equal(target.state.forceTarget,null);A.deepEqual(target.state.modelShown,{});A.equal(target.state.forcedModel,null);A.deepEqual(target.state.wrongStageCounts,{});A.equal(target.state.materialIncorrectCount,5);
});
t('J2 old plan stale token, duplicated begin/finish blocked; cancel does not commit',()=>{
 const {a}=scripted(),u=makeAttempt({adapter:a});
 A.equal(u.begin('wrong','old-token').ok,false);
 const plan=u.begin('wrong','attempt-1');A.equal(plan.ok,true);A.equal(u.begin('wrong','attempt-1').code,'PENDING_JUDGMENT');
 A.equal(u.finish(plan,{saved:true,token:'old'}).ok,false);u.cancel();A.equal(u.finish(plan,{saved:true,token:'attempt-1'}).ok,false);A.equal(u.snapshot().materialIncorrectCount,0);
});
t('J2 exam ignored/pending marked history, no exercise save/model/forced',()=>{
 const {a,calls}=scripted(),u=makeAttempt({adapter:a,mode:'exam'});
 for(const input of ['', 'pending','wrong-1','wrong-2','wrong-3']){const p=u.begin(input,'attempt-1');A.equal(p.ok,true,p.reason||p.code);A.equal(p.requiresSave,false);A.equal(p.model,null);A.equal(u.finish(p,{saved:true,token:'attempt-1'}).ok,true);}
 const state=u.snapshot();A.equal(state.answerHistory.length,5);A.equal(state.materialIncorrectCount,3);A.equal(state.forceTarget,null);A.equal(state.forcedModel,null);A.deepEqual(state.modelShown,{});A.equal(calls().modelCalls,0);A.equal(calls().forcedCalls,0);
});
const result={scope:'synthetic engine and judgment state contract; mathematics remains material responsibility',hashes:Object.fromEntries(['mathlab_engine','mathlab_judgment'].map(name=>[name,crypto.createHash('sha256').update(fs.readFileSync(require.resolve('../mathlab/'+name+'.js'))).digest('hex')])),total:results.length,passed:results.filter(r=>r.pass).length,results};
if(process.env.MATHLAB_JUDGMENT_CONTRACT_RESULTS)fs.writeFileSync(process.env.MATHLAB_JUDGMENT_CONTRACT_RESULTS,JSON.stringify(result,null,2));
console.log('total',result.total,'passed',result.passed);
