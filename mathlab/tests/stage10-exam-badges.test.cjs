const test=require('node:test'),assert=require('node:assert/strict'),B=require('../mathlab_exam_badges.js'),R=require('../mathlab_records.js'),S=require('../mathlab_storage_schema.js');
const pe='1'.repeat(32),ee='2'.repeat(32),priorDate='2026-12-26T01:00:00Z',now='2026-12-27T15:00:00Z',jst='2026-12-28';
const ids=Object.keys(S.MATERIALS);
function rec(id){return S.newRecord({materialId:id,practiceEpoch:pe,examEpoch:ee});}
const raw=JSON.stringify;
function loadCounts(d,id,n){const phases=S.phasesFor(id),q=S.MATERIALS[id].questionCount;
 for(const [i,p] of phases.entries()){
  const x=Math.floor(n/phases.length)+(i<n%phases.length?1:0);if(x)Object.assign(d.exam.phases[p],{examCount:x,clearCount:x,noMistakeClearCount:x,totalCorrect:x*q,bestTime:1000,lastExamAt:priorDate});
 }}
function outcome(d,id,phase='early',reason='clear',examId='a'.repeat(32),date=now){
 const n=S.MATERIALS[id].questionCount,clear=reason==='clear',count=clear?n:0,elapsedMs=clear?999:300000;
 return {examId,phase,examDate:date,elapsedMs,result:reason,correctCount:count,incorrectCount:0,rowTimeoutCount:0,noMistakeQuestionCount:count,
  configVersion:'fixture',generationVersion:1,seed:'f'.repeat(32),questionIdentities:Array.from({length:n},(_,i)=>'identity'+i),
  questions:Array.from({length:n},(_,i)=>({question:{number:i+1,id:'0',terms:[[i+1,1],[2,1]],ops:['+'],attrs:{},answer:[i+3,1]},answers:clear?[{kind:'judge',value:String(i+3),result:'correct',stage:1}]:[],started:clear,finalCorrect:clear})),
  consecutiveCorrectCount:count,streaks:{phase:{current:count,max:count},material:{current:count,max:count}},clear,perfect:clear};
}
function commit(id,d,o,opts={}){return R.prepareExamResult(raw(d),{materialId:id,resetEpoch:ee,result:o,...opts});}
for(const id of ids)for(const [i,threshold] of B.thresholds.entries())test(id+' all 3 series threshold '+threshold+' across phases, same receipt',()=>{
 const d=rec(id),ph=S.phasesFor(id);loadCounts(d,id,threshold-1);
 for(const k of B.series)for(let j=0;j<i;j++)d.examBadges[k][j]='2026-12-26';
 const before=raw(d),o=outcome(d,id,ph.at(-1)),out=commit(id,d,o),a=JSON.parse(out.raw);
 assert.equal(raw(d),before);assert.equal(out.awards.length,3);
 assert.deepEqual(out.awards.map(x=>[x.series,x.id,x.earnedDate]),B.series.map(k=>[k,B.ranks[i],jst]));
 for(const k of B.series){assert.equal(a.examBadges[k].length,3);assert.equal(a.examBadges[k][i],jst);for(let j=0;j<i;j++)assert.equal(a.examBadges[k][j],'2026-12-26');}
 assert.equal(B.inspect(a,{materialId:id}).series.perfect.count,threshold);
 assert.equal(B.inspect(a).series.attempt.count,threshold);
 assert.equal(S.isSavedExam(out.raw,{materialId:id,resetEpoch:ee,examId:o.examId}),true);
 const again=R.prepareExamResult(out.raw,{materialId:id,resetEpoch:ee,result:o,badgeEvaluator(){throw Error('duplicate reevaluation');}});
 assert.deepEqual(again.awards,[]);assert.equal(again.alreadySaved,true);assert.equal(again.raw,out.raw);
});
test('formal missing eligible awards across all series even if only attempt increments, in series/rank order',()=>{
 const id='112202',d=rec(id);loadCounts(d,id,100);d.examBadges.attempt[1]='2026-12-26';d.examBadges.unknown={value:3};d.practice.unknown=9;
 const o=outcome(d,id,'middle','timeUp'),out=commit(id,d,o),a=JSON.parse(out.raw);
 assert.deepEqual(out.awards.map(x=>x.series+'/'+x.id),['attempt/sigma1','attempt/sigma3','clear/sigma1','clear/sigma2','clear/sigma3','perfect/sigma1','perfect/sigma2','perfect/sigma3']);
 assert.deepEqual(a.examBadges.attempt,[jst,'2026-12-26',jst]);assert.deepEqual(a.examBadges.clear,[jst,jst,jst]);assert.deepEqual(a.examBadges.perfect,[jst,jst,jst]);
 assert.deepEqual(a.examBadges.unknown,d.examBadges.unknown);assert.deepEqual(a.practice,d.practice);assert.equal(B.inspect(a,{materialId:id}).series.clear.count,100);
});
test('read-only v2 correction for partial/extra/impossible dates, only formal save writes corrections',()=>{
 const id='112104',d=rec(id);loadCounts(d,id,10);d.examBadges.attempt=['2026-12-26','2026-12-25','not-date','extra'];d.examBadges.clear=[null];delete d.examBadges.perfect;d.examBadges.extra={v:5};
 const before=raw(d),s=B.inspect(d,{materialId:id}),a=s.series.attempt.levels;
 assert.equal(a[0].earned,true);assert.equal(a[0].earnedDate,'2026-12-26');assert.equal(a[1].earned,false);assert.equal(a[1].known,true);assert.equal(a[1].remaining,40);assert.equal(a[2].earned,false);assert.equal(s.series.perfect.levels[0].known,true);assert.equal(raw(d),before);
 const o=outcome(d,id,'early','timeUp'),saved=JSON.parse(commit(id,d,o).raw);
 assert.deepEqual(saved.examBadges.attempt,['2026-12-26',null,null]);assert.deepEqual(saved.examBadges.clear,[jst,null,null]);assert.deepEqual(saved.examBadges.perfect,[jst,null,null]);assert.deepEqual(saved.examBadges.extra,{v:5});
});
test('bad aggregate preserves readable earned dates, no speculative correction or award',()=>{
 const id='112202',d=rec(id);loadCounts(d,id,10);d.examBadges.attempt=['2026-12-26','2026-12-26',null];d.exam.phases.early.examCount='not-a-count';
 const before=raw(d),s=B.inspect(d,{materialId:id});assert.equal(s.valid,false);assert.equal(s.series.attempt.count,null);
 assert.equal(s.series.attempt.levels[1].earned,true);assert.equal(s.series.attempt.levels[1].remaining,null);assert.equal(raw(d),before);
 assert.deepEqual(B.evaluate(d,{previous:d,now:jst,materialId:id}),{examBadges:d.examBadges,awards:[]});
 assert.throws(()=>commit(id,d,outcome(d,id,'middle','timeUp')));
});
test('legacy objects remain read-only including unknown historical earned day, v2 mixed object cannot award',()=>{
 const legacy={exam:{summary:{examCount:12,clearCount:10,noMistakeClearCount:9}},examBadges:{attempt:{sigma1:{earnedDate:null},future:{keep:true}},clear:{sigma1:{earnedDate:'2026-12-26'}},perfect:{sigma1:null}}};
 const before=raw(legacy),s=B.inspect(legacy);
 assert.equal(s.series.attempt.levels[0].earned,true);assert.equal(s.series.attempt.levels[0].earnedDate,null);assert.equal(s.series.perfect.count,9);
 assert.deepEqual(B.evaluate(legacy,{previous:legacy,now:jst}),{examBadges:legacy.examBadges,awards:[]});assert.deepEqual(B.normalize(legacy.examBadges),legacy.examBadges);assert.equal(raw(legacy),before);
 const id='112104',d=rec(id);d.examBadges.attempt=legacy.examBadges.attempt;
 assert.equal(B.inspect(d,{materialId:id}).valid,false);assert.throws(()=>commit(id,d,outcome(d,id,'early','timeUp')));
 const unknown={...legacy,schemaVersion:99};assert.equal(B.inspect(unknown).series.attempt.levels[0].known,false);
});
test('evaluator only on one formal increment with original JST date; invalid date or same receipt cannot award',()=>{
 const id='112104',d=rec(id);loadCounts(d,id,9);const o=outcome(d,id),base=JSON.parse(commit(id,d,o,{badgeEvaluator:null}).raw);
 const before=raw(base),previous=raw(d);
 assert.deepEqual(B.evaluate(base,{previous:d,now:'2026-12-27',materialId:id}).awards,[]);
 assert.deepEqual(B.evaluate(base,{previous:base,now:jst,materialId:id}).awards,[]);
 assert.deepEqual(B.evaluate(base,{now:jst,materialId:id}).awards,[]);
 const changed=structuredClone(base);changed.exam.phases.early.examCount++;
 assert.deepEqual(B.evaluate(changed,{previous:d,now:jst,materialId:id}).awards,[]);
 const out=B.evaluate(base,{previous:d,now:jst,materialId:id});assert.equal(out.awards.length,3);assert.equal(raw(base),before);assert.equal(raw(d),previous);
 assert.equal(B.dateInJapan(new Date('2026-12-27T14:59:59.999Z')),'2026-12-27');assert.equal(B.dateInJapan(new Date(now)),jst);assert.equal(B.validDate('2024-02-29'),true);assert.equal(B.validDate('2026-02-29'),false);
});
test('new save rejects forged award dates/descriptors, unknown fields and uncertain duplicate retained',()=>{
 const id='112104',d=rec(id);loadCounts(d,id,9);const o=outcome(d,id);
 for(const mutate of [a=>a.awards.pop(),a=>a.awards[0].image='wrong',a=>{a.awards[0].earnedDate='2026-12-26';a.examBadges.attempt[0]='2026-12-26'}]){
  assert.throws(()=>commit(id,d,o,{badgeEvaluator:(data,opts)=>{const a=B.evaluate(data,opts);mutate(a);return a;}}));
 }
 const saved=JSON.parse(commit(id,d,o).raw);saved.exam.history.questions[0].question.answer=[999,1];
 assert.throws(()=>R.prepareExamResult(raw(saved),{materialId:id,resetEpoch:ee,result:o}));
});
test('empty three arrays and reset only exam activity clears awards and leaves practice',()=>{
 const id='112104',d=rec(id);loadCounts(d,id,9);d.badges.learning={earnedAt:null,starCount:100};const a=JSON.parse(commit(id,d,outcome(d,id)).raw);
 const reset=S.resetActivity(raw(a),'exam',{materialId:id,epoch:'3'.repeat(32)});assert.deepEqual(reset.examBadges,B.empty());assert.deepEqual(reset.badges,a.badges);assert.deepEqual(reset.practice,a.practice);
 assert.deepEqual(B.empty(),{attempt:[null,null,null],clear:[null,null,null],perfect:[null,null,null]});
});
test('nested v2 without envelope is not fabricated as legacy zero; earned dates remain read-only',()=>{
 const id='112104',d=rec(id);loadCounts(d,id,10);d.examBadges.attempt[0]='2026-12-26';delete d.schemaVersion;
 const before=raw(d),state=B.inspect(d,{materialId:id});
 assert.equal(state.valid,false);assert.equal(state.series.attempt.count,null);assert.equal(state.series.attempt.levels[0].earned,true);
 assert.equal(raw(d),before);assert.deepEqual(B.evaluate(d,{previous:d,now:jst,materialId:id}).awards,[]);assert.throws(()=>commit(id,d,outcome(d,id,'early','timeUp')));
});
