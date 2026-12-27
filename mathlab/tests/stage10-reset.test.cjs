const test=require('node:test'),assert=require('node:assert/strict'),S=require('../mathlab_storage_schema.js'),E=require('../mathlab_engine.js');
const ids=Object.keys(S.MATERIALS),pe='1'.repeat(32),ee='2'.repeat(32),renew='3'.repeat(32),other='4'.repeat(32);
function record(id){return S.newRecord({materialId:id,practiceEpoch:pe,examEpoch:ee});}
function meta(id){const q=S.MATERIALS[id],phases=[...q.phases];return {materialId:id,materialName:'fixture',generationVersion:7,problemSetId:'verified-s1',learningStageEnd:1,learningClearRate:.8,prerequisiteMaterials:[],allowedInputKeys:['1'],supportsExam:true,supportsStageNavigation:true,examConfig:{questionCount:q.questionCount,rowTimeSeconds:30,totalTimeSeconds:300,lpLimit:5,tpLimit:3,rowTimeoutMode:'cumulative',phases,transitions:phases.slice(1).map((phase,i)=>({phase,completedStage:i+1,cumulativeStars:(i+1)*100}))}};}
async function setFor(m){
 const calls={gen:0,val:0};
 const adapter={metadata:m,generate:r=>{calls.gen++;return {material:r.material,mode:r.mode,phase:r.phase,seed:r.seed,generationVersion:m.generationVersion,problemSetId:m.problemSetId,plan:{},questions:Array.from({length:100},(_,i)=>({number:i+1,id:'0',terms:[[i+1,1],[2,1]],ops:['+'],attrs:{fixture:true},answer:[i+3,1]}))}},validate:(_r,s)=>{calls.val++;return {ok:s.questions.every((q,i)=>q.answer[0]===i+3),errors:[]}}};
 const result=await E.generateRound({roundNumber:1},adapter);assert.equal(result.ok,true);assert.deepEqual(calls,{gen:1,val:1});return result.set;
}
function opts(raw,id,activity,more={}){const d=JSON.parse(raw);return {materialId:id,activity,member:'9999',expectedRaw:raw,expectedPracticeEpoch:d.practice?.resetEpoch??null,expectedExamEpoch:d.exam?.resetEpoch??null,epoch:renew,...more};}
for(const id of ids)test(id+' strict exam & practice scopes: all fields, opposite raw/epoch/unknown preserved',async()=>{
 const d=record(id),m=meta(id),set=await setFor(m);
 d.practice.extension={a:1};d.round.extension={p:1};d.badges.learning={earnedAt:'2026-12-28T00:00:00Z',starCount:100,other:'keep'};
 d.exam.extension={b:2};d.examBadges.extra={q:2};d.examPhaseNotice.future={keep:true};d.examPhaseNotice.late=true;if(id==='112202')d.examPhaseNotice.middle=true;
 d.other={unrelated:true};const raw=JSON.stringify(d);
 const a=S.prepareResetCommit(raw,opts(raw,id,'exam',{metadata:{materialId:id}})),x=JSON.parse(a.raw);
 assert.equal(a.resetEpoch,renew);for(const k of ['practice','round','badges','other'])assert.deepEqual(x[k],d[k]);assert.deepEqual(x.examBadges,{attempt:[null,null,null],clear:[null,null,null],perfect:[null,null,null]});
 assert.equal(x.exam.resetEpoch,renew);assert.equal(x.exam.history,null);assert.deepEqual(x.exam.phases,record(id).exam.phases);
 assert.equal(x.examPhaseNotice.late,false);if(id==='112202')assert.equal(x.examPhaseNotice.middle,false);assert.deepEqual(x.examPhaseNotice.future,{keep:true});
 const b=S.prepareResetCommit(raw,opts(raw,id,'practice',{metadata:m,verifiedSet:set})),y=JSON.parse(b.raw);
 assert.equal(b.resetEpoch,renew);for(const k of ['exam','examBadges','other'])assert.deepEqual(y[k],d[k]);
 assert.equal(y.practice.resetEpoch,renew);assert.deepEqual(y.practice.problems,{});assert.deepEqual(y.badges,{learning:null,proficiency:null,mastery:null});
 assert.deepEqual(y.round.roundRecords,[]);assert.equal(y.round.pendingRoundNumber,null);assert.equal(y.round.currentRound.seed,E.practiceSeed(m,1));assert.equal(y.round.currentRound.generationVersion,m.generationVersion);assert.equal(y.round.currentRound.problemSetId,m.problemSetId);
 assert.equal(y.round.currentRound.questionOrder.length,100);assert.deepEqual(y.round.currentRound.questionOrder.slice(0,2),['q001','q002']);assert.equal(y.round.currentRound.questionOrder.at(-1),'q100');assert.deepEqual(y.round.currentRound.progress,{});assert.equal(y.round.currentRound.currentQuestionIndex,0);assert.equal(y.round.currentRound.noMissClearCount,0);assert.equal(y.round.currentRound.clearCount,0);assert.equal('completedAt' in y.round.currentRound,false);
 assert.equal(y.examPhaseNotice.late,false);assert.deepEqual(y.examPhaseNotice.future,{keep:true});assert.deepEqual(JSON.parse(raw),d);
});
test('legacy mixed object and empty object are manual target-only; null key new candidate only',async()=>{
 const id='112202',m=meta(id),set=await setFor(m),legacy={practice:{old:true},round:{old:true},badges:{old:true},exam:{summary:{examCount:99}},examBadges:{attempt:{sigma1:{earnedDate:'2026-12-26'}}},other:{flag:true}};
 const raw=JSON.stringify(legacy),a=JSON.parse(S.prepareResetCommit(raw,opts(raw,id,'exam')).raw);
 for(const k of ['practice','round','badges','other'])assert.deepEqual(a[k],legacy[k]);assert.equal(S.inspect(JSON.stringify(a),{materialId:id}).practice.writable,false);assert.equal(a.exam.schemaVersion,2);
 const b=JSON.parse(S.prepareResetCommit(raw,opts(raw,id,'practice',{metadata:m,verifiedSet:set})).raw);
 assert.deepEqual(b.exam,legacy.exam);assert.deepEqual(b.examBadges,legacy.examBadges);assert.equal(S.inspect(JSON.stringify(b),{materialId:id,generationVersion:m.generationVersion,problemSetId:m.problemSetId}).exam.writable,false);
 const e=JSON.parse(S.prepareResetCommit('{}',opts('{}',id,'exam')).raw);assert.equal(e.exam.resetEpoch,renew);assert.equal('practice' in e,false);
 assert.throws(()=>S.prepareResetCommit(null,{materialId:id,activity:'exam',member:'9999',expectedRaw:null,expectedPracticeEpoch:null,expectedExamEpoch:null}));
 const fresh=S.prepareNewRecordCommit(null,{materialId:id,practiceEpoch:pe,examEpoch:ee});assert.equal(fresh.practiceEpoch,pe);assert.equal(fresh.examEpoch,ee);assert.deepEqual(JSON.parse(fresh.raw),record(id));
 for(const bad of ['null','{}',JSON.stringify(legacy),'','[]'])assert.throws(()=>S.prepareNewRecordCommit(bad,{materialId:id}));
});
test('reject wrong teacher/snapshot/scope/material/epoch, unsafe regions and unknown schema before reset',async()=>{
 const id='112104',d=record(id),raw=JSON.stringify(d),base=opts(raw,id,'exam');
 for(const patch of [{member:'6113'},{member:'1234'},{member:null},{activity:'both'},{materialId:'000000'},{expectedRaw:'{}'},{expectedPracticeEpoch:other},{expectedExamEpoch:other},{epoch:pe},{epoch:ee},{metadata:{materialId:'112101'}}])assert.throws(()=>S.prepareResetCommit(raw,{...base,...patch}));
 for(const bad of ['null','[]','{bad','{"schemaVersion":99}',JSON.stringify({...d,exam:{...d.exam,schemaVersion:99}}),...['practice','round','badges','exam','examBadges','examPhaseNotice'].map(k=>JSON.stringify({...d,[k]:null})),JSON.stringify({...d,round:[]})]){
  for(const activity of ['exam','practice'])assert.throws(()=>S.prepareResetCommit(bad,{...base,activity,expectedRaw:bad}));
 }
 assert.throws(()=>S.prepareResetCommit(raw,{...base,randomBytes:()=>new Uint8Array(16),epoch:pe}));
});
test('canonical S1 fixed seed/version/math/number/material/shape required; no fabricated completion metadata',async()=>{
 const id='112104',d=record(id),m=meta(id),set=await setFor(m),raw=JSON.stringify(d),base=opts(raw,id,'practice',{metadata:m,verifiedSet:set});
 for(const mutate of [x=>x.phase=2,x=>x.mode='exam',x=>x.material='112101',x=>x.seed='different',x=>x.generationVersion++,x=>x.problemSetId='other',x=>x.questions.pop(),x=>x.questions[0].number=2,x=>x.questions[0].id='999999',x=>x.questions[0].answer=[99,1],x=>x.questions[0].terms=[[1,0],[2,1]],x=>x.progress={fake:true},x=>x.plan=null]){
  const bad=structuredClone(set);mutate(bad);assert.throws(()=>S.prepareResetCommit(raw,{...base,verifiedSet:bad}));
 }
 assert.throws(()=>S.prepareResetCommit(raw,{...base,verifiedSet:null}));assert.throws(()=>S.prepareResetCommit(raw,{...base,metadata:{...m,generationVersion:8}}));
 const next=JSON.parse(S.prepareResetCommit(raw,base).raw),round=next.round.currentRound;
 for(const mutation of [v=>v.currentQuestionIndex=1,v=>v.completedAt='2026-12-28T00:00:00Z',v=>v.progress.q001={isCleared:true,hasFirstAttemptMistake:false}]){
  const bad=structuredClone(round);mutation(bad);assert.throws(()=>S.resetActivity(raw,'practice',{materialId:id,verifiedRound:bad,generationVersion:m.generationVersion,problemSetId:m.problemSetId,epoch:renew}));
 }
});
test('128bit fresh epochs; old epoch cannot be reused, other epoch unchanged',()=>{
 const id='112101',d=record(id),raw=JSON.stringify(d),base=opts(raw,id,'exam',{epoch:undefined});
 const a=S.prepareResetCommit(raw,base),b=S.prepareResetCommit(raw,base);assert.match(a.resetEpoch,/^[0-9a-f]{32}$/);assert.notEqual(a.resetEpoch,b.resetEpoch);assert.equal(JSON.parse(a.raw).practice.resetEpoch,pe);
 assert.throws(()=>S.prepareResetCommit(raw,{...base,randomBytes:()=>Uint8Array.from({length:16},()=>0x11)}));
 assert.throws(()=>S.prepareNewRecordCommit(null,{materialId:id,randomBytes:()=>new Uint8Array(16)}));
});
test('absent envelope cannot silently activate an unconfirmed opposite new-looking activity',async()=>{
 const id='112104',m=meta(id),set=await setFor(m),d=record(id);delete d.schemaVersion;let raw=JSON.stringify(d);
 assert.throws(()=>S.prepareResetCommit(raw,opts(raw,id,'exam')));
 assert.throws(()=>S.prepareResetCommit(raw,opts(raw,id,'practice',{metadata:m,verifiedSet:set})));
 // If the opposite activity is recognisably legacy, the explicitly selected
 // target may be reset without activating it.
 delete d.practice.resetEpoch;raw=JSON.stringify(d);
 const a=JSON.parse(S.prepareResetCommit(raw,opts(raw,id,'exam')).raw);assert.equal(a.schemaVersion,2);assert.equal(S.inspect(JSON.stringify(a),{materialId:id}).practice.writable,false);
 const e=record(id);delete e.schemaVersion;delete e.exam.schemaVersion;raw=JSON.stringify(e);
 const b=JSON.parse(S.prepareResetCommit(raw,opts(raw,id,'practice',{metadata:m,verifiedSet:set})).raw);assert.equal(S.inspect(JSON.stringify(b),{materialId:id,generationVersion:m.generationVersion,problemSetId:m.problemSetId}).exam.writable,false);
});
