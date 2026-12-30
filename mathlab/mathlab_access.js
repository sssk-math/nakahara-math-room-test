/* MathLAB common classroom access ver.1.03 */
(function install(root){
"use strict";
const VERSION="1.03", N=100, MAX=5, validId=id=>typeof id==="string"&&/^\d{6}$/.test(id), validMember=id=>typeof id==="string"&&/^(?:[1-3][1-5](?:0[1-9]|[12][0-9]|3[0-5])|6113|1013|0201|9999)$/.test(id);
const object=v=>!!v&&typeof v==="object"&&!Array.isArray(v);
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
// V2 advancement is not itself evidence of a completed prior stage. Keep the
// legacy read-only projection, but require persisted completion proof for V2.
function completedAtValid(value){
 if(typeof value!=="string")return false;
 const m=value.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.\d{1,3})?(Z|[+-]\d{2}:\d{2})$/);
 if(!m||+m[1]<1||+m[2]<1||+m[2]>12||+m[3]<1||+m[4]>23||+m[5]>59||+m[6]>59||!Number.isFinite(Date.parse(value)))return false;
 const y=+m[1],leap=y%4===0&&(y%100!==0||y%400===0);if(+m[3]>[31,leap?29:28,31,30,31,30,31,31,30,31,30,31][+m[2]-1])return false;
 return m[7]==="Z"||(+m[7].slice(1,3)<=23&&+m[7].slice(4)<=59);
}
function formalPastStage(data,stage){
 const records=data?.round?.roundRecords;
 if(!Array.isArray(records))return false;
 const matches=records.filter(r=>r?.roundNumber===stage);
 if(matches.length!==1)return false;
 const r=matches[0];
 return Number.isSafeInteger(r.noMissClearCount)&&r.noMissClearCount>=0&&Number.isSafeInteger(r.clearCount)&&r.clearCount>=0&&r.noMissClearCount+r.clearCount===N&&completedAtValid(r.completedAt);
}
const cache=new Map();let queue=Promise.resolve();
const base=root.document?.currentScript?.src;
const validatedProjections=new WeakSet();
function metadata(id,c){
 if(!validId(id)||!object(c))throw Error("教材設定が不正です: "+id);
 if(validatedProjections.has(c)){if(c.materialId!==id)throw Error("教材設定が不正です: "+id);return c;}
 // The new contract has exactly one metadata authority. A malformed nested
 // value must never fall back to the old top-level compatibility fields.
 const nested=own(c,"metadata"),m=nested?c.metadata:c;
 if((nested||m?.questionType==="linear")&&(!root.MathLABEngine?.metadataValid(m)||m.materialId!==id))throw Error("教材設定が不正です: "+id);
 if(!object(m)||m.materialId!==id||!Number.isInteger(m.learningStageEnd)||m.learningStageEnd<(nested?0:1)||m.learningStageEnd>MAX||typeof m.learningClearRate!=="number"||!Number.isFinite(m.learningClearRate)||m.learningClearRate<0||m.learningClearRate>1||!Array.isArray(m.prerequisiteMaterials)||!m.prerequisiteMaterials.every(p=>validId(p)&&p!==id)||new Set(m.prerequisiteMaterials).size!==m.prerequisiteMaterials.length)throw Error("教材設定が不正です: "+id);
 // Explicit prerequisite stages belong to the target, not the prerequisite
 // material's learning-stage end. Legacy numeric metadata keeps its projection.
 let prerequisiteStages;
 if(own(m,"prerequisiteStages")){
   const map=m.prerequisiteStages;
   if(!object(map)||Object.keys(map).length!==m.prerequisiteMaterials.length||
      !m.prerequisiteMaterials.every(p=>own(map,p)&&Array.isArray(map[p])&&map[p].length>0&&
        Array.from({length:map[p].length},(_,i)=>own(map[p],i)&&Number.isInteger(map[p][i])&&map[p][i]>=1&&map[p][i]<=MAX).every(Boolean)&&
        new Set(map[p]).size===map[p].length))throw Error("前提ステージ設定が不正です: "+id);
   prerequisiteStages=Object.freeze(Object.fromEntries(m.prerequisiteMaterials.map(p=>[p,Object.freeze([...map[p]])])));
 }else if(m.questionType==="linear")throw Error("前提ステージ設定が不正です: "+id);
 const projection=Object.freeze({materialId:id,materialName:String(m.materialName||id),learningStageEnd:m.learningStageEnd,learningClearRate:m.learningClearRate,prerequisiteMaterials:Object.freeze([...m.prerequisiteMaterials]),...(prerequisiteStages===undefined?{}:{prerequisiteStages})});
 validatedProjections.add(projection);return projection;
}
function loadMaterial(id){
 if(!validId(id))return Promise.reject(Error("教材番号が不正です"));
 if(cache.has(id))return cache.get(id);
 const task=queue.then(async()=>{
  if(root.MathLabMaterial?.metadata?.materialId===id||root.MathLabMaterial?.materialId===id)return metadata(id,root.MathLabMaterial);
  const previous=root.MathLabMaterial,had=own(root,"MathLabMaterial");
  const script=root.document.createElement("script");
  try{
   root.MathLabMaterial=undefined;
   script.src=new URL(id+"_mathlab.js?v=access-"+VERSION,base||root.document.baseURI).href;
   await new Promise((resolve,reject)=>{script.onload=resolve;script.onerror=()=>reject(Error("教材読込失敗: "+id));root.document.head.appendChild(script);});
   return metadata(id,root.MathLabMaterial);
  }finally{script.remove();if(had)root.MathLabMaterial=previous;else delete root.MathLabMaterial;}
 });
 queue=task.catch(()=>{});cache.set(id,task);task.catch(()=>{if(cache.get(id)===task)cache.delete(id);});return task;
}
// Full-adapter read access for declared mathematical source dependencies.
 // Use the existing serialized loader queue: global active adapter is restored
 // even on errors. No access/write to learning records and no generation call.
