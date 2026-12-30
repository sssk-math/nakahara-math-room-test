'use strict';
// Stage4-7 actual 122201 adapter; all state is in-memory synthetic fixture.
// No production registration or storage; only shared runtime APIs.
const assert=require('node:assert/strict'),test=require('node:test');
const base='../mathlab/',E=require(base+'mathlab_engine.js');global.window=globalThis;global.MathLABEngine=E;
require(base+'mathlab_access.js');const A=global.MathLabAccess;
const S=require(base+'mathlab_storage_schema.js'),R=require(base+'mathlab_records.js'),T=require(base+'mathlab_exam_runtime.js'),P=require(base+'mathlab_exam_policy.js'),B=require(base+'mathlab_badges.js'),EB=require(base+'mathlab_exam_badges.js');
const {create,DB_NAME,STORE_NAME}=require(base+'mathlab_storage_gate.js');
const M=require(base+'122201_mathlab.js'),m=M.metadata,prior=require(base+'112103_mathlab.js'),pm=prior.metadata,precursors={'122101':require(base+'122101_mathlab.js'),'112204':require(base+'112204_mathlab.js')},oldLinear=require(base+'122102_mathlab.js'),oldParen=require(base+'122103_mathlab.js');
const id='122201',pe='1'.repeat(32),ee='2'.repeat(32),now='2026-12-30T08:00:00Z',raw=JSON.stringify;
const opts={materialId:id,generationVersion:1,problemSetId:m.problemSetId},phaseData={early:[8,30],middle:[6,45],late:[6,60]},phaseNames=Object.keys(phaseData);
assert.equal(S.registerMaterial(m),true);assert.equal(S.registerMaterial(precursors['122101'].metadata),true);assert.equal(S.registerMaterial(oldLinear.metadata),true);assert.equal(S.registerMaterial(oldParen.metadata),true);const fresh=()=>S.newRecord({materialId:id,practiceEpoch:pe,examEpoch:ee});
let sets;
async function practiceSets(){
 if(!sets)sets=(async()=>{let previous=[];const out=[];for(let n=1;n<=5;n++){const r=await E.execute({material:id,mode:'practice',phase:n,seed:E.practiceSeed(m,n),count:100,previous:previous.slice()},M);assert.equal(r.ok,true,JSON.stringify(r));out.push(r.set);previous.push(...r.set.questions);}return out;})();
 return sets;
}
function round(set,stars=0,clears=stars){
 const order=set.questions.map(q=>'q'+String(q.number).padStart(3,'0')),progress={};for(let i=0;i<clears;i++)progress[order[i]]={isCleared:true,hasFirstAttemptMistake:i>=stars,latestClearNoMiss:i<stars};
 return {roundNumber:set.phase,generationVersion:set.generationVersion,problemSetId:set.problemSetId,seed:set.seed,plan:set.plan,questionOrder:order,questions:Object.fromEntries(order.map((k,i)=>[k,structuredClone(set.questions[i])])),progress,currentQuestionIndex:0,noMissClearCount:stars,clearCount:clears-stars};
}
async function state(n,stars,clears=stars,completed=false){
 const d=fresh(),ss=await practiceSets();d.round.currentRound=round(ss[n-1],stars,clears);
 for(let i=1;i<n;i++)d.round.roundRecords.push({roundNumber:i,noMissClearCount:100,clearCount:0,completedAt:now});
 if(completed)d.round.currentRound.completedAt=now;
 return d;
}
let prerequisiteSets;
async function prerequisiteFixture(){
 if(!prerequisiteSets)prerequisiteSets=(async()=>{
  const out={};
  for(const [mid,a] of Object.entries(precursors)){
   const m=a.metadata,previous=[];out[mid]=[];
   for(let phase=1;phase<=(mid==='112204'?1:2);phase++){
    const r=await E.execute({material:mid,mode:'practice',phase,seed:E.practiceSeed(m,phase),count:100,previous:previous.slice()},a);
    assert.equal(r.ok,true,JSON.stringify(r));out[mid].push(r.set);previous.push(...r.set.questions);
   }
  }
  return out;
 })();
 return prerequisiteSets;
}
async function prerequisiteData(mid,stage=(mid==='112204'?1:2),stars=80,clears=100,missingHistory=false){
 const d=S.newRecord({materialId:mid,practiceEpoch:pe,examEpoch:ee}),ss=await prerequisiteFixture();
 d.round.currentRound=round(ss[mid][stage-1],stars,clears);
 if(stage===2&&!missingHistory)d.round.roundRecords.push({roundNumber:1,noMissClearCount:100,clearCount:0,completedAt:now});
 return d;
}
async function access(member,bad={},missing=null){
 const data=new Map([['mathlab_number',member]]);
 for(const mid of Object.keys(precursors))if(mid!==missing)data.set('mathlab_test_'+mid,raw(await prerequisiteData(mid,...(bad[mid]??[]))));
 const before=raw([...data]),result=await A.evaluate(id,{storage:{getItem:k=>data.get(k)??null},loader:async k=>k===id?M:precursors[k]});
 assert.equal(raw([...data]),before);return result;
}
const evaluate=(d,member='1101',teacherPhase=null,storageWritable=true)=>P.evaluate({metadata:m,raw:raw(d),member,teacherPhase,storageWritable});
const pArgs=(d,extra={})=>({...opts,resetEpoch:d.practice.resetEpoch,roundNumber:d.round.currentRound.roundNumber,questionId:d.round.currentRound.questionOrder.find(k=>!d.round.currentRound.progress[k]?.isCleared),correct:true,materialIncorrectCount:0,notebookEntries:[{value:'synthetic explicit answer',kind:'answer'}],now,learningStageEnd:m.learningStageEnd,...extra});
// Reuse exact in-memory test fixtures only, to avoid counting repeated
// generator calls as new verification or interfering with timed Worker tests.
const examFixtures=new Map();
async function examSet(phase,seed='stage47-actual-record-fixture-'+phase){
 const key=phase+':'+seed;
 if(!examFixtures.has(key))examFixtures.set(key,(async()=>{const [count]=phaseData[phase],r=await E.execute({material:id,mode:'exam',phase,seed,count,previous:[]},M);assert.equal(r.ok,true,JSON.stringify(r));return r.set;})());
 return structuredClone(await examFixtures.get(key));
}

