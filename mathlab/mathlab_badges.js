/* MathLAB shared material badges: pure derivation, no LocalStorage/UI writes. */
(function install(root){
"use strict";
const KEYS=Object.freeze(["learning","proficiency","mastery"]), MAX=500;
const info=Object.freeze({
 learning:Object.freeze({name:"修了バッジ",shortName:"修了",image:"images/badges/learning.png",color:"#2474d2"}),
 proficiency:Object.freeze({name:"習熟バッジ",shortName:"習熟",image:"images/badges/proficiency.png",color:"#c43c3c"}),
 mastery:Object.freeze({name:"制覇バッジ",shortName:"制覇",image:"images/badges/mastery.png",color:"#7b42ba"})
});
const object=v=>v!==null&&typeof v==="object"&&!Array.isArray(v);
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k),int=(x,min,max)=>Number.isInteger(x)&&x>=min&&x<=max;
function emptyBadges(){return {learning:null,proficiency:null,mastery:null};}
function thresholdsFor(s){if(!int(s,1,5))return null;return {learning:100*s,proficiency:100*s+(MAX-100*s)/2,mastery:MAX};}
function validDate(s){
 if(typeof s!=="string")return false;
 const m=s.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.\d{1,3})?(Z|[+-]\d{2}:\d{2})$/);
 if(!m||+m[1]<1||+m[2]<1||+m[2]>12||+m[3]<1||+m[4]>23||+m[5]>59||+m[6]>59||!Number.isFinite(Date.parse(s)))return false;
 const y=+m[1],leap=y%4===0&&(y%100!==0||y%400===0);
 if(+m[3]>[31,leap?29:28,31,30,31,30,31,31,30,31,30,31][+m[2]-1])return false;
 return m[7]==="Z"||(+m[7].slice(1,3)<=23&&+m[7].slice(4)<=59);
}
function normalizeRecord(x){
 if(!object(x)||!own(x,"earnedAt")||!own(x,"starCount"))return null;
 if(x.earnedAt!==null&&!validDate(x.earnedAt))return null;
 if(x.starCount!==null&&!int(x.starCount,1,MAX))return null;
 return {earnedAt:x.earnedAt,starCount:x.starCount};
}
function normalizeBadges(input){
 const b=emptyBadges();if(object(input))for(const k of KEYS)b[k]=normalizeRecord(input[k]);
 // A valid upper-tier history proves lower awards, never their dates/counts.
 const hi=KEYS.findLastIndex(k=>b[k]!==null);
 for(let i=0;i<hi;i++)if(b[KEYS[i]]===null)b[KEYS[i]]={earnedAt:null,starCount:null};
 return b;
}
function collectStars(data){
 try{
  if(data!==null&&data!==undefined&&(!object(data)||!object(data.round)))throw Error("学習記録が不正です");
  if(data!=null&&own(data,"schemaVersion")&&data.schemaVersion!==2)throw Error("保存形式が不明です");
  const round=data?.round?.currentRound;
  // Prior stages count only when their actual formal completion is proven.
  // In particular an advanced stage number alone is not completion evidence.
  const records=data?.round?.roundRecords;
  if(records!==undefined&&!Array.isArray(records))throw Error("正式完了記録が不正です");
  if(Array.isArray(records)){
   const stages=new Set();
   for(const r of records){
    if(!object(r)||!int(r.roundNumber,1,5)||stages.has(r.roundNumber)||!int(r.noMissClearCount,0,100)||!int(r.clearCount,0,100)||r.noMissClearCount+r.clearCount>100||r.completedAt!==null&&!validDate(r.completedAt)||round==null||r.roundNumber>round.roundNumber)throw Error("正式完了記録が不正です");
    stages.add(r.roundNumber);
   }
  }
  if(round!=null&&int(round.roundNumber,1,5)){
   for(let stage=1;stage<round.roundNumber;stage++){
    const r=records?.find(x=>x.roundNumber===stage);
    if(!r||r.noMissClearCount+r.clearCount!==100||!validDate(r.completedAt))throw Error("正式完了記録を確認できません");
   }
  }
  if(data?.schemaVersion===2&&!Array.isArray(records))throw Error("正式完了記録が不正です");
  if(round!=null){
   if(!object(round)||!int(round.roundNumber,1,5)||!Array.isArray(round.questionOrder)||round.questionOrder.length!==100||
      !round.questionOrder.every(id=>typeof id==="string"&&id.length>0)||new Set(round.questionOrder).size!==100||
      !object(round.questions)||Object.keys(round.questions).length!==100||
      !round.questionOrder.every(id=>own(round.questions,id)&&object(round.questions[id]))||!object(round.progress))throw Error("学習記録が不正です");
   const ids=new Set(round.questionOrder);
   // Existing access stageCounts remains unchanged; this stricter preflight
   // prevents malformed progress from implying new badges.
   for(const [id,p] of Object.entries(round.progress)){
    if(!ids.has(id)||!object(p)||typeof p.isCleared!=="boolean"||
       (own(p,"hasFirstAttemptMistake")&&typeof p.hasFirstAttemptMistake!=="boolean")||
       (own(p,"latestClearNoMiss")&&typeof p.latestClearNoMiss!=="boolean")||
       (!own(p,"latestClearNoMiss")&&!own(p,"hasFirstAttemptMistake"))||
       (!p.isCleared&&p.latestClearNoMiss===true))throw Error("学習進捗が不正です");
   }
  }
  if(typeof root.MathLabAccess?.stageCounts!=="function")throw Error("学習集計を利用できません");
  const stages=Array.from({length:5},(_,i)=>root.MathLabAccess.stageCounts(data,i+1));
  if(stages.some((x,i)=>!object(x)||x.stage!==i+1||!int(x.starCount,0,100)||!int(x.clearCount,0,100)||x.starCount>x.clearCount))throw Error("学習集計が不正です");
  const starCount=stages.reduce((n,s)=>n+s.starCount,0);if(!int(starCount,0,MAX))throw Error("学習集計が不正です");
  return {valid:true,starCount,error:null};
 }catch(e){return {valid:false,starCount:null,error:String(e?.message||e)};}
}
function decorate(state){
 const highest=KEYS.findLast(k=>state.badges[k]!==null)??null;
 const next=state.eligible?KEYS.find(k=>state.badges[k]===null):null;
 return {...state,highest,nextGoal:next&&state.known[next]?{key:next,threshold:state.thresholds[next],remaining:Math.max(0,state.thresholds[next]-state.starCount)}:null};
}
function inspect(data,learningStageEnd){
 const state=collectStars(data),thresholds=thresholdsFor(learningStageEnd),badges=normalizeBadges(data?.badges);
 const eligible=state.valid&&thresholds!==null;
 // A known unearned null and an unreadable/missing record are not equivalent.
 // Valid higher awards prove lower acquisition even when its detail is unknown.
 const known=Object.fromEntries(KEYS.map(k=>[k,data==null||badges[k]!==null||object(data.badges)&&own(data.badges,k)&&data.badges[k]===null]));
 // Full generation compatibility and storage snapshot/epoch comparison belong
 // to the record writer. This pure API must never authorize old or unreadable
 // badge data as a new candidate even when its display is interpretable.
 const writable=eligible&&data?.schemaVersion===2&&object(data.practice)&&typeof data.practice.resetEpoch==="string"&&/^[0-9a-f]{32}$/.test(data.practice.resetEpoch)&&object(data.badges)&&KEYS.every(k=>own(data.badges,k)&&(data.badges[k]===null||normalizeRecord(data.badges[k])!==null));
 return decorate({...state,thresholds,badges,eligible,writable,known});
}
function evaluate(data,learningStageEnd,{mode="entry",previousStarCount=null,now=null}={}){
 const state=inspect(data,learningStageEnd),earned=[];
 const progress=mode==="progress"&&int(previousStarCount,0,MAX)&&previousStarCount<state.starCount&&validDate(now);
 const canAward=state.writable&&(mode==="entry"||progress);
 let changed=false;
 if(canAward){
  // Proven upper-tier history can supply a lower award without inventing a
  // date or count. Such historical reconciliation is not a new achievement.
  for(const k of KEYS)if(data.badges[k]===null&&state.badges[k]!==null)changed=true;
  for(const k of KEYS)if(state.badges[k]===null&&state.starCount>=state.thresholds[k]){
   state.badges[k]=mode==="entry"?{earnedAt:null,starCount:null}:{earnedAt:now,starCount:state.starCount};
   earned.push(k);changed=true;
  }
 }
 return {...decorate(state),earned,changed,notification:canAward&&progress?(earned.at(-1)??null):null};
}
const api=Object.freeze({info,emptyBadges,thresholdsFor,normalizeBadges,collectStars,inspect,evaluate});
if(typeof module==="object"&&module.exports)module.exports=api;
root.MathLabBadges=api;
})(typeof window!=="undefined"?window:globalThis);
