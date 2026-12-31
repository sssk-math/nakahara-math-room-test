/* MathLAB storage schema v2. Pure parsing/validation/candidate construction.
 * No LocalStorage reads/writes, UI updates, record migration or awards.
 */
(function(root,factory){
 'use strict';const api=factory(root);
 if(typeof module==='object'&&module.exports)module.exports=api;
 else root.MathLabStorageSchema=api;
})(typeof globalThis==='object'?globalThis:this,function(root){
 'use strict';
 const SCHEMA_VERSION=2;
 // Approved common phase/question/ID data (17 phases); no material-specific branches.
 const LEGACY_MATERIALS=Object.freeze(Object.fromEntries([
 ['112101',10,4,['early','late']],['112102',10,4,['early','late']],['112103',8,9,['early','late']],['112104',6,34,['early','late']],
 ['112201',10,19,['early','late']],['112202',8,10,['early','middle','late']],['112203',6,10,['early','late']],['112204',6,79,['early','late']]
 ].map(([id,questionCount,idCount,phases])=>[id,Object.freeze({questionCount,idCount,phases:Object.freeze(phases)})])));
 const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
 const plain=v=>!!v&&typeof v==='object'&&!Array.isArray(v)&&Object.getPrototypeOf(v)===Object.prototype;
 const uint=v=>Number.isSafeInteger(v)&&v>=0;
 const epochOK=v=>typeof v==='string'&&/^[0-9a-f]{32}$/.test(v);
 const registered=Object.create(null);
 const materials=()=>Object.freeze({...LEGACY_MATERIALS,...registered});
 const shapeFor=id=>own(LEGACY_MATERIALS,id)?LEGACY_MATERIALS[id]:registered[id];
 const idOK=v=>typeof v==='string'&&!!shapeFor(v);
 const engine=()=>root.MathLABEngine??(typeof require==='function'?require('./mathlab_engine.js'):null);
 const settingsKeys=['phase','questionCount','rowTimeSeconds','totalTimeSeconds','lpLimit','tpLimit','rowTimeoutMode'];
 const snapshotSettings=(e,phase)=>Object.freeze({phase,questionCount:e.questionCount,rowTimeSeconds:e.rowTimeSeconds,totalTimeSeconds:e.totalTimeSeconds,lpLimit:e.lpLimit,tpLimit:e.tpLimit,rowTimeoutMode:e.rowTimeoutMode});
 function registerMaterial(m){
   try{
     if(!plain(m)||m.questionType!=='linear'||own(LEGACY_MATERIALS,m.materialId)||!/^\d{6}$/.test(m.materialId)||!uint(m.idCount)||!m.idCount||!engine()?.metadataValid(m)||!m.supportsExam)return false;
     const phases=Object.freeze([...m.examConfig.phases]);
     const phaseSettings=Object.freeze(Object.fromEntries(phases.map(p=>{
       const e=engine().resolveExamConfig(m,p);
       if(!e)throw Error('INVALID_PHASE');
       return [p,snapshotSettings(e,p)];
     })));
     const entry=Object.freeze({questionType:'linear',idCount:m.idCount,phases,phaseSettings});
     if(registered[m.materialId])return JSON.stringify(registered[m.materialId])===JSON.stringify(entry);
     registered[m.materialId]=entry;return true;
   }catch{return false;}
 }
 function settingsFor(id,phase){
   const m=shapeFor(id);
   if(!m?.phases.includes(phase))return null;
   return m.questionType==='linear'?m.phaseSettings[phase]:Object.freeze({questionCount:m.questionCount});
 }
 const questionCountFor=(id,phase)=>settingsFor(id,phase)?.questionCount??null;
 const clone=v=>JSON.parse(JSON.stringify(v));
 const phasesFor=id=>{if(!idOK(id))throw TypeError('invalid materialId');return [...shapeFor(id).phases]};
 function keyFor(materialId,test=false){if(!idOK(materialId)||typeof test!=='boolean')throw TypeError('invalid material key');return (test?'mathlab_test_':'mathlab_')+materialId;}
 function hexEpoch(randomBytes){
   let bytes;
   if(randomBytes)bytes=randomBytes(16);
   else if(root.crypto&&typeof root.crypto.getRandomValues==='function')bytes=root.crypto.getRandomValues(new Uint8Array(16));
   else if(typeof require==='function')bytes=require('node:crypto').randomBytes(16);
   else throw Error('secure randomness unavailable');
   if(!bytes||bytes.length!==16||!Array.from(bytes).every(v=>Number.isInteger(v)&&v>=0&&v<=255))throw Error('invalid epoch entropy');
   return Array.from(bytes,v=>v.toString(16).padStart(2,'0')).join('');
 }
 const pickEpoch=(provided,randomBytes)=>{const v=provided===undefined?hexEpoch(randomBytes):provided;if(!epochOK(v))throw TypeError('invalid resetEpoch');return v};
 const summary=()=>({examCount:0,clearCount:0,noMistakeClearCount:0,totalCorrect:0,bestTime:null,lastExamAt:null,currentConsecutiveCorrectCount:0,consecutiveCorrectRecord:0});
 const streak=()=>({currentConsecutiveCorrectCount:0,consecutiveCorrectRecord:0});
 const badges=()=>({learning:null,proficiency:null,mastery:null});
 const examBadges=()=>({attempt:[null,null,null],clear:[null,null,null],perfect:[null,null,null]});
 const notice=id=>Object.fromEntries(phasesFor(id).filter(p=>p!=='early').map(p=>[p,false]));
 const practice=epoch=>({problems:{},totalCorrect:0,totalIncorrect:0,lastUpdated:null,resetEpoch:epoch});
 const round=()=>({currentRound:null,roundRecords:[],lastUpdated:null,pendingRoundNumber:null});
 const exam=(id,epoch)=>({schemaVersion:2,resetEpoch:epoch,phases:Object.fromEntries(phasesFor(id).map(p=>[p,summary()])),summary:streak(),history:null,lastUpdated:null});
 function newRecord({materialId,practiceEpoch,examEpoch,randomBytes}={}){
   if(!idOK(materialId))throw TypeError('invalid materialId');
   const pe=pickEpoch(practiceEpoch,randomBytes),ee=pickEpoch(examEpoch,randomBytes);
   // A duplicated random epoch is not a valid pair of independent initializations.
   if(pe===ee)throw Error('resetEpoch collision');
   return {schemaVersion:2,practice:practice(pe),round:round(),badges:badges(),exam:exam(materialId,ee),examBadges:examBadges(),examPhaseNotice:notice(materialId)};
 }
 function validDay(v){
   if(typeof v!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(v))return false;
   const [y,m,d]=v.split('-').map(Number);if(y<1||m<1||m>12||d<1)return false;
   const leap=y%4===0&&(y%100!==0||y%400===0),days=[31,leap?29:28,31,30,31,30,31,31,30,31,30,31];
   return d<=days[m-1];
 }
 function validTime(v){
   if(typeof v!=='string')return false;
   const m=v.match(/^(\d{4}-\d{2}-\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.\d{1,3})?(Z|[+-]\d{2}:\d{2})$/);
   if(!m||!validDay(m[1])||+m[2]>23||+m[3]>59||+m[4]>59)return false;
   const z=m[5];if(z!=='Z'&&(+z.slice(1,3)>23||+z.slice(4)>59))return false;
   return Number.isFinite(Date.parse(v));
 }
 const nullTime=v=>v===null||validTime(v);
 function gcd(a,b){a=a<0n?-a:a;b=b<0n?-b:b;while(b){const r=a%b;a=b;b=r;}return a;}
 function validPair(v){return Array.isArray(v)&&v.length===2&&Number.isSafeInteger(v[0])&&Number.isSafeInteger(v[1])&&v[1]>0&&gcd(BigInt(v[0]),BigInt(v[1]))===1n;}
 function validQuestion(q,number,id){
   if(shapeFor(id)?.questionType==='linear'){
     return plain(q)&&q.type==='linear'&&q.number===number&&uint(Number(q.id))&&Number(q.id)<shapeFor(id).idCount&&engine()?.question(q)===true&&engine()?.exact(q)===true;
   }
   if(q?.type!==undefined)return false;
   if(!plain(q)||q.number!==number||typeof q.id!=='string'||!/^(0|[1-9]\d*)$/.test(q.id)||!uint(Number(q.id))||!Array.isArray(q.terms)||q.terms.length<1||!q.terms.every(validPair)||!Array.isArray(q.ops)||!plain(q.attrs)||!validPair(q.answer))return false;
   const recip=q.terms.length===1&&q.ops.length===1&&q.ops[0]==='recip';
   if(!recip&&(q.terms.length<2||q.ops.length!==q.terms.length-1||!(q.ops.every(x=>['+','-'].includes(x))||q.ops.every(x=>['*','/'].includes(x)))))return false;
   let [n,d]=q.terms[0].map(BigInt);
   if(recip){[n,d]=[d,n];}
   else for(let i=0;i<q.ops.length;i++){
     const [a,b]=q.terms[i+1].map(BigInt);
     switch(q.ops[i]){case '+':n=n*b+a*d;d*=b;break;case '-':n=n*b-a*d;d*=b;break;case '*':n*=a;d*=b;break;case '/':n*=b;d*=a;break;}
     if(!d)return false;const g=gcd(n,d);n/=g;d/=g;
   }
   return d!==0n&&n*BigInt(q.answer[1])===d*BigInt(q.answer[0]);
 }
 const statuses=new Set(['untouched','attempted','clear','noMissClear']);
 function validateRound(r,opts){
   if(!plain(r)||!Array.isArray(r.roundRecords)||!nullTime(r.lastUpdated)||!(r.pendingRoundNumber===null||Number.isInteger(r.pendingRoundNumber)&&r.pendingRoundNumber>=1&&r.pendingRoundNumber<=5)||!own(r,'currentRound'))return 'ROUND_STRUCTURE';
   const seen=new Set();
   for(const x of r.roundRecords){
     if(!plain(x)||!Number.isInteger(x.roundNumber)||x.roundNumber<1||x.roundNumber>5||seen.has(x.roundNumber)||!uint(x.noMissClearCount)||!uint(x.clearCount)||x.noMissClearCount+x.clearCount>100||!nullTime(x.completedAt))return 'ROUND_RECORD';
     seen.add(x.roundNumber);
   }
   const q=r.currentRound;
   if(q===null)return null;
   if(!plain(q)||!Number.isInteger(q.roundNumber)||q.roundNumber<1||q.roundNumber>5||!uint(q.generationVersion)||typeof q.problemSetId!=='string'||!q.problemSetId)return 'ROUND_STRUCTURE';
   if(opts.requireCompatibility&&(!uint(opts.generationVersion)||typeof opts.problemSetId!=='string'||!opts.problemSetId))return 'GENERATION_EXPECTATION_MISSING';
   if(opts.generationVersion!==undefined&&q.generationVersion!==opts.generationVersion||opts.problemSetId!==undefined&&q.problemSetId!==opts.problemSetId)return 'GENERATION_INCOMPATIBLE';
   if(!Array.isArray(q.questionOrder)||q.questionOrder.length!==100||new Set(q.questionOrder).size!==100||!plain(q.questions)||Object.keys(q.questions).length!==100||q.questionOrder.some(id=>typeof id!=='string'||!id||!own(q.questions,id)||!plain(q.questions[id]))||!plain(q.progress)||!uint(q.currentQuestionIndex)||q.currentQuestionIndex>=100||!uint(q.noMissClearCount)||!uint(q.clearCount)||q.noMissClearCount+q.clearCount>100)return 'ROUND_STRUCTURE';
   const typed=shapeFor(opts.materialId)?.questionType==='linear';
   if(q.questionOrder.some((k,i)=>typed?!validQuestion(q.questions[k],(q.roundNumber-1)*100+i+1,opts.materialId):own(q.questions[k],'type')))return 'QUESTION_TYPE_OR_STRUCTURE';
   for(const [id,p] of Object.entries(q.progress)){
     if(!own(q.questions,id)||!plain(p)||typeof p.hasFirstAttemptMistake!=='boolean'||typeof p.isCleared!=='boolean'||own(p,'latestClearNoMiss')&&(typeof p.latestClearNoMiss!=='boolean'||p.latestClearNoMiss===true&&!p.isCleared))return 'ROUND_PROGRESS';
   }
   // Round data may use the existing UI projection until the generation adapter
   // has been integrated. Full mathematical question validation belongs to it,
   // not to this storage schema's structural compatibility check.
   const prog=Object.values(q.progress).filter(p=>p.isCleared);
   if(prog.filter(p=>!p.hasFirstAttemptMistake).length!==q.noMissClearCount||prog.filter(p=>p.hasFirstAttemptMistake).length!==q.clearCount)return 'ROUND_PROGRESS_COUNTS';
   return null;
 }
 function inspect(raw,opts={}){
   const id=opts.materialId;
   if(!idOK(id))throw TypeError('invalid materialId');
   const state=(name,writable,reason=null,extra={})=>({state:name,writable,reason,...extra});
   const fail=(reason,kind='blocked')=>({state:kind,practice:state(kind,false,reason),exam:state(kind,false,reason,{historyValid:false}),data:null,view:null,raw,issues:[reason],corrections:[]});
   if(raw===null)return {state:'new',practice:state('new',false),exam:state('new',false,null,{historyValid:false}),data:null,view:null,raw,issues:[],corrections:[]};
   if(typeof raw!=='string')return fail('INVALID_RAW');
   let data;
   try{data=JSON.parse(raw);}catch(_){return fail('UNREADABLE_JSON');}
   if(!plain(data))return fail('INVALID_RECORD');
   const view=clone(data),issues=[],corrections=[];
   const note=(path,value,reason)=>corrections.push({path,value,reason});
   const block=(activity,reason)=>{issues.push(activity+':'+reason);return state('blocked',false,reason,{...(activity==='exam'?{historyValid:false}:{})})};
   const legacy=(activity,reason)=>{issues.push(activity+':'+reason);return state('legacy',false,reason,{...(activity==='exam'?{historyValid:false}:{})})};
   if(own(data,'schemaVersion')&&data.schemaVersion!==2){
     return {...fail('UNKNOWN_SCHEMA'),data,view};
   }
   let pr,ex;
   if(data.schemaVersion!==2)pr=legacy('practice','LEGACY_SCHEMA');
   else if(!plain(data.practice)||!epochOK(data.practice.resetEpoch)||!plain(data.round)||!plain(data.badges))pr=block('practice','STRUCTURE_OR_EPOCH');
   else{
     let p=data.practice;
     const bad=!plain(p.problems)||Object.values(p.problems).some(x=>!plain(x)||!statuses.has(x.status))||!uint(p.totalCorrect)||!uint(p.totalIncorrect)||!nullTime(p.lastUpdated);
     const badBadge=['learning','proficiency','mastery'].some(k=>!own(data.badges,k)||!(data.badges[k]===null||plain(data.badges[k])&&own(data.badges[k],'earnedAt')&&own(data.badges[k],'starCount')&&(data.badges[k].earnedAt===null||validTime(data.badges[k].earnedAt))&&(data.badges[k].starCount===null||uint(data.badges[k].starCount)&&data.badges[k].starCount>=1&&data.badges[k].starCount<=500)));
     const rd=validateRound(data.round,{...opts,requireCompatibility:true});
     if(bad||badBadge||rd)pr=block('practice',rd||'PRACTICE_STRUCTURE');
     else pr=state('ready',true);
   }
   if(data.schemaVersion!==2)ex=legacy('exam','LEGACY_SCHEMA');
   else if(!plain(data.exam))ex=own(data,'exam')?block('exam','EXAM_STRUCTURE'):legacy('exam','LEGACY_SCHEMA');
   else if(!own(data.exam,'schemaVersion'))ex=legacy('exam','LEGACY_SCHEMA');
   else if(data.exam.schemaVersion!==2)ex=block('exam','UNKNOWN_EXAM_SCHEMA');
   else if(!epochOK(data.exam.resetEpoch)||!plain(data.exam.phases)||!plain(data.exam.summary)||!plain(data.examBadges)||!plain(data.examPhaseNotice)||!own(data.exam,'history'))ex=block('exam','STRUCTURE_OR_EPOCH');
   else{
     const ps=phasesFor(id),e=view.exam;
     let reason=null;
     if(ps.some(p=>!plain(data.exam.phases[p]))||['early','middle','late'].some(p=>!ps.includes(p)&&own(data.exam.phases,p)))reason='PHASE_STRUCTURE';
     if(['attempt','clear','perfect'].some(k=>own(data.examBadges,k)&&!Array.isArray(data.examBadges[k])))reason='BADGE_STRUCTURE_OR_LEGACY';
     const fix=(obj,k,path,v,why)=>{obj[k]=v;note(path.concat(k),v,why)};
     const counter=(o,k,path,zeroProven)=>{
       if(!uint(o[k])){
         if(!zeroProven){reason='COUNTER_UNRECOVERABLE';return;}
         fix(o,k,path,0,'INVALID_COUNTER_PROVEN_ZERO');
       }
       return o[k];
     };
     let totals={examCount:0,clearCount:0,noMistakeClearCount:0,totalCorrect:0},historyValid=false,aggregateValid=!reason;
     if(!reason){
       for(const p of ps){
         const v=e.phases[p],path=['exam','phases',p];
         const zeroExam=v.examCount===0||(!uint(v.examCount)&&v.lastExamAt===null&&['clearCount','noMistakeClearCount','totalCorrect','currentConsecutiveCorrectCount','consecutiveCorrectRecord'].every(k=>v[k]===0));
         counter(v,'examCount',path,zeroExam);
         counter(v,'clearCount',path,zeroExam||uint(v.totalCorrect)&&v.totalCorrect<questionCountFor(id,p));
         counter(v,'noMistakeClearCount',path,zeroExam||v.clearCount===0);
         counter(v,'totalCorrect',path,zeroExam);
         counter(v,'consecutiveCorrectRecord',path,zeroExam||v.totalCorrect===0);
         counter(v,'currentConsecutiveCorrectCount',path,zeroExam||v.totalCorrect===0||v.consecutiveCorrectRecord===0);
         if(reason)break;
         if(v.noMistakeClearCount>v.clearCount||v.clearCount>v.examCount||BigInt(v.totalCorrect)>BigInt(v.examCount)*BigInt(questionCountFor(id,p))||BigInt(v.totalCorrect)<BigInt(v.clearCount)*BigInt(questionCountFor(id,p))||v.currentConsecutiveCorrectCount>v.consecutiveCorrectRecord||v.consecutiveCorrectRecord>v.totalCorrect){reason='COUNTER_INCONSISTENT';break;}
         if(v.noMistakeClearCount===0){if(v.bestTime!==null)fix(v,'bestTime',path,null,'INVALID_BEST_TIME');}
         else if(!uint(v.bestTime)||v.bestTime>300000){reason='BEST_TIME_UNRECOVERABLE';break;}
         if(v.examCount===0){if(!own(v,'lastExamAt'))fix(v,'lastExamAt',path,null,'MISSING_LAST_EXAM_DATE');else if(v.lastExamAt!==null){reason='DATE_WITHOUT_EXAM';break;}}
         else if(!validTime(v.lastExamAt)){reason='EXAM_DATE_UNRECOVERABLE';break;}
         for(const k of Object.keys(totals)){totals[k]+=v[k];if(!uint(totals[k]))reason='COUNTER_OVERFLOW';}
         if(reason)break;
       }
       if(!reason){
         counter(e.summary,'consecutiveCorrectRecord',['exam','summary'],totals.totalCorrect===0);
         counter(e.summary,'currentConsecutiveCorrectCount',['exam','summary'],totals.totalCorrect===0||e.summary.consecutiveCorrectRecord===0);
         if(!reason&&(e.summary.currentConsecutiveCorrectCount>e.summary.consecutiveCorrectRecord||e.summary.consecutiveCorrectRecord>totals.totalCorrect))reason='GLOBAL_STREAK_INCONSISTENT';
       }
       aggregateValid=!reason;
     }
     // Only independently valid aggregate values can authorize removing a badge
     // as over-earned. Otherwise preserve the entire original badge data.
     if(!reason){
       for(const [series,k] of [['attempt','examCount'],['clear','clearCount'],['perfect','noMistakeClearCount']]){
         const a=view.examBadges[series],out=[0,1,2].map(i=>validDay(a?.[i])&&totals[k]>=[10,50,100][i]?a[i]:null);
         if(JSON.stringify(a)!==JSON.stringify(out))fix(view.examBadges,series,['examBadges'],out,'BADGE_ARRAY_CORRECTION');
       }
       for(const p of ps.filter(p=>p!=='early'))if(typeof view.examPhaseNotice[p]!=='boolean')fix(view.examPhaseNotice,p,['examPhaseNotice'],false,'NOTICE_FLAG');
       if(!nullTime(e.lastUpdated))fix(e,'lastUpdated',['exam'],null,'LAST_UPDATED');
       historyValid=e.history===null||validHistory(e.history,id,ps);
       if(e.history!==null&&!historyValid){
         view.exam.history=null;note(['exam','history'],null,'HISTORY_DISPLAY_BLOCKED');
         issues.push('exam:HISTORY_DISPLAY_BLOCKED');
       }
       // A corrupt historical detail is not silently rewritten by viewing, a
       // related notice, or an abort. A subsequent valid formal completion may
       // replace it. Existing aggregate counters remain unchanged.
       if(historyValid&&e.history!==null){
         const h=e.history,p=e.phases[h.phase];
         if(p.examCount===0||h.correctCount>p.totalCorrect||h.consecutiveCorrectCount>e.summary.consecutiveCorrectRecord||Date.parse(h.examDate)>Date.parse(p.lastExamAt)){reason='HISTORY_AGGREGATE_INCONSISTENT';}
       }
     }
     if(reason){ex=block('exam',reason);view.exam=clone(data.exam);view.examBadges=clone(data.examBadges);view.examPhaseNotice=clone(data.examPhaseNotice);}
     else ex=state('ready',true,null,{historyValid,totals});
   }
   const global=pr.writable&&ex.writable?'ready':pr.writable||ex.writable?'partial':pr.state==='legacy'&&ex.state==='legacy'?'legacy':'blocked';
   // Never offer corrections to a writer if the whole affected area is unsafe.
   const allowedCorrections=ex.writable?corrections:[];
   return {state:global,practice:pr,exam:ex,data,view,raw,issues,corrections:allowedCorrections};
 }
 function validHistory(h,id,ps=phasesFor(id)){
   const count=questionCountFor(id,h?.phase),events=new Set(['judge','rowTimeout','unsubmittedAtTimeUp']),results=new Set(['correct','intermediate','incorrect','pending','ignored','rowTimeout','unsubmitted']);
   if(!plain(h)||typeof h.examId!=='string'||!/^[0-9a-f]+$/.test(h.examId)||!validTime(h.examDate)||!ps.includes(h.phase)||!uint(h.elapsedMs)||h.elapsedMs>300000||!['clear','timeUp','mistakeLimit','rowTimeoutLimit'].includes(h.result)||!uint(h.correctCount)||h.correctCount>count||!uint(h.incorrectCount)||h.incorrectCount>5||!uint(h.rowTimeoutCount)||h.rowTimeoutCount>3||!uint(h.noMistakeQuestionCount)||h.noMistakeQuestionCount>h.correctCount||typeof h.configVersion!=='string'||!h.configVersion||!uint(h.generationVersion)||typeof h.seed!=='string'||!h.seed||h.seed.length>1024||!Array.isArray(h.questions)||h.questions.length!==count||!Array.isArray(h.questionIdentities)||h.questionIdentities.length!==count||new Set(h.questionIdentities).size!==count||!h.questionIdentities.every(x=>typeof x==='string'&&x.length)||!uint(h.consecutiveCorrectCount)||typeof h.newBestTime!=='boolean'||typeof h.newStreak!=='boolean')return false;
   if(count===null)return false;
   if(shapeFor(id)?.questionType==='linear'){
     const expected=settingsFor(id,h.phase);
     if(typeof h.problemSetId!=='string'||!h.problemSetId.trim()||!plain(h.examSettings)||Object.keys(h.examSettings).length!==settingsKeys.length||!settingsKeys.every(k=>own(h.examSettings,k)&&h.examSettings[k]===expected[k]))return false;
   }
   let correct=0,noMistake=0,wrong=0,timeout=0,unsubmitted=0,closed=false,last=null;
   for(let i=0;i<count;i++){
     const q=h.questions[i];if(!plain(q)||!validQuestion(q.question,i+1,id)||!Array.isArray(q.answers)||typeof q.started!=='boolean'||typeof q.finalCorrect!=='boolean'||q.started!==(q.answers.length>0))return false;
     if(closed&&q.started)return false;
     let qWrong=0,qTimeout=0,qCorrect=0;
     for(const a of q.answers){
       if(!plain(a)||!events.has(a.kind)||!results.has(a.result)||typeof a.value!=='string'||!(a.stage===null||uint(a.stage)))return false;
       if(a.kind==='rowTimeout'&&a.result!=='rowTimeout'||a.kind==='unsubmittedAtTimeUp'&&a.result!=='unsubmitted'||a.kind==='judge'&&['rowTimeout','unsubmitted'].includes(a.result))return false;
       if(qCorrect||unsubmitted||wrong+qWrong>=5||timeout+qTimeout>=3)return false;
       if(a.kind==='unsubmittedAtTimeUp'){
         if(h.result!=='timeUp'||!a.value.trim()||a.stage!==null)return false;
         unsubmitted++;
       }
       if(a.kind==='rowTimeout'&&a.stage!==null)return false;
       if(a.result==='correct')qCorrect++;if(a.result==='incorrect')qWrong++;if(a.result==='rowTimeout')qTimeout++;
       last=a.result;
     }
     if(qCorrect>1||q.finalCorrect!==(qCorrect===1))return false;
     if(q.finalCorrect){correct++;if(!qWrong&&!qTimeout)noMistake++;}
     wrong+=qWrong;timeout+=qTimeout;if(!q.finalCorrect)closed=true;
   }
   return wrong<=5&&timeout<=3&&unsubmitted<=1&&((h.result==='mistakeLimit')===(wrong===5))&&((h.result==='rowTimeoutLimit')===(timeout===3))&&(h.result!=='mistakeLimit'||last==='incorrect')&&(h.result!=='rowTimeoutLimit'||last==='rowTimeout')&&(h.result==='timeUp'?h.elapsedMs===300000:h.elapsedMs<300000)&&(!h.newBestTime||h.result==='clear'&&noMistake===count)&&correct===h.correctCount&&noMistake===h.noMistakeQuestionCount&&wrong===h.incorrectCount&&timeout===h.rowTimeoutCount&&(h.result==='clear'?correct===count:correct<count)&&(h.result!=='mistakeLimit'||wrong===5)&&(h.result!=='rowTimeoutLimit'||timeout===3);
 }
 // Manual reset is allowed only for distinguishable activity containers.
 // Missing old regions remain exactly missing on the opposite activity. A
 // whole corrupt value, explicit non-object region, or unknown version
 // cannot safely be interpreted as a fresh record.
 function resettableData(raw,materialId,activity){
   const parsed=inspect(raw,{materialId});
   const data=parsed.data;
   if(!data||own(data,'schemaVersion')&&data.schemaVersion!==2)throw Error('record is not safely resettable');
   for(const k of ['practice','round','badges','exam','examBadges','examPhaseNotice']){
     if(own(data,k)&&!plain(data[k]))throw Error('record regions cannot be safely separated');
   }
   if(plain(data.exam)&&own(data.exam,'schemaVersion')&&data.exam.schemaVersion!==2)throw Error('unknown exam schema');
   // An absent envelope makes both activities legacy, even if one already
   // contains a new-looking epoch/version. Stamping the envelope during the
   // opposite reset must not silently activate that unconfirmed activity.
   if(!own(data,'schemaVersion')&&((activity==='practice'&&data.exam?.schemaVersion===2)||(activity==='exam'&&epochOK(data.practice?.resetEpoch))))throw Error('AMBIGUOUS_ACTIVITY_VERSION');
   return clone(data);
 }
 function resetActivity(raw,activity,{materialId,epoch:requestedEpoch,randomBytes,verifiedRound,round:roundArg,generationVersion,problemSetId}={}){
   if(verifiedRound===undefined)verifiedRound=roundArg;
   if(!idOK(materialId)||!['practice','exam'].includes(activity))throw TypeError('invalid reset request');
   const data=resettableData(raw,materialId,activity),epoch=pickEpoch(requestedEpoch,randomBytes);
   if(epoch===data.practice?.resetEpoch||epoch===data.exam?.resetEpoch)throw Error('resetEpoch must be renewed');
   if(activity==='practice'){
     // Low-level UI projection compatibility (old synthetic fixtures). The
     // product uses prepareResetCommit, which requires the verified set and
     // independently checks canonical structure/seed/math before projection.
     if(!plain(verifiedRound)||verifiedRound.roundNumber!==1||validateRound({...round(),currentRound:verifiedRound},{materialId,generationVersion,problemSetId})!==null)throw Error('verified S1 round required');
     if(Object.keys(verifiedRound.progress).length||verifiedRound.currentQuestionIndex!==0||verifiedRound.clearCount||verifiedRound.noMissClearCount||verifiedRound.completedAt!=null||verifiedRound.completedDate!=null)throw Error('S1 reset round must have no progress');
     data.schemaVersion=2;data.practice=practice(epoch);data.round={...round(),currentRound:clone(verifiedRound)};data.badges=badges();
   }else{
     // Preserve old practice without stamping its own epoch. top-level v2
     // identifies the envelope, not proof that practice is compatible.
     data.schemaVersion=2;data.exam=exam(materialId,epoch);data.examBadges=examBadges();
   }
   // All approved notice flags reset. Preserve unrelated extensions of
   // this shared container rather than deleting unknown fields.
   const priorNotice={...(data.examPhaseNotice??{})};
   for(const k of ['early','middle','late'])delete priorNotice[k];
   data.examPhaseNotice={...priorNotice,...notice(materialId)};
   return data;
 }
 // Candidate only: the teacher/scope/identity must be re-read by the caller
 // inside the shared gate callback. No LocalStorage or asynchronous work here.
 function prepareResetCommit(latestRaw,{materialId,activity,expectedRaw,member,expectedPracticeEpoch,expectedExamEpoch,metadata,verifiedSet,epoch,randomBytes}={}){
   if(!idOK(materialId)||!['practice','exam'].includes(activity)||member!=='9999')throw Error('RESET_PERMISSION_OR_SCOPE');
   if(typeof expectedRaw!=='string'||latestRaw!==expectedRaw)throw Error('RESET_SNAPSHOT');
   const original=resettableData(latestRaw,materialId,activity);
   if(expectedPracticeEpoch!==(original.practice?.resetEpoch??null)||expectedExamEpoch!==(original.exam?.resetEpoch??null))throw Error('RESET_EPOCH');
   if(metadata!==undefined&&(!plain(metadata)||metadata.materialId!==materialId))throw Error('RESET_MATERIAL');
   let verifiedRound,generationVersion,problemSetId;
   if(activity==='practice'){
     // The independent material validator ran before this gate. Here the
     // verified canonical set must still match the frozen approved settings.
     const E=root.MathLABEngine??(typeof require==='function'?require('./mathlab_engine.js'):null);
     if(!E?.metadataValid(metadata)||metadata.materialId!==materialId||!plain(verifiedSet)||Object.keys(verifiedSet).length!==8||!['material','mode','phase','seed','generationVersion','problemSetId','questions','plan'].every(k=>own(verifiedSet,k)))throw Error('RESET_S1_REQUIRED');
     generationVersion=metadata.generationVersion;problemSetId=metadata.problemSetId;
     const req={material:materialId,mode:'practice',phase:1,seed:E.practiceSeed(metadata,1),count:100,previous:[]};
     if(!E.structural(req,metadata,verifiedSet)||!verifiedSet.questions.every(q=>E.exact(q)&&uint(Number(q.id))&&Number(q.id)<shapeFor(materialId).idCount))throw Error('RESET_S1_INVALID');
     const questionOrder=verifiedSet.questions.map(q=>'q'+String(q.number).padStart(3,'0'));
     verifiedRound={roundNumber:1,questions:Object.fromEntries(verifiedSet.questions.map((q,i)=>[questionOrder[i],q.type==='linear'?clone(q):{number:q.number,id:q.id,terms:clone(q.terms),ops:clone(q.ops),attrs:clone(q.attrs),answer:clone(q.answer)}])),questionOrder,
      progress:{},currentQuestionIndex:0,noMissClearCount:0,clearCount:0,generationVersion,problemSetId,seed:verifiedSet.seed,plan:clone(verifiedSet.plan)};
   }else if(verifiedSet!==undefined&&verifiedSet!==null)throw Error('RESET_EXAM_NO_S1');
   const next=resetActivity(latestRaw,activity,{materialId,epoch,randomBytes,verifiedRound,generationVersion,problemSetId});
   const raw=JSON.stringify(next),checked=inspect(raw,{materialId,generationVersion,problemSetId});
   if(!checked[activity]?.writable)throw Error('RESET_CANDIDATE_INVALID');
   return {raw,resetEpoch:next[activity].resetEpoch};
 }
 function prepareNewRecordCommit(latestRaw,opts={}){
   if(latestRaw!==null)throw Error('NEW_RECORD_KEY_EXISTS');
   const data=newRecord(opts);
   return {raw:JSON.stringify(data),practiceEpoch:data.practice.resetEpoch,examEpoch:data.exam.resetEpoch};
 }
 function isSavedExam(raw,{materialId,examId,resetEpoch}={}){
   if(!idOK(materialId)||typeof examId!=='string'||!/^[0-9a-f]+$/.test(examId)||!epochOK(resetEpoch))return false;
   const x=inspect(raw,{materialId});
   return x.exam.writable&&x.exam.historyValid===true&&x.data?.exam?.resetEpoch===resetEpoch&&x.data.exam.history!==null&&x.data.exam.history.examId===examId;
 }
 // Pure formal-exam commit candidate for the storage gate. The gate must
 // compare the frozen start snapshot before invoking this function; this
 // function is not permission to rebase the frozen result onto another write.
 // No aggregation, award date generation, receipt notification or setItem.
 function prepareExamCommit(latestRaw,{materialId,examId,resetEpoch,exam:nextExam,examBadges:nextBadges}={}){
   if(!idOK(materialId)||typeof examId!=='string'||!/^[0-9a-f]+$/.test(examId)||!epochOK(resetEpoch))throw Error('EXAM_COMMIT_IDENTITY');
   const old=inspect(latestRaw,{materialId});
   if(!old.exam.writable||old.data.exam.resetEpoch!==resetEpoch)throw Error('EXAM_COMMIT_INCOMPATIBLE');
   if(isSavedExam(latestRaw,{materialId,examId,resetEpoch}))return {raw:latestRaw,skip:true,alreadySaved:true};
   const ps=phasesFor(materialId),phaseFields=Object.keys(summary()),streakFields=Object.keys(streak()),series=['attempt','clear','perfect'];
   if(!plain(nextExam)||nextExam.schemaVersion!==2||nextExam.resetEpoch!==resetEpoch||!plain(nextExam.phases)||!plain(nextExam.summary)||!plain(nextBadges)||!validTime(nextExam.lastUpdated)||!validHistory(nextExam.history,materialId,ps)||nextExam.history.examId!==examId)throw Error('EXAM_COMMIT_CANDIDATE');
   const h=nextExam.history,original=old.view.exam,phase=original.phases[h.phase],next=nextExam.phases[h.phase],complete=h.result==='clear',perfect=complete&&h.noMistakeQuestionCount===questionCountFor(materialId,h.phase);
   // Validate the supplied aggregate increment against the frozen detail,
   // rather than calculate or mutate an aggregate here.
   if(!plain(next)||next.examCount!==phase.examCount+1||next.clearCount!==phase.clearCount+Number(complete)||next.noMistakeClearCount!==phase.noMistakeClearCount+Number(perfect)||next.totalCorrect!==phase.totalCorrect+h.correctCount||next.lastExamAt!==h.examDate||next.consecutiveCorrectRecord<phase.consecutiveCorrectRecord||nextExam.summary.consecutiveCorrectRecord<original.summary.consecutiveCorrectRecord||nextExam.summary.currentConsecutiveCorrectCount!==h.consecutiveCorrectCount)throw Error('EXAM_COMMIT_AGGREGATE');
   const data=clone(old.data);
   const copyFields=(dest,src,fields)=>{
     if(!plain(src)||fields.some(k=>!own(src,k)))throw Error('EXAM_COMMIT_FIELDS');
     for(const k of fields)dest[k]=clone(src[k]);
   };
   for(const p of ps){
     const src=nextExam.phases[p];
     if(!plain(src)||p!==h.phase&&phaseFields.some(k=>src[k]!==original.phases[p][k]))throw Error('EXAM_COMMIT_OTHER_PHASE');
     copyFields(data.exam.phases[p],src,phaseFields);
   }
   copyFields(data.exam.summary,nextExam.summary,streakFields);
   data.exam.history=clone(h);data.exam.lastUpdated=nextExam.lastUpdated;
   const awardDate=new Date(Date.parse(h.examDate)+9*3600000).toISOString().slice(0,10);
   for(const k of series){
     const a=nextBadges[k],previous=old.view.examBadges[k];
     if(!Array.isArray(a)||a.length!==3||[0,1,2].some(i=>!own(a,i)||!(a[i]===null||validDay(a[i]))||previous[i]!==null&&previous[i]!==a[i]||previous[i]===null&&a[i]!==null&&a[i]!==awardDate))throw Error('EXAM_COMMIT_BADGES');
     data.examBadges[k]=clone(a);
   }
   const raw=JSON.stringify(data),check=inspect(raw,{materialId});
   // Notice corrections are unrelated; they are deliberately not written by
   // formal exam completion. All remaining exam candidate corrections fail.
   if(!check.exam.writable||!check.exam.historyValid||check.corrections.some(c=>c.path[0]!=='examPhaseNotice')||!isSavedExam(raw,{materialId,examId,resetEpoch}))throw Error('EXAM_COMMIT_VALIDATION');
   return {raw,alreadySaved:false};
 }
 return Object.freeze({SCHEMA_VERSION,get MATERIALS(){return materials();},registerMaterial,settingsFor,questionCountFor,keyFor,phasesFor,inspect,newRecord,resetActivity,prepareResetCommit,prepareNewRecordCommit,validDay,validTime,validHistory,isSavedExam,prepareExamCommit});
});