function solution(q){
 const [a,ad]=q.answer.coefficient;assert.deepEqual(q.answer.constant,[0,1]);assert.notEqual(a,0);
 if(ad===1)return a===1?q.variable:a===-1?'-'+q.variable:String(a)+q.variable;
 const expression=JSON.stringify(q.expression),fraction=expression.includes('"kind":"fraction"'),decimal=expression.includes('"kind":"decimal"');
 if(!fraction&&decimal&&100%ad===0)return String(a/ad)+q.variable;
 return (a<0?'-':'')+'('+Math.abs(a)+')/('+ad+')'+q.variable;
}
function verdict(q,input,phase,wrong=0){
 return E.judgeInput({question:q,input,mode:'exam',phase,roundNumber:null,acceptedSteps:[],acceptedStageSteps:[],answerHistory:[],reachedStage:0,currentStage:0,stageIncorrectCount:wrong,materialIncorrectCount:wrong,forceTarget:null},M);
}
async function finish(d,phase,kind='clear',serial='a'){
 const set=await examSet(phase),p=d.exam.phases[phase],material=d.exam.summary,t=T.create(),begun=t.begin({phase,examConfig:m.examConfig,streaks:{phase:{current:p.currentConsecutiveCorrectCount,max:p.consecutiveCorrectRecord},material:{current:material.currentConsecutiveCorrectCount,max:material.consecutiveCorrectRecord}}});assert.equal(begun.ok,true);
 const {token}=begun.state;assert.equal(t.generationSucceeded(token).ok,true);let s=t.firstRendered(token,0).state;const [count,seconds]=phaseData[phase];assert.equal(s.questionCount,count);assert.equal(s.rowTimeSeconds,seconds);
 if(kind==='clear')for(let i=0;i<count;i++){const q=set.questions[i],input=solution(q),judged=verdict(q,input,phase);assert.equal(judged.result,'correct',JSON.stringify({q,input,judged}));s=t.judge({token,rowEpoch:s.rowEpoch,at:i+1,input,verdict:judged}).state;}
 if(kind==='lp')for(let i=0;i<5;i++){const input='999999',judged=verdict(set.questions[0],input,phase,i);assert.equal(judged.result,'incorrect');s=t.judge({token,rowEpoch:s.rowEpoch,at:i+1,input,verdict:judged}).state;}
 if(kind==='tp')for(let i=1;i<=3;i++)s=t.tick({token,rowEpoch:s.rowEpoch,at:i*seconds*1000}).state;
 if(kind==='time')s=t.tick({token,rowEpoch:s.rowEpoch,at:300000,pendingInput:'unsubmitted'}).state;
 assert.equal(s.terminal.formal,true);return {out:T.freezeFormalOutcome({terminal:s.terminal,verifiedSet:set,examId:serial.repeat(32),examDate:now,configVersion:'fixture-config',questionIdentities:set.questions.map(q=>E.getQuestionIdentity(M,q,{mode:'exam',phase}))}),set};
}
test('actual registered adapter metadata meets approved 122201 contract; all 3 exam count/time, 1/4 learning/drill, seed/version',async()=>{
 assert.equal(E.metadataValid(m),true);assert.equal(P.configurationValid(m),true);assert.equal(m.materialId,id);assert.equal(m.questionType,'linear');assert.equal(m.idCount,9);assert.equal(m.generationVersion,1);assert.equal(typeof m.problemSetId,'string');assert.equal(m.problemSetId,'122201-main');
 assert.equal(m.learningStageEnd,1);assert.equal(m.learningClearRate,.8);assert.deepEqual([...m.prerequisiteMaterials].sort(),['112204','122101']);assert.deepEqual(m.prerequisiteStages,{'112204':[1],'122101':[1,2]});
 assert.deepEqual(m.examConfig.phases,phaseNames);assert.deepEqual(m.examConfig.transitions,[{phase:'middle',completedStage:1,cumulativeStars:100},{phase:'late',completedStage:3,cumulativeStars:300}]);
 assert.deepEqual(phaseNames.map(p=>[S.questionCountFor(id,p),S.settingsFor(id,p).rowTimeSeconds]),Object.values(phaseData));assert.equal(m.examConfig.totalTimeSeconds,300);assert.equal(m.examConfig.lpLimit,5);assert.equal(m.examConfig.tpLimit,3);
 const ss=await practiceSets();for(let i=1;i<=5;i++){assert.equal(ss[i-1].seed,`mathlab:${id}:1:${i}:practice`);assert.equal(ss[i-1].problemSetId,m.problemSetId);assert.equal(ss[i-1].questions.length,100);}assert.equal(fresh().schemaVersion,2);
});
for(const member of ['1101','6113','1013','0201'])test('access '+member+' 122101 S1/S2 + 112204 S1 AND each stage boundary, 99/100 and 79/80',async()=>{
 for(const mid of Object.keys(precursors)){
  for(const stage of mid==='112204'?[1]:[1,2]){
   assert.equal((await access(member,{[mid]:[stage,80,99]})).allowed,false);
   assert.equal((await access(member,{[mid]:[stage,79,100]})).allowed,false);
   const boundary=await access(member,{[mid]:[stage,80,100]});
   assert.equal(boundary.allowed,mid==='112204'||stage===2,'only 122101 S1 itself valid, but S2 absent');
   assert.equal(boundary.prerequisites.find(x=>x.materialId===mid).stages.find(x=>x.stage===stage).complete,true);
  }
  assert.equal((await access(member,{},mid)).allowed,false);
  if(mid==='122101')assert.equal((await access(member,{[mid]:[2,80,100,true]})).allowed,false,'past formal completion proof required');
 }
 assert.equal((await access(member)).allowed,true);
});
test('teacher bypasses prerequisites only; invalid registration denied',async()=>{
 assert.equal((await access('9999',{},'112204')).allowed,true);assert.equal((await access('9999',{},'122101')).allowed,true);assert.equal((await access('0000')).allowed,false);assert.equal((await access('1013x')).allowed,false);
});
for(const member of ['1101','6113','1013','0201'])test('phase '+member+' S1 boundary and formal phase advancement',async()=>{
 assert.equal(evaluate(await state(1,80,99),member).allowed,false);assert.equal(evaluate(await state(1,79,100),member).allowed,false);
 assert.equal(evaluate(await state(1,80,100),member).phase,'early');assert.equal(evaluate(await state(1,100,100,false),member).phase,'early');
 assert.equal(evaluate(await state(1,100,100,true),member).phase,'middle');assert.equal(evaluate(await state(2,99,100),member).phase,'middle');assert.equal(evaluate(await state(2,100,100,false),member).phase,'middle');assert.equal(evaluate(await state(2,100,100,true),member).phase,'middle');assert.equal(evaluate(await state(3,99,100),member).phase,'middle');assert.equal(evaluate(await state(3,100,100,false),member).phase,'middle');assert.equal(evaluate(await state(3,100,100,true),member).phase,'late');
 assert.equal(evaluate(await state(3,100,100,true),member,'early').allowed,false);
});
test('teacher phase selection is limited to proper configuration and compatible exam record',()=>{
 assert.equal(evaluate(fresh(),'9999').requiresSelection,true);for(const phase of phaseNames)assert.equal(evaluate(fresh(),'9999',phase).phase,phase);
 assert.equal(evaluate(fresh(),'9999','bogus').allowed,false);assert.equal(evaluate(fresh(),'9999','early',false).allowed,false);
 const damaged=fresh();damaged.exam.schemaVersion=999;assert.equal(evaluate(damaged,'9999','early').allowed,false);
});
test('actual typed practice reset/record/reload and old epoch protection; practice/exam/unknown data isolated',async()=>{
 const d=fresh();d.extension={keep:1};const before=raw(d),set=(await practiceSets())[0];
 const reset=S.prepareResetCommit(before,{materialId:id,activity:'practice',member:'9999',expectedRaw:before,expectedPracticeEpoch:pe,expectedExamEpoch:ee,metadata:m,verifiedSet:set,epoch:'3'.repeat(32)});
 const next=JSON.parse(reset.raw),rr=next.round.currentRound;assert.equal(rr.questionOrder.length,100);
 const fractions=set.questions.filter(q=>JSON.stringify(q.expression).includes('"kind":"fraction"'));assert.equal(fractions.length,50);assert.deepEqual(rr.questionOrder.map(k=>rr.questions[k]),set.questions);assert.ok(set.questions.some(q=>JSON.stringify(q.expression).includes('"kind":"decimal"')));for(const q of fractions)assert.deepEqual(rr.questions[rr.questionOrder[q.number-1]].expression,q.expression);assert.deepEqual(rr.questions[rr.questionOrder[0]],set.questions[0]);assert.deepEqual(next.exam,d.exam);assert.deepEqual(next.extension,d.extension);assert.equal(next.schemaVersion,2);assert.equal(S.inspect(reset.raw,opts).practice.writable,true);
 const committed=R.preparePracticeCommit(reset.raw,pArgs(next)),reloaded=JSON.parse(committed.raw);assert.equal(reloaded.practice.totalCorrect,1);assert.deepEqual(reloaded.round.currentRound.questions,rr.questions);assert.deepEqual(reloaded.exam,d.exam);assert.equal(S.inspect(committed.raw,opts).practice.writable,true);
 assert.throws(()=>R.preparePracticeCommit(committed.raw,{...pArgs(reloaded),resetEpoch:pe}));assert.throws(()=>S.prepareResetCommit(before,{materialId:id,activity:'practice',member:'6113',expectedRaw:before,expectedPracticeEpoch:pe,expectedExamEpoch:ee,metadata:m,verifiedSet:set}));
 const er=S.prepareResetCommit(committed.raw,{materialId:id,activity:'exam',member:'9999',expectedRaw:committed.raw,expectedPracticeEpoch:next.practice.resetEpoch,expectedExamEpoch:ee,epoch:'4'.repeat(32)});
 assert.deepEqual(JSON.parse(er.raw).round,reloaded.round);assert.deepEqual(JSON.parse(er.raw).practice,reloaded.practice);assert.equal(JSON.parse(er.raw).exam.resetEpoch,'4'.repeat(32));
});
for(const phase of phaseNames)test('actual typed exam '+phase+' exact persisted questions/config and reload',async()=>{
 const d=fresh(),{out,set}=await finish(d,phase);const candidate=R.prepareExamResult(raw(d),{materialId:id,resetEpoch:ee,result:out}),loaded=JSON.parse(candidate.raw),h=loaded.exam.history;
 assert.equal(h.questions.length,phaseData[phase][0]);assert.ok(set.questions.some(q=>JSON.stringify(q.expression).includes('"kind":"fraction"')));assert.ok(set.questions.some(q=>JSON.stringify(q.expression).includes('"kind":"decimal"')));assert.deepEqual(h.questions.map(x=>x.question),set.questions);assert.deepEqual(h.examSettings,S.settingsFor(id,phase));assert.equal(h.problemSetId,m.problemSetId);assert.equal(S.inspect(candidate.raw,opts).exam.historyValid,true);assert.deepEqual(loaded.practice,d.practice);assert.equal(loaded.exam.phases[phase].totalCorrect,set.questions.length);assert.deepEqual(T.reviewQuestions(h).map(x=>x.question),set.questions);
 assert.equal(R.prepareExamResult(candidate.raw,{materialId:id,resetEpoch:ee,result:out}).alreadySaved,true);assert.throws(()=>R.prepareExamResult(candidate.raw,{materialId:id,resetEpoch:pe,result:out}));
});
for(const [kind,reason,lp,tp] of [['lp','mistakeLimit',5,0],['tp','rowTimeoutLimit',0,3],['time','timeUp',0,0]])test('exam termination '+kind+' records actual event and no false clear/badge',async()=>{
 const d=fresh(),{out}=await finish(d,'middle',kind);assert.equal(out.result,reason);assert.equal(out.incorrectCount,lp);assert.equal(out.rowTimeoutCount,tp);assert.equal(out.clear,false);
 const c=R.prepareExamResult(raw(d),{materialId:id,resetEpoch:ee,result:out});assert.equal(JSON.parse(c.raw).exam.phases.middle.examCount,1);assert.equal(JSON.parse(c.raw).exam.phases.middle.clearCount,0);assert.deepEqual(c.awards,[]);
});
test('generation failure and interruption are not formal termination; notice/abort candidates preserve unaffected domains',async()=>{
 const d=fresh(),before=raw(d),t=T.create();let b=t.begin({phase:'middle',examConfig:m.examConfig});assert.equal(t.generationFailed(b.state.token).state.state,'stopped');assert.equal(raw(d),before);
 const t2=T.create();b=t2.begin({phase:'middle',examConfig:m.examConfig});const token=b.state.token;t2.generationSucceeded(token);t2.firstRendered(token,0);t2.openInterrupt({token,at:1});const stop=t2.confirmInterrupt({token,at:2});assert.equal(stop.state.terminal.formal,false);
 const notice=P.createNoticeSession(),args={materialId:id,phase:'middle',raw:before};assert.equal(notice.needed(args),true);assert.equal(notice.confirm(args),true);assert.equal(notice.needed(args),false);assert.equal(raw(d),before);
 const saved=P.prepareNoticeCommit(before,{materialId:id,phase:'middle',resetEpoch:ee,practiceEpoch:pe});assert.deepEqual(JSON.parse(saved.raw).exam,d.exam);assert.deepEqual(JSON.parse(saved.raw).round,d.round);assert.equal(JSON.parse(saved.raw).examPhaseNotice.middle,true);assert.throws(()=>P.prepareNoticeCommit(before,{materialId:id,phase:'middle',resetEpoch:pe,practiceEpoch:pe}));
 const clear=await finish(d,'early'),current=JSON.parse(R.prepareExamResult(before,{materialId:id,resetEpoch:ee,result:clear.out}).raw);
 const aborted=JSON.parse(P.prepareAbortCommit(raw(current),{materialId:id,phase:'early',resetEpoch:ee}).raw);assert.equal(aborted.exam.summary.currentConsecutiveCorrectCount,0);assert.equal(aborted.exam.phases.early.currentConsecutiveCorrectCount,0);assert.equal(aborted.exam.summary.consecutiveCorrectRecord,8);assert.deepEqual(aborted.exam.history,current.exam.history);assert.deepEqual(aborted.examBadges,current.examBadges);
});
for(const [key,stage,stars] of [['learning',1,100],['proficiency',3,100],['mastery',5,100]])test('practice badge '+key+' exact one-star threshold',async()=>{
 const d=await state(stage,stars-1); const args=pArgs(d); assert.equal(B.inspect(d,1).badges[key],null);
 const out=R.preparePracticeCommit(raw(d),args),next=JSON.parse(out.raw);assert.ok(next.badges[key]);assert.equal(next.badges[key].starCount,(stage-1)*100+stars);assert.equal(out.award.notification,key);assert.equal(d.badges[key],null);assert.equal(B.inspect(next,1).badges[key].earnedAt,now);
});
for(const threshold of [10,50,100])test('exam 3 series × threshold '+threshold+' exact award and no duplicates',async()=>{
 const d=fresh();const n=threshold-1;Object.assign(d.exam.phases.middle,{examCount:n,clearCount:n,noMistakeClearCount:n,totalCorrect:n*6,bestTime:100,lastExamAt:now,currentConsecutiveCorrectCount:n*6,consecutiveCorrectRecord:n*6});Object.assign(d.exam.summary,{currentConsecutiveCorrectCount:n*6,consecutiveCorrectRecord:n*6});
 const index=[10,50,100].indexOf(threshold);for(const key of EB.series)for(let i=0;i<index;i++)d.examBadges[key][i]='2026-12-29';
 const {out}=await finish(d,'middle'),saved=R.prepareExamResult(raw(d),{materialId:id,resetEpoch:ee,result:out}),data=JSON.parse(saved.raw);
 assert.deepEqual(saved.awards.map(a=>[a.series,a.threshold]),EB.series.map(k=>[k,threshold]));for(const key of EB.series)assert.equal(data.examBadges[key][index],'2026-12-30');
 const again=R.prepareExamResult(saved.raw,{materialId:id,resetEpoch:ee,result:out});assert.equal(again.alreadySaved,true);assert.deepEqual(again.awards,[]);
});
test('old, incompatible and damaged record protection; actual old8 + 122101/122102/122103 fixture envelopes unchanged',async()=>{
 for(const mid of ['112101','112102','112103','112104','112201','112202','112203','112204']){
   const old=S.newRecord({materialId:mid,practiceEpoch:pe,examEpoch:ee}),before=raw(old),check=S.inspect(before,{materialId:mid});assert.equal(check.raw,before);assert.deepEqual(check.data,old);assert.equal('questionType' in S.MATERIALS[mid],false);
 }
 for(const mid of ['122101','122102','122103']){const first=S.newRecord({materialId:mid,practiceEpoch:pe,examEpoch:ee}),firstRaw=raw(first);assert.deepEqual(S.inspect(firstRaw,{materialId:mid}).data,first);}
 for(const old of [{round:{}},{schemaVersion:99},{schemaVersion:2,exam:{schemaVersion:3}},'invalid JSON']){
  const value=typeof old==='string'?old:raw(old),check=S.inspect(value,opts);assert.equal(check.raw,value);assert.equal(check.exam.writable,false);assert.throws(()=>R.prepareExamResult(value,{materialId:id,resetEpoch:ee,result:{}}));
 }
 const d=await state(1,0);d.round.currentRound.questions[d.round.currentRound.questionOrder[0]].answer.coefficient=[1234567,1];const before=raw(d),check=S.inspect(before,opts);assert.equal(check.practice.writable,false);assert.equal(check.raw,before);assert.throws(()=>R.preparePracticeCommit(before,pArgs(d)));
});

