/* Shared short-lived write gate. Learning data stays exclusively in LocalStorage.
 * IDB serializes cooperating writers; the store is intentionally always empty.
 */
(function (root, factory) {
  const api = factory(root);
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.MathLabStorageGate = api;
})(typeof globalThis === 'object' ? globalThis : this, function (root) {
  'use strict';
  const DB = 'mathlab-write-guard', VERSION = 1, STORE = 'gate';
  const CHANNEL = 'mathlab-write-guard-presence-v1';
  const MESSAGE = '数学LABは1つのタブで開いてください。ほかのタブを閉じ、記録を確認してください。';
  const ok = (code, extra) => ({ok:true, code, ...extra});
  const fail = (code, extra) => ({ok:false, code, ...extra});
  const own = (o, k) => Object.prototype.hasOwnProperty.call(o, k);
  function create(options={}) {
    const get = (k, fallback) => { try { return own(options,k) ? options[k] : fallback(); } catch (_) { return null; } };
    const storage = get('storage',()=>root.localStorage);
    const idb = get('indexedDB',()=>root.indexedDB);
    const BC = get('BroadcastChannel',()=>root.BroadcastChannel);
    const events = get('events',()=>root);
    const doc = get('document',()=>root.document);
    const timeoutMs = options.timeoutMs === undefined ? 1500 : Number(options.timeoutMs);
    const presenceMs = options.presenceMs === undefined ? 100 : Number(options.presenceMs);
    const now = typeof options.now === 'function' ? options.now : () => (root.performance && root.performance.now ? root.performance.now() : Date.now());
    const tracked = typeof options.trackKey === 'function' ? options.trackKey : k => typeof k==='string' && /^mathlab(?:_|$)/i.test(k);
    const observed = new Map(), peers = new Set();
    let db=null, channel=null, closed=false, openPending=null, readyPending=null, busy=false, cancelCommit=null;
    let initialized=false, restricted=null, uncertain=null, recoveryReady=false, generation=0;
    let tabId;
    try { const bytes = new Uint8Array(16); root.crypto.getRandomValues(bytes); tabId=Array.from(bytes,b=>b.toString(16).padStart(2,'0')).join(''); }
    catch (_) { tabId=String(Date.now())+'-'+Math.random().toString(36).slice(2)+'-'+Math.random().toString(36).slice(2); }
    const listeners=[];
    function state() { return {readOnly:closed||!initialized||!db||!!restricted||!!uncertain,code:closed?'CLOSED':restricted||(uncertain?'UNCERTAIN':(!initialized||!db?'UNAVAILABLE':'OK')),busy,peerCount:peers.size,notificationAvailable:!!channel,uncertain:!!uncertain}; }
    function block(code) { if (!closed) restricted=code; }
    function notifyState() { if(typeof options.onStatus==='function'){const value=state();setTimeout(()=>{try{options.onStatus(value);}catch(_){}},0);} }
    function result(code, extra) { return fail(code,{message:MESSAGE,...extra}); }
    function signalConflict() { if (!restricted || restricted==='CONFLICT') block('CONFLICT'); notifyState(); }
    function rawRead(key) {
      if (typeof key!=='string'||!key.length) throw Error('INVALID_KEY');
      if (!storage||typeof storage.getItem!=='function') throw Error('STORAGE_UNAVAILABLE');
      const raw=storage.getItem(key);
      if (raw!==null && typeof raw!=='string') throw Error('INVALID_RAW');
      return raw;
    }
    function read(key) {
      let raw;
      try { raw=rawRead(key); } catch (e) { block('UNAVAILABLE');notifyState();throw e; }
      if(observed.has(key)&&observed.get(key)!==raw) signalConflict();
      else observed.set(key,raw);
      return raw;
    }
    function snapshot(key) { return {key,raw:read(key)}; }
    function onStorage(event) {
      if (event && event.storageArea && event.storageArea!==storage) return;
      const key=event?.key;
      if (key===null || observed.has(key) || tracked(key)) signalConflict();
    }
    function checkObserved() {
      if (closed) return;
      try { for(const [key,raw] of observed) if(rawRead(key)!==raw){signalConflict();break;} }
      catch (_) { block('UNAVAILABLE'); notifyState(); }
    }
    function listen(target,name,fn) {
      if(target&&typeof target.addEventListener==='function') {target.addEventListener(name,fn);listeners.push([target,name,fn]);}
    }
    function send(type) {
      if (channel) { try { channel.postMessage({type,tabId}); } catch (_) { /* comparison and IDB remain mandatory */ } }
    }
    function installPresence() {
      if(channel||typeof BC!=='function') return;
      try {
        channel=new BC(CHANNEL);
        channel.onmessage=event=>{
          if(closed) return;
          const d=event?.data;
          if(!d||typeof d.tabId!=='string'||!d.tabId||d.tabId===tabId) return;
          if(d.type==='bye'){peers.delete(d.tabId);return;}
          if(d.type!=='hello'&&d.type!=='present') return;
          peers.add(d.tabId); signalConflict();
          if(d.type==='hello') send('present');
        };
      } catch (_) { channel=null; }
    }
    listen(events,'storage',onStorage);
    listen(events,'pageshow',()=>{checkObserved();send('hello');});
    listen(events,'pagehide',()=>send('bye'));
    listen(doc,'visibilitychange',()=>{if(!doc.hidden){checkObserved();send('hello');}});
    function open(){
      if(db) return Promise.resolve(ok('OK'));
      if(openPending) return openPending;
      const token=generation;
      openPending=new Promise(resolve=>{
        let done=false,request=null,timer=null;
        const finish=(r)=>{
          if(done) return;
          done=true; if(timer!==null) clearTimeout(timer);
          if(!r.ok){block(r.code);notifyState();}
          resolve(r);
        };
        if(!idb||typeof idb.open!=='function'||!storage||!Number.isFinite(timeoutMs)||timeoutMs<=0){finish(result('UNAVAILABLE'));return;}
        timer=setTimeout(()=>finish(result('TIMEOUT')),timeoutMs);
        try {
          request=idb.open(DB,VERSION);
          request.onupgradeneeded=event=>{
            try {
              const d=request.result;
              if(done||closed||token!==generation){event.target.transaction?.abort();return;}
              if(!d.objectStoreNames.contains(STORE)) d.createObjectStore(STORE);
            } catch (_) {try{event.target.transaction?.abort();}catch(_2){} finish(result('UNAVAILABLE'));}
          };
          request.onblocked=()=>finish(result('UNAVAILABLE',{reason:'BLOCKED'}));
          request.onerror=()=>finish(result('UNAVAILABLE',{reason:'OPEN_FAILED'}));
          request.onsuccess=()=>{
            const d=request.result;
            if(done||closed||token!==generation) {try{d.close();}catch(_){} return;}
            if(!d.objectStoreNames.contains(STORE)){try{d.close();}catch(_){}finish(result('UNAVAILABLE'));return;}
            db=d;
            db.onversionchange=()=>{try{d.close();}catch(_){} if(db===d){db=null;block('UNAVAILABLE');notifyState();}};
            db.onclose=()=>{if(db===d){db=null;block('UNAVAILABLE');notifyState();}};
            finish(ok('OK'));
          };
        } catch (_) {finish(result('UNAVAILABLE',{reason:'OPEN_FAILED'}));}
      }).finally(()=>{openPending=null;});
      return openPending;
    }
    function probe(){
      return new Promise(resolve=>{
        let tx=null,finished=false, timer=null;
        const finish=r=>{if(finished)return;finished=true;clearTimeout(timer);if(!r.ok){block(r.code);notifyState();try{tx?.abort();}catch(_){}}resolve(r);};
        timer=setTimeout(()=>finish(result('TIMEOUT',{reason:'GATE_PROBE'})),timeoutMs);
        try {
          tx=db.transaction(STORE,'readwrite');
          tx.oncomplete=()=>finish(ok('OK'));
          tx.onabort=()=>finish(result('UNAVAILABLE',{reason:'GATE_PROBE_ABORT'}));
          tx.onerror=()=>{/* abort is authoritative */};
          const req=tx.objectStore(STORE).get('coordination');
          req.onerror=()=>finish(result('UNAVAILABLE',{reason:'GATE_PROBE_REQUEST'}));
        }catch(_){finish(result('UNAVAILABLE',{reason:'GATE_PROBE'}));}
      });
    }
    async function initialize(){
      if(closed) return result('CLOSED');
      installPresence(); send('hello');
      const opened=await open();
      if(!opened.ok) return opened;
      if(closed)return result('CLOSED');
      const probed=await probe();
      if(!probed.ok)return probed;
      if(channel && Number.isFinite(presenceMs) && presenceMs>0) await new Promise(r=>setTimeout(r,presenceMs));
      if(closed) return result('CLOSED');
      if(peers.size) signalConflict();
      initialized=true;
      notifyState();
      return restricted?result(restricted):(uncertain?ok('RECOVERY_ONLY'):ok('OK'));
    }
    function ready(){
      if(closed) return Promise.resolve(result('CLOSED'));
      if(readyPending) return readyPending;
      if(initialized) return Promise.resolve(state().readOnly?result(state().code):ok('OK'));
      if(restricted) return Promise.resolve(result(restricted));
      readyPending=initialize().finally(()=>{readyPending=null;});
      return readyPending;
    }
    async function recheck(){
      if(closed) return result('CLOSED');
      if(busy||readyPending||openPending) return result('BUSY');
      // Explicit user recovery only; never changes caller's expectedRaw or resubmits a mutation.
      generation++; initialized=false; restricted=null; recoveryReady=!!uncertain; peers.clear(); observed.clear();
      if(db){try{db.close();}catch(_){} db=null;}
      return ready();
    }
    function validRaw(x){return x===null||typeof x==='string';}
    function validKey(x){return typeof x==='string'&&!!x.length;}
    function commit(request={}){
      if(!request||!validKey(request.key)||!validRaw(request.expectedRaw)||
         typeof request.build!=='function'||(request.receipt!==undefined&&typeof request.receipt!=='function')||(own(request,'recoveryRaw')&&!validRaw(request.recoveryRaw))) return Promise.resolve(result('BUILD_FAILED',{reason:'INVALID_REQUEST'}));
      return run([{key:request.key,expectedRaw:request.expectedRaw,build:request.build,receipt:request.receipt,hasRecoveryRaw:own(request,'recoveryRaw'),recoveryRaw:request.recoveryRaw}],false);
    }
    function commitMany(request={}){
      const entries=request?.entries;
      if(!Array.isArray(entries)||!entries.length||entries.some(e=>!e||!validKey(e.key)||!validRaw(e.expectedRaw)||!validRaw(e.raw))||new Set(entries.map(e=>e.key)).size!==entries.length) return Promise.resolve(result('BUILD_FAILED',{reason:'INVALID_REQUEST'}));
      // Multi-key settings keep their original keys. All expected values are compared
      // before the first write. This does not claim cross-key atomicity or rollback.
      return run(entries.map(e=>({key:e.key,expectedRaw:e.expectedRaw,requestedRaw:e.raw,build:()=>({raw:e.raw})})),true);
    }
    async function run(entries,batch){
      if(closed)return result('CLOSED');
      if(busy)return result('BUSY');
      const recovering=!!uncertain;
      if(recovering){
        // A manual recheck is necessary but does not resolve an uncertain write.
        // Only the original mutation's exact key(s) and snapshot may be reviewed.
        // No builder is called and no mutation is performed during reconciliation.
        if(!recoveryReady||!initialized||!db||restricted||peers.size)return result(state().code);
        if(uncertain.batch!==batch||entries.length!==uncertain.before.size||
           entries.some(e=>!uncertain.before.has(e.key)||uncertain.before.get(e.key)!==e.expectedRaw||
             (batch&&uncertain.changes.get(e.key)!==e.requestedRaw)))return result('UNCERTAIN',{reason:'UNRESOLVED_OTHER_MUTATION'});
        if(!batch){
          const e=entries[0];
          const exactCandidate=e.hasRecoveryRaw&&e.recoveryRaw===uncertain.changes.get(e.key);
          const exactReceipt=typeof uncertain.receipt==='function'&&e.receipt===uncertain.receipt;
          if(!exactCandidate&&!exactReceipt)return result('UNCERTAIN',{reason:'UNRESOLVED_OTHER_MUTATION'});
        }
      }else{
        const isReady=await ready();
        if(!isReady.ok)return isReady;
        if(closed||state().readOnly)return result(state().code);
      }
      if(busy)return result('BUSY');
      busy=true;
      try {
        return await new Promise(resolve=>{
          let tx=null, req=null, timer=null, finished=false, callbackDone=false, wrote=false, callbackResult=null;
          const deadline=now()+timeoutMs, token=generation, changes=new Map(), written=[];
          const originalBefore=new Map(entries.map(e=>[e.key,e.expectedRaw]));
          const extra=(raws)=>batch?{raws:Object.fromEntries(raws),written:[...written]}:{raw:raws.get(entries[0].key)};
          const cleanup=()=>{if(timer!==null)clearTimeout(timer);cancelCommit=null;};
          const complete=r=>{if(finished)return;finished=true;cleanup();resolve(r);};
          const ambiguous=reason=>{
            uncertain={batch,before:new Map(originalBefore),changes:new Map(changes),written:[...written],receipt:batch?null:entries[0].receipt};
            recoveryReady=false;block('UNCERTAIN');notifyState();
            return result('UNCERTAIN',{...extra(changes),reason});
          };
          const abort=()=>{try{tx?.abort();}catch(_){}};
          function stop(code,reason) {
            if(finished) return;
            if(wrote){complete(ambiguous(reason||code));}
            else {if(recovering)recoveryReady=false;block(code);notifyState();complete(result(code,{reason}));}
            abort();
          }
          function finishCallback(r){callbackDone=true;callbackResult=r;}
          cancelCommit=()=>stop('CLOSED','CLOSED');
          timer=setTimeout(()=>stop('TIMEOUT','DEADLINE'),timeoutMs);
          try {
            tx=db.transaction(STORE,'readwrite');
            tx.onabort=()=>{
              if(finished)return;
              if(wrote)complete(ambiguous('ABORT_AFTER_WRITE'));
              else{block('UNAVAILABLE');notifyState();complete(result('UNAVAILABLE',{reason:'TRANSACTION_ABORT'}));}
            };
            tx.onerror=()=>{/* abort event is the transaction outcome */};
            tx.oncomplete=()=>{
              if(finished)return;
              if(now()>=deadline){stop('TIMEOUT','DEADLINE');return;}
              if(!callbackDone||!callbackResult){stop('UNAVAILABLE','NO_CALLBACK');return;}
              if(callbackResult.ok&&(restricted||peers.size)){
                if(wrote)complete(ambiguous('CONFLICT_BEFORE_CONFIRMATION'));
                else complete(result(restricted||'CONFLICT'));
                return;
              }
              if(callbackResult.ok){
                for(const [key,raw] of changes)observed.set(key,raw);
                if(recovering&&callbackResult.code==='ALREADY_SAVED'){uncertain=null;recoveryReady=false;}
              }
              complete(callbackResult);
            };
            req=tx.objectStore(STORE).get('coordination');
            req.onerror=()=>stop('UNAVAILABLE','GATE_REQUEST_FAILED');
            req.onsuccess=()=>{
              // Deliberately synchronously under the readwrite object-store lock.
              if(finished)return;
              if(closed||token!==generation){stop('CLOSED','CLOSED');return;}
              if(now()>=deadline){stop('TIMEOUT','DEADLINE');return;}
              if(restricted||peers.size){finishCallback(result(restricted||'CONFLICT'));return;}
              const before=new Map();
              try{for(const e of entries)before.set(e.key,rawRead(e.key));}
              catch(_){stop('UNAVAILABLE','READ_FAILED');return;}
              if(recovering){
                let confirmed=entries.every(e=>before.get(e.key)===uncertain.changes.get(e.key));
                // Use the ORIGINAL pending operation's receipt, never a newly
                // supplied predicate that could acknowledge a different mutation.
                if(!confirmed&&!batch&&typeof uncertain.receipt==='function'){
                  try{confirmed=uncertain.receipt(before.get(entries[0].key))===true;}catch(_){confirmed=false;}
                }
                try{if(entries.some(e=>rawRead(e.key)!==before.get(e.key)))confirmed=false;}catch(_){confirmed=false;}
                if(confirmed){
                  for(const [key,raw] of before)changes.set(key,raw);
                  finishCallback(ok('ALREADY_SAVED',extra(changes)));
                }else{
                  recoveryReady=false;block('UNCERTAIN');notifyState();
                  finishCallback(result('UNCERTAIN',{...extra(before),reason:'RECEIPT_NOT_CONFIRMED'}));
                }
                return;
              }
              // The single-event receipt is inspected before raw mismatch, but still
              // inside the gate and before any build or mutation.
              if(!batch&&entries[0].receipt){
                let saved;const e=entries[0];
                try{saved=e.receipt(before.get(e.key));}catch(_){finishCallback(result('BUILD_FAILED',{reason:'RECEIPT_FAILED'}));return;}
                if(typeof saved!=='boolean'){finishCallback(result('BUILD_FAILED',{reason:'RECEIPT_INVALID'}));return;}
                if(saved){
                  try{if(rawRead(e.key)!==before.get(e.key)){signalConflict();finishCallback(result('CONFLICT'));return;}}catch(_){stop('UNAVAILABLE','READ_FAILED');return;}
                  changes.set(e.key,before.get(e.key));finishCallback(ok('ALREADY_SAVED',extra(changes)));return;
                }
              }
              if(entries.some(e=>before.get(e.key)!==e.expectedRaw)){
                signalConflict();finishCallback(result('CONFLICT',extra(before)));return;
              }
              for(const e of entries){
                let out;
                try{out=e.build(before.get(e.key));}catch(_){finishCallback(result('BUILD_FAILED'));return;}
                if(!out||typeof out!=='object'||typeof out.then==='function'||(out.skip!==true&&!validRaw(out.raw))){finishCallback(result('BUILD_FAILED',{reason:'INVALID_BUILD_RESULT'}));return;}
                changes.set(e.key,out.skip===true?before.get(e.key):out.raw);
              }
              // Recheck every value just before the first write. During a batch,
              // compare each key again immediately before its own single mutation.
              try{
                if(entries.some(e=>rawRead(e.key)!==before.get(e.key))){
                  signalConflict();finishCallback(result('CONFLICT'));return;
                }
              }catch(_){stop('UNAVAILABLE','READ_FAILED');return;}
              for(const e of entries){
                const key=e.key,latest=before.get(key),candidateRaw=changes.get(key);
                if(candidateRaw===latest)continue;
                if(now()>=deadline){stop('TIMEOUT','DEADLINE');return;}
                if(restricted||peers.size){if(wrote){complete(ambiguous('PARTIAL_CONFLICT'));abort();}else finishCallback(result(restricted||'CONFLICT'));return;}
                try{
                  if(rawRead(key)!==latest){signalConflict();if(wrote){complete(ambiguous('PARTIAL_CONFLICT'));abort();}else finishCallback(result('CONFLICT'));return;}
                }catch(_){stop('UNAVAILABLE','READ_FAILED');return;}
                try {
                  if(candidateRaw===null)storage.removeItem(key);
                  else storage.setItem(key,candidateRaw);
                  wrote=true;written.push(key);
                }catch(_){
                  try{
                    if(rawRead(key)!==latest){wrote=true;written.push(key);complete(ambiguous('WRITE_EXCEPTION_CHANGED_RAW'));abort();return;}
                  }catch(_2){wrote=true;written.push(key);complete(ambiguous('WRITE_EXCEPTION_READ_FAILED'));abort();return;}
                  if(wrote){complete(ambiguous('PARTIAL_WRITE_FAILED'));abort();}
                  else finishCallback(result('WRITE_FAILED',extra(before)));
                  return;
                }
                try{if(rawRead(key)!==candidateRaw){complete(ambiguous('READBACK_MISMATCH'));abort();return;}}
                catch(_){complete(ambiguous('READBACK_FAILED'));abort();return;}
              }
              finishCallback(ok(wrote?'OK':'SKIPPED',extra(changes)));
            };
          }catch(_){stop('UNAVAILABLE','TRANSACTION_FAILED');}
        });
      }finally{busy=false;notifyState();}
    }
    function close(){
      if(closed)return;
      send('bye');closed=true;generation++;
      if(cancelCommit)cancelCommit();
      if(channel){try{channel.close();}catch(_){}channel=null;}
      if(db){try{db.close();}catch(_){}db=null;}
      for(const [target,name,fn] of listeners)try{target.removeEventListener(name,fn);}catch(_){}
      notifyState();
    }
    return {ready,recheck,read,snapshot,commit,commitMany,close,status:state};
  }
  return Object.freeze({create,DB_NAME:DB,STORE_NAME:STORE,CHANNEL_NAME:CHANNEL});
});
