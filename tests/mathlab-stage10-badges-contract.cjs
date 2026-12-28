// Independent formal badge contract oracle. No browser/profile/real data access.
// Usage: node tests/mathlab-stage10-badges-contract.cjs [--json path]
'use strict';
const A=require('node:assert/strict'),fs=require('node:fs'),crypto=require('node:crypto');
global.window=global;
require('../mathlab/mathlab_access.js');
const pModule=require('../mathlab/mathlab_badges.js'),eModule=require('../mathlab/mathlab_exam_badges.js');
const P=global.MathLabBadges??pModule,E=global.MathLabExamBadges??eModule;
global.MathLabBadges=P;global.MathLabExamBadges=E;
const S=require('../mathlab/mathlab_storage_schema.js'),R=require('../mathlab/mathlab_records.js'),Q=require('../mathlab/mathlab_exam_policy.js');
const mats=[['112101',2,10,['early','late']],['112102',1,10,['early','late']],['112103',1,8,['early','late']],['112104',2,6,['early','late']],['112201',1,10,['early','late']],['112202',2,8,['early','middle','late']],['112203',1,6,['early','late']],['112204',1,6,['early','late']]];
const kinds=['learning','proficiency','mastery'],series=['attempt','clear','perfect'],ranks=['sigma1','sigma2','sigma3'],thresholds=[10,50,100],rankLabels=['ΣⅠ','ΣⅡ','ΣⅢ'];
const practiceEpoch='a'.repeat(32),examEpoch='b'.repeat(32),newEpoch='c'.repeat(32),oldDay='2026-01-01',iso='2026-12-27T15:00:01.000Z',day='2026-12-28';
let tests=[],serial=0,definitions=0,phasesSeen=0;
const freeze=(o)=>{if(o&&typeof o==='object'){for(const v of Object.values(o))freeze(v);Object.freeze(o);}return o;};
const json=o=>JSON.stringify(o),clone=structuredClone;
const t=(name,f)=>{try{f();tests.push({name,pass:true});}catch(error){tests.push({name,pass:false,error:error.message});console.error('FAIL',name,error.stack??error.message);process.exitCode=1;}};
const fresh=id=>S.newRecord({materialId:id,practiceEpoch,examEpoch});
function practice(id,stars){
 const d=fresh(id),stage=Math.min(5,Math.floor(stars/100)+1),cur=stars-(stage-1)*100;
 // Initial counts deliberately differ from latest; old stages have 75/25
 // first-attempt results but formal completion proves latest 100.
 d.round.roundRecords=Array.from({length:stage-1},(_,i)=>({roundNumber:i+1,noMissClearCount:75,clearCount:25,completedAt:'2026-01-01T00:00:00Z'}));
 const qorder=Array.from({length:100},(_,i)=>'q'+String(i+1).padStart(3,'0'));
 const questions=Object.fromEntries(qorder.map((id,i)=>[id,{number:(stage-1)*100+i+1,id:'0',terms:[[i+1,1],[2,1]],ops:['+'],answer:[i+3,1],attrs:{}}]));
 const progress=Object.fromEntries(qorder.slice(0,cur).map((id,i)=>[id,{hasFirstAttemptMistake:i%3===0,isCleared:true,latestClearNoMiss:true}]));
 const first=Object.values(progress).filter(p=>!p.hasFirstAttemptMistake).length;
 d.round.currentRound={roundNumber:stage,generationVersion:1,problemSetId:'independent',seed:'fixed',plan:{},questionOrder:qorder,questions,progress,currentQuestionIndex:0,noMissClearCount:first,clearCount:cur-first,...(cur===100?{completedAt:iso}:{})};
 if(cur===100)d.round.roundRecords.push({roundNumber:stage,noMissClearCount:first,clearCount:cur-first,completedAt:iso});
 return d;
}
const wantedPractice=s=>({learning:100*s,proficiency:100*s+(500-100*s)/2,mastery:500});
const expectedEarned=(s,stars)=>kinds.filter(k=>stars>=wantedPractice(s)[k]);
function checkPracticeCandidate(d,s,mode,previous,now){
 const raw=json(d),frozen=freeze(clone(d)),result=P.evaluate(frozen,s,{mode,previousStarCount:previous,now});
 A.equal(json(frozen),raw);A.equal(json(d),raw);return result;
}
for(const [id,s,count,phases] of mats)t(id+' 12 definitions and phase configuration',()=>{
 const d=practice(id,0),p=P.inspect(freeze(clone(d)),s),e=E.inspect(freeze(clone(d)),{materialId:id});
 A.deepEqual(p.thresholds,wantedPractice(s));A.deepEqual(Object.keys(p.badges),kinds);
 A.deepEqual(Object.keys(e.series),series);
 for(const k of kinds){A.equal(P.info[k].image,'images/badges/'+k+'.png');A.equal(P.info[k].name,({learning:'修了',proficiency:'習熟',mastery:'制覇'})[k]+'バッジ');definitions++;}
 for(const k of series){
  A.equal(e.series[k].count,0);A.equal(e.series[k].levels.length,3);
  for(let i=0;i<3;i++){const lv=e.series[k].levels[i];A.equal(lv.threshold,thresholds[i]);A.equal(lv.id,ranks[i]);A.equal(lv.rank,rankLabels[i]);A.equal(lv.earned,false);A.equal(lv.image,'images/badges/exam/unearned.svg');definitions++;}
 }
 A.deepEqual(Object.keys(d.exam.phases),phases);phasesSeen+=phases.length;
});
t('96 badge definitions = 24 exercise + 72 exam; 17 exam sections',()=>{A.equal(definitions,96);A.equal(phasesSeen,17)});
for(let s=1;s<=5;s++)for(const threshold of new Set(Object.values(wantedPractice(s))))for(const stars of [threshold-1,threshold,Math.min(500,threshold+1)]){
 t('exercise S'+s+' threshold '+threshold+' / latest '+stars,()=>{
  const d=practice('112104',stars);
  const before=json(d),view=P.inspect(freeze(clone(d)),s);
  A.equal(view.starCount,stars);A.deepEqual(view.thresholds,wantedPractice(s));A.equal(view.valid,true);
  A.equal(view.highest,null);A.deepEqual(view.nextGoal,{key:'learning',threshold:100*s,remaining:Math.max(0,100*s-stars)});
  A.equal(json(d),before);
  const r=checkPracticeCandidate(d,s,'progress',stars>0?stars-1:0,iso),want=expectedEarned(s,stars);
  A.deepEqual(r.earned,want);
  for(const k of kinds)A.deepEqual(r.badges[k],want.includes(k)?{earnedAt:iso,starCount:stars}:null);
  A.equal(r.notification,want.at(-1)??null);
 });
}
for(const bad of [0,-1,6,1.5,'2',null,undefined,NaN])t('exercise invalid/S0 no new awards '+String(bad),()=>{
 const d=practice('112101',500);d.badges.learning={earnedAt:iso,starCount:100};
 const r=checkPracticeCandidate(d,bad,'progress',499,iso);A.equal(r.notification,null);A.deepEqual(r.earned,[]);A.deepEqual(r.badges.learning,d.badges.learning);
});
t('exercise prior history is protected even if current count decreases or S changes',()=>{
 const d=practice('112101',101);d.badges.learning={earnedAt:iso,starCount:100};d.badges.proficiency={earnedAt:'2026-01-01T00:00:00.000Z',starCount:300};
 const r=checkPracticeCandidate(d,4,'entry',null,null);A.deepEqual(r.badges,d.badges);A.equal(r.notification,null);
});
t('upper exercise badge proves lower earned, dates and starCount not invented',()=>{
 const d=practice('112101',500);d.badges.mastery={earnedAt:iso,starCount:500};
 const r=P.inspect(freeze(clone(d)),2);A.deepEqual(r.badges.learning,{earnedAt:null,starCount:null});A.deepEqual(r.badges.proficiency,{earnedAt:null,starCount:null});A.deepEqual(r.badges.mastery,d.badges.mastery);
 const z=checkPracticeCandidate(d,2,'entry',null,null);A.equal(z.notification,null);A.deepEqual(z.badges,r.badges);A.equal(d.badges.learning,null);
});
t('entry exercise retrospective missing awards have unknown dates and no notification',()=>{
 const d=practice('112104',350),r=checkPracticeCandidate(d,2,'entry',null,null);
 A.deepEqual(r.badges.learning,{earnedAt:null,starCount:null});A.deepEqual(r.badges.proficiency,{earnedAt:null,starCount:null});A.equal(r.notification,null);A.equal(r.badges.mastery,null);
});
t('exercise zero additional star cannot award/re-award; S5 triple grants only mastery notification',()=>{
 const d=practice('112104',500),r=checkPracticeCandidate(d,5,'progress',500,iso);A.deepEqual(r.earned,[]);A.equal(r.notification,null);
 const a=checkPracticeCandidate(d,5,'progress',499,iso);A.deepEqual(a.earned,kinds);A.equal(a.notification,'mastery');
 Object.assign(d.badges,a.badges);const again=checkPracticeCandidate(d,5,'progress',499,iso);A.deepEqual(again.earned,[]);A.equal(again.notification,null);
});
t('exercise JST/offset valid strict ISO, invalid impossible date cannot award',()=>{
 const d=practice('112102',100);
 const d1='2026-12-28T00:00:01+09:00',a=checkPracticeCandidate(d,1,'progress',99,d1);A.deepEqual(a.badges.learning,{earnedAt:d1,starCount:100});
 for(const bad of ['2026-02-30T00:00:00Z','2026-12-28T25:00:00Z','2026-12-28T00:00:01+99:00']){const b=checkPracticeCandidate(d,1,'progress',99,bad);A.deepEqual(b.earned,[]);A.equal(b.notification,null);}
});
t('exercise bogus progress and missing past completion proof cannot grant',()=>{
 const noProof=practice('112104',200);noProof.round.roundRecords=[];
 const invalid=checkPracticeCandidate(noProof,2,'entry',null,null);A.deepEqual(invalid.earned,[]);A.equal(invalid.notification,null);
 const d=practice('112104',200),round=d.round.currentRound;round.progress[round.questionOrder[0]]={isCleared:false,hasFirstAttemptMistake:false,latestClearNoMiss:true};
 A.deepEqual(checkPracticeCandidate(d,2,'entry',null,null).earned,[]);
});
t('exercise legacy/unknown schema and incompatible badge record are protected against new award',()=>{
 const base=practice('112101',400);
 for(const mode of ['entry','progress']){
  for(const d of [{...clone(base),schemaVersion:8},{...clone(base),practice:{...base.practice,resetEpoch:'invalid'}},{...clone(base),badges:{learning:{earnedAt:'bad',starCount:100},proficiency:null,mastery:null}},(()=>{const d=clone(base);delete d.schemaVersion;return d;})()]){
   const raw=json(d),r=checkPracticeCandidate(d,2,mode,399,iso);A.deepEqual(r.earned,[]);A.equal(r.notification,null);A.equal(json(d),raw);
  }
 }
});