// Same established IndexedDB/storage mock protocol, run with actual typed result.
function model(){
 const data=new Map(), writes=[], queue=[];
 let active=false, created=false;
 const opts={failKey:null,mode:null,delay:0,blocked:false,failOpen:false};
 const storage={
  getItem(k){return data.has(k)?data.get(k):null;},
  setItem(k,v){if(opts.failKey===k)throw Error('Quota');data.set(k,v);writes.push([k,v]);},
  removeItem(k){data.delete(k);writes.push([k,null]);}
 };
 function start(){
  if(active||!queue.length)return;
  active=true;
  const job=queue.shift();
  const release=()=>{if(job.end)return;job.end=true;active=false;start();};
  job.release=release;
  setTimeout(()=>{
   if(job.aborted){release();return;}
   if(opts.mode==='abort-before'){job.tx.onabort?.();release();return;}
   job.req.result=undefined;job.req.onsuccess?.();
   if(job.aborted){release();return;}
   if(opts.mode==='abort-after'){job.tx.onabort?.();release();return;}
   if(opts.mode==='late-complete'){setTimeout(()=>{if(!job.aborted)job.tx.oncomplete?.();release();},opts.delay);return;}
   job.tx.oncomplete?.();release();
  },opts.mode==='delay-callback'?opts.delay:0);
 }
 function connection(){
  return {
   objectStoreNames:{contains:n=>n===STORE_NAME&&created},
   createObjectStore(n){assert.equal(n,STORE_NAME);created=true;},
   close(){},
   transaction(name,mode){
    assert.equal(name,STORE_NAME);assert.equal(mode,'readwrite');if(opts.mode==='fail-transaction')throw Error('IDB disabled');
    const job={aborted:false,end:false};
    const tx={objectStore(n){assert.equal(n,STORE_NAME);return {get(k){assert.equal(k,'coordination');job.req={};queue.push(job);start();return job.req;}};},abort(){job.aborted=true;setTimeout(()=>tx.onabort?.(),0);}};
    job.tx=tx;return tx;
   }
  };
 }
 const indexedDB={open(name,version){
  assert.equal(name,DB_NAME);assert.equal(version,1);
  const req={};
  setTimeout(()=>{
   if(opts.blocked){req.onblocked?.();return;}
   if(opts.failOpen){req.onerror?.();return;}
   req.result=connection();
   if(!created)req.onupgradeneeded?.({target:{transaction:{abort(){}}}});
   req.onsuccess?.();
  },0);
  return req;
 }};
 const channels=[];
 class BC {
  constructor(){channels.push(this);}
  postMessage(d){assert.deepEqual(Object.keys(d).sort(),['tabId','type']);for(const c of channels)if(c!==this&&!c.closed)setTimeout(()=>{if(!c.closed)c.onmessage?.({data:d});},0);}
  close(){this.closed=true;}
 }
 const createGate=(more={})=>create({storage,indexedDB,BroadcastChannel:null,events:null,document:null,timeoutMs:40,presenceMs:5,...more});
 return {data,writes,opts,storage,indexedDB,createGate,BC};
}
test('typed formal result real gate: 20 shared-snapshot races, no duplicate result or unrelated write',async()=>{
 const d=fresh(),before=raw(d),x=(await finish(d,'early','clear','a')).out,y=(await finish(d,'middle','clear','b')).out,key=S.keyFor(id,true),protectedKeys=Object.fromEntries(['112101','112102','112103','112104','112201','112202','112203','112204','122101','122102','122103'].map(mid=>[S.keyFor(mid,true),raw(S.newRecord({materialId:mid,practiceEpoch:pe,examEpoch:ee}))]));
 for(const mid of Object.keys(precursors))protectedKeys[S.keyFor(mid,true)]=raw(await prerequisiteData(mid,mid==='112204'?1:2,80,100));
 const firstRound=await E.generateRound({roundNumber:1},oldLinear);assert.equal(firstRound.ok,true);
 const firstRecord=S.newRecord({materialId:'122102',practiceEpoch:pe,examEpoch:ee});
 firstRecord.round.currentRound=round(firstRound.set,80,100);
 protectedKeys[S.keyFor('122102',true)]=raw(firstRecord);

 for(let i=0;i<20;i++){
  const mock=model(),g1=mock.createGate({timeoutMs:1000}),g2=mock.createGate({timeoutMs:1000});
  try{
   mock.data.set(key,before);for(const [k,v] of Object.entries(protectedKeys))mock.data.set(k,v);mock.data.set('mathlab_number','0201');mock.data.set('mathlab_setting','synthetic settings');await Promise.all([g1.ready(),g2.ready()]);
   const req=result=>({key,expectedRaw:before,receipt:current=>S.isSavedExam(current,{materialId:id,examId:result.examId,resetEpoch:ee}),build:current=>R.prepareExamResult(current,{materialId:id,resetEpoch:ee,result})});
   const results=await Promise.all([g1.commit(req(x)),g2.commit(req(y))]);assert.equal(results.filter(z=>z.ok).length,1);assert.equal(results.filter(z=>z.code==='CONFLICT').length,1);assert.equal(mock.writes.length,1);for(const [k,v] of Object.entries(protectedKeys))assert.equal(mock.data.get(k),v);assert.equal(mock.data.get('mathlab_number'),'0201');assert.equal(mock.data.get('mathlab_setting'),'synthetic settings');assert.equal(R.inspectExam(mock.data.get(key),{materialId:id}).totals.examCount,1);
  }finally{g1.close();g2.close();}
 }
});
test('typed gate write failure is non-destructive and no award is confirmed',async()=>{
 const d=fresh(),before=raw(d),x=(await finish(d,'early')).out,key=S.keyFor(id,true),mock=model(),g=mock.createGate({timeoutMs:1000});
 try{mock.data.set(key,before);await g.ready();mock.opts.failKey=key;const result=await g.commit({key,expectedRaw:before,build:current=>R.prepareExamResult(current,{materialId:id,resetEpoch:ee,result:x})});
 assert.equal(result.code,'WRITE_FAILED');assert.equal(mock.data.get(key),before);assert.equal(mock.writes.length,0);assert.equal(JSON.parse(mock.data.get(key)).exam.phases.early.examCount,0);}finally{g.close();}
});
test('legacy 112103 actual adapter result real gate: 20 shared-snapshot races preserve prior numeric contract',async()=>{
 const mid=pm.materialId,d=S.newRecord({materialId:mid,practiceEpoch:pe,examEpoch:ee}),before=raw(d),key=S.keyFor(mid,true),other=S.keyFor(id,true);
 async function legacyResult(phase,serial){
  const count=pm.examConfig.questionCount,req={material:mid,mode:'exam',phase,seed:'stage47-old-'+phase,count,previous:[]},g=await E.execute(req,prior);assert.equal(g.ok,true,JSON.stringify(g));
  const t=T.create(),b=t.begin({phase,examConfig:pm.examConfig});assert.equal(b.ok,true);const token=b.state.token;t.generationSucceeded(token);let state=t.firstRendered(token,0).state;
  for(let i=0;i<count;i++)state=t.judge({token,rowEpoch:state.rowEpoch,at:i+1,input:'legacy final correct fixture',verdict:'correct'}).state;
  return T.freezeFormalOutcome({terminal:state.terminal,verifiedSet:g.set,examId:serial.repeat(32),examDate:now,configVersion:'legacy-fixture',questionIdentities:g.set.questions.map(q=>E.getQuestionIdentity(prior,q,{mode:'exam',phase}))});
 }
 const x=await legacyResult('early','c'),y=await legacyResult('late','d');
 for(let i=0;i<20;i++){
  const mock=model(),g1=mock.createGate({timeoutMs:1000}),g2=mock.createGate({timeoutMs:1000});
  try{mock.data.set(key,before);mock.data.set(other,'typed-sentinel');mock.data.set('mathlab_number','0201');await Promise.all([g1.ready(),g2.ready()]);
   const req=result=>({key,expectedRaw:before,receipt:current=>S.isSavedExam(current,{materialId:mid,examId:result.examId,resetEpoch:ee}),build:current=>R.prepareExamResult(current,{materialId:mid,resetEpoch:ee,result})});
   const results=await Promise.all([g1.commit(req(x)),g2.commit(req(y))]);assert.equal(results.filter(z=>z.ok).length,1);assert.equal(results.filter(z=>z.code==='CONFLICT').length,1);assert.equal(mock.writes.length,1);assert.equal(mock.data.get(other),'typed-sentinel');assert.equal(mock.data.get('mathlab_number'),'0201');assert.equal(R.inspectExam(mock.data.get(key),{materialId:mid}).totals.examCount,1);
   const history=JSON.parse(mock.data.get(key)).exam.history;assert.equal(Object.hasOwn(history,'examSettings'),false);assert.equal(Object.hasOwn(history.questions[0].question,'type'),false);
  }finally{g1.close();g2.close();}
 }
});
test('actual typed multiplication/division stage2 advancement requires 100 latest stars; old stage result kept, new raw AST unchanged',async()=>{
 const ss=await practiceSets(),d=await state(1,99,99),r=d.round.currentRound;
 const badArgs={...opts,resetEpoch:pe,currentStage:1,verifiedRound:round(ss[1]),now};
 assert.throws(()=>R.prepareStageAdvance(raw(d),badArgs));
 const check=S.inspect(raw(d),opts);assert.equal(check.practice.writable,true,JSON.stringify(check.issues));
 const args=pArgs(d),q=r.questions[args.questionId],input=solution(q),ctx={question:q,input,mode:'practice',phase:null,roundNumber:1,acceptedSteps:[],acceptedStageSteps:[],answerHistory:[],reachedStage:0,currentStage:0,stageIncorrectCount:0,materialIncorrectCount:0,forceTarget:null};
 assert.equal(E.judgeInput(ctx,M).result,'correct');
 const last=R.preparePracticeCommit(raw(d),{...args,notebookEntries:[{value:input,kind:'answer'}]}),complete=JSON.parse(last.raw);
 assert.equal(complete.round.currentRound.noMissClearCount,100);assert.equal(last.newlyCompleted,true);assert.equal(last.completedStage,1);
 const next=R.prepareStageAdvance(last.raw,badArgs),loaded=JSON.parse(next.raw);
 assert.equal(loaded.round.currentRound.roundNumber,2);assert.equal(loaded.round.roundRecords[0].completedAt,now);assert.equal(loaded.round.roundRecords[0].noMissClearCount,100);
 assert.deepEqual(Object.values(loaded.round.currentRound.questions),ss[1].questions);assert.deepEqual(loaded.exam,d.exam);assert.equal(S.inspect(next.raw,opts).practice.writable,true);const secondQ=loaded.round.currentRound.questions[loaded.round.currentRound.questionOrder[0]];assert.equal(E.judgeInput({...ctx,question:secondQ,input:solution(secondQ),roundNumber:2},M).result,'correct');
 const thirdQ=ss[2].questions[0];assert.equal(E.judgeInput({...ctx,question:thirdQ,input:solution(thirdQ),roundNumber:3},M).result,'correct');
 assert.equal(loaded.practice.totalIncorrect,0);
 assert.equal(S.inspect(next.raw,{materialId:id,generationVersion:2,problemSetId:m.problemSetId}).practice.writable,false);
 const damaged=structuredClone(loaded),damagedQ=damaged.round.currentRound.questions[damaged.round.currentRound.questionOrder[0]];damagedQ.type='numeric';assert.equal(S.inspect(raw(damaged),opts).practice.writable,false);
});
test('actual intermediate accepted in examination resets row timer only; wrong answer, empty, old timer ignored; no hint/model',async()=>{
 const set=await examSet('middle'),question=set.questions[0],common={question,input:'',acceptedSteps:[],acceptedStageSteps:[],answerHistory:[],reachedStage:0,currentStage:0,stageIncorrectCount:0,materialIncorrectCount:0,forceTarget:null};
 const practice={...common,mode:'practice',phase:null,roundNumber:2},exam={...common,mode:'exam',phase:'middle',roundNumber:null};
 const stage=E.getForcedStage(M,practice);assert.equal(typeof stage,'number');const input=E.getForcedModel(M,{...practice,forceTarget:stage});
 const accepted=E.judgeInput({...exam,input},M);assert.equal(accepted.result,'intermediate',JSON.stringify({input,accepted,question}));
 for(const method of ['getNormalHint','getForcedHint','getOperationHint'])assert.equal(E[method](M,exam),null);
 assert.throws(()=>E.getForcedModel(M,exam));assert.equal(E.getForcedStage(M,exam),'final');
 const rt=T.create(),begun=rt.begin({phase:'middle',examConfig:m.examConfig}),token=begun.state.token;rt.generationSucceeded(token);const active=rt.firstRendered(token,0).state,rowEpoch=active.rowEpoch;
 const incorrect=E.judgeInput({...exam,input:'999999'},M),wrong=rt.judge({token,rowEpoch,at:5,input:'999999',verdict:incorrect});
 assert.equal(wrong.state.rowEpoch,rowEpoch);assert.equal(wrong.state.lp,4);assert.equal(wrong.state.tp,3);
 const empty=rt.judge({token,rowEpoch,at:6,input:'',verdict:E.judgeInput(exam,M)});assert.equal(empty.state.rowEpoch,rowEpoch);assert.equal(empty.state.lp,4);
 const good=rt.judge({token,rowEpoch,at:100,input,verdict:accepted});assert.equal(good.event,'intermediate');assert.equal(good.state.rowEpoch,rowEpoch+1);assert.equal(good.state.rowDeadline,45100);assert.equal(good.state.deadline,300000);assert.equal(good.state.lp,4);assert.equal(good.state.tp,3);assert.equal(good.state.correctCount,0);
 const stale=rt.tick({token,rowEpoch,at:45000});assert.equal(stale.ok,false);
 const timed=rt.tick({token,rowEpoch:good.state.rowEpoch,at:45100,pendingInput:'partial'});assert.equal(timed.state.tp,2);assert.equal(timed.state.lp,4);assert.equal(timed.state.index,0);assert.equal(timed.state.rowEpoch,rowEpoch+2);assert.equal(timed.keepSteps,true);
});
