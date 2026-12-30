// Synthetic-only storage/runtime contract test. No registered/opened product.
const {test}=require('node:test'),assert=require('node:assert/strict');
const S=require('../mathlab_storage_schema.js'),R=require('../mathlab_records.js'),T=require('../mathlab_exam_runtime.js'),E=require('../mathlab_engine.js');
const id='999998',pe='1'.repeat(32),ee='2'.repeat(32),now='2026-12-30T00:00:00Z';
const metadata={materialId:id,materialName:'synthetic linear fixture',questionType:'linear',idCount:13,generationVersion:1,problemSetId:'synthetic-fixture',
 learningStageEnd:2,learningClearRate:0.8,prerequisiteMaterials:[],prerequisiteStages:{},allowedInputKeys:['digits','x','+','-'],supportsExam:true,supportsStageNavigation:true,
 examConfig:{phases:['early','middle','late'],phaseSettings:{early:{questionCount:6,rowTimeSeconds:30},middle:{questionCount:5,rowTimeSeconds:45},late:{questionCount:4,rowTimeSeconds:60}},totalTimeSeconds:300,lpLimit:5,tpLimit:3,rowTimeoutMode:'cumulative',transitions:[{phase:'middle',completedStage:1,cumulativeStars:100},{phase:'late',completedStage:2,cumulativeStars:200}]}};
