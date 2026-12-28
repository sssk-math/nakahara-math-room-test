'use strict';
const test=require('node:test'),A=require('node:assert/strict'),E=require('../mathlab_engine.js'),a=require('../112102_mathlab.js');
const expected={materialId:'112102',materialName:'減法',learningStageEnd:1,learningClearRate:0.8,prerequisiteMaterials:['112101'],supportsExam:true,supportsStageNavigation:true,examConfig:{phases:['early','late'],questionCount:10,rowTimeSeconds:20,totalTimeSeconds:300,lpLimit:5,tpLimit:3,rowTimeoutMode:'cumulative',transitions:[{phase:'late',completedStage:2,cumulativeStars:200}]}};
const practice=(phase,previous)=>({material:'112102',mode:'practice',phase,count:100,seed:E.practiceSeed(a.metadata,phase),previous});
const exam=(phase,seed='1'.repeat(32),previous=[])=>({material:'112102',mode:'exam',phase,seed,count:10,previous});
test('formal registration metadata and version; M04 actual 112102 positive',()=>{
 A.equal(E.metadataMatchesExpected(a.metadata,expected),true);A.equal(a.metadata.materialName,expected.materialName);A.equal(a.metadata.supportsStageNavigation,true);A.equal(a.metadata.generationVersion,3);A.equal(a.metadata.problemSetId,'112102-main');
 for(const k of ['generate','validate','getQuestionIdentity','getQuestionLabel','judgeInput','getInitialStage','getIncorrectStage','getForcedStage','getNormalHint','getForcedHint','getOperationHint','getForcedModel'])A.equal(typeof a[k],'function',k);
});
for(const [item,change] of [
 ['T060 prerequisite missing',m=>m.prerequisiteMaterials=[]],
 ['T061 wrong count 9',m=>m.examConfig.questionCount=9],
 ['T062 wrong row time 30',m=>m.examConfig.rowTimeSeconds=30],
 ['T063 wrong late S3',m=>m.examConfig.transitions[0].completedStage=3],
 ['T064 wrong cumulative 100',m=>m.examConfig.transitions[0].cumulativeStars=100]
])test('M04 '+item+' refused by formal expected check',()=>{const m=structuredClone(a.metadata);change(m);A.equal(E.metadataValid(m),true);A.equal(E.metadataMatchesExpected(m,expected),false)});
test('S1..5 canonical execute independently verifies and regenerates identical order; actual earlier practice never biases selection',async()=>{
 let previous=[];
 for(let phase=1;phase<=5;phase++){
  const r=practice(phase,previous),x=await E.execute(r,a),y=await E.generateRound({roundNumber:phase},a);
  A.equal(x.ok,true,JSON.stringify(x));A.deepEqual(x,y);
  A.equal(x.set.questions[0].number,(phase-1)*100+1);A.ok(E.isCompatibleRound(x.set,a.metadata));A.deepEqual([...x.set.plan.selectionOrder].sort((a,b)=>a-b),Array.from({length:100},(_,i)=>(phase-1)*100+i+1));
  if(phase>1){
   const changed=previous.map(q=>({...q,terms:[[1,1],[2,1]],answer:[-1,1]}));
   // The engine builds authentic prior stages in production. Here intentionally
   // synthetic prior math proves generator independence; not a valid validator input.
   A.deepEqual(a.generate({...r,previous:changed}),a.generate(r));
  }
  previous=previous.concat(x.set.questions);
 }
 A.equal(previous.length,500);
});
test('old generation 2 incompatible; arbitrary practice seed and count/phase reject',async()=>{
 const x=await E.execute(practice(1,[]),a);A.equal(x.ok,true);A.equal(E.isCompatibleRound({...x.set,generationVersion:2},a.metadata),false);A.equal(E.isCompatibleRound({...x.set,problemSetId:'other'},a.metadata),false);
 A.equal((await E.execute({...practice(1,[]),seed:'different'},a)).code,'INVALID_SETTINGS');
 A.equal((await E.execute({...practice(1,[]),count:99},a)).code,'INVALID_COUNT');
 A.equal((await E.execute({...practice(1,[]),phase:6},a)).code,'INVALID_PHASE');
});
const q=(n,m,display)=>({number:1,id:n>0?(m>0?'0':'1'):(m>0?'2':'3'),terms:[[n,1],[m,1]],ops:['-'],attrs:{display,answer_sign:n-m>0?'P':n-m<0?'N':'Z'},answer:[n-m,1]});
test('actual ordered practice key / unordered exam key; addition normalization alone is not a duplicate',()=>{
 const p={mode:'practice',phase:1},e={mode:'exam',phase:'late'},left=q(7,-3,'basic'),reverse=q(-3,7,'basic');
 A.notEqual(E.getQuestionIdentity(a,left,p),E.getQuestionIdentity(a,reverse,p));A.equal(E.getQuestionIdentity(a,left,e),E.getQuestionIdentity(a,reverse,e));
 A.equal(E.getQuestionIdentity(a,left,p),E.getQuestionIdentity(a,q(7,-3,'simplified'),p));
 A.notEqual(E.getQuestionIdentity(a,q(7,3,'basic'),e),E.getQuestionIdentity(a,q(-3,-7,'basic'),e));A.throws(()=>E.getQuestionIdentity(a,left));
});
test('all prescribed display forms reconstruct exact operand order',()=>{
 A.equal(a.getQuestionLabel(q(8,3,'basic')),'(+8)-(+3)');
 A.equal(a.getQuestionLabel(q(3,8,'simplified')),'3-8');
 A.equal(a.getQuestionLabel(q(4,-6,'simplified')),'4-(-6)');
 A.equal(a.getQuestionLabel(q(-4,-7,'simplified')),'-4-(-7)');
 A.equal(a.getQuestionLabel(q(-4,6,'left_bare')),'-4-(+6)');
 A.equal(a.getQuestionLabel(q(-4,6,'right_bare')),'(-4)-6');
 A.equal(a.getQuestionLabel(q(-4,6,'both_bare')),'-4-6');
});
test('actual exam early/late independent response and previous canonical set, all reverse duplicates absent',async()=>{
 for(const p of ['early','late']){const x=await E.execute(exam(p),a);A.equal(x.ok,true);const y=await E.execute(exam(p,'2'.repeat(32),x.set.questions),a);A.equal(y.ok,true);A.equal(y.set.seed,'2'.repeat(32));A.equal(y.set.questions.length,10);A.equal(new Set(y.set.questions.map(q=>E.getQuestionIdentity(a,q,{mode:'exam',phase:p}))).size,10);}
});
test('production adapter has no simulation options or old API fallback',()=>{A.equal(a.generateRound,undefined);A.equal(a.generateExam,undefined);A.equal(a.discardLegacyGenerationHistory,undefined);A.ok(Object.isFrozen(a.metadata));A.ok(Object.isFrozen(a.metadata.examConfig.transitions));});
