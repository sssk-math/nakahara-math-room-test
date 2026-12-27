const test=require('node:test'),assert=require('node:assert/strict');
globalThis.window=globalThis;require('../mathlab_access.js');require('../mathlab_badges.js');
const P=require('../mathlab_exam_policy.js'),S=require('../mathlab_storage_schema.js');
const ids=['112101','112102','112103','112104','112201','112202','112203','112204'],practiceEpoch='1'.repeat(32),resetEpoch='2'.repeat(32),newEpoch='3'.repeat(32),date='2026-12-28T00:00:00.000Z';
const expected=[
 [10,20,2,false],[10,20,2,false],[8,30,3,false],[6,45,2,false],[10,20,2,false],[8,30,3,true],[6,45,2,false],[6,45,2,false]
];
function metadata(id='112104'){const [n,row,late,mid]=expected[ids.indexOf(id)];return {materialId:id,materialName:id,generationVersion:2,problemSetId:'current',learningStageEnd:1,learningClearRate:.8,prerequisiteMaterials:[],allowedInputKeys:[],supportsExam:true,supportsStageNavigation:true,examConfig:{questionCount:n,rowTimeSeconds:row,totalTimeSeconds:300,lpLimit:5,tpLimit:3,rowTimeoutMode:'cumulative',phases:mid?['early','middle','late']:['early','late'],transitions:[...(mid?[{phase:'middle',completedStage:1,cumulativeStars:100}]:[]),{phase:'late',completedStage:late,cumulativeStars:late*100}]}};}
function record(id='112104'){return S.newRecord({materialId:id,practiceEpoch,examEpoch:resetEpoch});}
function round(stage,clear,star,formal=false){const questionOrder=Array.from({length:100},(_,i)=>'q'+i);const progress={};for(let i=0;i<clear;i++){const first=i<Math.min(star,60);progress[questionOrder[i]]={hasFirstAttemptMistake:!first,isCleared:true,latestClearNoMiss:i<star};}const first=Math.min(clear,star,60);
 return {roundNumber:stage,generationVersion:2,problemSetId:'current',questionOrder,questions:Object.fromEntries(questionOrder.map((q,i)=>[q,{number:(stage-1)*100+i+1}])),progress,currentQuestionIndex:0,noMissClearCount:first,clearCount:clear-first,...(formal?{completedAt:date}:{})};}
