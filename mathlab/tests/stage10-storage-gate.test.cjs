'use strict';
const assert=require('node:assert/strict');
const {test}=require('node:test');
const {create,DB_NAME,STORE_NAME}=require('../mathlab_storage_gate.js');
function model(){
 const data=new Map(), writes=[], queue=[];
 let active=false, created=false;
 const opts={failKey:null,mode:null,delay:0,blocked:false,failOpen:false};
 const storage={
  getItem(k){return data.has(k)?data.get(k):null;},
  setItem(k,v){if(opts.failKey===k)throw Error('Quota');data.set(k,v);writes.push([k,v]);},
  removeItem(k){data.delete(k);writes.push([k,null]);}
 };
 function start(){
  if(active||!queue.length)return;
  active=true;
  const job=queue.shift();
  const release=()=>{if(job.end)return;job.end=true;active=false;start();};
  job.release=release;
  setTimeout(()=>{
   if(job.aborted){release();return;}
   if(opts.mode==='abort-before'){job.tx.onabort?.();release();return;}
   job.req.result=undefined;job.req.onsuccess?.();
   if(job.aborted){release();return;}
   if(opts.mode==='abort-after'){job.tx.onabort?.();release();return;}
   if(opts.mode==='late-complete'){setTimeout(()=>{if(!job.aborted)job.tx.oncomplete?.();release();},opts.delay);return;}
   job.tx.oncomplete?.();release();
  },opts.mode==='delay-callback'?opts.delay:0);
 }
 function connection(){
  return {
   objectStoreNames:{contains:n=>n===STORE_NAME&&created},
   createObjectStore(n){assert.equal(n,STORE_NAME);created=true;},
   close(){},
   transaction(name,mode){
    assert.equal(name,STORE_NAME);assert.equal(mode,'readwrite');if(opts.mode==='fail-transaction')throw Error('IDB disabled');
    const job={aborted:false,end:false};
    const tx={objectStore(n){assert.equal(n,STORE_NAME);return {get(k){assert.equal(k,'coordination');job.req={};queue.push(job);start();return job.req;}};},abort(){job.aborted=true;setTimeout(()=>tx.onabort?.(),0);}};
    job.tx=tx;return tx;
   }
  };
 }
 const indexedDB={open(name,version){
  assert.equal(name,DB_NAME);assert.equal(version,1);
  const req={};
  setTimeout(()=>{
   if(opts.blocked){req.onblocked?.();return;}
   if(opts.failOpen){req.onerror?.();return;}
   req.result=connection();
   if(!created)req.onupgradeneeded?.({target:{transaction:{abort(){}}}});
   req.onsuccess?.();
  },0);
  return req;
 }};
 const channels=[];
 class BC {
  constructor(){channels.push(this);}
  postMessage(d){assert.deepEqual(Object.keys(d).sort(),['tabId','type']);for(const c of channels)if(c!==this&&!c.closed)setTimeout(()=>{if(!c.closed)c.onmessage?.({data:d});},0);}
  close(){this.closed=true;}
 }
 const createGate=(more={})=>create({storage,indexedDB,BroadcastChannel:null,events:null,document:null,timeoutMs:40,presenceMs:5,...more});
 return {data,writes,opts,storage,indexedDB,createGate,BC};
}
const input=(key,expectedRaw,raw,receipt)=>({key,expectedRaw,build:()=>({raw}),...(receipt?{receipt}:{})});
const k='mathlab_112101';
test('success, skip, explicit deletion; store remains empty',async()=>{
 const m=model(),g=m.createGate();assert.equal((await g.ready()).code,'OK');
 assert.deepEqual(g.snapshot(k),{key:k,raw:null});
 assert.equal((await g.commit(input(k,null,'one'))).code,'OK');
 assert.equal((await g.commit(input(k,'one','one'))).code,'SKIPPED');
 assert.equal((await g.commit(input(k,'one',null))).code,'OK');
 assert.deepEqual(m.writes,[[k,'one'],[k,null]]);g.close();
});
test('two independent writer gates with same snapshot: one actual write, no stale write',async()=>{
 const m=model(),a=m.createGate(),b=m.createGate();
 await Promise.all([a.ready(),b.ready()]);
 const rs=await Promise.all([a.commit(input(k,null,'a')),b.commit(input(k,null,'b'))]);
 assert.equal(rs.filter(x=>x.ok).length,1);assert.equal(rs.filter(x=>x.code==='CONFLICT').length,1);
 assert.equal(m.writes.length,1);a.close();b.close();
});
test('presence notification rejects both and explicit recheck only',async()=>{
 const m=model(),a=m.createGate({BroadcastChannel:m.BC,presenceMs:20}),b=m.createGate({BroadcastChannel:m.BC,presenceMs:20});
 await Promise.all([a.ready(),b.ready()]);
 assert.equal(a.status().readOnly,true);assert.equal(b.status().readOnly,true);
 assert.equal((await a.commit(input(k,null,'a'))).code,'CONFLICT');
 b.close();await new Promise(r=>setTimeout(r,10));assert.equal(a.status().readOnly,true);
 assert.equal((await a.recheck()).code,'OK');assert.equal((await a.commit(input(k,null,'a'))).code,'OK');a.close();
});
test('raw conflict at gate and during build, no stale write',async()=>{
 const m=model(),g=m.createGate();await g.ready();
 m.data.set(k,'old');const snap=g.snapshot(k);m.data.set(k,'external');
 assert.equal((await g.commit(input(k,snap.raw,'stale'))).code,'CONFLICT');
 assert.equal(m.writes.length,0);await g.recheck();
 const r=await g.commit({key:k,expectedRaw:'external',build(){m.data.set(k,'changed');return{raw:'stale'};}});
 assert.equal(r.code,'CONFLICT');assert.equal(m.writes.length,0);g.close();
});
test('receipt before mismatch avoids duplicate save; false receipt does not bypass epoch',async()=>{
 const m=model(),g=m.createGate();await g.ready();m.data.set(k,'exam42:epoch2');
 assert.equal((await g.commit(input(k,'before','wrong',raw=>raw==='exam42:epoch2'))).code,'ALREADY_SAVED');
 assert.equal((await g.commit(input(k,'before','wrong',raw=>raw==='exam42:epoch1'))).code,'CONFLICT');
 assert.equal(m.writes.length,0);g.close();
});
test('quota failure preserves raw, manual retry can succeed',async()=>{
 const m=model(),g=m.createGate();await g.ready();m.data.set(k,'old');m.opts.failKey=k;
 assert.equal((await g.commit(input(k,'old','new'))).code,'WRITE_FAILED');
 assert.equal(m.data.get(k),'old');m.opts.failKey=null;
 assert.equal((await g.commit(input(k,'old','new'))).code,'OK');g.close();
});
test('IDB unsupported, blocked, open failure, transaction failure reject readiness',async()=>{
 for(const mode of ['unsupported','blocked','open','transaction']){
  const m=model();m.opts.blocked=mode==='blocked';m.opts.failOpen=mode==='open';m.opts.mode=mode==='transaction'?'fail-transaction':null;
  const g=m.createGate(mode==='unsupported'?{indexedDB:null}:{});
  assert.equal((await g.ready()).ok,false);assert.equal(g.status().readOnly,true);assert.equal(m.writes.length,0);g.close();
 }
});
test('timeout before callback blocks late writes',async()=>{
 const m=model(),g=m.createGate({timeoutMs:20});await g.ready();m.opts.mode='delay-callback';m.opts.delay=60;
 assert.equal((await g.commit(input(k,null,'late'))).code,'TIMEOUT');
 await new Promise(r=>setTimeout(r,75));assert.equal(m.writes.length,0);g.close();
});
test('abort after write and manual receipt reconciliation',async()=>{
 const m=model(),g=m.createGate();await g.ready();m.opts.mode='abort-after';
 const r=await g.commit(input(k,null,'saved'));assert.equal(r.code,'UNCERTAIN');assert.equal(m.data.get(k),'saved');assert.equal(g.status().readOnly,true);
 m.opts.mode=null;assert.equal((await g.recheck()).ok,true);
 assert.equal((await g.commit({...input(k,null,'saved'),recoveryRaw:'saved'})).code,'ALREADY_SAVED');assert.equal(m.writes.length,1);g.close();
});
test('timeout after write is uncertain with no rollback',async()=>{
 const m=model(),g=m.createGate({timeoutMs:20});await g.ready();m.opts.mode='late-complete';m.opts.delay=70;
 assert.equal((await g.commit(input(k,null,'saved'))).code,'UNCERTAIN');assert.equal(m.data.get(k),'saved');g.close();
});
test('multi settings prechecks all raw, writes only intended keys once',async()=>{
 const m=model(),g=m.createGate();await g.ready();
 const key2='mathlab_name';m.data.set(key2,'other');
 const entries=[{key:k,expectedRaw:null,raw:'1'},{key:key2,expectedRaw:null,raw:'2'}];
 assert.equal((await g.commitMany({entries})).code,'CONFLICT');assert.equal(m.writes.length,0);
 await g.recheck();entries[1].expectedRaw='other';
 assert.equal((await g.commitMany({entries})).code,'OK');
 assert.deepEqual(m.writes,[[k,'1'],[key2,'2']]);g.close();
});
test('multi settings partial error is uncertain and never rolls back',async()=>{
 const m=model(),g=m.createGate();await g.ready();
 const key2='mathlab_name';m.opts.failKey=key2;
 const r=await g.commitMany({entries:[{key:k,expectedRaw:null,raw:'1'},{key:key2,expectedRaw:null,raw:'2'}]});
 assert.equal(r.code,'UNCERTAIN');assert.deepEqual(r.written,[k]);assert.equal(m.data.get(k),'1');assert.equal(m.data.has(key2),false);assert.deepEqual(m.writes,[[k,'1']]);g.close();
});
test('invalid async build rejected without writing',async()=>{
 const m=model(),g=m.createGate();await g.ready();
 assert.equal((await g.commit({key:k,expectedRaw:null,build:async()=>({raw:'bad'})})).code,'BUILD_FAILED');assert.equal(m.writes.length,0);g.close();
});
test('external storage event latches conflict, recheck does not substitute expectedRaw',async()=>{
 const m=model(),handlers=new Map(),ev={addEventListener:(n,f)=>handlers.set(n,f),removeEventListener:n=>handlers.delete(n)};
 const g=m.createGate({events:ev});await g.ready();const old=g.snapshot(k);m.data.set(k,'reset');
 handlers.get('storage')({storageArea:m.storage,key:k,newValue:'reset'});
 assert.equal(g.status().readOnly,true);assert.equal((await g.commit(input(k,old.raw,'old record'))).code,'CONFLICT');
 await g.recheck();assert.equal((await g.commit(input(k,old.raw,'old record'))).code,'CONFLICT');assert.equal(m.writes.length,0);g.close();
});
test('read failure is not treated as absence',async()=>{
 const m=model(),g=m.createGate();await g.ready();m.storage.getItem=()=>{throw Error('Access denied');};
 assert.throws(()=>g.snapshot(k),/Access denied/);assert.equal(g.status().readOnly,true);
 assert.equal((await g.commit(input(k,null,'bad'))).ok,false);assert.equal(m.writes.length,0);g.close();
});

