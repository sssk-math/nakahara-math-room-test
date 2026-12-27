// Independent expected-value boundary test of teacher manual reset, ch. 5/7/9.
// Synthetic fixtures only; no actual LocalStorage, profile, GitHub or learner data.
'use strict';
const A=require('node:assert/strict'),fs=require('node:fs'),C=require('node:crypto');
global.window=global;require('../mathlab/mathlab_access.js');
const S=require('../mathlab/mathlab_storage_schema.js'),P=require('../mathlab/mathlab_exam_policy.js'),R=require('../mathlab/mathlab_records.js');
global.MathLABEngine=require('../mathlab/mathlab_engine.js');
const G=require('../mathlab/mathlab_generation_control.js');
const ids=[['112101',10,20,2,[['late',2,200]]],['112102',10,20,1,[['late',2,200]]],['112103',8,30,1,[['late',3,300]]],['112104',6,45,2,[['late',2,200]]],['112201',10,20,1,[['late',2,200]]],['112202',8,30,2,[['middle',1,100],['late',3,300]]],['112203',6,45,1,[['late',2,200]]],['112204',6,45,1,[['late',2,200]]]];
const pe='1'.repeat(32),ee='2'.repeat(32),ne='3'.repeat(32),day='2026-12-27',iso=day+'T01:02:03Z';
const clone=structuredClone,raw=JSON.stringify,cases=[];
function t(name,f){try{f();cases.push({name,pass:true})}catch(e){cases.push({name,pass:false,error:e.message});console.error('FAIL',name,e.stack);process.exitCode=1}}
const emptyPhase=()=>({examCount:0,clearCount:0,noMistakeClearCount:0,totalCorrect:0,bestTime:null,lastExamAt:null,currentConsecutiveCorrectCount:0,consecutiveCorrectRecord:0});
const emptyStreak=()=>({currentConsecutiveCorrectCount:0,consecutiveCorrectRecord:0});
const emptyBadges=()=>({learning:null,proficiency:null,mastery:null});
const emptyExamBadges=()=>({attempt:[null,null,null],clear:[null,null,null],perfect:[null,null,null]});
const phases=id=>['early',...ids.find(x=>x[0]===id)[4].map(x=>x[0])];
function metadata([materialId,questionCount,rowTimeSeconds,learningStageEnd,transitions]){
 return {materialId,materialName:'独立合成',generationVersion:1,problemSetId:'independent',learningStageEnd,learningClearRate:.8,prerequisiteMaterials:[],allowedInputKeys:['1'],supportsExam:true,supportsStageNavigation:true,examConfig:{questionCount,rowTimeSeconds,totalTimeSeconds:300,lpLimit:5,tpLimit:3,rowTimeoutMode:'cumulative',phases:phases(materialId),transitions:transitions.map(([phase,completedStage,cumulativeStars])=>({phase,completedStage,cumulativeStars}))}};
}
function round(id,n=1,stars=0){
 const order=Array.from({length:100},(_,i)=>'q'+i);
 const questions=Object.fromEntries(order.map((k,i)=>[k,{number:(n-1)*100+i+1,id:'0',terms:[[i+1,1],[2,1]],ops:['+'],answer:[i+3,1],attrs:{}}]));
 return {roundNumber:n,generationVersion:1,problemSetId:'independent',seed:['mathlab',id,1,n,'practice'].join(':'),plan:{},questionOrder:order,questions,progress:Object.fromEntries(order.slice(0,stars).map(k=>[k,{hasFirstAttemptMistake:false,isCleared:true,latestClearNoMiss:true}])),currentQuestionIndex:0,noMissClearCount:stars,clearCount:0,...(stars===100?{completedAt:iso}:{})};
}
function history(id){const n=ids.find(x=>x[0]===id)[1];return {examId:'b'.repeat(32),phase:phases(id).at(-1),examDate:iso,result:'clear',correctCount:n,incorrectCount:0,rowTimeoutCount:0,noMistakeQuestionCount:n,elapsedMs:1000,consecutiveCorrectCount:n,newBestTime:true,newStreak:true,configVersion:'test',generationVersion:1,seed:'test-seed',questionIdentities:Array.from({length:n},(_,i)=>'identity'+i),questions:Array.from({length:n},(_,i)=>({question:{number:i+1,id:'0',terms:[[i+1,1],[2,1]],ops:['+'],answer:[i+3,1],attrs:{}},answers:[{kind:'judge',result:'correct',stage:2,value:String(i+3)}],started:true,finalCorrect:true}))}}
function populated(id){
 const ps=phases(id),total=ids.find(x=>x[0]===id)[1];
 return {schemaVersion:2,practice:{problems:{'3:q0':{status:'noMissClear'}},totalCorrect:300,totalIncorrect:7,lastUpdated:iso,resetEpoch:pe},round:{currentRound:round(id,3,100),roundRecords:[1,2,3].map(roundNumber=>({roundNumber,noMissClearCount:90,clearCount:10,completedAt:iso})),lastUpdated:iso,pendingRoundNumber:null},badges:{learning:{earnedAt:iso,starCount:100},proficiency:{earnedAt:iso,starCount:300},mastery:null},exam:{schemaVersion:2,resetEpoch:ee,phases:Object.fromEntries(ps.map(p=>[p,{examCount:110,clearCount:105,noMistakeClearCount:100,totalCorrect:total*105,bestTime:1000,lastExamAt:iso,currentConsecutiveCorrectCount:total,consecutiveCorrectRecord:total*2}])),summary:{currentConsecutiveCorrectCount:total,consecutiveCorrectRecord:2*total},history:history(id),lastUpdated:iso},examBadges:{attempt:[day,day,day],clear:[day,day,day],perfect:[day,day,day]},examPhaseNotice:Object.fromEntries(ps.filter(p=>p!=='early').map(p=>[p,true])),unknown:{arbitrary:[1,null,{nested:true}]}};
}
const reset=(d,id,a,options={})=>S.resetActivity(typeof d==='string'?d:raw(d),a,{materialId:id,epoch:ne,generationVersion:1,problemSetId:'independent',...(a==='practice'?{verifiedRound:round(id)}:{}),...options});
let scopeCount=0,phaseCount=0,logicalFields=0,definitions=0;
for(const row of ids){const id=row[0],ps=phases(id),m=metadata(row),base=populated(id),original=raw(base);
 for(const activity of ['practice','exam'])t(id+' '+activity+' exact isolated reset contract',()=>{
  const other=ids.filter(x=>x!==row).map(x=>populated(x[0])),profile={mathlab_number:'9999',mathlab_nickname:'MathLAB MASTER',mathlab_handedness:'left'},untargeted=raw([other,profile]);
  const expected=clone(base);
  if(activity==='practice'){
   expected.practice={problems:{},totalCorrect:0,totalIncorrect:0,lastUpdated:null,resetEpoch:ne};
   expected.round={currentRound:round(id),roundRecords:[],lastUpdated:null,pendingRoundNumber:null};
   expected.badges=emptyBadges();definitions+=3;
  }else{
   expected.exam={schemaVersion:2,resetEpoch:ne,phases:Object.fromEntries(ps.map(p=>[p,emptyPhase()])),summary:emptyStreak(),history:null,lastUpdated:null};
   expected.examBadges=emptyExamBadges();definitions+=9;phaseCount+=ps.length;logicalFields+=8*ps.length+2;
  }
  expected.examPhaseNotice=Object.fromEntries(ps.filter(p=>p!=='early').map(p=>[p,false]));
  const next=reset(base,id,activity);A.deepEqual(next,expected);A.equal(raw(base),original);A.equal(raw([other,profile]),untargeted);
  const check=S.inspect(raw(next),{materialId:id,generationVersion:1,problemSetId:'independent'});A.equal(check[activity].writable,true);
  scopeCount++;
  const evaluate=d=>P.evaluate({metadata:m,raw:raw(d),member:'1234',storageWritable:true});
  const pre=evaluate(base),post=evaluate(next);
  if(activity==='exam'){A.equal(pre.allowed,true);A.equal(post.allowed,pre.allowed);A.equal(post.phase,pre.phase);}else{A.equal(post.allowed,false);A.equal(post.reason,'LOCKED');}
 });
 t(id+' old practice result AND stage advancement cannot survive practice epoch renewal',()=>{
  const next=reset(base,id,'practice'),opts={materialId:id,resetEpoch:pe,generationVersion:1,problemSetId:'independent',roundNumber:1,questionId:'q0',correct:true,materialIncorrectCount:0,now:iso,learningStageEnd:row[3]};
  A.throws(()=>R.preparePracticeCommit(raw(next),opts));A.throws(()=>R.prepareStageAdvance(raw(next),{...opts,currentStage:1,verifiedRound:round(id,2)}));
 });
 t(id+' old exam receipt/abort/notice cannot survive relevant epoch renewal',()=>{
  const e=reset(base,id,'exam'),p=reset(base,id,'practice'),phase=ps.at(-1),opts={materialId:id,phase,resetEpoch:ee,practiceEpoch:pe};
  A.equal(S.isSavedExam(raw(e),{materialId:id,examId:base.exam.history.examId,resetEpoch:ee}),false);
  A.throws(()=>P.prepareAbortCommit(raw(e),opts));A.throws(()=>P.prepareNoticeCommit(raw(e),opts));A.throws(()=>P.prepareNoticeCommit(raw(p),opts));
  A.throws(()=>R.prepareExamResult(raw(e),{materialId:id,resetEpoch:ee,result:{examId:base.exam.history.examId}}));
 });
 t(id+' all notice flags clear and prior session suppression invalidated by either scope',()=>{
  const session=P.createNoticeSession();for(const phase of ps.slice(1)){
   // Tested on acknowledged flag, then old-session confirmation, then new epoch.
   const old=clone(base);old.examPhaseNotice[phase]=false;
   A.equal(session.confirm({raw:raw(old),materialId:id,phase}),true);
   for(const a of ['exam','practice']){
    const next=reset(old,id,a);
    A.equal(next.examPhaseNotice[phase],false);
    const method=session.needed;
    A.equal(method({raw:raw(next),materialId:id,phase}),true);
   }
  }
 });
 t(id+' deterministic S1 request uses only material/version/stage/purpose',()=>{
  const expected={material:id,mode:'practice',phase:1,seed:'mathlab:'+id+':1:1:practice',count:100,previous:[]};
  A.deepEqual(G.practiceResetRequest(m),expected);A.deepEqual(G.practiceResetRequest(clone(m)),expected);
 });
}
t('all 16 scopes, 17 sections, 152 logical exam fields and 96 badges',()=>{A.equal(scopeCount,16);A.equal(phaseCount,17);A.equal(logicalFields,152);A.equal(definitions,96)});
const id='112204',base=populated(id);
for(const invalid of ['{','null','[]','42','"bad"',raw({...base,schemaVersion:9})])for(const a of ['practice','exam'])t('non-readable/unknown record protected '+a+' '+invalid.slice(0,20),()=>A.throws(()=>reset(invalid,id,a)));
for(const a of ['practice','exam']){
 t(a+' cannot reuse own or adjacent current epoch',()=>{for(const epoch of [pe,ee,'','bad'])A.throws(()=>reset(base,id,a,{epoch}));});
 t(a+' mixed legacy envelope preserves adjacent raw region',()=>{
  const old={practice:{old:'legacy'},round:{oldRound:1},badges:{oldBadge:true},exam:{history:'legacy'},examBadges:{legacy:true},examPhaseNotice:{late:true},unknown:base.unknown};
  const next=reset(old,id,a),keep=a==='practice'?['exam','examBadges']:['practice','round','badges'];
  for(const k of [...keep,'unknown'])A.deepEqual(next[k],old[k]);A.equal(next.schemaVersion,2);
  const chk=S.inspect(raw(next),{materialId:id,generationVersion:1,problemSetId:"independent"});A.equal(chk[a].writable,true);A.equal(chk[a==='practice'?'exam':'practice'].writable,false);
 });
}
t("strict reset and new record API present",()=>{A.equal(typeof S.prepareResetCommit,"function");A.equal(typeof S.prepareNewRecordCommit,"function")});
function verifiedSet(id){const m=metadata(ids.find(x=>x[0]===id));const {material,mode,phase,seed}=G.practiceResetRequest(m);return {material,mode,phase,seed,generationVersion:m.generationVersion,problemSetId:m.problemSetId,plan:{},questions:Object.values(round(id).questions)};}
function strictReset(d,id,a,options={}){
 A.equal(typeof S.prepareResetCommit,"function","strict reset API required");
 const r=typeof d==='string'?d:raw(d),x=typeof d==='string'?(()=>{try{return JSON.parse(d)}catch{return null}})():d;
 return S.prepareResetCommit(r,{materialId:id,activity:a,expectedRaw:r,member:'9999',expectedPracticeEpoch:x?.practice?.resetEpoch??null,expectedExamEpoch:x?.exam?.resetEpoch??null,metadata:metadata(ids.find(x=>x[0]===id)),...(a==='practice'?{verifiedSet:verifiedSet(id)}:{}),epoch:ne,...options});
}
for(const [badName,change] of [
 ['wrong phase',s=>({...s,phase:2})],['wrong mode',s=>({...s,mode:'exam'})],['wrong material',s=>({...s,material:'112101'})],['wrong seed',s=>({...s,seed:'wrong'})],['wrong generationVersion',s=>({...s,generationVersion:2})],['wrong problemSetId',s=>({...s,problemSetId:'other'})],['count99',s=>({...s,questions:s.questions.slice(0,99)})],['wrong answer',s=>({...s,questions:s.questions.map((q,i)=>i===0?{...q,answer:[100,1]}:q)})],['wrong number',s=>({...s,questions:s.questions.map((q,i)=>i===0?{...q,number:2}:q)})],['null',()=>null],['missing',()=>undefined]
])t('S1 invalid verifiedSet '+badName,()=>A.throws(()=>strictReset(base,id,'practice',{verifiedSet:change(verifiedSet(id))})));
for(const a of ['practice','exam']){
 for(const member of ['6113','1234','9998','9999 ','',null,9999])t(a+' requires exact teacher '+String(member),()=>A.throws(()=>strictReset(base,id,a,{member})));
 for(const [k,v] of [['expectedRaw','{}'],['expectedPracticeEpoch','f'.repeat(32)],['expectedExamEpoch','f'.repeat(32)],['metadata',metadata(ids[0])]])t(a+' stale or mismatched '+k,()=>A.throws(()=>strictReset(base,id,a,{[k]:v})));
 t(a+' successful gated candidate then same old expectedRaw rejects',()=>{
  const c=strictReset(base,id,a),n=JSON.parse(c.raw);A.equal(c.resetEpoch,ne);A.equal(n[a].resetEpoch,ne);A.deepEqual(n.unknown,base.unknown);
  A.throws(()=>strictReset(c.raw,id,a,{expectedRaw:raw(base)}));
 });
}
t('unknown nested exam schema protected by refusing either scope',()=>{
 const unknown=clone(base);unknown.exam.schemaVersion=999;const before=raw(unknown);
 for(const a of ['practice','exam'])A.throws(()=>strictReset(unknown,id,a));A.equal(raw(unknown),before);
});
for(const r of ids)for(const a of ['practice','exam'])t(r[0]+' '+a+' strict candidate preserves adjacent domains',()=>{
 const mid=r[0],old=populated(mid),c=strictReset(old,mid,a),next=JSON.parse(c.raw);
 const keep=a==='practice'?['exam','examBadges']:['practice','round','badges'];
 for(const k of [...keep,'unknown'])A.deepEqual(next[k],old[k]);
 const check=S.inspect(c.raw,{materialId:mid,generationVersion:1,problemSetId:'independent'});
 A.equal(check[a].writable,true);A.equal(next[a].resetEpoch,ne);
 if(a==='practice'){
  const z=next.round.currentRound;A.equal(z.roundNumber,1);A.equal(z.currentQuestionIndex,0);A.deepEqual(z.progress,{});A.equal(z.noMissClearCount,0);A.equal(z.clearCount,0);A.deepEqual(z.questionOrder.map(k=>z.questions[k]),verifiedSet(mid).questions);
 }else{A.deepEqual(next.exam.phases,Object.fromEntries(phases(mid).map(p=>[p,emptyPhase()])));A.deepEqual(next.exam.summary,emptyStreak());A.equal(next.exam.history,null);A.deepEqual(next.examBadges,emptyExamBadges());}
 A.deepEqual(next.examPhaseNotice,Object.fromEntries(phases(mid).slice(1).map(p=>[p,false])));
});
t('new empty record only on truly nonexistent key',()=>{
 const c=S.prepareNewRecordCommit(null,{materialId:id,practiceEpoch:pe,examEpoch:ee}),n=JSON.parse(c.raw);
 A.equal(n.practice.resetEpoch,pe);A.equal(n.exam.resetEpoch,ee);A.equal(n.round.currentRound,null);
 for(const r of ['{}','null','""','[]','{',raw(base)])A.throws(()=>S.prepareNewRecordCommit(r,{materialId:id,practiceEpoch:pe,examEpoch:ee}));
});
for(const a of ['practice','exam']){
 t(a+' reset preserves unknown top-level, adjacent nested, and shared notice extension',()=>{
  const old=clone(base);old.examPhaseNotice.extension={arbitrary:true};old.examPhaseNotice.early=true;
  const adjacent=a==='practice'?'exam':'practice';old[adjacent].unknownNested=[7,{x:'保全'}];
  const c=strictReset(old,id,a),next=JSON.parse(c.raw);A.deepEqual(next.unknown,old.unknown);A.deepEqual(next[adjacent],old[adjacent]);A.deepEqual(next.examPhaseNotice,{extension:{arbitrary:true},late:false});
 });
 t(a+' malformed, non-readable, unsupported regions cannot be reinterpreted',()=>{
  for(const r of ['{','null','[]','"x"',raw({...base,schemaVersion:0}),raw({...base,practice:null}),raw({...base,round:[]}),raw({...base,exam:'x'}),raw({...base,examBadges:3})])A.throws(()=>strictReset(r,id,a));
 });
 t(a+' versionless empty object resets only corresponding domain with fresh 128-bit entropy',()=>{
  let calls=0;const c=strictReset('{}',id,a,{epoch:undefined,randomBytes:n=>{A.equal(n,16);calls++;return new Uint8Array(16).fill(0x9d);}});
  A.equal(calls,1);A.equal(c.resetEpoch,'9d'.repeat(16));const d=JSON.parse(c.raw);A.equal(d[a].resetEpoch,c.resetEpoch);A.equal(Object.hasOwn(d,a==='exam'?'practice':'exam'),false);
 });
 t(a+' exact legacy mixed strict reset, only chosen scope becomes writable',()=>{
  const old={practice:{legacy:true},round:{old:1},badges:{old:true},exam:{legacy:true},examBadges:{old:true},examPhaseNotice:{late:true},unknown:{x:1}};
  const c=strictReset(old,id,a),n=JSON.parse(c.raw),keep=a==='practice'?['exam','examBadges']:['practice','round','badges'];
  for(const k of keep)A.deepEqual(n[k],old[k]);const chk=S.inspect(c.raw,{materialId:id,generationVersion:1,problemSetId:'independent'});
  A.equal(chk[a].writable,true);A.equal(chk[a==='practice'?'exam':'practice'].writable,false);
 });
}
t('exam reset rejects S1 payload: no needless generation or projection',()=>A.throws(()=>strictReset(base,id,'exam',{verifiedSet:verifiedSet(id)})));
t('strict practice refuses out-of-range ID and invalid epoch entropy',()=>{
 const set=verifiedSet(id);set.questions[0].id='79';A.throws(()=>strictReset(base,id,'practice',{verifiedSet:set}));
 for(const v of [new Uint8Array(15),new Array(16).fill(999)])A.throws(()=>strictReset(base,id,'practice',{epoch:undefined,randomBytes:()=>v}));
});
// A missing top-level version is legacy, never implicit authorization to
// promote a preserved opposite activity whose v2 marker would become valid.
for(const a of ['practice','exam']){
 t(a+' versionless envelope with opposite new marker must not promote other activity',()=>{
  const old=clone(base);delete old.schemaVersion;const before=raw(old);
  A.throws(()=>strictReset(old,id,a));A.equal(raw(old),before);
 });
 t(a+' versionless envelope may replace target new marker, opposite legacy remains unchanged',()=>{
  const old=clone(base);delete old.schemaVersion;
  if(a==='practice'){delete old.exam.schemaVersion;delete old.exam.resetEpoch;}else delete old.practice.resetEpoch;
  const preserved=a==='practice'?['exam','examBadges']:['practice','round','badges'];
  const c=strictReset(old,id,a),n=JSON.parse(c.raw);for(const k of preserved)A.deepEqual(n[k],old[k]);
  const chk=S.inspect(c.raw,{materialId:id,generationVersion:1,problemSetId:'independent'});A.equal(chk[a].writable,true);A.equal(chk[a==='practice'?'exam':'practice'].writable,false);
 });
}
const sources=Object.fromEntries(['mathlab_storage_schema.js','mathlab_generation_control.js','mathlab_generation_worker.js','mathlab_exam_policy.js','mathlab_records.js','mathlab.html','mathlab_storage_gate.js'].map(n=>[n,C.createHash('sha256').update(fs.readFileSync(__dirname+'/../mathlab/'+n)).digest('hex')]));
const res={total:cases.length,pass:cases.filter(x=>x.pass).length,fail:cases.filter(x=>!x.pass).length,scopeCount,phaseCount,logicalFields,definitions,sources,cases};
console.log(JSON.stringify({total:res.total,pass:res.pass,fail:res.fail,scopeCount,phaseCount,logicalFields,definitions}));
const i=process.argv.indexOf('--json');if(i>=0)fs.writeFileSync(process.argv[i+1],JSON.stringify(res,null,2)+'\n');