function at(id,stage,clear,star,formal=false){const a=record(id);a.round.currentRound=round(stage,clear,star,formal);a.round.roundRecords=Array.from({length:stage-1},(_,i)=>({roundNumber:i+1,noMissClearCount:60,clearCount:40,completedAt:date}));return a;}
const raw=JSON.stringify;
const evalFor=(a,id='112104',extra={})=>P.evaluate({metadata:metadata(id),raw:raw(a),member:'1101',...extra});
for(const [i,id] of ids.entries())test(id+' exact approved configuration, 17-phase table and transition boundaries',()=>{
 const m=metadata(id),[n,row,late,mid]=expected[i];assert.equal(P.configurationValid(m,metadata(id)),true);
 const early=at(id,1,100,80);assert.deepEqual([evalFor(early,id).phase,evalFor(early,id).counts.starCount],['early',80]);
 const current=at(id,late,100,100,true),r=evalFor(current,id);assert.equal(r.allowed,true);assert.equal(r.phase,'late');assert.equal(r.cumulativeStars,100*late);
 const noStamp=at(id,late,100,100);assert.equal(evalFor(noStamp,id).phase,mid?'middle':'early');
 assert.equal(evalFor(at(id,late,100,99,true),id).phase,mid?'middle':'early');
 assert.equal(evalFor(at(id,late+1,0,0),id).phase,'late');
 if(mid){assert.equal(evalFor(at(id,1,100,100,true),id).phase,'middle');assert.equal(evalFor(at(id,1,100,100,false),id).phase,'early');}
 for(const key of ['questionCount','rowTimeSeconds','totalTimeSeconds','lpLimit','tpLimit']){const bad=metadata(id);bad.examConfig[key]++;assert.equal(P.configurationValid(bad,metadata(id)),false);}
 const bad=metadata(id);bad.examConfig.transitions.at(-1).cumulativeStars-=100;assert.equal(P.configurationValid(bad,metadata(id)),false);
 assert.equal(m.examConfig.questionCount,n);assert.equal(m.examConfig.rowTimeSeconds,row);
});
test('100 clear and >=80 latest stars, not first attempt count; locked remaining',()=>{
 for(const [clear,star,reason,remainC,remainS] of [[0,0,'LOCKED',100,80],[99,99,'LOCKED',1,0],[100,79,'LOCKED',0,1],[100,80,'ALLOWED',0,0],[100,100,'ALLOWED',0,0]]){
  const r=evalFor(at('112104',1,clear,star));assert.equal(r.reason,reason);assert.equal(r.counts.starCount,star);assert.equal(r.counts.clearCount,clear);assert.equal(r.counts.remainingClearCount,remainC);assert.equal(r.counts.remainingStarCount,remainS);
 }
});
test('stage advancement alone not formal completion; corrupt/missing historical stamp is safe failure',()=>{
 for(const mutate of [r=>r.round.roundRecords.pop(),r=>r.round.roundRecords[0].completedAt=null,r=>r.round.roundRecords[0].clearCount=39]){const a=at('112104',2,100,100,true);mutate(a);assert.equal(evalFor(a).reason,'PROGRESS_INVALID');}
 const a=at('112104',2,100,100);a.round.roundRecords.push({roundNumber:2,noMissClearCount:60,clearCount:40,completedAt:date});assert.equal(evalFor(a).phase,'late');
});
test('teacher selection and activity-specific compatibility, 6113 ordinary student',()=>{
 const a=record();assert.equal(evalFor(a,'112104',{member:'6113'}).reason,'LOCKED');
 const select=evalFor(a,'112104',{member:'9999'});assert.equal(select.allowed,true);assert.equal(select.requiresSelection,true);assert.equal(select.phase,null);
 for(const phase of ['early','late'])assert.equal(evalFor(a,'112104',{member:'9999',teacherPhase:phase}).phase,phase);
 assert.equal(evalFor(a,'112104',{member:'9999',teacherPhase:'middle'}).reason,'INVALID_PHASE');
 assert.equal(evalFor(a,'112104',{member:'9999',storageWritable:false}).reason,'STORAGE_RESTRICTED');
 a.practice={legacy:true};assert.equal(evalFor(a,'112104',{member:'9999',teacherPhase:'late'}).allowed,true);assert.equal(evalFor(a).reason,'PRACTICE_INCOMPATIBLE');
 delete a.exam.schemaVersion;assert.equal(evalFor(a,'112104',{member:'9999',teacherPhase:'late'}).reason,'EXAM_INCOMPATIBLE');
 assert.equal(evalFor(record(),'112104',{member:'0000'}).reason,'UNREGISTERED');
 assert.equal(evalFor(at('112104',1,100,80),'112104',{teacherPhase:'late'}).reason,'INVALID_PHASE');
});
test('notice explicit OK only, per-phase/material/epoch, reload and successful persistence',()=>{
 const a=record('112202'),n=P.createNoticeSession(),args={raw:raw(a),materialId:'112202',phase:'middle'};
 assert.equal(n.needed(args),true);assert.equal(n.needed(args),true);assert.equal(n.needed({...args,phase:'early'}),false);
 assert.equal(n.confirm(args),true);assert.equal(n.needed(args),false);assert.equal(n.needed({...args,phase:'late'}),true);
 assert.equal(n.needed({raw:raw(record()),materialId:'112104',phase:'late'}),true);
 assert.equal(P.createNoticeSession().needed(args),true); // failed/uncertain save, reload
 const saved=P.prepareNoticeCommit(args.raw,{materialId:'112202',phase:'middle',resetEpoch,practiceEpoch});
 assert.equal(P.createNoticeSession().needed({...args,raw:saved.raw}),false);
 assert.deepEqual(P.prepareNoticeCommit(saved.raw,{materialId:'112202',phase:'middle',resetEpoch,practiceEpoch}),{raw:saved.raw,skip:true});
 n.reset('112202');assert.equal(n.needed(args),true);
 assert.equal(n.confirm(args),true);a.practice.resetEpoch=newEpoch;assert.equal(n.needed({...args,raw:raw(a)}),true);
 assert.equal(n.confirm({...args,raw:raw(a)}),true);a.exam.resetEpoch='4'.repeat(32);assert.equal(n.needed({...args,raw:raw(a)}),true);
});
test('notice candidate protects all other fields and never writes independent corrections; stale epoch blocked',()=>{
 const a=record('112202');a.examPhaseNotice.middle='unknown';a.examBadges.attempt=['bad',null,null,'extra'];a.practice.odd=9;a.unknown='keep';a.exam.odd={v:1};
 const original=raw(a),args={materialId:'112202',phase:'late',resetEpoch,practiceEpoch};
 const saved=JSON.parse(P.prepareNoticeCommit(original,args).raw);
 assert.deepEqual(saved,{...a,examPhaseNotice:{...a.examPhaseNotice,late:true}});
 assert.throws(()=>P.prepareNoticeCommit(original,{...args,practiceEpoch:newEpoch}));assert.throws(()=>P.prepareNoticeCommit(original,{...args,resetEpoch:newEpoch}));assert.throws(()=>P.prepareNoticeCommit(original,{...args,phase:'early'}));assert.throws(()=>P.prepareNoticeCommit('{}',args));
});
function withStreak(){const a=record('112202');for(const p of ['early','middle','late'])Object.assign(a.exam.phases[p],{examCount:2,totalCorrect:5,lastExamAt:date,currentConsecutiveCorrectCount:2,consecutiveCorrectRecord:4});Object.assign(a.exam.summary,{currentConsecutiveCorrectCount:3,consecutiveCorrectRecord:5});return a;}
test('abort only current phase and global current, exact raw other fields; idempotent skip and stale epoch rejection',()=>{
 const a=withStreak();a.exam.history={damaged:'preserve'};a.examBadges.attempt=['invalid',null,null,'extra'];a.examPhaseNotice.middle='invalid';a.unknown=5;
 const original=raw(a),args={materialId:'112202',phase:'middle',resetEpoch},out=P.prepareAbortCommit(original,args);
 const expected=structuredClone(a);expected.exam.phases.middle.currentConsecutiveCorrectCount=0;expected.exam.summary.currentConsecutiveCorrectCount=0;
 assert.deepEqual(JSON.parse(out.raw),expected);assert.deepEqual(P.prepareAbortCommit(out.raw,args),{raw:out.raw,skip:true});
 assert.throws(()=>P.prepareAbortCommit(original,{...args,resetEpoch:newEpoch}));assert.throws(()=>P.prepareAbortCommit(original,{...args,phase:'bad'}));assert.throws(()=>P.prepareAbortCommit('{}',args));
});
test('abort does not write corrected invalid current field while resetting a normal global current',()=>{
 const a=withStreak();Object.assign(a.exam.phases.middle,{totalCorrect:0,consecutiveCorrectRecord:0,currentConsecutiveCorrectCount:'invalid'});
 const out=JSON.parse(P.prepareAbortCommit(raw(a),{materialId:'112202',phase:'middle',resetEpoch}).raw);
 assert.equal(out.exam.phases.middle.currentConsecutiveCorrectCount,'invalid');assert.equal(out.exam.summary.currentConsecutiveCorrectCount,0);assert.equal(out.exam.phases.early.currentConsecutiveCorrectCount,2);
 const b=withStreak();b.exam.phases.middle.currentConsecutiveCorrectCount=99;
 assert.throws(()=>P.prepareAbortCommit(raw(b),{materialId:'112202',phase:'middle',resetEpoch}));
});