test('unresolved uncertainty survives manual recheck and rejects any other write',async()=>{
 const m=model(),g=m.createGate();await g.ready();m.opts.mode='abort-after';
 assert.equal((await g.commit(input(k,null,'saved',raw=>raw==='saved'))).code,'UNCERTAIN');m.opts.mode=null;
 const r=await g.recheck();assert.equal(r.code,'RECOVERY_ONLY');assert.equal(g.status().readOnly,true);
 assert.equal((await g.commit(input('mathlab_name',null,'other'))).code,'UNCERTAIN');
 assert.equal((await g.commit(input(k,'wrong snapshot','wrong'))).code,'UNCERTAIN');
 let called=false;assert.equal((await g.commit({key:k,expectedRaw:null,build:()=>{called=true;return {raw:'other mutation'};}})).code,'UNCERTAIN');
 assert.equal((await g.commit({key:k,expectedRaw:null,recoveryRaw:'other mutation',build:()=>{called=true;return {raw:'other mutation'};}})).code,'UNCERTAIN');
 assert.equal((await g.commit({key:k,expectedRaw:null,recoveryRaw:'saved',build:()=>{called=true;return {raw:'saved'};}})).code,'ALREADY_SAVED');
 assert.equal(called,false);assert.equal(m.writes.length,1);assert.equal(g.status().readOnly,false);g.close();
});
test('uncertain receipt cannot be substituted and unconfirmed value blocks all writes',async()=>{
 const m=model(),g=m.createGate();await g.ready();m.opts.mode='abort-after';
 assert.equal((await g.commit(input(k,null,'saved',raw=>raw==='saved'))).code,'UNCERTAIN');m.opts.mode=null;
 m.data.set(k,'external');await g.recheck();
 let called=false;const result=await g.commit({key:k,expectedRaw:null,recoveryRaw:'saved',receipt:()=>true,build:()=>{called=true;return{raw:'other'};}});
 assert.equal(result.code,'UNCERTAIN');assert.equal(called,false);assert.equal(g.status().readOnly,true);
 assert.equal((await g.commit(input('mathlab_name',null,'other'))).code,'UNCERTAIN');assert.equal(m.writes.length,1);g.close();
});
test('partial batch uncertainty requires exact original write set and all candidates confirmed',async()=>{
 const m=model(),g=m.createGate();await g.ready();const key2='mathlab_name';
 const entries=[{key:k,expectedRaw:null,raw:'one'},{key:key2,expectedRaw:null,raw:'two'}];
 m.opts.failKey=key2;assert.equal((await g.commitMany({entries})).code,'UNCERTAIN');m.opts.failKey=null;
 assert.equal((await g.recheck()).code,'RECOVERY_ONLY');
 assert.equal((await g.commit(input('mathlab_handedness',null,'right'))).code,'UNCERTAIN');
 assert.equal((await g.commitMany({entries:[entries[0],{...entries[1],raw:'wrong'}]})).code,'UNCERTAIN');
 assert.equal((await g.commitMany({entries})).code,'UNCERTAIN');assert.equal(m.writes.length,1);assert.equal(g.status().readOnly,true);
 // Simulate external independent confirmation, not an automatic corrective write.
 m.data.set(key2,'two');await g.recheck();
 assert.equal((await g.commitMany({entries})).code,'ALREADY_SAVED');assert.equal(m.writes.length,1);assert.equal(g.status().readOnly,false);g.close();
});
