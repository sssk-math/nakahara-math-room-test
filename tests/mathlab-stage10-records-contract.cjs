// Independent expected-value audit for formal common ch. 7/9.
// All fixtures synthetic, deterministic, no real learner files or remote data.
'use strict';
const A=require('node:assert/strict'), F=require('node:fs'), C=require('node:crypto');
const S=require('../mathlab/mathlab_storage_schema.js'),R=require('../mathlab/mathlab_records.js'),T=require('../mathlab/mathlab_exam_runtime.js');
global.window=global; require('../mathlab/mathlab_access.js');
const P=require('../mathlab/mathlab_exam_policy.js');
const materials=[
 ['112101',10,20,['early','late'],2], ['112102',10,20,['early','late'],1], ['112103',8,30,['early','late'],1], ['112104',6,45,['early','late'],2],
 ['112201',10,20,['early','late'],1], ['112202',8,30,['early','middle','late'],2], ['112203',6,45,['early','late'],1], ['112204',6,45,['early','late'],1]
];
const examFields=['examCount','clearCount','noMistakeClearCount','totalCorrect','bestTime','lastExamAt','currentConsecutiveCorrectCount','consecutiveCorrectRecord'];
const streakFields=['currentConsecutiveCorrectCount','consecutiveCorrectRecord'];
const resetEpoch='a'.repeat(32), practiceEpoch='b'.repeat(32), newEpoch='c'.repeat(32), endDate='2026-12-27T15:00:01.000Z';
let cases=[], serial=0;
function t(name,f){try{f();cases.push({name,pass:true});}catch(e){cases.push({name,pass:false,error:e.message});console.error('FAIL',name,e.stack??e.message);process.exitCode=1}}
const clone=structuredClone;
const zero=()=>({examCount:0,clearCount:0,noMistakeClearCount:0,totalCorrect:0,bestTime:null,lastExamAt:null,currentConsecutiveCorrectCount:0,consecutiveCorrectRecord:0});
const fresh=id=>S.newRecord({materialId:id,practiceEpoch,examEpoch:resetEpoch});
const judge=(result,value='1',stage=null)=>({kind:'judge',result,value,stage});
const timeout=value=>({kind:'rowTimeout',result:'rowTimeout',value,stage:null});
const expired=value=>({kind:'unsubmittedAtTimeUp',result:'unsubmitted',value,stage:null});
const correct=()=>judge('correct','5',2),wrong=()=>judge('incorrect','6'),ignored=()=>judge('ignored',''),pending=()=>judge('pending','5'),intermediate=()=>judge('intermediate','2+3',1);
function questions(n,events=[]){return Array.from({length:n},(_,i)=>{
 const answers=clone(events[i]??[]);
 return {question:{number:i+1,id:'0',terms:[[i+2,1],[3,1]],ops:['+'],answer:[i+5,1],attrs:{}},answers,started:answers.length>0,finalCorrect:answers.some(a=>a.result==='correct')};
});}
// Independent sequential reference oracle: both previous counters evolve from
// the exact same accepted input stream; neither counts intermediate/pending/empty.
function oracle(d,phase,events,reason){
 const p=d.exam.phases[phase],m=d.exam.summary;
 const streaks={phase:{current:p.currentConsecutiveCorrectCount,max:p.consecutiveCorrectRecord},material:{current:m.currentConsecutiveCorrectCount,max:m.consecutiveCorrectRecord}};
 let wrong=0,times=0,clear=0,perfect=0;
 for(const q of events){
  let missed=false;
  for(const a of q){
   if(a.kind==='rowTimeout'||a.result==='incorrect'){if(a.kind==='rowTimeout')times++;else wrong++;missed=true;for(const x of Object.values(streaks))x.current=0;}
   if(a.result==='correct'){clear++;if(!missed)perfect++;for(const x of Object.values(streaks)){x.current++;x.max=Math.max(x.max,x.current);}}
  }
 }
 if(reason==='timeUp')for(const x of Object.values(streaks))x.current=0;
 return {correctCount:clear,incorrectCount:wrong,rowTimeoutCount:times,noMistakeQuestionCount:perfect,streaks,consecutiveCorrectCount:streaks.material.current};
}
function outcome(id,d,phase,events,reason='clear',elapsed=1001,date=endDate){
 const n=materials.find(x=>x[0]===id)[1],stats=oracle(d,phase,events,reason);
 return {examId:(++serial).toString(16).padStart(32,'0'),examDate:date,phase,elapsedMs:reason==='timeUp'?300000:elapsed,result:reason,
 ...stats,configVersion:'6.10-synthetic',generationVersion:1,seed:'synthetic-seed-'+serial,questionIdentities:Array.from({length:n},(_,i)=>'identity-'+i),questions:questions(n,events),clear:reason==='clear',perfect:reason==='clear'&&stats.incorrectCount===0&&stats.rowTimeoutCount===0};
}
function save(id,d,result){
 const raw=JSON.stringify(d),frozen=JSON.stringify(result),cand=R.prepareExamResult(raw,{materialId:id,resetEpoch,result,badgeEvaluator:null});
 A.equal(JSON.stringify(d),raw);A.equal(JSON.stringify(result),frozen);A.equal(typeof cand.raw,'string');A.equal(cand.alreadySaved,false);
 const next=JSON.parse(cand.raw);
 A.equal(S.inspect(cand.raw,{materialId:id}).exam.writable,true);
 A.equal(S.isSavedExam(cand.raw,{materialId:id,resetEpoch,examId:result.examId}),true);
 return {cand,next};
}
function expectedPhase(old,result){
 const good=result.result==='clear',perfect=good&&result.incorrectCount===0&&result.rowTimeoutCount===0;
 return {...old,examCount:old.examCount+1,clearCount:old.clearCount+Number(good),noMistakeClearCount:old.noMistakeClearCount+Number(perfect),totalCorrect:old.totalCorrect+result.correctCount,
 bestTime:perfect?(old.bestTime===null?result.elapsedMs:Math.min(old.bestTime,result.elapsedMs)):old.bestTime,lastExamAt:result.examDate,
 currentConsecutiveCorrectCount:result.streaks.phase.current,consecutiveCorrectRecord:result.streaks.phase.max};
}
function assertSaved(id,d,o,next,cand){
 A.deepEqual(next.exam.phases[o.phase],expectedPhase(d.exam.phases[o.phase],o));
 for(const p of Object.keys(d.exam.phases).filter(x=>x!==o.phase))A.deepEqual(next.exam.phases[p],d.exam.phases[p]);
 A.deepEqual(next.exam.summary,{currentConsecutiveCorrectCount:o.streaks.material.current,consecutiveCorrectRecord:o.streaks.material.max});
 for(const k of ['practice','round','badges','examPhaseNotice','unknown'])A.deepEqual(next[k],d[k]);
 A.equal(next.exam.resetEpoch,resetEpoch);
 const h=next.exam.history;
 for(const k of ['examId','examDate','phase','elapsedMs','result','correctCount','incorrectCount','rowTimeoutCount','noMistakeQuestionCount','configVersion','generationVersion','seed','questionIdentities','questions','consecutiveCorrectCount'])A.deepEqual(h[k],o[k],k);
 A.equal(h.newBestTime,o.perfect&&(d.exam.phases[o.phase].bestTime===null||o.elapsedMs<d.exam.phases[o.phase].bestTime));
 A.equal(h.newStreak,o.streaks.material.max>d.exam.summary.consecutiveCorrectRecord);
 A.equal(next.exam.lastUpdated,o.examDate);
 A.equal(Object.hasOwn(h,'plan'),false);A.equal(Object.hasOwn(h,'streaks'),false);A.equal(Object.hasOwn(h,'terminal'),false);
 A.deepEqual(cand.awards,[]); // Award-policy wiring reserved for 10-8; no false award here.
}
let logical=0;
for(const [id,n,row,phases,learning] of materials){
 const d=fresh(id);
 t(id+' formal schema 8 fields in each phase + 2 material',()=>{
  A.deepEqual(Object.keys(d.exam.phases),phases);
  for(const p of phases){A.deepEqual(Object.keys(d.exam.phases[p]).sort(),examFields.slice().sort());A.deepEqual(d.exam.phases[p],zero());logical+=8;}
  A.deepEqual(Object.keys(d.exam.summary).sort(),streakFields.slice().sort());logical+=2;
  A.equal(d.exam.history,null);A.deepEqual(d.examBadges,{attempt:[null,null,null],clear:[null,null,null],perfect:[null,null,null]});
 });
 for(const phase of phases)t(id+' '+phase+' first perfect formal result',()=>{
  const initial=fresh(id);initial.unknown={keep:[1,2,3]};initial.practice.extra='keep';initial.exam.extra='keep';
  const o=outcome(id,initial,phase,Array.from({length:n},()=>[correct()]),'clear',1001);
  const {cand,next}=save(id,initial,o);assertSaved(id,initial,o,next,cand);A.equal(next.exam.extra,'keep');A.deepEqual(next.examBadges,initial.examBadges);
  const again=R.prepareExamResult(cand.raw,{materialId:id,resetEpoch,result:o,badgeEvaluator:null});
  A.equal(again.alreadySaved,true);A.equal(again.skip,true);A.equal(again.raw,cand.raw);
 });
}
t('total 152 logical aggregate fields (17*8 + 8*2)',()=>A.equal(logical,152));
const id='112202', n=8;
let record=fresh(id);
let history=null;
t('early clear; middle transitions preserve material streak; early teacher revisit preserves its streak',()=>{
 let o=outcome(id,record,'early',Array.from({length:n},()=>[correct()]),'clear',1001,'2026-12-27T15:00:01Z');
 let r=save(id,record,o);assertSaved(id,record,o,r.next,r.cand);record=r.next;history=record.exam.history;
 o=outcome(id,record,'middle',Array.from({length:n},()=>[pending(),intermediate(),correct()]),'clear',1005,'2026-12-27T15:00:02Z');
 r=save(id,record,o);assertSaved(id,record,o,r.next,r.cand);A.equal(r.next.exam.summary.currentConsecutiveCorrectCount,16);A.equal(r.next.exam.phases.middle.currentConsecutiveCorrectCount,8);A.deepEqual(r.next.exam.phases.early,record.exam.phases.early);record=r.next;
 o=outcome(id,record,'early',Array.from({length:n},()=>[correct()]),'clear',1000,'2026-12-27T15:00:03Z');
 r=save(id,record,o);assertSaved(id,record,o,r.next,r.cand);A.equal(r.next.exam.phases.early.currentConsecutiveCorrectCount,16);A.equal(r.next.exam.summary.currentConsecutiveCorrectCount,24);A.equal(r.next.exam.phases.early.bestTime,1000);A.equal(r.next.exam.phases.middle.bestTime,1005);record=r.next;
});
t('actual wrong / row timeout break streak, subsequent correct resumes, miss counts separate',()=>{
 const events=[[correct()],[correct()],[ignored(),pending(),intermediate(),wrong(),correct()],[timeout('1'),correct()],...Array.from({length:4},()=>[correct()])];
 const o=outcome(id,record,'middle',events,'clear',997,'2026-12-27T15:00:04Z');
 const {cand,next}=save(id,record,o);assertSaved(id,record,o,next,cand);
 A.equal(next.exam.phases.middle.bestTime,1005);A.equal(next.exam.phases.middle.noMistakeClearCount,1);
 A.equal(next.exam.summary.currentConsecutiveCorrectCount,5);A.equal(next.exam.summary.consecutiveCorrectRecord,26);
 A.equal(next.exam.history.incorrectCount,1);A.equal(next.exam.history.rowTimeoutCount,1);A.equal(next.exam.history.noMistakeQuestionCount,6);record=next;
});
t('LP exhausted formal attempt only; no clear, detail includes full planned set and started only',()=>{
 const events=[[correct()],[wrong(),wrong(),wrong(),wrong(),wrong()]],o=outcome(id,record,'late',events,'mistakeLimit',5800,'2026-12-27T15:00:05Z');
 const {cand,next}=save(id,record,o);assertSaved(id,record,o,next,cand);A.equal(next.exam.history.questions.length,8);A.equal(next.exam.history.questions.filter(q=>q.started).length,2);A.equal(next.exam.history.correctCount,1);record=next;
});
t('TP exhausted formal attempt only; elapsed no clear, preserve old best',()=>{
 const events=[[correct()],[ignored(),timeout('1'),timeout('1'),timeout('1')]],o=outcome(id,record,'early',events,'rowTimeoutLimit',90000,'2026-12-27T15:00:06Z');
 const {cand,next}=save(id,record,o);assertSaved(id,record,o,next,cand);A.equal(next.exam.history.rowTimeoutCount,3);A.equal(next.exam.phases.early.bestTime,1000);record=next;
});
t('whole time exhausted clears current streak only; pending input marked started and all planned retained',()=>{
 const o=outcome(id,record,'middle',[[correct()],[correct()],[expired('3+')]],'timeUp',300000,'2026-12-27T15:00:07Z');
 const {cand,next}=save(id,record,o);assertSaved(id,record,o,next,cand);A.equal(next.exam.summary.currentConsecutiveCorrectCount,0);A.equal(next.exam.summary.consecutiveCorrectRecord,26);A.equal(next.exam.history.questions.filter(q=>q.started).length,3);A.equal(next.exam.history.questions.length,8);record=next;
});
t('material summary derived from 3-phase counts; separate selected best time',()=>{
 const a=R.inspectExam(JSON.stringify(record),{materialId:id,phase:'early'}),b=R.inspectExam(JSON.stringify(record),{materialId:id,phase:'middle'}),c=R.inspectExam(JSON.stringify(record),{materialId:id,phase:'late'});
 A.equal(a.valid,true);A.equal(b.valid,true);A.equal(c.valid,true);
 A.deepEqual(a.totals,{examCount:7,clearCount:4,noMistakeClearCount:3,totalCorrect:36});
 A.equal(a.bestTime,1000);A.equal(b.bestTime,1005);A.equal(c.bestTime,null);
 A.equal(a.averageCorrectCount,36/7);A.equal(a.lastExamAt,'2026-12-27T15:00:07Z');A.equal(a.currentConsecutiveCorrectCount,0);A.equal(a.consecutiveCorrectRecord,26);
});
t('aborted / generation failed does not become formal receipt',()=>{
 const raw=JSON.stringify(record),before=clone(record),o=outcome(id,record,'middle',[],'interrupted');
 A.throws(()=>R.prepareExamResult(raw,{materialId:id,resetEpoch,result:o,badgeEvaluator:null}));
 o.result='generationFailed';A.throws(()=>R.prepareExamResult(raw,{materialId:id,resetEpoch,result:o,badgeEvaluator:null}));
 A.deepEqual(record,before);
});
t('manual interruption resets only phase/material current streak, no badge/detail or other phase mutation',()=>{
 const d=clone(record);d.exam.phases.early.currentConsecutiveCorrectCount=2;d.exam.summary.currentConsecutiveCorrectCount=2;
 const raw=JSON.stringify(d),c=P.prepareAbortCommit(raw,{materialId:id,phase:'early',resetEpoch});const expected=clone(d);
 expected.exam.phases.early.currentConsecutiveCorrectCount=0;expected.exam.summary.currentConsecutiveCorrectCount=0;A.deepEqual(JSON.parse(c.raw),expected);
});
t('legacy bad JSON unknown version invalid epoch protected; no rebasing into newer epoch',()=>{
 const d=fresh(id),o=outcome(id,d,'early',Array.from({length:n},()=>[correct()]));
 for(const raw of ['{broken','{"exam":{"summary":{"examCount":99}}}',JSON.stringify({...d,schemaVersion:3}),JSON.stringify({...d,exam:{...d.exam,resetEpoch:newEpoch}}),null])A.throws(()=>R.prepareExamResult(raw,{materialId:id,resetEpoch,result:o,badgeEvaluator:null}));
});
for(const [label,tamper] of [
 ['claimed correct count mismatch',o=>o.correctCount--],['claimed streak mismatch',o=>o.streaks.material.current--],['claimed maximum mismatch',o=>o.streaks.phase.max++],
 ['unstarted has history',o=>o.questions[0].started=false],['duplicate identity',o=>o.questionIdentities[1]=o.questionIdentities[0]],
 ['different correct answer',o=>o.questions[0].question.answer=[99,1]],['invalid started format',o=>o.questions[0].answers[0].kind='unexpected'],
 ['different phase',o=>o.phase='unknown'],['time over 300000',o=>o.elapsedMs=300001],['result date invalid',o=>o.examDate='2026-02-30T12:00:00Z'],
 ['LP reason wrong count',o=>{o.result='mistakeLimit';o.clear=false;o.perfect=false}],['missing seed',o=>delete o.seed],['new outcome generation version 0',o=>o.generationVersion=0],['new outcome ID out of current bounds',o=>o.questions[0].question.id='999'],['empty final judgment cannot be correct',o=>o.questions[0].answers[0].value='  ']
])t('tamper rejected: '+label,()=>{
 const d=fresh(id),o=outcome(id,d,'early',Array.from({length:n},()=>[correct()]));tamper(o);
 A.throws(()=>R.prepareExamResult(JSON.stringify(d),{materialId:id,resetEpoch,result:o,badgeEvaluator:null}));
});
t('read-only correction, formal save only repairs exam badge excess/invalid dates, no other activity mutation',()=>{
 const d=fresh(id);d.examBadges.attempt=['2026-02-30','2026-12-26',null,'extra'];d.examPhaseNotice.middle='malformed';d.unknown={x:1};
 const raw=JSON.stringify(d);const view=R.inspectExam(raw,{materialId:id,phase:'early'});A.equal(view.valid,true);A.equal(JSON.stringify(d),raw);
 const o=outcome(id,d,'early',Array.from({length:n},()=>[correct()]));const {cand,next}=save(id,d,o);
 A.deepEqual(next.examBadges.attempt,[null,null,null]);A.equal(next.examPhaseNotice.middle,'malformed');A.deepEqual(next.unknown,d.unknown);A.deepEqual(next.practice,d.practice);
});
t('read-only damaged detail safely suppressed, new formal result replaces only last detail',()=>{
 const d=clone(record);d.exam.history={damaged:'preserve'};
 const raw=JSON.stringify(d),v=R.inspectExam(raw,{materialId:id,phase:'early'});A.equal(v.valid,true);A.equal(v.historyValid,false);A.equal(JSON.stringify(d),raw);
 const o=outcome(id,d,'early',Array.from({length:n},()=>[correct()]),'clear',2000,'2026-12-27T15:00:08Z');
 const {cand,next}=save(id,d,o);A.equal(next.exam.history.examId,o.examId);A.equal(next.exam.phases.early.examCount,d.exam.phases.early.examCount+1);A.deepEqual(next.exam.phases.middle,d.exam.phases.middle);
});
function practiceFixture(id){
 const d=fresh(id);const questionOrder=Array.from({length:100},(_,i)=>'q'+String(i+1).padStart(3,'0'));
 const items=questions(100).map(x=>x.question),questionsById=Object.fromEntries(questionOrder.map((k,i)=>[k,items[i]]));
 d.round.currentRound={roundNumber:1,generationVersion:1,problemSetId:'synthetic',seed:'practice-seed',plan:{},questions:questionsById,questionOrder,progress:{q001:{hasFirstAttemptMistake:true,isCleared:true,latestClearNoMiss:false,notebookEntries:[{rightTex:'wrong'}]}},currentQuestionIndex:0,noMissClearCount:0,clearCount:1};
 d.practice.problems['1:q001']={status:'clear'};d.unknown={keep:'yes'};return d;
}
t('exercise retry retains initial false-star history, latest star separately updates, exam domain immutable',()=>{
 const id='112101',d=practiceFixture(id),raw=JSON.stringify(d);
 const args={materialId:id,resetEpoch:practiceEpoch,generationVersion:1,problemSetId:'synthetic',roundNumber:1,questionId:'q001',correct:true,materialIncorrectCount:0,retryingClear:true,notebookEntries:[{rightTex:'5',model:false}],now:endDate,learningStageEnd:2,badgeEvaluator:null};
 const out=R.preparePracticeCommit(raw,args),after=JSON.parse(out.raw);
 A.equal(JSON.stringify(d),raw);
 const p=after.round.currentRound.progress.q001;
 A.equal(p.hasFirstAttemptMistake,true);A.equal(p.isCleared,true);A.equal(p.latestClearNoMiss,true);A.equal(after.round.currentRound.noMissClearCount,0);A.equal(after.round.currentRound.clearCount,1); A.equal(global.MathLabAccess.stageCounts(after,1).starCount,1); // initial formal summary, independently derived latest
 A.equal(after.practice.totalCorrect,d.practice.totalCorrect+1);A.deepEqual(after.exam,d.exam);A.deepEqual(after.examBadges,d.examBadges);A.deepEqual(after.examPhaseNotice,d.examPhaseNotice);A.deepEqual(after.unknown,d.unknown);
 A.throws(()=>R.preparePracticeCommit(raw,{...args,resetEpoch:newEpoch}));
 A.throws(()=>R.preparePracticeCommit(raw,{...args,questionId:'not-present'}));
});
t('completed stage must preserve first-attempt split distinct from latest 100-star qualification',()=>{
 const id='112101',d=practiceFixture(id),round=d.round.currentRound;
 for(const key of round.questionOrder.slice(1))round.progress[key]={hasFirstAttemptMistake:false,isCleared:true,latestClearNoMiss:true};
 round.noMissClearCount=99;round.clearCount=1;
 const args={materialId:id,resetEpoch:practiceEpoch,generationVersion:1,problemSetId:'synthetic',roundNumber:1,questionId:'q001',correct:true,materialIncorrectCount:0,retryingClear:true,notebookEntries:[],now:endDate,learningStageEnd:2,badgeEvaluator:null};
 const after=JSON.parse(R.preparePracticeCommit(JSON.stringify(d),args).raw),completed=after.round.roundRecords[0];
 A.equal(after.round.currentRound.noMissClearCount,99);A.equal(after.round.currentRound.clearCount,1);A.equal(global.MathLabAccess.stageCounts(after,1).starCount,100);
 // Completed historical record must preserve original 99/1 for the learning
 // record. If separate explicit first count fields are used they are the oracle.
 const firstStar=completed.firstNoMissClearCount??completed.noMissClearCount;
 const firstMiss=completed.firstClearCount??completed.clearCount;
 A.deepEqual([firstStar,firstMiss],[99,1]);
});
t('stage advance drops old per-question history but maintains first attempt aggregate/date and other activity',()=>{
 const id='112101',d=practiceFixture(id),round=d.round.currentRound;
 for(const key of round.questionOrder.slice(1))round.progress[key]={hasFirstAttemptMistake:false,isCleared:true,latestClearNoMiss:true};
 round.progress.q001.latestClearNoMiss=true;round.noMissClearCount=99;round.clearCount=1;round.completedAt=endDate;
 d.round.roundRecords=[{roundNumber:1,noMissClearCount:99,clearCount:1,completedAt:endDate}];
 const verifiedRound={...clone(round),roundNumber:2,progress:{},currentQuestionIndex:0,noMissClearCount:0,clearCount:0};
 delete verifiedRound.completedAt;
 for(const q of Object.values(verifiedRound.questions))q.number+=100;
 const out=R.prepareStageAdvance(JSON.stringify(d),{materialId:id,resetEpoch:practiceEpoch,generationVersion:1,problemSetId:'synthetic',currentStage:1,verifiedRound,now:'2026-12-28T01:00:00Z'});
 const after=JSON.parse(out.raw);
 A.equal(after.round.currentRound.roundNumber,2);A.deepEqual(after.round.currentRound.progress,{});A.deepEqual(after.round.roundRecords,d.round.roundRecords);A.equal(Object.hasOwn(after.practice.problems,'1:q001'),false);
 A.deepEqual(after.exam,d.exam);A.deepEqual(after.examBadges,d.examBadges);A.deepEqual(after.examPhaseNotice,d.examPhaseNotice);
});
t('optional future award evaluator gets original JST finish date and pure before/after candidate (no actual awards)',()=>{
 const d=fresh(id),o=outcome(id,d,'early',Array.from({length:n},()=>[correct()]),'clear',1001,'2026-12-27T15:00:01Z');
 let calls=0;const raw=JSON.stringify(d);
 const fake=(candidate,{previous,now})=>{calls++;A.equal(now,'2026-12-28');A.equal(previous.exam.phases.early.examCount,0);A.equal(candidate.exam.phases.early.examCount,1);return {examBadges:clone(candidate.examBadges),awards:[]};};
 const out=R.prepareExamResult(raw,{materialId:id,resetEpoch,result:o,badgeEvaluator:fake});
 A.equal(calls,1);A.equal(JSON.stringify(d),raw);A.deepEqual(out.awards,[]);
 // Receipt retry must not re-evaluate or duplicate.
 const receipt=R.prepareExamResult(out.raw,{materialId:id,resetEpoch,result:o,badgeEvaluator:fake});
 A.equal(receipt.alreadySaved,true);A.equal(receipt.raw,out.raw);A.equal(calls,1);
});
t('runtime immutable formal outcome, exact display detail, review started-only incl empty and pending input',()=>{
 const materialId='112204',count=6,phase='late';
 const config={questionCount:count,rowTimeSeconds:45,totalTimeSeconds:300,lpLimit:5,tpLimit:3,rowTimeoutMode:'cumulative',phases:['early','late'],transitions:[]};
 const rt=T.create(),token=rt.begin({phase,examConfig:config,streaks:{phase:{current:2,max:3},material:{current:4,max:5}}}).state.token;
 rt.generationSucceeded(token);rt.firstRendered(token,0);
 let st=rt.snapshot();st=rt.judge({token,at:100,rowEpoch:st.rowEpoch,verdict:{result:'correct',stage:5},input:'5'}).state;
 st=rt.judge({token,at:200,rowEpoch:st.rowEpoch,verdict:{result:'ignored',stage:null},input:''}).state;
 st=rt.tick({token,at:300000,rowEpoch:st.rowEpoch,pendingInput:'unfinished'}).state;
 const verifiedSet={material:materialId,mode:'exam',phase,seed:'independent-runtime',generationVersion:1,problemSetId:'synthetic',plan:{diagnostic:'not saved'},questions:questions(count).map(x=>x.question)};
 const identities=Array.from({length:count},(_,i)=>'id-'+i);
 const outcome=T.freezeFormalOutcome({terminal:st.terminal,verifiedSet,examId:'d'.repeat(32),examDate:endDate,configVersion:'6.10-synthetic',questionIdentities:identities});
 A.equal(Object.isFrozen(outcome),true);A.equal(Object.isFrozen(outcome.questions),true);
 A.equal(outcome.correctCount,1);A.equal(outcome.elapsedMs,300000);A.equal(outcome.consecutiveCorrectCount,0);A.deepEqual(outcome.streaks,{phase:{current:0,max:3},material:{current:0,max:5}});
 A.equal(outcome.questions.length,6);A.deepEqual(outcome.questions.map(q=>q.started),[true,true,false,false,false,false]);A.equal(outcome.questions[1].answers[0].result,'ignored');A.equal(outcome.questions[1].answers[1].kind,'unsubmittedAtTimeUp');
 A.equal(Object.hasOwn(outcome,'plan'),false);
 const d=T.toExamDetail(outcome,{newBestTime:false,newStreak:false});A.equal(d.questions.length,6);A.equal(d.newBestTime,false);A.equal(d.newStreak,false);A.equal(Object.hasOwn(d,'plan'),false);A.equal(Object.hasOwn(d,'streaks'),false);
 const review=T.reviewQuestions(d);A.equal(review.length,2);A.deepEqual(review.map(q=>q.question.number),[1,2]);A.equal(review[0].answers[0].isCorrect,true);A.equal(review[1].answers[0].isCorrect,false);
});
t('formal detail rejects judge after already final correct, preserving chronological consistency',()=>{
 const d=fresh(id),o=outcome(id,d,'early',Array.from({length:n},()=>[correct()]));
 o.questions[0].answers.push(pending());
 A.throws(()=>R.prepareExamResult(JSON.stringify(d),{materialId:id,resetEpoch,result:o,badgeEvaluator:null}));
});
t('formal detail rejects started later question after untouched preceding question',()=>{
 const d=fresh(id),o=outcome(id,d,'early',[[],[correct()]],'timeUp');
 A.throws(()=>R.prepareExamResult(JSON.stringify(d),{materialId:id,resetEpoch,result:o,badgeEvaluator:null}));
});
t('result display uses exact milliseconds and 2 decimal average; no rounded comparison of records',()=>{
 const d=fresh(id),o=outcome(id,d,'early',Array.from({length:n},()=>[correct()]),'clear',12359);
 const {next}=save(id,d,o),stats=T.resultStats(next.exam.history);
 A.equal(stats.elapsedText,'0:12.3');A.equal(stats.averageText,'1.54秒');A.equal(stats.newBestTime,true);A.equal(stats.newStreak,true);
 const e=outcome(id,next,'early',[[],[]],'timeUp');const saved=save(id,next,e).next,s=T.resultStats(saved.exam.history);
 A.equal(s.elapsedText,'未クリア');A.equal(s.averageText,'未クリア');
});
t('exercise review-only latest star rejects writes; interrupted retry retains prior finished ☆ state',()=>{
 const id='112101',d=practiceFixture(id),base={materialId:id,resetEpoch:practiceEpoch,generationVersion:1,problemSetId:'synthetic',roundNumber:1,questionId:'q001',correct:false,materialIncorrectCount:1,retryingClear:true,now:endDate,learningStageEnd:2,badgeEvaluator:null};
 const raw=JSON.stringify(d),after=JSON.parse(R.preparePracticeCommit(raw,base).raw);A.deepEqual(after.round.currentRound.progress.q001,d.round.currentRound.progress.q001);
 A.equal(after.practice.totalIncorrect,d.practice.totalIncorrect+1);
 d.round.currentRound.progress.q001.latestClearNoMiss=true;
 A.throws(()=>R.preparePracticeCommit(JSON.stringify(d),base));
});
t('stage advancement cannot invent formal completion from 100 current latest stars alone',()=>{
 const id='112101',d=practiceFixture(id);const round=d.round.currentRound;
 for(const key of round.questionOrder.slice(1))round.progress[key]={hasFirstAttemptMistake:false,isCleared:true,latestClearNoMiss:true};
 round.progress.q001.latestClearNoMiss=true;round.noMissClearCount=99;round.clearCount=1;
 const verifiedRound={...clone(round),roundNumber:2,progress:{},currentQuestionIndex:0,noMissClearCount:0,clearCount:0};
 A.throws(()=>R.prepareStageAdvance(JSON.stringify(d),{materialId:id,resetEpoch:practiceEpoch,generationVersion:1,problemSetId:'synthetic',currentStage:1,verifiedRound,now:endDate}));
});
t('historical generation version/ID retained read-only; review uses saved raw Question/answer/history',()=>{
 const d=fresh(id),o=outcome(id,d,'early',Array.from({length:n},()=>[correct()]),'clear',1200);
 const next=save(id,d,o).next;
 next.exam.history.generationVersion=0;next.exam.history.questions[0].question.id='999';next.exam.history.questions[0].question.attrs={originalNotation:'historical'};
 const raw=JSON.stringify(next),v=R.inspectExam(raw,{materialId:id,phase:'early'});
 A.equal(v.valid,true);A.equal(v.historyValid,true);A.equal(v.history.generationVersion,0);A.equal(v.history.questions[0].question.id,'999');
 const rows=T.reviewQuestions(v.history);A.deepEqual(rows[0].question,next.exam.history.questions[0].question);A.deepEqual(rows[0].question.answer,[5,1]);A.equal(rows[0].answers[0].value,'5');
 A.equal(JSON.stringify(next),raw);
});
const result={scope:'independent pure record candidate/spec; synthetic questions; no actual storage mutation or material certification',logicalFields:logical,hashes:Object.fromEntries(['mathlab_storage_schema','mathlab_records','mathlab_exam_runtime','mathlab_exam_policy'].map(x=>[x,C.createHash('sha256').update(F.readFileSync(require.resolve('../mathlab/'+x+'.js'))).digest('hex')])),total:cases.length,passed:cases.filter(c=>c.pass).length,cases};
if(process.env.MATHLAB_RECORDS_CONTRACT_RESULTS)F.writeFileSync(process.env.MATHLAB_RECORDS_CONTRACT_RESULTS,JSON.stringify(result,null,2));
console.log('total',result.total,'passed',result.passed,'logicalFields',logical);
