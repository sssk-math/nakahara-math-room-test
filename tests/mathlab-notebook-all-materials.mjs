import {chromium,webkit} from 'playwright';import assert from 'node:assert/strict';import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';
const BASE=(process.env.BASE_URL||'http://127.0.0.1:4173').replace(/\/$/,'');const OUT=process.env.MATHLAB_ARTIFACT_DIR||'artifacts/notebook-all';fs.mkdirSync(OUT,{recursive:true});
const ENGINE=process.env.MATHLAB_ENGINE||'chromium',DEVICE=process.env.MATHLAB_DEVICE||'desktop',tablet=DEVICE==='tablet',IDS=['112101','112102','112103','112201','112202','112203','112204'];
const browser=await ({chromium,webkit}[ENGINE]).launch({headless:true,...(ENGINE==='chromium'&&process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']}: {})});
const records=[],sourceHashes={},L=(p,id)=>p.locator('#'+id),click=l=>tablet?l.tap():l.click(),snap=p=>p.evaluate(()=>window.__noteObserve()),menu=(p,s)=>click(p.locator('[data-menu='+JSON.stringify(s)+']')),norm=s=>String(s).replace(/×/g,'*');
const key=(p,k)=>click(p.locator('#practiceScreen [data-math-key='+JSON.stringify(k)+']'));
async function enter(p,input){
 if((await L(p,'backControlButton').innerText()).trim()==='全消去')await click(L(p,'backControlButton'));
 let s=norm(input);
 // Transform serialized fractions to the accepted denominator-first UI
 // (explicit denominator boundaries, then numerator, then cursor out).
 const press=async c=>{if(tablet)await key(p,c==='/'?'frac':c==='→'?'right':c);else{if(c==='→')await p.keyboard.press('ArrowRight');else if(c==='/')await p.keyboard.press('/');else await p.keyboard.type(c);}};
 if(!tablet)await L(p,'answerEditor').focus();
 while(s.length){const f=s.match(/^\(([0-9*]+)\)\/\(([0-9*]+)\)/);if(f){for(const c of '('+f[2]+')/'+f[1]+'→')await press(c);s=s.slice(f[0].length);}else{await press(s[0]);s=s.slice(1);}}
 assert.equal(norm((await snap(p)).input),norm(input));
}
async function submit(p,s){await enter(p,s);await click(L(p,'judgeDerivationButton'));return snap(p);}
function options(id,q,a){
 if(typeof a.getIntermediateExpression==='function')return [a.getIntermediateExpression(q)].filter(Boolean);
 if(id==='112103'){const seq=t=>t.map((x,i)=>i&&x>0?'+'+x:String(x)).join('');return [seq(q.terms),seq([...q.terms.filter(x=>x>0),...q.terms.filter(x=>x<0)]),q.terms.filter(x=>x>0).reduce((s,x)=>s+x,0)+'-'+Math.abs(q.terms.filter(x=>x<0).reduce((s,x)=>s+x,0))];}
 if(id==='112201'){const body=q.terms.map(Math.abs).join('*');return [q.answer<0?'-('+body+')':body];}
 if(id==='112204')return [(q.sign<0?'-':'')+'('+q.num.join('*')+')/('+q.den.join('*')+')'];
 return (q.steps||[]).flat().filter(Boolean);
}
// Only preflight fixture selection uses real judge interface; the expected
// outcome of each selected row is subsequently asserted in the real UI.
const planner=String(function plan(id,q,a,round,mode){
 const candidates=OPTIONS(id,q,a);let reached=a.getInitialStage?.({question:q})||0,acceptedSteps=[],acceptedStageSteps=[],answerHistory=[],steps=[];
 const ctx=input=>({question:q,roundNumber:round,mode,input,acceptedSteps,acceptedStageSteps,answerHistory,reachedStage:reached,currentStage:reached+1,forceTarget:null,stageIncorrectCount:0,materialIncorrectCount:1});
 for(let i=0;i<5;i++){const chosen=candidates.find(x=>!acceptedSteps.includes(x)&&a.judgeInput(ctx(x)).result==='intermediate');if(!chosen)break;let v=a.judgeInput(ctx(chosen));steps.push({input:chosen,stage:v.stage});acceptedSteps.push(chosen);acceptedStageSteps.push({input:chosen,stage:v.stage});answerHistory.push({input:chosen,stage:v.stage,result:'intermediate'});reached=Math.max(reached,v.stage);}
 return steps.length&&a.judgeInput(ctx(String(q.answer))).result==='correct'?steps:null;
}).replace('OPTIONS', '('+String(options)+')');
async function open(id){
 const c=await browser.newContext({viewport:tablet?{width:960,height:640}:{width:1200,height:800},hasTouch:tablet,isMobile:tablet,deviceScaleFactor:1}),p=await c.newPage(),errors=[];
 p.setDefaultTimeout(30000);p.on('pageerror',e=>errors.push(String(e.stack||e)));await c.addInitScript(id=>{localStorage.setItem('mathlab_number','9999');localStorage.setItem('mathlab_nickname','Notebook regression');localStorage.setItem('mathlab_test_'+(id==='112101'?'112204':'112101'),'{"noteRegressionSentinel":"unchanged"}');},id);
 await p.route('**/mathlab/mathlab.html?*',async r=>{const res=await r.fetch(),src=await res.text();sourceHashes.html=crypto.createHash('sha256').update(src).digest('hex');const mark="accessStage.inert=false;accessStage.style.visibility='visible';",i=src.lastIndexOf(mark);assert(i>=0);const hook=`window.__noteObserve=()=>JSON.parse(JSON.stringify({q:materialQuestion,id:materialQuestionId,index:materialQuestionIndex,input:getMaterialAnswerText(),notes:derivationNotebookEntries,stage:derivationStageIndex,reached:reachedStage,locked:materialQuestionLocked,wrong:materialIncorrectCount,history:answerHistory,examActive:examIsActive(),examIndex:examRuntime.index,examIds:examRuntime.questionIdentities,examQuestions:examRuntime.questions,examWrong:examRuntime.incorrectCount,review:derivationReviewVisible,raw:localStorage.getItem(MATERIAL_DATA_KEY)}));\n`;await r.fulfill({response:res,body:src.slice(0,i)+hook+src.slice(i)});});
 await p.goto(BASE+'/mathlab/mathlab.html?material='+id,{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>typeof window.__noteObserve==='function'&&!document.getElementById('stage').inert&&!!window.MathJax?.startup?.document,{},{timeout:90000});await p.evaluate(()=>MathJax.startup.promise);return {c,p,errors};
}
const otherKey=id=>'mathlab_test_'+(id==='112101'?'112204':'112101');
async function geometry(p,selector,expected){
 // All rendered rows need actual MathJax content unless deliberately plain text.
 await p.waitForFunction(({selector,expected})=>{const rows=[...document.querySelectorAll(selector)];return rows.length===expected.length&&rows.every((r,i)=>expected[i].plain||r.querySelector('mjx-container'));},{selector,expected},{timeout:30000});
 await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
 const a=await p.locator(selector).evaluateAll(rows=>rows.map(r=>{const box=r.getBoundingClientRect(),math=[...r.querySelectorAll('mjx-container')].map(m=>m.getBoundingClientRect()),css=getComputedStyle(r),vp=r.closest('.notebook'),vpcss=getComputedStyle(vp);return {height:r.offsetHeight,top:box.top,bottom:box.bottom,mathTop:math.length?Math.min(...math.map(m=>m.top)):null,mathBottom:math.length?Math.max(...math.map(m=>m.bottom)):null,mathCount:math.length,fractionCount:r.querySelectorAll('mjx-mfrac').length,color:css.color,correct:r.classList.contains('is-correct'),incorrect:r.classList.contains('is-incorrect'),text:r.textContent,rule:vpcss.backgroundImage,scrollHeight:vp.scrollHeight,clientHeight:vp.clientHeight,scrollTop:vp.scrollTop};}));
 assert.equal(a.length,expected.length);
 for(let i=0;i<a.length;i++){const r=a[i],e=expected[i];assert(r.height>=(e.fraction?54:27)-1,JSON.stringify(r));assert.match(r.rule,/repeating-linear-gradient/);if(e.plain)assert.equal(r.mathCount,0);else{assert(r.mathCount>0);assert(r.mathTop>=r.top-1&&r.mathBottom<=r.bottom+1,JSON.stringify(r));if(e.fraction)assert(r.fractionCount>0);}
 if(e.correct!==undefined){assert.equal(r.correct,e.correct);assert.equal(r.incorrect,!e.correct);assert.equal(r.color,e.correct?'rgb(34, 34, 34)':'rgb(220, 38, 38)');}
 if(i&&a[i-1].mathBottom!==null&&r.mathTop!==null)assert(a[i-1].mathBottom<=r.mathTop+1,JSON.stringify(a));if(e.attempt!==undefined)assert(r.text.includes(e.attempt+'回目：'));}
 return a;
}
const noteRows='#derivationNotebook .note-row',reviewRows='#derivationNotebook .review-answer-item';
async function checkNewRecord(p,label,expected){
 const row=p.locator('#examResultDialog').getByText(label,{exact:true}).locator('..');
 const badge=row.getByText('👑NEW RECORD！',{exact:true});assert.equal(await badge.count(),expected?1:0);
 if(expected){const style=await badge.evaluate(e=>({color:getComputedStyle(e).color,weight:getComputedStyle(e).fontWeight}));assert.equal(style.color,'rgb(220, 38, 38)');assert.equal(style.weight,'700');}
}

function visibleNotes(s){return s.notes.filter(e=>!s.examActive||e.correct||s.review||e.stageIndex===s.stage).map(e=>({correct:e.correct,fraction:e.hasFraction}));}
async function captureNote(p){const s=await snap(p);return geometry(p,noteRows,visibleNotes(s));}
async function checkOther(p,id){assert.equal(await p.evaluate(k=>localStorage.getItem(k),otherKey(id)),'{"noteRegressionSentinel":"unchanged"}');}
async function run(id,kind,fn){let o;try{o=await open(id);const evidence=await fn(o.p);assert.deepEqual(o.errors,[]);await checkOther(o.p,id);records.push({id,kind,pass:true,evidence});console.log('PASS',id,kind);await o.p.screenshot({path:path.join(OUT,id+'-'+kind+'.png')});}catch(e){records.push({id,kind,pass:false,error:String(e.stack||e),state:o?await snap(o.p).catch(()=>null):null,pageErrors:o?.errors||[]});console.error('FAIL',id,kind,e.message);if(o)await o.p.screenshot({path:path.join(OUT,id+'-'+kind+'-FAIL.png')}).catch(()=>{});}finally{if(o)await o.c.close();fs.writeFileSync(path.join(OUT,'notebook-all-materials.partial.json'),JSON.stringify({engine:ENGINE,device:DEVICE,records,sourceHashes},null,2));}}
try{
 for(const id of IDS){
 await run(id,'practice',async p=>{
  // Simulated prerequisite rows only; current problem is actual deterministic exercise.
  const fixture=await p.evaluate(({id,planner})=>{const a=window.MathLabMaterial,plan=eval('('+planner+')'),round=id==='112202'?2:1,g=a.generateRound({roundNumber:round}),needFraction=['112202','112203','112204'].includes(id);let found;
   for(let i=0;i<100;i++){const q=g.questions[g.questionOrder[i]],steps=plan(id,q,a,round,'practice');if(steps&&(!needFraction||steps.some(x=>x.input.includes('/')))){found={index:i,q,steps};break;}}if(!found)throw Error('no real intermediate fixture '+id);
   const k='mathlab_test_'+id,d=JSON.parse(localStorage.getItem(k));g.progress={};d.practice.problems={};for(let j=0;j<found.index;j++){const qid=g.questionOrder[j];g.progress[qid]={isCleared:true,hasFirstAttemptMistake:false,latestClearNoMiss:true};d.practice.problems[round+':'+qid]={status:'noMissClear'};}g.noMissClearCount=found.index;g.clearCount=0;g.currentQuestionIndex=found.index;d.round.currentRound=g;d.round.pendingRoundNumber=null;d.round.roundRecords=[];d.practice.totalCorrect=found.index;d.practice.totalIncorrect=0;localStorage.setItem(k,JSON.stringify(d));return found;
  },{id,planner});
  await menu(p,'問題演習');await click(p.locator('#selectionGrid [data-index="'+fixture.index+'"]'));let s=await snap(p);assert.deepEqual(s.q,fixture.q);
  const evidence=[];const wrong=['112202','112203','112204'].includes(id)?'(999)/(2)':'999999';s=await submit(p,wrong);assert.equal(s.wrong,1);assert.equal(s.notes.at(-1).correct,false);evidence.push(await captureNote(p));
  for(const st of fixture.steps){s=await submit(p,st.input);assert.equal(s.history.at(-1).result,'intermediate');assert.equal(s.notes.at(-1).correct,true);assert.equal(s.history.at(-1).stage,st.stage);evidence.push(await captureNote(p));}
  s=await submit(p,String(s.q.answer));assert.equal(s.locked,true);assert.equal(s.notes.at(-1).correct,true);evidence.push(await captureNote(p));const d=JSON.parse(s.raw);assert.equal(d.practice.totalIncorrect,1);assert.equal(d.round.currentRound.progress[s.id].isCleared,true);assert.equal(d.round.currentRound.progress[s.id].latestClearNoMiss,false);assert.deepEqual(d.round.currentRound.progress[s.id].notebookEntries,s.notes);
  return {fixture,wrong,notes:evidence,saved:d.round.currentRound.progress[s.id]};
 });
 await run(id,'exam-review',async p=>{
  const original=JSON.parse((await snap(p)).raw).practice;await menu(p,'検定に挑戦');assert.equal(await L(p,'examElapsedDisplay').innerText(),'5:00');assert.equal(await L(p,'rowTimerDisplay').innerText(),id==='112204'?'45.0':'30.0');await click(L(p,'judgeDerivationButton'));await p.waitForFunction(()=>window.__noteObserve().examActive);const start=await snap(p),n=id==='112204'?6:10;assert.equal(start.examIds.length,n);assert.equal(await L(p,'examLP').getAttribute('aria-label'),'LP 残り5');
  let seen=false,targetIndex=-1,evidence=[];
  for(let i=0;i<n;i++){
   const s=await snap(p);assert.equal(s.examIndex,i);
   const steps=await p.evaluate(({id,planner,q})=>{const a=window.MathLabMaterial,plan=eval('('+planner+')');return plan(id,q,a,2,'exam');},{id,planner,q:s.q});
   if(!seen&&steps&&(!['112202','112203','112204'].includes(id)||steps.some(x=>x.input.includes('/')))){
    seen=true;targetIndex=i;let u=await submit(p,['112202','112203','112204'].includes(id)?'(999)/(2)':'999999');assert.equal(u.examWrong,1);assert.equal(await L(p,'examLP').getAttribute('aria-label'),'LP 残り4');evidence.push(await captureNote(p));
    for(const st of steps){u=await submit(p,st.input);assert.equal(u.history.at(-1).result,'intermediate');assert.equal(u.history.at(-1).stage,st.stage);evidence.push(await captureNote(p));}
   }
   await submit(p,String(s.q.answer));
  }
  assert(seen,'no real exam with accepted intermediate');await L(p,'examResultDialog').waitFor();const saved=(await snap(p)).raw,d=JSON.parse(saved);assert.equal(d.exam.history.result,'clear');assert.equal(d.exam.history.incorrectCount,1);assert.deepEqual(d.exam.history.questionIdentities,start.examIds);assert.deepEqual(d.practice,original);assert.equal(d.exam.history.questions.length,n);await checkNewRecord(p,'クリアタイム',true);await checkNewRecord(p,'連続正解数（累積）',true);await p.screenshot({path:path.join(OUT,id+'-first-record-dialog.png')});
  await click(p.getByRole('button',{name:'結果を見る',exact:true}));for(let i=0;i<targetIndex;i++)await click(L(p,'stepControlButton'));
  const answers=d.exam.history.questions[targetIndex].answers;assert(answers.some(x=>x.isCorrect===false));assert(answers.some(x=>x.isCorrect===true&&x.result==='intermediate'));const e=answers.map((a,i)=>({correct:a.isCorrect,fraction:String(a.value).includes('/'),attempt:i+1}));const review=await geometry(p,reviewRows,e);
  for(let i=0;i<review.length;i++)assert(review[i].text.includes(answers[i].isCorrect?'正解':'不正解'));assert.equal((await snap(p)).raw,saved);
  return {targetIndex,answers,evidence,review,record:d.exam.summary};
 });
 }
 // Real timer paths using a clearly disclosed Playwright clock, no app state injection.
 for(const id of ['112101','112204'])for(const kind of ['timeout-review','unanswered-review'])await run(id,kind,async p=>{
  await p.clock.install();await menu(p,'検定に挑戦');await click(L(p,'judgeDerivationButton'));await p.waitForFunction(()=>window.__noteObserve().examActive);
  if(kind==='timeout-review'){const row=id==='112204'?45000:30000;await p.clock.fastForward(row+1000);await p.clock.fastForward(row+1000);}else await p.clock.fastForward(301000);
  await L(p,'examResultDialog').waitFor();const saved=(await snap(p)).raw,d=JSON.parse(saved);assert.equal(d.exam.history.result,kind==='timeout-review'?'rowTimeoutLimit':'timeUp');await checkNewRecord(p,'クリアタイム',false);await checkNewRecord(p,'連続正解数（累積）',false);await click(p.getByRole('button',{name:'結果を見る',exact:true}));const answers=d.exam.history.questions[0].answers;let e;
  if(kind==='timeout-review'){assert.equal(answers.filter(x=>x.result==='rowTimeout').length,2);e=answers.map((_,i)=>({correct:false,plain:true,attempt:i+1}));}else{assert.equal(answers.length,0);e=[{plain:true}];}
  const review=await geometry(p,reviewRows,e);assert(review.every(x=>x.text.includes(kind==='timeout-review'?'時間切れ':'未解答')));assert.equal((await snap(p)).raw,saved);return {clock:'Playwright clock fastForward',review,answers};
 });
}finally{await browser.close();const result={engine:ENGINE,device:DEVICE,sourceHashes,records,passed:records.filter(x=>x.pass).length,failed:records.filter(x=>!x.pass).length};fs.writeFileSync(path.join(OUT,'notebook-all-materials.json'),JSON.stringify(result,null,2));console.log('TOTAL',result.passed,'/',records.length);if(records.length!==18||result.failed)process.exitCode=1;}
