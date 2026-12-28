'use strict';
const test=require('node:test'),A=require('node:assert/strict'),E=require('../mathlab_engine.js'),a=require('../112103_mathlab.js');
const expected={materialId:'112103',materialName:'加法・減法',learningStageEnd:1,learningClearRate:0.8,prerequisiteMaterials:['112101','112102'],supportsExam:true,supportsStageNavigation:true,examConfig:{phases:['early','late'],questionCount:8,rowTimeSeconds:30,totalTimeSeconds:300,lpLimit:5,tpLimit:3,rowTimeoutMode:'cumulative',transitions:[{phase:'late',completedStage:3,cumulativeStars:300}]}};
const practice=(phase,previous)=>({material:'112103',mode:'practice',phase,count:100,seed:E.practiceSeed(a.metadata,phase),previous});
const exam=(phase,seed='1'.repeat(32),previous=[])=>({material:'112103',mode:'exam',phase,seed,count:8,previous});
test('formal metadata, problemSetId, updated generation version and all API methods',()=>{
 A.equal(E.metadataMatchesExpected(a.metadata,expected),true);A.equal(a.metadata.materialName,expected.materialName);A.equal(a.metadata.supportsStageNavigation,true);A.equal(a.metadata.generationVersion,2);A.equal(a.metadata.problemSetId,'112103-main');
 for(const k of ['generate','validate','getQuestionIdentity','getQuestionLabel','judgeInput','getInitialStage','getIncorrectStage','getForcedStage','getNormalHint','getForcedHint','getOperationHint','getForcedModel'])A.equal(typeof a[k],'function',k);
 for(const change of [m=>m.prerequisiteMaterials.pop(),m=>m.learningStageEnd=2,m=>m.examConfig.questionCount=10,m=>m.examConfig.rowTimeSeconds=20,m=>m.examConfig.transitions[0].completedStage=2,m=>m.examConfig.transitions[0].cumulativeStars=200]){const m=structuredClone(a.metadata);change(m);A.equal(E.metadataMatchesExpected(m,expected),false);}
});
test('actual deterministic S1..5, common generateRound identical to execute of actual history',async()=>{
 let previous=[];
 for(let phase=1;phase<=5;phase++){
  const r=practice(phase,previous),x=await E.execute(r,a),y=await E.generateRound({roundNumber:phase},a);
  A.equal(x.ok,true,JSON.stringify(x));A.deepEqual(x,y);
  A.equal(x.set.questions[0].number,(phase-1)*100+1);A.ok(E.isCompatibleRound(x.set,a.metadata));A.deepEqual(x.set.plan,{stage:phase,slots:100});
  A.ok(x.set.questions.every(q=>Object.keys(q.attrs).length===1&&Array.isArray(q.attrs.brackets)));
  previous=previous.concat(x.set.questions);
 }
 A.equal(previous.length,500);
});
test('S1 100 exact signed answer quotas, signed individual frequency and same answer adjacency',async()=>{
 const x=await E.execute(practice(1,[]),a);A.equal(x.ok,true);const qs=x.set.questions;
 const bins=[0,5,10,15,23],counts=(n,sg)=>bins.slice(1).map((hi,i)=>qs.filter(q=>q.terms.length===n&&Math.sign(q.answer[0])===sg&&Math.abs(q.answer[0])>bins[i]&&Math.abs(q.answer[0])<=hi).length);
 for(const sg of [-1,1]){A.deepEqual(counts(3,sg),[10,10,8,1]);A.deepEqual(counts(4,sg),[5,5,4,5]);}
 A.equal(qs.filter(q=>q.answer[0]===0).length,4);A.ok(qs.every((q,i)=>i===0||q.answer[0]!==qs[i-1].answer[0]));
 for(let k=1;k<=23;k++){const pos=qs.filter(q=>q.answer[0]===k).length,neg=qs.filter(q=>q.answer[0]===-k).length;A.ok(Math.abs(pos-neg)<=1);for(const f of [pos,neg])A.ok(f>=(k<=15?2:0)&&f<=(k<=10?4:k<=15?3:2));}
});
test('prior generation version incompatible, incorrect fixed seed and unsupported settings refused',async()=>{
 const x=await E.execute(practice(1,[]),a);A.equal(x.ok,true);A.equal(E.isCompatibleRound({...x.set,generationVersion:1},a.metadata),false);A.equal(E.isCompatibleRound({...x.set,problemSetId:'other'},a.metadata),false);
 A.equal((await E.execute({...practice(1,[]),seed:'different'},a)).code,'INVALID_SETTINGS');A.equal((await E.execute({...practice(1,[]),count:99},a)).code,'INVALID_COUNT');A.equal((await E.execute({...practice(1,[]),phase:6},a)).code,'INVALID_PHASE');
});
const q=(v,o,br)=>({number:1,id:String((v.length-3)*3+(o.every(x=>x==='+')?0:o.every(x=>x==='-')?1:2)),terms:v.map(x=>[x,1]),ops:o,attrs:{brackets:br},answer:[v.reduce((s,x,i)=>s+(i&&o[i-1]==='-'?-x:x),0),1]});
test('actual practice ordered formula key vs exam normalized signed multiset; label brackets/ops preserved',()=>{
 const p={mode:'practice',phase:1},e={mode:'exam',phase:'early'};
 const x=q([1,-2,-3,4],['+','-','-'],[1,2]),y=q([3,1,2,4],['+','-','-'],[]);
 A.notEqual(E.getQuestionIdentity(a,x,p),E.getQuestionIdentity(a,y,p));A.equal(E.getQuestionIdentity(a,x,e),E.getQuestionIdentity(a,y,e));
 const z=q([-1,2,3,4],['+','-','+'],[0]);A.notEqual(E.getQuestionIdentity(a,x,e),E.getQuestionIdentity(a,z,e));
 A.throws(()=>E.getQuestionIdentity(a,x),TypeError);A.equal(a.getQuestionLabel(x),'1+(-2)-(-3)-4');A.equal(a.getQuestionLabel(z),'(-1)+2-3+4');
});
test('actual exam each term/family fixed plan, previous canonical set and distinct absolute answer/math keys',async()=>{
 for(const phase of ['early','late']){
  const x=await E.execute(exam(phase),a);A.equal(x.ok,true);const y=await E.execute(exam(phase,'2'.repeat(32),x.set.questions),a);A.equal(y.ok,true);
  const qs=y.set.questions;A.equal(qs.length,8);A.equal(new Set(qs.map(q=>Math.abs(q.answer[0]))).size,8);A.equal(new Set(qs.map(q=>E.getQuestionIdentity(a,q,{mode:'exam',phase}))).size,8);
  A.equal(qs.filter(q=>q.answer[0]===0).length,1);A.equal(qs.filter(q=>q.answer[0]>0).length,y.set.plan.positive_answers);
  A.equal(qs.filter(q=>q.terms.some(([n])=>Math.abs(n)>=10)).length,y.set.plan.two_digit_questions);
 }
});
test('direct independent validator also refuses version/problemSetId mismatch without relying on engine',async()=>{const r=practice(1,[]),x=await E.execute(r,a);A.equal(x.ok,true);A.equal(a.validate(r,{...x.set,generationVersion:999}).ok,false);A.equal(a.validate(r,{...x.set,problemSetId:'bad'}).ok,false);});
test('production adapter no simulation settings or legacy generator API fallback',()=>{A.equal(a.generateRound,undefined);A.equal(a.generateExam,undefined);A.equal(a.discardLegacyGenerationHistory,undefined);A.ok(Object.isFrozen(a.metadata));A.ok(Object.isFrozen(a.metadata.examConfig.transitions));});
