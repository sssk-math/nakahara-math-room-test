const test=require('node:test'),assert=require('node:assert/strict'),R=require('../mathlab_records.js'),S=require('../mathlab_storage_schema.js');
globalThis.window=globalThis;require('../mathlab_access.js');require('../mathlab_badges.js');
const id='112104',pe='1'.repeat(32),ee='2'.repeat(32),now='2026-12-28T00:00:00Z',date='2026-12-27T00:00:00Z';
const rec=()=>S.newRecord({materialId:id,practiceEpoch:pe,examEpoch:ee}),raw=JSON.stringify;
const q=i=>({number:i+1,id:'0',terms:[[i+1,2],[1,3]].map(([a,b])=>a%b===0?[a/b,1]:[a,b]),ops:['+'],attrs:{},answer:calculate(i)});
function calculate(i){let a=3*(i+1)+2,b=6;const gcd=(x,y)=>y?gcd(y,x%y):x,g=gcd(a,b);return [a/g,b/g];}
const right={kind:'judge',value:'correct',result:'correct',stage:2},wrong={kind:'judge',value:'bad',result:'incorrect',stage:null},timeout={kind:'rowTimeout',value:'',result:'rowTimeout',stage:null},empty={kind:'judge',value:'',result:'ignored',stage:null};
function result(d,phase,reason,events,examId='a'.repeat(32),elapsedMs=1001){
 const count=6,questions=Array.from({length:count},(_,i)=>{const answers=structuredClone(events[i]??[]);return {question:q(i),answers,started:!!answers.length,finalCorrect:answers.some(a=>a.result==='correct')};});
 let correctCount=0,noMistakeQuestionCount=0,incorrectCount=0,rowTimeoutCount=0;
 const p=d.exam.phases[phase],m=d.exam.summary,streaks={phase:{current:p.currentConsecutiveCorrectCount,max:p.consecutiveCorrectRecord},material:{current:m.currentConsecutiveCorrectCount,max:m.consecutiveCorrectRecord}};
 for(const item of questions){if(item.finalCorrect){correctCount++;if(!item.answers.some(a=>['incorrect','rowTimeout'].includes(a.result)))noMistakeQuestionCount++;}
 for(const a of item.answers){if(a.result==='incorrect')incorrectCount++;if(a.result==='rowTimeout')rowTimeoutCount++;for(const s of Object.values(streaks)){
 if(a.result==='correct'){s.current++;s.max=Math.max(s.max,s.current);}else if(['incorrect','rowTimeout','unsubmitted'].includes(a.result))s.current=0;
 }}}
 if(reason==='timeUp'){elapsedMs=300000;for(const s of Object.values(streaks))s.current=0;}
 return {examId,phase,examDate:now,elapsedMs,result:reason,correctCount,incorrectCount,rowTimeoutCount,noMistakeQuestionCount,configVersion:'test',generationVersion:1,seed:'a'.repeat(32),questionIdentities:Array.from({length:6},(_,i)=>'q'+i),questions,consecutiveCorrectCount:streaks.material.current,streaks,clear:reason==='clear',perfect:reason==='clear'&&!incorrectCount&&!rowTimeoutCount};
}
const submit=(d,o,more={})=>R.prepareExamResult(raw(d),{materialId:id,resetEpoch:ee,result:o,...more});
test('exam formal result aggregate, exact best and other domain/unknown fields preserved',()=>{
 const d=rec();d.odd={keep:1};d.exam.phases.early.unknown=2;d.exam.summary.unknown=3;d.examBadges.extra=4;const before=raw(d),o=result(d,'early','clear',Array.from({length:6},()=>[right]));
 const saved=submit(d,o),a=JSON.parse(saved.raw);assert.equal(raw(d),before);
 assert.deepEqual(a.exam.phases.early,{examCount:1,clearCount:1,noMistakeClearCount:1,totalCorrect:6,bestTime:1001,lastExamAt:now,currentConsecutiveCorrectCount:6,consecutiveCorrectRecord:6,unknown:2});
 assert.equal(a.exam.summary.unknown,3);assert.equal(a.examBadges.extra,4);assert.deepEqual(a.odd,d.odd);assert.deepEqual(a.practice,d.practice);assert.deepEqual(a.exam.phases.late,d.exam.phases.late);assert.deepEqual(saved.awards,[]);assert.equal(saved.detail.newStreak,true);assert.equal(saved.detail.newBestTime,true);assert.equal('streaks' in saved.detail,false);
 const newer=result(a,'early','clear',Array.from({length:6},()=>[right]),'b'.repeat(32),1000);const b=submit(a,newer);assert.equal(b.detail.newBestTime,true);assert.equal(JSON.parse(b.raw).exam.phases.early.bestTime,1000);
 const oldAgain=result(JSON.parse(b.raw),'early','clear',Array.from({length:6},()=>[right]),'c'.repeat(32),1001);assert.equal(submit(JSON.parse(b.raw),oldAgain).detail.newBestTime,false);
});
test('phase/global streak at actual event maximum, pending/empty unchanged, full timeUp breaks current',()=>{
 const d=rec();Object.assign(d.exam.phases.early,{examCount:2,totalCorrect:5,lastExamAt:date,currentConsecutiveCorrectCount:3,consecutiveCorrectRecord:3});Object.assign(d.exam.summary,{currentConsecutiveCorrectCount:3,consecutiveCorrectRecord:3});
 const o=result(d,'early','timeUp',[[right],[right],[empty,wrong,right],[timeout,empty]]);
 const out=submit(d,o),s=JSON.parse(out.raw).exam;
 assert.equal(s.phases.early.currentConsecutiveCorrectCount,0);assert.equal(s.phases.early.consecutiveCorrectRecord,5);assert.equal(s.summary.consecutiveCorrectRecord,5);
 assert.equal(out.detail.newStreak,true);assert.equal(out.detail.newBestTime,false);assert.equal(out.detail.questions.length,6);assert.deepEqual(out.detail.questions.map(x=>x.started),[true,true,true,true,false,false]);
 assert.equal(s.phases.early.examCount,3);assert.equal(s.phases.early.clearCount,0);assert.equal(s.phases.early.totalCorrect,8);
});
test('same exam receipt skip has no reevaluation, stale epoch and forged history rejected',()=>{
 const d=rec(),o=result(d,'late','clear',Array.from({length:6},()=>[right])),saved=submit(d,o),again=R.prepareExamResult(saved.raw,{materialId:id,resetEpoch:ee,result:o,badgeEvaluator(){throw Error('must not call');}});
 assert.equal(again.skip,true);assert.equal(again.raw,saved.raw);assert.equal(again.stats.newBestTime,true);
 for(const mutate of [x=>x.streaks.phase.max++,x=>x.elapsedMs=300001,x=>x.correctCount--,x=>x.questions[0].answers[0].value='',x=>x.questions[0].question.answer=[99,1],x=>x.questions[1].started=false,x=>x.questions[0].answers.push(wrong)]){
  const bad=structuredClone(o);mutate(bad);assert.throws(()=>submit(d,bad));
 }
 assert.throws(()=>R.prepareExamResult(raw(d),{materialId:id,resetEpoch:pe,result:o}));
});
test('formal end applies only approved correction and no awards, older version detail read-only',()=>{
 const d=rec();d.examBadges.attempt=['bad',null,null,'extra'];d.examPhaseNotice.late='invalid';
 const o=result(d,'early','clear',Array.from({length:6},()=>[right])),out=submit(d,o),a=JSON.parse(out.raw);assert.deepEqual(a.examBadges.attempt,[null,null,null]);assert.equal(a.examPhaseNotice.late,'invalid');
 a.exam.history.generationVersion=0;a.exam.history.questions[0].question.id='999';const old=R.inspectExam(raw(a),{materialId:id,phase:'early'});
 assert.equal(old.historyValid,true);assert.equal(old.history.generationVersion,0);assert.equal(old.history.questions[0].question.id,'999');assert.equal(old.bestTime,1001);
 a.exam.history.questions[0].question.answer=[99,1];const bad=R.inspectExam(raw(a),{materialId:id,phase:'early'});assert.equal(bad.valid,true);assert.equal(bad.historyValid,false);assert.equal(bad.totals.examCount,1);
});
function round(n=1){const questionOrder=Array.from({length:100},(_,i)=>'q'+i);return {roundNumber:n,generationVersion:1,problemSetId:'fixture',questionOrder,questions:Object.fromEntries(questionOrder.map((id,i)=>[id,{number:i+1+(n-1)*100}])),progress:{},currentQuestionIndex:0,noMissClearCount:0,clearCount:0};}
const practiceArgs=(extra={})=>({materialId:id,resetEpoch:pe,generationVersion:1,problemSetId:'fixture',roundNumber:1,questionId:'q0',correct:false,materialIncorrectCount:1,retryingClear:false,notebookEntries:[],now,learningStageEnd:2,badgeEvaluator:null,...extra});
test('exercise actual error→clear→retry preserves first achievement and upgrades latest; star is immutable',()=>{
 const d=rec();d.round.currentRound=round();d.exam.other=1;d.round.currentRound.progress.q0={hasFirstAttemptMistake:false,isCleared:false,unknown:8};
 let x=R.preparePracticeCommit(raw(d),practiceArgs());let a=JSON.parse(x.raw);assert.equal(a.practice.totalIncorrect,1);assert.equal(a.round.currentRound.progress.q0.unknown,8);
 x=R.preparePracticeCommit(x.raw,practiceArgs({correct:true,materialIncorrectCount:1}));a=JSON.parse(x.raw);assert.equal(a.round.currentRound.clearCount,1);assert.equal(a.round.currentRound.noMissClearCount,0);assert.equal(a.round.currentRound.progress.q0.latestClearNoMiss,false);
 x=R.preparePracticeCommit(x.raw,practiceArgs({correct:true,materialIncorrectCount:0,retryingClear:true}));a=JSON.parse(x.raw);assert.equal(a.round.currentRound.clearCount,1);assert.equal(a.round.currentRound.noMissClearCount,0);assert.equal(a.round.currentRound.progress.q0.latestClearNoMiss,true);assert.equal(a.practice.totalCorrect,2);assert.deepEqual(a.exam,d.exam);assert.equal(x.counts.starCount,1);
 assert.throws(()=>R.preparePracticeCommit(x.raw,practiceArgs({retryingClear:true})));
});
test('only actual 100-star transition creates completion timestamp, stage advance clears known past questions but retains initial split',()=>{
 const d=rec(),r=round();d.round.currentRound=r;for(const k of r.questionOrder){r.progress[k]={hasFirstAttemptMistake:k==='q0',isCleared:true,latestClearNoMiss:k!=='q0'};d.practice.problems['1:'+k]={status:k==='q0'?'clear':'noMissClear'};}
 r.noMissClearCount=99;r.clearCount=1;d.practice.problems['private-extension']={status:'untouched',extra:'keep'};
 const done=R.preparePracticeCommit(raw(d),practiceArgs({correct:true,materialIncorrectCount:0,retryingClear:true}));assert.equal(done.newlyCompleted,true);
 const a=JSON.parse(done.raw);assert.deepEqual(a.round.roundRecords,[{roundNumber:1,noMissClearCount:99,clearCount:1,completedAt:now}]);assert.equal(a.round.currentRound.completedAt,now);
 const opts={materialId:id,resetEpoch:pe,generationVersion:1,problemSetId:'fixture',currentStage:1,verifiedRound:round(2),now};
 const next=JSON.parse(R.prepareStageAdvance(done.raw,opts).raw);assert.equal(next.round.currentRound.roundNumber,2);assert.deepEqual(next.round.roundRecords,a.round.roundRecords);assert.deepEqual(next.practice.problems,{'private-extension':{status:'untouched',extra:'keep'}});assert.deepEqual(next.exam,a.exam);
 delete a.round.currentRound.completedAt;a.round.roundRecords=[];assert.throws(()=>R.prepareStageAdvance(raw(a),opts));assert.throws(()=>R.preparePracticeCommit(raw(a),practiceArgs({retryingClear:true})));
 next.round.roundRecords=[];assert.throws(()=>R.preparePracticeCommit(raw(next),practiceArgs({roundNumber:2})));
});
