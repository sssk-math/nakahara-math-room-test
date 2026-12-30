#!/usr/bin/env node
'use strict';
// Independent browser verification, localhost fixture only. This owns no
// production records, never loads real material adapters, and uses fresh contexts.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http'),{createHash}=require('node:crypto'),{chromium}=require('playwright');
const argv=process.argv.slice(2),arg=(n,d)=>{const i=argv.indexOf(n);return i<0?d:argv[i+1]};
const root=path.resolve(__dirname,'..'),exe=arg('--executable',process.env.CHROMIUM_PATH||process.env.MATHLAB_CHROMIUM_EXECUTABLE),output=arg('--json',null);
const names=['mathlab_linear.js','mathlab_engine.js','mathlab_storage_gate.js','mathlab_generation_worker.js','mathlab_generation_control.js'];
const sources=Object.fromEntries(names.map(n=>[n,fs.readFileSync(path.join(root,'mathlab',n))]));
const fixture=fs.readFileSync(path.join(__dirname,'fixtures','mathlab-generation-material.js'),'utf8');
const sha=x=>createHash('sha256').update(x).digest('hex');
const report={scope:'test-only localhost fixture uses actual engine/controller/worker/storage gate; synthetic adapters and synthetic storage keys; NOT product material, product UI, or physical device acceptance',artifacts:Object.fromEntries([...Object.entries(sources),['mathlab-generation-material.js',fixture]].map(([n,b])=>[n,sha(b)])),browser:null,cases:[],fatal:null};
const html='<!doctype html><meta charset="utf-8"><title>MathLAB isolated worker regression</title><script src="mathlab_linear.js"></script><script src="mathlab_engine.js"></script><script src="mathlab_storage_gate.js"></script><script src="mathlab_generation_control.js"></script>';
const allowed=new Set(['fast','slowgen','slowval','timeoutgen','timeoutval','late','genFail','genThrow','badMath','badDuplicate','badId','badCount','wrongSeed','valThrow','valFail','noGenerate','noValidate','legacy','importFault','missingMaterial','startupFault']);
const server=http.createServer((req,res)=>{
  const url=new URL(req.url,'http://localhost'),m=url.pathname.match(/^\/fx\/([A-Za-z]+)\/([^/]+)$/);
  if(!m||!allowed.has(m[1]))return res.writeHead(404).end();
  const [_,scenario,name]=m;
  if(name==='index.html'){res.setHeader('Content-Type','text/html');return res.end(html)}
  res.setHeader('Content-Type','application/javascript');
  if(name==='mathlab_generation_worker.js'&&scenario==='startupFault')return res.end('throw new Error("injected worker startup fault")');
  if(Object.hasOwn(sources,name))return res.end(sources[name]);
  const match=name.match(/^(\d{6})_mathlab\.js$/);
  if(match&&scenario!=='missingMaterial')return res.end('self.__fixtureId='+JSON.stringify(match[1])+';self.__fixtureScenario='+JSON.stringify(scenario)+';'+fixture);
  return res.writeHead(404).end();
});
const delay=ms=>new Promise(r=>setTimeout(r,ms)),ok=x=>assert.equal(x?.ok,true,JSON.stringify(x)),reject=(x,codes)=>{assert.equal(x?.ok,false,JSON.stringify(x));assert.ok(codes.includes(x.code),JSON.stringify(x))};
async function test(name,kind,fn){let t=Date.now();try{const observed=await fn();report.cases.push({name,kind,pass:true,ms:Date.now()-t,observed});console.log('PASS',name)}catch(e){report.cases.push({name,kind,pass:false,ms:Date.now()-t,error:e.stack||String(e)});console.error('FAIL',name,e.message)}}
async function withContext(browser,fn){const c=await browser.newContext();try{return await fn(c)}finally{await c.close()}}
function metadataFor(id='112202'){
 const conf={'112101':[10,20,2,[],2],'112202':[8,30,2,['112201'],3],'112204':[6,45,1,['112203'],2],'999901':[3,20,1,[],2],'999902':[4,20,1,[],2],'999903':[5,20,1,[],2]};
 const [count,row,learning,pre,late]=conf[id]||conf['112202'],mid=id==='112202';
 return {materialId:id,materialName:'Isolated test fixture',generationVersion:1,problemSetId:'isolated-worker-fixture',learningStageEnd:learning,learningClearRate:.8,prerequisiteMaterials:pre,allowedInputKeys:['0','1','2'],supportsExam:true,supportsStageNavigation:true,examConfig:{phases:mid?['early','middle','late']:['early','late'],questionCount:count,rowTimeSeconds:row,totalTimeSeconds:300,lpLimit:5,tpLimit:3,rowTimeoutMode:'cumulative',transitions:[...(mid?[{phase:'middle',completedStage:1,cumulativeStars:100}]:[]),{phase:'late',completedStage:late,cumulativeStars:late*100}]}};
}
async function newPage(c,base,scenario='fast',id='112202'){
 const p=await c.newPage();await p.goto(base+'/fx/'+scenario+'/index.html');p.setDefaultTimeout(6000);
 await p.evaluate(m=>{
   if(!globalThis.MathLABGenerationControl||!globalThis.MathLABEngine||!globalThis.MathLabStorageGate)throw Error('real modules not loaded');
   window.meta=m;window.audit={created:0,terminated:0,preparing:[],settled:[],messages:[],starts:[],results:[],events:[]};window.instances=[];
   const Native=window.Worker;window.NativeFixtureWorker=Native;
   window.Worker=class extends Native{constructor(...args){super(...args);audit.created++;instances.push(this)}terminate(){audit.terminated++;return super.terminate()}postMessage(msg,...rest){audit.messages.push(structuredClone(msg));return super.postMessage(msg,...rest)}};
   window.control=MathLABGenerationControl.create({onPreparing:()=>audit.preparing.push(performance.now()),onSettled:()=>audit.settled.push(performance.now())});
   window.begin=(phase='early',mods={},valid=()=>true)=>{const request={...MathLABGenerationControl.examRequest(meta,phase,[]),...mods};audit.starts.push({request,t:performance.now()});return control.start(request,meta,valid).then(r=>{audit.results.push({r,t:performance.now()});return r})};
 },metadataFor(id));return p
}
async function start(p,phase='early',mods={}){return p.evaluate(({phase,mods})=>window.begin(phase,mods),{phase,mods})}
const readAudit=p=>p.evaluate(()=>audit);
async function readRaw(p,k){return p.evaluate(k=>localStorage.getItem(k),k)}
async function setRaw(p,k,v){return p.evaluate(([k,v])=>localStorage.setItem(k,v),[k,v])}
const key='mathlab_test_112202',other='mathlab_test_112204',original=JSON.stringify({exam:{resetEpoch:'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa',count:0},practice:{keep:true},badge:{keep:true}});
async function gateInit(p,{noAwareness=false}={}){return p.evaluate(async({noAwareness})=>{const opts=noAwareness?{BroadcastChannel:class{postMessage(){}close(){}},events:{addEventListener(){},removeEventListener(){}}}:{};window.gate=MathLabStorageGate.create(opts);return gate.ready()},{noAwareness})}
async function integrationStart(p){return p.evaluate(()=>{window.captured=gate.snapshot('mathlab_test_112202');let current=()=>{try{return !gate.status().readOnly&&gate.read(captured.key)===captured.raw}catch{return false}};return window.begin('early',{},current)})}
(async()=>{
 let browser;
 try{
   await new Promise((resolve,reject)=>server.listen(0,'127.0.0.1',resolve).once('error',reject));const base='http://127.0.0.1:'+server.address().port;
   browser=await chromium.launch({headless:true,args:['--no-sandbox'],...(exe?{executablePath:exe}:{})});report.browser=browser.version();
   await test('native worker success, verified result, terminate once, storage unchanged','native',()=>withContext(browser,async c=>{
     const p=await newPage(c,base);await setRaw(p,key,original);ok(await gateInit(p));let r=await integrationStart(p);ok(r);assert.equal(r.set.questions.length,8);assert.equal(await readRaw(p,key),original);let a=await readAudit(p);assert.equal(a.created,1);assert.equal(a.terminated,1);assert.equal(a.messages.length,1);assert.equal(a.settled.length,1);assert.equal(a.preparing.length,0);return {requests:a.messages.length,questions:r.set.questions.length,terminated:a.terminated,elapsed:a.results[0].t-a.starts[0].t}
   }));
   for(const [id,phase,count] of [['112101','early',10],['112202','middle',8],['112204','late',6],['999901','early',3],['999902','early',4],['999903','early',5]])await test('native fixture request '+id+' '+phase+' count '+count,'native synthetic structure',()=>withContext(browser,async c=>{
     const p=await newPage(c,base,'fast',id),r=await start(p,phase);ok(r);assert.equal(r.set.material,id);assert.equal(r.set.phase,phase);assert.equal(r.set.questions.length,count);assert.equal((await readAudit(p)).terminated,1);return {id,phase,count}
   }));
   for(const scenario of ['slowgen','slowval'])await test('preparing indication after 300ms during '+scenario,'native fixture delay',()=>withContext(browser,async c=>{
     const p=await newPage(c,base,scenario),r=await start(p);ok(r);const a=await readAudit(p),t=a.preparing[0]-a.starts[0].t;assert.equal(a.preparing.length,1);assert.ok(t>=280&&t<1200,String(t));assert.ok(a.results[0].t>a.preparing[0]);assert.equal(a.terminated,1);return {prepareMs:t,elapsed:a.results[0].t-a.starts[0].t}
   }));
   for(const scenario of ['timeoutgen','timeoutval'])await test('3-second safety cutoff '+scenario,'native fixture worker spin',()=>withContext(browser,async c=>{
     const p=await newPage(c,base,scenario);await setRaw(p,key,original);ok(await gateInit(p));let r=await integrationStart(p);reject(r,['TIMEOUT']);let a=await readAudit(p),elapsed=a.results[0].t-a.starts[0].t;assert.ok(elapsed>=2850&&elapsed<=3500,String(elapsed));assert.equal(a.created,1);assert.equal(a.terminated,1);assert.equal(a.settled.length,1);assert.equal(await readRaw(p,key),original);await p.waitForTimeout(500);assert.equal((await readAudit(p)).results.length,1);return elapsed
   }));
   for(const [scenario,codes] of [['genFail',['EXHAUSTED_PROVEN']],['genThrow',['GENERATOR_FAILURE']],['badMath',['VALIDATION_FAILURE']],['badDuplicate',['VALIDATION_FAILURE']],['badId',['VALIDATION_FAILURE']],['badCount',['VALIDATION_FAILURE']],['wrongSeed',['VALIDATION_FAILURE']],['valFail',['VALIDATION_FAILURE']],['valThrow',['VALIDATION_FAILURE']],['noGenerate',['INVALID_SETTINGS']],['noValidate',['INVALID_SETTINGS']],['legacy',['INVALID_SETTINGS','INVALID_MATERIAL']],['importFault',['WORKER_FAILED','INVALID_MATERIAL','INVALID_SETTINGS','GENERATOR_FAILURE']],['missingMaterial',['WORKER_FAILED','INVALID_MATERIAL','INVALID_SETTINGS','GENERATOR_FAILURE']],['startupFault',['WORKER_FAILED']]])await test('failure closed '+scenario,'injected fixture fault / native Worker',()=>withContext(browser,async c=>{
     const p=await newPage(c,base,scenario);await setRaw(p,key,original);const r=await start(p);reject(r,codes);const a=await readAudit(p);assert.equal(a.created,1);assert.equal(a.terminated,1);assert.equal(a.settled.length,1);assert.equal(await readRaw(p,key),original);return r.code
   }));
   await test('direct worker protocol correlates exact token and closes after one request','native Worker',()=>withContext(browser,async c=>{
     const p=await newPage(c,base);let r=await p.evaluate(async()=>{const request=MathLABGenerationControl.examRequest(meta,'early',[]);const w=new NativeFixtureWorker('mathlab_generation_worker.js');let responses=[];w.onmessage=e=>responses.push(e.data);w.postMessage({type:'generate',token:71,request});w.postMessage({type:'generate',token:72,request});await new Promise(r=>setTimeout(r,400));w.terminate();return responses});assert.equal(r.length,1);assert.deepEqual(Object.keys(r[0]).sort(),['result','token','type']);assert.equal(r[0].type,'result');assert.equal(r[0].token,71);ok(r[0].result);return {responses:r.length,token:r[0].token}
   }));
   await test('direct worker rejects bad envelope/request and invalid token never correlates','injected protocol inputs / native worker',()=>withContext(browser,async c=>{
     const p=await newPage(c,base);let r=await p.evaluate(async()=>{const request=MathLABGenerationControl.examRequest(meta,'early',[]);const inputs=[{type:'generate',token:5,request,extra:true},{type:'generate',token:6,request:{...request,material:'../112202'}},{type:'generate',token:7,request:{...request,mode:'practice'}},{type:'generate',token:8,request:{...request,phase:'invalid'}},{type:'generate',token:9,request:{...request,count:0}},{type:'generate',token:10,request:{...request,seed:''}},{type:'generate',token:11,request:{...request,previous:[{}]}},{type:'generate',token:0,request}];return await Promise.all(inputs.map(msg=>new Promise(resolve=>{let w=new NativeFixtureWorker('mathlab_generation_worker.js'),response=[];w.onmessage=e=>response.push(e.data);w.postMessage(msg);setTimeout(()=>{w.terminate();resolve(response)},650)})))});let expect=['INVALID_REQUEST','INVALID_MATERIAL','INVALID_MODE','INVALID_PHASE','INVALID_COUNT','INVALID_SETTINGS','INVALID_REQUEST'];for(let i=0;i<expect.length;i++){assert.equal(r[i].length,1);assert.equal(r[i][0].token,i+5);reject(r[i][0].result,[expect[i]])}assert.equal(r[7].length,0);return expect.concat('INVALID_TOKEN_NO_MESSAGE')
   }));
   await test('double start rejected, no second Worker, original result retained','native fixture delay',()=>withContext(browser,async c=>{
     const p=await newPage(c,base,'slowgen');const r=await p.evaluate(async()=>{let a=begin(),b=begin();return await Promise.all([a,b])});assert.equal(r.filter(x=>x.ok).length,1);assert.equal(r.filter(x=>!x.ok).length,1);let a=await readAudit(p);assert.equal(a.created,1);assert.equal(a.terminated,1);return r.map(x=>x.ok?'OK':x.code)
   }));
   await test('manual restart new seed and request; no automatic retry','native fixture',()=>withContext(browser,async c=>{
     const p=await newPage(c,base);ok(await start(p));ok(await start(p));let a=await readAudit(p);assert.equal(a.created,2);assert.equal(a.terminated,2);assert.notEqual(a.messages[0].request.seed,a.messages[1].request.seed);assert.match(a.messages[0].request.seed,/^[a-f0-9]{32}$/);return a.messages.map(x=>x.request.seed)
   }));
   await test('main timer stall cannot accept a response received after deadline','native Worker / injected main stall',()=>withContext(browser,async c=>{
     const p=await newPage(c,base,'slowgen');await setRaw(p,key,original);const r=await p.evaluate(async()=>{let result=begin();await new Promise(r=>setTimeout(r,80));let deadline=performance.now()+3150;while(performance.now()<deadline){}return await result});reject(r,['TIMEOUT']);let a=await readAudit(p);assert.equal(a.created,1);assert.equal(a.terminated,1);assert.equal(await readRaw(p,key),original);return {code:r.code,elapsed:a.results[0].t-a.starts[0].t}
   }));
   await test('cancel and delayed native worker event cannot settle next request','native worker / injected stale event',()=>withContext(browser,async c=>{
     const p=await newPage(c,base,'late');const out=await p.evaluate(async()=>{const first=begin();await new Promise(r=>setTimeout(r,60));let old=instances[0],oldToken=audit.messages[0].token;control.cancel();const firstResult=await first;const second=begin();old.dispatchEvent(new MessageEvent('message',{data:{type:'result',token:oldToken,result:{ok:false,code:'GENERATOR_FAILURE'}}}));return [firstResult,await second]});assert.equal(out[0].ok,false);ok(out[1]);let a=await readAudit(p);assert.equal(a.created,2);assert.equal(a.terminated,2);assert.equal(a.results.length,2);return out.map(x=>x.ok?'OK':x.code)
   }));
   for(const [fault,expected] of [['wrongToken','STALE_RESPONSE'],['extraEnvelope','STALE_RESPONSE'],['unknownCode','VALIDATION_FAILURE'],['badSet','VALIDATION_FAILURE'],['messageerror','WORKER_FAILED']])await test('controller rejects '+fault+' response from active worker','injected active response / real worker',()=>withContext(browser,async c=>{
     const p=await newPage(c,base,'late');await setRaw(p,key,original);
     const r=await p.evaluate(async fault=>{let result=begin();if(!control.busy()||audit.results.length!==0||instances.length!==1)throw Error('fault injection requires a live unsettled Worker');let w=instances[0],token=audit.messages[0].token;if(fault==='messageerror'){w.dispatchEvent(new MessageEvent('messageerror',{data:null}));if(control.busy())throw Error('active messageerror did not synchronously reject')}else{let msg={type:'result',token,result:{ok:false,code:'GENERATOR_FAILURE'}};if(fault==='wrongToken')msg.token++;if(fault==='extraEnvelope')msg.extra=true;if(fault==='unknownCode')msg.result.code='UNRECOGNIZED';if(fault==='badSet')msg.result={ok:true,set:{questions:[]}};w.dispatchEvent(new MessageEvent('message',{data:msg}))}return await result},fault);
     reject(r,[expected]);assert.equal((await readAudit(p)).terminated,1);assert.equal(await readRaw(p,key),original);return r.code
   }));
   await test('Worker not supported and throwing constructor fail closed','injected API fault',()=>withContext(browser,async c=>{
     const p=await newPage(c,base);let unsupported=await p.evaluate(()=>{window.Worker=undefined;return begin()});reject(unsupported,['WORKER_UNAVAILABLE','WORKER_FAILED']);
     let broken=await p.evaluate(()=>{window.Worker=class{constructor(){throw Error('injected constructor error')}};return begin()});reject(broken,['WORKER_UNAVAILABLE','WORKER_FAILED']);assert.equal((await readAudit(p)).created,0);return [unsupported.code,broken.code]
   }));
   await test('request faults rejected without adopting a result','injected bad inputs / native controller',()=>withContext(browser,async c=>{
     const p=await newPage(c,base);const faults=[{count:99},{material:'bad'},{mode:'practice'},{phase:'invalid'},{seed:''},{previous:[{}]}];let codes=[];for(let mods of faults){let r=await start(p,'early',mods);assert.equal(r.ok,false,JSON.stringify(r));codes.push(r.code)}return codes
   }));
   await test('storage denied before generation: no accepted result or mutation','native gate / injected unavailable IDB',()=>withContext(browser,async c=>{
     const p=await newPage(c,base,'fast');await setRaw(p,key,original);let gate=await p.evaluate(async()=>{window.gate=MathLabStorageGate.create({indexedDB:null});return gate.ready()});reject(gate,['UNAVAILABLE','READ_ONLY','TIMEOUT']);let r=await integrationStart(p);assert.equal(r.ok,false);assert.equal((await readAudit(p)).created,0);assert.equal(await readRaw(p,key),original);return [gate.code,r.code]
   }));
   await test('another tab opens during generation, stale verified result not adopted','native Worker+BroadcastChannel+IDB+LS',()=>withContext(browser,async c=>{
     const p=await newPage(c,base,'late');await setRaw(p,key,original);ok(await gateInit(p));let startPromise=integrationStart(p);await p.waitForFunction(()=>audit.created===1);
     const b=await newPage(c,base);let br=await gateInit(b);assert.equal(br.ok,false);let r=await startPromise;assert.equal(r.ok,false);assert.equal(await readRaw(p,key),original);assert.equal(await readRaw(b,key),original);assert.equal((await readAudit(p)).terminated,1);return [br.code,r.code]
   }));
   await test('resetEpoch change from other tab during native worker generation rejects old result','native worker+IDB+LS external mutation',()=>withContext(browser,async c=>{
     const p=await newPage(c,base,'late');await setRaw(p,key,original);await setRaw(p,other,'other');ok(await gateInit(p,{noAwareness:true}));let waiting=integrationStart(p);await p.waitForFunction(()=>audit.created===1);
     const b=await newPage(c,base),braw=JSON.stringify({exam:{resetEpoch:'bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb',count:0},practice:{keep:true},badge:{keep:true}});ok(await gateInit(b,{noAwareness:true}));const commit=await b.evaluate(({key,original,braw})=>gate.commit({key,expectedRaw:original,build:()=>({raw:braw})}),{key,original,braw});ok(commit);
     let r=await waiting;assert.equal(r.ok,false);assert.equal(await readRaw(p,key),braw);assert.equal(await readRaw(p,other),'other');return [commit.code,r.code]
   }));
   await test('verified worker result alone does not save; synthetic final receipt prevents double add and protects other key','native Worker+IDB+LS boundary fixture',()=>withContext(browser,async c=>{
     const p=await newPage(c,base);await setRaw(p,key,original);await setRaw(p,other,'other');ok(await gateInit(p));const r=await integrationStart(p);ok(r);assert.equal(await readRaw(p,key),original);
     let q=await p.evaluate(async key=>{const expected=captured.raw;const build=raw=>{let d=JSON.parse(raw);d.exam.count++;d.exam.examId='test-event';return {raw:JSON.stringify(d)}};const receipt=raw=>JSON.parse(raw)?.exam?.examId==='test-event';return [await gate.commit({key,expectedRaw:expected,build,receipt}),await gate.commit({key,expectedRaw:expected,build,receipt})]},key);
     q.forEach(ok);assert.equal(q[1].code,'ALREADY_SAVED');assert.equal(JSON.parse(await readRaw(p,key)).exam.count,1);assert.equal(await readRaw(p,other),'other');return q.map(r=>r.code)
   }));
 }catch(e){report.fatal=e.stack||String(e);console.error('FATAL',report.fatal)}
 finally{if(browser)await browser.close().catch(()=>{});if(server.listening)await new Promise(r=>server.close(r));report.passed=report.cases.filter(x=>x.pass).length;report.total=report.cases.length;if(output){fs.mkdirSync(path.dirname(path.resolve(output)),{recursive:true});fs.writeFileSync(output,JSON.stringify(report,null,2)+'\n')}console.log(JSON.stringify({browser:report.browser,passed:report.passed,total:report.total,fatal:report.fatal},null,2));if(report.fatal||report.passed!==report.total)process.exitCode=1}
})();
