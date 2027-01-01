/* One dedicated worker per accepted exam or manual practice-reset generation request. No DOM or storage access. */
(function (scope) {
  'use strict';
  const fail = code => ({ok:false, code});
  const errors = new Set([
    'INVALID_REQUEST','INVALID_MATERIAL','INVALID_MODE','INVALID_PHASE','INVALID_COUNT','INVALID_SETTINGS',
    'GENERATOR_FAILURE','EXHAUSTED_PROVEN','SEARCH_LIMIT_UNPROVEN','VALIDATION_FAILURE','TIMEOUT',
    'WORKER_UNAVAILABLE','WORKER_FAILED','STALE_RESPONSE','INTERNAL'
  ]);
  const plain = x => x !== null && typeof x === 'object' &&
    (Object.getPrototypeOf(x) === Object.prototype || Object.getPrototypeOf(x) === null);
  const own = (o,k) => Object.prototype.hasOwnProperty.call(o,k);
  const exactKeys = (o,ks) => plain(o) && Object.keys(o).length===ks.length && ks.every(k=>own(o,k));
  const validToken = value => Number.isSafeInteger(value) && value>0;
  const phases = ['early','middle','late'];
  let used=false, replied=false, engine=null;
  try {
    scope.importScripts('mathlab_linear.js?v=6.69-122101-approved-20270102');
    scope.importScripts('mathlab_engine.js?v=6.69-122101-approved-20270102');
    if(typeof scope.MathLABEngine?.execute==='function') engine=scope.MathLABEngine;
  } catch (_) { /* report a correlated failure on the one inbound request */ }

  function finish(token,result) {
    if(replied)return;
    replied=true;
    scope.onmessage=null;
    scope.onmessageerror=null;
    scope.removeEventListener?.("messageerror",onmessageerror);
    try {
      if(validToken(token))scope.postMessage({type:'result',token,result});
    } finally {
      scope.close();
    }
  }

  function requestError(message) {
    if(!exactKeys(message,['type','token','request'])||message.type!=='generate'||!validToken(message.token))return 'INVALID_REQUEST';
    const r=message.request;
    if(!exactKeys(r,['material','mode','phase','seed','count','previous']))return 'INVALID_REQUEST';
    // Only a fixed relative file name may be constructed: no URL, slash, query or path fragment.
    if(typeof r.material!=='string'||!/^[0-9]{6}$/.test(r.material))return 'INVALID_MATERIAL';
    if(r.mode!=='exam'&&r.mode!=='practice')return 'INVALID_MODE';
    if(r.mode==='practice'){
      // Only initialization S1 is newly admitted; other practice generation
      // stays on its existing generateRound route.
      if(phases.includes(r.phase))return 'INVALID_MODE';
      if(r.phase!==1)return 'INVALID_PHASE';
      if(r.count!==100)return 'INVALID_COUNT';
      if(!Array.isArray(r.previous)||r.previous.length!==0)return 'INVALID_REQUEST';
    }else if(!phases.includes(r.phase))return 'INVALID_PHASE';
    if(!Number.isSafeInteger(r.count)||r.count<=0)return 'INVALID_COUNT';
    if(typeof r.seed!=='string'||!r.seed.length||r.seed.length>1024)return 'INVALID_SETTINGS';
    if(!Array.isArray(r.previous)||(r.previous.length!==0&&r.previous.length!==r.count))return 'INVALID_REQUEST';
    // Previous data is mathematical Question data, not learning history or member data.
    for(let i=0;i<r.previous.length;i++){
      const q=r.previous[i];
      const keys=q?.type==='linear'
        ? ['type','number','id','variable','expression','attrs','answer']
        : ['number','id','terms','ops','attrs','answer'];
      if(!own(r.previous,i)||!exactKeys(q,keys)||
         q.number!==i+1||!engine.question(q)||!engine.exact(q))return 'INVALID_REQUEST';
    }
    return null;
  }

  async function onmessage(event) {
    if(used)return; // One instance, one request; no second result or second import.
    used=true;
    const message=event?.data;
    const token=plain(message)&&validToken(message.token)?message.token:null;
    let result;
    try {
      if(!engine){finish(token,fail('WORKER_FAILED'));return;}
      const code=requestError(message);
      if(code){finish(token,fail(code));return;}
      const r=message.request;
      try {
        // Fresh worker, no prior material definition may satisfy this request.
        delete scope.MathLabMaterial;
        scope.importScripts(r.material+'_mathlab.js?v=6.69-122101-approved-20270102');
      } catch (_) {finish(token,fail('WORKER_FAILED'));return;}
      const adapter=scope.MathLabMaterial;
      if(!adapter||typeof adapter.generate!=='function'||typeof adapter.validate!=='function'||
         !plain(adapter.metadata)||!engine.metadataValid(adapter.metadata)){
        finish(token,fail('INVALID_SETTINGS'));return;
      }
      if(adapter.metadata.materialId!==r.material){finish(token,fail('INVALID_MATERIAL'));return;}
      if(r.mode==='practice'&&r.seed!==engine.practiceSeed(adapter.metadata,1)){
        finish(token,fail('INVALID_SETTINGS'));return;
      }
      // execute independently validates request, generated mathematics and material conditions.
      result=await engine.execute(r,adapter);
      if(!plain(result)||typeof result.ok!=='boolean'||
         (result.ok?(!exactKeys(result,['ok','set'])||!plain(result.set)):
          (!exactKeys(result,['ok','code'])||!errors.has(result.code))))result=fail('INTERNAL');
    } catch (_) {
      result=fail('WORKER_FAILED'); // never transmit exception details or retained state
    }
    finish(token,result);
  }
  // The main thread owns the deadline and termination, including a synchronous worker that never yields.
  scope.onmessage=onmessage;
  function onmessageerror(){
    if(used)return;
    used=true;
    // No trustworthy correlation token: close. Main thread observes timeout/error and rejects.
    finish(null,fail('INVALID_REQUEST'));
  }
  scope.onmessageerror=onmessageerror;
  scope.addEventListener?.('messageerror',onmessageerror);
})(globalThis);