function phaseSummary(a,c,p,n){
 return {examCount:a,clearCount:c,noMistakeClearCount:p,totalCorrect:c*n,bestTime:p?1000:null,lastExamAt:a?'2026-01-01T00:00:00Z':null,currentConsecutiveCorrectCount:0,consecutiveCorrectRecord:0};
}
function seedTotals(id,phase,totals,lower=true){
 const [,s,n,phases]=mats.find(x=>x[0]===id),d=fresh(id);
 const a=totals[0],c=totals[1],p=totals[2];
 // Split totals across the other section where possible (17 section contract).
 const other=phases.find(x=>x!==phase),q=Math.min(a,c,p,3);
 if(other)d.exam.phases[other]=phaseSummary(q,q,q,n);
 d.exam.phases[phase]=phaseSummary(a-q,c-q,p-q,n);
 if(lower)for(let k=0;k<3;k++)d.examBadges[series[k]]=thresholds.map(v=>totals[k]>=v?oldDay:null);
 return d;
}
const judge=(result,value='5',stage=null)=>({kind:'judge',result,value,stage});
const timeout=()=>({kind:'rowTimeout',result:'rowTimeout',value:'1',stage:null});
const correct=()=>judge('correct','5',2),wrong=()=>judge('incorrect','4');
function buildOutcome(id,d,phase,type='perfect',date=iso){
 const n=mats.find(x=>x[0]===id)[2];
 const old=d.exam.phases[phase],over=d.exam.summary;
 const streaks={phase:{current:old.currentConsecutiveCorrectCount,max:old.consecutiveCorrectRecord},material:{current:over.currentConsecutiveCorrectCount,max:over.consecutiveCorrectRecord}};
 const raise=()=>{for(const o of Object.values(streaks)){o.current++;o.max=Math.max(o.max,o.current)}};
 const reset=()=>{for(const o of Object.values(streaks))o.current=0};
 const events=Array.from({length:n},()=>[]);
 let reason='clear',correctCount=n,incorrectCount=0,rowTimeoutCount=0,noMistakeQuestionCount=n;
 if(type==='perfect'){for(const a of events){a.push(correct());raise()}}
 else if(type==='clear'){events[0].push(wrong(),correct());reset();raise();for(const a of events.slice(1)){a.push(correct());raise()}incorrectCount=1;noMistakeQuestionCount=n-1;}
 else if(type==='LP'){events[0]=Array.from({length:5},wrong);reset();reason='mistakeLimit';incorrectCount=5;correctCount=0;noMistakeQuestionCount=0;}
 else if(type==='TP'){events[0]=Array.from({length:3},timeout);reset();reason='rowTimeoutLimit';rowTimeoutCount=3;correctCount=0;noMistakeQuestionCount=0;}
 else if(type==='time'){reset();reason='timeUp';correctCount=0;noMistakeQuestionCount=0;}
 else throw Error(type);
 return {examId:(++serial).toString(16).padStart(32,'0'),examDate:date,phase,elapsedMs:type==='time'?300000:type==='TP'?150000:1001,result:reason,
 correctCount,incorrectCount,rowTimeoutCount,noMistakeQuestionCount,configVersion:'independent',generationVersion:1,seed:'independent-'+serial,
 questionIdentities:Array.from({length:n},(_,i)=>'q'+i),questions:events.map((answers,i)=>({question:{number:i+1,id:'0',terms:[[i+2,1],[3,1]],ops:['+'],answer:[i+5,1],attrs:{}},answers,started:answers.length>0,finalCorrect:answers.some(x=>x.result==='correct')})),
 streaks,consecutiveCorrectCount:streaks.material.current,clear:reason==='clear',perfect:type==='perfect'};
}
function badgeOracle(d,result){
 const incs=[1,Number(result.clear),Number(result.perfect)];
 const prior=series.map((k,i)=>Object.values(d.exam.phases).reduce((sum,x)=>sum+x[['examCount','clearCount','noMistakeClearCount'][i]],0));
 const out={},awards=[];
 for(let k=0;k<3;k++){
  const old=d.examBadges[series[k]];
  out[series[k]]=thresholds.map((v,i)=>{
   const a=old?.[i],valid=typeof a==='string'&&/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(a)&&!Number.isNaN(Date.parse(a+'T00:00:00Z'))&&new Date(a+'T00:00:00Z').toISOString().slice(0,10)===a;
   if(valid&&prior[k]>=v)return a;
   if(prior[k]+incs[k]>=v){awards.push({series:series[k],id:ranks[i]});return day;}
   return null;
  });
 }
 return {out,awards,totals:prior.map((v,i)=>v+incs[i])};
}
const awarded=a=>a.map(({series,id})=>({series,id}));
function examSave(id,d,result,{expect=true}={}){
 const raw=json(d),frozen=freeze(clone(result));
 const prepared=R.prepareExamResult(raw,{materialId:id,resetEpoch:examEpoch,result:frozen});
 A.equal(json(d),raw);A.equal(json(frozen),json(result));
 const next=JSON.parse(prepared.raw);A.equal(S.isSavedExam(prepared.raw,{materialId:id,examId:result.examId,resetEpoch:examEpoch}),true);
 const oracle=badgeOracle(d,result);
 if(expect){A.deepEqual(next.examBadges,oracle.out);A.deepEqual(awarded(prepared.awards),oracle.awards);}
 A.deepEqual(next.practice,d.practice);A.deepEqual(next.round,d.round);A.deepEqual(next.badges,d.badges);A.deepEqual(next.examPhaseNotice,d.examPhaseNotice);A.deepEqual(next.unknown,d.unknown);
 for(let k=0;k<3;k++){
  const s=series[k],view=E.inspect(freeze(clone(next)),{materialId:id}).series[s];A.equal(view.count,oracle.totals[k]);A.equal(view.levels.length,3);
  for(let i=0;i<3;i++){const lv=view.levels[i];A.equal(lv.earned,next.examBadges[s][i]!==null);A.equal(lv.earnedDate,next.examBadges[s][i]);A.equal(lv.remaining,Math.max(0,thresholds[i]-oracle.totals[k]));A.equal(lv.image,lv.earned?'images/badges/exam/'+s+'_'+ranks[i]+'.svg':'images/badges/exam/unearned.svg');}
 }
 return {next,prepared,oracle};
}
for(const [id,s,n,phases] of mats)for(const phase of phases)for(const v of thresholds)t(id+' '+phase+' perfect threshold '+v+' all 3 series',()=>{
 const d=seedTotals(id,phase,[v-1,v-1,v-1]);d.unknown={retain:true};
 const o=buildOutcome(id,d,phase);const {next,prepared}=examSave(id,d,o);
 A.equal(prepared.awards.length,3);A.deepEqual(awarded(prepared.awards),series.map(k=>({series:k,id:ranks[thresholds.indexOf(v)]})));
 const same=R.prepareExamResult(prepared.raw,{materialId:id,resetEpoch:examEpoch,result:o});
 A.equal(same.skip,true);A.equal(same.alreadySaved,true);A.deepEqual(same.awards,[]);A.equal(same.raw,prepared.raw);
});
for(const v of thresholds){
 t('formal LP at '+v+' awards attempt only, not clear/perfect',()=>{const id='112202',d=seedTotals(id,'middle',[v-1,0,0]);const {prepared}=examSave(id,d,buildOutcome(id,d,'middle','LP'));A.deepEqual(awarded(prepared.awards),[{series:'attempt',id:ranks[thresholds.indexOf(v)]}]);});
 t('formal TP at '+v+' awards attempt only',()=>{const id='112204',d=seedTotals(id,'late',[v-1,0,0]);const {prepared}=examSave(id,d,buildOutcome(id,d,'late','TP'));A.equal(prepared.awards.length,1);});
 t('whole timeout at '+v+' awards attempt only',()=>{const id='112101',d=seedTotals(id,'early',[v-1,0,0]);const {prepared}=examSave(id,d,buildOutcome(id,d,'early','time'));A.equal(prepared.awards.length,1);});
 t('miss-clear at '+v+' awards clear but not perfect',()=>{const id='112102',d=seedTotals(id,'late',[v,v-1,0]);const {prepared}=examSave(id,d,buildOutcome(id,d,'late','clear'));A.deepEqual(awarded(prepared.awards),[{series:'clear',id:ranks[thresholds.indexOf(v)]}]);});
 t('perfect at '+v+' only perfect newly crosses when others already obtained',()=>{const id='112103',d=seedTotals(id,'early',[v,v,v-1]);const {prepared}=examSave(id,d,buildOutcome(id,d,'early'));A.deepEqual(awarded(prepared.awards),[{series:'perfect',id:ranks[thresholds.indexOf(v)]}]);});
}

