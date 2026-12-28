#!/usr/bin/env node
'use strict';
// Real browser integration of storage gate. Only ephemeral localhost origins,
// fresh Playwright contexts and fictitious keys/data. No production account.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const {chromium} = require('playwright');
const {createHash}=require('node:crypto');
const args=process.argv.slice(2);
const arg=(name, fallback)=>{const i=args.indexOf(name);return i===-1?fallback:args[i+1]};
const gateFile=path.resolve(arg('--gate',path.join(__dirname,'../mathlab/mathlab_storage_gate.js')));
const output=arg('--json',null), exe=arg('--executable',process.env.MATHLAB_CHROMIUM_EXECUTABLE);
const gateJS=fs.readFileSync(gateFile);
const html='<!doctype html><meta charset="utf-8"><title>MathLAB isolated storage gate tests</title><script src="/gate.js"></script>';
const report={scope:'WebKit18.4 dedicated bounded pre-race external seed visibility; every original outcome/after raw/builder assertion retained; fresh browser context, localhost synthetic keys only; natural vs injected fault scenarios identified',browser:null,gateSHA256:createHash('sha256').update(gateJS).digest('hex'),cases:[],fatal:null};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const seed=JSON.stringify({epoch:'before',count:0,examId:null,unrelated:'keep'});
const assertOK=r=>assert.equal(r?.ok,true,JSON.stringify(r));
const assertRejected=(r,codes)=>{assert.equal(r?.ok,false,JSON.stringify(r));if(codes)assert.ok(codes.includes(r.code),JSON.stringify(r))};
async function test(name,kind,fn){
  const t=Date.now();try{const observed=await fn();report.cases.push({name,kind,pass:true,ms:Date.now()-t,observed});console.log('PASS',name)}
  catch(e){report.cases.push({name,kind,pass:false,ms:Date.now()-t,error:e.stack||String(e)});console.error('FAIL',name,e.message)}
}
async function withContext(browser,url,fn){const c=await browser.newContext();try{return await fn(c,url)}finally{await c.close()}}
async function page(c,url,config={}){
  let p=await c.newPage();await p.goto(url,{waitUntil:'load'});
  let r=await p.evaluate(async config=>{
    if(!window.MathLabStorageGate)throw Error('gate script did not expose global');
    let opts={timeoutMs:config.timeoutMs||1500};
    // Disable awareness only when exercising real IDB serialization without
    // notifications; native storage and IDB remain real and shared.
    if(config.noAwareness){opts.BroadcastChannel=class {postMessage(){} close(){} addEventListener(){} removeEventListener(){}};opts.events={addEventListener(){},removeEventListener(){}}}
    if(config.fault==='unavailable'){opts.indexedDB={open(){throw new Error('injected IDB open failure')}}}
    if(config.fault==='blocked'){opts.indexedDB={open(){const r={};setTimeout(()=>r.onblocked?.({target:r}),20);return r}}}
    if(config.fault==='abortBefore'||config.fault==='abortAfter'){
      const original=IDBDatabase.prototype.transaction;
      IDBDatabase.prototype.transaction=function(...a){const tx=original.apply(this,a);if(a[1]==='readwrite'){window.injectedTx=tx;if(config.fault==='abortBefore'&&window.injectedAbortArmed&&!window.injectedAbortDone){window.injectedAbortDone=true;queueMicrotask(()=>{try{tx.abort()}catch{}})}}return tx};
    }
    if(config.fault==='quota'||config.fault==='readback'||config.fault==='abortAfter'||config.fault==='quotaSecond'||config.fault==='confirmationConflict'){
      let wrote=false,writeCount=0;
      opts.storage={getItem(k){if(config.fault==='readback'&&wrote&&(!config.readbackOnce||!window.injectedReadbackDone)){wrote=false;window.injectedReadbackDone=true;return 'injected unexpected readback'}return localStorage.getItem(k)},setItem(k,v){if(config.fault==='quota'||config.fault==='quotaSecond'&&++writeCount===2)throw new DOMException('injected quota','QuotaExceededError');localStorage.setItem(k,v);wrote=true;if(config.fault==='abortAfter'&&!window.injectedAbortDone){window.injectedAbortDone=true;window.injectedTx.abort()}if(config.fault==='confirmationConflict'&&!window.injectedConflictDone){window.injectedConflictDone=true;queueMicrotask(()=>window.dispatchEvent(new StorageEvent('storage',{key:k}))) }},removeItem(k){localStorage.removeItem(k);wrote=true}};
    }
    window.gate=window.MathLabStorageGate.create(opts);
    const result=await gate.ready();window.injectedAbortArmed=true;return result;
  },config);
  return {p,r}
}
async function put(p,k,v){await p.evaluate(([k,v])=>localStorage.setItem(k,v),[k,v])}
async function raw(p,k){return p.evaluate(k=>localStorage.getItem(k),k)}
async function snap(p,k){return p.evaluate(k=>gate.snapshot(k),k)}
async function commit(p,k,expectedRaw,examId,opts={}){
  return p.evaluate(async ({k,expectedRaw,examId,opts})=>{
    window.buildCalls=(window.buildCalls||0);
    return await gate.commit({key:k,expectedRaw,...(Object.hasOwn(opts,'recoveryRaw')?{recoveryRaw:opts.recoveryRaw}:{}),
      build(current){window.buildCalls++;if(opts.throwBuild)throw Error('injected builder failure');if(opts.skip)return {skip:true};if(opts.remove)return {raw:null};const v=current?JSON.parse(current):{epoch:'before',count:0,examId:null,unrelated:'keep'};if(opts.epoch&&v.epoch!==opts.epoch)throw Error('epoch mismatch');if(opts.reset){v.epoch='after';v.count=0;v.examId=null}else{v.count++;v.examId=examId}return {raw:JSON.stringify(v)}},
      receipt:opts.receipt?current=>{try{return JSON.parse(current)?.examId===examId}catch{return false}}:undefined});
  },{k,expectedRaw,examId,opts})
}
async function closeGate(p){await p.evaluate(()=>gate.close())}
async function recheck(p){return p.evaluate(()=>gate.recheck())}
async function calls(p){return p.evaluate(()=>window.buildCalls||0)}
(async()=>{
  let server,browser;
  try{
    server=http.createServer((req,res)=>{if(req.url==='/gate.js'){res.setHeader('Content-Type','application/javascript');res.end(gateJS)}else{res.setHeader('Content-Type','text/html;charset=utf-8');res.end(html)}});
    await new Promise((resolve,reject)=>server.listen(0,'127.0.0.1',resolve).once('error',reject));
    let url='http://127.0.0.1:'+server.address().port;
    browser=await chromium.launch({headless:true,...(exe?{executablePath:exe}:{}),args:['--no-sandbox']});report.browser=browser.version();
    await test('single write, receipt idempotency, skip, key isolation','native',()=>withContext(browser,url,async(c,u)=>{
      const {p,r}=await page(c,u);assertOK(r);
      let a='stage10-test:material112202',b='stage10-test:material112204',cfg='stage10-test:settings';await put(p,a,seed);await put(p,b,seed);await put(p,cfg,'{"synthetic":true}');
      let s=await snap(p,a);assert.equal(s.raw,seed);let one=await commit(p,a,s.raw,'e1',{receipt:true});assertOK(one);assert.equal(JSON.parse(await raw(p,a)).count,1);
      let twice=await commit(p,a,s.raw,'e1',{receipt:true});assertOK(twice);assert.equal(twice.code,'ALREADY_SAVED');assert.equal(JSON.parse(await raw(p,a)).count,1);
      let sk=await commit(p,a,await raw(p,a),'skip',{skip:true});assertOK(sk);assert.equal(JSON.parse(await raw(p,a)).count,1);assert.equal(await raw(p,b),seed);assert.equal(await raw(p,cfg),'{"synthetic":true}');
      return [one.code,twice.code,sk.code];
    }));
    await test('same raw snapshot race x20 (real shared IDB + real LocalStorage)','native concurrency, awareness intentionally suppressed',()=>withContext(browser,url,async(c,u)=>{
      const A=await page(c,u,{noAwareness:true}),B=await page(c,u,{noAwareness:true});assertOK(A.r);assertOK(B.r);let winners=[],fixturePropagation=[];
      for(let i=0;i<20;i++){if(i){assertOK(await recheck(A.p));assertOK(await recheck(B.p));}let k='stage10-test:race:'+i;const before=performance.now();await put(A.p,k,seed);
        // WebKit synthetic fixture precondition only, BEFORE either gate commit:
        // tab B's native LocalStorage may initially be null immediately after A's
        // external seed. Poll for exact expected fixture, at most 500ms; any other
        // raw value is a failure. Never relax commit, builder or after-write assertions.
        const initial=await raw(B.p,k);let visible=initial;
        assert.ok(visible===null||visible===seed,'Unexpected fixture bytes before race');
        while(visible===null&&performance.now()-before<500){await sleep(5);visible=await raw(B.p,k);assert.ok(visible===null||visible===seed,'Unexpected fixture bytes while waiting')}
        fixturePropagation.push({iteration:i,initialNull:initial===null,elapsedMs:performance.now()-before,exact:visible===seed});
        console.log('WEBKIT-SEED-PROPAGATION',JSON.stringify(fixturePropagation.at(-1)));
        assert.equal(visible,seed);assert.equal(await raw(B.p,k),seed);let pair=await Promise.all([commit(A.p,k,seed,'A'+i),commit(B.p,k,seed,'B'+i)]);
        assert.equal(pair.filter(x=>x.ok).length,1,JSON.stringify(pair));assertRejected(pair.find(x=>!x.ok),['CONFLICT','READ_ONLY']);let r=JSON.parse(await raw(A.p,k));assert.equal(r.count,1);assert.equal(await raw(B.p,k),JSON.stringify(r));assert.equal(r.unrelated,'keep');winners.push(pair.map(x=>x.code))}
      assert.equal((await calls(A.p))+(await calls(B.p)),20,'stale snapshots must not execute builder');
      return {winners,fixturePropagation};
    }));
    await test('different synthetic keys share one gate without lost updates','native concurrency, awareness intentionally suppressed',()=>withContext(browser,url,async(c,u)=>{
      const A=await page(c,u,{noAwareness:true}),B=await page(c,u,{noAwareness:true}),C=await page(c,u,{noAwareness:true});assertOK(A.r);assertOK(B.r);assertOK(C.r);
      let a='stage10-test:materialA',b='stage10-test:materialB',cfg='stage10-test:settings';for(let k of [a,b,cfg])await put(A.p,k,seed);
      const r=await Promise.all([commit(A.p,a,seed,'one'),commit(B.p,b,seed,'two'),commit(C.p,cfg,seed,'three')]);r.forEach(assertOK);
      for(const [k,id] of [[a,'one'],[b,'two'],[cfg,'three']]){let v=JSON.parse(await raw(B.p,k));assert.equal(v.count,1);assert.equal(v.examId,id);assert.equal(v.unrelated,'keep')}
      return r.map(x=>x.code);
    }));
    await test('batch settings checks every raw before writing and preserves separate keys','native',()=>withContext(browser,url,async(c,u)=>{
      const {p,r}=await page(c,u);assertOK(r);let a='stage10-test:settingA',b='stage10-test:settingB';await put(p,a,'a0');await put(p,b,'b0');
      let stale=await p.evaluate(({a,b})=>gate.commitMany({entries:[{key:a,expectedRaw:'a0',raw:'a1'},{key:b,expectedRaw:'stale',raw:'b1'}]}),{a,b});assertRejected(stale,['CONFLICT','READ_ONLY']);assert.equal(await raw(p,a),'a0');assert.equal(await raw(p,b),'b0');
      assertOK(await recheck(p));let done=await p.evaluate(({a,b})=>gate.commitMany({entries:[{key:a,expectedRaw:'a0',raw:'a1'},{key:b,expectedRaw:'b0',raw:'b1'}]}),{a,b});assertOK(done);assert.equal(await raw(p,a),'a1');assert.equal(await raw(p,b),'b1');return [stale.code,done.code]
    }));
    await test('batch second write quota is explicit partial uncertainty, no blind rollback','injected quota in real browser',()=>withContext(browser,url,async(c,u)=>{
      const {p,r}=await page(c,u,{fault:'quotaSecond'});assertOK(r);let a='stage10-test:settingA',b='stage10-test:settingB';await put(p,a,'a0');await put(p,b,'b0');
      let q=await p.evaluate(({a,b})=>gate.commitMany({entries:[{key:a,expectedRaw:'a0',raw:'a1'},{key:b,expectedRaw:'b0',raw:'b1'}]}),{a,b});assertRejected(q,['UNCERTAIN']);assert.equal(await raw(p,a),'a1');assert.equal(await raw(p,b),'b0');let recovery=await recheck(p);assertOK(recovery);assert.equal(recovery.code,'RECOVERY_ONLY');let retry=await p.evaluate(({a,b})=>gate.commitMany({entries:[{key:a,expectedRaw:'a0',raw:'a1'},{key:b,expectedRaw:'b0',raw:'b1'}]}),{a,b});assertRejected(retry,['UNCERTAIN']);assert.equal(await raw(p,a),'a1');assert.equal(await raw(p,b),'b0');return [q.code,q.written,recovery.code,retry.code]
    }));
    await test('reset epoch makes pending old snapshot stale, manual new snapshot allowed only by domain check','native',()=>withContext(browser,url,async(c,u)=>{
      const {p,r}=await page(c,u);assertOK(r);let k='stage10-test:epoch';await put(p,k,seed);
      assertOK(await commit(p,k,seed,'reset',{reset:true}));let fresh=await raw(p,k);let old=await commit(p,k,seed,'old',{epoch:'before'});assertRejected(old,['CONFLICT','READ_ONLY']);assert.equal(await raw(p,k),fresh);
      assertOK(await recheck(p));let bad=await commit(p,k,fresh,'old',{epoch:'before'});assertRejected(bad,['BUILD_FAILED','CONFLICT','READ_ONLY']);assert.equal(await raw(p,k),fresh);
      let newer=await commit(p,k,fresh,'new',{epoch:'after'});assertOK(newer);assert.equal(JSON.parse(await raw(p,k)).epoch,'after');return [old.code,bad.code,newer.code]
    }));
    await test('two native tabs exchange BroadcastChannel presence then refuse writes; closing peer and rechecking resumes','native',()=>withContext(browser,url,async(c,u)=>{
      const A=await page(c,u);assertOK(A.r);let key='stage10-test:bc';await put(A.p,key,seed);const B=await page(c,u);await sleep(400);
      let pair=await Promise.all([commit(A.p,key,seed,'A'),commit(B.p,key,seed,'B')]);pair.forEach(r=>assertRejected(r,['READ_ONLY','CONFLICT']));assert.equal(await raw(A.p,key),seed);
      await closeGate(B.p);await B.p.close();await sleep(200);
      let rr=await recheck(A.p);assertOK(rr);assertOK(await commit(A.p,key,seed,'A2'));assert.equal(JSON.parse(await raw(A.p,key)).count,1);return [B.r.code,...pair.map(x=>x.code),rr.code]
    }));
    await test('native storage event after external writer (not a compliant gate) detects stale state','native external writer',()=>withContext(browser,url,async(c,u)=>{
      const A=await page(c,u);assertOK(A.r);let key='stage10-test:storage-event';await put(A.p,key,seed);await snap(A.p,key);
      const B=await c.newPage();await B.goto(u);
      let observed=await A.p.evaluate(k=>{window.externalEvent=false;window.addEventListener('storage',e=>{if(e.key===k)window.externalEvent=true});return true},key);assert.ok(observed);
      let external=JSON.stringify({epoch:'after',count:3,examId:'external',unrelated:'keep'});await put(B,key,external);
      await A.p.waitForFunction(()=>window.externalEvent,undefined,{timeout:2000});let stale=await commit(A.p,key,seed,'bad');assertRejected(stale,['CONFLICT','READ_ONLY']);assert.equal(await raw(A.p,key),external);return stale.code
    }));
    for(let fault of ['unavailable','blocked'])await test('IDB '+fault+' signal prevents writes','injected open fault in real browser',()=>withContext(browser,url,async(c,u)=>{
      const {p,r}=await page(c,u,{fault,timeoutMs:250});assertRejected(r,['UNAVAILABLE','READ_ONLY','TIMEOUT']);let k='stage10-test:unavailable';await put(p,k,seed);let q=await commit(p,k,seed,'must-not-write');assertRejected(q,['UNAVAILABLE','READ_ONLY','TIMEOUT']);assert.equal(await raw(p,k),seed);assert.equal(await calls(p),0);return [r.code,q.code]
    }));
    await test('builder failure and quota leave original bytes intact','injected fault in real browser',()=>withContext(browser,url,async(c,u)=>{
      const {p,r}=await page(c,u,{fault:'quota'});assertOK(r);let k='stage10-test:quota';await put(p,k,seed);
      let a=await commit(p,k,seed,'bad',{throwBuild:true});assertRejected(a,['BUILD_FAILED']);let b=await commit(p,k,seed,'bad');assertRejected(b,['WRITE_FAILED','UNCERTAIN','READ_ONLY']);assert.equal(await raw(p,k),seed);return [a.code,b.code];
    }));
    await test('readback mismatch treated as uncertain, receipt reconciliation cannot double-add','injected readback fault in real browser',()=>withContext(browser,url,async(c,u)=>{
      const {p,r}=await page(c,u,{fault:'readback'});assertOK(r);let k='stage10-test:readback';await put(p,k,seed);
      let first=await commit(p,k,seed,'e',{receipt:true});assertRejected(first,['UNCERTAIN','WRITE_FAILED','READ_ONLY']);let before=await raw(p,k);assert.equal(JSON.parse(before).count,1);
      // A gate may latch read-only on uncertainty. Recheck is an explicit
      // manual operator action, never silently retry or refresh expectedRaw.
      let check=await recheck(p);assertOK(check);
      assert.equal(check.code,'RECOVERY_ONLY');assert.equal(await p.evaluate(()=>gate.status().readOnly),true);let retry=await commit(p,k,seed,'e',{receipt:true,recoveryRaw:first.raw});assertOK(retry);assert.equal(retry.code,'ALREADY_SAVED');assert.equal(await raw(p,k),before);return [first.code,check.code,retry.code]
    }));
    await test('uncertain write blocks different key, snapshot, candidate and fresh receipt; original candidate reconciliation only','injected readback fault in real browser',()=>withContext(browser,url,async(c,u)=>{
      const {p,r}=await page(c,u,{fault:'readback',readbackOnce:true});assertOK(r);let k='stage10-test:uncertain',other='stage10-test:other';await put(p,k,seed);await put(p,other,seed);
      const first=await commit(p,k,seed,'original',{receipt:true});assertRejected(first,['UNCERTAIN']);assert.equal(await raw(p,k),first.raw);let n=await calls(p);
      let noRecheck=await commit(p,k,seed,'original',{receipt:true,recoveryRaw:first.raw});assertRejected(noRecheck,['UNCERTAIN']);
      let recovery=await recheck(p);assertOK(recovery);assert.equal(recovery.code,'RECOVERY_ONLY');assert.equal(await p.evaluate(()=>gate.status().readOnly),true);
      let badKey=await commit(p,other,seed,'wrong',{receipt:true,recoveryRaw:first.raw});
      let badSnapshot=await commit(p,k,first.raw,'wrong',{receipt:true,recoveryRaw:first.raw});
      let badCandidate=await commit(p,k,seed,'wrong',{receipt:true,recoveryRaw:seed});
      let freshReceipt=await commit(p,k,seed,'original',{receipt:true});
      for(const q of [badKey,badSnapshot,badCandidate,freshReceipt]){assertRejected(q,['UNCERTAIN']);assert.equal(q.reason,'UNRESOLVED_OTHER_MUTATION')}
      assert.equal(await calls(p),n,'recovery must not execute any builder');assert.equal(await raw(p,k),first.raw);assert.equal(await raw(p,other),seed);
      let exact=await commit(p,k,seed,'original',{receipt:true,recoveryRaw:first.raw});assertOK(exact);assert.equal(exact.code,'ALREADY_SAVED');assert.equal(await calls(p),n);assert.equal(await p.evaluate(()=>gate.status().readOnly),false);assert.equal(await raw(p,k),first.raw);
      let resumed=await commit(p,other,seed,'next');assertOK(resumed);assert.equal(JSON.parse(await raw(p,other)).count,1);
      return [first.code,noRecheck.code,recovery.code,...[badKey,badSnapshot,badCandidate,freshReceipt].map(q=>q.reason),exact.code,resumed.code]
    }));
    await test('storage conflict signal between synchronous write and transaction confirmation returns uncertain','injected oncomplete-boundary conflict in real browser',()=>withContext(browser,url,async(c,u)=>{
      const {p,r}=await page(c,u,{fault:'confirmationConflict'});assertOK(r);let k='stage10-test:confirmation';await put(p,k,seed);await snap(p,k);
      let q=await commit(p,k,seed,'write',{receipt:true});assertRejected(q,['UNCERTAIN']);assert.equal(q.reason,'CONFLICT_BEFORE_CONFIRMATION');assert.equal(await raw(p,k),q.raw);assert.equal(JSON.parse(q.raw).count,1);assert.equal(await p.evaluate(()=>gate.status().readOnly),true);
      const n=await calls(p);let rr=await recheck(p);assertOK(rr);assert.equal(rr.code,'RECOVERY_ONLY');let done=await commit(p,k,seed,'write',{receipt:true,recoveryRaw:q.raw});assertOK(done);assert.equal(done.code,'ALREADY_SAVED');assert.equal(await calls(p),n);assert.equal(await raw(p,k),q.raw);return [q.reason,rr.code,done.code]
    }));
    await test('native transaction abort before callback preserves raw and never builds','injected native IDB abort in real browser',()=>withContext(browser,url,async(c,u)=>{
      const {p,r}=await page(c,u,{fault:'abortBefore'});assertOK(r);let k='stage10-test:abort-before';await put(p,k,seed);let q=await commit(p,k,seed,'abort');assertRejected(q,['UNAVAILABLE','TIMEOUT','READ_ONLY']);assert.equal(await calls(p),0);assert.equal(await raw(p,k),seed);return q.code
    }));
    await test('native transaction abort after LocalStorage write preserves committed raw and receipt reconciles once','injected native IDB abort in real browser',()=>withContext(browser,url,async(c,u)=>{
      const {p,r}=await page(c,u,{fault:'abortAfter'});assertOK(r);let k='stage10-test:abort-after';await put(p,k,seed);let q=await commit(p,k,seed,'abort',{receipt:true});assertRejected(q,['UNCERTAIN']);let after=await raw(p,k);assert.equal(JSON.parse(after).count,1);assertOK(await recheck(p));let r2=await commit(p,k,seed,'abort',{receipt:true,recoveryRaw:q.raw});assertOK(r2);assert.equal(r2.code,'ALREADY_SAVED');assert.equal(await raw(p,k),after);return [q.code,r2.code]
    }));
    await test('real IDB transaction starvation hits deadline; no delayed write after release','native IDB contention',()=>withContext(browser,url,async(c,u)=>{
      const A=await page(c,u,{noAwareness:true,timeoutMs:150});assertOK(A.r);const B=await c.newPage();await B.goto(u);const k='stage10-test:timeout';await put(A.p,k,seed);
      // Hold native readwrite transaction active with requests until release.
      await B.evaluate(()=>new Promise((resolve,reject)=>{const req=indexedDB.open('mathlab-write-guard',1);req.onerror=()=>reject(req.error);req.onsuccess=()=>{const db=req.result;window.guardTestDB=db;const t=db.transaction('gate','readwrite');window.guardTestTx=t;let started=false;const start=performance.now();window.guardTestDone=false;t.oncomplete=t.onabort=()=>{window.guardTestDone=true;db.close()};const next=()=>{const g=t.objectStore('gate').get('synthetic-empty');g.onsuccess=()=>{if(!started){started=true;resolve(true)}if(performance.now()-start<700)next()};g.onerror=()=>reject(g.error)};next()}}));
      let q=await commit(A.p,k,seed,'late');assertRejected(q,['TIMEOUT','UNAVAILABLE','READ_ONLY']);await B.waitForFunction(()=>window.guardTestDone,undefined,{timeout:4000});await sleep(200);assert.equal(await raw(A.p,k),seed);assert.equal(await calls(A.p),0);return q.code
    }));
    await test('explicit gate closure rejects subsequent commits','native',()=>withContext(browser,url,async(c,u)=>{
      const {p,r}=await page(c,u);assertOK(r);let k='stage10-test:closed';await put(p,k,seed);await closeGate(p);let q=await commit(p,k,seed,'closed');assertRejected(q,['CLOSED','READ_ONLY','UNAVAILABLE']);assert.equal(await raw(p,k),seed);return q.code
    }));
  }catch(e){report.fatal=e.stack||String(e);console.error('FATAL',report.fatal)}
  finally{if(browser)await browser.close().catch(()=>{});if(server)await new Promise(r=>server.close(r));report.passed=report.cases.filter(x=>x.pass).length;report.total=report.cases.length;
    if(output){fs.mkdirSync(path.dirname(path.resolve(output)),{recursive:true});fs.writeFileSync(output,JSON.stringify(report,null,2)+'\n');}console.log(JSON.stringify({browser:report.browser,passed:report.passed,total:report.total,fatal:report.fatal},null,2));if(report.fatal||report.passed!==report.total)process.exitCode=1;}
})();
