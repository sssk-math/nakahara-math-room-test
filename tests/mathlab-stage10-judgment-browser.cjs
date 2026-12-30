#!/usr/bin/env node
'use strict';
/* Independent actual product HTML + actual Worker/controller/policy/runtime +
 * IDB/LocalStorage integration using only synthetic disposable fixtures.
 * No product code or real learner data is selected or modified by the suite. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http'),{createHash}=require('node:crypto'),{chromium}=require('playwright');
const root=path.resolve(__dirname,'../mathlab'),schema=require(path.join(root,'mathlab_storage_schema.js'));
const argv=process.argv.slice(2),arg=(n,d)=>{const i=argv.indexOf(n);return i<0?d:argv[i+1]};
const exe=arg('--executable',process.env.CHROMIUM_PATH||process.env.MATHLAB_CHROMIUM_EXECUTABLE),output=arg('--json',null);
const fixture=fs.readFileSync(path.join(__dirname,'fixtures/mathlab-generation-material.js'),'utf8'),adapter=fs.readFileSync(path.join(__dirname,'fixtures/mathlab-exam-runtime-adapter.js'),'utf8')+'\n'+fs.readFileSync(path.join(__dirname,'fixtures/mathlab-judgment-adapter.js'),'utf8');
const hash=b=>createHash('sha256').update(b).digest('hex');
const files=Object.fromEntries(fs.readdirSync(root).filter(n=>/^mathlab.*\.(js|html)$/.test(n)).map(n=>[n,fs.readFileSync(path.join(root,n))]));
const report={scope:'Actual product HTML and common files, native browser Worker/IndexedDB/LocalStorage; isolated synthetic adapters and records. Real-clock vs injected clock cases marked. Judgment integration only; no product material generation/physical device acceptance.',artifacts:Object.fromEntries([...Object.entries(files),['mathlab-generation-material.js',fixture],['mathlab-exam-runtime-adapter.js',fs.readFileSync(path.join(__dirname,'fixtures/mathlab-exam-runtime-adapter.js'))],['mathlab-judgment-adapter.js',fs.readFileSync(path.join(__dirname,'fixtures/mathlab-judgment-adapter.js'))]].map(([n,b])=>[n,hash(b)])),browser:null,cases:[],fatal:null};
const allowed=new Set(['fast','slowgen','timeoutgen','valFail','legacy','same','final','earlier']);
const server=http.createServer((req,res)=>{
 const url=new URL(req.url,'http://localhost'),m=url.pathname.match(/^\/fx\/([A-Za-z]+)\/([^/]+)$/);if(!m||!allowed.has(m[1]))return res.writeHead(404).end();
 const [_,scenario,file]=m;if(file==='blank.html'){res.setHeader('content-type','text/html');return res.end('<!doctype html><title>isolated external writer</title>')}const material=file.match(/^(112\d{3})_mathlab\.js$/);
 if(material&&scenario!=='legacy'){
  res.setHeader('content-type','text/javascript');return res.end('globalThis.__fixtureId='+JSON.stringify(material[1])+';globalThis.__fixtureScenario='+JSON.stringify(scenario)+';'+fixture+'\n'+adapter)
 }
 if(Object.hasOwn(files,file)){res.setHeader('content-type',file.endsWith('.html')?'text/html':'text/javascript');return res.end(files[file])}
 const p=path.resolve(root,file);if(!p.startsWith(root+path.sep))return res.writeHead(403).end();
 fs.readFile(p,(e,b)=>{if(e)return res.writeHead(404).end();res.setHeader('content-type',file.endsWith('.css')?'text/css':file.endsWith('.js')?'text/javascript':'application/octet-stream');res.end(b)})
});
const examKey=id=>'mathlab_test_'+id,fixtureTime='2026-12-27T00:00:00Z';
function record(id,{round=1,stars=80,clear=100,notice={},streak=false,priorCompleted=true}={}){
 const r=schema.newRecord({materialId:id}),q=Array.from({length:100},(_,i)=>({number:(round-1)*100+i+1,id:'0',terms:[[i+1,1],[2,1]],ops:['+'],answer:[i+3,1],attrs:{display:'fixture'}}));
 const order=q.map(x=>'q'+String(x.number).padStart(3,'0')),progress=Object.fromEntries(order.map((k,i)=>[k,{hasFirstAttemptMistake:i>=stars,isCleared:i<clear,latestClearNoMiss:i<stars}]));
 r.round.currentRound={roundNumber:round,questions:Object.fromEntries(q.map((x,i)=>[order[i],x])),questionOrder:order,progress,currentQuestionIndex:0,noMissClearCount:stars,clearCount:clear-stars,generationVersion:1,problemSetId:'isolated-worker-fixture',seed:'mathlab:'+id+':1:'+round+':practice',plan:{fixture:true}};
 if(priorCompleted)for(let s=1;s<round;s++)r.round.roundRecords.push({roundNumber:s,noMissClearCount:100,clearCount:0,completedAt:fixtureTime});
 if(stars===100&&clear===100)r.round.currentRound.completedAt=fixtureTime;
 r.practice.problems=Object.fromEntries(order.slice(0,clear).map((k,i)=>[round+':'+k,{status:i<stars?'noMissClear':'clear'}]));
 r.practice.totalCorrect=(round-1)*100+clear;r.practice.totalIncorrect=clear-stars;
 Object.assign(r.examPhaseNotice,notice);
 if(streak){const e=r.exam.phases.early;Object.assign(e,{examCount:2,clearCount:1,noMistakeClearCount:0,totalCorrect:12,lastExamAt:fixtureTime,currentConsecutiveCorrectCount:3,consecutiveCorrectRecord:7});Object.assign(r.exam.summary,{currentConsecutiveCorrectCount:3,consecutiveCorrectRecord:7})}
 const s=JSON.stringify(r),v=schema.inspect(s,{materialId:id,generationVersion:1,problemSetId:'isolated-worker-fixture'});assert.equal(v.practice.writable,true,JSON.stringify(v.issues));assert.equal(v.exam.writable,true,JSON.stringify(v.issues));return s
}
async function test(name,kind,fn){if(arg('--only',null)&&!name.includes(arg('--only',null)))return;let t=Date.now();try{let observed=await fn();report.cases.push({name,kind,pass:true,ms:Date.now()-t,observed});console.log('PASS',name)}catch(e){report.cases.push({name,kind,pass:false,ms:Date.now()-t,error:e.stack||String(e),diagnostics:e.diagnostics});console.error('FAIL',name,e.message)}}
async function withContext(browser,fn){let c=await browser.newContext({viewport:{width:960,height:640}});try{return await fn(c)}catch(e){
 const diagnostics=[];for(const p of c.pages())try{diagnostics.push(await p.evaluate(()=>{
 const safe=f=>{try{return f()}catch(e){return String(e)}};
 const text=s=>document.querySelector(s)?.textContent;const raw=Object.fromEntries(Object.keys(localStorage).filter(k=>k.startsWith('mathlab_test_')).map(k=>[k,safe(()=>{const r=JSON.parse(localStorage.getItem(k));return {correct:r.practice?.totalCorrect,incorrect:r.practice?.totalIncorrect,current:r.round?.currentRound?.progress?.q001}})]));
 return {url:location.href,activeElement:document.activeElement?.id,input:text('#answerEditor'),inputHTML:document.querySelector('#answerEditor')?.innerHTML,heading:text('#derivationHintHeading'),hint:text('#derivationHintBody'),dialog:text('#learningSaveFailureDialog'),generationDialog:text('#generationFailureDialog'),state:{view:document.querySelector('#stage')?.dataset.view,exam:document.querySelector('#practiceScreen')?.dataset.examState,verdict:document.querySelector('#derivationHintHeading')?.dataset.verdict,judgeDisabled:document.querySelector('#judgeDerivationButton')?.disabled},labels:document.querySelector('#practiceScreen .question-label')?.textContent,rows:[...document.querySelectorAll('#derivationNotebook .note-row')].map(r=>({text:r.textContent,class:r.className,model:r.dataset.model})),clicks:window.stage105Audit?.keyClicks?.slice(-12),events:window.stage105Audit?.pointerEvents?.slice(-45),actualCalls:window.stage105Audit?.judgment?.filter(x=>x.method==='judge').map(x=>({input:x.ctx.input,mode:x.ctx.mode,phase:x.ctx.phase,reached:x.ctx.reachedStage,current:x.ctx.currentStage,force:x.ctx.forceTarget,stageMiss:x.ctx.stageIncorrectCount,miss:x.ctx.materialIncorrectCount})),raw};
 }))}catch(err){diagnostics.push(String(err))};
 e.diagnostics=diagnostics;console.error('DIAGNOSTICS',JSON.stringify(diagnostics));throw e;
 }finally{await c.close()}}
async function setup(c,base,{id='112101',member='1111',raw=record(id),scenario='fast',faultNotice=false,controlled=false}={}){
 const p=await c.newPage();p.setDefaultTimeout(10000);
 await c.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
 await p.addInitScript(({id,member,raw,faultNotice,controlled})=>{
   let key='mathlab_test_'+id;
   if(!sessionStorage.getItem('stage105-fixture')){localStorage.setItem('mathlab_number',member);localStorage.setItem('mathlab_nickname','isolated fixture');if(raw!==null)localStorage.setItem(key,raw);localStorage.setItem('mathlab_test_'+(id==='112204'?'112203':'112204'),'synthetic other');localStorage.setItem('mathlab_'+id,'production sentinel');sessionStorage.setItem('stage105-fixture','1')}
   const nativeNow=performance.now.bind(performance);window.__clockOffset=0;
   if(controlled)Object.defineProperty(performance,'now',{configurable:true,value:()=>nativeNow()+window.__clockOffset});
   window.stage105Audit={created:0,terminated:0,requests:[],responses:[],states:[],noticesFailed:0,writeCalls:[],pointerEvents:[],keyClicks:[]};
   for(const kind of ['pointerdown','pointerup','click','keydown'])document.addEventListener(kind,e=>{const el=e.target?.closest?.('[data-math-key]'),hit=Number.isFinite(e.clientX)?document.elementFromPoint(e.clientX,e.clientY):null;const arr=stage105Audit.pointerEvents;arr.push({type:kind,key:e.key,target:e.target?.outerHTML?.slice(0,200),mathKey:el?.dataset.mathKey,x:e.clientX,y:e.clientY,hit:hit?.outerHTML?.slice(0,160),active:document.activeElement?.id,input:document.querySelector('#answerEditor')?.textContent});if(arr.length>140)arr.shift()},true);
   if(faultNotice){
      const set=Storage.prototype.setItem;
      Storage.prototype.setItem=function(k,v){if(k===key){try{const a=JSON.parse(this.getItem(k)),b=JSON.parse(v);if(a?.examPhaseNotice&&b?.examPhaseNotice&&Object.keys(b.examPhaseNotice).some(x=>b.examPhaseNotice[x]&&!a.examPhaseNotice[x])){stage105Audit.noticesFailed++;throw new DOMException('injected notice save fault','QuotaExceededError')}}catch(e){if(e.name==='QuotaExceededError')throw e}}return set.apply(this,arguments)}
   }
   const Native=window.Worker;
   window.Worker=class extends Native{constructor(...a){super(...a);stage105Audit.created++;this.addEventListener('message',e=>stage105Audit.responses.push(e.data))}terminate(){stage105Audit.terminated++;return super.terminate()}postMessage(m,...a){stage105Audit.requests.push(structuredClone(m));return super.postMessage(m,...a)}};
   window.addEventListener('DOMContentLoaded',()=>{const screen=document.querySelector('#practiceScreen');new MutationObserver(rs=>{for(const r of rs)stage105Audit.states.push({attribute:r.attributeName,previous:r.oldValue,current:screen.getAttribute(r.attributeName),time:performance.now(),total:document.querySelector('#examElapsedDisplay').textContent,row:document.querySelector('#rowTimerDisplay').textContent,lp:document.querySelector('#examLP').getAttribute('aria-label'),tp:document.querySelector('#examTP').getAttribute('aria-label')})}).observe(screen,{attributes:true,attributeOldValue:true,attributeFilter:['data-exam-state','data-generation-state']})});
 },{id,member,raw,faultNotice,controlled});
 await p.goto(base+'/fx/'+scenario+'/mathlab.html?material='+id,{waitUntil:'domcontentloaded'});
 await p.waitForFunction(()=>document.querySelector('#stage')?.style.visibility==='visible',null,{timeout:15000});
 return p
}
const waitState=(p,s)=>p.waitForFunction(s=>document.querySelector('#practiceScreen')?.dataset.examState===s,s,{timeout:12000});
const menu=p=>p.locator('[data-menu="検定に挑戦"]').click();
const begin=p=>p.locator('#judgeDerivationButton').click();
const back=p=>p.locator('#backControlButton').click();
const read=(p,id='112101')=>p.evaluate(k=>localStorage.getItem(k),examKey(id));
const getAudit=p=>p.evaluate(()=>structuredClone(stage105Audit));
const displays=async p=>({total:await p.locator('#examElapsedDisplay').innerText(),row:await p.locator('#rowTimerDisplay').innerText(),lp:await p.locator('#examLP').getAttribute('aria-label'),tp:await p.locator('#examTP').getAttribute('aria-label'),input:await p.locator('#answerInput').innerText(),label:await p.locator('#practiceScreen .question-label').innerText()});
const setOffset=(p,delta)=>p.evaluate(d=>{window.__clockOffset+=d},delta);
async function enter(p,{teacherPhase=null,notice=false}={}){
 await menu(p);
 if(teacherPhase){await p.locator('#examTeacherPhaseDialog [data-exam-phase='+JSON.stringify(teacherPhase)+']').click()}
 if(notice){await p.locator('#examPhaseNoticeOK').click();await p.locator('#examPhaseNoticeDialog').waitFor({state:'hidden'})}
 await waitState(p,'entry')
}
async function active(p,opts={}){await enter(p,opts);await begin(p);await waitState(p,'active')}
async function typeAnswer(p,value){for(const k of String(value)){
 const key=p.locator('[data-math-key='+JSON.stringify(k)+']').first();
 const pre=await key.evaluate(el=>{const r=el.getBoundingClientRect(),x=r.x+r.width/2,y=r.y+r.height/2,hit=document.elementFromPoint(x,y);return {rect:{x:r.x,y:r.y,w:r.width,h:r.height},hit:hit?.outerHTML?.slice(0,200),aria:el.getAttribute('aria-disabled'),pointer:getComputedStyle(el).pointerEvents,active:document.activeElement?.id,input:document.querySelector('#answerEditor')?.textContent}});
 await key.click();
 await p.evaluate(({k,pre})=>{stage105Audit.keyClicks.push({key:k,pre,post:document.querySelector('#answerEditor')?.textContent});if(stage105Audit.keyClicks.length>40)stage105Audit.keyClicks.shift()},{k,pre});
 }}
const judge=p=>p.locator('#judgeDerivationButton').click();
async function abortConfirm(p,yes=true){await back(p);await p.locator('#examAbortDialog').waitFor({state:'visible'});await p.locator(yes?'#examAbortConfirm':'#examAbortCancel').click();await waitState(p,yes?'entry':'active')}
const expectPoint=(d,lp,tp)=>{assert.equal(d.lp,'LP 残り'+lp);assert.equal(d.tp,'TP 残り'+tp)};
async function expectStopped(p){await waitState(p,'entry');let d=await displays(p);assert.equal(d.total,'5:00');assert.equal(d.row,'20.0');expectPoint(d,5,3);await p.waitForTimeout(350);assert.deepEqual(await displays(p),d);assert.equal(await p.locator('#examResultDialog').count(),0);return d}
(async()=>{let browser;
 try{
 await new Promise((r,j)=>server.listen(0,'127.0.0.1',r).once('error',j));const base='http://127.0.0.1:'+server.address().port;
 browser=await chromium.launch({headless:true,args:['--no-sandbox'],...(exe?{executablePath:exe}:{})});report.browser=browser.version();
 const rows=p=>p.locator('#derivationNotebook .note-row');
 const models=p=>p.locator('#derivationNotebook .note-row[data-model="true"]');
 const calls=async(p,m)=>(await getAudit(p)).judgment?.filter(x=>x.method===m)||[];
 const practice=async(p)=>{await p.locator('[data-menu="問題演習"]').click();await p.waitForFunction(()=>document.querySelector('#stage').dataset.view==='selection');await p.locator('#selectionGrid button').first().click();await p.waitForFunction(()=>document.querySelector('#stage').dataset.view==='practice')};
 const replace=async(p,x)=>{await p.locator('#answerEditor').focus();for(let i=0;i<4;i++)await p.keyboard.press('Backspace');await typeAnswer(p,x)};
 const waitBad=(p,n,id='112101')=>p.waitForFunction(({k,n})=>JSON.parse(localStorage.getItem(k)).practice.totalIncorrect===n,{k:examKey(id),n},{timeout:5000});
 const submit=async(p,x)=>{
   await replace(p,x);
   // External MathJax is blocked in this fixture; observe the rendered TeX
   // instead of peeking into private application state. Only plain integers
   // are entered through this helper. Fraction input is verified separately.
   const entered=await p.locator('#answerEditor').textContent();
   const plain=entered.replace(/^\\\(/,'').replace(/\\\)$/,'').replace(/\\color\{[^}]*\}\{\\vert\}/g,'').replace(/\s/g,'');
   assert.equal(plain,String(x),'actual UI input before judge');
   const n=(await calls(p,'judge')).length,previous=await p.locator('#derivationHintHeading').getAttribute('data-verdict');
   const before=await p.evaluate(()=>Object.fromEntries(Object.keys(localStorage).filter(k=>k.startsWith('mathlab_test_')).map(k=>[k,localStorage.getItem(k)])));
   await judge(p);
   await p.waitForFunction(n=>(window.stage105Audit.judgment||[]).filter(x=>x.method==='judge').length>n,n,{timeout:5000});
   const last=(await calls(p,'judge')).at(-1);assert.equal(last.ctx.input,String(x),'actual judge input');
   const expected=last.verdict;
   if(last.ctx.mode==='practice'&&['correct','incorrect'].includes(expected?.result)){
     await p.waitForFunction(before=>!!document.querySelector('#learningSaveFailureDialog')||Object.keys(before).some(k=>localStorage.getItem(k)!==before[k]),before,{timeout:5000});
   }
   if(expected?.result!=='ignored'){
     await p.waitForFunction(({result,previous})=>!!document.querySelector('#learningSaveFailureDialog')||document.querySelector('#derivationHintHeading')?.dataset.verdict===result||result==='correct'&&document.querySelector('#practiceScreen')?.dataset.mode==='exam'&&!document.querySelector('#derivationHintHeading')?.dataset.verdict,{result:expected?.result,previous},{timeout:5000});
   }
   // Allow the synchronous rendering/async save continuation to complete
   // without a fixed sleep. Actual result assertions remain in each case.
   await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
 };
 async function practiceSetup(c,id='112101',round=1){
   return setup(c,base,{id,member:'9999',raw:record(id,{round,clear:0,stars:0})});
 }
 await test('actual keypad pointer 0-9 and physical 3 each insert exactly once','native pointer and keyboard UI',()=>withContext(browser,async c=>{
  const p=await practiceSetup(c);await practice(p);let observations=[];
  const normalize=s=>s.replace(/^\\\(/,'').replace(/\\\)$/,'').replace(/\\color\{[^}]*\}\{\\vert\}/g,'').replace(/\s/g,'');
  for(const k of '0123456789'){await p.locator('#answerEditor').focus();for(let i=0;i<2;i++)await p.keyboard.press('Backspace');await typeAnswer(p,k);observations.push({key:k,actual:normalize(await p.locator('#answerEditor').textContent())})}
  await p.locator('#answerEditor').focus();for(let i=0;i<2;i++)await p.keyboard.press('Backspace');await p.keyboard.press('3');observations.push({key:'physical3',actual:normalize(await p.locator('#answerEditor').textContent())});
  assert.deepEqual(observations,[...'0123456789'].map(k=>({key:k,actual:k})).concat({key:'physical3',actual:'3'}));return observations
 }));
 await test('empty and ignored leave input/history/record untouched; format and mathematics are real misses','native HTML+IDB',()=>withContext(browser,async c=>{
   const p=await practiceSetup(c);await practice(p);let b=await read(p),n=(await calls(p,'judge')).length;
   await judge(p);assert.equal((await calls(p,'judge')).length,n);assert.equal(await rows(p).count(),0);assert.equal(await read(p),b);
   await submit(p,'8');assert.equal((await calls(p,'judge')).length,n+1);assert.match((await displays(p)).input,/8/);assert.equal(await rows(p).count(),0);assert.equal(await read(p),b);
   await submit(p,'01');await waitBad(p,1);assert.equal(await rows(p).count(),1);assert.equal(await models(p).count(),0);
   await submit(p,'-9');await waitBad(p,2);assert.equal(await rows(p).count(),2);assert.equal(await models(p).count(),0);
   const judged=await calls(p,'judge');assert.deepEqual(judged.slice(-2).map(x=>x.ctx.input),['01','-9']);return judged.map(x=>({input:x.ctx.input,stage:x.ctx.currentStage}))
 }));
 for(const id of ['112101','112102','112103','112104','112201','112202','112203','112204'])await test('forced target starts 0; after two actual target misses, one model only; manual progress '+id,'native HTML+IDB synthetic metadata',()=>withContext(browser,async c=>{
   const p=await practiceSetup(c,id);await practice(p);
   await submit(p,'9');await waitBad(p,1,id);assert.equal(await models(p).count(),0);const duplicateRaw=await read(p,id);await submit(p,'9');assert.equal(await read(p,id),duplicateRaw);assert.equal((await calls(p,'judge')).length,1);
   await submit(p,'6');await waitBad(p,2,id);assert.equal(await models(p).count(),0);assert.equal(await p.locator('#derivationNotebook .note-row[data-model="true"]').count(),0);assert.match(await p.locator('#derivationHintFormula').textContent(),/入力したら判定しよう/);assert.equal(await p.locator('#derivationHintHeading').innerText(),'途中式を使って考えよう');
   await submit(p,'5');await waitBad(p,3,id);assert.equal(await models(p).count(),0);
   await submit(p,'-9');await waitBad(p,4,id);assert.equal(await p.locator('#derivationNotebook .note-row[data-model="true"]').count(),0);assert.match(await p.locator('#derivationHintFormula').textContent(),/入力したら判定しよう/);assert.equal(await p.locator('#derivationHintHeading').innerText(),'途中式を使って考えよう');assert.match((await displays(p)).input,/9/);
   assert.equal((await calls(p,'judge')).length,4);assert.equal((await calls(p,'model')).length,1);
   await submit(p,'0');await waitBad(p,5,id);assert.equal(await p.locator('#derivationNotebook .note-row[data-model="true"]').count(),0);assert.match(await p.locator('#derivationHintFormula').textContent(),/入力したら判定しよう/);assert.equal(await p.locator('#derivationHintHeading').innerText(),'途中式を使って考えよう');assert.equal((await calls(p,'model')).length,1);
   await submit(p,'2');assert.equal((await calls(p,'judge')).at(-1).ctx.forceTarget,2);
   await submit(p,'3');await p.waitForFunction(k=>JSON.parse(localStorage.getItem(k)).practice.totalCorrect===1,examKey(id));
   const a=JSON.parse(await read(p,id));assert.equal(a.practice.totalIncorrect,5);assert.equal(a.round.currentRound.progress.q001.isCleared,true);assert.equal(a.round.currentRound.progress.q001.latestClearNoMiss,false);
   assert.equal((await calls(p,'judge')).length,7);assert.equal(a.exam.phases.early.examCount,0);return {modelCalls:(await calls(p,'model')).length,inputCalls:(await calls(p,'judge')).length,modelRows:await models(p).count()}
 }));
 await test('same ID new forced target starts zero, continued forced target second miss displays once','native HTML+IDB',()=>withContext(browser,async c=>{
   const p=await setup(c,base,{member:'9999',scenario:'same',raw:record('112101',{clear:0,stars:0})});await practice(p);
   await submit(p,'9');await waitBad(p,1);assert.equal(await models(p).count(),0);const duplicateRaw=await read(p);await submit(p,'9');assert.equal(await read(p),duplicateRaw);assert.equal((await calls(p,'judge')).length,1);
   await submit(p,'6');await waitBad(p,2);assert.equal(await p.locator('#derivationNotebook .note-row[data-model="true"]').count(),0);assert.match(await p.locator('#derivationHintFormula').textContent(),/入力したら判定しよう/);assert.equal(await p.locator('#derivationHintHeading').innerText(),'途中式を使って考えよう');
   await submit(p,'5');await waitBad(p,3);assert.equal(await models(p).count(),0);
   await submit(p,'-9');await waitBad(p,4);assert.equal(await p.locator('#derivationNotebook .note-row[data-model="true"]').count(),0);assert.match(await p.locator('#derivationHintFormula').textContent(),/入力したら判定しよう/);assert.equal(await p.locator('#derivationHintHeading').innerText(),'途中式を使って考えよう');assert.equal((await calls(p,'judge')).length,4);assert.equal((await calls(p,'model')).length,1);
   await submit(p,'0');await waitBad(p,5);assert.equal(await p.locator('#derivationNotebook .note-row[data-model="true"]').count(),0);assert.match(await p.locator('#derivationHintFormula').textContent(),/入力したら判定しよう/);assert.equal(await p.locator('#derivationHintHeading').innerText(),'途中式を使って考えよう');
   await submit(p,'1');assert.equal((await calls(p,'judge')).at(-1).ctx.forceTarget,1);await submit(p,'2');await submit(p,'3');await p.waitForFunction(k=>JSON.parse(localStorage.getItem(k)).practice.totalCorrect===1,examKey('112101'));return 'one model; manual progress'
 }));
 await test('force target3 accepts permitted earlier stage1 without losing prior forced miss','native HTML+IDB synthetic educational stage',()=>withContext(browser,async c=>{
  const p=await setup(c,base,{member:'9999',scenario:'earlier',raw:record('112101',{clear:0,stars:0})});await practice(p);await submit(p,'9');await waitBad(p,1);await submit(p,'6');await waitBad(p,2);await submit(p,'5');await waitBad(p,3);assert.equal(await models(p).count(),0);
  await submit(p,'1');let j=(await calls(p,'judge')).at(-1).ctx;assert.equal(j.forceTarget,3);assert.equal(j.currentStage,1);assert.equal(j.stageIncorrectCount,1);
  await submit(p,'-9');await waitBad(p,4);assert.equal(await p.locator('#derivationNotebook .note-row[data-model="true"]').count(),0);assert.match(await p.locator('#derivationHintFormula').textContent(),/入力したら判定しよう/);assert.equal(await p.locator('#derivationHintHeading').innerText(),'途中式を使って考えよう');j=(await calls(p,'judge')).at(-1).ctx;assert.equal(j.forceTarget,3);assert.equal(j.reachedStage,1);assert.equal(j.currentStage,2);assert.equal(j.stageIncorrectCount,1);assert.equal((await calls(p,'model')).length,1);
  await submit(p,'4');await submit(p,'3');await p.waitForFunction(k=>JSON.parse(localStorage.getItem(k)).practice.totalCorrect===1,examKey('112101'));return j
 }));
 await test('failed target-second-miss save rolls back display and count; manual retry succeeds once','native HTML+IDB injected quota',()=>withContext(browser,async c=>{
   const p=await practiceSetup(c);await practice(p);for(let i=1;i<=1;i++){await submit(p,'9');await waitBad(p,i)}
   let b=await read(p),n=await rows(p).count();
   await p.evaluate(k=>{const original=Storage.prototype.setItem;Storage.prototype.setItem=function(key,v){if(key===k){Storage.prototype.setItem=original;throw new DOMException('fixture quota','QuotaExceededError')}return original.call(this,key,v)}},examKey('112101'));
   await submit(p,'6');await p.locator('#learningSaveFailureDialog').waitFor({state:'visible'});assert.equal(await read(p),b);assert.equal(await rows(p).count(),n);assert.equal(await models(p).count(),0);assert.equal((await calls(p,'model')).length,0);
   await p.getByRole('button',{name:'保存環境を再確認'}).click();await p.waitForFunction(()=>document.querySelector('#learningSaveFailureDialog p')?.textContent.includes('変更前の記録を確認しました'));await p.getByRole('button',{name:'閉じる',exact:true}).last().click();await judge(p);await waitBad(p,2);assert.equal(await p.locator('#derivationNotebook .note-row[data-model="true"]').count(),0);assert.match(await p.locator('#derivationHintFormula').textContent(),/入力したら判定しよう/);assert.equal(await p.locator('#derivationHintHeading').innerText(),'途中式を使って考えよう');assert.equal((await calls(p,'model')).length,1);return 'original raw protected; explicit retry one saved model'
 }));
 await test('manual intermediate resets stage counts, then correct and next problem starts clean','native HTML+IDB',()=>withContext(browser,async c=>{
   const p=await practiceSetup(c);await practice(p);
   await submit(p,'9');await waitBad(p,1);await submit(p,'1');assert.equal((await calls(p,'judge')).at(-1).ctx.currentStage,1);
   await submit(p,'9');await waitBad(p,2);let last=(await calls(p,'judge')).at(-1).ctx;assert.equal(last.reachedStage,1);assert.equal(last.stageIncorrectCount,0);assert.equal(last.materialIncorrectCount,1);assert.match(await p.locator('#derivationHintFormula').textContent(),/入力したら判定しよう/);assert.equal(await models(p).count(),0);
   await submit(p,'2');await submit(p,'3');await p.waitForFunction(k=>JSON.parse(localStorage.getItem(k)).practice.totalCorrect===1,examKey('112101'));let raw=JSON.parse(await read(p));assert.equal(raw.round.currentRound.progress.q001.latestClearNoMiss,false);assert.equal((await calls(p,'model')).length,1);assert.equal(await p.locator('#derivationHintFormula').textContent(),'');return last
 }));
 await test('retry after imperfect clear resets attempt counters and upgrades latest star only on manual clean answer','native HTML+IDB',()=>withContext(browser,async c=>{
   const p=await practiceSetup(c);await practice(p);await submit(p,'9');await waitBad(p,1);await submit(p,'3');await p.waitForFunction(k=>JSON.parse(localStorage.getItem(k)).practice.totalCorrect===1,examKey('112101'));await back(p);await p.waitForFunction(()=>document.querySelector('#stage').dataset.view==='selection');await p.locator('#selectionGrid button').first().click();await p.locator('#judgeDerivationButton').filter({hasText:'再挑戦'}).click();await p.waitForFunction(()=>document.querySelector('#judgeDerivationButton').textContent==='判定');assert.equal(await models(p).count(),0);await submit(p,'3');await p.waitForFunction(k=>JSON.parse(localStorage.getItem(k)).practice.totalCorrect===2,examKey('112101'));let last=(await calls(p,'judge')).at(-1).ctx;assert.equal(last.materialIncorrectCount,0);assert.equal(last.stageIncorrectCount,0);assert.equal(last.forceTarget,null);let r=JSON.parse(await read(p));assert.equal(r.round.currentRound.progress.q001.latestClearNoMiss,true);assert.equal(r.round.currentRound.progress.q001.hasFirstAttemptMistake,true);return last
 }));
 await test('learning hints shown; drill stage suppresses normal hint','native synthetic stage metadata',()=>withContext(browser,async c=>{
   const p=await practiceSetup(c,'112101',3);await practice(p);assert.doesNotMatch(await p.locator('#derivationHintBody').innerText(),/fixture normal hint/);assert.ok((await calls(p,'normalHint')).length>0);return 'stage3 drill: adapter controls hint'
 }));
 await test('exercise keypad A/B, physical digit, fraction cursor, clear and no automatic judge','native keyboard+touch UI',()=>withContext(browser,async c=>{
   const p=await practiceSetup(c);await practice(p);let n=(await calls(p,'judge')).length;
   await p.locator('[data-pad-switch="B"]').click();assert.equal(await p.locator('#keypadBPage').isVisible(),true);await p.locator('[data-pad-switch="A"]').click();assert.equal(await p.locator('#keypadAPage').isVisible(),true);
   await p.locator('#answerEditor').focus();await p.keyboard.press('1');await p.locator('[data-math-key="frac"]').click();await p.keyboard.press('2');await p.keyboard.press('ArrowRight');await p.keyboard.press('3');assert.equal((await calls(p,'judge')).length,n);
   let input=await p.locator('#answerEditor').innerHTML();assert.match(input,/frac/i);await judge(p);let last=(await calls(p,'judge')).at(-1);assert.match(last.ctx.input,/\//);return last.ctx.input
 }));
 await test('practice range pending has explicit message, no raw/history change; initial final stage propagated','native synthetic final-stage fixture',()=>withContext(browser,async c=>{
  const p=await setup(c,base,{member:'9999',scenario:'final',raw:record('112101',{clear:0,stars:0})});await practice(p);let b=await read(p);await submit(p,'7');assert.match(await p.locator('#derivationHintBody').innerText(),/もう少し小さい数で計算しよう/);assert.match((await displays(p)).input,/7/);assert.equal(await rows(p).count(),0);assert.equal(await read(p),b);assert.equal((await calls(p,'judge')).at(-1).ctx.currentStage,'final');await submit(p,'3');await p.waitForFunction(k=>JSON.parse(localStorage.getItem(k)).practice.totalCorrect===1,examKey('112101'));return 'range pending final stage'
 }));
 await test('practice stale epoch prevents manual judgment and preserves new raw','native HTML+IDB stale same-tab writer',()=>withContext(browser,async c=>{
  const p=await practiceSetup(c);await practice(p);await typeAnswer(p,'9');let before=(await calls(p,'judge')).length,b=JSON.parse(await read(p));b.practice.resetEpoch='eeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee';let raw=JSON.stringify(b);await p.evaluate(({k,raw})=>localStorage.setItem(k,raw),{k:examKey('112101'),raw});let input=(await displays(p)).input;await p.keyboard.press('6');await p.locator('[data-math-key="5"]').first().dispatchEvent('click');assert.equal((await displays(p)).input,input);await p.locator('#judgeDerivationButton').dispatchEvent('click');await p.locator('#learningSaveFailureDialog').waitFor({state:'visible'});assert.equal(await read(p),raw);assert.equal((await calls(p,'judge')).length,before);assert.equal(await models(p).count(),0);return 'no stale judgment'
 }));
 await test('practice second cooperating tab blocks old attempt without mutating records','native HTML+BC+IDB',()=>withContext(browser,async c=>{
  const p=await practiceSetup(c);await practice(p);let raw=await read(p),n=(await calls(p,'judge')).length;await typeAnswer(p,'9');
  const peer=await c.newPage();await peer.goto(base+'/fx/fast/blank.html');await peer.addScriptTag({url:base+'/fx/fast/mathlab_storage_gate.js'});let r=await peer.evaluate(async()=>{window.peerGate=MathLabStorageGate.create();return peerGate.ready()});assert.equal(r.ok,false);let input=(await displays(p)).input;await p.keyboard.press('6');await p.locator('[data-math-key="5"]').first().dispatchEvent('click');assert.equal((await displays(p)).input,input);await p.locator('#judgeDerivationButton').dispatchEvent('click');await p.locator('#learningSaveFailureDialog').waitFor({state:'visible'});assert.equal(await read(p),raw);assert.equal((await calls(p,'judge')).length,n);return r.code
 }));
 await test('exam pending/ignored/empty preserve row, format/math consume LP; no forced calls or model','native HTML Worker controlled monotonic clock',()=>withContext(browser,async c=>{
   const p=await setup(c,base,{controlled:true});await active(p);let b=await read(p);let n=(await calls(p,'judge')).length;await judge(p);assert.equal((await calls(p,'judge')).length,n);
   await setOffset(p,5000);await submit(p,'3');let d=await displays(p);expectPoint(d,5,3);assert.ok(Number(d.row)<16);assert.match(d.input,/3/);assert.equal(await rows(p).count(),0);
   await submit(p,'8');expectPoint(await displays(p),5,3);assert.equal(await rows(p).count(),0);await submit(p,'7');expectPoint(await displays(p),5,3);assert.match(await p.locator('#derivationHintBody').innerText(),/もう少し小さい数で計算しよう/);assert.equal(await rows(p).count(),0);
   await submit(p,'01');expectPoint(await displays(p),4,3);await submit(p,'-9');expectPoint(await displays(p),3,3);assert.equal(await models(p).count(),0);assert.equal((await calls(p,'force')).length,0);assert.equal((await calls(p,'model')).length,0);
   await submit(p,'1');assert.ok(Number((await displays(p)).row)>19);await submit(p,'2');await submit(p,'3');await p.waitForFunction(()=>document.querySelector('#practiceScreen .question-label').textContent.includes('第 2 問'));assert.ok(Number((await displays(p)).row)>19);assert.equal(await read(p),b);const ids=await calls(p,'identity');assert.ok(ids.length>=10);assert.ok(ids.every(x=>x.ctx.mode==='exam'&&x.ctx.phase==='early'));return ids.length
 }));
 for(const id of ['112101','112102','112103','112104','112201','112202','112203','112204'])await test('identity and judge contexts by actual exam phase '+id,'native UI+Worker synthetic metadata',()=>withContext(browser,async c=>{
  const phases=id==='112202'?['early','middle','late']:['early','late'];let observed=[];
  for(const phase of phases){
    const p=await setup(c,base,{id,member:'9999',raw:record(id,{clear:0,stars:0,notice:Object.fromEntries(phases.filter(x=>x!=='early').map(x=>[x,true]))})});
    await active(p,{teacherPhase:phase});await typeAnswer(p,'9');await judge(p);let j=(await calls(p,'judge')).at(-1);assert.equal(j.ctx.mode,'exam');assert.equal(j.ctx.phase,phase);assert.equal(j.ctx.roundNumber,null);let identities=await calls(p,'identity');assert.ok(identities.length>0);assert.ok(identities.every(x=>x.ctx.mode==='exam'&&x.ctx.phase===phase));assert.equal((await calls(p,'force')).length,0);observed.push({phase,identities:identities.length});await p.close()
  }
  return observed
 }));
 await test('exam TP timeout retains input and no model; old epoch external write prevents judgment','native HTML Worker + IDB controlled clock',()=>withContext(browser,async c=>{
   const p=await setup(c,base,{controlled:true});await active(p);await typeAnswer(p,'9');await setOffset(p,20001);await p.waitForFunction(()=>document.querySelector('#examTP').getAttribute('aria-label')==='TP 残り2');assert.match((await displays(p)).input,/9/);
   let b=JSON.parse(await read(p));b.exam.resetEpoch='ffffffffffffffffffffffffffffffff';let raw=JSON.stringify(b),peer=await c.newPage();await peer.goto(base+'/fx/fast/blank.html');await peer.evaluate(({k,raw})=>localStorage.setItem(k,raw),{k:examKey('112101'),raw});await p.locator('#learningSaveFailureDialog').waitFor({state:'visible'});assert.equal(await read(p),raw);assert.equal((await calls(p,'model')).length,0);return 'latest raw preserved'
 }));
 }catch(e){report.fatal=e.stack||String(e);console.error('FATAL',report.fatal)}
 finally{if(browser)await browser.close().catch(()=>{});if(server.listening)await new Promise(r=>server.close(r));report.passed=report.cases.filter(x=>x.pass).length;report.total=report.cases.length;if(output){fs.mkdirSync(path.dirname(path.resolve(output)),{recursive:true});fs.writeFileSync(output,JSON.stringify(report,null,2)+'\n')}console.log(JSON.stringify({browser:report.browser,passed:report.passed,total:report.total,fatal:report.fatal},null,2));if(report.fatal||report.passed!==report.total)process.exitCode=1}
})();
