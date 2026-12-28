// Independent expected-value cases derived from formal chapter 5/7.2/9,
// synthetic raw records and pure runtime; no profile or product storage.
'use strict';
const A=require('node:assert/strict'), fs=require('node:fs'), crypto=require('node:crypto');
global.window=global; require('../mathlab/mathlab_access.js');
const P=require('../mathlab/mathlab_exam_policy.js'), S=require('../mathlab/mathlab_storage_schema.js'), R=require('../mathlab/mathlab_exam_runtime.js');
const expected=[
 ['112101',10,20,[['late',2,200]]],['112102',10,20,[['late',2,200]]],
 ['112103',8,30,[['late',3,300]]],['112104',6,45,[['late',2,200]]],['112201',10,20,[['late',2,200]]],
 ['112202',8,30,[['middle',1,100],['late',3,300]]],['112203',6,45,[['late',2,200]]],['112204',6,45,[['late',2,200]]]
];
const results=[], date='2026-12-27T23:59:59Z', epoch='a'.repeat(32),pEpoch='b'.repeat(32);
function t(name,f){try{f();results.push({name,pass:true});}catch(e){results.push({name,pass:false,error:e.message});console.error('FAIL',name,e.message);process.exitCode=1;}}
const cfg=(count,row,tr)=>({questionCount:count,rowTimeSeconds:row,totalTimeSeconds:300,lpLimit:5,tpLimit:3,rowTimeoutMode:'cumulative',phases:['early',...tr.map(t=>t[0])],transitions:tr.map(([phase,completedStage,cumulativeStars])=>({phase,completedStage,cumulativeStars}))});
function metadata(id,count,row,tr){return {materialId:id,materialName:'合成',generationVersion:1,problemSetId:'synthetic',learningStageEnd:1,learningClearRate:.8,prerequisiteMaterials:[],allowedInputKeys:['1'],supportsExam:true,supportsStageNavigation:true,examConfig:cfg(count,row,tr)};}
function dataAt(id,n=1,stars=0,clear=0,completed=false,history=true){
 const d=S.newRecord({materialId:id,practiceEpoch:pEpoch,examEpoch:epoch});
 const q=Object.fromEntries(Array.from({length:100},(_,i)=>['q'+i,{}]));
 d.round.currentRound={roundNumber:n,generationVersion:1,problemSetId:'synthetic',questions:q,questionOrder:Object.keys(q),progress:Object.fromEntries(Array.from({length:clear},(_,i)=>['q'+i,{hasFirstAttemptMistake:i>=stars,latestClearNoMiss:i<stars,isCleared:true}])),currentQuestionIndex:0,noMissClearCount:stars,clearCount:clear-stars,completedAt:completed?date:null};
 d.round.roundRecords=history?Array.from({length:n-1},(_,i)=>({roundNumber:i+1,noMissClearCount:80,clearCount:20,completedAt:date})):[];
 return d;
}
for(const [id,n,row,tr] of expected){
 const m=metadata(id,n,row,tr);
 const evalAt=(d,member='1234',teacherPhase=null,writable=true)=>P.evaluate({metadata:m,raw:JSON.stringify(d),member,teacherPhase,storageWritable:writable});
 t(id+' exact table',()=>A.equal(P.configurationValid(m,metadata(id,n,row,tr)),true));
 t(id+' open boundary 79/100 locked',()=>A.equal(evalAt(dataAt(id,1,79,100)).reason,'LOCKED'));
 t(id+' open boundary 80/99 locked',()=>A.equal(evalAt(dataAt(id,1,80,99)).reason,'LOCKED'));
 t(id+' open boundary 80/100 early',()=>A.equal(evalAt(dataAt(id,1,80,100)).phase,'early'));
 t(id+' 6113 same opening',()=>A.equal(evalAt(dataAt(id,1,80,100),'6113').phase,'early'));
 t(id+' invalid member denied',()=>A.equal(evalAt(dataAt(id,1,100,100,true),'0000').allowed,false));
 t(id+' teacher old version denied',()=>A.equal(evalAt({exam:{summary:{examCount:9}}},'9999','early').allowed,false));
 t(id+' teacher storage writable false denied',()=>A.equal(evalAt(dataAt(id),'9999','early',false).allowed,false));
 t(id+' teacher selection needed',()=>A.equal(evalAt(dataAt(id),'9999').requiresSelection,true));
 for(const [phase,stage] of tr){
  t(id+' phase '+phase+' below 100',()=>A.notEqual(evalAt(dataAt(id,stage,99,100,true)).phase,phase));
  t(id+' phase '+phase+' formal evidence missing',()=>A.notEqual(evalAt(dataAt(id,stage,100,100,false)).phase,phase));
  t(id+' phase '+phase+' formal boundary',()=>A.equal(evalAt(dataAt(id,stage,100,100,true)).phase,phase));
  t(id+' phase '+phase+' advancement with missing history',()=>A.equal(evalAt(dataAt(id,stage+1,0,0,false,false)).allowed,false));
  t(id+' phase '+phase+' verified past completion',()=>A.equal(evalAt(dataAt(id,stage+1)).phase,phase));
  t(id+' phase '+phase+' teacher selection',()=>A.equal(evalAt(dataAt(id),'9999',phase).phase,phase));
  t(id+' phase '+phase+' student cannot select',()=>A.equal(evalAt(dataAt(id,1,80,100),'1234',phase).allowed,false));
  t(id+' phase '+phase+' notice candidate/session/epoch',()=>{
   const d=dataAt(id); d.extra='preserve'; const raw=JSON.stringify(d),s=P.createNoticeSession(),args={raw,materialId:id,phase};
   A.equal(s.needed(args),true); A.equal(s.needed(args),true); A.equal(s.confirm(args),true); A.equal(s.needed(args),false);
   const c=P.prepareNoticeCommit(raw,{materialId:id,phase,resetEpoch:epoch,practiceEpoch:pEpoch}),after=JSON.parse(c.raw);
   const want=JSON.parse(raw);want.examPhaseNotice[phase]=true;A.deepEqual(after,want);
   A.equal(P.prepareNoticeCommit(c.raw,{materialId:id,phase,resetEpoch:epoch,practiceEpoch:pEpoch}).skip,true);
   A.throws(()=>P.prepareNoticeCommit(raw,{materialId:id,phase,resetEpoch:epoch,practiceEpoch:'c'.repeat(32)}));
   d.practice.resetEpoch='c'.repeat(32); A.equal(s.needed({...args,raw:JSON.stringify(d)}),true);
  });
 }
 // Synthetic runtime all 17 phases; first-render timing and accepted operation boundaries.
 for(const phase of m.examConfig.phases){
  t(id+' '+phase+' strict clock/LP/TP/state',()=>{
   const r=R.create(),b=r.begin({phase,examConfig:m.examConfig,streaks:{phase:{current:2,max:4},material:{current:6,max:8}}}), token=b.state.token;
   A.equal(b.state.state,'generating');A.equal(b.state.startedAt,null);
   A.equal(r.generationSucceeded(token).state.state,'rendering');
   const begin=r.firstRendered(token,1000).state;
   A.equal(begin.deadline,301000);A.equal(begin.rowDeadline,1000+row*1000);
   let e=r.judge({token,rowEpoch:begin.rowEpoch,at:1001,verdict:'ignored',input:''});
   A.equal(e.state.questions[0].started,true); A.equal(e.state.rowDeadline,begin.rowDeadline);
   e=r.judge({token,rowEpoch:begin.rowEpoch,at:1002,verdict:'pending',input:'1'});
   A.equal(e.state.lp,5);A.equal(e.state.rowDeadline,begin.rowDeadline);A.equal(e.state.streaks.material.current,6);
   e=r.judge({token,rowEpoch:begin.rowEpoch,at:1003,verdict:'intermediate',input:'2'});
   A.equal(e.state.rowDeadline,1003+row*1000);A.equal(e.state.streaks.material.current,6);
   const rowEpoch=e.state.rowEpoch;
   e=r.judge({token,rowEpoch,at:1004,verdict:'incorrect',input:'3'});
   A.equal(e.state.lp,4);A.equal(e.state.tp,3);A.equal(e.state.rowDeadline,1003+row*1000);
   A.equal(e.state.streaks.material.current,0); A.equal(e.state.streaks.material.max,8);
   e=r.judge({token,rowEpoch,at:1003+row*1000,verdict:'correct',input:'4'});
   A.equal(e.event,'rowTimeout');A.equal(e.state.tp,2);A.equal(e.state.correctCount,0);
   A.equal(r.tick({token,rowEpoch,at:1003+row*1000}).state.tp,2);
   const e2=r.judge({token,rowEpoch:e.state.rowEpoch,at:1004+row*1000,verdict:'correct',input:'4'});
   A.equal(e2.state.correctCount,1);A.equal(e2.state.noMistakeQuestionCount,0);A.equal(e2.state.streaks.material.current,1);
   const end=r.tick({token,rowEpoch:e2.state.rowEpoch,at:301000,pendingInput:'unfinished'});
   A.equal(end.state.terminal.reason,'timeUp');A.equal(end.state.tp,2);
   A.equal(end.state.terminal.questions[1].started,true);A.equal(end.state.terminal.questions[1].unsubmittedAtTimeUp,true);
   A.equal(end.state.terminal.questions[2].started,false);A.equal(end.state.terminal.streaks.material.current,0);
   A.equal(r.tick({token,rowEpoch:e2.state.rowEpoch,at:301001}).ok,false);
   A.equal(r.completeEnd(token).state.state,'result');
   A.equal(r.returnBefore(token).state.state,'before');
  });
 }
}
const m=metadata('112204',6,45,[['late',2,200]]);
t('interrupt confirmation counts time and wins over abort at 300s',()=>{
 const r=R.create(),token=r.begin({phase:'late',examConfig:m.examConfig}).state.token;
 r.generationSucceeded(token);r.firstRendered(token,0);r.openInterrupt({token,at:1});
 const end=r.confirmInterrupt({token,at:300000});
 A.equal(end.state.terminal.reason,'timeUp');A.equal(end.state.terminal.formal,true);
});
t('abort preserves maximum pre-exam and has only nonformal streak reset',()=>{
 const r=R.create(),token=r.begin({phase:'late',examConfig:m.examConfig,streaks:{phase:{current:2,max:2},material:{current:5,max:5}}}).state.token;
 r.generationSucceeded(token);const start=r.firstRendered(token,0).state;
 r.judge({token,rowEpoch:start.rowEpoch,at:1,verdict:'correct',input:'1'});r.openInterrupt({token,at:2});
 const end=r.confirmInterrupt({token,at:3}); A.equal(end.state.terminal.formal,false);
 A.deepEqual(end.state.terminal.streaks,{phase:{current:0,max:2},material:{current:0,max:5}});
});
for(const n of [3,4,5])t('future '+n+' questions synthetic config only',()=>{
 const r=R.create(),b=r.begin({phase:'early',examConfig:cfg(n,20,[])});
 A.equal(b.ok,true); r.generationSucceeded(b.state.token); A.equal(r.firstRendered(b.state.token,0).state.questions.length,n);
});
t('abort candidate only two current streaks; other phase, malformed history, badge/notice and unknown remain original',()=>{
 const d=dataAt('112202');d.exam.history={broken:'preserve'};d.exam.lastUpdated='invalid';d.examBadges.attempt=['bad',null,null,'extra'];d.examPhaseNotice.late='bad';d.extra=123;
 for(const p of ['early','middle','late'])Object.assign(d.exam.phases[p],{examCount:1,totalCorrect:2,lastExamAt:date,currentConsecutiveCorrectCount:2,consecutiveCorrectRecord:2});
 Object.assign(d.exam.summary,{currentConsecutiveCorrectCount:4,consecutiveCorrectRecord:6});
 const raw=JSON.stringify(d),args={materialId:'112202',phase:'middle',resetEpoch:epoch};
 const cand=P.prepareAbortCommit(raw,args),wanted=JSON.parse(raw);
 wanted.exam.phases.middle.currentConsecutiveCorrectCount=0;wanted.exam.summary.currentConsecutiveCorrectCount=0;
 A.deepEqual(JSON.parse(cand.raw),wanted);A.equal(P.prepareAbortCommit(cand.raw,args).skip,true);
 A.throws(()=>P.prepareAbortCommit(raw,{...args,resetEpoch:'c'.repeat(32)}));
});
t('notice candidate updates only one flag despite unrelated display corrections',()=>{
 const d=dataAt('112202');d.exam.history={broken:'preserve'};d.exam.lastUpdated='invalid';d.examBadges.attempt=['bad',null,null,'extra'];d.examPhaseNotice.late='bad';d.extra=123;
 const raw=JSON.stringify(d),want=JSON.parse(raw);want.examPhaseNotice.middle=true;
 A.deepEqual(JSON.parse(P.prepareNoticeCommit(raw,{materialId:'112202',phase:'middle',resetEpoch:epoch,practiceEpoch:pEpoch}).raw),want);
});
const hashes=Object.fromEntries(['mathlab_exam_runtime.js','mathlab_exam_policy.js','mathlab_storage_schema.js','mathlab_access.js'].map(n=>[n,crypto.createHash('sha256').update(fs.readFileSync(__dirname+'/../mathlab/'+n)).digest('hex')]));
if(process.env.MATHLAB_CONTRACT_RESULTS)fs.writeFileSync(process.env.MATHLAB_CONTRACT_RESULTS,JSON.stringify({scope:'synthetic pure runtime/policy',hashes,total:results.length,passed:results.filter(x=>x.pass).length,results},null,2));
console.log('total',results.length,'passed',results.filter(x=>x.pass).length);
