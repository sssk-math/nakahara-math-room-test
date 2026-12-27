'use strict';
const test=require('node:test'),A=require('node:assert/strict'),E=require('../mathlab_engine.js'),a=require('../112101_mathlab.js');
const expected={materialId:'112101',materialName:'加法',learningStageEnd:2,learningClearRate:0.8,prerequisiteMaterials:[],supportsExam:true,supportsStageNavigation:true,examConfig:{phases:['early','late'],questionCount:10,rowTimeSeconds:20,totalTimeSeconds:300,lpLimit:5,tpLimit:3,rowTimeoutMode:'cumulative',transitions:[{phase:'late',completedStage:2,cumulativeStars:200}]}};
const practice=(phase,previous)=>({material:'112101',mode:'practice',phase,count:100,seed:E.practiceSeed(a.metadata,phase),previous});
const exam=(phase,seed='1'.repeat(32),previous=[])=>({material:'112101',mode:'exam',phase,seed,count:10,previous});
test('formal registration metadata and version; M04 actual 112101 positive',()=>{
 A.equal(E.metadataMatchesExpected(a.metadata,expected),true);A.equal(a.metadata.materialName,expected.materialName);A.equal(a.metadata.supportsStageNavigation,true);A.equal(a.metadata.generationVersion,4);A.equal(a.metadata.problemSetId,'112101-main');
 for(const k of ['generate','validate','getQuestionIdentity','getQuestionLabel','judgeInput','getInitialStage','getIncorrectStage','getForcedStage','getNormalHint','getForcedHint','getOperationHint','getForcedModel'])A.equal(typeof a[k],'function',k);
});
test('M04 analogous wrong actual 112101 metadata rejected by expected check',()=>{
 for(const change of [m=>m.prerequisiteMaterials=['112102'],m=>m.examConfig.questionCount=9,m=>m.examConfig.rowTimeSeconds=30,m=>m.examConfig.transitions[0].completedStage=3,m=>m.examConfig.transitions[0].cumulativeStars=100,m=>m.examConfig.phases=['early'],m=>m.learningStageEnd=1]){const m=structuredClone(a.metadata);change(m);A.equal(E.metadataMatchesExpected(m,expected),false)}
});
test('S1..5 canonical engine generation and previous sequence are independently validated; re-run same seed matches',async()=>{
 let previous=[];
 for(let phase=1;phase<=5;phase++){
  const r=practice(phase,previous),x=await E.execute(r,a),y=await E.generateRound({roundNumber:phase},a);
  A.equal(x.ok,true,JSON.stringify(x));A.deepEqual(x,y);
  A.equal(x.set.questions[0].number,(phase-1)*100+1);A.ok(E.isCompatibleRound(x.set,a.metadata));A.deepEqual([...x.set.plan.selectionOrder].sort((a,b)=>a-b),Array.from({length:100},(_,i)=>(phase-1)*100+i+1));
  previous=previous.concat(x.set.questions);
 }
 A.equal(previous.length,500);
});
test('generation version mismatch incompatible; arbitrary practice seed and count/phase reject',async()=>{
 const x=await E.execute(practice(1,[]),a);A.equal(x.ok,true);A.equal(E.isCompatibleRound({...x.set,generationVersion:3},a.metadata),false);A.equal(E.isCompatibleRound({...x.set,problemSetId:'other'},a.metadata),false);
 A.equal((await E.execute({...practice(1,[]),seed:'different'},a)).code,'INVALID_SETTINGS');
 A.equal((await E.execute({...practice(1,[]),count:99},a)).code,'INVALID_COUNT');
 A.equal((await E.execute({...practice(1,[]),phase:6},a)).code,'INVALID_PHASE');
});
test('actual mathematical key ignores display and reversed order; correct signed operands distinguished',()=>{
 const q=(n,m,display)=>({number:1,id:n>0?'1':'2',terms:[[n,1],[m,1]],ops:['+'],attrs:{display,answer_sign:'P'},answer:[n+m,1]});
 for(const ctx of [{mode:'practice',phase:1},{mode:'exam',phase:'late'}]){
  const k=E.getQuestionIdentity(a,q(8,-3,'basic'),ctx);A.equal(k,E.getQuestionIdentity(a,q(-3,8,'simplified'),ctx));A.notEqual(k,E.getQuestionIdentity(a,q(3,-8,'basic'),ctx));
 }
 A.throws(()=>E.getQuestionIdentity(a,q(8,-3,'basic')));
 A.equal(a.getQuestionLabel(q(8,-3,'basic')),'(+8)+(-3)');A.equal(a.getQuestionLabel(q(-3,8,'simplified')),'(-3)+8');
});
test('actual exam early/late use fixed count, valid independent response, requested seed, previous canonical set',async()=>{
 for(const p of ['early','late']){const x=await E.execute(exam(p),a);A.equal(x.ok,true);const y=await E.execute(exam(p,'2'.repeat(32),x.set.questions),a);A.equal(y.ok,true);A.equal(y.set.seed,'2'.repeat(32));A.equal(y.set.questions.length,10);A.equal(new Set(y.set.questions.map(q=>E.getQuestionIdentity(a,q,{mode:'exam',phase:p}))).size,10);}
});
test('production adapter has no simulation options, input injection or old API fallback',()=>{
 A.equal(a.generateRound,undefined);A.equal(a.generateExam,undefined);A.equal(a.discardLegacyGenerationHistory,undefined);A.ok(Object.isFrozen(a.metadata));A.ok(Object.isFrozen(a.metadata.examConfig.transitions));
});
