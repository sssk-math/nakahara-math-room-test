'use strict';
// Stage4-9 actual 122203 adapter; all state is in-memory synthetic fixture.
// No production registration or storage; only shared runtime APIs.
const assert=require('node:assert/strict'),test=require('node:test');
const path=require('node:path');const base=process.env.MATHLAB_REPO?path.resolve(process.env.MATHLAB_REPO,'mathlab')+'/':'../mathlab/',E=require(base+'mathlab_engine.js');global.window=globalThis;global.MathLABEngine=E;
require(base+'mathlab_access.js');const A=global.MathLabAccess;
const S=require(base+'mathlab_storage_schema.js'),R=require(base+'mathlab_records.js'),T=require(base+'mathlab_exam_runtime.js'),P=require(base+'mathlab_exam_policy.js'),B=require(base+'mathlab_badges.js'),EB=require(base+'mathlab_exam_badges.js');
const {create,DB_NAME,STORE_NAME}=require(base+'mathlab_storage_gate.js');
const M=require(base+'122203_mathlab.js'),m=M.metadata,prior=require(base+'112103_mathlab.js'),pm=prior.metadata,precursors={'122202':require(base+'122202_mathlab.js'),'122102':require(base+'122102_mathlab.js'),'122103':require(base+'122103_mathlab.js')},oldLinear=require(base+'122102_mathlab.js'),oldParen=require(base+'122103_mathlab.js'),oldAdd=require(base+'122101_mathlab.js'),oldMul=require(base+'122201_mathlab.js');
const {catalog,createCatalog}=require(base+'mathlab_materials.js');
const id='122203',pe='1'.repeat(32),ee='2'.repeat(32),now='2026-12-30T08:00:00Z',raw=JSON.stringify;
const opts={materialId:id,generationVersion:1,problemSetId:m.problemSetId},phaseData={early:[6,30],late:[5,45]},phaseNames=Object.keys(phaseData);
assert.equal(S.registerMaterial(m),true);for(const a of Object.values(precursors))assert.equal(S.registerMaterial(a.metadata),true);assert.equal(S.registerMaterial(oldMul.metadata),true);assert.equal(S.registerMaterial(oldAdd.metadata),true);assert.equal(S.registerMaterial(oldLinear.metadata),true);assert.equal(S.registerMaterial(oldParen.metadata),true);const fresh=()=>S.newRecord({materialId:id,practiceEpoch:pe,examEpoch:ee});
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
const prereqStages={'122202':[1],'122102':[1,2],'122103':[1]},prerequisiteSets=new Map();
async function prerequisiteData(stars=80,clears=100,mid='122202',stage=Math.max(...prereqStages[mid]),priorCompleted=true){
 const cacheKey=mid+':'+stage;
 if(!prerequisiteSets.has(cacheKey))prerequisiteSets.set(cacheKey,(async()=>{const a=precursors[mid],r=await E.generateRound({roundNumber:stage},a);assert.equal(r.ok,true,JSON.stringify(r));return r.set})());
 const set=await prerequisiteSets.get(cacheKey),d=S.newRecord({materialId:mid,practiceEpoch:pe,examEpoch:ee});d.round.currentRound=round(set,stars,clears);if(priorCompleted)for(let i=1;i<stage;i++)d.round.roundRecords.push({roundNumber:i,noMissClearCount:100,clearCount:0,completedAt:now});return d;
}
async function access(member,{stars=80,clears=100,missing=false,malformed=false,loaderFailure=false,mid='122202',stage=Math.max(...prereqStages[mid]),priorCompleted=true}={}){
 const data=new Map([['mathlab_number',member]]);
 for(const k of Object.keys(prereqStages)){
  if(k===mid&&missing)continue;
  data.set('mathlab_test_'+k,k===mid&&malformed?'bad-json':raw(await prerequisiteData(k===mid?stars:80,k===mid?clears:100,k,k===mid?stage:Math.max(...prereqStages[k]),k===mid?priorCompleted:true)));
 }
 const before=raw([...data]),result=await A.evaluate(id,{storage:{getItem:k=>data.get(k)??null},loader:async k=>{if(k===mid&&loaderFailure)throw Error('fixture load failure');return k===id?M:precursors[k]}});
 assert.equal(raw([...data]),before);return result;
}
const evaluate=(d,member='1101',teacherPhase=null,storageWritable=true)=>P.evaluate({metadata:m,raw:raw(d),member,teacherPhase,storageWritable});
const pArgs=(d,extra={})=>({...opts,resetEpoch:d.practice.resetEpoch,roundNumber:d.round.currentRound.roundNumber,questionId:d.round.currentRound.questionOrder.find(k=>!d.round.currentRound.progress[k]?.isCleared),correct:true,materialIncorrectCount:0,notebookEntries:[{value:'synthetic explicit answer',kind:'answer'}],now,learningStageEnd:m.learningStageEnd,...extra});
// Reuse exact in-memory test fixtures only, to avoid counting repeated
// generator calls as new verification or interfering with timed Worker tests.
const examFixtures=new Map();
async function examSet(phase,seed='stage49-actual-record-fixture-'+phase){
 const key=phase+':'+seed;
 if(!examFixtures.has(key))examFixtures.set(key,(async()=>{const [count]=phaseData[phase],r=await E.execute({material:id,mode:'exam',phase,seed,count,previous:[]},M);assert.equal(r.ok,true,JSON.stringify(r));return r.set;})());
 return structuredClone(await examFixtures.get(key));
}