const q=(n)=>({type:'linear',number:n,id:String((n-1)%13),variable:'x',expression:{kind:'binary',op:'+',left:{kind:'binary',op:'*',multiplicationStyle:'implicit',left:{kind:'decimal',whole:String(n),fractional:'00'},right:{kind:'variable',name:'x'}},right:{kind:'group',child:{kind:'unary',op:'-',child:{kind:'fraction',numerator:{kind:'integer',digits:'2'},denominator:{kind:'integer',digits:'4'}}}}},answer:{variable:'x',coefficient:[n,1],constant:[-1,2]},attrs:{source:'synthetic'}});
const setup=()=>assert.equal(S.registerMaterial(metadata),true);
const initial=()=>S.newRecord({materialId:id,practiceEpoch:pe,examEpoch:ee});
const opts={materialId:id,generationVersion:1,problemSetId:metadata.problemSetId};
const raw=JSON.stringify;
function practiceSet(){return {material:id,mode:'practice',phase:1,seed:E.practiceSeed(metadata,1),generationVersion:1,problemSetId:metadata.problemSetId,questions:Array.from({length:100},(_,i)=>q(i+1)),plan:{}};}
function outcome(data,phase='middle',examId='a'.repeat(32),finish='clear'){
 const p=data.exam.phases[phase],m=data.exam.summary,rt=T.create(),start=rt.begin({phase,examConfig:metadata.examConfig,streaks:{phase:{current:p.currentConsecutiveCorrectCount,max:p.consecutiveCorrectRecord},material:{current:m.currentConsecutiveCorrectCount,max:m.consecutiveCorrectRecord}}});
 assert.equal(start.ok,true);const {token}=start.state;assert.equal(rt.generationSucceeded(token).ok,true);let state=rt.firstRendered(token,0).state;
 const set={material:id,mode:'exam',phase,seed:'synthetic',generationVersion:1,problemSetId:metadata.problemSetId,questions:Array.from({length:state.questionCount},(_,i)=>q(i+1)),plan:{}};
 assert.equal(state.rowTimeSeconds,metadata.examConfig.phaseSettings[phase].rowTimeSeconds);
 if(finish==='clear')for(let i=0;i<set.questions.length;i++){state=rt.judge({token,rowEpoch:state.rowEpoch,at:i+1,input:'x-1/2',verdict:'correct'}).state;}
 else for(let i=1;i<=3;i++){state=rt.tick({token,rowEpoch:state.rowEpoch,at:state.rowTimeSeconds*1000*i}).state;}
 return T.freezeFormalOutcome({terminal:state.terminal,verifiedSet:set,examId,examDate:now,configVersion:'fixture1',questionIdentities:set.questions.map(x=>'identity'+x.number)});
}
test('synthetic registry is fail-closed, immutable, phase-sensitive and does not modify legacy shapes',()=>{
 const previous=raw(S.MATERIALS['112101']);setup();setup();assert.equal(S.questionCountFor(id,'early'),6);assert.equal(S.questionCountFor(id,'middle'),5);assert.equal(S.questionCountFor(id,'late'),4);
 assert.equal(S.settingsFor(id,'late').rowTimeSeconds,60);assert.equal(S.settingsFor(id,'other'),null);assert.equal(S.questionCountFor('112101','early'),10);
 assert.equal(raw(S.MATERIALS['112101']),previous);assert.equal(S.registerMaterial({...metadata,materialId:'112101'}),false);assert.equal(S.registerMaterial({...metadata,idCount:14}),false);
 assert.equal(S.registerMaterial({...metadata,materialId:'999997',examConfig:{...metadata.examConfig,phaseSettings:{}}}),false);assert.throws(()=>S.newRecord({materialId:'999997'}));
});
test('manual synthetic practice reset has raw AST incl. trailing zero and preserves exam/extra, detects corrupt or wrong type',()=>{
 setup();const d=initial();d.extra='retain';const before=raw(d),set=practiceSet();
 const changed=S.prepareResetCommit(before,{materialId:id,activity:'practice',member:'9999',expectedRaw:before,expectedPracticeEpoch:pe,expectedExamEpoch:ee,metadata,verifiedSet:set,epoch:'3'.repeat(32)});
 const after=JSON.parse(changed.raw),r=after.round.currentRound;
 assert.deepEqual(r.questions.q001,q(1));assert.deepEqual(r.questions.q100,q(100));assert.equal(r.questions.q001.expression.left.left.fractional,'00');assert.deepEqual(after.exam,d.exam);assert.equal(after.extra,'retain');assert.equal(S.inspect(changed.raw,opts).practice.writable,true);
 assert.equal(S.inspect(changed.raw,{...opts,generationVersion:2}).practice.writable,false);
 const variants=[x=>x.answer.coefficient=[2,1],x=>{delete x.type;},x=>x.terms=[[1,1],[2,1]],x=>x.number=2,x=>x.id='13'];
 for(const fn of variants){const bad=structuredClone(after);fn(bad.round.currentRound.questions.q001);const serialized=raw(bad),check=S.inspect(serialized,opts);assert.equal(check.practice.writable,false);assert.equal(check.raw,serialized);assert.deepEqual(check.data,bad);assert.deepEqual(check.data.exam,d.exam);}
 assert.throws(()=>S.prepareResetCommit(before,{materialId:id,activity:'practice',member:'6113',expectedRaw:before,expectedPracticeEpoch:pe,expectedExamEpoch:ee,metadata,verifiedSet:set}));
 const saved=R.preparePracticeCommit(changed.raw,{...opts,resetEpoch:changed.resetEpoch,roundNumber:1,questionId:'q001',correct:true,materialIncorrectCount:0,notebookEntries:[{raw:'1.00x-2/4'}],now,learningStageEnd:2,badgeEvaluator:null});
 assert.deepEqual(JSON.parse(saved.raw).round.currentRound.questions,r.questions);assert.throws(()=>R.preparePracticeCommit(saved.raw,{...opts,resetEpoch:pe,roundNumber:1,questionId:'q002',correct:true,materialIncorrectCount:0,now}));
});
test('formal result snapshot and original typed history, per-phase counts, immutable outcome, exact idempotence, protection',()=>{
 setup();const d=initial();d.extra='retain';const out=outcome(d),result=R.prepareExamResult(raw(d),{materialId:id,resetEpoch:ee,result:out});
 const data=JSON.parse(result.raw),h=data.exam.history;
 assert.equal(h.questions.length,5);assert.deepEqual(h.questions[0].question,q(1));assert.deepEqual(h.examSettings,S.settingsFor(id,'middle'));assert.equal(h.problemSetId,metadata.problemSetId);
 assert.equal(data.exam.phases.middle.totalCorrect,5);assert.deepEqual(data.exam.phases.early,d.exam.phases.early);assert.deepEqual(data.practice,d.practice);assert.equal(data.extra,'retain');assert.equal(T.resultStats(h).count,5);
 assert.deepEqual(T.reviewQuestions(h)[0].question,q(1));assert.equal(Object.isFrozen(out.questions[0].question.expression),true);assert.deepEqual(T.toExamDetail(out,{newBestTime:true,newStreak:true}),h);
 const again=R.prepareExamResult(result.raw,{materialId:id,resetEpoch:ee,result:out});assert.equal(again.skip,true);assert.equal(again.raw,result.raw);
 assert.throws(()=>R.prepareExamResult(raw(d),{materialId:id,resetEpoch:pe,result:out}));
 for(const fn of [x=>x.examSettings.rowTimeSeconds=30,x=>x.examSettings.questionCount=6,x=>delete x.problemSetId,x=>x.questions[0].question.answer.constant=[1,2],x=>delete x.questions[0].question.type,x=>x.questions[0].question.id='13']){
  const corrupted=structuredClone(data);fn(corrupted.exam.history);const str=raw(corrupted),check=S.inspect(str,opts);assert.equal(check.exam.historyValid,false);assert.equal(check.view.exam.history,null);assert.equal(check.raw,str);assert.deepEqual(check.data.exam.history,corrupted.exam.history);
 }
 const next=JSON.parse(R.prepareExamResult(result.raw,{materialId:id,resetEpoch:ee,result:outcome(data,'late','b'.repeat(32))}).raw);
 assert.equal(next.exam.phases.late.totalCorrect,4);assert.equal(next.exam.summary.currentConsecutiveCorrectCount,9);assert.equal(next.exam.history.examSettings.rowTimeSeconds,60);
 const bad=structuredClone(next);bad.exam.phases.late.totalCorrect=5;assert.equal(S.inspect(raw(bad),opts).exam.writable,false);
});
test('synthetic row timer uses correct phase, TP3, and no exam badge before save; witnessed phase-specific award',()=>{
 setup();const d=initial();const out=outcome(d,'late','a'.repeat(32),'rowTimeoutLimit');assert.equal(out.result,'rowTimeoutLimit');assert.equal(out.elapsedMs,180000);assert.equal(out.rowTimeoutCount,3);assert.equal(out.examSettings.questionCount,4);assert.equal(d.exam.phases.late.examCount,0);
 Object.assign(d.exam.phases.middle,{examCount:9,clearCount:9,noMistakeClearCount:9,totalCorrect:45,bestTime:100,lastExamAt:now,currentConsecutiveCorrectCount:45,consecutiveCorrectRecord:45});
 Object.assign(d.exam.summary,{currentConsecutiveCorrectCount:45,consecutiveCorrectRecord:45});
 const saved=R.prepareExamResult(raw(d),{materialId:id,resetEpoch:ee,result:outcome(d)});
 assert.deepEqual(saved.awards.map(a=>a.series),['attempt','clear','perfect']);
});
