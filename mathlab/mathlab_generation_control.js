/* MathLAB common generation control: exam and explicit manual reset S1. No storage writes. */
(function(root){
"use strict";
const engine=()=>root.MathLABEngine;
const errorCodes=new Set("INVALID_REQUEST INVALID_MATERIAL INVALID_MODE INVALID_PHASE INVALID_COUNT INVALID_SETTINGS GENERATOR_FAILURE EXHAUSTED_PROVEN SEARCH_LIMIT_UNPROVEN VALIDATION_FAILURE TIMEOUT WORKER_UNAVAILABLE WORKER_FAILED STALE_RESPONSE INTERNAL".split(" "));
const fail=code=>({ok:false,code});
const plain=x=>x!==null&&typeof x==="object"&&(Object.getPrototypeOf(x)===Object.prototype||Object.getPrototypeOf(x)===null);
const exactKeys=(x,keys)=>plain(x)&&Object.keys(x).length===keys.length&&keys.every(k=>Object.hasOwn(x,k));
const copy=x=>JSON.parse(JSON.stringify(x));
const freeze=x=>{if(x&&typeof x==="object"){Object.values(x).forEach(freeze);Object.freeze(x)}return x};
// Preserve the raw mathematical question, never a UI label or answer history.
const originalQuestions=qs=>qs.map(q=>q.type==="linear"
 ? {type:q.type,number:q.number,id:q.id,variable:q.variable,expression:q.expression,answer:q.answer,attrs:q.attrs}
 : {number:q.number,id:q.id,terms:q.terms,ops:q.ops,answer:q.answer,attrs:q.attrs});
const realCurrent=fn=>{try{return fn()===true}catch{return false}};
function examRequest(metadata,phase,previous=[]){
 const e=engine();
 if(!e||!e.metadataValid(metadata)||!metadata.supportsExam)throw new TypeError("INVALID_SETTINGS");
 const config=e.resolveExamConfig(metadata,phase);
 if(!config)throw new TypeError("INVALID_PHASE");
 const request={material:metadata.materialId,mode:"exam",phase,seed:e.examSeed(),count:config.questionCount,previous:copy(previous)};
 const bad=e.requestError(request,metadata);
 if(bad)throw new TypeError(bad);
 request.previous=originalQuestions(request.previous);
 return request;
}
function practiceResetRequest(metadata){
 const e=engine();
 if(!e||!e.metadataValid(metadata))throw new TypeError("INVALID_SETTINGS");
 const request={material:metadata.materialId,mode:"practice",phase:1,seed:e.practiceSeed(metadata,1),count:100,previous:[]};
 const bad=e.requestError(request,metadata);
 if(bad)throw new TypeError(bad);
 return request;
}
function create({onPreparing=()=>{},onSettled=()=>{}}={}){
 let active=null, sequence=0;
 function finish(job,result){
  if(active!==job||job.settled)return;
  // Invalidate before any external callback or termination.
  job.settled=true;active=null;
  root.clearTimeout(job.prepareTimer);root.clearTimeout(job.deadlineTimer);
  const worker=job.worker;job.worker=null;
  if(worker){
   worker.onmessage=null;worker.onerror=null;worker.onmessageerror=null;
   try{worker.removeEventListener?.("messageerror",job.messageError)}catch{}
   try{worker.terminate()}catch{}
  }
  job.resolve(result);
  try{onSettled(result)}catch{}
 }
 function start(request,metadata,isCurrent){
  if(active)return Promise.resolve(fail("STALE_RESPONSE"));
  const e=engine();
  if(!e||!e.metadataValid(metadata))return Promise.resolve(fail("INVALID_SETTINGS"));
  let r,m;
  try{
   if(!exactKeys(request,["material","mode","phase","seed","count","previous"])||!["exam","practice"].includes(request.mode))return Promise.resolve(fail("INVALID_REQUEST"));
   if(request.mode==="exam"){
    if(!metadata.supportsExam)return Promise.resolve(fail("INVALID_SETTINGS"));
    if(isCurrent===undefined)isCurrent=()=>true;
    if(typeof request.seed!=="string"||!/^[0-9a-f]{32}$/.test(request.seed))return Promise.resolve(fail("INVALID_REQUEST"));
   }else{
    if(typeof isCurrent!=="function")return Promise.resolve(fail("STALE_RESPONSE"));
    if(request.phase!==1)return Promise.resolve(fail("INVALID_PHASE"));
    if(request.seed!==e.practiceSeed(metadata,1))return Promise.resolve(fail("INVALID_SETTINGS"));
   }
   r=copy(request);m=copy(metadata);
   const bad=e.requestError(r,m);if(bad)return Promise.resolve(fail(bad));
   r.previous=originalQuestions(r.previous);
  }catch{return Promise.resolve(fail("INVALID_REQUEST"))}
  if(!realCurrent(isCurrent))return Promise.resolve(fail("STALE_RESPONSE"));
  if(typeof root.Worker!=="function"||!root.performance||typeof root.performance.now!=="function")return Promise.resolve(fail("WORKER_UNAVAILABLE"));
  return new Promise(resolve=>{
   const started=root.performance.now();
   const job={token:++sequence,deadline:r.mode==="exam"?started+3000:null,worker:null,prepareTimer:null,deadlineTimer:null,
    fixedPhase:r.phase,request:r,settled:false,resolve};
   active=job;
   const live=()=>active===job&&!job.settled;
   const expired=()=>job.deadline!==null&&root.performance.now()>=job.deadline;
   const timeout=()=>{if(!live())return;if(expired())finish(job,fail("TIMEOUT"));else job.deadlineTimer=root.setTimeout(timeout,Math.max(0,job.deadline-root.performance.now()))};
   const prepare=()=>{
    if(!live())return;
    if(expired()){finish(job,fail("TIMEOUT"));return}
    const elapsed=root.performance.now()-started;
    if(elapsed<300){job.prepareTimer=root.setTimeout(prepare,300-elapsed);return}
    try{onPreparing()}catch{finish(job,fail("INTERNAL"))}
   };
   try{
    job.prepareTimer=root.setTimeout(prepare,300);
    if(job.deadline!==null)job.deadlineTimer=root.setTimeout(timeout,3000);
    const worker=new root.Worker("mathlab_generation_worker.js?v=6.72-122201-approved-20270102");
    job.worker=worker;
    if(expired()){finish(job,fail("TIMEOUT"));return}
    worker.onmessage=event=>{
     if(!live())return;
     if(expired()){finish(job,fail("TIMEOUT"));return}
     let result;
     try{
      const message=event.data;
      if(!exactKeys(message,["type","token","result"])||message.type!=="result"||message.token!==job.token){finish(job,fail("STALE_RESPONSE"));return}
      result=message.result;
      if(!plain(result)||typeof result.ok!=="boolean"){finish(job,fail("VALIDATION_FAILURE"));return}
      if(!result.ok){
       if(!exactKeys(result,["ok","code"])||!errorCodes.has(result.code)){finish(job,fail("VALIDATION_FAILURE"));return}
       finish(job,fail(result.code));return
      }
      // Structural checks only: exact rational recomputation and material validator ran inside Worker.
      if(!exactKeys(result,["ok","set"])||!e.structural(r,m,result.set)){finish(job,fail("VALIDATION_FAILURE"));return}
      if(JSON.stringify(metadata)!==JSON.stringify(m)||!realCurrent(isCurrent)){finish(job,fail("STALE_RESPONSE"));return}
      // A delayed callback or expensive structural validation must never bypass the deadline.
      if(expired()){finish(job,fail("TIMEOUT"));return}
      if(r.mode==="practice"){
       // Reset candidate is detached from the incoming event and immutable
       // until the separately authorized, snapshot-checked storage operation.
       if(JSON.stringify(metadata)!==JSON.stringify(m)){finish(job,fail("STALE_RESPONSE"));return}
       finish(job,{ok:true,set:freeze(copy(result.set))});
      }else finish(job,{ok:true,set:result.set});
     }catch{finish(job,fail("VALIDATION_FAILURE"))}
    };
    worker.onerror=()=>{if(live())finish(job,fail(expired()?"TIMEOUT":"WORKER_FAILED"))};
    job.messageError=()=>{if(live())finish(job,fail(expired()?"TIMEOUT":"WORKER_FAILED"))};
    worker.onmessageerror=job.messageError;
    // Some engines lack the onmessageerror IDL handler on Worker. Listen explicitly as well.
    worker.addEventListener?.("messageerror",job.messageError);
    worker.postMessage({type:"generate",token:job.token,request:r});
    if(expired())finish(job,fail("TIMEOUT"));
   }catch{finish(job,fail(expired()?"TIMEOUT":"WORKER_FAILED"))}
  });
 }
 return Object.freeze({start,cancel(){if(active)finish(active,fail("STALE_RESPONSE"))},busy:()=>active!==null});
}
const api=Object.freeze({create,examRequest,practiceResetRequest});
if(typeof module==="object"&&module.exports)module.exports=api;else root.MathLABGenerationControl=api;
})(globalThis);