function solution(q){
 const [a,ad]=q.answer.coefficient,[b,bd]=q.answer.constant;
 const value=(n,d)=>d===1?String(Math.abs(n)):'('+Math.abs(n)+')/('+d+')';
 const terms=[];if(a)terms.push((a<0?'-':'')+(ad===1&&Math.abs(a)===1?'':value(a,ad))+q.variable);if(b)terms.push((b<0?'-':terms.length?'+':'')+value(b,bd));return terms.join('')||'0';
}
function practiseVerdict(q,stage=1){
 const ctx={question:q,input:'',mode:'practice',phase:null,roundNumber:stage,acceptedSteps:[],acceptedStageSteps:[],answerHistory:[],reachedStage:0,currentStage:0,stageIncorrectCount:0,materialIncorrectCount:0,forceTarget:null};
 const final=solution(q),direct=E.judgeInput({...ctx,input:final},M);
 if(direct.result==='correct')return [{value:final,kind:'answer'}];
 assert.equal(direct.result,'pending',JSON.stringify({q,final,direct}));
 const target=E.getForcedStage(M,ctx),model=E.getForcedModel(M,{...ctx,forceTarget:target}),v=E.judgeInput({...ctx,input:model},M);
 if(v.result==='correct')return [{value:model,kind:'answer'}];
 assert.equal(v.result,'intermediate',JSON.stringify({q,model,v}));
 const next={...ctx,input:final,reachedStage:v.stage,currentStage:v.stage,acceptedSteps:[model],acceptedStageSteps:[{stage:v.stage,input:model}]};
 const last=E.judgeInput(next,M);assert.equal(last.result,'correct',JSON.stringify({q,model,v,last}));
 return [{value:model,kind:'step'},{value:final,kind:'answer'}];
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
test('actual test-registered adapter metadata meets approved 122203 contract; both exam count/time, 2/3 learning/drill, seed/version',async()=>{
 assert.equal(E.metadataValid(m),true);assert.equal(P.configurationValid(m),true);assert.equal(m.materialId,id);assert.equal(m.questionType,'linear');assert.equal(m.idCount,14);assert.equal(m.generationVersion,1);assert.equal(typeof m.problemSetId,'string');assert.equal(m.problemSetId,'122203-main');
 assert.equal(m.learningStageEnd,2);assert.equal(m.learningClearRate,.8);assert.deepEqual([...m.prerequisiteMaterials].sort(),Object.keys(prereqStages).sort());assert.deepEqual(m.prerequisiteStages,prereqStages);
 assert.deepEqual(m.examConfig.phases,phaseNames);assert.deepEqual(m.examConfig.transitions,[{phase:'late',completedStage:2,cumulativeStars:200}]);
 assert.deepEqual(phaseNames.map(p=>[S.questionCountFor(id,p),S.settingsFor(id,p).rowTimeSeconds]),Object.values(phaseData));assert.equal(m.examConfig.totalTimeSeconds,300);assert.equal(m.examConfig.lpLimit,5);assert.equal(m.examConfig.tpLimit,3);
 const ss=await practiceSets();for(let i=1;i<=5;i++){assert.equal(ss[i-1].seed,`mathlab:${id}:1:${i}:practice`);assert.equal(ss[i-1].problemSetId,m.problemSetId);assert.equal(ss[i-1].questions.length,100);}assert.equal(fresh().schemaVersion,2);
});
for(const member of ['1101','6113','1013','0201'])for(const mid of Object.keys(prereqStages))test('access '+member+' '+mid+' boundary and fail closed',async()=>{
 for(const [stars,clears]of [[80,99],[79,100]])assert.equal((await access(member,{mid,stars,clears})).allowed,false);
 const boundary=await access(member,{mid,stars:80,clears:100});assert.equal(boundary.allowed,true);assert.equal(boundary.prerequisites.length,3);
 assert.deepEqual(Object.fromEntries(boundary.prerequisites.map(p=>[p.materialId,p.stages.map(s=>s.stage)])),prereqStages);
 assert.ok(boundary.prerequisites.every(p=>p.stages.every(s=>s.requiredStarCount===80)));
 for(const opts of [{missing:true},{malformed:true},{loaderFailure:true}])assert.equal((await access(member,{mid,...opts})).allowed,false);
});
test('122102 S2 cannot substitute for required S1 formal evidence',async()=>{
 for(const member of ['1101','6113','1013','0201']){
   assert.equal((await access(member,{mid:'122102',stage:2,priorCompleted:false})).allowed,false);
   assert.equal((await access(member,{mid:'122102',stage:1,stars:80,clears:100})).allowed,false);
 }
});
test('teacher bypasses prerequisites only; catalog pending/unregistered direct gate remains closed',async()=>{
 assert.equal((await access('9999',{missing:true})).allowed,true);assert.equal((await access('0000')).allowed,false);assert.equal((await access('1013x')).allowed,false);
 const registered=structuredClone(catalog.grades);const item=registered.flatMap(g=>g.units.flatMap(u=>u.categories.flatMap(c=>c.materials))).find(x=>x.id===id);
 assert.equal(item.status,'pending');
 for(const mem of ['1101','6113','1013','0201','9999']){
  assert.equal(catalog.canEnterMaterial(id,mem),false);assert.equal(catalog.canEnterMaterial('122999',mem),false);
 }
 // Isolated catalogue clone simulates future approved release, never changes actual registration.
 item.status='open';const synthetic=createCatalog(registered);
 for(const mem of ['1101','6113','1013','0201','9999']){
  assert.equal(synthetic.canEnterMaterial(id,mem),true);
  assert.equal(synthetic.canEnterMaterial('122999',mem),false);
 }
 assert.equal(catalog.find(id).status,'pending');
 const directAllowed=async(cat,mem,opts={})=>cat.canEnterMaterial(id,mem)&&(await access(mem,opts)).allowed;
 assert.equal(await directAllowed(catalog,'9999'),false);
 assert.equal(await directAllowed(synthetic,'6113',{stars:79,clears:100}),false);
 assert.equal(await directAllowed(synthetic,'6113'),true);assert.equal(await directAllowed(synthetic,'9999',{missing:true}),true);
});
for(const member of ['1101','6113','1013','0201'])test('phase '+member+' S1 100/80 and S2 formal 200 boundaries',async()=>{
 assert.equal(evaluate(await state(1,80,99),member).allowed,false);assert.equal(evaluate(await state(1,79,100),member).allowed,false);
 assert.equal(evaluate(await state(1,80,100),member).phase,'early');assert.equal(evaluate(await state(1,100,100,false),member).phase,'early');
 assert.equal(evaluate(await state(1,100,100,true),member).phase,'early');assert.equal(evaluate(await state(2,99,100),member).phase,'early');
 assert.equal(evaluate(await state(2,100,100,false),member).phase,'early');assert.equal(evaluate(await state(2,100,100,true),member).phase,'late');
 assert.equal(evaluate(await state(3,99,100),member).phase,'late');
 assert.equal(evaluate(await state(2,100,100,true),member,'early').allowed,false);
 assert.equal(evaluate(await state(2,100,100,true),member,'middle').allowed,false);
 const missing=await state(2,100,100,true);missing.round.roundRecords=[];assert.equal(evaluate(missing,member).allowed,false);
});
test('teacher phase selection is limited to proper configuration and compatible exam record',()=>{
 assert.equal(evaluate(fresh(),'9999').requiresSelection,true);for(const phase of phaseNames)assert.equal(evaluate(fresh(),'9999',phase).phase,phase);
 assert.equal(evaluate(fresh(),'9999','bogus').allowed,false);assert.equal(evaluate(fresh(),'9999','middle').allowed,false);assert.equal(evaluate(fresh(),'9999','early',false).allowed,false);
 const damaged=fresh();damaged.exam.schemaVersion=999;assert.equal(evaluate(damaged,'9999','early').allowed,false);
});
test('actual typed practice reset/record/reload and old epoch protection; practice/exam/unknown data isolated',async()=>{
 const d=fresh();d.extension={keep:1};const before=raw(d),set=(await practiceSets())[0];
 const reset=S.prepareResetCommit(before,{materialId:id,activity:'practice',member:'9999',expectedRaw:before,expectedPracticeEpoch:pe,expectedExamEpoch:ee,metadata:m,verifiedSet:set,epoch:'3'.repeat(32)});
 const next=JSON.parse(reset.raw),rr=next.round.currentRound;assert.equal(rr.questionOrder.length,100);
 const fractions=set.questions.filter(q=>q.answer.coefficient[1]>1||q.answer.constant[1]>1);assert.ok(fractions.length>0);assert.deepEqual(rr.questionOrder.map(k=>rr.questions[k]),set.questions);assert.ok(!set.questions.some(q=>JSON.stringify(q.expression).includes('"kind":"decimal"')));for(const q of fractions)assert.deepEqual(rr.questions[rr.questionOrder[q.number-1]].expression,q.expression);assert.deepEqual(rr.questions[rr.questionOrder[0]],set.questions[0]);assert.deepEqual(next.exam,d.exam);assert.deepEqual(next.extension,d.extension);assert.equal(next.schemaVersion,2);assert.equal(S.inspect(reset.raw,opts).practice.writable,true);
 const committed=R.preparePracticeCommit(reset.raw,pArgs(next)),reloaded=JSON.parse(committed.raw);assert.equal(reloaded.practice.totalCorrect,1);assert.deepEqual(reloaded.round.currentRound.questions,rr.questions);assert.deepEqual(reloaded.exam,d.exam);assert.equal(S.inspect(committed.raw,opts).practice.writable,true);
 assert.throws(()=>R.preparePracticeCommit(committed.raw,{...pArgs(reloaded),resetEpoch:pe}));assert.throws(()=>S.prepareResetCommit(before,{materialId:id,activity:'practice',member:'6113',expectedRaw:before,expectedPracticeEpoch:pe,expectedExamEpoch:ee,metadata:m,verifiedSet:set}));
 const er=S.prepareResetCommit(committed.raw,{materialId:id,activity:'exam',member:'9999',expectedRaw:committed.raw,expectedPracticeEpoch:next.practice.resetEpoch,expectedExamEpoch:ee,epoch:'4'.repeat(32)});
 assert.deepEqual(JSON.parse(er.raw).round,reloaded.round);assert.deepEqual(JSON.parse(er.raw).practice,reloaded.practice);assert.equal(JSON.parse(er.raw).exam.resetEpoch,'4'.repeat(32));
});
for(const phase of phaseNames)test('actual typed exam '+phase+' exact persisted questions/config and reload',async()=>{
 const d=fresh(),{out,set}=await finish(d,phase);const candidate=R.prepareExamResult(raw(d),{materialId:id,resetEpoch:ee,result:out}),loaded=JSON.parse(candidate.raw),h=loaded.exam.history;
 assert.equal(h.questions.length,phaseData[phase][0]);assert.ok(set.questions.some(q=>q.answer.coefficient[1]>1||q.answer.constant[1]>1));assert.ok(!set.questions.some(q=>JSON.stringify(q.expression).includes('"kind":"decimal"')));assert.deepEqual(h.questions.map(x=>x.question),set.questions);assert.deepEqual(h.examSettings,S.settingsFor(id,phase));assert.equal(h.problemSetId,m.problemSetId);assert.equal(S.inspect(candidate.raw,opts).exam.historyValid,true);assert.deepEqual(loaded.practice,d.practice);assert.equal(loaded.exam.phases[phase].totalCorrect,set.questions.length);assert.deepEqual(T.reviewQuestions(h).map(x=>x.question),set.questions);
 assert.equal(R.prepareExamResult(candidate.raw,{materialId:id,resetEpoch:ee,result:out}).alreadySaved,true);assert.throws(()=>R.prepareExamResult(candidate.raw,{materialId:id,resetEpoch:pe,result:out}));
});
for(const [kind,reason,lp,tp] of [['lp','mistakeLimit',5,0],['tp','rowTimeoutLimit',0,3],['time','timeUp',0,0]])test('exam termination '+kind+' records actual event and no false clear/badge',async()=>{
 const d=fresh(),{out}=await finish(d,'late',kind);assert.equal(out.result,reason);assert.equal(out.incorrectCount,lp);assert.equal(out.rowTimeoutCount,tp);assert.equal(out.clear,false);
 const c=R.prepareExamResult(raw(d),{materialId:id,resetEpoch:ee,result:out});assert.equal(JSON.parse(c.raw).exam.phases.late.examCount,1);assert.equal(JSON.parse(c.raw).exam.phases.late.clearCount,0);assert.deepEqual(c.awards,[]);
});
test('generation failure and interruption are not formal termination; notice/abort candidates preserve unaffected domains',async()=>{
 const d=fresh(),before=raw(d),t=T.create();let b=t.begin({phase:'late',examConfig:m.examConfig});assert.equal(t.generationFailed(b.state.token).state.state,'stopped');assert.equal(raw(d),before);
 const t2=T.create();b=t2.begin({phase:'late',examConfig:m.examConfig});const token=b.state.token;t2.generationSucceeded(token);t2.firstRendered(token,0);t2.openInterrupt({token,at:1});const stop=t2.confirmInterrupt({token,at:2});assert.equal(stop.state.terminal.formal,false);
 const notice=P.createNoticeSession(),args={materialId:id,phase:'late',raw:before};assert.equal(notice.needed(args),true);assert.equal(notice.confirm(args),true);assert.equal(notice.needed(args),false);assert.equal(raw(d),before);
 const saved=P.prepareNoticeCommit(before,{materialId:id,phase:'late',resetEpoch:ee,practiceEpoch:pe});assert.deepEqual(JSON.parse(saved.raw).exam,d.exam);assert.deepEqual(JSON.parse(saved.raw).round,d.round);assert.equal(JSON.parse(saved.raw).examPhaseNotice.late,true);assert.throws(()=>P.prepareNoticeCommit(before,{materialId:id,phase:'late',resetEpoch:pe,practiceEpoch:pe}));
 const clear=await finish(d,'early'),current=JSON.parse(R.prepareExamResult(before,{materialId:id,resetEpoch:ee,result:clear.out}).raw);
 const aborted=JSON.parse(P.prepareAbortCommit(raw(current),{materialId:id,phase:'early',resetEpoch:ee}).raw);assert.equal(aborted.exam.summary.currentConsecutiveCorrectCount,0);assert.equal(aborted.exam.phases.early.currentConsecutiveCorrectCount,0);assert.equal(aborted.exam.summary.consecutiveCorrectRecord,6);assert.deepEqual(aborted.exam.history,current.exam.history);assert.deepEqual(aborted.examBadges,current.examBadges);
});
for(const [key,stage,stars] of [['learning',2,100],['proficiency',4,50],['mastery',5,100]])test('practice badge '+key+' exact one-star threshold',async()=>{
 const d=await state(stage,stars-1); const args=pArgs(d); assert.equal(B.inspect(d,2).badges[key],null);
 const out=R.preparePracticeCommit(raw(d),args),next=JSON.parse(out.raw);assert.ok(next.badges[key]);assert.equal(next.badges[key].starCount,(stage-1)*100+stars);assert.equal(out.award.notification,key);assert.equal(d.badges[key],null);assert.equal(B.inspect(next,2).badges[key].earnedAt,now);
});
for(const threshold of [10,50,100])test('exam 3 series × threshold '+threshold+' exact award and no duplicates',async()=>{
 const d=fresh();const n=threshold-1;Object.assign(d.exam.phases.late,{examCount:n,clearCount:n,noMistakeClearCount:n,totalCorrect:n*5,bestTime:100,lastExamAt:now,currentConsecutiveCorrectCount:n*5,consecutiveCorrectRecord:n*5});Object.assign(d.exam.summary,{currentConsecutiveCorrectCount:n*5,consecutiveCorrectRecord:n*5});
 const index=[10,50,100].indexOf(threshold);for(const key of EB.series)for(let i=0;i<index;i++)d.examBadges[key][i]='2026-12-29';
 const {out}=await finish(d,'late'),saved=R.prepareExamResult(raw(d),{materialId:id,resetEpoch:ee,result:out}),data=JSON.parse(saved.raw);
 assert.deepEqual(saved.awards.map(a=>[a.series,a.threshold]),EB.series.map(k=>[k,threshold]));for(const key of EB.series)assert.equal(data.examBadges[key][index],'2026-12-30');
 const again=R.prepareExamResult(saved.raw,{materialId:id,resetEpoch:ee,result:out});assert.equal(again.alreadySaved,true);assert.deepEqual(again.awards,[]);
});
test('old, incompatible and damaged record protection; actual old8 + 122101/122102/122103 fixture envelopes unchanged',async()=>{
 for(const mid of ['112101','112102','112103','112104','112201','112202','112203','112204']){
   const old=S.newRecord({materialId:mid,practiceEpoch:pe,examEpoch:ee}),before=raw(old),check=S.inspect(before,{materialId:mid});assert.equal(check.raw,before);assert.deepEqual(check.data,old);assert.equal('questionType' in S.MATERIALS[mid],false);
 }
 for(const mid of ['122101','122102','122103','122201','122202']){const first=S.newRecord({materialId:mid,practiceEpoch:pe,examEpoch:ee}),firstRaw=raw(first);assert.deepEqual(S.inspect(firstRaw,{materialId:mid}).data,first);}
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
 const d=fresh(),before=raw(d),x=(await finish(d,'early','clear','a')).out,y=(await finish(d,'late','clear','b')).out,key=S.keyFor(id,true),protectedKeys=Object.fromEntries(['112101','112102','112103','112104','112201','112202','112203','112204','122101','122102','122103','122201','122202'].map(mid=>[S.keyFor(mid,true),raw(S.newRecord({materialId:mid,practiceEpoch:pe,examEpoch:ee}))]));
 protectedKeys[S.keyFor('122202',true)]=raw(await prerequisiteData(80,100));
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
  const count=pm.examConfig.questionCount,req={material:mid,mode:'exam',phase,seed:'stage49-old-'+phase,count,previous:[]},g=await E.execute(req,prior);assert.equal(g.ok,true,JSON.stringify(g));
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
test('actual typed fraction-expression stage2 advancement requires 100 latest stars; old stage result kept, new raw AST unchanged',async()=>{
 const ss=await practiceSets(),d=await state(1,99,99),r=d.round.currentRound;
 const badArgs={...opts,resetEpoch:pe,currentStage:1,verifiedRound:round(ss[1]),now};
 assert.throws(()=>R.prepareStageAdvance(raw(d),badArgs));
 const check=S.inspect(raw(d),opts);assert.equal(check.practice.writable,true,JSON.stringify(check.issues));
 const args=pArgs(d),q=r.questions[args.questionId],input=solution(q),ctx={question:q,input,mode:'practice',phase:null,roundNumber:1,acceptedSteps:[],acceptedStageSteps:[],answerHistory:[],reachedStage:0,currentStage:0,stageIncorrectCount:0,materialIncorrectCount:0,forceTarget:null};
 const entries=practiseVerdict(q);
 const last=R.preparePracticeCommit(raw(d),{...args,notebookEntries:entries}),complete=JSON.parse(last.raw);
 assert.equal(complete.round.currentRound.noMissClearCount,100);assert.equal(last.newlyCompleted,true);assert.equal(last.completedStage,1);
 const next=R.prepareStageAdvance(last.raw,badArgs),loaded=JSON.parse(next.raw);
 assert.equal(loaded.round.currentRound.roundNumber,2);assert.equal(loaded.round.roundRecords[0].completedAt,now);assert.equal(loaded.round.roundRecords[0].noMissClearCount,100);
 assert.deepEqual(Object.values(loaded.round.currentRound.questions),ss[1].questions);assert.deepEqual(loaded.exam,d.exam);assert.equal(S.inspect(next.raw,opts).practice.writable,true);const secondQ=loaded.round.currentRound.questions[loaded.round.currentRound.questionOrder[0]];assert.ok(practiseVerdict(secondQ,2).length>=1);
 const thirdQ=ss[2].questions[0];assert.equal(E.judgeInput({...ctx,question:thirdQ,input:solution(thirdQ),roundNumber:3},M).result,'correct');
 assert.equal(loaded.practice.totalIncorrect,0);
 assert.equal(S.inspect(next.raw,{materialId:id,generationVersion:2,problemSetId:m.problemSetId}).practice.writable,false);
 const damaged=structuredClone(loaded),damagedQ=damaged.round.currentRound.questions[damaged.round.currentRound.questionOrder[0]];damagedQ.type='numeric';assert.equal(S.inspect(raw(damaged),opts).practice.writable,false);
});
test('actual intermediate accepted in examination resets row timer only; wrong answer, empty, old timer ignored; no hint/model',async()=>{
 const set=await examSet('late');let chosen;
 for(const question of set.questions){
  const common={question,input:'',acceptedSteps:[],acceptedStageSteps:[],answerHistory:[],reachedStage:0,currentStage:0,stageIncorrectCount:0,materialIncorrectCount:0,forceTarget:null};
  const practice={...common,mode:'practice',phase:null,roundNumber:2},exam={...common,mode:'exam',phase:'late',roundNumber:null};
  const stage=E.getForcedStage(M,practice);if(typeof stage!=='number')continue;const input=E.getForcedModel(M,{...practice,forceTarget:stage});
  const accepted=E.judgeInput({...exam,input},M);
  if(accepted.result==='intermediate'){chosen={question,exam,input,accepted};break;}
 }
 assert.ok(chosen,'an actual approved nonfinal intermediate from the formal examination set');const {question,exam,input,accepted}=chosen;
 for(const method of ['getNormalHint','getForcedHint','getOperationHint'])assert.equal(E[method](M,exam),null);
 assert.throws(()=>E.getForcedModel(M,exam));assert.equal(E.getForcedStage(M,exam),'final');
 const rt=T.create(),begun=rt.begin({phase:'late',examConfig:m.examConfig}),token=begun.state.token;rt.generationSucceeded(token);const active=rt.firstRendered(token,0).state,rowEpoch=active.rowEpoch;
 const incorrect=E.judgeInput({...exam,input:'999999'},M),wrong=rt.judge({token,rowEpoch,at:5,input:'999999',verdict:incorrect});
 assert.equal(wrong.state.rowEpoch,rowEpoch);assert.equal(wrong.state.lp,4);assert.equal(wrong.state.tp,3);
 const empty=rt.judge({token,rowEpoch,at:6,input:'',verdict:E.judgeInput(exam,M)});assert.equal(empty.state.rowEpoch,rowEpoch);assert.equal(empty.state.lp,4);
 const good=rt.judge({token,rowEpoch,at:100,input,verdict:accepted});assert.equal(good.event,'intermediate');assert.equal(good.state.rowEpoch,rowEpoch+1);assert.equal(good.state.rowDeadline,45100);assert.equal(good.state.deadline,300000);assert.equal(good.state.lp,4);assert.equal(good.state.tp,3);assert.equal(good.state.correctCount,0);
 const stale=rt.tick({token,rowEpoch,at:45000});assert.equal(stale.ok,false);
 const timed=rt.tick({token,rowEpoch:good.state.rowEpoch,at:45100,pendingInput:'partial'});assert.equal(timed.state.tp,2);assert.equal(timed.state.lp,4);assert.equal(timed.state.index,0);assert.equal(timed.state.rowEpoch,rowEpoch+2);assert.equal(timed.keepSteps,true);
});

test('actual practice wrong→☆→retry★ preserves first-attempt status, latest star and unaffected exam',async()=>{
 const d=await state(1,0),before=raw(d),rr=d.round.currentRound,qid=rr.questionOrder[0],q=rr.questions[qid],entries=practiseVerdict(q);
 const args=pArgs(d,{questionId:qid});
 const bad1=R.preparePracticeCommit(before,{...args,correct:false,materialIncorrectCount:1,notebookEntries:[{value:'999999',kind:'wrong'}]});
 const bad2=R.preparePracticeCommit(bad1.raw,{...args,correct:false,materialIncorrectCount:2,notebookEntries:[{value:'999998',kind:'wrong'}]});
 const miss=R.preparePracticeCommit(bad2.raw,{...args,correct:true,materialIncorrectCount:2,notebookEntries:entries}),m1=JSON.parse(miss.raw);
 assert.equal(m1.round.currentRound.progress[qid].isCleared,true);assert.equal(m1.round.currentRound.progress[qid].latestClearNoMiss,false);assert.equal(m1.round.currentRound.progress[qid].hasFirstAttemptMistake,true);
 assert.equal(m1.practice.totalCorrect,1);assert.equal(m1.practice.totalIncorrect,2);assert.equal(A.stageCounts(m1,1).starCount,0);assert.equal(A.stageCounts(m1,1).clearCount,1);
 assert.deepEqual(m1.round.currentRound.progress[qid].notebookEntries,entries);
 const retry=R.preparePracticeCommit(miss.raw,{...args,correct:true,retryingClear:true,materialIncorrectCount:0,notebookEntries:entries}),m2=JSON.parse(retry.raw);
 assert.equal(m2.round.currentRound.progress[qid].latestClearNoMiss,true);assert.equal(m2.round.currentRound.progress[qid].hasFirstAttemptMistake,true);assert.equal(m2.round.currentRound.noMissClearCount,0);assert.equal(m2.round.currentRound.clearCount,1);assert.equal(A.stageCounts(m2,1).starCount,1);
 assert.equal(m2.practice.totalCorrect,2);assert.equal(m2.practice.totalIncorrect,2);assert.deepEqual(m2.exam,d.exam);assert.deepEqual(m2.examBadges,d.examBadges);
 assert.throws(()=>R.preparePracticeCommit(retry.raw,{...args,correct:true,retryingClear:true,materialIncorrectCount:0,notebookEntries:entries}));
});
test('typed practice vs exam 20 real-gate shared snapshot races: exactly one write, loser cannot erase other activity',async()=>{
 const d=await state(1,99,99),before=raw(d),key=S.keyFor(id,true),args=pArgs(d),q=d.round.currentRound.questions[args.questionId],entries=practiseVerdict(q),x=(await finish(d,'late','clear','e')).out;
 const expectedPractice=R.preparePracticeCommit(before,{...args,notebookEntries:entries}).raw,expectedExam=R.prepareExamResult(before,{materialId:id,resetEpoch:ee,result:x}).raw;
 for(let i=0;i<20;i++){
  const mock=model(),g1=mock.createGate({timeoutMs:1000}),g2=mock.createGate({timeoutMs:1000});const other=S.keyFor('112204',true),sentinel=raw(S.newRecord({materialId:'112204',practiceEpoch:pe,examEpoch:ee}));
  try{
   mock.data.set(key,before);mock.data.set(other,sentinel);mock.data.set('mathlab_number','6113');mock.data.set('mathlab_setting','keep');await Promise.all([g1.ready(),g2.ready()]);
   const pr={key,expectedRaw:before,build:current=>R.preparePracticeCommit(current,{...args,notebookEntries:entries})};
   const er={key,expectedRaw:before,receipt:current=>S.isSavedExam(current,{materialId:id,examId:x.examId,resetEpoch:ee}),build:current=>R.prepareExamResult(current,{materialId:id,resetEpoch:ee,result:x})};
   const results=i%2?await Promise.all([g2.commit(er),g1.commit(pr)]):await Promise.all([g1.commit(pr),g2.commit(er)]);
   assert.equal(results.filter(z=>z.ok).length,1);assert.equal(results.filter(z=>z.code==='CONFLICT').length,1);assert.equal(mock.writes.length,1);
   const actual=mock.data.get(key);assert.ok(actual===expectedPractice||actual===expectedExam);
   const loaded=JSON.parse(actual);if(actual===expectedPractice){assert.deepEqual(loaded.exam,d.exam);assert.deepEqual(loaded.examBadges,d.examBadges)}else{assert.deepEqual(loaded.round,d.round);assert.deepEqual(loaded.practice,d.practice);assert.deepEqual(loaded.badges,d.badges)}
   assert.equal(mock.data.get(other),sentinel);assert.equal(mock.data.get('mathlab_number'),'6113');assert.equal(mock.data.get('mathlab_setting'),'keep');
  }finally{g1.close();g2.close()}
 }
});
test('typed examination abort-after-write: explicit reconciliation only, original receipt and raw, no duplicate write/badge',async()=>{
 const d=fresh(),n=9;Object.assign(d.exam.phases.early,{examCount:n,clearCount:n,noMistakeClearCount:n,totalCorrect:n*6,bestTime:100,lastExamAt:now,currentConsecutiveCorrectCount:n*6,consecutiveCorrectRecord:n*6});Object.assign(d.exam.summary,{currentConsecutiveCorrectCount:n*6,consecutiveCorrectRecord:n*6});
 const before=raw(d),x=(await finish(d,'early','clear','f')).out,key=S.keyFor(id,true),mock=model(),g=mock.createGate({timeoutMs:1000}),protectedKey=S.keyFor('122202',true),protectedRaw=raw(await prerequisiteData(80,100));
 let builds=0;const request={key,expectedRaw:before,receipt:current=>S.isSavedExam(current,{materialId:id,examId:x.examId,resetEpoch:ee}),build:current=>{builds++;return R.prepareExamResult(current,{materialId:id,resetEpoch:ee,result:x})}};
 try{
  mock.data.set(key,before);mock.data.set(protectedKey,protectedRaw);mock.data.set('mathlab_setting','kept');await g.ready();mock.opts.mode='abort-after';
  const ambiguous=await g.commit(request);assert.equal(ambiguous.code,'UNCERTAIN');assert.equal(ambiguous.reason,'ABORT_AFTER_WRITE');assert.equal(ambiguous.ok,false);assert.equal(builds,1);assert.equal(mock.writes.length,1);
  const persisted=mock.data.get(key);assert.equal(persisted,ambiguous.raw);assert.equal(JSON.parse(persisted).exam.phases.early.examCount,10);for(const k of EB.series)assert.equal(JSON.parse(persisted).examBadges[k][0],'2026-12-30');
  assert.equal((await g.commit(request)).code,'UNCERTAIN');mock.opts.mode=null;assert.equal((await g.recheck()).code,'RECOVERY_ONLY');
  const different={...request,receipt:()=>true,recoveryRaw:before};assert.equal((await g.commit(different)).code,'UNCERTAIN');
  const receipt=await g.commit({...request,recoveryRaw:persisted});assert.equal(receipt.code,'ALREADY_SAVED');assert.equal(receipt.ok,true);assert.equal(builds,1);assert.equal(mock.writes.length,1);assert.equal(mock.data.get(key),persisted);
  assert.equal(mock.data.get(protectedKey),protectedRaw);assert.equal(mock.data.get('mathlab_setting'),'kept');assert.deepEqual(JSON.parse(persisted).practice,d.practice);assert.equal(R.prepareExamResult(persisted,{materialId:id,resetEpoch:ee,result:x}).alreadySaved,true);
 }finally{g.close()}
});
test('S2 formal completion independent of S1 and 100th latest star; stage3 drill and prior completion retained',async()=>{
 const ss=await practiceSets(),d=await state(2,99,99),args=pArgs(d),q=d.round.currentRound.questions[args.questionId],entries=practiseVerdict(q,2);
 const nextArgs={...opts,resetEpoch:pe,currentStage:2,verifiedRound:round(ss[2]),now};
 assert.throws(()=>R.prepareStageAdvance(raw(d),nextArgs));
 const completed=R.preparePracticeCommit(raw(d),{...args,notebookEntries:entries}),f=JSON.parse(completed.raw);
 assert.equal(completed.newlyCompleted,true);assert.equal(completed.completedStage,2);assert.equal(f.round.currentRound.noMissClearCount,100);assert.equal(f.round.roundRecords[0].noMissClearCount,100);
 assert.equal(evaluate(f,'1101').phase,'late');
 const advanced=R.prepareStageAdvance(completed.raw,nextArgs),v=JSON.parse(advanced.raw);
 assert.equal(v.round.currentRound.roundNumber,3);assert.deepEqual(v.round.roundRecords.map(x=>x.roundNumber),[1,2]);assert.deepEqual(v.round.roundRecords.map(x=>x.noMissClearCount),[100,100]);
 assert.deepEqual(Object.values(v.round.currentRound.questions),ss[2].questions);assert.deepEqual(v.exam,d.exam);assert.equal(S.inspect(advanced.raw,opts).practice.writable,true);
});
test('phase history persists across early then late, counts 6+5 without a middle record',async()=>{
 let d=fresh();assert.deepEqual(Object.keys(d.exam.phases),['early','late']);
 const x=await finish(d,'early','clear','a');let r=R.prepareExamResult(raw(d),{materialId:id,resetEpoch:ee,result:x.out}),first=JSON.parse(r.raw);
 const y=await finish(first,'late','clear','b');r=R.prepareExamResult(r.raw,{materialId:id,resetEpoch:ee,result:y.out});const f=JSON.parse(r.raw);
 assert.deepEqual(f.exam.phases.early,first.exam.phases.early);assert.equal(f.exam.phases.early.totalCorrect,6);assert.equal(f.exam.phases.late.totalCorrect,5);
 assert.equal(f.exam.history.phase,'late');assert.equal(f.exam.history.questions.length,5);assert.equal(R.inspectExam(r.raw,{materialId:id}).totals.examCount,2);assert.deepEqual(f.practice,d.practice);assert.equal(Object.hasOwn(f.exam.phases,'middle'),false);
});
test('exam badges aggregate early and late within this material only, all 3 series exact tenth',async()=>{
 const d=fresh();
 for(const [phase,n,count] of [['early',5,6],['late',4,5]])Object.assign(d.exam.phases[phase],{examCount:n,clearCount:n,noMistakeClearCount:n,totalCorrect:n*count,bestTime:100,lastExamAt:now,currentConsecutiveCorrectCount:n*count,consecutiveCorrectRecord:n*count});
 Object.assign(d.exam.summary,{currentConsecutiveCorrectCount:50,consecutiveCorrectRecord:50});
 const {out}=await finish(d,'late','clear','c'),result=R.prepareExamResult(raw(d),{materialId:id,resetEpoch:ee,result:out}),data=JSON.parse(result.raw);
 assert.deepEqual(result.awards.map(x=>[x.series,x.threshold]),EB.series.map(k=>[k,10]));assert.equal(data.exam.phases.early.examCount,5);assert.equal(data.exam.phases.late.examCount,5);for(const key of EB.series)assert.equal(data.examBadges[key][0],'2026-12-30');
 assert.deepEqual(data.badges,d.badges);assert.deepEqual(data.practice,d.practice);
});
test('manual reset generation failure/unknown schema fails closed; no fabricated source record',async()=>{
 const d=fresh(),before=raw(d),set=(await practiceSets())[0];
 const base={materialId:id,activity:'practice',member:'9999',expectedRaw:before,expectedPracticeEpoch:pe,expectedExamEpoch:ee,metadata:m,epoch:'3'.repeat(32)};
 for(const verifiedSet of [null,{ok:false}, {...set,questions:set.questions.slice(0,99)}, {...set,generationVersion:2}]){
  assert.throws(()=>S.prepareResetCommit(before,{...base,verifiedSet}));assert.equal(raw(d),before);
 }
 const bad=raw({schemaVersion:99,marker:'protect'});assert.throws(()=>S.prepareResetCommit(bad,{...base,expectedRaw:bad,verifiedSet:set}));
});