t('exercise latest star on same problem counts once, initial mistake preserved, no duplicate award',()=>{
 const id='112102',d=practice(id,99),round=d.round.currentRound,key=round.questionOrder[99];
 round.progress[key]={isCleared:true,hasFirstAttemptMistake:true,latestClearNoMiss:false};round.clearCount++;
 A.equal(P.inspect(d,1).starCount,99);const raw=json(d);
 const args={materialId:id,resetEpoch:practiceEpoch,generationVersion:1,problemSetId:'independent',roundNumber:1,questionId:key,correct:true,materialIncorrectCount:0,retryingClear:true,notebookEntries:[],now:iso,learningStageEnd:1,badgeEvaluator:P.evaluate};
 const saved=R.preparePracticeCommit(raw,args),next=JSON.parse(saved.raw);
 A.equal(P.inspect(next,1).starCount,100);A.equal(next.round.currentRound.progress[key].hasFirstAttemptMistake,true);A.equal(next.round.currentRound.progress[key].latestClearNoMiss,true);
 A.deepEqual(next.badges.learning,{earnedAt:iso,starCount:100});A.equal(saved.award.notification,'learning');A.deepEqual(next.examBadges,d.examBadges);A.equal(json(d),raw);
 A.throws(()=>R.preparePracticeCommit(saved.raw,args));
});
t('formal completion backfill all 9 missing badges in series and rank order; active section not duplicate series',()=>{
 const id='112202',d=seedTotals(id,'late',[100,100,100],false);
 const raw=json(d);const before=E.inspect(freeze(clone(d)),{materialId:id});
 A.equal(before.series.attempt.count,100);A.equal(before.series.attempt.highest,null);A.equal(json(d),raw);
 const o=buildOutcome(id,d,'late','LP'),{prepared}=examSave(id,d,o);
 A.deepEqual(awarded(prepared.awards),series.flatMap(k=>ranks.map(id=>({series:k,id}))));A.equal(prepared.awards.length,9);
});
t('exam malformed/over-earned elements corrected only on formal save, valid dates preserved, missing earned repaired',()=>{
 const id='112202',d=seedTotals(id,'late',[50,10,1]);
 d.examBadges.attempt=[oldDay,'2026-02-30','2026-01-02','extra'];d.examBadges.clear=[oldDay];d.examBadges.perfect=['2026-01-01',null,null];
 d.examBadges.unknown='retain';
 const raw=json(d);const display=E.inspect(freeze(clone(d)),{materialId:id});A.equal(json(d),raw);
 A.equal(display.series.attempt.levels[0].earnedDate,oldDay);A.equal(display.series.attempt.levels[2].earned,false);A.equal(display.series.perfect.levels[0].earned,false);
 const {next,prepared}=examSave(id,d,buildOutcome(id,d,'late','LP'),{expect:false});
 A.deepEqual(next.examBadges.attempt,[oldDay,day,null]);A.deepEqual(next.examBadges.clear,[oldDay,null,null]);A.deepEqual(next.examBadges.perfect,[null,null,null]);A.equal(next.examBadges.unknown,'retain');
 A.deepEqual(awarded(prepared.awards),[{series:'attempt',id:'sigma2'}]);
});
t('exam directly calling evaluator without a valid new formal result/previous/date cannot award',()=>{
 const id='112202',d=seedTotals(id,'middle',[100,100,100],false),raw=json(d);
 for(const args of [{now:day,materialId:id},{now:day,previous:d,materialId:id},{now:'bad',previous:d,materialId:id}]){
  const x=E.evaluate(freeze(clone(d)),args);A.deepEqual(x.awards,[]);A.equal(json(d),raw);
 }
});
t('formal direct evaluator agrees with records default, wrong JST/receipt/epoch or no new formal end rejected',()=>{
 const id='112202',d=seedTotals(id,'middle',[9,9,9]),o=buildOutcome(id,d,'middle'),raw=json(d);
 const noAwards=R.prepareExamResult(raw,{materialId:id,resetEpoch:examEpoch,result:o,badgeEvaluator:null});
 const candidate=JSON.parse(noAwards.raw),craw=json(candidate);
 const r=E.evaluate(freeze(clone(candidate)),{previous:freeze(clone(d)),now:day,materialId:id});
 A.deepEqual(awarded(r.awards),series.map(k=>({series:k,id:'sigma1'})));A.deepEqual(r.examBadges,badgeOracle(d,o).out);
 A.equal(json(candidate),craw);A.equal(json(d),raw);
 for(const args of [{previous:d,now:'2026-12-27'},{previous:candidate,now:day},{previous:{...clone(d),exam:{...d.exam,resetEpoch:newEpoch}},now:day},{previous:undefined,now:day}]){
  const x=E.evaluate(freeze(clone(candidate)),{...args,materialId:id});A.deepEqual(x.awards,[]);
 }
});
t('strict JST date boundary, leap day and invalid calendar date',()=>{
 for(const [ts,want] of [['2026-12-27T14:59:59.999Z','2026-12-27'],['2026-12-27T15:00:00Z','2026-12-28'],['2024-02-28T15:00:00Z','2024-02-29'],['2026-12-31T15:00:00Z','2027-01-01']])A.equal(E.dateInJapan(new Date(ts)),want);
 for(const v of ['2026-02-29','2024-02-30','2026-04-31','2026-00-01','2026-01-00','bad'])A.equal(E.validDate(v),false);
 A.equal(E.validDate('2024-02-29'),true);
});
t('legacy exam object badges and unknown earned date stay read-only, never automatic conversion/new award',()=>{
 const legacy={exam:{summary:{examCount:10,clearCount:8,noMistakeClearCount:5}},examBadges:{attempt:{sigma1:{earnedDate:null},sigma2:null,sigma3:null},clear:{sigma1:null,sigma2:null,sigma3:null},perfect:{sigma1:null,sigma2:null,sigma3:null}},unknown:42};
 const raw=json(legacy),v=E.inspect(freeze(clone(legacy)),{materialId:'112101'});
 A.equal(v.series.attempt.count,10);A.equal(v.series.attempt.levels[0].earned,true);A.equal(v.series.attempt.levels[0].earnedDate,null);
 const x=E.evaluate(freeze(clone(legacy)),{materialId:'112101',previous:legacy,now:day});A.deepEqual(x.awards,[]);A.deepEqual(x.examBadges,legacy.examBadges);A.equal(json(legacy),raw);
});
t('unknown/invalid cumulative counts do not infer excess earned date invalidation or generate awards',()=>{
 const id='112101',d=seedTotals(id,'early',[10,0,0]);d.exam.phases.early.examCount='not-count';d.examBadges.attempt[0]=oldDay;
 const raw=json(d),v=E.inspect(freeze(clone(d)),{materialId:id});A.equal(v.series.attempt.valid,false);A.equal(v.series.attempt.count,null);A.equal(json(d),raw);
 const r=E.evaluate(freeze(clone(d)),{materialId:id,previous:d,now:day});A.deepEqual(r.awards,[]);A.equal(r.examBadges.attempt[0],oldDay);
});
t('cross-material separation, formal reset of only own activity, no epoch reuse',()=>{
 const id='112104',d=practice(id,100);d.badges.learning={earnedAt:iso,starCount:100};
 const x=seedTotals(id,'early',[10,10,10]);d.exam=x.exam;d.examBadges=x.examBadges;d.examPhaseNotice.late=true;
 const other=seedTotals('112204','early',[100,100,100]),otherRaw=json(other),raw=json(d);
 const reset=S.resetActivity(raw,'exam',{materialId:id,epoch:newEpoch});A.deepEqual(reset.examBadges,{attempt:[null,null,null],clear:[null,null,null],perfect:[null,null,null]});A.deepEqual(reset.badges,d.badges);A.equal(reset.practice.resetEpoch,practiceEpoch);A.equal(reset.exam.resetEpoch,newEpoch);A.equal(reset.examPhaseNotice.late,false);
 A.equal(json(other),otherRaw);A.equal(json(d),raw);A.throws(()=>R.prepareExamResult(json(reset),{materialId:id,resetEpoch:examEpoch,result:buildOutcome(id,d,'early')}));
 const verifiedRound=practice(id,0).round.currentRound;
 const p=S.resetActivity(raw,'practice',{materialId:id,epoch:newEpoch,verifiedRound,generationVersion:1,problemSetId:'independent'});
 A.deepEqual(p.badges,{learning:null,proficiency:null,mastery:null});A.deepEqual(p.exam,d.exam);A.deepEqual(p.examBadges,d.examBadges);A.equal(p.examPhaseNotice.late,false);
});
t('exam abort and generation/safe stop cannot evaluate awards via formal record candidate',()=>{
 const id='112204',d=seedTotals(id,'late',[100,100,100],false),raw=json(d);
 const c=Q.prepareAbortCommit(raw,{materialId:id,phase:'late',resetEpoch:examEpoch});A.deepEqual(JSON.parse(c.raw).examBadges,d.examBadges);
 for(const reason of ['interrupted','generatorFailure','STALE_RESPONSE']){
 const o=buildOutcome(id,d,'late');o.result=reason;o.clear=false;o.perfect=false;
 A.throws(()=>R.prepareExamResult(raw,{materialId:id,resetEpoch:examEpoch,result:o}));
 }
 A.equal(json(d),raw);
});
for(const v of thresholds)t('three-series exact boundary '+v+' minus1 and plus1 no premature/duplicate formal grants',()=>{
 const id='112202',phase='middle',prior=seedTotals(id,phase,[v-2,v-2,v-2]);
 const one=examSave(id,prior,buildOutcome(id,prior,phase));A.equal(one.prepared.awards.length,0);
 const offset=thresholds.indexOf(v);for(const k of series){A.equal(one.next.examBadges[k][offset],null);const view=E.inspect(one.next,{materialId:id}).series[k];A.equal(view.levels[offset].remaining,1);}
 const at=examSave(id,one.next,buildOutcome(id,one.next,phase));A.equal(at.prepared.awards.length,3);for(const k of series)A.equal(at.next.examBadges[k][offset],day);
 const above=examSave(id,at.next,buildOutcome(id,at.next,phase));A.equal(above.prepared.awards.length,0);for(const k of series)A.equal(above.next.examBadges[k][offset],day);
});
t('exercise duplicate questionOrder and impossible past record cannot inflate count or award',()=>{
 const d=practice('112104',200);const original=d.round.currentRound.questionOrder[1];d.round.currentRound.questionOrder[1]=d.round.currentRound.questionOrder[0];
 A.equal(P.inspect(d,2).valid,false);A.deepEqual(checkPracticeCandidate(d,2,'entry',null,null).earned,[]);
 d.round.currentRound.questionOrder[1]=original;d.round.roundRecords[0].completedAt='invalid';
 A.equal(P.inspect(d,2).valid,false);A.deepEqual(checkPracticeCandidate(d,2,'entry',null,null).earned,[]);
});
t('unknown schema and malformed v2 badge group cannot be treated as valid formal award data',()=>{
 const id='112101',d=seedTotals(id,'early',[100,100,100],false);
 for(const bad of [{...clone(d),schemaVersion:99},(()=>{const copy=clone(d);copy.examBadges.attempt={sigma1:null};return copy})()]){
  const raw=json(bad),x=E.evaluate(freeze(clone(bad)),{materialId:id,previous:d,now:day});A.deepEqual(x.awards,[]);A.equal(json(bad),raw);
 }
});
const paths=['mathlab_badges','mathlab_exam_badges','mathlab_records','mathlab_storage_schema','mathlab_exam_policy','mathlab_access'];
const result={scope:'Independent pure contracts, synthetic records, no device/real-data writes; browser/competition/assets separate',definitions,examSections:phasesSeen,total:tests.length,passed:tests.filter(x=>x.pass).length,hashes:Object.fromEntries(paths.map(x=>[x,crypto.createHash('sha256').update(fs.readFileSync(require.resolve('../mathlab/'+x+'.js'))).digest('hex')])),tests};
const arg=process.argv.indexOf('--json');if(arg>=0){if(!process.argv[arg+1])throw Error('--json requires a path');fs.writeFileSync(process.argv[arg+1],JSON.stringify(result,null,2))}
console.log('total',result.total,'passed',result.passed,'definitions',definitions,'examSections',phasesSeen);
