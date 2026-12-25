import {chromium,webkit} from 'playwright';import assert from 'node:assert/strict';import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';
const BASE=(process.env.BASE_URL||'http://127.0.0.1:4173').replace(/\/$/,'');const OUT=process.env.MATHLAB_ARTIFACT_DIR||process.env.ARTIFACT_DIR||'artifacts/112204-v3-browser';fs.mkdirSync(OUT,{recursive:true});
const ENGINE=process.env.MATHLAB_ENGINE||'chromium',DEVICE=process.env.MATHLAB_DEVICE||'desktop',tablet=DEVICE==='tablet';
const browser=await ({chromium,webkit}[ENGINE]).launch({headless:true,...(ENGINE==='chromium'&&process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']}: {})});
const results=[],sourceHashes={},K='mathlab_test_112204';
const click=l=>tablet?l.tap():l.click(),L=(p,id)=>p.locator('#'+id),menu=(p,s)=>click(p.locator('[data-menu='+JSON.stringify(s)+']')),snap=p=>p.evaluate(()=>window.__v2Probe()),read=p=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),K);
const norm=s=>String(s).replace(/×/g,'*'),blob=s=>crypto.createHash('sha1').update('blob '+Buffer.byteLength(s)+'\0').update(s).digest('hex');
const judge=p=>click(L(p,'judgeDerivationButton'));
async function send(p,s){if(tablet){for(const c of s){const k=c==='/'?'frac':c==='→'?'right':c;await click(p.locator('#practiceScreen [data-math-key='+JSON.stringify(k)+']'));}}else{await L(p,'answerEditor').focus();for(const c of s){if(c==='→')await p.keyboard.press('ArrowRight');else if(c==='/')await p.keyboard.press('/');else await p.keyboard.type(c);}}}
function answerKeys(s){const m=s.match(/^(-?)\((\d+)\)\/\((\d+)\)$/);if(m)return m[1]+m[3]+'/'+m[2];assert.match(s,/^-?\d+$/);return s;}
const thirdKeys=q=>(q.sign<0?'-':'')+'('+q.den.join('*')+')/'+q.num.join('*'),thirdText=q=>(q.sign<0?'-':'')+'('+q.num.join('*')+')/('+q.den.join('*')+')';
async function clear(p){if((await L(p,'backControlButton').innerText()).trim()==='全消去')await click(L(p,'backControlButton'));assert.equal((await snap(p)).input,'');}
async function enter(p,keys,expected){await clear(p);await send(p,keys);assert.equal(norm((await snap(p)).input),expected);}
async function submit(p,keys,expected){await enter(p,keys,expected);await judge(p);return snap(p);}
const final=(p,q)=>submit(p,answerKeys(q.answer),q.answer);
const third=(p,q)=>submit(p,thirdKeys(q),thirdText(q));
const stateStable=s=>({input:s.input,path:s.path,wrong:s.wrong,stageWrong:s.stageWrong,reached:s.reached,force:s.force,locked:s.locked,history:s.history,accepted:s.accepted,note:s.note,raw:s.raw,controls:s.controls});
async function open(){
 const c=await browser.newContext({viewport:tablet?{width:960,height:640}:{width:1200,height:800},hasTouch:tablet,isMobile:tablet,deviceScaleFactor:1}),p=await c.newPage(),errors=[];
 p.setDefaultTimeout(30000);p.on('pageerror',e=>errors.push(String(e.stack||e)));await c.addInitScript(()=>{localStorage.setItem('mathlab_number','9999');localStorage.setItem('mathlab_nickname','112204 v2 test');});
 await p.route('**/mathlab/112204_mathlab.js?*',async r=>{const res=await r.fetch(),src=await res.text();sourceHashes.adapter=blob(src);assert.equal(sourceHashes.adapter,crypto.createHash('sha1').update('blob '+fs.statSync(new URL('../mathlab/112204_mathlab.js',import.meta.url)).size+'\0').update(fs.readFileSync(new URL('../mathlab/112204_mathlab.js',import.meta.url))).digest('hex'));await r.fulfill({response:res,body:src});});
 await p.route('**/mathlab/mathlab.html?*',async r=>{const res=await r.fetch(),src=await res.text();sourceHashes.html=blob(src);assert.equal(src,fs.readFileSync(new URL('../mathlab/mathlab.html',import.meta.url),'utf8'));const mark="accessStage.inert=false;accessStage.style.visibility='visible';",i=src.lastIndexOf(mark);assert(i>=0);
 const hook=`window.__v2Probe=()=>JSON.parse(JSON.stringify({q:materialQuestion,id:materialQuestionId,index:materialQuestionIndex,round:selectionRound,input:getMaterialAnswerText(),path:mathInputState.path,wrong:materialIncorrectCount,stageWrong:stageIncorrectCount,reached:reachedStage,force:forceTarget,locked:materialQuestionLocked,history:answerHistory,accepted:acceptedStageSteps,note:derivationNotebookEntries,raw:localStorage.getItem(MATERIAL_DATA_KEY),heading:document.getElementById('derivationHintHeading').textContent,hint:document.getElementById('derivationHintBody').textContent,normal:normalHintState,forced:forcedHintState,controls:['judgeDerivationButton','stepControlButton','backControlButton'].map(id=>document.getElementById(id).outerHTML),examActive:examIsActive(),examIndex:examRuntime.index,examWrong:examRuntime.incorrectCount,examIds:examRuntime.questionIdentities,examQuestions:examRuntime.questions}));\n`;
 await r.fulfill({response:res,body:src.slice(0,i)+hook+src.slice(i)});});
 await p.goto(BASE+'/mathlab/mathlab.html?material=112204',{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>typeof window.__v2Probe==='function'&&!document.getElementById('stage').inert,{},{timeout:90000});return {c,p,errors};
}
// Seed only simulated earlier successful rows. Actual generated problem and
// grading, current question save/notes, navigation, and forced state are live.
async function prepare(p,stage,index){await p.evaluate(({stage,index,K})=>{
 const data=JSON.parse(localStorage.getItem(K)),m=window.MathLabMaterial,r=m.generateRound({roundNumber:stage});if(r.generationVersion!==2)throw Error('generationVersion not 2');
 r.progress={};data.practice.problems={};for(let j=0;j<index;j++){const id=r.questionOrder[j];r.progress[id]={isCleared:true,hasFirstAttemptMistake:false,latestClearNoMiss:true};data.practice.problems[stage+':'+id]={status:'noMissClear'};}
 r.noMissClearCount=index;r.clearCount=0;r.currentQuestionIndex=index;data.round.currentRound=r;data.round.pendingRoundNumber=null;data.round.roundRecords=[];data.practice.totalCorrect=index;data.practice.totalIncorrect=0;localStorage.setItem(K,JSON.stringify(data));
 },{stage,index,K});await menu(p,'問題演習');await L(p,'selectionScreen').waitFor();await click(p.locator('#selectionGrid [data-index="'+index+'"]'));await L(p,'practiceScreen').waitFor();const s=await snap(p);assert.equal(s.q.problemNumber,(stage-1)*100+index+1);assert.equal(s.round,stage);assert.equal(s.reached,0);assert.equal(s.wrong,0);assert.equal(s.force,null);return s.q;}
function checkInitialHint(s,q,stage){assert.equal(s.normal,stage===1?(q.operators.includes('D')?'わり算をかけ算になおそう。':'積の符号を決めよう。'):'');}
async function checkSaved(p,noMiss){const s=await snap(p),d=await read(p),pr=d.round.currentRound.progress[s.id];assert.equal(pr.isCleared,true);assert.equal(pr.latestClearNoMiss,noMiss);assert.equal(pr.hasFirstAttemptMistake,!noMiss);assert.equal(d.practice.problems[s.round+':'+s.id].status,noMiss?'noMissClear':'clear');assert.equal(pr.notebookEntries.at(-1).correct,true);}
async function run(id,fn){let o;try{o=await open();await fn(o.p);assert.deepEqual(o.errors,[]);results.push({id,pass:true});console.log('PASS',id);await o.p.screenshot({path:path.join(OUT,id+'.png')});}catch(e){results.push({id,pass:false,error:String(e.stack||e),state:o?await snap(o.p).catch(()=>null):null,pageErrors:o?.errors||[]});console.error('FAIL',id,e.message);if(o)await o.p.screenshot({path:path.join(OUT,id+'-FAIL.png')}).catch(()=>{});}finally{if(o)await o.c.close();}}
try{
 for(const n of [1,40,41,50,51,90,91,100])await run('S1-'+String(n).padStart(3,'0'),async p=>{
  const q=await prepare(p,1,n-1),s=await snap(p);checkInitialHint(s,q,1);const required=(n>=41&&n<=50)||n>=91;
  await enter(p,answerKeys(q.answer),q.answer);const before=await snap(p);await judge(p);const t=await snap(p);
  if(required){assert.match(t.heading,/判定保留/);assert(t.hint.includes('1つの分数にまとめよう。'));assert.deepEqual(stateStable(t),stateStable(before));const u=await third(p,q);assert.equal(u.reached,3);assert.equal(u.accepted.at(-1).stage,3);assert.equal(u.note.at(-1).correct,true);assert.equal(u.normal,q.reduction?'約分できるところを探そう。':'答えを求めよう。');assert.equal((await final(p,q)).locked,true);}
  else{assert.equal(t.locked,true);assert.equal(t.reached,5);assert.equal(t.note.at(-1).correct,true);assert.equal(t.history.at(-1).result,'correct');}
  await checkSaved(p,true);
 });
 for(const [stage,index] of [[1,0],[1,40],[1,50],[1,90],[2,0],[3,0],[4,0],[5,0]])await run('force-S'+stage+'-'+(index+1),async p=>{
  const q=await prepare(p,stage,index);checkInitialHint(await snap(p),q,stage);await submit(p,'999999','999999');let s=await snap(p);assert.equal(s.wrong,1);assert.equal(s.force,null);await judge(p);s=await snap(p);assert.equal(s.wrong,2);assert.equal(s.force,3);assert(s.hint.includes('1つの分数にまとめよう。'));await enter(p,answerKeys(q.answer),q.answer);const before=await snap(p);await judge(p);s=await snap(p);assert.match(s.heading,/判定保留/);assert.deepEqual(stateStable(s),stateStable(before));s=await third(p,q);assert.equal(s.reached,3);assert.equal(s.force,null);assert.equal(s.stageWrong,0);assert.equal(s.wrong,2);assert.equal(s.accepted.at(-1).stage,3);assert.equal((await final(p,q)).locked,true);await checkSaved(p,false);
 });
 for(let stage=2;stage<=5;stage++)await run('drill-S'+stage+'-direct',async p=>{const q=await prepare(p,stage,0);checkInitialHint(await snap(p),q,stage);const s=await final(p,q);assert.equal(s.locked,true);assert.equal(s.reached,5);assert.equal(s.wrong,0);await checkSaved(p,true);});
 await run('forced-final-after-stage3',async p=>{
  const q=await prepare(p,1,40);let s=await third(p,q);assert.equal(s.reached,3);
  await submit(p,'999999','999999');await judge(p);s=await snap(p);assert.equal(s.wrong,2);assert.equal(s.force,'final');assert(s.hint.includes('答えを求めよう。'));
  await final(p,q);assert.equal((await snap(p)).locked,true);await checkSaved(p,false);
 });
 await run('exam-no-pending-force',async p=>{
  const practice=(await read(p)).practice;await menu(p,'検定に挑戦');await judge(p);await p.waitForFunction(()=>window.__v2Probe().examActive);let s=await snap(p);assert.equal(s.normal,'');assert.equal(s.forced,'');const ids=s.examIds;assert.equal(ids.length,6);
  for(let i=0;i<6;i++){s=await snap(p);assert.equal(s.examIndex,i);assert.equal(s.normal,'');assert.equal(s.forced,'');if(i===0){await submit(p,'999999','999999');await judge(p);s=await snap(p);assert.equal(s.examWrong,2);assert.equal(s.force,null);}await final(p,s.q);}
  await L(p,'examResultDialog').waitFor();const data=await read(p);assert.equal(data.exam.history.result,'clear');assert.equal(data.exam.summary.examCount,1);assert.equal(data.exam.history.incorrectCount,2);assert.deepEqual(data.exam.history.questionIdentities,ids);assert.deepEqual(data.practice,practice);
 });
}finally{await browser.close();const r={engine:ENGINE,device:DEVICE,sourceHashes,results,pass:results.filter(x=>x.pass).length,fail:results.filter(x=>!x.pass).length};fs.writeFileSync(path.join(OUT,'112204-v3-browser.json'),JSON.stringify(r,null,2));console.log('TOTAL',r.pass,'/',results.length);if(results.length!==22||r.fail)process.exitCode=1;}
