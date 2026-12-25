import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
let server=null,base=process.env.MATHLAB_BASE_URL||process.env.BASE_URL;
if(!base){
 server=http.createServer((req,res)=>{const p=path.resolve(root,'.'+decodeURIComponent(new URL(req.url,'http://localhost').pathname));if(!p.startsWith(root+path.sep)||!fs.existsSync(p)||!fs.statSync(p).isFile()){res.writeHead(404).end();return;}const ext=path.extname(p);res.setHeader('Content-Type',({'.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.png':'image/png','.css':'text/css; charset=utf-8'})[ext]||'application/octet-stream');fs.createReadStream(p).pipe(res);});
 await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));base='http://127.0.0.1:'+server.address().port;
}
const art=process.env.MATHLAB_ARTIFACT_DIR||null;
if(art)fs.mkdirSync(art,{recursive:true});
const browser=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_EXECUTABLE?{executablePath:process.env.CHROMIUM_EXECUTABLE}:{})});
// Test-only observation of the actual async-IIFE state; no state mutations.
const observationHook = `
window.__v533InputKey=key=>handleMathInputKey(key);
window.__v533Observe=()=>({
 input:getMaterialAnswerText(),path:[...mathInputState.path],notes:JSON.stringify(derivationNotebookEntries),
 history:JSON.stringify(answerHistory),stage:reachedStage,errors:materialIncorrectCount,stageErrors:stageIncorrectCount,
 force:forceTarget,data:localStorage.getItem(MATERIAL_DATA_KEY),
 controls:['judgeDerivationButton','stepControlButton','backControlButton'].map(id=>document.getElementById(id).outerHTML),
 exam:{index:examRuntime.index,incorrect:examRuntime.incorrectCount,accepted:JSON.parse(JSON.stringify(acceptedStageSteps)),
 history:JSON.parse(JSON.stringify(answerHistory)),notebook:derivationNotebookEntries.length,force:forceTarget,reached:reachedStage,
 count:examRuntime.correctCount,heading:document.getElementById('derivationHintHeading').textContent,records:JSON.parse(JSON.stringify(examRuntime.answers))}
});
`;
async function observeRoute(route){
 const response=await route.fetch();
 const html=await response.text(),marker='})().catch(error=>{';
 if(html.split(marker).length!==2)throw Error('Unique observation hook marker missing');
 await route.fulfill({response,body:html.replace(marker,observationHook+'\n'+marker)});
}

const key='mathlab_test_112101',results=[];
const pause=ms=>new Promise(r=>setTimeout(r,ms));
async function eventually(fn,label){for(let attempt=0;attempt<100;attempt++){if(await fn())return;await pause(40);}throw Error('timeout: '+label);}
async function read(page){return await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key)}
async function text(page,id){return await page.locator(id).textContent();}
async function same(page,id,expected){await eventually(async()=>String(await text(page,id)).includes(expected),id+' '+expected);}
async function clickMenu(page,name){await page.locator('[data-menu="'+name+'"]').click()}
async function openPage(viewport={width:1024,height:768},initial=null,materialId='112101'){
 const context=await browser.newContext({viewport});const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(e.message));
 try{
 // Local-only deterministic smoke; remote MathJax/font rendering is not covered.
 await page.route(/^https?:\/\//,route=>route.request().url().startsWith(base+'/')?route.continue():route.abort());
 await page.route('**/mathlab/mathlab.html?*',observeRoute);
 await page.addInitScript(({key,initial})=>{localStorage.setItem('mathlab_number','9999');localStorage.setItem('mathlab_nickname','MathLAB MASTER');if(initial)localStorage.setItem(key,JSON.stringify(initial));let r=1234567;Math.random=()=>{r=(Math.imul(r,1664525)+1013904223)>>>0;return r/4294967296};},{key,initial});
 await page.goto(base+'/mathlab/mathlab.html?material='+materialId,{waitUntil:'domcontentloaded'});
 await eventually(async()=>page.evaluate(id=>window.MathLabMaterial?.materialId===id&&document.getElementById('stage').style.visibility==='visible'&&!document.getElementById('stage').inert,materialId),'material ready '+materialId);
 await page.evaluate(()=>{const a=window.MathLabMaterial,old=a.generateExam;window.__examCalls=[];window.__examMode='normal';a.generateExam=function(args){window.__examCalls.push(JSON.parse(JSON.stringify(args)));if(window.__examMode==='throw')throw Error('injected shortage');const g=old.call(this,args);if(window.__examMode==='duplicate'){g.questionOrder[1]=g.questionOrder[0];}window.__generatedExam=g;return g;}});
 return {context,page,errors};
 }catch(error){await context.close();throw error;}
}
async function examEntry(page){await clickMenu(page,'検定に挑戦');await same(page,'#judgeDerivationButton','開始');}
async function startExam(page){await examEntry(page);await page.locator('#judgeDerivationButton').click();await same(page,'#practiceScreen .question-label','第 1 問');assert.equal(await page.locator('#examLP').getAttribute('aria-label'),'LP 残り5');assert.equal(await page.locator('#examTP').getAttribute('aria-label'),'TP 残り2');}
async function typeAnswer(page,value){await page.locator('#answerEditor').click();for(const ch of String(value))await page.keyboard.press(ch);}
async function currentAnswer(page,i){return await page.evaluate(i=>{const x=window.__generatedExam;return x.questions[x.questionOrder[i]].answer;},i);}
async function examResult(page,type,expectedCount=1){await page.locator('#examResultDialog').waitFor();const data=await read(page);assert.equal(data.exam.history.result,type);assert.equal(data.exam.summary.examCount,expectedCount);assert.equal(data.exam.history.questionIdentities.length,10);assert.equal(new Set(data.exam.history.questionIdentities).size,10);const ids=await page.evaluate(()=>window.__generatedExam.questionOrder.map(id=>window.MathLabMaterial.getQuestionIdentity(window.__generatedExam.questions[id])));assert.deepEqual(data.exam.history.questionIdentities,ids);return data;}
async function run(name,fn,viewport,materialId='112101'){let opened=null;try{opened=await openPage(viewport,null,materialId);await fn(opened.page);assert.deepEqual(opened.errors,[]);results.push({name,pass:true});console.log('PASS',name);}
 catch(e){console.error('FAIL',name,e.stack);results.push({name,pass:false,error:String(e),pageErrors:opened?.errors||[]});if(art&&opened)await opened.page.screenshot({path:path.join(art,name.replace(/\W/g,'_')+'.png')}).catch(()=>{});}
 finally{if(opened)await opened.context.close()}}
