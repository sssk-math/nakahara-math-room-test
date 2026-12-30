#!/usr/bin/env node
'use strict';
// Real browser native Worker/controller plus isolated synthetic fixture. No education claims.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http'),crypto=require('node:crypto'),pw=require('playwright');
const root=path.resolve(__dirname,'../mathlab'),fixture=fs.readFileSync(path.join(__dirname,'fixtures/mathlab-stage4-linear-material.js'),'utf8');
const cli=process.argv.slice(2),arg=(n,d)=>cli.includes(n)?cli[cli.indexOf(n)+1]:d;
const output=arg('--json',null),engine=arg('--browser','chromium'),exe=arg('--executable',undefined);
const report={scope:'Native browser, actual common engine/controller/Worker, localhost isolated synthetic linear material 999901; no product registration/lesson release, physical device validation or real learning records',engine,cases:[],fatal:null,artifacts:{}};
for(const f of ['mathlab_linear.js','mathlab_engine.js','mathlab_generation_control.js','mathlab_generation_worker.js','mathlab_storage_schema.js','mathlab_storage_gate.js','mathlab_exam_runtime.js','mathlab_records.js','mathlab_exam_policy.js','mathlab.html'])if(fs.existsSync(path.join(root,f)))report.artifacts[f]=crypto.createHash('sha256').update(fs.readFileSync(path.join(root,f))).digest('hex');
report.artifacts.fixture=crypto.createHash('sha256').update(fixture).digest('hex');report.artifacts.suite=crypto.createHash('sha256').update(fs.readFileSync(__filename)).digest('hex');
const server=http.createServer((req,res)=>{
 const u=new URL(req.url,'http://localhost'),m=u.pathname.match(/^\/fx\/([\w-]+)\/([^/]+)$/);
 if(!m)return res.writeHead(404).end();
 const [,scenario,name]=m;
 if(name==='index.html'){res.setHeader('Content-Type','text/html');return res.end('<!doctype html><title>isolated linear Worker test</title><script src="mathlab_linear.js"></script><script src="mathlab_engine.js"></script><script src="mathlab_storage_gate.js"></script><script src="mathlab_generation_control.js"></script><script src="999901_mathlab.js"></script>')}
 res.setHeader('Content-Type','application/javascript');if(name==='999901_mathlab.js')return res.end('globalThis.__fixtureScenario='+JSON.stringify(scenario)+';'+fixture);
 if(/^(mathlab_[a-z_]+|112[0-9]{3}_mathlab)\.js$/.test(name)&&fs.existsSync(path.join(root,name)))return res.end(fs.readFileSync(path.join(root,name)));
 res.writeHead(404).end();
});
let browser,base;
async function tc(name,fn){let start=Date.now();try{const observed=await fn();report.cases.push({name,pass:true,ms:Date.now()-start,observed});console.log('PASS',name)}catch(e){report.cases.push({name,pass:false,ms:Date.now()-start,error:e.stack||String(e)});console.error('FAIL',name,e.message)}}
async function isolated(scenario,fn){const c=await browser.newContext({viewport:{width:960,height:640}});try{
 const p=await c.newPage();await p.goto(base+'/fx/'+scenario+'/index.html');p.setDefaultTimeout(10000);
 await p.evaluate(()=>{
 const Native=Worker;window.audit={created:0,terminated:0,preparing:0,settled:0,requests:[],responses:[]};window.instances=[];
 window.Worker=class extends Native{constructor(...a){super(...a);audit.created++;instances.push(this);this.addEventListener('message',e=>audit.responses.push(e.data))}terminate(){audit.terminated++;return super.terminate()}postMessage(m,...a){audit.requests.push(structuredClone(m));return super.postMessage(m,...a)}};
 window.metadata=MathLabMaterial.metadata;window.controller=MathLABGenerationControl.create({onPreparing:()=>audit.preparing++,onSettled:()=>audit.settled++});
 window.start=async(phase,previous=[],alter={})=>{let request={...MathLABGenerationControl.examRequest(metadata,phase,previous),...alter};const before=performance.now();const result=await controller.start(request,metadata,()=>true);return {result,elapsed:performance.now()-before,request}};
 localStorage.setItem('isolated-linear-sentinel','unchanged');
 });
 return await fn(p,c);
 }finally{await c.close()}}
