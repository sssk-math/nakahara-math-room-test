/* MathLAB exam badges — pure derivation and award calculation.
 * No UI, LocalStorage, migration, retrospective awards, or notification writes.
 */
(function install(root){
"use strict";
const SERIES=Object.freeze(["attempt","clear","perfect"]), RANKS=Object.freeze(["sigma1","sigma2","sigma3"]);
const labels=Object.freeze({attempt:"受検",clear:"クリア",perfect:"ノーミス"});
const thresholds=Object.freeze([10,50,100]), rankLabels=Object.freeze(["ΣⅠ","ΣⅡ","ΣⅢ"]);
const fields=Object.freeze({attempt:["examCount","attemptCount"],clear:["clearCount"],perfect:["noMistakeClearCount","noMissClearCount"]});
const object=v=>v!==null&&typeof v==="object"&&!Array.isArray(v);
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const int=v=>Number.isSafeInteger(v)&&v>=0;
const unearnedImage="images/badges/exam/unearned.svg";
const image=(key,id)=>"images/badges/exam/"+key+"_"+id+".svg";
function empty(){return Object.fromEntries(SERIES.map(k=>[k,Object.fromEntries(RANKS.map(r=>[r,null]))]));}
function validDate(date){
 if(typeof date!=="string"||!/^\d{4}-\d{2}-\d{2}$/.test(date))return false;
 const time=Date.parse(date+"T00:00:00Z");return Number.isFinite(time)&&new Date(time).toISOString().slice(0,10)===date;
}
function earnedRecord(record){return object(record)&&own(record,"earnedDate")&&(record.earnedDate===null||validDate(record.earnedDate));}
// Missing fields are complemented in memory only. Unknown fields and malformed
// values are never overwritten or inferred from counts/upper-tier awards.
function normalize(raw){
 if(raw===undefined)return empty();
 if(!object(raw))return raw;
 const out={...raw};
 for(const key of SERIES){
  if(!own(raw,key)){out[key]=empty()[key];continue;}
  if(!object(raw[key]))continue;
  const series={...raw[key]};for(const rank of RANKS)if(!own(series,rank))series[rank]=null;
  out[key]=series;
 }
 return out;
}
function countState(data){
 const valid=data===undefined||data===null||object(data);
 const exam=data?.exam;
 const examValid=valid&&(exam===undefined||object(exam));
 const summary=exam?.summary;
 const summaryValid=examValid&&(summary===undefined||object(summary));
 const counts={},rawCounts={},invalid=new Set();
 for(const key of SERIES){
  let value=0;
  if(!summaryValid){value=undefined;invalid.add(key);}
  else if(summary!==undefined){const name=fields[key].find(k=>own(summary,k));if(name)value=summary[name];}
  rawCounts[key]=value;counts[key]=int(value)?value:null;
  if(!int(value))invalid.add(key);
 }
 if(counts.attempt!==null&&counts.clear!==null&&counts.attempt<counts.clear){invalid.add("attempt");invalid.add("clear");}
 if(counts.clear!==null&&counts.perfect!==null&&counts.clear<counts.perfect){invalid.add("clear");invalid.add("perfect");}
 return {valid,counts,rawCounts,invalid};
}
function inspect(data){
 const c=countState(data),badges=normalize(data?.examBadges),series={};
 for(const key of SERIES){
  const valid=c.valid&&!c.invalid.has(key);
  const group=object(badges)&&object(badges[key])?badges[key]:null;
  const levels=RANKS.map((id,i)=>{
   const record=group?group[id]:undefined,earned=earnedRecord(record),known=record===null||earned;
   return {id,rank:rankLabels[i],threshold:thresholds[i],earned,known,earnedDate:earned?record.earnedDate:null,remaining:valid?Math.max(0,thresholds[i]-c.counts[key]):null,image:earned?image(key,id):unearnedImage};
  });
  series[key]={label:labels[key],count:valid?c.counts[key]:null,valid,levels,highest:levels.findLast(x=>x.earned)??null,next:levels.find(x=>!x.earned&&x.known)??null};
 }
 return {valid:c.valid,series};
}
function evaluate(data,{now,previous}={}){
 const state=countState(data),before=previous===undefined?null:countState(previous),examBadges=normalize(data?.examBadges),awards=[];
 if(!state.valid||!object(data)||!object(examBadges)||!validDate(now))return {examBadges,awards};
 for(const key of SERIES){
  if(state.invalid.has(key)||before?.invalid.has(key)||!object(examBadges[key]))continue;
  const group=examBadges[key];
  for(const [i,id] of RANKS.entries())if(group[id]===null&&state.counts[key]>=thresholds[i]){
   group[id]={earnedDate:now};awards.push({series:key,id,rank:rankLabels[i],threshold:thresholds[i],label:labels[key],image:image(key,id),earnedDate:now});
  }
 }
 return {examBadges,awards};
}
function dateInJapan(value=new Date()){
 const parts=Object.fromEntries(new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Tokyo",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(value).filter(x=>x.type!=="literal").map(x=>[x.type,x.value]));
 return parts.year+"-"+parts.month+"-"+parts.day;
}
root.MathLabExamBadges=Object.freeze({series:SERIES,ranks:RANKS,labels,thresholds,empty,normalize,validDate,dateInJapan,countState,inspect,evaluate});
})(typeof window!=="undefined"?window:globalThis);
