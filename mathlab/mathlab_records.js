/* MathLAB record calculation and pure storage candidate construction.
 * Gate owns snapshot comparison, actual setItem/readback and retries.
 * No automatic reset, UI, generation, award notification, or external I/O.
 */
(function(root,factory){
 'use strict';
 const node=typeof module==='object'&&module.exports,api=factory(root,node?require('./mathlab_storage_schema.js'):root.MathLabStorageSchema);
 if(node)module.exports=api;else root.MathLabRecords=api;
})(typeof globalThis==='object'?globalThis:this,function(root,S){
 'use strict';
 const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k),plain=o=>!!o&&typeof o==='object'&&!Array.isArray(o)&&Object.getPrototypeOf(o)===Object.prototype;
 const uint=n=>Number.isSafeInteger(n)&&n>=0,clone=o=>JSON.parse(JSON.stringify(o));
 function inc(a,b){if(!uint(a)||!uint(b)||!uint(a+b))throw Error('COUNTER_OVERFLOW');return a+b;}
 function safeJSON(x,seen=new Set()){
  if(x===null||typeof x==='string'||typeof x==='boolean'||typeof x==='number'&&Number.isFinite(x))return true;
  if(!plain(x)&&!Array.isArray(x)||seen.has(x))return false;
  seen.add(x);
  const valid=Array.isArray(x)?Array.from({length:x.length},(_,i)=>own(x,i)&&safeJSON(x[i],seen)).every(Boolean):Object.values(x).every(v=>safeJSON(v,seen));
  seen.delete(x);return valid;
 }
 function inspectExam(raw,{materialId,phase}={}){
  const blank={valid:false,totals:null,bestTime:null,lastExamAt:null,averageCorrectCount:null,currentConsecutiveCorrectCount:null,consecutiveCorrectRecord:null,history:null,historyValid:false};
  try{
   const checked=S.inspect(raw,{materialId});
   if(!checked.exam.writable)return blank;
   const e=checked.view.exam,totals=clone(checked.exam.totals),phases=S.phasesFor(materialId);
   const latest=phases.map(p=>e.phases[p].lastExamAt).filter(x=>x!==null).sort((a,b)=>Date.parse(b)-Date.parse(a))[0]??null;
   return {valid:true,totals,bestTime:phases.includes(phase)?e.phases[phase].bestTime:null,lastExamAt:latest,
    averageCorrectCount:totals.examCount===0?null:totals.totalCorrect/totals.examCount,
    currentConsecutiveCorrectCount:e.summary.currentConsecutiveCorrectCount,consecutiveCorrectRecord:e.summary.consecutiveCorrectRecord,
    history:checked.exam.historyValid?clone(e.history):null,historyValid:checked.exam.historyValid};
  }catch{return blank;}
 }
 function detailOf(v,flags){
  if(!safeJSON(v)||!plain(v)||!Array.isArray(v.questions)||!Array.isArray(v.questionIdentities))throw Error('INVALID_FORMAL_OUTCOME');
  return {examId:v.examId,examDate:v.examDate,phase:v.phase,elapsedMs:v.elapsedMs,result:v.result,correctCount:v.correctCount,incorrectCount:v.incorrectCount,
   rowTimeoutCount:v.rowTimeoutCount,noMistakeQuestionCount:v.noMistakeQuestionCount,configVersion:v.configVersion,generationVersion:v.generationVersion,seed:v.seed,
   questionIdentities:clone(v.questionIdentities),questions:v.questions.map(({question:q,answers,started,finalCorrect})=>({
    question:q.type==='linear'?clone(q):{number:q.number,id:q.id,terms:clone(q.terms),ops:clone(q.ops),attrs:clone(q.attrs),answer:clone(q.answer)},
    answers:answers.map(({kind,value,result,stage})=>({kind,value,result,stage})),started,finalCorrect
   })),consecutiveCorrectCount:v.consecutiveCorrectCount,newBestTime:flags.newBestTime,newStreak:flags.newStreak,...(v.questions[0]?.question?.type==='linear'?{problemSetId:v.problemSetId,examSettings:clone(v.examSettings)}:{})};
 }
 // Recalculate streaks from the old verified record and actual question
 // events, including the *maximum attained before* a later interruption.
 function replay(detail,phase,material){
  const streaks={phase:{current:phase.currentConsecutiveCorrectCount,max:phase.consecutiveCorrectRecord},
   material:{current:material.currentConsecutiveCorrectCount,max:material.consecutiveCorrectRecord}};
  for(const q of detail.questions)for(const a of q.answers){
   for(const s of Object.values(streaks)){
    if(a.result==='correct'){s.current=inc(s.current,1);s.max=Math.max(s.max,s.current);}
    else if(['incorrect','rowTimeout','unsubmitted'].includes(a.result))s.current=0;
   }
  }
  if(detail.result==='timeUp')for(const s of Object.values(streaks))s.current=0;
  return streaks;
 }
 function prepareExamResult(latestRaw,{materialId,resetEpoch,result,badgeEvaluator}={}){
  const before=S.inspect(latestRaw,{materialId});
  if(!before.exam.writable||before.data.exam.resetEpoch!==resetEpoch)throw Error('EXAM_INCOMPATIBLE');
  if(!plain(result))throw Error('INVALID_FORMAL_OUTCOME');
  if(S.isSavedExam(latestRaw,{materialId,examId:result.examId,resetEpoch})){
   const h=clone(before.data.exam.history);
   return {raw:latestRaw,skip:true,alreadySaved:true,detail:h,awards:[],stats:{...inspectExam(latestRaw,{materialId,phase:h.phase}),newBestTime:h.newBestTime,newStreak:h.newStreak},newBestTime:h.newBestTime,newStreak:h.newStreak};
  }
  if(before.data.exam.history?.examId===result.examId)throw Error('EXAM_RECEIPT_UNCERTAIN');
  const candidate=clone(before.view),exam=candidate.exam,phase=exam.phases[result.phase],overall=exam.summary;
  if(!phase||!S.phasesFor(materialId).includes(result.phase)||!S.validTime(result.examDate))throw Error('INVALID_FORMAL_OUTCOME');
  const clear=result.result==='clear',perfect=clear&&result.incorrectCount===0&&result.rowTimeoutCount===0;
  if(result.clear!==clear||result.perfect!==perfect)throw Error('TERMINAL_FLAGS');
  const newBestTime=perfect&&(phase.bestTime===null||result.elapsedMs<phase.bestTime);
  let detail=detailOf(result,{newBestTime,newStreak:false});
  if(!uint(detail.generationVersion)||detail.generationVersion===0||!S.validHistory(detail,materialId)||detail.questions.some(x=>Number(x.question.id)>=S.MATERIALS[materialId].idCount||x.answers.some(a=>a.kind==='judge'&&a.result!=='ignored'&&!a.value.trim())))throw Error('INVALID_FORMAL_DETAIL');
  const streaks=replay(detail,phase,overall);
  if(!plain(result.streaks)||['phase','material'].some(k=>!plain(result.streaks[k])||result.streaks[k].current!==streaks[k].current||result.streaks[k].max!==streaks[k].max)||result.consecutiveCorrectCount!==streaks.material.current)throw Error('TERMINAL_STREAK_MISMATCH');
  detail.newStreak=streaks.material.max>overall.consecutiveCorrectRecord;
  if(phase.lastExamAt!==null&&Date.parse(detail.examDate)<Date.parse(phase.lastExamAt))throw Error('EXAM_DATE_REGRESSION');
  phase.examCount=inc(phase.examCount,1);phase.clearCount=inc(phase.clearCount,Number(clear));phase.noMistakeClearCount=inc(phase.noMistakeClearCount,Number(perfect));phase.totalCorrect=inc(phase.totalCorrect,detail.correctCount);
  if(newBestTime)phase.bestTime=detail.elapsedMs;
  phase.lastExamAt=detail.examDate;phase.currentConsecutiveCorrectCount=streaks.phase.current;phase.consecutiveCorrectRecord=streaks.phase.max;
  overall.currentConsecutiveCorrectCount=streaks.material.current;overall.consecutiveCorrectRecord=streaks.material.max;
  exam.history=detail;exam.lastUpdated=detail.examDate;
  // The new award evaluator is a pure part of the one formal save candidate.
  // Explicit null remains available for preceding-stage synthetic contracts.
  const evaluator=badgeEvaluator===undefined?(root.MathLabExamBadges?.evaluate??(typeof module==='object'&&module.exports?require('./mathlab_exam_badges.js').evaluate:null)):badgeEvaluator;
  let awards=[];
  if(evaluator!==null){
   if(typeof evaluator!=='function')throw Error('BADGE_EVALUATOR');
   const now=new Date(Date.parse(detail.examDate)+9*3600000).toISOString().slice(0,10);
   const award=evaluator(clone(candidate),{previous:clone(before.view),now,materialId});
   if(!plain(award)||!plain(award.examBadges)||!Array.isArray(award.awards)||!safeJSON(award))throw Error('BADGE_EVALUATOR');
   const newSlots=[];
   for(const series of ['attempt','clear','perfect']){
    const arr=award.examBadges[series],prior=before.view.examBadges[series];
    if(!Array.isArray(arr)||arr.length!==3)throw Error('BADGE_EVALUATOR');
    for(let i=0;i<3;i++)if(prior[i]===null&&arr[i]!==null)newSlots.push({series,i,date:arr[i]});
   }
   if(newSlots.length!==award.awards.length||newSlots.some(({series,i,date},j)=>{
    const a=award.awards[j],id='sigma'+(i+1);
    return !plain(a)||a.series!==series||a.id!==id||a.earnedDate!==date||date!==now||a.threshold!==[10,50,100][i]||
     a.rank!==['ΣⅠ','ΣⅡ','ΣⅢ'][i]||a.label!=={attempt:'受検',clear:'クリア',perfect:'ノーミス'}[series]||a.image!=='images/badges/exam/'+series+'_'+id+'.svg';
   }))throw Error('BADGE_AWARD_MISMATCH');
   candidate.examBadges=award.examBadges;awards=clone(award.awards);
  }
  const out=S.prepareExamCommit(latestRaw,{materialId,resetEpoch,examId:detail.examId,exam,examBadges:candidate.examBadges});
  return {...out,detail:clone(detail),awards,stats:{...inspectExam(out.raw,{materialId,phase:detail.phase}),newBestTime:detail.newBestTime,newStreak:detail.newStreak},newBestTime:detail.newBestTime,newStreak:detail.newStreak};
 }
 function checkedPractice(raw,{materialId,resetEpoch,generationVersion,problemSetId}){
  const x=S.inspect(raw,{materialId,generationVersion,problemSetId});
  if(!x.practice.writable||x.data.practice.resetEpoch!==resetEpoch)throw Error('PRACTICE_INCOMPATIBLE');
  const d=clone(x.data),current=d.round.currentRound?.roundNumber??0;
  if(current===0&&d.round.roundRecords.length||d.round.roundRecords.some(r=>r.roundNumber>current))throw Error('PRACTICE_COMPLETION_HISTORY');
  for(let n=1;n<current;n++)if(!formalRecord(d.round.roundRecords.find(r=>r.roundNumber===n)))throw Error('PRACTICE_COMPLETION_HISTORY');
  return d;
 }
 const latestStar=p=>p?.isCleared===true&&(own(p,'latestClearNoMiss')?p.latestClearNoMiss===true:!p.hasFirstAttemptMistake);
 function stageCounts(round){
  const cleared=round.questionOrder.filter(id=>round.progress[id]?.isCleared===true);
  const stars=cleared.filter(id=>latestStar(round.progress[id])).length;
  return {starCount:stars,clearCount:cleared.length,missClearCount:cleared.length-stars};
 }
 function formalRecord(r){return !!r&&uint(r.noMissClearCount)&&uint(r.clearCount)&&r.noMissClearCount+r.clearCount===100&&S.validTime(r.completedAt);}
 function completionProof(data,round){
  const r=data.round.roundRecords.find(x=>x.roundNumber===round.roundNumber);
  return formalRecord(r)?r.completedAt:S.validTime(round.completedAt)?round.completedAt:null;
 }
 function stampComplete(data,round,now,{transition=false}={}){
  if(stageCounts(round).starCount!==100)return false;
  const record=data.round.roundRecords.find(x=>x.roundNumber===round.roundNumber),proof=completionProof(data,round);
  if(!proof&&!transition)return false; // no invented historical completion
  const completedAt=proof??now;
  // Initial achievement counts remain the permanent history; latest stars
  // are a separate display/progression/badge derivation (§1.3).
  if(!formalRecord(record)){
   if(record){record.noMissClearCount=round.noMissClearCount;record.clearCount=round.clearCount;record.completedAt=completedAt;}
   else data.round.roundRecords.push({roundNumber:round.roundNumber,noMissClearCount:round.noMissClearCount,clearCount:round.clearCount,completedAt});
  }
  round.completedAt=completedAt;return proof===null&&transition;
 }
 function verifyPracticeOutput(data,opts){
  const raw=JSON.stringify(data);
  if(!S.inspect(raw,opts).practice.writable)throw Error('PRACTICE_CANDIDATE_INVALID');
  return raw;
 }
 function preparePracticeCommit(latestRaw,opts={}){
  const {materialId,resetEpoch,generationVersion,problemSetId,roundNumber,questionId,correct,materialIncorrectCount,retryingClear=false,notebookEntries=[],now,learningStageEnd,badgeEvaluator}=opts;
  const data=checkedPractice(latestRaw,opts),round=data.round.currentRound;
  if(!round||round.roundNumber!==roundNumber||!round.questionOrder.includes(questionId)||typeof correct!=='boolean'||!uint(materialIncorrectCount)||typeof retryingClear!=='boolean'||!S.validTime(now)||!Array.isArray(notebookEntries)||!safeJSON(notebookEntries)||!correct&&materialIncorrectCount===0)throw Error('PRACTICE_INPUT');
  const api=root.MathLabBadges,prior=round.progress[questionId]??{hasFirstAttemptMistake:false,isCleared:false};
  if(retryingClear!==prior.isCleared)throw Error('PRACTICE_RETRY_CONTEXT');
  if(latestStar(prior))throw Error('PRACTICE_ALREADY_STAR'); // ★ is review-only
  const prevCounts=stageCounts(round),before=api?.inspect?.(data,learningStageEnd);
  const next={...prior,hasFirstAttemptMistake:prior.hasFirstAttemptMistake,isCleared:prior.isCleared,latestClearNoMiss:latestStar(prior)};
  if(!correct){
   // A repeat of an already completed question does not rewrite its first
   // attempt or previous *completed* result while the retry is in progress.
   if(!prior.isCleared){next.hasFirstAttemptMistake=true;next.latestClearNoMiss=false;}
  }else{
   next.isCleared=true;
   if(!prior.isCleared&&materialIncorrectCount>0)next.hasFirstAttemptMistake=true;
   next.latestClearNoMiss=materialIncorrectCount===0&&(retryingClear||!prior.hasFirstAttemptMistake);
   next.notebookEntries=clone(notebookEntries);
  }
  round.progress[questionId]=next;
  const counts=stageCounts(round),first=round.questionOrder.filter(id=>round.progress[id]?.isCleared===true&&!round.progress[id].hasFirstAttemptMistake).length;round.noMissClearCount=first;round.clearCount=counts.clearCount-first;
  const key=String(roundNumber)+':'+questionId;
  const status=next.isCleared?(next.hasFirstAttemptMistake?'clear':'noMissClear'):(next.hasFirstAttemptMistake?'attempted':'untouched');
  data.practice.problems[key]={...data.practice.problems[key],status};
  const field=correct?'totalCorrect':'totalIncorrect';data.practice[field]=inc(data.practice[field],1);
  data.practice.lastUpdated=now;data.round.lastUpdated=now;
  const newlyCompleted=stampComplete(data,round,now,{transition:prevCounts.starCount<100&&counts.starCount===100}),completedStage=counts.starCount===100&&completionProof(data,round)?roundNumber:null;
  let award=null;
  const evaluator=badgeEvaluator===undefined?api?.evaluate:badgeEvaluator;
  if(correct&&before?.valid&&typeof evaluator==='function'){
   const a=evaluator(clone(data),learningStageEnd,{mode:'progress',previousStarCount:before.starCount,now});
   if(!plain(a)||!plain(a.badges)||!safeJSON(a))throw Error('PRACTICE_BADGE_CANDIDATE');
   if(a.writable===true&&a.changed===true){
    for(const k of ['learning','proficiency','mastery'])if(data.badges[k]===null&&a.badges[k]!==null)data.badges[k]=clone(a.badges[k]);
    award=clone(a);
   }
  }
  return {raw:verifyPracticeOutput(data,opts),award,completedStage,newlyCompleted,counts};
 }
 function prepareStageAdvance(latestRaw,opts={}){
  const {currentStage,verifiedRound,now}=opts,data=checkedPractice(latestRaw,opts),round=data.round.currentRound;
  if(!uint(currentStage)||currentStage<1||currentStage>=5||round?.roundNumber!==currentStage||stageCounts(round).starCount!==100||!completionProof(data,round)||!S.validTime(now)||!plain(verifiedRound)||verifiedRound.roundNumber!==currentStage+1||!plain(verifiedRound.progress)||Object.keys(verifiedRound.progress).length||verifiedRound.currentQuestionIndex!==0||verifiedRound.noMissClearCount!==0||verifiedRound.clearCount!==0||verifiedRound.completedAt!=null||verifiedRound.completedDate!=null||!safeJSON(verifiedRound))throw Error('STAGE_ADVANCE_INPUT');
  stampComplete(data,round,now);
  // Delete only known current-stage problem entries; no old/unknown fields
  // outside the completed stage are removed. The permanent summary is kept.
  for(const id of round.questionOrder)delete data.practice.problems[String(currentStage)+':'+id];
  data.round.currentRound=clone(verifiedRound);data.round.pendingRoundNumber=null;data.round.lastUpdated=now;
  return {raw:verifyPracticeOutput(data,opts)};
 }
 return Object.freeze({inspectExam,prepareExamResult,preparePracticeCommit,prepareStageAdvance});
});
