import {chromium,webkit} from 'playwright';
import assert from 'node:assert/strict';import fs from 'node:fs';import path from 'node:path';
const BASE=(process.env.BASE_URL||'http://127.0.0.1:4173').replace(/\/$/,'');
const ENGINE=process.env.MATHLAB_ENGINE||'chromium',DEVICE=process.env.MATHLAB_DEVICE||'desktop',tablet=DEVICE==='tablet';
const OUT=process.env.MATHLAB_ARTIFACT_DIR||'artifacts/mathlab-badges-browser';fs.mkdirSync(OUT,{recursive:true});
const browser=await ({chromium,webkit}[ENGINE]).launch({headless:true,...(ENGINE==='chromium'&&process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']}: {})});
const ID='112102',K='mathlab_test_'+ID,other='mathlab_test_112103',results=[];
const L=(p,id)=>p.locator('#'+id),click=async l=>tablet?l.tap():l.click(),menu=(p,s)=>click(p.locator('[data-menu='+JSON.stringify(s)+']'));
const read=p=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),K),raw=p=>p.evaluate(k=>localStorage.getItem(k),K);
const wait=(p,id)=>L(p,id).waitFor({state:'visible',timeout:30000});
const earned=(count,date='2026-12-25T00:00:00.000Z')=>({earnedAt:date,starCount:count});
const noBadges={learning:null,proficiency:null,mastery:null};
const room=(p,id)=>p.locator('#materialView .room').filter({has:p.locator('.number').filter({hasText:new RegExp(id)})});
async function direct(p){await p.goto(BASE+'/mathlab/mathlab.html?material='+ID,{waitUntil:'domcontentloaded'});await wait(p,'appTitle');await p.waitForFunction(()=>!document.getElementById('stage').inert);}
async function list(p){await p.goto(BASE+'/mathlab/index.html?unit=112');await wait(p,'materialView');await p.waitForFunction(()=>document.querySelectorAll('[data-series="112"] a.room[href]').length===7);}
async function fixture(p,stage,stars,{badges,missLast=false,completed=true}={}){
 await direct(p);await p.evaluate(({stage,stars,badges,K,missLast,completed})=>{
  const d=JSON.parse(localStorage.getItem(K)),r=window.MathLabMaterial.generateRound({roundNumber:stage});r.progress={};r.roundNumber=stage;r.currentQuestionIndex=stars===100?99:stars;r.noMissClearCount=stars;r.clearCount=0;d.practice.problems={};
  for(let i=0;i<stars;i++){const id=r.questionOrder[i];r.progress[id]={isCleared:true,hasFirstAttemptMistake:false,latestClearNoMiss:true};d.practice.problems[stage+':'+id]={status:'noMissClear'};}
  if(missLast){const id=r.questionOrder[stars];r.progress[id]={isCleared:true,hasFirstAttemptMistake:true,latestClearNoMiss:false};r.clearCount++;d.practice.problems[stage+':'+id]={status:'clear'};}
  d.round.currentRound=r;d.round.roundRecords=completed?Array.from({length:stage-1},(_,i)=>({roundNumber:i+1,noMissClearCount:100,clearCount:0,completedAt:'2026-12-24T00:00:00.000Z'})):[];
  if(badges===undefined)delete d.badges;else d.badges=badges;
  localStorage.setItem(K,JSON.stringify(d));
 },{stage,stars,badges,K,missLast,completed});await p.reload();await wait(p,'appTitle');await p.waitForFunction(()=>!document.getElementById('stage').inert);
}
async function question(p,index){await menu(p,'問題演習');await wait(p,'selectionScreen');await click(p.locator('#selectionGrid [data-index="'+index+'"]'));await wait(p,'practiceScreen');return (await read(p)).round.currentRound.questions[(await read(p)).round.currentRound.questionOrder[index]];}
async function submit(p,text){if((await L(p,'backControlButton').innerText()).trim()==='全消去')await click(L(p,'backControlButton'));const s=String(text);if(tablet){for(const c of s)await click(p.locator('#practiceScreen [data-math-key='+JSON.stringify(c)+']'));}else{await L(p,'answerEditor').focus();await p.keyboard.type(s);}await click(L(p,'judgeDerivationButton'));}
async function records(p){await menu(p,'学習記録');await wait(p,'recordBadges');}
const card=(p,k)=>p.locator('#recordBadges .record-badge-card[data-badge="'+k+'"]');
async function noAward(p){assert.equal(await L(p,'badgeAwardDialog').isVisible(),false);}
async function run(id,label,fn,{s5=false,s2=false,reduced=false}={}){
 const c=await browser.newContext({viewport:tablet?{width:960,height:640}:{width:1200,height:800},hasTouch:tablet,isMobile:tablet,deviceScaleFactor:1,reducedMotion:reduced?'reduce':'no-preference'}),p=await c.newPage(),errors=[];p.setDefaultTimeout(25000);p.on('pageerror',e=>errors.push(String(e.stack||e)));
 await c.addInitScript(({other})=>{if(!sessionStorage.getItem('badge-fixture-init')){localStorage.setItem('mathlab_number','9999');localStorage.setItem('mathlab_nickname','Badge test');localStorage.setItem(other,'{"marker":"do-not-change"}');sessionStorage.setItem('badge-fixture-init','1');}},{other});
 if(s5||s2)await p.route('**/mathlab/'+ID+'_mathlab.js?*',async r=>{const res=await r.fetch();await r.fulfill({response:res,body:(await res.text())+'\nwindow.MathLabMaterial.learningStageEnd='+ (s5?5:2)+';'});});
 try{await fn(p);assert.deepEqual(errors,[]);results.push({id,label,status:'PASS'});console.log('PASS',id,label);await p.screenshot({path:path.join(OUT,id+'-PASS.png')});}
 catch(e){results.push({id,label,status:'FAIL',error:String(e.stack||e),errors});console.error('FAIL',id,label,e.message);await p.screenshot({path:path.join(OUT,id+'-FAIL.png')}).catch(()=>{});}
 finally{await c.close();}
}
try{
 await run('B01','retroactive silent and highest listing badge at 30% / no pending',async p=>{
  await fixture(p,5,100);await noAward(p);const d=await read(p);assert.ok(d.badges.mastery);assert.equal(d.badges.mastery.earnedAt,null);await list(p);
  const r=room(p,ID),b=r.locator('.material-badge');await b.waitFor();assert.equal(await b.count(),1);assert.equal(await b.getAttribute('data-badge-kind'),'mastery');assert.equal(await room(p,'112205').locator('.material-badge').count(),0);assert.equal(await room(p,'112101').locator('.material-badge').count(),0);const [rb,bb]=await Promise.all([r.boundingBox(),b.boundingBox()]);assert.ok(Math.abs(bb.height/rb.height-.3)<.025);const im=b.locator('img');await p.waitForFunction(()=>[...document.querySelectorAll('.material-badge img')].some(i=>i.complete&&i.naturalWidth===650));const ib=await im.boundingBox();assert.ok(Math.abs(ib.width-ib.height)<2);assert.match(await r.innerText(),/入室/);
 });
 await run('B02','records three equal cards horizontal, dates and 500 progress',async p=>{
  await fixture(p,3,50,{badges:{learning:earned(100),proficiency:null,mastery:null}});await noAward(p);await records(p);
  const dims=[];for(const k of ['learning','proficiency','mastery']){await card(p,k).waitFor();dims.push(await card(p,k).boundingBox());}assert.ok(dims.every(b=>Math.abs(b.y-dims[0].y)<2&&Math.abs(b.width-dims[0].width)<2));assert.ok(dims[0].x<dims[1].x&&dims[1].x<dims[2].x);assert.match(await L(p,'recordBadgeCount').innerText(),/250.*500/);assert.match(await L(p,'recordBadgeNext').innerText(),/習熟/);assert.match(await L(p,'recordBadgeNext').innerText(),/50/);assert.match(await card(p,'learning').innerText(),/2026/);assert.equal(await card(p,'mastery').locator('img').count(),0);
 });
 await run('B03','first star earns learning with stage combined and persists; no repeat',async p=>{
  await fixture(p,1,99,{badges:noBadges});const q=await question(p,99);await submit(p,q.answer);await wait(p,'badgeAwardDialog');assert.match(await L(p,'badgeAwardTitle').innerText(),/修了バッジ獲得/);assert.match(await L(p,'badgeAwardCount').innerText(),/100.*500/);const d=await read(p);assert.ok(d.badges.learning.earnedAt);assert.equal(d.badges.learning.starCount,100);assert.equal(d.round.roundRecords.length,1);assert.equal(await p.locator('dialog[open]').count(),1);await p.keyboard.press('1');assert.equal(await L(p,'badgeAwardDialog').isVisible(),true);assert.equal(await L(p,'badgeAwardOK').count(),0);await click(L(p,'badgeAwardNextStage'));await wait(p,'selectionScreen');assert.equal((await read(p)).round.currentRound.roundNumber,2);await noAward(p);await p.reload();await wait(p,'appTitle');await noAward(p);assert.deepEqual((await read(p)).badges,d.badges);
 });
 await run('B04','☆→★ counts toward proficiency while first-attempt record preserved',async p=>{
  await fixture(p,3,99,{badges:{learning:earned(100),proficiency:null,mastery:null},missLast:true});const q=await question(p,99);assert.equal(await L(p,'judgeDerivationButton').innerText(),'再挑戦');await click(L(p,'judgeDerivationButton'));await submit(p,q.answer);await wait(p,'badgeAwardDialog');assert.match(await L(p,'badgeAwardTitle').innerText(),/習熟バッジ獲得/);const d=await read(p);assert.equal(d.badges.proficiency.starCount,300);const pr=d.round.currentRound.progress[d.round.currentRound.questionOrder[99]];assert.equal(pr.hasFirstAttemptMistake,true);assert.equal(pr.latestClearNoMiss,true);
 });
 await run('B05','S5 simultaneous earns all three, mastery only, keyboard choice and reduced-motion',async p=>{
  await fixture(p,5,99,{badges:noBadges});const q=await question(p,99);await submit(p,q.answer);await wait(p,'badgeAwardDialog');assert.match(await L(p,'badgeAwardTitle').innerText(),/制覇バッジ獲得/);const d=await read(p);assert.deepEqual(Object.keys(d.badges).sort(),['learning','mastery','proficiency']);for(const v of Object.values(d.badges)){assert.equal(v.starCount,500);assert.ok(v.earnedAt);}assert.equal(await L(p,'badgeAwardNextStage').count(),0);assert.equal(await p.evaluate(()=>document.activeElement.id),'badgeAwardRecords');await p.keyboard.press('Backspace');assert.equal(await L(p,'badgeAwardDialog').isVisible(),true);await p.keyboard.press('ArrowRight');assert.equal(await p.evaluate(()=>document.activeElement.id),'badgeAwardSelection');await p.keyboard.press('ArrowLeft');await p.keyboard.press('Enter');await wait(p,'recordBadges');assert.match(await L(p,'recordBadgeNext').innerText(),/制覇達成/);
 },{s5:true,reduced:true});
 await run('B06','save quota error no award, original bytes preserved',async p=>{
  await fixture(p,1,99,{badges:noBadges});const q=await question(p,99);const before=await raw(p);await p.evaluate(k=>{const orig=Storage.prototype.setItem;Storage.prototype.setItem=function(key,value){if(key===k)throw new DOMException('quota test','QuotaExceededError');return orig.call(this,key,value);};},K);await submit(p,q.answer);await wait(p,'learningSaveFailureDialog');await noAward(p);assert.equal(await raw(p),before);
 });
 await run('B07','corrupt original JSON not overwritten on entry',async p=>{
  await direct(p);await p.evaluate(k=>localStorage.setItem(k,'{broken'),K);await p.reload();await p.waitForFunction(k=>localStorage.getItem(k)==='{broken',K);await p.waitForTimeout(500);assert.equal(await raw(p),'{broken');await noAward(p);
 });
 await run('B08','upper history only repairs lower, keeps earned dates on low stars',async p=>{
  await fixture(p,1,0,{badges:{learning:null,proficiency:null,mastery:earned(500)}});await noAward(p);const d=await read(p);assert.deepEqual(d.badges.mastery,earned(500));assert.ok(d.badges.learning);assert.ok(d.badges.proficiency);assert.equal(d.badges.learning.earnedAt,null);await records(p);assert.match(await L(p,'recordBadgeNext').innerText(),/制覇達成/);
 });
 await run('B09','image failure fallback keeps badge and access',async p=>{
  await fixture(p,5,100);await p.route('**/images/badges/*.png',r=>r.abort());await list(p);const b=room(p,ID).locator('.material-badge');await b.waitFor();await b.locator('svg').waitFor({state:'visible'});assert.equal(await b.getAttribute('data-badge-kind'),'mastery');await click(room(p,ID));await wait(p,'appTitle');await records(p);await card(p,'mastery').locator('svg').waitFor({state:'visible'});assert.equal(await card(p,'mastery').locator('img').count(),0);assert.ok((await read(p)).badges.mastery);
 });
 await run('B10','teacher exam reset retains badges, practice reset removes only target',async p=>{
  await fixture(p,3,50);const before=await read(p);assert.ok(before.badges.learning);await click(L(p,'versionLabel'));await wait(p,'appInfoOverlay');await click(L(p,'appInfoCreator'));await wait(p,'resetOverlay');
  for(const scope of ['exam','practice']){await click(p.locator('[data-reset-scope="'+scope+'"]'));await wait(p,'resetConfirmOverlay');await click(L(p,'resetExecute'));await p.waitForFunction(scope=>document.getElementById('resetStatus').textContent.includes(scope==='exam'?'検定の記録を初期化しました':'問題演習の記録を初期化しました'),scope);const d=await read(p);assert.deepEqual(d.badges,scope==='exam'?before.badges:noBadges);}
  assert.equal(await p.evaluate(k=>localStorage.getItem(k),other),'{"marker":"do-not-change"}');assert.equal(await p.evaluate(()=>localStorage.getItem('mathlab_number')),'9999');
 });
 await run('B11','exam not awarded and previous badge retained; abort no writes except streak',async p=>{
  await fixture(p,1,99,{badges:noBadges});const before=await read(p);await menu(p,'検定に挑戦');await click(L(p,'judgeDerivationButton'));await p.waitForFunction(()=>document.querySelector('#practiceScreen .question-label').textContent.includes('第 1 問'));await noAward(p);await click(L(p,'backControlButton'));await wait(p,'examAbortDialog');await click(p.getByRole('button',{name:'中断する',exact:true}));assert.deepEqual((await read(p)).badges,before.badges);
 });
 await run('B12','mid-stage proficiency normal OK, existing date unchanged, no duplicate notification',async p=>{
  await fixture(p,4,49,{badges:{learning:earned(200),proficiency:null,mastery:null}});const q=await question(p,49);await submit(p,q.answer);await wait(p,'badgeAwardDialog');assert.match(await L(p,'badgeAwardTitle').innerText(),/習熟バッジ獲得/);assert.equal(await L(p,'badgeAwardNextStage').count(),0);assert.ok(await L(p,'badgeAwardOK').isEnabled());await p.keyboard.press('Enter');await noAward(p);const d=await read(p);assert.equal(d.badges.proficiency.starCount,350);assert.deepEqual(d.badges.learning,earned(200));await p.reload();await wait(p,'appTitle');await noAward(p);assert.deepEqual((await read(p)).badges,d.badges);
 },{s2:true});
 await run('B13','combined next stage advances once, badge persists, no second dialog',async p=>{
  await fixture(p,1,99,{badges:noBadges});const q=await question(p,99);await submit(p,q.answer);await wait(p,'badgeAwardDialog');const b=(await read(p)).badges;assert.equal(await L(p,'badgeAwardDialog').getAttribute('data-combined-stage'),'1');await click(L(p,'badgeAwardNextStage'));await wait(p,'selectionScreen');assert.equal((await read(p)).round.currentRound.roundNumber,2);assert.deepEqual((await read(p)).badges,b);assert.equal(await L(p,'stageAdvanceDialog').isVisible(),false);await noAward(p);assert.equal((await read(p)).round.roundRecords.length,1);
 });
 await run('B14','badges never award on incorrect or valid intermediate; progress unchanged',async p=>{
  await fixture(p,1,99,{badges:noBadges});const q=await question(p,99);await submit(p,'999999');await noAward(p);assert.deepEqual((await read(p)).badges,noBadges);const mid=await p.evaluate(q=>window.MathLabMaterial.getIntermediateExpression(q),q);if(mid){await submit(p,mid);await noAward(p);assert.deepEqual((await read(p)).badges,noBadges);} 
 });
 await run('B15','read exception protects stored record and reports failure; no acquisition',async p=>{
  await fixture(p,1,99,{badges:noBadges});const before=await raw(p);await p.context().addInitScript(k=>{const original=Storage.prototype.getItem;Storage.prototype.getItem=function(key){if(key===k)throw Error('test read exception');return original.call(this,key);};},K);await p.reload();await wait(p,'learningSaveFailureDialog');await noAward(p);assert.equal(await p.evaluate(k=>Object.getOwnPropertyDescriptor(Storage.prototype,k)?.value??localStorage[k],K),before);
 });
 await run('B16','mastery selection action restores exercise list and no permanent badge on start or practice',async p=>{
  await fixture(p,5,99,{badges:{learning:earned(100),proficiency:earned(300),mastery:null}});assert.equal(await L(p,'recordBadges').isVisible(),false);const q=await question(p,99);assert.equal(await L(p,'recordBadges').isVisible(),false);await submit(p,q.answer);await wait(p,'badgeAwardDialog');const d=await read(p);assert.equal(d.badges.mastery.starCount,500);await click(L(p,'badgeAwardSelection'));await wait(p,'selectionScreen');assert.equal(await L(p,'recordBadges').isVisible(),false);assert.equal(await L(p,'stageAdvanceDialog').isVisible(),false);await noAward(p);
 });
}finally{await browser.close();fs.writeFileSync(path.join(OUT,'badge-browser-results.json'),JSON.stringify({engine:ENGINE,device:DEVICE,results},null,2));console.log('TOTAL',results.filter(x=>x.status==='PASS').length,'/',results.length);if(results.length!==16||results.some(r=>r.status!=='PASS'))process.exitCode=1;}