const adapterCache=new Map();
function loadMaterialAdapter(id,commonVersion){
 if(!validId(id)||typeof commonVersion!=="string"||!/^\d+\.\d{2}$/.test(commonVersion))
   return Promise.reject(Error("教材依存設定が不正です"));
 const key=id+":"+commonVersion;
 if(adapterCache.has(key))return adapterCache.get(key);
 const task=queue.then(async()=>{
  const previous=root.MathLabMaterial,had=own(root,"MathLabMaterial");
  const script=root.document.createElement("script");
  try{
   root.MathLabMaterial=undefined;
   script.src=new URL(id+"_mathlab.js?v="+commonVersion,base||root.document.baseURI).href;
   await new Promise((resolve,reject)=>{script.onload=resolve;script.onerror=()=>reject(Error("依存教材読込失敗: "+id));root.document.head.appendChild(script);});
   const a=root.MathLabMaterial;
   if(!a||a.metadata?.materialId!==id||!root.MathLABEngine?.metadataValid(a.metadata)||
      a.metadata.questionType!=="linear"||own(a.metadata,"judgmentSourceMaterials")||
      !Object.isFrozen(a)||!["judgeInput","getForcedStage","getForcedModel","getInitialStage"].every(name=>typeof a[name]==="function"))
      throw Error("依存教材設定が不正です: "+id);
   return a;
  }finally{script.remove();if(had)root.MathLabMaterial=previous;else delete root.MathLabMaterial;}
 });
 queue=task.catch(()=>{});adapterCache.set(key,task);
 task.catch(()=>{if(adapterCache.get(key)===task)adapterCache.delete(key);});
 return task;
}
function stageCounts(data,stage){
 if(!Number.isInteger(stage)||stage<1||stage>MAX)throw Error("ステージ番号が不正です");
 if(data&&own(data,"schemaVersion")&&data.schemaVersion!==2)throw Error("正式完了記録を確認できません");
 const round=data?.round?.currentRound;
 const result=(star,clear)=>({stage,starCount:star,clearCount:clear,missClearCount:clear-star,total:N});
 if(round==null)return result(0,0);
 if(!object(round)||!Number.isInteger(round.roundNumber)||round.roundNumber<1||round.roundNumber>MAX||!Array.isArray(round.questionOrder)||round.questionOrder.length!==N||!round.questionOrder.every(id=>typeof id==="string"&&id.length>0)||new Set(round.questionOrder).size!==N||!object(round.questions)||!round.questionOrder.every(id=>own(round.questions,id)&&object(round.questions[id]))||!object(round.progress))throw Error("学習記録が不正です");
 if(data?.schemaVersion===2){
  for(const [id,p] of Object.entries(round.progress)){
   if(!own(round.questions,id)||!round.questionOrder.includes(id)||!object(p)||typeof p.isCleared!=="boolean"||typeof p.hasFirstAttemptMistake!=="boolean"||
      own(p,"latestClearNoMiss")&&typeof p.latestClearNoMiss!=="boolean"||p.isCleared!==true&&p.latestClearNoMiss===true)throw Error("学習記録が不正です");
  }
 }
 if(stage<round.roundNumber){
  if(own(data,"schemaVersion")&&(data.schemaVersion!==2||!formalPastStage(data,stage)))throw Error("正式完了記録を確認できません");
  return result(N,N);
 }
 if(stage>round.roundNumber)return result(0,0);
 let star=0,clear=0;
 for(const id of round.questionOrder){const p=own(round.progress,id)?round.progress[id]:null;if(p?.isCleared===true){clear++;if(p.latestClearNoMiss===undefined?!p.hasFirstAttemptMistake:p.latestClearNoMiss===true)star++;}}
 return result(star,clear);
}
function readData(id,storage){
 const raw=storage.getItem("mathlab_test_"+id);
 if(raw===null)return null;
 const data=JSON.parse(raw);if(!object(data)||!object(data.round))throw Error("学習記録が不正です: "+id);return data;
}
async function evaluate(id,{storage=root.localStorage,loader=loadMaterial}={}){
 const response={materialId:id,allowed:false,reason:"error",prerequisites:[]};
 try{
  if(!validId(id))throw Error("教材番号が不正です");
  const member=storage.getItem("mathlab_number");
  if(!validMember(member))return {...response,reason:"unregistered"};
  const target=metadata(id,await loader(id));
  if(member==="9999")return {...response,allowed:true,reason:"teacher"};
  for(const p of target.prerequisiteMaterials){
   const config=metadata(p,await loader(p));
   const requiredStages=target.prerequisiteStages?.[p]??Array.from({length:config.learningStageEnd},(_,i)=>i+1);
   const data=requiredStages.length?readData(p,storage):null,required=target.prerequisiteStages===undefined?Math.ceil(N*config.learningClearRate):80;
   const stages=requiredStages.map(stage=>{const counts=stageCounts(data,stage);return {...counts,requiredStarCount:required,remainingStarCount:Math.max(0,required-counts.starCount),remainingClearCount:N-counts.clearCount,complete:counts.clearCount===N&&counts.starCount>=required};});
   response.prerequisites.push({materialId:p,materialName:config.materialName,stages,complete:stages.every(s=>s.complete)});
  }
  response.allowed=response.prerequisites.every(p=>p.complete);response.reason=response.allowed?"allowed":"locked";return response;
 }catch(error){return {...response,allowed:false,reason:"error",error:String(error?.message||error)};}
}
root.MathLabAccess=Object.freeze({version:VERSION,loadMaterial,loadMaterialAdapter,stageCounts,evaluate,validMember});
})(window);
