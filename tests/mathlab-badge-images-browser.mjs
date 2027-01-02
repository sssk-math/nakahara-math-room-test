import {chromium,webkit} from 'playwright';
import assert from 'node:assert/strict';import fs from 'node:fs';import crypto from 'node:crypto';import path from 'node:path';
const BASE=(process.env.BASE_URL||'http://127.0.0.1:4173').replace(/\/$/,'');
const ENGINE=process.env.MATHLAB_ENGINE||'chromium',DEVICE=process.env.MATHLAB_DEVICE||'desktop',tablet=DEVICE==='tablet';
const OUT=process.env.MATHLAB_ARTIFACT_DIR||'artifacts/mathlab-badge-images-browser';fs.mkdirSync(OUT,{recursive:true});
const browser=await ({chromium,webkit}[ENGINE]).launch({headless:true,...(ENGINE==='chromium'&&process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']}: {})});
const ID='112102',K='mathlab_test_'+ID,other='mathlab_test_112103',results=[],imageEvidence=[];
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
const kindLabels={learning:'修了',proficiency:'習熟',mastery:'制覇'};
async function verifyImage(p,container,kind,screen){
 const img=container.locator('img');await img.waitFor({state:'visible'});
 await img.evaluate(async x=>{await x.decode();});
 const evidence=await img.evaluate(x=>{
  const rect=x.getBoundingClientRect(),parent=x.parentElement.getBoundingClientRect(),canvas=document.createElement('canvas');
  canvas.width=x.naturalWidth;canvas.height=x.naturalHeight;const ctx=canvas.getContext('2d',{willReadFrequently:true});ctx.drawImage(x,0,0);
  const data=ctx.getImageData(0,0,canvas.width,canvas.height).data;
  let zero=0,partial=0,opaque=0;const histogram=new Array(256).fill(0);
  for(let i=3;i<data.length;i+=4){const a=data[i];histogram[a]++;if(a===0)zero++;else if(a===255)opaque++;else partial++;}
  const fallback=[...x.parentElement.querySelectorAll('svg')].some(s=>!s.hidden&&!s.hasAttribute('hidden')&&getComputedStyle(s).display!=='none'&&s.getBoundingClientRect().width>0);
  return {src:x.currentSrc||x.src,complete:x.complete,naturalWidth:x.naturalWidth,naturalHeight:x.naturalHeight,rendered:{width:rect.width,height:rect.height,x:rect.x,y:rect.y},parent:{width:parent.width,height:parent.height,x:parent.x,y:parent.y},objectFit:getComputedStyle(x).objectFit,fallback,alpha:{zero,partial,opaque,histogram,total:canvas.width*canvas.height}};
 });
 const expected=fs.readFileSync(new URL('../mathlab/images/badges/'+kind+'.png',import.meta.url));const fetched=await p.request.get(evidence.src);assert.equal(fetched.status(),200);
 evidence.sha256=crypto.createHash('sha256').update(await fetched.body()).digest('hex');
 evidence.expectedSha256=crypto.createHash('sha256').update(expected).digest('hex');
 evidence.kind=kind;evidence.screen=screen;evidence.transparency=evidence.alpha.zero>0?'PASS':'FAIL';
 imageEvidence.push(evidence);
 assert.equal(evidence.src,BASE+'/mathlab/images/badges/'+kind+'.png');assert.equal(evidence.sha256,evidence.expectedSha256);
 assert.equal(evidence.naturalWidth,650);assert.equal(evidence.naturalHeight,650);assert.equal(evidence.alpha.total,650*650);assert.equal(evidence.alpha.zero+evidence.alpha.partial+evidence.alpha.opaque,evidence.alpha.total);
 assert.equal(evidence.complete,true);assert.equal(evidence.fallback,false);assert.ok(evidence.rendered.width>0&&evidence.rendered.height>0);assert.ok(Math.abs(evidence.rendered.width/evidence.rendered.height-1)<0.03);
 assert.ok(evidence.rendered.x>=evidence.parent.x-1&&evidence.rendered.y>=evidence.parent.y-1);
 assert.ok(evidence.rendered.x+evidence.rendered.width<=evidence.parent.x+evidence.parent.width+1&&evidence.rendered.y+evidence.rendered.height<=evidence.parent.y+evidence.parent.height+1);
 console.log('IMAGE',JSON.stringify({kind,screen,sha256:evidence.sha256,zero:evidence.alpha.zero,partial:evidence.alpha.partial,opaque:evidence.alpha.opaque,transparency:evidence.transparency}));
 return evidence;
}
try{
 for(const [kind,stage,initial] of [['learning',1,noBadges],['proficiency',3,{learning:earned(100),proficiency:null,mastery:null}],['mastery',5,{learning:earned(100),proficiency:earned(300),mastery:null}]]){
  await run('IMG-'+kind,kind+' real PNG: award, records, and platform',async p=>{
   await fixture(p,stage,99,{badges:initial});const q=await question(p,99);await submit(p,q.answer);await wait(p,'badgeAwardDialog');
   const dialog=L(p,'badgeAwardDialog');assert.equal(await dialog.getAttribute('data-badge'),kind);assert.match(await L(p,'badgeAwardTitle').innerText(),new RegExp(kindLabels[kind]+'バッジ獲得'));
   // Dialog has entrance animation; wait for stable measured dimensions.
   await dialog.evaluate(async e=>{await Promise.all(e.getAnimations().map(a=>a.finished.catch(()=>{})));});
   const aw=await verifyImage(p,dialog.locator('.material-badge-icon'),kind,'notification');
   assert.ok(Math.abs(aw.rendered.width-aw.rendered.height)<2);assert.ok(aw.rendered.width>=100);
   await p.screenshot({path:path.join(OUT,kind+'-notification.png')});
   if(kind==='mastery')await click(L(p,'badgeAwardRecords'));else{assert.equal(await L(p,'badgeAwardOK').count(),0);await click(L(p,'badgeAwardNextStage'));await wait(p,'selectionScreen');await direct(p);await records(p);}
   await wait(p,'recordBadges');
   const rec=await verifyImage(p,card(p,kind).locator('.material-badge-icon'),kind,'records');
   const boxes=await Promise.all(['learning','proficiency','mastery'].map(k=>card(p,k).boundingBox()));
   assert.ok(boxes.every(b=>Math.abs(b.y-boxes[0].y)<2&&Math.abs(b.width-boxes[0].width)<2));assert.ok(boxes[0].x<boxes[1].x&&boxes[1].x<boxes[2].x);
   assert.ok(rec.rendered.width>0);await p.screenshot({path:path.join(OUT,kind+'-records.png')});
   await list(p);const r=room(p,ID),badge=r.locator('.material-badge');await badge.waitFor();assert.equal(await badge.count(),1);assert.equal(await badge.getAttribute('data-badge-kind'),kind);
   const li=await verifyImage(p,badge,kind,'platform');const rb=await r.boundingBox();assert.ok(Math.abs(li.rendered.height/rb.height-.3)<.025);assert.match(await r.innerText(),/入室/);
   await p.screenshot({path:path.join(OUT,kind+'-platform.png')});
   // All three surfaces genuinely use the same server bytes and canvas pixels.
   assert.deepEqual(aw.alpha,rec.alpha);assert.deepEqual(aw.alpha,li.alpha);
  });
 }
}finally{
 await browser.close();
 const display={passed:results.filter(x=>x.status==='PASS').length,total:3,surfacesChecked:imageEvidence.length};
 const transparency={passed:imageEvidence.filter(x=>x.transparency==='PASS').length,failed:imageEvidence.filter(x=>x.transparency==='FAIL').length,total:imageEvidence.length,criterion:'at least one pixel has alpha=0; partial and opaque independently counted'};
 fs.writeFileSync(path.join(OUT,'badge-image-browser-results.json'),JSON.stringify({engine:ENGINE,device:DEVICE,display,transparency,results,images:imageEvidence},null,2));
 console.log('TOTAL_DISPLAY',JSON.stringify(display));console.log('TOTAL_TRANSPARENCY',JSON.stringify(transparency));
 if(display.passed!==3||display.surfacesChecked!==9)process.exitCode=1;
}
