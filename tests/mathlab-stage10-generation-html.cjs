#!/usr/bin/env node
'use strict';
const legacy204=require('./fixtures/legacy-112204.cjs');
const fs=require('fs'),path=require('path'),http=require('http'),{chromium}=require('playwright'),assert=require('assert');
const root=path.resolve(__dirname,'../mathlab'),schema=require(path.join(root,'mathlab_storage_schema.js'));
const fixture=fs.readFileSync(path.join(__dirname,'fixtures/mathlab-generation-material.js'),'utf8');
const meta={materialId:'112101',generationVersion:1,problemSetId:'isolated-worker-fixture'};
const testModes=['slowgen','valFail','timeoutgen','cancel','conflict','legacy','newPractice'];
const html=fs.readFileSync(path.join(root,'mathlab.html'));
const runtimeAdapter=fs.readFileSync(path.join(__dirname,'fixtures/mathlab-exam-runtime-adapter.js'),'utf8');
const server=http.createServer((req,res)=>{
 const url=new URL(req.url,'http://localhost'),m=url.pathname.match(/^\/fx\/([A-Za-z]+)\/([^/]+)$/);
 if(!m||!testModes.includes(m[1]))return res.writeHead(404).end();
 const scenario=m[1],file=m[2];
 if(file==='112204_mathlab.js'&&scenario==='legacy'){res.setHeader('content-type','text/javascript');return res.end(legacy204.bytes);}
 if(file==='112101_mathlab.js'&&scenario!=='legacy'){
  const fixtureScenario=['cancel','conflict'].includes(scenario)?'slowgen':scenario==='newPractice'?'fast':scenario;
  res.setHeader('content-type','text/javascript');
  return res.end('globalThis.__fixtureId="112101";globalThis.__fixtureScenario='+JSON.stringify(fixtureScenario)+';'+fixture+'\n'+runtimeAdapter);
 }
 const p=path.join(root,file);if(!p.startsWith(root))return res.writeHead(403).end();
 fs.readFile(p,(error,data)=>{if(error){res.writeHead(404).end();return;}res.setHeader('content-type',p.endsWith('.js')?'text/javascript':p.endsWith('.html')?'text/html':p.endsWith('.css')?'text/css':'application/octet-stream');res.end(data);});
});
function syntheticRecord(){
 const r=schema.newRecord({materialId:meta.materialId});
 const q=Array.from({length:100},(_,i)=>({number:i+1,id:'0',terms:[[i+1,1],[2,1]],ops:['+'],answer:[i+3,1],attrs:{display:'fixture'}}));
 const order=q.map(x=>'q'+String(x.number).padStart(3,'0')),progress=Object.fromEntries(order.map((k,i)=>[k,{hasFirstAttemptMistake:i>=80,isCleared:true,latestClearNoMiss:i<80}]));
 r.round.currentRound={roundNumber:1,questions:Object.fromEntries(q.map((x,i)=>[order[i],x])),questionOrder:order,progress,currentQuestionIndex:0,noMissClearCount:80,clearCount:20,generationVersion:meta.generationVersion,problemSetId:meta.problemSetId,seed:'mathlab:112101:1:1:practice',plan:{fixture:true}};
 r.practice.problems=Object.fromEntries(order.map((k,i)=>['1:'+k,{status:i<80?'noMissClear':'clear'}]));r.practice.totalCorrect=100;r.practice.totalIncorrect=20;
 assert.equal(schema.inspect(JSON.stringify(r),meta).practice.writable,true);return JSON.stringify(r);
}
async function main(){
 await new Promise(r=>server.listen(0,'127.0.0.1',r));
 const base='http://127.0.0.1:'+server.address().port,exe=process.env.CHROMIUM_PATH;
 for(const scenario of testModes){
  // 112101 is formally connected; the legacy safety-stop remains on the
  // byte-preserved previous 112204, with teacher access bypass only.
  const target=scenario==='legacy'?'112204':'112101',key='mathlab_test_'+target,member=scenario==='legacy'?'9999':'1111';
  const browser=await chromium.launch({...(exe?{executablePath:exe}:{}),args:['--no-sandbox','--disable-dev-shm-usage',...(exe?['--single-process','--disable-gpu','--disable-software-rasterizer','--no-zygote','--disable-gpu-compositing']:[])]});
  try{
   const c=await browser.newContext({viewport:{width:960,height:640}}),p=await c.newPage();
   await c.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
   const raw=['legacy','newPractice'].includes(scenario)?null:syntheticRecord();
   await p.addInitScript(({key,raw,member})=>{
    localStorage.setItem('mathlab_number',member);if(raw!==null)localStorage.setItem(key,raw);
    const Native=window.Worker;window.workerAudit={created:0,terminated:0,requests:[],responses:[],states:[]};
    window.addEventListener('DOMContentLoaded',()=>{const screen=document.querySelector('#practiceScreen');new MutationObserver((records)=>{for(const r of records){workerAudit.states.push({old:r.oldValue,value:screen.dataset.generationState,overall:document.querySelector('#examElapsedDisplay').textContent,row:document.querySelector('#rowTimerDisplay').textContent,lp:document.querySelector('#examLP').getAttribute('aria-label'),tp:document.querySelector('#examTP').getAttribute('aria-label'),spent:document.querySelectorAll('#examLP .is-spent,#examTP .is-spent').length});}}).observe(screen,{attributes:true,attributeOldValue:true,attributeFilter:['data-generation-state']});});
    window.Worker=class extends Native{
     constructor(...args){super(...args);workerAudit.created++;this.addEventListener('message',e=>workerAudit.responses.push(e.data));}
     terminate(){workerAudit.terminated++;return super.terminate();}
     postMessage(message,...rest){workerAudit.requests.push(message);return super.postMessage(message,...rest);}
    };
   },{key,raw,member});
   await p.goto(base+'/fx/'+scenario+'/mathlab.html?material='+target,{waitUntil:'domcontentloaded'});
   await p.waitForFunction(()=>document.querySelector('#stage')?.style.visibility==='visible',null,{timeout:15000});
   const before=await p.evaluate(key=>localStorage.getItem(key),key);
   if(scenario==='newPractice'){
    const data=JSON.parse(before);assert.equal(data.round.currentRound.questionOrder.length,100);assert.equal(data.round.currentRound.questions.q001.answer[0],3);
    assert.equal(data.round.currentRound.questions.q001.id,'0');assert.ok(data.round.currentRound.seed);assert.equal((await p.evaluate(()=>workerAudit)).created,0);
    await p.locator('[data-menu="問題演習"]').click();await p.waitForFunction(()=>document.getElementById('stage').dataset.view==='selection');
    console.log('PASS real HTML newPractice verified new API projection and gated first save');continue;
   }
   await p.locator('[data-menu="検定に挑戦"]').click();
   if(scenario==='legacy'){
    assert.equal(await p.evaluate(()=>window.MathLabMaterial?.materialId==='112204'&&typeof window.MathLabMaterial.generateRound==='function'&&typeof window.MathLabMaterial.generateExam==='function'&&!(typeof window.MathLabMaterial.generate==='function'&&typeof window.MathLabMaterial.validate==='function')),true);
    await p.waitForSelector('#learningSaveFailureDialog');
    assert.notEqual(await p.locator('#stage').getAttribute('data-view'),'practice');
    assert.equal((await p.evaluate(()=>workerAudit)).created,0);
    assert.equal(await p.evaluate(key=>localStorage.getItem(key),key),before);
    console.log('PASS real HTML legacy rejected before exam entry, preserved prior raw');continue;
   }
   const initial=await p.locator('#examElapsedDisplay').innerText(),row=await p.locator('#rowTimerDisplay').innerText();
   const lp=await p.locator('#examLP').getAttribute('aria-label'),tp=await p.locator('#examTP').getAttribute('aria-label');
   assert.equal(initial,'5:00');assert.equal(await p.locator('#examLP .is-spent,#examTP .is-spent').count(),0);
   await p.locator('#judgeDerivationButton').click();
   if(scenario==='legacy'){
    await p.waitForSelector('#learningSaveFailureDialog');assert.equal((await p.evaluate(()=>workerAudit)).created,0);
   }else{
    await p.waitForFunction(()=>workerAudit.created===1,null,{timeout:3000});
    const oldAudit=await p.evaluate(()=>workerAudit);assert.equal(oldAudit.requests.length,1);assert.match(oldAudit.requests[0].request.seed,/^[a-f0-9]{32}$/);
    // Repeated Enter and direct start button clicks cannot start a second worker.
    await p.keyboard.press('Enter');
    if(scenario==='slowgen'||scenario==='timeoutgen'){
     await p.waitForFunction(()=>document.querySelector('#derivationHintHeading').textContent==='問題を準備中…',null,{timeout:2000});
     assert.equal(await p.locator('#examElapsedDisplay').innerText(),initial);assert.equal(await p.locator('#rowTimerDisplay').innerText(),row);assert.equal(await p.locator('#examLP').getAttribute('aria-label'),lp);assert.equal(await p.locator('#examTP').getAttribute('aria-label'),tp);assert.equal(await p.locator('#examLP .is-spent,#examTP .is-spent').count(),0);
    }
    if(scenario==='cancel'){
     // Formal common 5.3: keyboard Backspace is disabled while generating.
     // Preserve the prior test's cancellation/late-response/manual-restart purpose
     // using the explicitly enabled return button, and assert the key is inert.
     await p.keyboard.press('Backspace');assert.equal((await p.evaluate(()=>workerAudit)).terminated,0);
     await p.locator('#backControlButton').click();await p.waitForFunction(()=>workerAudit.terminated===1);
     await p.waitForTimeout(700);assert.equal(await p.locator('#generationFailureDialog').count(),0);
     await p.waitForFunction(()=>document.querySelector('#practiceScreen').dataset.examState==='entry');
     await p.locator('#judgeDerivationButton').click();await p.waitForFunction(()=>document.querySelector('#practiceScreen').dataset.examState==='active',null,{timeout:8000});
     const a=await p.evaluate(()=>workerAudit);assert.equal(a.created,2);assert.equal(a.terminated,2);assert.notEqual(a.requests[0].request.seed,a.requests[1].request.seed);assert.equal(a.responses.at(-1)?.result?.ok,true);
    }
    else if(scenario==='conflict'){await p.evaluate(key=>{const r=JSON.parse(localStorage.getItem(key));r.marker='external';localStorage.setItem(key,JSON.stringify(r));},key);await p.waitForSelector('#generationFailureDialog');assert.equal(JSON.parse(await p.evaluate(key=>localStorage.getItem(key),key)).marker,'external');}
    else if(scenario==='slowgen'){
     // The former safety stop after a verified initial render belonged to 10-4.
     // The 10-5 runtime is now permitted to start; all pre-start nonconsumption
     // assertions are retained, then the successful active transition is required.
     await p.waitForFunction(()=>document.querySelector('#practiceScreen').dataset.examState==='active',null,{timeout:8000});
     const a=await p.evaluate(()=>workerAudit);assert.equal(a.created,1);assert.equal(a.terminated,1);assert.equal(a.responses[0].result.ok,true);assert.ok(a.states.some(x=>x.old==='initial-render'||x.value==='initial-render'));assert.ok(a.states.some(x=>x.old==='render-ready'||x.value==='render-ready'));assert.ok(a.states.filter(x=>['initial-render','render-ready'].includes(x.old)||['initial-render','render-ready'].includes(x.value)).every(x=>x.overall===initial&&x.row===row&&x.lp===lp&&x.tp===tp&&x.spent===0));assert.equal(await p.locator('#practiceScreen[data-generation-state]').count(),0);
    }else{await p.waitForSelector('#generationFailureDialog',{timeout:8000});const a=await p.evaluate(()=>workerAudit);assert.equal(a.created,1);assert.equal(a.terminated,1);}
    assert.equal((await p.evaluate(()=>workerAudit)).created,scenario==='cancel'?2:1);
    if(!['slowgen','cancel'].includes(scenario)){assert.equal(await p.locator('#examElapsedDisplay').innerText(),initial);assert.equal(await p.locator('#rowTimerDisplay').innerText(),row);}
    else{assert.equal(await p.locator('#practiceScreen').getAttribute('data-exam-state'),'active');assert.ok(Number(await p.locator('#rowTimerDisplay').innerText())<=Number(row));}
    assert.equal(await p.locator('#examLP').getAttribute('aria-label'),lp);assert.equal(await p.locator('#examTP').getAttribute('aria-label'),tp);assert.equal(await p.locator('#examLP .is-spent,#examTP .is-spent').count(),0);
   }
   if(scenario!=='conflict')assert.equal(await p.evaluate(key=>localStorage.getItem(key),key),before);
   console.log('PASS real HTML',scenario,JSON.stringify(await p.evaluate(()=>({created:workerAudit.created,terminated:workerAudit.terminated,response:workerAudit.responses[0]?.result?.ok??null}))));
  }finally{await browser.close();}
 }
}
main().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close());
