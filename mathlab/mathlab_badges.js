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
 if(typeof s!=="string"||!/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(?:\.\d{1,3})?Z$/.test(s))return false;
 const t=Date.parse(s);if(!Number.isFinite(t))return false;
 return new Date(t).toISOString().replace(/\.\d{3}Z$/,"Z")===s.replace(/\.\d{1,3}Z$/,"Z");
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
  const round=data?.round?.currentRound;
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
 return {...state,highest,nextGoal:next?{key:next,threshold:state.thresholds[next],remaining:Math.max(0,state.thresholds[next]-state.starCount)}:null};
}
function inspect(data,learningStageEnd){
 const state=collectStars(data),thresholds=thresholdsFor(learningStageEnd),badges=normalizeBadges(data?.badges);
 return decorate({...state,thresholds,badges,eligible:state.valid&&thresholds!==null});
}
function evaluate(data,learningStageEnd,{mode="entry",previousStarCount=null,now=null}={}){
 const state=inspect(data,learningStageEnd),earned=[];
 let notify=false;
 if(state.eligible){
  if(mode==="entry"||mode==="progress"&&int(previousStarCount,0,MAX)&&previousStarCount<state.starCount&&validDate(now)){
   for(const k of KEYS)if(state.badges[k]===null&&state.starCount>=state.thresholds[k]){
    state.badges[k]=mode==="entry"?{earnedAt:null,starCount:null}:{earnedAt:now,starCount:state.starCount};earned.push(k);
   }
   notify=mode==="progress";
  }
 }
 return {...decorate(state),earned,notification:notify?(earned.at(-1)??null):null};
}
root.MathLabBadges=Object.freeze({info,emptyBadges,thresholdsFor,normalizeBadges,collectStars,inspect,evaluate});
})(typeof window!=="undefined"?window:globalThis);
