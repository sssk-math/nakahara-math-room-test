import {chromium,webkit} from 'playwright';import assert from 'node:assert/strict';import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';
const BASE=(process.env.BASE_URL||'http://127.0.0.1:4173').replace(/\/$/,'');
const OUT=process.env.MATHLAB_ARTIFACT_DIR||'artifacts/112204-exam-v4';fs.mkdirSync(OUT,{recursive:true});
const K='mathlab_test_112204',results=[],sourceHashes={},evidence=[];const ENGINE=process.env.MATHLAB_ENGINE||'chromium',DEVICE=process.env.MATHLAB_DEVICE||'desktop',tablet=DEVICE==='tablet';const browser=await ({chromium,webkit}[ENGINE]).launch({headless:true});
const snap=p=>p.evaluate(()=>window.__integrationProbe()),read=p=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),K),L=(p,id)=>p.locator('#'+id);
const menu=(p,s)=>p.locator('[data-menu='+JSON.stringify(s)+']').click();
const click=(p,id)=>L(p,id).click(),judge=p=>click(p,'judgeDerivationButton');
const norm=s=>String(s).replace(/×/g,'*');
async function enter(p,text){
 text=norm(text);
 if((await L(p,'backControlButton').innerText()).trim()==='全消去')await click(p,'backControlButton');
 let keys=text;const f=text.match(/^(-?)\(([^)]+)\)\/\(([^)]+)\)$/);
 if(f)keys=f[1]+(f[3].includes('*')?'('+f[3]+')':f[3])+'/'+f[2];
 if(!tablet)await L(p,'answerEditor').focus();
 for(const ch of keys){if(tablet)await p.locator('#practiceScreen [data-math-key='+JSON.stringify(ch==='/'?'frac':ch)+']').tap();else if(ch==='/')await p.keyboard.press('/');else await p.keyboard.type(ch);}
 assert.equal(norm((await snap(p)).input),text);
}
async function submit(p,text){await enter(p,text);await judge(p);return snap(p);}
function third(q){return (q.sign<0?'-':'')+'('+q.num.join('*')+')/('+q.den.join('*')+')'}
async function textContains(p,sel,expected){await p.waitForFunction(({sel,expected})=>document.querySelector(sel)?.textContent.includes(expected),{sel,expected});}
async function load(p,{locked=false,material='112204'}={}){const r=await p.goto(BASE+'/mathlab/mathlab.html?material='+material,{waitUntil:'domcontentloaded'});assert.equal(r?.status(),200);if(locked){await L(p,'directAccess').waitFor({state:'visible',timeout:60000});return;}await p.waitForFunction(()=>typeof window.__integrationProbe==='function',{},{timeout:60000});await L(p,'stage').waitFor({state:'visible',timeout:60000});}
async function contextFor({member='9999',prereq=null,fault=false,locked=false,material='112204'}={}){
 const c=await browser.newContext({viewport:tablet?{width:960,height:640}:{width:1200,height:800},hasTouch:tablet,isMobile:tablet,deviceScaleFactor:1}),p=await c.newPage(),errors=[],logs=[];
 p.setDefaultTimeout(15000);p.on('pageerror',e=>errors.push(String(e.stack||e)));p.on('console',x=>logs.push({type:x.type(),text:x.text()}));
 await c.addInitScript(({member,prereq})=>{localStorage.setItem('mathlab_number',member);if(prereq)localStorage.setItem('mathlab_test_112203',JSON.stringify(prereq));},{member,prereq});
 // Read-only snapshot of actual HTML lexical state, installed after app initialization.
 await p.route('**/mathlab/mathlab.html?*',async route=>{const res=await route.fetch(),src=await res.text();sourceHashes.html=crypto.createHash('sha256').update(src).digest('hex');assert.equal(src,fs.readFileSync(new URL('../mathlab/mathlab.html',import.meta.url),'utf8'));const marker="accessStage.inert=false;accessStage.style.visibility='visible';",i=src.lastIndexOf(marker);assert.ok(i>=0);const hook=`window.__integrationKey=k=>handleMathInputKey(k);window.__integrationProbe=()=>JSON.parse(JSON.stringify({q:materialQuestion,id:materialQuestionId,index:materialQuestionIndex,round:selectionRound,view:currentView,input:getMaterialAnswerText(),wrong:materialIncorrectCount,stageWrong:stageIncorrectCount,reached:reachedStage,force:forceTarget,accepted:acceptedStageSteps,history:answerHistory,note:derivationNotebookEntries,locked:materialQuestionLocked,exam:examIsActive(),examPhase:examRuntime.examPhase,computedPhase:APP_CONFIG.materialId==='112204'?resolve112204ExamPhase(loadLearningData()):null,examIndex:examRuntime.index,examWrong:examRuntime.incorrectCount,examCorrect:examRuntime.correctCount,examRows:examRuntime.questions,examIds:examRuntime.questionIdentities,examAnswers:examRuntime.answers,examTimeouts:examRuntime.rowTimeoutCount,examTimeoutStreak:examRuntime.rowTimeoutStreak,rowDeadline:examRuntime.rowDeadline,deadline:examRuntime.deadline,now:Date.now()}));\n`;await route.fulfill({response:res,body:src.slice(0,i)+hook+src.slice(i)});});
 await p.route('**/mathlab/'+material+'_mathlab.js?*',async route=>{const res=await route.fetch(),src=await res.text();sourceHashes[material]=crypto.createHash('sha256').update(src).digest('hex');assert.equal(src,fs.readFileSync(new URL('../mathlab/'+material+'_mathlab.js',import.meta.url),'utf8'));const hook=`\n(function(){const original=window.MathLabMaterial;window.__examCalls=[];window.MathLabMaterial=Object.freeze({...original,generateExam:function(args){window.__examCalls.push(JSON.parse(JSON.stringify(args)));if(window.__examFault==='throw')throw Error('injected generation shortage');const g=original.generateExam(args);if(window.__examFault==='duplicate'){g.questionOrder[1]=g.questionOrder[0];}return g;}})})();\n`;await route.fulfill({response:res,body:src+hook});});
 try{await load(p,{locked,material});return {c,p,errors,logs}}catch(e){await c.close();throw e;}
}
async function run(id,label,fn,options={}){let opened;try{opened=await contextFor(options);await fn(opened.p);assert.deepEqual(opened.errors,[]);results.push({id,label,status:'PASS'});console.log('PASS',id,label);await opened.p.screenshot({path:path.join(OUT,id+'-PASS.png')});}catch(e){results.push({id,label,status:'FAIL',error:String(e.stack||e),pageErrors:opened?.errors||[]});console.error('FAIL',id,label,e.message);if(opened)await opened.p.screenshot({path:path.join(OUT,id+'-FAIL.png'),fullPage:true}).catch(()=>{});}finally{if(opened)await opened.c.close();}}
async function openQuestion(p,i=0){await menu(p,'問題演習');await L(p,'selectionScreen').waitFor({state:'visible'});assert.equal(await p.locator('#selectionGrid .selection-item').count(),100);await p.locator('#selectionGrid [data-index="'+i+'"]').click();await L(p,'practiceScreen').waitFor({state:'visible'});}
async function solveLearning(p){const q=(await snap(p)).q;await submit(p,third(q));const s=await submit(p,q.answer);assert.equal(s.locked,true);return s;}
async function examEntry(p){await menu(p,'検定に挑戦');await textContains(p,'#judgeDerivationButton','開始');}
async function examStart(p){await examEntry(p);await judge(p);await textContains(p,'#practiceScreen .question-label','第 1 問');assert.equal(await L(p,'examLP').getAttribute('aria-label'),'LP 残り5');assert.equal(await L(p,'examTP').getAttribute('aria-label'),'TP 残り2');}
async function examResult(p,type,ids,expectedCount=1){await L(p,'examResultDialog').waitFor();const d=await read(p);assert.equal(d.exam.history.result,type);assert.equal(d.exam.summary.examCount,expectedCount);assert.equal(d.exam.history.questionIdentities.length,6);assert.equal(new Set(d.exam.history.questionIdentities).size,6);assert.deepEqual(d.exam.history.questionIdentities,ids);return d;}
function prereq(star,stage=1){const questionOrder=Array.from({length:100},(_,i)=>'q'+String(i+1).padStart(3,'0'));return {round:{currentRound:{roundNumber:stage,questionOrder,questions:Object.fromEntries(questionOrder.map(k=>[k,{}])),progress:Object.fromEntries(questionOrder.map((k,i)=>[k,{isCleared:true,latestClearNoMiss:i<star,hasFirstAttemptMistake:i>=star}]))}}}}
const tp=p=>L(p,'examTP').getAttribute('aria-label'),lp=p=>L(p,'examLP').getAttribute('aria-label');
async function start(p){await p.clock.install();await examStart(p);const s=await snap(p);assert.equal(s.examIds.length,6);assert.ok(s.deadline-s.now<=300000&&s.deadline-s.now>298000);assert.ok(s.rowDeadline-s.now<=45000&&s.rowDeadline-s.now>43000);assert.match(await p.locator('#practiceScreen .question-label').innerText(),/全\s*6\s*問/);return s.examIds;}
async function timeout(p){await p.clock.fastForward(45100);}
const date='2026-12-26T00:00:00.000Z',badge3={learning:{earnedAt:date,starCount:100},proficiency:{earnedAt:date,starCount:300},mastery:{earnedAt:date,starCount:500}};
const complete=(n,nomiss=100)=>({roundNumber:n,noMissClearCount:nomiss,clearCount:100-nomiss,completedAt:date});
async function fixture(p,stage,stars,records=[],{badges,summary,completedAt,missLast=false,reload=true}={}){
 await p.evaluate(({K,stage,stars,records,badges,summary,completedAt,missLast})=>{
  const d=JSON.parse(localStorage.getItem(K)),r=MathLabMaterial.generateRound({roundNumber:stage});
  r.progress={};r.currentQuestionIndex=Math.min(stars,99);r.noMissClearCount=stars;r.clearCount=0;
  d.practice.problems={};for(let i=0;i<stars;i++){const id=r.questionOrder[i];r.progress[id]={isCleared:true,hasFirstAttemptMistake:false,latestClearNoMiss:true};d.practice.problems[stage+':'+id]={status:'noMissClear'};}
  if(missLast){const id=r.questionOrder[stars];r.progress[id]={isCleared:true,hasFirstAttemptMistake:true,latestClearNoMiss:false};r.clearCount=1;d.practice.problems[stage+':'+id]={status:'clear'};}
  if(completedAt)r.completedAt=completedAt;d.round.currentRound=r;d.round.roundRecords=records;d.round.pendingRoundNumber=null;
  if(badges)d.badges=badges;if(summary)Object.assign(d.exam.summary,summary);localStorage.setItem(K,JSON.stringify(d));
 },{K,stage,stars,records,badges,summary,completedAt,missLast});
 if(reload){await p.reload();await p.waitForFunction(()=>!!window.__integrationProbe&&!document.getElementById('stage').inert,{},{timeout:90000});}
}
async function noPhaseUI(p){const text=await p.locator('body').innerText();assert.doesNotMatch(text,/前期|後期|\bearly\b|\blate\b/i);}
async function checkNewRecord(p,label,expected){
 const row=p.locator('#examResultDialog').getByText(label,{exact:true}).locator('..');
 const badge=row.getByText('👑NEW RECORD！',{exact:true});assert.equal(await badge.count(),expected?1:0);
 if(expected){const css=await badge.evaluate(e=>({color:getComputedStyle(e).color,weight:getComputedStyle(e).fontWeight}));assert.equal(css.color,'rgb(220, 38, 38)');assert.equal(css.weight,'700');}
}
const checkBothRecords=async(p,time,streak)=>{await checkNewRecord(p,'クリアタイム',time);await checkNewRecord(p,'連続正解数（累積）',streak);};

