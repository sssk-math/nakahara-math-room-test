'use strict';
/* Independent synthetic scheduler and state oracle.
 * Tests the actual gate + real pure product candidate functions together.
 * No browser claim, no real LocalStorage/data and no material production JS.
 */
const {test}=require('node:test'),A=require('node:assert/strict');
globalThis.window=globalThis;require('../mathlab_access.js');
const B=require('../mathlab_badges.js'),S=require('../mathlab_storage_schema.js'),R=require('../mathlab_records.js'),P=require('../mathlab_exam_policy.js'),E=require('../mathlab_engine.js'),EB=require('../mathlab_exam_badges.js'),G=require('../mathlab_storage_gate.js');
globalThis.MathLabBadges=B;globalThis.MathLabExamBadges=EB;
const id='112104',key='mathlab_test_'+id,pe='1'.repeat(32),ee='2'.repeat(32),r1='3'.repeat(32),r2='4'.repeat(32),old='2026-12-27T00:00:00Z',now='2026-12-28T00:00:00Z',jst='2026-12-28', clone=x=>JSON.parse(JSON.stringify(x));
const others={'mathlab_number':'9999','mathlab_name':'fixture','mathlab_handedness':'left','mathlab_test_112101':'{"unrelated":true}'};
function simulator(initial){
 const values=new Map(Object.entries(initial)),writes=[],transactions=[],fault={mode:null,delay:0};let active=false,created=false;
 // Logical monotonic clock: ordinary synthetic transaction scheduling is not
 // a performance measurement. Inject the production 1500ms boundary exactly
 // in the late-request/late-complete faults; retain the real watchdog as well.
 const gateLimit=1500;let logicalNow=0;
 const storage={
  getItem(k){if(fault.mode==='read-fail')throw Error('read failed');return values.has(k)?values.get(k):null;},
  setItem(k,v){if(fault.mode==='quota')throw Error('quota');writes.push({key:k,raw:v});values.set(k,v);
   if(fault.mode==='readback-mismatch')values.set(k,'{"foreign":true}');},
  removeItem(k){writes.push({key:k,raw:null});values.delete(k);}
 };
 function process(){
  if(active||!transactions.length)return;
  active=true;const job=transactions.shift();
  const release=()=>{if(job.done)return;job.done=true;active=false;process();};
  setTimeout(()=>{
   if(job.aborted){release();return;}
   if(fault.mode==='abort-before'){job.tx.onabort?.();release();return;}
   if(fault.mode==='request-fail'){job.req.onerror?.();release();return;}
   if(fault.mode==='late-request')logicalNow+=gateLimit;
   job.req.onsuccess?.();
   if(job.aborted){release();return;}
   if(fault.mode==='abort-after'){job.tx.onabort?.();release();return;}
   if(fault.mode==='late-complete'){setTimeout(()=>{if(!job.aborted){logicalNow+=gateLimit;job.tx.oncomplete?.();}release();},fault.delay);return;}
   job.tx.oncomplete?.();release();
  },fault.mode==='late-request'?fault.delay:0);
 }
 const indexedDB={open(name,version){A.equal(name,G.DB_NAME);A.equal(version,1);const req={};
  setTimeout(()=>{if(fault.mode==='open-error'){req.onerror?.();return;}if(fault.mode==='blocked'){req.onblocked?.();return;}
   req.result={objectStoreNames:{contains:n=>n===G.STORE_NAME&&created},createObjectStore(n){A.equal(n,G.STORE_NAME);created=true;},close(){},
    transaction(n,mode){A.equal(n,G.STORE_NAME);A.equal(mode,'readwrite');if(fault.mode==='transaction-fail')throw Error('transaction failed');
     const job={aborted:false,done:false};const tx={objectStore(n){A.equal(n,G.STORE_NAME);return {get(k){A.equal(k,'coordination');job.req={};transactions.push(job);process();return job.req;}};},abort(){job.aborted=true;queueMicrotask(()=>tx.onabort?.());}};job.tx=tx;return tx;}};
   if(!created)req.onupgradeneeded?.({target:{transaction:{abort(){}}}});req.onsuccess?.();
  },0);return req;}};
 const gate=(opts={})=>G.create({storage,indexedDB,BroadcastChannel:null,events:null,document:null,timeoutMs:gateLimit,presenceMs:0,now:()=>logicalNow,...opts});
 return {values,writes,fault,storage,indexedDB,gate};
}
const meta={materialId:id,materialName:'synthetic only',generationVersion:2,problemSetId:'integration-verified',learningStageEnd:1,learningClearRate:.8,prerequisiteMaterials:[],allowedInputKeys:['1'],supportsExam:true,supportsStageNavigation:true,examConfig:{questionCount:6,rowTimeSeconds:45,totalTimeSeconds:300,lpLimit:5,tpLimit:3,rowTimeoutMode:'cumulative',phases:['early','late'],transitions:[{phase:'late',completedStage:2,cumulativeStars:200}]}};
const q=(n)=>({number:n,id:'0',terms:[[n,1],[2,1]],ops:['+'],attrs:{},answer:[n+2,1]});
function verified(stage){
 const req={material:id,mode:'practice',phase:stage,seed:E.practiceSeed(meta,stage),count:100,previous:[]};
 return {material:id,mode:req.mode,phase:stage,seed:req.seed,generationVersion:meta.generationVersion,problemSetId:meta.problemSetId,plan:{},questions:Array.from({length:100},(_,i)=>q((stage-1)*100+i+1))};
}
function projection(set){
 const order=set.questions.map(x=>'q'+String(x.number).padStart(3,'0'));
 return {roundNumber:set.phase,questions:Object.fromEntries(order.map((k,i)=>[k,clone(set.questions[i])])),questionOrder:order,progress:{},currentQuestionIndex:0,noMissClearCount:0,clearCount:0,generationVersion:set.generationVersion,problemSetId:set.problemSetId,seed:set.seed,plan:clone(set.plan)};
}
function summary(){return {examCount:0,clearCount:0,noMistakeClearCount:0,totalCorrect:0,bestTime:null,lastExamAt:null,currentConsecutiveCorrectCount:0,consecutiveCorrectRecord:0};}
function base({complete=false}={}){
 const d=S.newRecord({materialId:id,practiceEpoch:pe,examEpoch:ee});
 d.round.currentRound=projection(verified(2));d.round.roundRecords=[{roundNumber:1,noMissClearCount:80,clearCount:20,completedAt:old}];
 d.practice.extension={unknown:'keep'};d.round.extension='round-keep';d.exam.extension={keep:true};d.examBadges.extension='badge-keep';d.examPhaseNotice.extension={keep:true};d.unknown={root:'keep'};
 for(const [p,n] of [['early',4],['late',5]])Object.assign(d.exam.phases[p],{examCount:n,clearCount:n,noMistakeClearCount:n,totalCorrect:6*n,bestTime:1000,lastExamAt:old});
 if(complete){
  const r=d.round.currentRound;for(const k of r.questionOrder){r.progress[k]={hasFirstAttemptMistake:false,isCleared:true,latestClearNoMiss:true};d.practice.problems['2:'+k]={status:'noMissClear'};}
  r.noMissClearCount=100;r.completedAt=old;d.round.roundRecords.push({roundNumber:2,noMissClearCount:100,clearCount:0,completedAt:old});
 }
 return d;
}
function examOutcome(p,examId){
 return {examId,phase:p,examDate:now,result:'clear',elapsedMs:999,correctCount:6,incorrectCount:0,rowTimeoutCount:0,noMistakeQuestionCount:6,configVersion:'synthetic',generationVersion:meta.generationVersion,seed:'a'.repeat(32),questionIdentities:Array.from({length:6},(_,i)=>'identity-'+i),questions:Array.from({length:6},(_,i)=>({question:q(i+1),answers:[{kind:'judge',value:String(i+3),result:'correct',stage:1}],started:true,finalCorrect:true})),consecutiveCorrectCount:6,streaks:{phase:{current:6,max:6},material:{current:6,max:6}},clear:true,perfect:true};
}
function badgeBackfill(raw){const checked=S.inspect(raw,{materialId:id,generationVersion:meta.generationVersion,problemSetId:meta.problemSetId});if(!checked.practice.writable)throw Error('legacy/incompatible');
 const d=checked.data,a=B.evaluate(d,meta.learningStageEnd,{mode:'entry'});if(!a.writable||!a.changed)return {skip:true};
 const next=clone(d);for(const k of ['learning','proficiency','mastery'])if(next.badges[k]===null&&a.badges[k]!==null)next.badges[k]=a.badges[k];return {raw:JSON.stringify(next)};
}
function operation(name,captured,uid=0){
 const d=JSON.parse(captured),common={materialId:id,generationVersion:meta.generationVersion,problemSetId:meta.problemSetId};
 const epoch=uid===0?r1:r2;
 if(name==='practiceWrong'||name==='practiceCorrect')return {build:raw=>R.preparePracticeCommit(raw,{...common,resetEpoch:d.practice.resetEpoch,roundNumber:2,questionId:'q101',correct:name==='practiceCorrect',materialIncorrectCount:name==='practiceCorrect'?0:1,retryingClear:false,notebookEntries:[],now,learningStageEnd:meta.learningStageEnd,badgeEvaluator:B.evaluate})};
 if(name==='examEarly'||name==='examLate'){
  const p=name==='examEarly'?'early':'late',examId=(uid===0?'a':'b').repeat(32),result=examOutcome(p,examId);
  return {build:raw=>R.prepareExamResult(raw,{materialId:id,resetEpoch:d.exam.resetEpoch,result,badgeEvaluator:EB.evaluate}),receipt:raw=>S.isSavedExam(raw,{materialId:id,examId,resetEpoch:d.exam.resetEpoch})};
 }
 if(name==='badge')return {build:badgeBackfill};
 if(name==='notice')return {build:raw=>P.prepareNoticeCommit(raw,{materialId:id,phase:'late',resetEpoch:d.exam.resetEpoch,practiceEpoch:d.practice.resetEpoch})};
 if(name==='resetPractice'||name==='resetExam'){
  const activity=name==='resetPractice'?'practice':'exam';
  return {build:raw=>S.prepareResetCommit(raw,{materialId:id,activity,expectedRaw:captured,member:'9999',expectedPracticeEpoch:d.practice.resetEpoch,expectedExamEpoch:d.exam.resetEpoch,metadata:meta,verifiedSet:activity==='practice'?verified(1):undefined,epoch})};
 }
 if(name==='workerAdvance')return {build:raw=>R.prepareStageAdvance(raw,{...common,resetEpoch:d.practice.resetEpoch,currentStage:2,verifiedRound:projection(verified(3)),now})};
 throw Error('unknown operation '+name);
}
function expected(name,original,uid=0){
 // Independent state oracle: no product candidate function in this expected
 // calculation. Exact first-attempt/streak/default scopes are intentional.
 const d=clone(original);
 if(name==='practiceWrong'||name==='practiceCorrect'){
  const correct=name==='practiceCorrect';d.round.currentRound.progress.q101={hasFirstAttemptMistake:!correct,isCleared:correct,latestClearNoMiss:correct,...(correct?{notebookEntries:[]}:{})};
  d.practice.problems['2:q101']={status:correct?'noMissClear':'attempted'};d.practice[correct?'totalCorrect':'totalIncorrect']++;if(correct){d.round.currentRound.noMissClearCount=1;d.badges.learning={earnedAt:now,starCount:101};}
  d.practice.lastUpdated=now;d.round.lastUpdated=now;return d;
 }
 if(name==='examEarly'||name==='examLate'){
  const phase=name==='examEarly'?'early':'late',examId=(uid===0?'a':'b').repeat(32),o=examOutcome(phase,examId),p=d.exam.phases[phase];
  p.examCount++;p.clearCount++;p.noMistakeClearCount++;p.totalCorrect+=6;p.bestTime=999;p.lastExamAt=now;p.currentConsecutiveCorrectCount=6;p.consecutiveCorrectRecord=6;
  d.exam.summary.currentConsecutiveCorrectCount=6;d.exam.summary.consecutiveCorrectRecord=6;
  const {streaks,clear,perfect,...history}=o;d.exam.history={...history,newBestTime:true,newStreak:true};d.exam.lastUpdated=now;
  for(const k of ['attempt','clear','perfect'])d.examBadges[k][0]=jst;return d;
 }
 if(name==='badge'){d.badges.learning={earnedAt:null,starCount:null};return d;}
 if(name==='notice'){d.examPhaseNotice.late=true;return d;}
 if(name==='resetPractice'||name==='resetExam'){
  const epoch=uid===0?r1:r2;
  if(name==='resetPractice'){d.practice={problems:{},totalCorrect:0,totalIncorrect:0,lastUpdated:null,resetEpoch:epoch};d.round={currentRound:projection(verified(1)),roundRecords:[],lastUpdated:null,pendingRoundNumber:null};d.badges={learning:null,proficiency:null,mastery:null};}
  else {d.exam={schemaVersion:2,resetEpoch:epoch,phases:{early:summary(),late:summary()},summary:{currentConsecutiveCorrectCount:0,consecutiveCorrectRecord:0},history:null,lastUpdated:null};d.examBadges={attempt:[null,null,null],clear:[null,null,null],perfect:[null,null,null]};}
  d.examPhaseNotice.late=false;return d;
 }
 if(name==='workerAdvance'){for(const k of d.round.currentRound.questionOrder)delete d.practice.problems['2:'+k];d.round.currentRound=projection(verified(3));d.round.pendingRoundNumber=null;d.round.lastUpdated=now;return d;}
 throw Error('unknown expected operation '+name);
}
const pairs=[
 ['practiceWrong','practiceCorrect'],['examEarly','examLate'],['practiceWrong','examEarly'],['practiceWrong','badge'],['practiceWrong','notice'],
 ['practiceWrong','resetPractice'],['examEarly','resetExam'],['resetPractice','resetExam'],['resetPractice','resetPractice'],['resetPractice','workerAdvance'],['resetPractice','badge']
];
for(const [index,pair] of pairs.entries())for(const reverse of [false,true]){
 const [first,second]=reverse?[pair[1],pair[0]]:pair;
 test('11 conflict '+(index+1)+' '+first+' then '+second+' (opposite order '+reverse+')',async()=>{
  const d=base({complete:pair.includes('workerAdvance')}),raw=JSON.stringify(d),m=simulator({[key]:raw,...others});
  const a=m.gate(),b=m.gate();try{
   A.equal((await a.ready()).ok,true);A.equal((await b.ready()).ok,true);
   // Both tabs independently took the same snapshot before the first writer.
   A.equal(a.snapshot(key).raw,raw);A.equal(b.snapshot(key).raw,raw);
   const p1=operation(first,raw,0),p2=operation(second,raw,1);let count1=0,count2=0;
   const request=(p,n)=>({key,expectedRaw:raw,receipt:p.receipt,build:latest=>{if(n===1)count1++;else count2++;return p.build(latest);}});
   const [x,y]=await Promise.all([a.commit(request(p1,1)),b.commit(request(p2,2))]);
   A.equal(x.code,'OK');A.equal(y.code,'CONFLICT');A.equal(count1,1);A.equal(count2,0);A.equal(m.writes.length,1);
   A.deepEqual(JSON.parse(m.values.get(key)),expected(first,d,0));for(const [k,v] of Object.entries(others))A.equal(m.values.get(k),v);
   // Recheck never adopts a different snapshot for a stale candidate.
   A.equal((await b.recheck()).ok,true);A.equal((await b.commit(request(p2,2))).code,'CONFLICT');A.equal(count2,0);A.equal(m.writes.length,1);
  }finally{a.close();b.close();}
 });
}
test('quota definite failure leaves raw and no notification; only manual same candidate retries once',async()=>{
 const d=base(),raw=JSON.stringify(d),m=simulator({[key]:raw,...others}),g=m.gate();try{
  await g.ready();m.fault.mode='quota';let built=0,notice=0,awards=[];
  const op=operation('examEarly',raw),request={key,expectedRaw:raw,receipt:op.receipt,build:latest=>{built++;const c=op.build(latest);awards=c.awards;return c;}};
  let r=await g.commit(request);if(r.ok)notice+=awards.length;
  A.equal(r.code,'WRITE_FAILED');A.equal(built,1);A.equal(notice,0);A.equal(m.writes.length,0);A.equal(m.values.get(key),raw);
  m.fault.mode=null;A.equal((await g.recheck()).ok,true);
  r=await g.commit(request);if(r.ok)notice+=awards.length;
  A.equal(r.code,'OK');A.equal(m.writes.length,1);A.deepEqual(JSON.parse(m.values.get(key)),expected('examEarly',d));
  A.equal(notice,3);A.equal(built,2);
  // This is an explicit duplicate-check operation, not an additional notification.
  r=await g.commit(request);A.equal(r.code,'ALREADY_SAVED');A.equal(built,2);A.equal(m.writes.length,1);
 }finally{g.close();}
});
for(const mode of ['abort-after','late-complete'])test('formal exam '+mode+' uncertain retains actual candidate, exact receipt confirms without re-evaluation',async()=>{
 const d=base(),raw=JSON.stringify(d),m=simulator({[key]:raw,...others}),g=m.gate();try{
  A.equal((await g.ready()).ok,true);m.fault.mode=mode;m.fault.delay=80;
  const op=operation('examEarly',raw);let candidate,built=0;
  const request={key,expectedRaw:raw,receipt:op.receipt,build:latest=>{built++;candidate=op.build(latest);return candidate;}};
  const r=await g.commit(request);A.equal(r.code,'UNCERTAIN');A.equal(built,1);A.equal(g.status().readOnly,true);A.equal(m.writes.length,1);A.equal(m.values.get(key),candidate.raw);
  A.equal(candidate.awards.length,3); // candidate only, NOT confirmed UI notification
  m.fault.mode=null;if(mode==='late-complete')await new Promise(ok=>setTimeout(ok,90));
  A.equal((await g.recheck()).code,'RECOVERY_ONLY');
  let called=false;A.equal((await g.commit({key:'mathlab_name',expectedRaw:others.mathlab_name,build:()=>{called=true;return {raw:'oops'};}})).code,'UNCERTAIN');A.equal(called,false);
  const confirmed=await g.commit({...request,recoveryRaw:candidate.raw});A.equal(confirmed.code,'ALREADY_SAVED');A.equal(built,1);A.equal(m.writes.length,1);A.equal(g.status().readOnly,false);
  A.deepEqual(JSON.parse(confirmed.raw),expected('examEarly',d));A.equal(op.receipt(confirmed.raw),true);
 }finally{g.close();}
});
test('readback mismatch is uncertain, mismatched candidate never repaired or acknowledged with forged receipt',async()=>{
 const d=base(),raw=JSON.stringify(d),m=simulator({[key]:raw,...others}),g=m.gate();try{
  await g.ready();m.fault.mode='readback-mismatch';const op=operation('examEarly',raw);
  const request={key,expectedRaw:raw,receipt:op.receipt,build:op.build},r=await g.commit(request);
  A.equal(r.code,'UNCERTAIN');A.equal(m.values.get(key),'{"foreign":true}');A.equal(m.writes.length,1);m.fault.mode=null;
  await g.recheck();let called=false;
  const retry=await g.commit({key,expectedRaw:raw,recoveryRaw:r.raw,receipt:()=>true,build:()=>{called=true;return {raw:r.raw};}});
  A.equal(retry.code,'UNCERTAIN');A.equal(called,false);A.equal(g.status().readOnly,true);A.equal(m.values.get(key),'{"foreign":true}');A.equal(m.writes.length,1);
 }finally{g.close();}
});
for(const mode of ['abort-before','transaction-fail','request-fail','late-request'])test('no write on '+mode+' before grant; late callback cannot adopt',async()=>{
 const d=base(),raw=JSON.stringify(d),m=simulator({[key]:raw,...others}),g=m.gate();try{
  A.equal((await g.ready()).ok,true);m.fault.mode=mode;m.fault.delay=70;let called=false;
  const r=await g.commit({key,expectedRaw:raw,build:latest=>{called=true;return operation('resetPractice',raw).build(latest);}});
  A.equal(r.code,mode==='late-request'?'TIMEOUT':'UNAVAILABLE');if(mode==='late-request')await new Promise(ok=>setTimeout(ok,85));
  A.equal(called,false);A.equal(m.writes.length,0);A.equal(m.values.get(key),raw);
 }finally{g.close();}
});
for(const mode of ['open-error','blocked','read-fail','unsupported'])test('storage unavailable '+mode+' never creates or resets record',async()=>{
 const raw=JSON.stringify(base()),m=simulator({[key]:raw,...others}),g=m.gate(mode==='unsupported'?{indexedDB:null}:{});try{
  if(mode==='read-fail'){await g.ready();m.fault.mode=mode;A.throws(()=>g.snapshot(key));}
  else {m.fault.mode=mode;A.equal((await g.ready()).ok,false);}
  let called=false;const r=await g.commit({key,expectedRaw:null,build:()=>{called=true;return S.prepareNewRecordCommit(null,{materialId:id});}});
  A.equal(r.ok,false);A.equal(called,false);A.equal(m.writes.length,0);A.equal(m.values.get(key),raw);
 }finally{g.close();}
});
test('member authority re-read inside gate after earlier independent setting writer rejects old teacher reset',async()=>{
 const d=base(),raw=JSON.stringify(d),m=simulator({[key]:raw,...others}),a=m.gate(),b=m.gate();try{
  await a.ready();await b.ready();const snap=b.snapshot(key);
  // Serial earlier common-setting operation, no notification transport.
  const [change,reset]=await Promise.all([
   a.commit({key:'mathlab_number',expectedRaw:'9999',build:()=>({raw:'1101'})}),
   b.commit({key,expectedRaw:snap.raw,build:latest=>S.prepareResetCommit(latest,{materialId:id,activity:'exam',expectedRaw:raw,expectedPracticeEpoch:pe,expectedExamEpoch:ee,member:m.storage.getItem('mathlab_number'),metadata:meta,epoch:r1})})
  ]);
  A.equal(change.code,'OK');A.equal(reset.code,'BUILD_FAILED');A.equal(m.values.get(key),raw);A.equal(m.values.get('mathlab_number'),'1101');A.equal(m.writes.length,1);
 }finally{a.close();b.close();}
});
test('old mixed activity manual reset commits only selected region; ordinary legacy candidate blocked, then explicit opposite reset',async()=>{
 const legacy={practice:{old:1},round:{old:2},badges:{old:3},exam:{summary:{examCount:99}},examBadges:{attempt:{sigma1:{earnedDate:'2026-12-27'}}},unknown:'keep'},raw=JSON.stringify(legacy),m=simulator({[key]:raw,...others}),g=m.gate();try{
  await g.ready();
  const exam=await g.commit({key,expectedRaw:raw,build:latest=>S.prepareResetCommit(latest,{materialId:id,activity:'exam',expectedRaw:raw,expectedPracticeEpoch:null,expectedExamEpoch:null,member:'9999',metadata:meta,epoch:r1})});
  A.equal(exam.code,'OK');const a=JSON.parse(exam.raw);for(const k of ['practice','round','badges','unknown'])A.deepEqual(a[k],legacy[k]);
  A.equal(S.inspect(exam.raw,{materialId:id}).practice.writable,false);
  const bad=await g.commit({key,expectedRaw:exam.raw,build:latest=>R.preparePracticeCommit(latest,{materialId:id,resetEpoch:null,generationVersion:2,problemSetId:meta.problemSetId,roundNumber:1,questionId:'q001',correct:true,materialIncorrectCount:0,retryingClear:false,notebookEntries:[],now,learningStageEnd:1})});
  A.equal(bad.code,'BUILD_FAILED');A.equal(m.writes.length,1);A.equal(m.values.get(key),exam.raw);
  const practice=await g.commit({key,expectedRaw:exam.raw,build:latest=>S.prepareResetCommit(latest,{materialId:id,activity:'practice',expectedRaw:exam.raw,expectedPracticeEpoch:null,expectedExamEpoch:r1,member:'9999',metadata:meta,verifiedSet:verified(1),epoch:r2})});
  A.equal(practice.code,'OK');const b=JSON.parse(practice.raw);A.deepEqual(b.exam,a.exam);A.deepEqual(b.examBadges,a.examBadges);A.equal(b.practice.resetEpoch,r2);A.equal(m.writes.length,2);A.equal(b.unknown,'keep');
 }finally{g.close();}
});
test('new record only true absent key; literal null, corrupt or unknown v2 never silently initializes',async()=>{
 for(const original of [null,'null','{}','{"schemaVersion":99}','{"schemaVersion":2,"exam":null}','broken']){
  const m=simulator({...others,...(original===null?{}:{[key]:original})}),g=m.gate();try{
   await g.ready();const r=await g.commit({key,expectedRaw:original,build:latest=>S.prepareNewRecordCommit(latest,{materialId:id,practiceEpoch:pe,examEpoch:ee})});
   A.equal(r.code,original===null?'OK':'BUILD_FAILED');A.equal(m.writes.length,original===null?1:0);if(original!==null)A.equal(m.values.get(key),original);
  }finally{g.close();}
 }
});
const configs={'112101':[10,20,['early','late']],'112102':[10,20,['early','late']],'112103':[8,30,['early','late']],'112104':[6,45,['early','late']],'112201':[10,20,['early','late']],'112202':[8,30,['early','middle','late']],'112203':[6,45,['early','late']],'112204':[6,45,['early','late']]};
for(const [mat,[count,row,phases]] of Object.entries(configs))for(const activity of ['practice','exam'])test('all 16 scopes '+mat+' '+activity+' real gate pure candidate',async()=>{
 const k='mathlab_test_'+mat,metadata={...meta,materialId:mat,examConfig:{...meta.examConfig,questionCount:count,rowTimeSeconds:row,phases,transitions:phases.slice(1).map((phase,i)=>({phase,completedStage:i+1,cumulativeStars:(i+1)*100}))}};
 const set={...verified(1),material:mat,seed:E.practiceSeed(metadata,1)};
 const d=S.newRecord({materialId:mat,practiceEpoch:pe,examEpoch:ee});d.practice.keep=1;d.round.keep=2;d.badges.keep=3;d.exam.keep=4;d.examBadges.keep=5;d.rootKeep=6;
 for(const p of phases.filter(p=>p!=='early'))d.examPhaseNotice[p]=true;
 const raw=JSON.stringify(d),keys={...others};delete keys[k];const m=simulator({[k]:raw,...keys}),g=m.gate();try{
  await g.ready();const r=await g.commit({key:k,expectedRaw:raw,build:latest=>S.prepareResetCommit(latest,{materialId:mat,activity,expectedRaw:raw,expectedPracticeEpoch:pe,expectedExamEpoch:ee,member:'9999',metadata,verifiedSet:activity==='practice'?set:undefined,epoch:r1})});
  A.equal(r.code,'OK');A.equal(m.writes.length,1);const a=JSON.parse(r.raw);A.equal(a[activity].resetEpoch,r1);A.equal(a.rootKeep,6);
  for(const p of phases.filter(p=>p!=='early'))A.equal(a.examPhaseNotice[p],false);
  if(activity==='exam'){for(const k of ['practice','round','badges'])A.deepEqual(a[k],d[k]);A.deepEqual(a.exam.phases,Object.fromEntries(phases.map(p=>[p,summary()])));A.deepEqual(a.examBadges,{attempt:[null,null,null],clear:[null,null,null],perfect:[null,null,null]});}
  else {for(const k of ['exam','examBadges'])A.deepEqual(a[k],d[k]);A.deepEqual(a.round.currentRound,projection(set));A.deepEqual(a.badges,{learning:null,proficiency:null,mastery:null});}
  for(const [other,value] of Object.entries(keys))A.equal(m.values.get(other),value);
 }finally{g.close();}
});
for(const field of ['completedAt','completedDate'])test('next-stage candidate cannot inject '+field+' into empty progress',async()=>{
 const d=base({complete:true}),raw=JSON.stringify(d),m=simulator({[key]:raw,...others}),g=m.gate();try{
  await g.ready();const r=projection(verified(3));r[field]=old;
  const committed=await g.commit({key,expectedRaw:raw,build:latest=>R.prepareStageAdvance(latest,{materialId:id,generationVersion:2,problemSetId:meta.problemSetId,resetEpoch:pe,currentStage:2,verifiedRound:r,now})});
  A.equal(committed.code,'BUILD_FAILED');A.equal(m.values.get(key),raw);A.equal(m.writes.length,0);
 }finally{g.close();}
});
