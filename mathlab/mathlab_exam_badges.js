/* MathLAB exam badges v2. Read-only views and pure formal-completion evaluator.
 * No UI, storage, migration, retrospective writes or notification effects.
 */
(function(root,factory){
 "use strict";
 const node=typeof module==="object"&&module.exports;
 const api=factory(root,node?require('./mathlab_storage_schema.js'):null);
 if(node)module.exports=api;else root.MathLabExamBadges=api;
})(typeof window!=="undefined"?window:globalThis,function(root,nodeSchema){
"use strict";
const SERIES=Object.freeze(["attempt","clear","perfect"]), RANKS=Object.freeze(["sigma1","sigma2","sigma3"]);
const labels=Object.freeze({attempt:"受検",clear:"クリア",perfect:"ノーミス"});
const thresholds=Object.freeze([10,50,100]), rankLabels=Object.freeze(["ΣⅠ","ΣⅡ","ΣⅢ"]);
const fields=Object.freeze({attempt:"examCount",clear:"clearCount",perfect:"noMistakeClearCount"});
const legacyFields=Object.freeze({attempt:["examCount","attemptCount"],clear:["clearCount"],perfect:["noMistakeClearCount","noMissClearCount"]});
const object=v=>v!==null&&typeof v==="object"&&!Array.isArray(v)&&Object.getPrototypeOf(v)===Object.prototype;
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const int=v=>Number.isSafeInteger(v)&&v>=0;
const clone=v=>v===undefined?undefined:JSON.parse(JSON.stringify(v));
const schema=()=>nodeSchema??root.MathLabStorageSchema;
const unearnedImage="images/badges/exam/unearned.svg";
const image=(key,id)=>"images/badges/exam/"+key+"_"+id+".svg";
function empty(){return Object.fromEntries(SERIES.map(k=>[k,[null,null,null]]));}
function validDate(date){
 if(typeof date!=="string"||!/^\d{4}-\d{2}-\d{2}$/.test(date)||date.startsWith("0000"))return false;
 const time=Date.parse(date+"T00:00:00Z");return Number.isFinite(time)&&new Date(time).toISOString().slice(0,10)===date;
}
function legacyEarned(record){return object(record)&&own(record,"earnedDate")&&(record.earnedDate===null||validDate(record.earnedDate));}
// Raw legacy objects and unknown fields are never converted by normalization.
function normalize(raw){return raw===undefined?empty():clone(raw);}
function unknown(kind="invalid"){return {valid:false,kind,writable:false,counts:{attempt:null,clear:null,perfect:null},rawCounts:{attempt:null,clear:null,perfect:null},invalid:new Set(SERIES),checked:null};}
function v2Check(data,materialId){
 const s=schema();
 if(!s||!object(data)||data.schemaVersion!==2||data.exam?.schemaVersion!==2)return null;
 try{
  // Production readers always supply the material ID. With the documented
  // data-only API, use a compatible phase/count schema proven by the raw
  // data; do not assign a material ID or mutate the original record.
  const raw=JSON.stringify(data),ids=materialId===undefined?Object.keys(s.MATERIALS):[materialId];
  let matches=[];
  for(const id of ids){
   if(!own(s.MATERIALS,id))continue;
   const c=s.inspect(raw,{materialId:id});
   if(c.exam.writable)matches.push({id,checked:c});
  }
  if(!matches.length)return null;
  if(materialId===undefined&&data.exam.history!==null){
   const withHistory=matches.filter(m=>m.checked.exam.historyValid);
   if(withHistory.length)matches=withHistory;
  }
  // In a material-agnostic read, only identical derived badge counts/arrays
  // can be adopted. Never infer from different possible interpretations.
  const signature=x=>JSON.stringify([x.checked.exam.totals,x.checked.view.examBadges]);
  return matches.every(m=>signature(m)===signature(matches[0]))?matches[0]:null;
 }catch{return null;}
}
function countState(data,{materialId}={}){
 if(data===null||data===undefined)return {valid:true,kind:"new",writable:false,counts:{attempt:0,clear:0,perfect:0},rawCounts:{attempt:0,clear:0,perfect:0},invalid:new Set(),checked:null};
 if(!object(data))return unknown();
 if(own(data,"schemaVersion")&&data.schemaVersion!==2)return unknown("unknown");
 if(object(data.exam)&&own(data.exam,"schemaVersion")&&data.schemaVersion!==2)return unknown(data.exam.schemaVersion===2?"v2":"unknown");
 if(data.schemaVersion===2&&object(data.exam)&&own(data.exam,"schemaVersion")){
  if(data.exam.schemaVersion!==2)return unknown("unknown");
  const checked=v2Check(data,materialId);
  if(!checked)return unknown("v2");
  const counts=Object.fromEntries(SERIES.map(k=>[k,checked.checked.exam.totals[fields[k]]]));
  return {valid:true,kind:"v2",writable:true,counts,rawCounts:{...counts},invalid:new Set(),checked:checked.checked,materialId:checked.id};
 }
 // Read a recognisable previous format without authorizing any write/award.
 // A declared v2 envelope alone does not make the legacy exam activity new.
 if(data.schemaVersion===2&&!object(data.exam))return unknown("legacy");
 const exam=data.exam,summary=exam?.summary,summaryValid=(exam===undefined||object(exam))&&(summary===undefined||object(summary));
 if(!summaryValid)return unknown("legacy");
 const counts={},rawCounts={},invalid=new Set();
 for(const key of SERIES){
  const name=summary===undefined?undefined:legacyFields[key].find(k=>own(summary,k));
  const value=name===undefined?0:summary[name];rawCounts[key]=value;counts[key]=int(value)?value:null;
  if(!int(value))invalid.add(key);
 }
 if(counts.attempt!==null&&counts.clear!==null&&counts.attempt<counts.clear){invalid.add("attempt");invalid.add("clear");}
 if(counts.clear!==null&&counts.perfect!==null&&counts.clear<counts.perfect){invalid.add("clear");invalid.add("perfect");}
 return {valid:true,kind:"legacy",writable:false,counts,rawCounts,invalid,checked:null};
}
function inspect(data,opts={}){
 const c=countState(data,opts),raw=data?.examBadges;
 // Only a proven current aggregate may correct an earned date as excessive.
 // For unavailable aggregates preserve existing readable dates, but no
 // remaining count is inferred and no raw record is ever mutated.
 const badges=c.checked?.view?.examBadges??raw,series={};
 for(const key of SERIES){
  const valid=c.valid&&!c.invalid.has(key),group=object(badges)?badges[key]:undefined;
  const levels=RANKS.map((id,i)=>{
   let earned=false,known=false,earnedDate=null;
   if(c.kind==="new"){known=true;}
   else if(c.kind!=="unknown"){
    if(Array.isArray(group)){
     const v=group[i];earned=validDate(v);earnedDate=earned?v:null;
     known=earned||v===null||c.checked!==null&&c.checked!==undefined;
    }else if(object(group)){
     const v=group[id];earned=legacyEarned(v);earnedDate=earned?v.earnedDate:null;known=earned||v===null||c.kind==="legacy"&&!own(group,id);
    }else if(c.kind==="legacy"&&group===undefined){known=true;}
   }
   return {id,rank:rankLabels[i],threshold:thresholds[i],earned,known,earnedDate,remaining:valid?Math.max(0,thresholds[i]-c.counts[key]):null,image:earned?image(key,id):unearnedImage};
  });
  series[key]={label:labels[key],count:valid?c.counts[key]:null,valid,levels,highest:levels.findLast(x=>x.earned)??null,next:levels.find(x=>!x.earned&&x.known)??null};
 }
 return {valid:c.valid,series};
}
function dateInJapan(value=new Date()){
 if(!(value instanceof Date)||!Number.isFinite(value.getTime()))return null;
 const parts=Object.fromEntries(new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Tokyo",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(value).filter(x=>x.type!=="literal").map(x=>[x.type,x.value]));
 const result=parts.year.padStart(4,"0")+"-"+parts.month+"-"+parts.day;
 return validDate(result)?result:null;
}
function formalDelta(current,previous,now,materialId){
 if(!validDate(now)||!previous)return null;
 const post=countState(current,{materialId}),pre=countState(previous,{materialId:post.materialId??materialId});
 if(post.kind!=="v2"||pre.kind!=="v2"||!post.writable||!pre.writable||!post.checked.exam.historyValid)return null;
 const a=post.checked.view.exam,b=pre.checked.view.exam,h=a.history;
 if(!h||a.resetEpoch!==b.resetEpoch||h.examId===previous.exam?.history?.examId||now!==dateInJapan(new Date(h.examDate))||a.lastUpdated!==h.examDate)return null;
 const phases=schema().phasesFor(post.materialId),phase=h.phase,clear=h.result==="clear",perfect=clear&&h.incorrectCount===0&&h.rowTimeoutCount===0;
 for(const p of phases){
  const inc=p===phase?{examCount:1,clearCount:Number(clear),noMistakeClearCount:Number(perfect),totalCorrect:h.correctCount}:{examCount:0,clearCount:0,noMistakeClearCount:0,totalCorrect:0};
  for(const k of Object.keys(inc))if(!int(b.phases[p][k]+inc[k])||a.phases[p][k]!==b.phases[p][k]+inc[k])return null;
 }
 if(a.phases[phase].lastExamAt!==h.examDate)return null;
 return {post,pre};
}
function evaluate(data,{now,previous,materialId}={}){
 // The only award entry is a verified formal result candidate. No missing
 // history, legacy, identical receipt, or arbitrary view call may grant.
 const original=normalize(data?.examBadges),awards=[];
 const delta=formalDelta(data,previous,now,materialId);
 if(!delta)return {examBadges:original,awards};
 const {post,pre}=delta,examBadges=clone(post.checked.view.examBadges);
 for(const key of SERIES){
  // Protect any existing valid earned date. Candidate arrays are supplied by
  // the record builder from the prior corrected view, never generated anew.
  const previousDates=pre.checked.view.examBadges[key];
  const group=examBadges[key];
  if(previousDates.some((date,i)=>date!==null&&group[i]!==date))return {examBadges:original,awards:[]};
  // A changed candidate may not pre-award a date before the evaluator.
  if(group.some((date,i)=>date!==previousDates[i]))return {examBadges:original,awards:[]};
  for(const [i,id] of RANKS.entries())if(group[i]===null&&post.counts[key]>=thresholds[i]){
   group[i]=now;
   awards.push({series:key,id,rank:rankLabels[i],threshold:thresholds[i],label:labels[key],image:image(key,id),earnedDate:now});
  }
 }
 return {examBadges,awards};
}
return Object.freeze({series:SERIES,ranks:RANKS,labels,thresholds,empty,normalize,validDate,dateInJapan,countState,inspect,evaluate});
});
