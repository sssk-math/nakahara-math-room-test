'use strict';
const test=require('node:test'),A=require('node:assert/strict'),E=require('../mathlab_engine.js');
const q=number=>({number:number??1,id:'0',terms:[[1,2],[1,3]],ops:['+'],answer:[5,6],attrs:{}});
const layout={
 '112101':[10,20,2,[],2],'112102':[10,20,1,['112101'],2],'112103':[8,30,1,['112101','112102'],3],
 '112104':[6,45,2,['112103'],2],'112201':[10,20,1,['112103'],2],'112202':[8,30,2,['112201'],3],
 '112203':[6,45,1,['112201','112202'],2],'112204':[6,45,1,['112203'],2]
};
function adapter(id='112101'){
 const [questionCount,rowTimeSeconds,learningStageEnd,pre,late]=layout[id],middle=id==='112202';
 return {metadata:{materialId:id,materialName:'synthetic',generationVersion:1,problemSetId:'fixture',
  learningStageEnd,learningClearRate:.8,prerequisiteMaterials:[...pre],allowedInputKeys:[],
  supportsExam:true,supportsStageNavigation:true,examConfig:{phases:middle?['early','middle','late']:['early','late'],
   questionCount,rowTimeSeconds,totalTimeSeconds:300,lpLimit:5,tpLimit:3,rowTimeoutMode:'cumulative',
   transitions:[...(middle?[{phase:'middle',completedStage:1,cumulativeStars:100}]:[]),{phase:'late',completedStage:late,cumulativeStars:late*100}]}},
  getForcedModel:()=> '5/6',getQuestionIdentity:(question,c)=>c.mode+':'+c.phase+':'+question.id,
  getQuestionLabel:()=> '(1)/(2)+(1)/(3)',getNormalHint:()=>null,
  judgeInput(){throw Error('model must not judge')},getForcedStage(){throw Error('model must not select another stage')}
 };
}
const context=()=>({question:q(),input:'wrong',mode:'practice',phase:null,roundNumber:1,acceptedSteps:[],acceptedStageSteps:[],answerHistory:[],reachedStage:0,currentStage:1,stageIncorrectCount:2,materialIncorrectCount:2,forceTarget:null});
test('explicit practice model request returns exact nonempty string; zero is a valid model',()=>{
 const a=adapter(),c=context();let n=0;
 a.getForcedModel=x=>{n++;A.deepEqual(x,c);return ' 0 '};
 A.equal(E.getForcedModel(a,c),' 0 ');A.equal(n,1);
 A.deepEqual(c,context());
});
test('model targets ordinary, forced intermediate and final stages without changing judge or stage policy',()=>{
 const a=adapter();
 for(const [c,expected] of [[context(),'1/2+1/3'],[{...context(),forceTarget:1},'3/6+2/6'],[{...context(),forceTarget:'final',currentStage:'final',reachedStage:2},'5/6']]){
  a.getForcedModel=given=>{A.equal(given.forceTarget,c.forceTarget);return expected};
  A.equal(E.getForcedModel(a,c),expected);
 }
});
test('J05 old T203: null target result rejects even if fixture has zero prior mistakes',()=>{
 const a=adapter();a.getForcedModel=()=>null;
 const old={...context(),currentStage:0,stageIncorrectCount:0,materialIncorrectCount:0};
 A.throws(()=>E.getForcedModel(a,old),TypeError);
});
for(const [name,value] of [['undefined',undefined],['blank',''],['spaces',' \t\r\n　 '],['number',0],['object',{model:'5/6'}],['promise',Promise.resolve('5/6')],['false',false]]){
 test('model rejects '+name,()=>{const a=adapter();a.getForcedModel=()=>value;A.throws(()=>E.getForcedModel(a,context()),{name:'TypeError',message:'ForcedModel'});});
}
test('missing/throwing model provider becomes safe typed refusal, does not leak exception text',()=>{
 const a=adapter();delete a.getForcedModel;
 A.throws(()=>E.getForcedModel(a,context()),{name:'TypeError',message:'ForcedModel'});
 a.getForcedModel=()=>{throw Error('private exception')};
 A.throws(()=>E.getForcedModel(a,context()),{name:'TypeError',message:'ForcedModel'});
});
test('model provider cannot mutate caller context, including immutable question and histories',()=>{
 const a=adapter(),c=context(),snapshot=structuredClone(c);
 a.getForcedModel=ctx=>{ctx.question.answer[0]=999;ctx.acceptedSteps.push('not accepted');ctx.answerHistory.push({fake:true});ctx.stageIncorrectCount=0;return '5/6'};
 A.equal(E.getForcedModel(a,c),'5/6');A.deepEqual(c,snapshot);
});
test('model forbidden in all 17 exam phases; never invokes provider',()=>{
 let phases=0;
 for(const id of Object.keys(layout)){
  const a=adapter(id);let calls=0;a.getForcedModel=()=>{calls++;return '5/6'};
  for(const phase of a.metadata.examConfig.phases){
   A.throws(()=>E.getForcedModel(a,{...context(),mode:'exam',phase,roundNumber:null}),{name:'TypeError',message:'ModelContext'});
   phases++;
  }
  A.equal(calls,0);
 }
 A.equal(phases,17);
});
test('malformed model context and invalid stage refuse before provider runs',()=>{
 const a=adapter();a.getForcedModel=()=>{throw Error('unexpected invocation')};
 for(const c of [null,{...context(),mode:'bad'},{...context(),currentStage:-1},{...context(),stageIncorrectCount:-1},{...context(),phase:1}]){
  A.throws(()=>E.getForcedModel(a,c),{name:'TypeError',message:'ModelContext'});
 }
});
test('J06 old T210: identity context omitted is refused before adapter runs',()=>{
 const a=adapter();let calls=0;a.getQuestionIdentity=()=>{calls++;return 'key'};
 A.throws(()=>E.getQuestionIdentity(a,q(),undefined),{name:'TypeError',message:'IdentityContext'});
 A.throws(()=>E.getQuestionIdentity(a,q()),{name:'TypeError',message:'IdentityContext'});
 A.equal(calls,0);
});
test('T207 fixture distinction: JudgeContext practice phase null rejects, explicit generation phase 1 succeeds',()=>{
 const a=adapter();a.getQuestionIdentity=()=> '1/2+1/3';
 A.throws(()=>E.getQuestionIdentity(a,q(),{...context(),currentStage:0,stageIncorrectCount:0,materialIncorrectCount:0}),{name:'TypeError',message:'IdentityContext'});
 A.equal(E.getQuestionIdentity(a,q(),{mode:'practice',phase:1}),'1/2+1/3');
});
test('identity requires mode and exact practice stage or registered exam phase, never infers from question number',()=>{
 let calls=0;
 for(const id of Object.keys(layout)){
  const a=adapter(id);a.getQuestionIdentity=(question,c)=>{calls++;return [c.mode,c.phase,question.number].join(':')};
  for(let stage=1;stage<=5;stage++)A.equal(E.getQuestionIdentity(a,q(1),{mode:'practice',phase:stage}),'practice:'+stage+':1');
  for(const phase of a.metadata.examConfig.phases)A.equal(E.getQuestionIdentity(a,q(401),{mode:'exam',phase}),'exam:'+phase+':401');
 }
 A.equal(calls,40+17);
});
test('identity rejects malformed context and out-of-range phases without calling adapter',()=>{
 const a=adapter('112102');let calls=0;a.getQuestionIdentity=()=>{calls++;return 'key'};
 for(const c of [null,{}, {mode:'practice'}, {mode:'practice',phase:null},{mode:'practice',phase:0},{mode:'practice',phase:6},{mode:'practice',phase:1.5},{mode:'practice',phase:'1'},
 {mode:'exam'},{mode:'exam',phase:null},{mode:'exam',phase:1},{mode:'exam',phase:'middle'},{mode:'exam',phase:'other'},{mode:'other',phase:1}]){
  A.throws(()=>E.getQuestionIdentity(a,q(),c),{name:'TypeError',message:'IdentityContext'});
 }
 A.equal(calls,0);
});
test('exam identity refuses missing/invalid metadata or unsupported exam, but legal middle phase is permitted',()=>{
 const a=adapter('112202');
 A.equal(E.getQuestionIdentity(a,q(),{mode:'exam',phase:'middle'}),'exam:middle:0');
 a.metadata.supportsExam=false;
 A.throws(()=>E.getQuestionIdentity(a,q(),{mode:'exam',phase:'middle'}),TypeError);
 delete a.metadata;
 A.throws(()=>E.getQuestionIdentity(a,q(),{mode:'exam',phase:'middle'}),TypeError);
});
test('identity cannot return empty/blank/nonstring keys; normal label and optional hint contract unchanged',()=>{
 const a=adapter();
 for(const x of ['', '   ', null, undefined, 0, {}]){a.getQuestionIdentity=()=>x;A.throws(()=>E.getQuestionIdentity(a,q(),{mode:'practice',phase:1}),TypeError);}
 A.equal(E.getQuestionLabel(a,q()),'(1)/(2)+(1)/(3)');
 A.equal(E.getNormalHint(a,context()),null);
});

test('T177 authoritative practice pending is accepted without a fabricated incorrect verdict',()=>{
 const a=adapter(),c=context(),before=structuredClone(c);
 a.judgeInput=()=>({result:'pending',stage:0});
 A.deepEqual(E.judgeInput(c,a),{result:'pending',stage:0});
 A.deepEqual(c,before);
});
test('formal material-provided practice and exam pending preserve reason and state, while invalid verdict shape rejects',()=>{
 const cases=[
  [adapter('112104'),context(),{result:'pending',stage:null,reason:'range'}],
  [adapter('112204'),{...context(),forceTarget:3},{result:'pending',stage:null,reason:'requiredStep'}],
  [adapter('112104'),{...context(),mode:'exam',phase:'early',roundNumber:null},{result:'pending',stage:null,reason:'requiredStep'}]
 ];
 for(const [a,c,want] of cases){
  const before=structuredClone(c);let calls=0;a.judgeInput=()=>{calls++;return want};
  A.deepEqual(E.judgeInput(c,a),want);A.equal(calls,1);A.deepEqual(c,before);
  a.judgeInput=()=>({...want,reason:{}});
  A.throws(()=>E.judgeInput(c,a),TypeError);
 }
});