const good=x=>assert.equal(x.result.ok,true,JSON.stringify(x));
const bad=(x,code)=>{assert.equal(x.result.ok,false,JSON.stringify(x));assert.equal(x.result.code,code)};
function oracle(result,count){assert.equal(result.questions.length,count);let seen=new Set;for(const [i,q] of result.questions.entries()){const e=q.expression;assert.equal(q.number,i+1);assert.equal(q.type,'linear');assert.equal(q.variable,'x');assert.equal(q.id,'0');assert.equal(e.kind,'binary');assert.equal(e.op,'+');assert.equal(e.left.op,'*');assert.equal(e.left.left.kind,'integer');assert.equal(e.left.right.kind,'variable');assert.equal(e.right.kind,'integer');let a=BigInt(e.left.left.digits),b=BigInt(e.right.digits);assert.deepEqual(q.answer,{variable:'x',coefficient:[Number(a),1],constant:[Number(b),1]});assert.ok(!seen.has(String(a)));seen.add(String(a))}}
(async()=>{
try{
await new Promise((r,j)=>server.listen(0,'127.0.0.1',r).once('error',j));base='http://127.0.0.1:'+server.address().port;
browser=await pw[engine].launch({headless:true,...(engine==='chromium'?{args:['--no-sandbox']}:{}),...(exe?{executablePath:exe}:{})});report.browserVersion=browser.version();
for(const [phase,count,seconds] of [['early',8,30],['middle',6,45],['late',5,60]])await tc('native Worker '+phase+' phase config and exact questions',()=>isolated('fast',async p=>{
 const r=await p.evaluate(phase=>start(phase),phase);good(r);assert.equal(r.request.count,count);oracle(r.result.set,count);assert.ok(r.elapsed<3000);
 const config=await p.evaluate(phase=>MathLABEngine.resolveExamConfig(metadata,phase),phase);assert.equal(config.questionCount,count);assert.equal(config.rowTimeSeconds,seconds);
 const next=await p.evaluate(({phase,previous})=>start(phase,previous),{phase,previous:r.result.set.questions});good(next);assert.deepEqual(next.request.previous,r.result.set.questions);oracle(next.result.set,count);
 assert.ok(next.result.set.questions.every(q=>!r.result.set.questions.some(old=>JSON.stringify(old.expression)===JSON.stringify(q.expression))));
 const audit=await p.evaluate(()=>({audit,sentinel:localStorage.getItem('isolated-linear-sentinel')}));assert.equal(audit.audit.created,2);assert.equal(audit.audit.terminated,2);assert.equal(audit.audit.settled,2);assert.equal(audit.sentinel,'unchanged');
 return {phase,count,seconds,elapsed:r.elapsed,retryElapsed:next.elapsed};
}));
for(const scenario of ['badmath','badtype','badvariable','badcount','badid','badanswer','validator-reject','validator-throw'])await tc('reject malformed/invalid native Worker '+scenario,()=>isolated(scenario,async p=>{
 const r=await p.evaluate(()=>start('early'));bad(r,'VALIDATION_FAILURE');const a=await p.evaluate(()=>({audit,sentinel:localStorage.getItem('isolated-linear-sentinel')}));assert.equal(a.audit.terminated,1);assert.equal(a.sentinel,'unchanged');return r;
}));
await tc('300ms preparation notice and successful native delay',()=>isolated('slow',async p=>{const r=await p.evaluate(()=>start('early'));good(r);assert.ok(r.elapsed>=300&&r.elapsed<3000);assert.equal(await p.evaluate(()=>audit.preparing),1);return r.elapsed}));
for(const scenario of ['timeout','validator-timeout'])await tc('3 second native cutoff '+scenario,()=>isolated(scenario,async p=>{const r=await p.evaluate(()=>start('early'));bad(r,'TIMEOUT');assert.ok(r.elapsed>=2990&&r.elapsed<4000);assert.equal(await p.evaluate(()=>audit.terminated),1);assert.equal(await p.evaluate(()=>localStorage.getItem('isolated-linear-sentinel')),'unchanged');return r.elapsed}));
await tc('cancel/stale reply cannot change next native Worker',()=>isolated('slow',async p=>{const out=await p.evaluate(async()=>{const one=start('early');controller.cancel();const a=await one;const next=start('late');instances[0].dispatchEvent(new MessageEvent('message',{data:{type:'result',token:1,result:{ok:false,code:'GENERATOR_FAILURE'}}}));return [a,await next,audit.created,audit.terminated]});bad(out[0],'STALE_RESPONSE');good(out[1]);assert.deepEqual(out.slice(2),[2,2]);return out.map(x=>x?.result?.code||x?.result?.ok||x)}));
await tc('native Worker result rejected when other tab changes isolated record during generation',()=>isolated('slow',async(p,c)=>{
 const key='mathlab_test_999901',old=JSON.stringify({exam:{resetEpoch:'a'.repeat(32)},practice:{keep:true}}),changed=JSON.stringify({exam:{resetEpoch:'b'.repeat(32)},practice:{keep:true}});
 await p.evaluate(async({key,old})=>{localStorage.setItem(key,old);window.gate=MathLabStorageGate.create();const ready=await gate.ready();if(!ready.ok)throw Error(JSON.stringify(ready));window.saved=gate.snapshot(key);window.pendingResult=controller.start(MathLABGenerationControl.examRequest(metadata,'early'),metadata,()=>!gate.status().readOnly&&gate.read(key)===saved.raw);},{key,old});
 const peer=await c.newPage();await peer.goto(base+'/fx/slow/index.html');await peer.evaluate(({key,changed})=>localStorage.setItem(key,changed),{key,changed});
 const r=await p.evaluate(()=>pendingResult);assert.equal(r.ok,false);assert.equal(r.code,'STALE_RESPONSE');assert.equal(await p.evaluate(key=>localStorage.getItem(key),key),changed);assert.equal(await p.evaluate(()=>audit.terminated),1);return r.code;
}));
await tc('isolated reset S1 native Worker exact 100 without saving',()=>isolated('fast',async p=>{const out=await p.evaluate(async()=>{let req=MathLABGenerationControl.practiceResetRequest(metadata);return {result:await controller.start(req,metadata,()=>true),req}});good(out);oracle(out.result.set,100);assert.equal(await p.evaluate(()=>localStorage.getItem('isolated-linear-sentinel')),'unchanged');return out.req.count}));
await tc('legacy numeric metadata Worker compatibility',()=>isolated('fast',async p=>{const out=await p.evaluate(async()=>{await new Promise((r,j)=>{const s=document.createElement('script');s.src='112101_mathlab.js';s.onload=r;s.onerror=j;document.head.append(s)});let m=MathLabMaterial.metadata,req=MathLABGenerationControl.examRequest(m,'early');return {result:await controller.start(req,m,()=>true),req}});good(out);assert.equal(out.req.count,10);assert.equal(out.result.set.questions.length,10);assert.ok(out.result.set.questions.every(q=>!q.type&&Array.isArray(q.terms)&&Array.isArray(q.answer)));return 10}));
}catch(e){report.fatal=e.stack||String(e);console.error('FATAL',report.fatal)}
finally{if(browser)await browser.close();if(server.listening)await new Promise(r=>server.close(r));report.total=report.cases.length;report.passed=report.cases.filter(c=>c.pass).length;if(output){fs.mkdirSync(path.dirname(output),{recursive:true});fs.writeFileSync(output,JSON.stringify(report,null,2)+'\n')}console.log(JSON.stringify({engine,browser:report.browserVersion,total:report.total,passed:report.passed,fatal:report.fatal}));if(report.fatal||report.total!==report.passed||report.total===0)process.exitCode=1}
})();