try{
 for(const materialId of ['112101','112102','112103','112201','112202','112203'])await run('exit_unit_'+materialId,async p=>{assert.equal(await p.locator('#exitRoom').getAttribute('href'),'index.html?unit='+materialId.slice(0,3));await p.locator('#exitRoom').click();await p.waitForURL('**/mathlab/index.html?unit='+materialId.slice(0,3));},undefined,materialId);
 await run('retry_returns_to_entry_then_starts',async p=>{await p.clock.install();await startExam(p);await p.clock.fastForward(301000);const ended=await examResult(p,'timeUp');const calls=await p.evaluate(()=>window.__examCalls.length);await p.getByRole('button',{name:'再挑戦する',exact:true}).click();await same(p,'#judgeDerivationButton','開始');assert.equal(await p.evaluate(()=>window.__examCalls.length),calls);assert.equal(await p.locator('#examElapsedDisplay').textContent(),'5:00');assert.equal(await p.locator('#rowTimerDisplay').textContent(),'30.0');assert.deepEqual(await read(p),ended);await p.locator('#judgeDerivationButton').click();await same(p,'#practiceScreen .question-label','第 1 問');assert.equal(await p.evaluate(()=>window.__examCalls.length),calls+1);});
 await run('clear10_unique_history_review',async p=>{
  await startExam(p);
  for(let i=0;i<10;i++){await same(p,'#practiceScreen .question-label','第 '+(i+1)+' 問');await typeAnswer(p,await currentAnswer(p,i));await p.locator('#judgeDerivationButton').click();}
  const d=await examResult(p,'clear');assert.equal(d.exam.history.questions.length,10);assert.equal(d.exam.summary.clearCount,1);assert.equal(d.exam.summary.noMistakeClearCount,1);
  await p.getByRole('button',{name:'結果を見る',exact:true}).click();await same(p,'#practiceScreen .question-label','第 1 問');
  const prev=p.locator('#judgeDerivationButton'),next=p.locator('#stepControlButton');
  assert(await prev.isDisabled());assert.equal(await prev.getAttribute('aria-disabled'),'true');assert(await next.isEnabled());
  await next.click();await same(p,'#practiceScreen .question-label','第 2 問');assert(await prev.isEnabled());assert.equal(await prev.getAttribute('aria-disabled'),'false');
  await prev.click();await same(p,'#practiceScreen .question-label','第 1 問');assert(await prev.isDisabled());
  for(let index=2;index<=10;index++){await next.click();await same(p,'#practiceScreen .question-label','第 '+index+' 問');}
  assert(await next.isDisabled());assert.equal(await next.getAttribute('aria-disabled'),'true');assert(await prev.isEnabled());
  await p.keyboard.press('ArrowLeft');await same(p,'#practiceScreen .question-label','第 9 問');assert(await next.isEnabled());assert.equal(await next.getAttribute('aria-disabled'),'false');
  await p.keyboard.press('ArrowRight');await same(p,'#practiceScreen .question-label','第 10 問');assert(await next.isDisabled());
  await p.locator('#backControlButton').click();await p.locator('#examResultDialog').waitFor();assert.deepEqual((await read(p)).exam,d.exam);
 });
 await run('LP_five_wrong_ends_no_skipped_ids',async p=>{
  await startExam(p);
  await p.locator('#judgeDerivationButton').click();assert.equal(await p.locator('#examLP').getAttribute('aria-label'),'LP 残り5');
  const wrong=await currentAnswer(p,0)===99?98:99;await typeAnswer(p,wrong);
  for(let count=1;count<=5;count++){await p.locator('#judgeDerivationButton').click();assert.equal(await p.locator('#examLP').getAttribute('aria-label'),'LP 残り'+(5-count));}
  const d=await examResult(p,'mistakeLimit');assert.equal(d.exam.history.questions.length,1);assert.equal(d.exam.history.incorrectCount,5);
 });
 await run('TP_two_row_timeouts',async p=>{
  await p.clock.install();await startExam(p);await p.clock.fastForward(31_000);assert.equal(await p.locator('#examTP').getAttribute('aria-label'),'TP 残り1');await p.clock.fastForward(31_000);assert.equal(await p.locator('#examTP').getAttribute('aria-label'),'TP 残り0');const d=await examResult(p,'rowTimeoutLimit');assert.equal(d.exam.history.rowTimeoutCount,2);assert.equal(d.exam.history.questions.length,1);
 });
 await run('overall_five_minute_deadline',async p=>{
  await p.clock.install();await startExam(p);await p.clock.fastForward(301_000);const d=await examResult(p,'timeUp');assert.equal(d.exam.summary.timeUpCount,1);assert.equal(d.exam.history.questions.length,1);
 });
 await run('abort_preserves_last_date_count_ids',async p=>{
  // Seed a valid prior saved record via an actual completed exam, not a mocked generator.
  await p.clock.install();await startExam(p);await p.clock.fastForward(301000);const before=await examResult(p,'timeUp');
  await p.getByRole('button',{name:'終了する',exact:true}).click();await startExam(p);await p.clock.fastForward(1500);await p.locator('#backControlButton').click();await p.locator('#examAbortDialog').waitFor();await p.getByRole('button',{name:'中断する',exact:true}).click();
  const after=await read(p);assert.equal(after.exam.summary.examCount,before.exam.summary.examCount);assert.equal(after.exam.lastUpdated,before.exam.lastUpdated);assert.deepEqual(after.exam.history,before.exam.history);assert.equal(after.exam.summary.currentConsecutiveCorrectCount,0);
  await clickMenu(p,'学習記録');await same(p,'#recordAttempts','1回');await p.locator('#recordLatestResult').click();await same(p,'#practiceScreen .question-label','第 1 問');await p.locator('#backControlButton').click();await same(p,'#recordAttempts','1回');
 });
 await run('generation_fault_and_manual_retry',async p=>{
  const before=await read(p);await examEntry(p);
  for(const mode of ['throw','duplicate']){await p.evaluate(m=>window.__examMode=m,mode);await p.locator('#judgeDerivationButton').click();await p.locator('#generationFailureDialog').waitFor();assert.deepEqual(await read(p),before);await same(p,'#judgeDerivationButton','開始');await p.getByRole('button',{name:'閉じる',exact:true}).last().click();}
  await p.evaluate(()=>window.__examMode='normal');await p.locator('#judgeDerivationButton').click();await same(p,'#practiceScreen .question-label','第 1 問');await p.clock.install();await p.clock.fastForward(301000);const ended=await examResult(p,'timeUp');
  await p.evaluate(()=>window.__examMode='throw');const callsBefore=await p.evaluate(()=>window.__examCalls.length);await p.getByRole('button',{name:'再挑戦する',exact:true}).click();await same(p,'#judgeDerivationButton','開始');assert.equal(await p.evaluate(()=>window.__examCalls.length),callsBefore);assert.equal(await p.locator('#examElapsedDisplay').textContent(),'5:00');assert.equal(await p.locator('#rowTimerDisplay').textContent(),'30.0');assert.deepEqual(await read(p),ended);await p.locator('#judgeDerivationButton').click();await p.locator('#generationFailureDialog').waitFor();assert.deepEqual(await read(p),ended);await same(p,'#judgeDerivationButton','開始');
 });
 await run('stage1_completion_date_stage2_and_reload',async p=>{
  const data=await read(p);const r=data.round.currentRound;
  r.questionOrder.slice(0,99).forEach(id=>{r.progress[id]={isCleared:true,hasFirstAttemptMistake:false,latestClearNoMiss:true};data.practice.problems['1:'+id]={status:'noMissClear'};});
  r.noMissClearCount=99;r.clearCount=0;
  await p.evaluate(({key,data})=>localStorage.setItem(key,JSON.stringify(data)),{key,data});
  await clickMenu(p,'問題演習');await p.locator('#selectionGrid .selection-item').nth(99).click();await typeAnswer(p,r.questions[r.questionOrder[99]].answer);await p.locator('#judgeDerivationButton').click();
  const finished=await read(p);assert.equal(finished.round.currentRound.noMissClearCount,100);assert(finished.round.roundRecords.find(x=>x.roundNumber===1)?.completedAt);
  await p.locator('#backControlButton').click();await p.locator('#selectionNext').click();await p.locator('#stageAdvanceDialog').waitFor();await p.locator('#stageAdvanceDialog button').click();
  await eventually(async()=> (await read(p)).round.currentRound.roundNumber===2,'round2 persisted');
  const second=await read(p);assert.equal(second.round.roundRecords[0].completedAt,finished.round.roundRecords[0].completedAt);
  await p.locator('#selectionBack').click();await clickMenu(p,'学習記録');assert(!((await text(p,'.record-round-item-date')).includes('—')));await p.reload();await eventually(async()=>p.evaluate(()=>document.getElementById('stage').style.visibility==='visible'),'reload');const reload=await read(p);assert.equal(reload.round.currentRound.roundNumber,2);assert.equal(reload.round.roundRecords[0].completedAt,second.round.roundRecords[0].completedAt);
 });
 await run('legacy_history_persisted_and_passed',async p=>{
  const d=await read(p),r=d.round.currentRound;d.exam.history={result:'clear',examDate:'2026/1/2',questions:[{question:r.questions[r.questionOrder[0]],answers:[]}]};d.exam.summary.examCount=1;d.exam.lastUpdated='2026-01-02T00:00:00.000Z';
  await p.evaluate(({key,d})=>localStorage.setItem(key,JSON.stringify(d)),{key,d});
  await startExam(p);const calls=await p.evaluate(()=>window.__examCalls);assert.deepEqual(calls[0].previousExam,d.exam.history);assert(!Object.hasOwn(calls[0],'previousQuestionIds'));assert.deepEqual((await read(p)).exam,d.exam);
 });
 for(const materialId of ['112101','112102','112103','112201','112202','112203'])await run('exam_entry_start_'+materialId,async p=>{
  await examEntry(p);assert.equal(await p.locator('#stepControlButton').textContent(),'直近');assert.equal(await p.locator('#examElapsedDisplay').textContent(),'5:00');
  if(art)await p.screenshot({path:path.join(art,'exam-entry-'+materialId+'.png')});
  await p.locator('#judgeDerivationButton').click();await same(p,'#practiceScreen .question-label','第 1 問');assert.equal(await p.locator('#examLP').getAttribute('aria-label'),'LP 残り5');assert.equal(await p.locator('#examTP').getAttribute('aria-label'),'TP 残り2');
  const generated=await p.evaluate(()=>{const g=window.__generatedExam,a=window.MathLabMaterial;return {count:g.questionOrder.length,ids:g.questionOrder,keys:g.questionOrder.map(id=>a.getQuestionIdentity(g.questions[id])),expectedLabel:a.getQuestionLabel(g.questions[g.questionOrder[0]]),calls:window.__examCalls.length}});
  assert.equal(generated.count,10);assert.equal(new Set(generated.ids).size,10);assert.equal(new Set(generated.keys).size,10);assert(generated.keys.every(x=>typeof x==='string'&&x.length));assert.equal(generated.calls,1);assert(generated.expectedLabel.trim());assert((await text(p,'#practiceScreen .question-formula')).includes(generated.expectedLabel));assert.equal(await p.locator('#judgeDerivationButton').textContent(),'判定');
  if(art)await p.screenshot({path:path.join(art,'exam-active-'+materialId+'.png')});
 },{width:960,height:640},materialId);

 // Use real editor input handlers (same as keypad); no direct node assignment.
 async function inputExact(p,s){
   const btn=p.locator('#backControlButton');
   if((await btn.innerText()).trim()==='全消去')await btn.click();
   const normalize=t=>String(t).replace(/[×✕]/g,'*').replace(/−/g,'-');
   s=normalize(s);
   await p.locator('#answerEditor').focus();
   await p.evaluate(s=>{
     const send=x=>{if(!window.__v533InputKey(x))throw Error('unhandled key '+x)};
     const chars=x=>{for(const c of x)send(c)};
     while(s.length){
       const f=s.match(/^\(([0-9*]+)\)\/\(([0-9*]+)\)/);
       if(f){
         const den=f[2].match(/^\d+/)[0];chars(den);send('frac');
         if(f[2].length>den.length){send('left');chars(f[2].slice(den.length));send('right')}
         chars(f[1]);send('right');s=s.slice(f[0].length);
       }else{send(s[0]);s=s.slice(1)}
     }
   },s);
   assert.equal(normalize(await p.evaluate(()=>window.__v533Observe().input)),s);
 }
 async function examState(p){return p.evaluate(()=>window.__v533Observe().exam);}
 for(const materialId of ['112202','112203'])await run('P10_exam_no_pending_'+materialId,async p=>{
   await startExam(p);
   const first=await p.evaluate(()=>{const g=window.__generatedExam;return g.questionOrder.map(id=>g.questions[id]);});
   let index=first.findIndex(q=>q.steps.length>0);assert(index>=0&&index<9);
   for(let i=0;i<index;i++){await inputExact(p,first[i].answer);await p.locator('#judgeDerivationButton').click();}
   let before=await examState(p);assert.equal(before.index,index);assert.equal(before.force,null);
   // Submit an actually valid intermediate that might be deferred in learning.
   const step=first[index].steps.at(-1)[0];
   assert.notEqual(step,first[index].answer);
   await inputExact(p,step);await p.locator('#judgeDerivationButton').click();
   let after=await examState(p);assert.equal(after.index,index);assert.equal(after.incorrect,before.incorrect);assert.equal(after.accepted.length,1);assert.equal(after.history.at(-1).result,'intermediate');assert.equal(after.notebook,before.notebook+1);assert.equal(after.force,null);assert(!after.heading.includes('判定保留'));assert.equal(after.records[index].at(-1).result,'intermediate');
   // Two real wrong judgements must decrease LP; never trigger force or pending.
   for(let j=1;j<=2;j++){await inputExact(p,'999');await p.locator('#judgeDerivationButton').click();after=await examState(p);assert.equal(after.incorrect,before.incorrect+j);assert.equal(after.history.at(-1).result,'incorrect');assert.equal(after.force,null);assert(!after.heading.includes('判定保留'));assert.equal(await p.locator('#examLP').getAttribute('aria-label'),'LP 残り'+(5-after.incorrect));}
   await inputExact(p,first[index].answer);await p.locator('#judgeDerivationButton').click();after=await examState(p);assert.equal(after.index,index+1);assert.equal(after.count,before.count+1);assert.equal(after.records[index].at(-1).result,'correct');
   // A second question can be answered directly (without any mandatory stage).
   await inputExact(p,first[index+1].answer);await p.locator('#judgeDerivationButton').click();after=await examState(p);assert.equal(after.count,before.count+2);assert.equal(after.records[index+1].at(-1).result,'correct');
 },{width:960,height:640},materialId);

 for(const viewport of [{width:960,height:640},{width:390,height:844},{width:844,height:390}])await run('viewport_'+viewport.width+'x'+viewport.height,async p=>{
  const b=await p.locator('#stage').boundingBox();assert(b.x>=-1&&b.y>=-1&&b.x+b.width<=viewport.width+1&&b.y+b.height<=viewport.height+1);
  await startExam(p);for(const id of ['#examElapsedDisplay','#rowTimerDisplay','#examLP','#examTP','#judgeDerivationButton']){const x=await p.locator(id).boundingBox();assert(x&&x.width>0&&x.height>0&&x.x>=-1&&x.y>=-1&&x.x+x.width<=viewport.width+1&&x.y+x.height<=viewport.height+1,id);}
  if(art)await p.screenshot({path:path.join(art,'viewport-'+viewport.width+'x'+viewport.height+'.png')});
 },viewport);
}finally{await browser.close();if(server)await new Promise(resolve=>server.close(resolve));}
if(art)fs.writeFileSync(path.join(art,'browser-regression-v533.json'),JSON.stringify({results,externalAssets:'blocked; no MathJax glyph rendering, no iPad actual check'},null,2));
console.log('mathlab v5.33 browser regression',results.filter(r=>r.pass).length+'/'+results.length);
if(results.some(r=>!r.pass))process.exitCode=1;