async function checkExam(p,phase,{entry=true}={}){
 if(entry)await examStart(p);else await judge(p);
 await p.waitForFunction(()=>window.__integrationProbe().exam);
 const s=await snap(p);assert.equal(s.examPhase,phase);assert.equal(s.examRows.examPhase,phase);assert.equal(s.examIds.length,6);assert.equal(new Set(s.examIds).size,6);
 const ids=s.examRows.questionOrder.map(id=>s.examRows.questions[id].patternId),sorted=ids.slice().sort((a,b)=>a-b);
 assert.deepEqual(sorted.slice(0,3),[0,1,1]);
 if(phase==='early'){assert.equal(sorted.filter(x=>x===3).length,1);assert.equal(sorted.filter(x=>x===4).length,1);assert.equal(sorted.filter(x=>x===2||x===5).length,1);}
 else{assert.equal(sorted.filter(x=>x===2||x===5).length,1);assert.equal(sorted.filter(x=>x===3||x===4).length,1);assert.equal(sorted.filter(x=>x>=7&&x<=12).length,1);}
 assert.deepEqual(ids.map(id=>id<2?2:id<6?3:4),phase==='early'?[2,2,2,3,3,3]:[2,2,2,3,3,4]);
 assert.ok(s.deadline-s.now<=300000&&s.deadline-s.now>290000);assert.ok(s.rowDeadline-s.now<=45000&&s.rowDeadline-s.now>35000);
 assert.match(await p.locator('#practiceScreen .question-label').innerText(),/全\s*6\s*問/);assert.equal(await lp(p),'LP 残り5');assert.equal(await tp(p),'TP 残り2');await noPhaseUI(p);
 const call=await p.evaluate(()=>window.__examCalls.at(-1));assert.equal(call.examPhase,phase);evidence.push({phase,ids,identities:s.examIds,call});return s;
}
async function finishClear(p,s,delay=0){for(let i=0;i<6;i++){if(delay)await p.clock.fastForward(delay);const t=await snap(p);assert.equal(t.examIndex,i);await submit(p,t.q.answer);}await L(p,'examResultDialog').waitFor();const d=await read(p);assert.equal(d.exam.history.result,'clear');assert.equal(d.exam.history.examPhase,s.examPhase);assert.deepEqual(d.exam.history.questionIdentities,s.examIds);await noPhaseUI(p);return d;}
async function stop(p){await click(p,'backControlButton');await L(p,'examAbortDialog').waitFor();await p.getByRole('button',{name:'中断する',exact:true}).click();}
const fmt=ms=>{const tenths=Math.max(0,Math.floor(ms/100));return String(Math.floor(tenths/600))+':'+String(Math.floor(tenths/10)%60).padStart(2,'0')+'.'+String(tenths%10);};
try{
 await run('V01','199 stars early even forced URL and stage2 record; unchanged 6/45/LP/TP',async p=>{
  await fixture(p,2,99,[complete(1),complete(2)]);await p.goto(BASE+'/mathlab/mathlab.html?material=112204&examPhase=late');await p.waitForFunction(()=>!!window.__integrationProbe&&!document.getElementById('stage').inert);
  await p.clock.install();const s=await checkExam(p,'early');assert.equal(s.computedPhase,'early');await timeout(p);assert.equal(await tp(p),'TP 残り1');await submit(p,'999999');assert.equal(await lp(p),'LP 残り4');assert.equal(await tp(p),'TP 残り1');await timeout(p);const d=await examResult(p,'rowTimeoutLimit',s.examIds);assert.equal(d.exam.history.examPhase,'early');assert.equal(d.exam.history.rowTimeoutCount,2);
 });
 await run('V02','stage2 final actual retry earns 200th latest star and official completion, late after reload',async p=>{
  await fixture(p,2,99,[complete(1)],{missLast:true});assert.equal((await snap(p)).computedPhase,'early');await openQuestion(p,99);assert.equal(await L(p,'judgeDerivationButton').innerText(),'再挑戦');await judge(p);const q=(await snap(p)).q;await submit(p,q.answer);const d=await read(p);const r=d.round.roundRecords.find(x=>x.roundNumber===2);assert.ok(r?.completedAt);assert.equal(r.noMissClearCount,99);assert.equal(r.clearCount,1);assert.equal((await snap(p)).computedPhase,'late');await p.reload();await p.waitForFunction(()=>!!window.__integrationProbe&&!document.getElementById('stage').inert);await p.clock.install();await checkExam(p,'late');
 });
 await run('V03','stage2 200 without official completion stays early; stage3 without evidence also early',async p=>{
  await fixture(p,2,100,[complete(1)]);await p.clock.install();await checkExam(p,'early');await stop(p);
  await fixture(p,3,0,[complete(1)]);await checkExam(p,'early');
 });
 for(const stage of [3,4,5])await run('V04-S'+stage,'official stage2 completed, higher stage remains late',async p=>{
  await fixture(p,stage,stage===5?100:0,[complete(1),complete(2,99),...Array.from({length:Math.max(0,stage-3)},(_,i)=>complete(i+3))]);await p.clock.install();await checkExam(p,'late');await stop(p);
 });
 await run('V05','live phase frozen while saved state changes, prior IDs used across next phase, separate best times and common metrics',async p=>{
  await fixture(p,2,99,[complete(1)],{summary:{bestTime:1234}});await p.clock.install();let s=await checkExam(p,'early');
  // Simulate a different tab finishing the last practice problem while exam is active.
  await fixture(p,2,100,[complete(1),complete(2,99)],{completedAt:date,reload:false});assert.equal((await snap(p)).computedPhase,'late');assert.equal((await snap(p)).examPhase,'early');
  let d=await finishClear(p,s,2000);await checkBothRecords(p,true,true);const early=d.exam.summary.bestTimeEarly;assert.ok(early>=12000);assert.equal(d.exam.summary.bestTimeLate,null);assert.equal(d.exam.summary.bestTime,1234);assert.equal(d.exam.summary.examCount,1);assert.equal(d.exam.summary.clearCount,1);
  // Previous record reviewed even after phase switched, no mutation.
  await p.getByRole('button',{name:'結果を見る',exact:true}).click();await textContains(p,'#practiceScreen .question-label','第 1 問');for(let i=2;i<=6;i++)await click(p,'stepControlButton');assert.ok(await L(p,'stepControlButton').isDisabled());assert.deepEqual((await read(p)).exam,d.exam);await click(p,'backControlButton');await L(p,'examResultDialog').waitFor();await checkBothRecords(p,true,true);
  await p.getByRole('button',{name:'再挑戦する',exact:true}).click();assert.equal((await snap(p)).exam,false);s=await checkExam(p,'late',{entry:false});
  const call=await p.evaluate(()=>window.__examCalls.at(-1));assert.deepEqual(call.previousQuestionIds,d.exam.history.questionIdentities);assert.equal(call.previousExam.examPhase,'early');assert.equal(s.examIds.filter(id=>d.exam.history.questionIdentities.includes(id)).length,0);
  d=await finishClear(p,s,4000);await checkBothRecords(p,true,true);assert.equal(d.exam.summary.bestTimeEarly,early);assert.ok(d.exam.summary.bestTimeLate>=24000);assert.equal(d.exam.summary.bestTime,1234);assert.equal(d.exam.summary.examCount,2);assert.equal(d.exam.summary.clearCount,2);assert.equal(d.exam.summary.noMistakeClearCount,2);assert.equal(d.exam.summary.averageCorrectCount,6);assert.equal(d.exam.summary.currentConsecutiveCorrectCount,12);
  await p.getByRole('button',{name:'終了する',exact:true}).click();await menu(p,'学習記録');await L(p,'recordScreen').waitFor();assert.equal(await L(p,'recordBestTime').innerText(),fmt(d.exam.summary.bestTimeLate));await noPhaseUI(p);await p.screenshot({path:path.join(OUT,'late-record.png')});
 });
 await run('V06','legacy history used without fabricated phase; early best absent, abort/failure no result/date/count change',async p=>{
  await fixture(p,1,0,[],{summary:{bestTime:45000}});await menu(p,'学習記録');assert.equal(await L(p,'recordBestTime').innerText(),'—');await p.reload();await p.waitForFunction(()=>!!window.__integrationProbe);
  await p.clock.install();let s=await checkExam(p,'early');await p.clock.fastForward(301000);let d=await examResult(p,'timeUp',s.examIds);await checkBothRecords(p,false,false);assert.equal(d.exam.summary.bestTimeEarly,null);assert.equal(d.exam.summary.bestTimeLate,null);
  await p.getByRole('button',{name:'終了する',exact:true}).click();
  // Simulate pre-v4 history: retain the real result and all six ids; only phase absent.
  await p.evaluate(k=>{const data=JSON.parse(localStorage.getItem(k));delete data.exam.history.examPhase;localStorage.setItem(k,JSON.stringify(data));},K);d=await read(p);
  await menu(p,'学習記録');await click(p,'recordLatestResult');await textContains(p,'#practiceScreen .question-label','第 1 問');await noPhaseUI(p);assert.deepEqual((await read(p)).exam,d.exam);await click(p,'backControlButton');await L(p,'recordScreen').waitFor();await p.reload();await p.waitForFunction(()=>!!window.__integrationProbe);
  s=await checkExam(p,'early');const call=await p.evaluate(()=>window.__examCalls.at(-1));assert.deepEqual(call.previousQuestionIds,d.exam.history.questionIdentities);assert.equal(call.previousExam.examPhase,undefined);await stop(p);let after=await read(p);assert.deepEqual(after.exam.history,d.exam.history);assert.equal(after.exam.lastUpdated,d.exam.lastUpdated);assert.equal(after.exam.summary.examCount,d.exam.summary.examCount);
  await examEntry(p);const before=await read(p);for(const f of ['throw','duplicate']){await p.evaluate(f=>window.__examFault=f,f);await judge(p);await L(p,'generationFailureDialog').waitFor();assert.deepEqual(await read(p),before);assert.equal((await snap(p)).exam,false);await p.getByRole('button',{name:'閉じる',exact:true}).last().click();}await p.evaluate(()=>window.__examFault=null);await checkExam(p,'early',{entry:false});
 });
 await run('V07','exam-only teacher reset preserves all3 badges, practice, records and profile',async p=>{
  await fixture(p,5,100,[complete(1),complete(2),complete(3),complete(4)],{badges:badge3,summary:{bestTime:1234,bestTimeEarly:12000,bestTimeLate:23000,examCount:2,clearCount:2}});
  const profile=await p.evaluate(()=>{const a={'mathlab_test_112203':'{"other":"keep"}','mathlab_handedness':'left','mathlab_nickname':'Teacher'};for(const [k,v] of Object.entries(a))localStorage.setItem(k,v);return {...a,mathlab_number:localStorage.getItem('mathlab_number')};});
  const d=await read(p);assert.deepEqual(d.badges,badge3);await click(p,'versionLabel');await L(p,'appInfoOverlay').waitFor();await click(p,'appInfoCreator');await L(p,'resetOverlay').waitFor();
  await p.locator('[data-reset-scope="exam"]').click();await L(p,'resetConfirmOverlay').waitFor();await click(p,'resetCancel');assert.deepEqual(await read(p),d);
  await p.locator('[data-reset-scope="exam"]').click();await click(p,'resetExecute');await textContains(p,'#resetStatus','検定の記録を初期化しました。');
  const after=await read(p);assert.deepEqual(after.practice,d.practice);assert.deepEqual(after.round,d.round);assert.deepEqual(after.badges,badge3);assert.equal(Object.hasOwn(after.exam.summary,'bestTimeEarly'),false);assert.equal(Object.hasOwn(after.exam.summary,'bestTimeLate'),false);assert.equal(after.exam.summary.bestTime,null);assert.equal(after.exam.summary.examCount,0);assert.equal(after.exam.history,null);assert.equal(after.exam.lastUpdated,null);assert.deepEqual(await p.evaluate(o=>Object.fromEntries(Object.keys(o).map(k=>[k,localStorage.getItem(k)])),profile),profile);await click(p,'resetClose');await L(p,'resetOverlay').waitFor({state:'hidden'});await p.keyboard.press('Escape');await L(p,'appInfoOverlay').waitFor({state:'hidden'});await menu(p,'学習記録');assert.equal(await L(p,'recordBestTime').innerText(),'—');
 });
 await run('V08','late phase TP resets on accepted step, wrong does not reset, 6/45 contract',async p=>{
  await fixture(p,3,0,[complete(1),complete(2)]);await p.clock.install();const s=await checkExam(p,'late');await timeout(p);assert.equal(await tp(p),'TP 残り1');const old=(await snap(p)).rowDeadline;await submit(p,'999999');assert.equal(await tp(p),'TP 残り1');assert.equal((await snap(p)).rowDeadline,old);await submit(p,third(s.q));let t=await snap(p);assert.equal(t.examTimeoutStreak,0);assert.equal(await tp(p),'TP 残り2');assert.equal(t.examTimeouts,1);await timeout(p);assert.equal(await tp(p),'TP 残り1');await submit(p,s.q.answer);assert.equal(await tp(p),'TP 残り2');assert.equal((await snap(p)).examIndex,1);await timeout(p);await timeout(p);const d=await examResult(p,'rowTimeoutLimit',s.examIds);assert.equal(d.exam.history.examPhase,'late');assert.equal(d.exam.history.rowTimeoutCount,4);
 });
 await run('V09','regular student access remains blocked at prerequisite 79★',async p=>{assert.equal(await L(p,'directAccess').isVisible(),true);assert.equal(await L(p,'stage').evaluate(e=>e.inert),true);},{member:'1101',prereq:prereq(79),locked:true});
 await run('V10','regular eligible student still enters and early exam starts',async p=>{assert.equal(await L(p,'directAccess').isVisible(),false);await p.clock.install();await checkExam(p,'early');},{member:'1101',prereq:prereq(80)});
 await run('V11','latest main tenths floor formatting applied independently to both phase times',async p=>{
  await fixture(p,2,99,[complete(1)],{summary:{bestTime:999, bestTimeEarly:59999,bestTimeLate:61099}});
  await menu(p,'学習記録');assert.equal(await L(p,'recordBestTime').innerText(),'0:59.9');await noPhaseUI(p);
  await fixture(p,3,0,[complete(1),complete(2)],{summary:{bestTime:999,bestTimeEarly:59999,bestTimeLate:61099}});
  await menu(p,'学習記録');assert.equal(await L(p,'recordBestTime').innerText(),'1:01.0');await noPhaseUI(p);
  const d=await read(p);assert.equal(d.exam.summary.bestTime,999);assert.equal(d.exam.summary.bestTimeEarly,59999);assert.equal(d.exam.summary.bestTimeLate,61099);
 });
 for(const phase of ['early','late'])await run('V12-'+phase,'phase NEW RECORD update and non-update; legacy/other phase and common streak untouched',async p=>{
  const late=phase==='late',field=late?'bestTimeLate':'bestTimeEarly',other=late?'bestTimeEarly':'bestTimeLate',stage=late?3:1,records=late?[complete(1),complete(2)]:[];
  await fixture(p,stage,0,records,{summary:{bestTime:1,[field]:120000,[other]:1,consecutiveCorrectRecord:1000}});
  await p.clock.install();let s=await checkExam(p,phase),d=await finishClear(p,s,2000);await checkBothRecords(p,true,false);
  assert(d.exam.summary[field]<120000);assert.equal(d.exam.summary[other],1);assert.equal(d.exam.summary.bestTime,1);assert.equal(d.exam.summary.consecutiveCorrectRecord,1000);
  await p.getByRole('button',{name:'終了する',exact:true}).click();
  await fixture(p,stage,0,records,{summary:{bestTime:1,[field]:1,[other]:1,consecutiveCorrectRecord:1000}});
  s=await checkExam(p,phase);d=await finishClear(p,s,2000);await checkBothRecords(p,false,false);
  assert.equal(d.exam.summary[field],1);assert.equal(d.exam.summary[other],1);assert.equal(d.exam.summary.bestTime,1);assert.equal(d.exam.summary.consecutiveCorrectRecord,1000);
 });
}finally{await browser.close();fs.writeFileSync(path.join(OUT,'exam-v4-browser-results.json'),JSON.stringify({engine:ENGINE,device:DEVICE,sourceHashes,results,evidence},null,2));console.log('TOTAL',results.filter(r=>r.status==='PASS').length,'/',results.length);if(results.length!==15||results.some(r=>r.status!=='PASS'))process.exitCode=1;}
