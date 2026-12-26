'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http'),{chromium}=require('playwright');
const root=path.join(__dirname,'..'),server=http.createServer((req,res)=>{const p=path.join(root,decodeURIComponent(req.url.split('?')[0]));try{res.setHeader('Content-Type',p.endsWith('.html')?'text/html; charset=utf-8':p.endsWith('.js')?'application/javascript':p.endsWith('.svg')?'image/svg+xml':'application/octet-stream');res.end(fs.readFileSync(p));}catch(e){res.statusCode=404;res.end('missing');}});
const K='mathlab_test_112101',date='2026-12-26',fixture=(a,c,n)=>({practice:{problems:{},totalCorrect:0,totalIncorrect:0,lastUpdated:null},round:{currentRound:null,roundRecords:[],lastUpdated:null},exam:{summary:{examCount:a,clearCount:c,noMistakeClearCount:n,timeUpCount:0,averageCorrectCount:0},history:null},badges:{learning:null,proficiency:null,mastery:null}});
let passed=0;
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;
 const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox','--disable-dev-shm-usage']});
 async function context(data){
  const c=await browser.newContext({viewport:{width:960,height:640}});const p=await c.newPage();p.setDefaultTimeout(12000);
  const errors=[];p.on('pageerror',e=>errors.push(e.message));
  await p.addInitScript(({data,K})=>{if(!sessionStorage.seeded){sessionStorage.seeded='yes';localStorage.setItem('mathlab_number','9999');localStorage.setItem(K,JSON.stringify(data));localStorage.setItem('mathlab_test_112102','other');}const original=Storage.prototype.setItem;window.__blockExamSave=false;Storage.prototype.setItem=function(k,v){if(window.__blockExamSave&&k===K)throw Error('injected write failure');return original.call(this,k,v);};},{data,K});
  await p.route('https://cdn.jsdelivr.net/npm/mathjax@3/es5/**',async route=>{try{const f=route.request().url().split('/es5/')[1];await route.fulfill({path:require.resolve('mathjax/es5/'+f)});}catch(e){await route.abort();}});
  await p.route('**/mathlab/mathlab.html?*',async route=>{const r=await route.fetch(),s=await r.text(),mark="accessStage.inert=false;accessStage.style.visibility='visible';";const hook="window.__probe=()=>({q:materialQuestion,active:examIsActive(),index:examRuntime.index,n:examRuntime.questions?.questionOrder.length});\n";const i=s.lastIndexOf(mark);assert.ok(i>=0);await route.fulfill({response:r,body:s.slice(0,i)+hook+s.slice(i)});});
  await p.goto(base+'/mathlab/mathlab.html?material=112101');await p.locator('#appTitle').waitFor({state:'visible'});await p.waitForFunction(()=>typeof window.__probe==='function');return {p,c,errors};
 }
 const read=p=>p.evaluate(K=>JSON.parse(localStorage.getItem(K)),K),raw=p=>p.evaluate(K=>localStorage.getItem(K),K);
 async function start(p){await p.locator('[data-menu="検定に挑戦"]').click();await p.locator('#judgeDerivationButton').click();await p.waitForFunction(()=>window.__probe().active);}
 async function answer(p,s){if((await p.locator('#backControlButton').innerText()).trim()==='全消去')await p.locator('#backControlButton').click();await p.locator('#answerEditor').focus();await p.keyboard.type(String(s));await p.locator('#judgeDerivationButton').click();}
 async function finish(p){const state=await p.evaluate(()=>window.__probe());for(let i=state.index;i<state.n;i++){const q=await p.evaluate(()=>window.__probe().q);await answer(p,q.answer);}await p.locator('#examResultDialog').waitFor({state:'visible'});}
 async function run(name,data,fn){const {p,c,errors}=await context(data);try{await fn(p);assert.deepEqual(errors,[]);passed++;console.log('PASS',name);}finally{await c.close();}}
 try{
  await run('actual exam three simultaneous awards + modal key isolation + record geometry',fixture(9,9,9),async p=>{
   await start(p);await finish(p);await p.locator('#examBadgeAwardDialog').waitFor({state:'visible'});assert.equal(await p.locator('#examBadgeAwardDialog .exam-badge-icon').count(),3);
   let d=await read(p);assert.equal(d.exam.summary.examCount,10);assert.equal(d.exam.summary.clearCount,10);assert.equal(d.exam.summary.noMistakeClearCount,10);for(const k of ['attempt','clear','perfect'])assert.match(d.examBadges[k].sigma1.earnedDate,/^\d{4}-\d{2}-\d{2}$/);
   for(const key of ['ArrowLeft','Backspace','1','Escape'])await p.keyboard.press(key);assert.equal(await p.locator('#examBadgeAwardDialog').isVisible(),true);await p.keyboard.press('Enter');assert.equal(await p.locator('#examBadgeAwardDialog').count(),0);
   await p.getByRole('button',{name:'結果を見る',exact:true}).click();await p.locator('#backControlButton').click();await p.locator('#examResultDialog').waitFor();assert.equal(await p.locator('#examBadgeAwardDialog').count(),0);
   await p.getByRole('button',{name:'終了する',exact:true}).click();await p.locator('[data-menu="学習記録"]').click();assert.equal(await p.locator('.record-exam-badge-icons .exam-badge-icon').count(),9);
   await p.waitForFunction(()=>Array.from(document.querySelectorAll('.record-exam-badge-icons img')).every(i=>i.complete&&i.naturalWidth>0));
   const widths=await p.locator('.record-exam-badge-row').evaluateAll(rows=>rows.map(row=>({height:row.getBoundingClientRect().height,fit:row.scrollWidth<=row.clientWidth+1,w:row.querySelector('.record-stat-label').getBoundingClientRect().right<=row.querySelector('.record-exam-badge-icons').getBoundingClientRect().left+1})));
   assert.ok(widths.every(r=>r.height===38&&r.fit&&r.w),JSON.stringify(widths));assert.equal(await p.evaluate(()=>localStorage.getItem('mathlab_test_112102')),'other');
  });
  await run('failed atomic save retry same result exactly once',fixture(9,9,9),async p=>{
   await start(p);const before=await raw(p);await p.evaluate(()=>window.__blockExamSave=true);await finish(p);assert.equal(await raw(p),before);assert.equal(await p.locator('#examBadgeAwardDialog').count(),0);
   await p.locator('#examResultSaveRetry').click();assert.equal(await raw(p),before);await p.evaluate(()=>window.__blockExamSave=false);await p.locator('#examResultSaveRetry').click();await p.locator('#examBadgeAwardDialog').waitFor();assert.equal((await read(p)).exam.summary.examCount,10);
   await p.locator('#examBadgeAwardConfirm').click();assert.equal(await p.locator('#examResultSaveRetry').isDisabled(),true);assert.equal((await read(p)).exam.summary.examCount,10);
  });
  await run('corrupt attempt value remains exact; other series earn',fixture('9',9,9),async p=>{
   await start(p);await finish(p);await p.locator('#examBadgeAwardDialog').waitFor();assert.equal(await p.locator('#examBadgeAwardDialog .exam-badge-icon').count(),2);const d=await read(p);assert.equal(d.exam.summary.examCount,'9');assert.equal(d.exam.summary.clearCount,10);assert.equal(d.exam.summary.noMistakeClearCount,10);assert.equal(d.examBadges.attempt.sigma1,null);
  });
  await run('exam reset scope preserves existing exercise state',(()=>{const d=fixture(10,10,10);d.examBadges={attempt:{sigma1:{earnedDate:date}},clear:{sigma1:{earnedDate:date}},perfect:{sigma1:{earnedDate:date}}};return d;})(),async p=>{
   const before=await read(p);await p.locator('#versionLabel').click();await p.locator('#appInfoCreator').click();await p.locator('[data-reset-scope="exam"]').click();await p.locator('#resetExecute').click();const d=await read(p);assert.equal(d.exam.summary.examCount,0);assert.deepEqual(d.practice,before.practice);assert.deepEqual(d.round,before.round);assert.deepEqual(d.badges,before.badges);assert.equal(Object.values(d.examBadges).flatMap(Object.values).filter(x=>x!==null).length,0);assert.equal(await p.locator('#examBadgeAwardDialog').count(),0);
  });
 }finally{await browser.close();server.close();}
 console.log(passed+'/'+passed+' browser cases');
})().catch(e=>{console.error(e);server.close();process.exitCode=1;});
