'use strict';
const A=require('node:assert/strict'),fs=require('node:fs'),crypto=require('node:crypto'),{chromium}=require('playwright');
const url='https://sssk-math.github.io/nakahara-math-room-test/mathlab/',expected='37ff355ce4be9135842fdfaf6d79dd31c6972118c4cbf078117e1682e084049f',sha=b=>crypto.createHash('sha256').update(b).digest('hex');
(async()=>{let b;try{
 for(let i=0;i<60;i++){let r=await fetch(url+'mathlab.html?check=940e3b0',{cache:'no-store'});if((await r.text()).includes('name="mathlab-version" content="6.61"'))break;if(i===59)throw Error('Pages not updated');await new Promise(r=>setTimeout(r,5000))}
 const paths=['mathlab_generation_control.js','mathlab_generation_worker.js','112104_mathlab.js'];let hashes=[];
 for(const f of paths){const r=await fetch(url+f+'?v=6.61',{cache:'no-store'});A.equal(r.status,200);const data=Buffer.from(await r.arrayBuffer());A.equal(sha(data),sha(fs.readFileSync('mathlab/'+f)));hashes.push({f,sha:sha(data)})}
 b=await chromium.launch({headless:true,args:['--no-sandbox']});const c=await b.newContext({viewport:{width:960,height:640}}),p=await c.newPage(),requests=[];
 c.on('request',r=>{if(r.url().startsWith(url))requests.push(r.url())});
 await c.addInitScript(()=>{localStorage.setItem('mathlab_number','9999');localStorage.setItem('mathlab_nickname','CI synthetic only')});
 await p.goto(url+'index.html',{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>document.querySelector('#platformVersion')?.textContent.includes('ver.7.05'),{},{timeout:30000});
 await p.goto(url+'mathlab.html?material=112104',{waitUntil:'domcontentloaded'});
 await p.waitForFunction(()=>globalThis.MathLabMaterial?.metadata?.generationVersion===3&&document.querySelector('#stage')?.style.visibility==='visible',{},{timeout:30000});
 await p.waitForFunction(()=>document.querySelector('#versionLabel')?.textContent.includes('ver.7.05'),{},{timeout:30000});
 const out=await p.evaluate(async()=>{const m=MathLabMaterial.metadata,ctl=MathLABGenerationControl.create(),req=MathLABGenerationControl.practiceResetRequest(m);const t=performance.now(),worker=await ctl.start(req,m,()=>true),workerMs=performance.now()-t;if(!worker.ok)throw Error(worker.code);
 let previous=[],times=[];for(let phase=1;phase<=5;phase++){const start=performance.now(),r={material:'112104',mode:'practice',phase,seed:MathLABEngine.practiceSeed(m,phase),count:100,previous:previous.slice()},x=await MathLABEngine.execute(r,MathLabMaterial);if(!x.ok)throw Error(x.code);times.push(performance.now()-start);previous.push(...x.set.questions)}
 return {generation:m.generationVersion,version:document.querySelector('#versionLabel').textContent,worker:worker.set.questions,workerMs,times,questions:previous};
 });
 A.equal(out.generation,3);A.equal(out.questions.length,500);A.equal(sha(JSON.stringify(out.questions)),expected);A.deepEqual(out.worker,out.questions.slice(0,100));A.equal(out.questions.slice(0,13).map(q=>q.ops[0]).join(''),'++-+--+-+-+-+');
 const den=q=>q.terms.map(t=>t[1]).sort((a,b)=>a-b).join(':');for(let i=1;i<500;i++)A.notEqual(den(out.questions[i-1]),den(out.questions[i]));
 A.ok(requests.some(x=>x.includes('mathlab_generation_control.js?v=6.61')));A.ok(requests.some(x=>x.includes('mathlab_generation_worker.js?v=6.61')));A.ok(requests.some(x=>x.includes('112104_mathlab.js?v=6.61')));A.ok(!requests.some(x=>/mathlab_generation_(?:control|worker)\.js\?v=6\.59|112104_mathlab\.js\?v=6\.(?:59|60)/.test(x)));
 fs.writeFileSync('evidence/live-questions.json',JSON.stringify(out.questions,null,2));fs.writeFileSync('evidence/live-summary.json',JSON.stringify({version:out.version,generation:out.generation,questions:500,adjacency:499,boundaries:4,canonicalHash:expected,workerMs:out.workerMs,times:out.times,hashes,requests,browser:b.version(),pass:true},null,2));
 console.log('Actual published Chromium 500/500, 499/499, generation 3 and Worker cache path 6.61');
 await c.close()
 }finally{if(b)await b.close()}})().catch(e=>{console.error(e);process.exitCode=1});
