import {chromium,webkit} from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
const base=(process.env.BASE_URL||'http://127.0.0.1:4173').replace(/\/$/,'');
const out=process.env.MATHLAB_ARTIFACT_DIR||'artifacts/mathjax-repeat';
const engine=process.env.MATHLAB_ENGINE||'chromium',tablet=process.env.MATHLAB_DEVICE==='tablet';
const device=tablet?'tablet':'desktop',count=Number(process.env.MATHLAB_REPEAT_COUNT||5);
assert.ok(['chromium','webkit'].includes(engine));assert.ok(Number.isInteger(count)&&count>=5&&count<=10);
fs.mkdirSync(out,{recursive:true});
const browser=await (engine==='webkit'?webkit:chromium).launch({headless:true,...(engine==='chromium'&&process.env.CHROMIUM_EXECUTABLE?{executablePath:process.env.CHROMIUM_EXECUTABLE,args:['--no-sandbox']}: {})});
const results=[],id='112102',hashes=new Set();
// Read-only probe at the exact same injection point as keyboard-focus-regression.
// It neither overrides MathJax nor waits for startup before the original actions.
const bridge=`
window.__keyRegression=()=>({input:getMaterialAnswerText(),path:mathInputState.path.slice(),side:mathInputState.activeSide,exam:examIsActive(),entry:document.getElementById('practiceScreen').dataset.examEntry,active:document.activeElement?.id,locked:materialQuestionLocked});
(()=>{
 const observations=[],seenPromises=new WeakSet();let last='',startupPromiseState='not-observed';
 const describe=()=>{
  const mj=window.MathJax,ed=document.getElementById('answerEditor'),screen=document.getElementById('practiceScreen');
  const rect=el=>{const r=el.getBoundingClientRect(),s=getComputedStyle(el);return {width:r.width,height:r.height,x:r.x,y:r.y,visibility:s.visibility,display:s.display,opacity:s.opacity};};
  const containers=ed?[...ed.querySelectorAll('mjx-container')].map(el=>({...rect(el),jax:el.getAttribute('jax'),text:el.textContent?.slice(0,250),merrors:[...el.querySelectorAll('mjx-merror,[data-mml-node="merror"]')].map(n=>({text:n.textContent?.slice(0,500),title:n.getAttribute('title'),...rect(n)}))})):[]; 
  const texErrors=[...document.querySelectorAll('mjx-merror,[data-mml-node="merror"]')].map(n=>({text:n.textContent?.slice(0,500),title:n.getAttribute('title'),inEditor:!!ed?.contains(n),...rect(n)})).slice(0,20);
  return {time:performance.now(),state:window.__keyRegression(),readyState:document.readyState,
   mathjax:{present:!!mj,version:mj?.version??null,typesetPromise:typeof mj?.typesetPromise,typesetClear:typeof mj?.typesetClear,startupDocument:!!mj?.startup?.document,startupPromise:!!mj?.startup?.promise,startupPromiseState},
   editor:ed?{...rect(ed),text:ed.textContent?.slice(0,500),html:ed.innerHTML.slice(0,1200),containerCount:containers.length,containers}:null,
   texErrors,screen:screen?{mode:screen.dataset.mode,view:document.getElementById('stage')?.dataset.view}:null,
   timers:{overall:document.getElementById('examElapsedDisplay')?.textContent,row:document.getElementById('rowTimerDisplay')?.textContent,lp:document.getElementById('examLP')?.getAttribute('aria-label'),tp:document.getElementById('examTP')?.getAttribute('aria-label')},
   runtime:{active:examRuntime.active,finished:examRuntime.finished,index:examRuntime.index,correctCount:examRuntime.correctCount,incorrectCount:examRuntime.incorrectCount,rowTimeoutCount:examRuntime.rowTimeoutCount,deadline:examRuntime.deadline,rowDeadline:examRuntime.rowDeadline},
   result:document.getElementById('examResultDialog')?.textContent?.slice(0,800)||null};
 };
 function sample(){
  const promise=window.MathJax?.startup?.promise;if(promise&&typeof promise.then==='function'&&!seenPromises.has(promise)){seenPromises.add(promise);startupPromiseState='pending';promise.then(()=>startupPromiseState='resolved',()=>startupPromiseState='rejected');}
  const current=describe(),signature=JSON.stringify([current.mathjax,current.editor,current.texErrors,current.state,current.screen,current.runtime.active,current.runtime.finished,current.runtime.rowTimeoutCount,current.result]);
  if(signature!==last){last=signature;if(observations.length<400)observations.push(current);}
 }
 setInterval(sample,250);sample();
 window.__mathjaxRepeatSnapshot=()=>describe();
 window.__mathjaxRepeatTrace=()=>({observations,resourceTiming:performance.getEntriesByType('resource').filter(r=>/mathjax|jsdelivr|cdn|fonts/i.test(r.name)).map(r=>({name:r.name,startTime:r.startTime,duration:r.duration,fetchStart:r.fetchStart,responseStart:r.responseStart,responseEnd:r.responseEnd,transferSize:r.transferSize,encodedBodySize:r.encodedBodySize,initiatorType:r.initiatorType})),navigation:performance.getEntriesByType('navigation').map(n=>({name:n.name,domContentLoadedEventEnd:n.domContentLoadedEventEnd,loadEventEnd:n.loadEventEnd,responseEnd:n.responseEnd})),final:describe()});
})();
`;
const normalize=s=>s.replace(/×/g,'*');
for(let trial=1;trial<=count;trial++){
 const context=await browser.newContext({viewport:tablet?{width:960,height:640}:{width:1200,height:800},hasTouch:tablet,isMobile:tablet});
 const p=await context.newPage();p.setDefaultTimeout(60000);
 const start=Date.now(),errors=[],consoleLog=[],checks=[],network=[],traces=[],requests=new Map();
 let phase='initial',err=null,diag=null,traceFailure=null;
 p.on('pageerror',e=>errors.push({phase,atMs:Date.now()-start,error:String(e.stack||e)}));
 p.on('console',m=>{if(['warning','error'].includes(m.type())||/mathjax|macro parameter/i.test(m.text()))consoleLog.push({phase,atMs:Date.now()-start,type:m.type(),text:m.text(),location:m.location()});});
 const interesting=r=>/mathjax|jsdelivr|cdn|fonts/i.test(r.url())||!r.url().startsWith(base+'/');
 p.on('request',r=>{if(interesting(r)){const row={phase,atMs:Date.now()-start,url:r.url(),type:r.resourceType()};requests.set(r,row);network.push(row);}});
 p.on('response',r=>{const row=requests.get(r.request());if(row){row.status=r.status();row.responseAtMs=Date.now()-start;}});
 p.on('requestfinished',r=>{const row=requests.get(r);if(row){row.finishedAtMs=Date.now()-start;row.timing=r.timing();}});
 p.on('requestfailed',r=>{const row=requests.get(r);if(row){row.failedAtMs=Date.now()-start;row.failure=r.failure();}});
 const tap=async l=>tablet?l.tap():l.click(),snapshot=()=>p.evaluate(()=>window.__keyRegression());
 const mark=async label=>{const state=await snapshot();checks.push({label,phase,atMs:Date.now()-start,...state,diagnostics:await p.evaluate(()=>window.__mathjaxRepeatSnapshot())});return state;};
 const center=async()=>{
  const editor=p.locator('#answerEditor');
  // Same unrelaxed original 60000ms visible check; do not substitute a raw DOM click.
  await editor.locator('mjx-container').waitFor({state:'visible'});
  await tap(editor.locator('mjx-container').first());
 };
 const trace=()=>p.evaluate(()=>window.__mathjaxRepeatTrace?.()??null);
 try{
  await context.addInitScript(()=>localStorage.setItem('mathlab_number','9999'));
  await p.route('**/mathlab/mathlab.html?*',async route=>{
   const response=await route.fetch(),src=await response.text(),marker='})().catch(error=>{',i=src.lastIndexOf(marker);
   assert.ok(i>0&&src.indexOf(marker)===i);hashes.add(crypto.createHash('sha256').update(src).digest('hex'));
   await route.fulfill({response,body:src.slice(0,i)+bridge+src.slice(i)});
  });
  phase='practice-navigation';await p.goto(base+'/mathlab/mathlab.html?material='+id,{waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>window.__keyRegression);assert.equal(await p.evaluate(()=>window.MathLabMaterial.materialId),id);
  await tap(p.locator('[data-menu="問題演習"]'));await tap(p.locator('#selectionGrid [data-index="0"]'));
  phase='practice-empty-mathjax';await center();assert.equal((await mark('practice clicked MathJax')).active,'answerEditor');
  phase='practice-input';for(const k of ['1','2','+','3']){await p.keyboard.press(k);assert.equal((await mark('practice key '+k)).active,'answerEditor');}
  assert.equal(normalize((await snapshot()).input),'12+3');await p.keyboard.press('a');assert.equal(normalize((await snapshot()).input),'12+3');
  phase='practice-reclick';await center();assert.equal((await mark('practice re-click nonempty')).active,'answerEditor');
  await p.keyboard.press('ArrowLeft');await p.keyboard.press('Backspace');assert.equal((await snapshot()).input,'123');
  await tap(p.locator('#backControlButton'));assert.equal((await snapshot()).input,'');
  await tap(p.locator('[data-math-key="4"]'));await p.keyboard.press('5');assert.equal((await mark('keypad then keyboard')).input,'45');
  traces.push({phase:'practice-before-reload',trace:await trace()});
  phase='exam-reload';await p.reload({waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.__keyRegression);
  phase='exam-entry';await tap(p.locator('[data-menu="検定に挑戦"]'));
  const box=await p.locator('#answerEditor').boundingBox();assert.ok(box);
  const x=box.x+box.width/2,y=box.y+box.height/2;
  if(tablet)await p.touchscreen.tap(x,y);else await p.mouse.click(x,y);
  await p.keyboard.press('1');const entry=await mark('exam entry input blocked');assert.equal(entry.entry,'true');assert.equal(entry.exam,false);assert.equal(entry.input,'');
  phase='exam-start';await p.keyboard.press('Enter');await p.waitForFunction(()=>window.__keyRegression().exam);
  // Read a snapshot before waiting, to distinguish timer startup from display readiness.
  await mark('exam started before visible wait');
  phase='exam-empty-mathjax';await center();assert.equal((await mark('exam clicked MathJax')).active,'answerEditor');
  phase='exam-input';for(const k of ['1','2','+','3'])await p.keyboard.press(k);
  assert.equal(normalize((await mark('exam multi-key')).input),'12+3');assert.deepEqual(errors,[]);
 }catch(e){err=String(e.stack||e);}
 try{diag=await p.evaluate(()=>window.__mathjaxRepeatSnapshot?.()??null);traces.push({phase:'final',trace:await trace()});}catch(e){traceFailure=String(e);}
 // The original PASS/FAIL means only the original invariant checks passed.
 // Visible TeX errors and hidden containers are separately retained so they cannot be mistaken for a rendering pass.
 const finalEditorErrors=diag?.texErrors?.filter(e=>e.inEditor&&e.width>0&&e.height>0&&e.visibility!=='hidden')??[];
 const everEditorErrors=traces.flatMap(t=>(t.trace?.observations??[]).flatMap(o=>o.texErrors.filter(e=>e.inEditor)));
 const row={trial,id,engine,device,status:err?'FAIL':'PASS',error:err,failedPhase:err?phase:null,elapsedMs:Date.now()-start,pageErrors:errors,consoleLog,checks,network,traces,diag,traceFailure,visibleEditorTexErrors:finalEditorErrors,observedEditorTexErrorCount:everEditorErrors.length};
 results.push(row);console.log('TRIAL',trial,row.status,phase,err??'', 'texErrors',everEditorErrors.length);
 await p.screenshot({path:path.join(out,'trial-'+trial+'-'+row.status+'.png'),fullPage:true}).catch(()=>{});
 fs.writeFileSync(path.join(out,'mathjax-repeat-results.json'),JSON.stringify({engine,device,requestedTrials:count,sourceSHA256:[...hashes],completedTrials:results.length,pass:results.filter(r=>r.status==='PASS').length,fail:results.filter(r=>r.status==='FAIL').length,renderErrorTrials:results.filter(r=>r.observedEditorTexErrorCount>0||r.visibleEditorTexErrors.length>0).length,results},null,2));
 await context.close();
}
await browser.close();
if(results.some(r=>r.status!=='PASS'||r.visibleEditorTexErrors.length>0))process.exitCode=1;
