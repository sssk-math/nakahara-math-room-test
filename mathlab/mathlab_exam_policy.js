/* MathLAB shared exam eligibility, phase notice and abort candidate policy.
 * Pure candidates: no LocalStorage writes, grading, aggregation or UI.
 */
(function(root,factory){
 'use strict';
 const node=typeof module==='object'&&module.exports;
 const api=factory(root,node?require('./mathlab_engine.js'):root.MathLABEngine,node?require('./mathlab_storage_schema.js'):root.MathLabStorageSchema);
 if(node)module.exports=api;else root.MathLabExamPolicy=api;
})(typeof globalThis==='object'?globalThis:this,function(root,E,S){
 'use strict';
 const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k),uint=n=>Number.isSafeInteger(n)&&n>=0;
 // Metadata is the authoritative material registration. Reuse the existing
 // storage-schema shape for supported phase/count compatibility; do not
 // duplicate educational transition, time or material configuration tables.
 function configurationValid(metadata,expected){
  if(!E?.metadataValid(metadata)||!metadata.supportsExam||!own(S.MATERIALS,metadata.materialId))return false;
  const shape=S.MATERIALS[metadata.materialId],actual=metadata.examConfig;
  if((metadata.questionType??"numeric")!==(shape.questionType??"numeric")||
     metadata.questionType==="linear"&&metadata.idCount!==shape.idCount||
     actual.phases.length!==shape.phases.length||!actual.phases.every((p,i)=>p===shape.phases[i]))return false;
  return actual.phases.every(phase=>{
   const cfg=E.resolveExamConfig(metadata,phase);
   const stored=S.settingsFor(metadata.materialId,phase);
   return cfg&&cfg.questionCount===S.questionCountFor(metadata.materialId,phase)&&
    (stored?.rowTimeSeconds===undefined||cfg.rowTimeSeconds===stored.rowTimeSeconds);
  })&&(expected===undefined||E.metadataMatchesExpected(metadata,expected));
 }
 const zeroCounts=()=>({stage:1,starCount:0,clearCount:0,missClearCount:0,total:100,requiredStarCount:80,remainingStarCount:80,remainingClearCount:100});
 const reportCounts=c=>({...c,requiredStarCount:80,remainingStarCount:Math.max(0,80-c.starCount),remainingClearCount:100-c.clearCount});
 function completedRecord(r){
  // Past counters are first-attempt results; a completion date and all 100
  // cleared prove formal completion, including later ☆ -> ★ retries.
  return !!r&&uint(r.noMissClearCount)&&uint(r.clearCount)&&r.noMissClearCount+r.clearCount===100&&S.validTime(r.completedAt);
 }
 function progress(data){
  const access=root.MathLabAccess;
  if(typeof access?.stageCounts!=='function')throw Error('ACCESS_UNAVAILABLE');
  const round=data.round.currentRound,records=data.round.roundRecords;
  const current=round?.roundNumber??0;
  if(round&&Object.values(round.progress).some(p=>p.isCleared!==true&&p.latestClearNoMiss===true))throw Error('PROGRESS_COUNTS');
  // stageCounts intentionally derives earlier stages from stage advancement.
  // Require every underlying past formal record; advancement alone is not proof.
  if(current===0&&records.length)throw Error('COMPLETION_HISTORY');
  for(let n=1;n<current;n++)if(!completedRecord(records.find(r=>r.roundNumber===n)))throw Error('COMPLETION_HISTORY');
  if(records.some(r=>r.roundNumber>current))throw Error('COMPLETION_HISTORY');
  const stages=Array.from({length:5},(_,i)=>access.stageCounts(data,i+1));
  if(stages.some((x,i)=>x.stage!==i+1||!uint(x.starCount)||!uint(x.clearCount)||x.starCount>x.clearCount||x.clearCount>100))throw Error('PROGRESS_COUNTS');
  const cumulativeStars=stages.reduce((sum,s)=>sum+s.starCount,0);
  const formalStages=stages.filter(s=>s.stage<current&&completedRecord(records.find(r=>r.roundNumber===s.stage))||
   s.stage===current&&s.starCount===100&&s.clearCount===100&&(S.validTime(round.completedAt)||completedRecord(records.find(r=>r.roundNumber===s.stage)))).map(s=>s.stage);
  return {counts:reportCounts(stages[0]),cumulativeStars,formalStages};
 }
 function evaluate({metadata,raw,member,teacherPhase=null,storageWritable=true}={}){
  const base={allowed:false,reason:'INVALID_SETTINGS',phase:null,teacher:member==='9999',phases:[],counts:zeroCounts(),cumulativeStars:null,formalStages:[],requiresSelection:false};
  if(!configurationValid(metadata))return base;
  const phases=[...metadata.examConfig.phases],result={...base,phases};
  if(!root.MathLabAccess?.validMember(member))return {...result,reason:'UNREGISTERED'};
  if(storageWritable!==true)return {...result,reason:'STORAGE_RESTRICTED'};
  const checked=S.inspect(raw,{materialId:metadata.materialId,generationVersion:metadata.generationVersion,problemSetId:metadata.problemSetId});
  if(!checked.exam.writable)return {...result,reason:'EXAM_INCOMPATIBLE'};
  // Teacher bypasses practice achievement only. A separate old practice area
  // does not invalidate an independently compatible exam area (9.1).
  if(result.teacher){
   if(teacherPhase===null)return {...result,allowed:true,reason:'TEACHER',requiresSelection:true};
   return phases.includes(teacherPhase)?{...result,allowed:true,reason:'TEACHER',phase:teacherPhase}:{...result,reason:'INVALID_PHASE'};
  }
  if(!checked.practice.writable)return {...result,reason:'PRACTICE_INCOMPATIBLE'};
  let p;try{p=progress(checked.data);}catch{return {...result,reason:'PROGRESS_INVALID'};}
  const detail={...result,...p};
  if(p.counts.clearCount!==100||p.counts.starCount<80)return {...detail,reason:'LOCKED'};
  let phase='early';
  for(const t of metadata.examConfig.transitions){if(p.formalStages.includes(t.completedStage)&&p.cumulativeStars>=t.cumulativeStars)phase=t.phase;else break;}
  // A student's phase cannot be selected by the caller.
  if(teacherPhase!==null&&teacherPhase!==phase)return {...detail,reason:'INVALID_PHASE'};
  return {...detail,allowed:true,reason:'ALLOWED',phase};
 }
 function identity(raw,materialId,phase){
  if(!own(S.MATERIALS,materialId)||!S.phasesFor(materialId).includes(phase))throw Error('INVALID_PHASE');
  const checked=S.inspect(raw,{materialId});
  if(!checked.exam.writable)throw Error('EXAM_INCOMPATIBLE');
  const data=checked.data;
  return {data,checked,examEpoch:data.exam.resetEpoch,practiceEpoch:data.practice?.resetEpoch??null};
 }
 function createNoticeSession(){
  const confirmations=new Map();
  function entry(args){
   if(args.phase==='early')return null;
   const x=identity(args.raw,args.materialId,args.phase);
   const signature=JSON.stringify([x.examEpoch,x.practiceEpoch]);
   let state=confirmations.get(args.materialId);
   if(!state||state.signature!==signature){state={signature,phases:new Set()};confirmations.set(args.materialId,state);}
   return {state,data:x.data};
  }
  return Object.freeze({
   needed(args){try{const e=entry(args);return !!e&&e.data.examPhaseNotice[args.phase]!==true&&!e.state.phases.has(args.phase);}catch{return false;}},
   // Call only in response to the notice's explicit OK; save success is
   // independent. A failed/unconfirmed persistence must not block this session.
   confirm(args){try{const e=entry(args);if(!e)return false;e.state.phases.add(args.phase);return true;}catch{return false;}},
   reset(materialId){confirmations.delete(materialId);}
  });
 }
 function prepareNoticeCommit(latestRaw,{materialId,phase,resetEpoch,practiceEpoch}={}){
  const {data,examEpoch,practiceEpoch:actualPractice}=identity(latestRaw,materialId,phase);
  if(phase==='early')throw Error('INVALID_PHASE');
  if(examEpoch!==resetEpoch||actualPractice!==practiceEpoch)throw Error('STALE_EPOCH');
  if(data.examPhaseNotice[phase]===true)return {raw:latestRaw,skip:true};
  // Only the acknowledged flag itself. No unrelated correction, timestamp,
  // counter, badge, exam history or practice data can be changed here.
  data.examPhaseNotice[phase]=true;
  return {raw:JSON.stringify(data)};
 }
 function prepareAbortCommit(latestRaw,{materialId,phase,resetEpoch}={}){
  const {data,examEpoch,checked}=identity(latestRaw,materialId,phase);
  if(examEpoch!==resetEpoch)throw Error('STALE_EPOCH');
  let changed=false;
  const pathKey='currentConsecutiveCorrectCount';
  for(const [obj,path] of [[data.exam.phases[phase],['exam','phases',phase,pathKey]],[data.exam.summary,['exam','summary',pathKey]]]){
   const corrected=checked.corrections.some(c=>JSON.stringify(c.path)===JSON.stringify(path));
   if(!corrected&&uint(obj[pathKey])&&obj[pathKey]>0){obj[pathKey]=0;changed=true;}
  }
  // Inspect corrections are display-only, never source data for these
  // exceptional writes. The gate must compare the original frozen snapshot.
  return changed?{raw:JSON.stringify(data)}:{raw:latestRaw,skip:true};
 }
 return Object.freeze({configurationValid,evaluate,createNoticeSession,prepareNoticeCommit,prepareAbortCommit});
});
