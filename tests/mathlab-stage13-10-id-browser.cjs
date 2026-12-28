#!/usr/bin/env node
'use strict';
// Independent Phase 13-10 §5/§8 product-path verification. No product fixture
// overrides; one localhost origin, disposable contexts, real native storage,
// teacher/nonteacher controls, real formal generated practice fixtures.
// Synthetic composition event is explicitly distinct from hardware IME.
const assert=require('node:assert/strict'), fs=require('node:fs'), path=require('node:path'), http=require('node:http'), vm=require('node:vm'), crypto=require('node:crypto');
const {chromium,webkit}=require('playwright');
const root=path.resolve(__dirname,'../mathlab');
const schema=require(path.join(root,'mathlab_storage_schema.js'));
const report={scope:'actual product Chromium/WebKit; localhost test-only isolated native IndexedDB/LocalStorage; synthetic keyboard composition event (not physical IME); 1013/0201 special student roles and confirmed ID editing',files:{},browsers:{},cases:[]};
for(const file of ['index.html','mathlab.html','mathlab_access.js','mathlab_engine.js','mathlab_storage_schema.js','112101_mathlab.js'])report.files[file]=crypto.createHash('sha256').update(fs.readFileSync(path.join(root,file))).digest('hex');
const server=http.createServer((req,res)=>{
 const rel=new URL(req.url,'http://localhost').pathname.replace(/^\/mathlab\//,'');
 const f=path.resolve(root,rel);
 if(!f.startsWith(root+path.sep))return res.writeHead(404).end();
 fs.readFile(f,(e,b)=>{if(e)return res.writeHead(404).end();res.writeHead(200,{'Content-Type':({'.html':'text/html; charset=UTF-8','.js':'text/javascript; charset=UTF-8','.css':'text/css; charset=UTF-8','.svg':'image/svg+xml','.png':'image/png'})[path.extname(f)]||'application/octet-stream','Cache-Control':'no-store'});res.end(b)});
});
const validError='メンバーIDが正しくありません。入力内容を確認してください。';
const ids=['1013','0201'], cases=[];
const def=(id,title,fn)=>cases.push({id,title,fn});
let base;
const index=()=>base+'/mathlab/index.html', direct=id=>base+'/mathlab/mathlab.html?material='+id;
const vis=(p,s)=>p.locator(s).waitFor({state:'visible'}), hidden=(p,s)=>p.locator(s).waitFor({state:'hidden'});
const click=(p,s)=>p.locator(s).click();
const focus=async(p,id)=>assert.equal(await p.evaluate(()=>document.activeElement?.id),id);
const snap=p=>p.evaluate(()=>Object.fromEntries(Object.keys(localStorage).sort().map(k=>[k,localStorage.getItem(k)])));
const readId=p=>p.evaluate(()=>localStorage.getItem('mathlab_number'));
const room=(p,id)=>p.locator('.room').filter({has:p.locator('.number',{hasText:id})});
const list=async p=>{await click(p,'[data-grade="1"]');await click(p,'[data-unit="112"]');await vis(p,'#materialView');await p.waitForFunction(()=>Array.from(document.querySelectorAll('#materialView .room')).some(x=>x.classList.contains('locked')||x.hasAttribute('href')));};
const settings=async p=>{await click(p,'#settings');await vis(p,'#settingsScreen')};
const dialog=async p=>{await click(p,'#settingsStudentNoDisplay');await vis(p,'#memberIdConfirm');assert.equal(await p.locator('#memberIdConfirm h2').innerText(),'メンバーIDを変更しますか？');await focus(p,'memberIdConfirmCancel')};
const edit=async p=>{await dialog(p);await click(p,'#memberIdConfirmAccept');await hidden(p,'#memberIdConfirm');await vis(p,'#settingsStudentNo');await focus(p,'settingsStudentNo')};
const profile=(id,name='検証専用',hand='left')=>({...id?{mathlab_number:id}:{},mathlab_nickname:name,mathlab_handedness:hand,mathlab_112101:'isolated-production-key-sentinel',mathlab_test_112204:'isolated-record-sentinel',unrelated:'must preserve'});
let generated={};
async function prepRounds(){const s=vm.createContext({console,structuredClone,crypto:crypto.webcrypto,performance,setTimeout,clearTimeout});s.window=s;for(const f of ['mathlab_engine.js','112101_mathlab.js'])vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),s);for(const n of [1,2]){const x=await vm.runInContext('MathLABEngine.generateRound({roundNumber:'+n+'},MathLabMaterial)',s);assert.equal(x.ok,true,JSON.stringify(x));generated[n]=JSON.parse(JSON.stringify(x.set));}}
function fixture({round=1,stars=80,clear=100}={}){
 const s=generated[round],r=schema.newRecord({materialId:'112101'}),q=s.questions,order=q.map(x=>'q'+String(x.number).padStart(3,'0'));
 r.round.currentRound={roundNumber:round,questions:Object.fromEntries(q.map((x,i)=>[order[i],x])),questionOrder:order,progress:Object.fromEntries(order.slice(0,clear).map((k,i)=>[k,{hasFirstAttemptMistake:i>=stars,isCleared:true,latestClearNoMiss:i<stars}])),currentQuestionIndex:0,noMissClearCount:stars,clearCount:clear-stars,generationVersion:s.generationVersion,problemSetId:s.problemSetId,seed:s.seed,plan:s.plan};
 for(let n=1;n<round;n++)r.round.roundRecords.push({roundNumber:n,noMissClearCount:100,clearCount:0,completedAt:'2026-12-27T00:00:00Z'});
 if(stars===100&&clear===100)r.round.currentRound.completedAt='2026-12-27T00:00:00Z';
 r.practice.problems=Object.fromEntries(order.slice(0,clear).map((k,i)=>[round+':'+k,{status:i<stars?'noMissClear':'clear'}]));r.practice.totalCorrect=(round-1)*100+clear;r.practice.totalIncorrect=clear-stars;
 const raw=JSON.stringify(r);const v=schema.inspect(raw,{materialId:'112101',generationVersion:s.generationVersion,problemSetId:s.problemSetId});assert.equal(v.practice.writable,true,JSON.stringify(v.issues));assert.equal(v.exam.writable,true,JSON.stringify(v.issues));return raw;
}
async function page(c,seed={},fault=false){const p=await c.newPage();p.setDefaultTimeout(12000);await p.addInitScript(({seed,fault})=>{
 if(!sessionStorage.getItem('stage1310-id-initialized')){for(const [k,v] of Object.entries(seed))localStorage.setItem(k,v);sessionStorage.setItem('stage1310-id-initialized','1');}
 if(fault){const set=Storage.prototype.setItem;window.__profileFault=false;Storage.prototype.setItem=function(k,v){if(window.__profileFault&&k==='mathlab_number'){throw new DOMException('isolated ID write failure','QuotaExceededError')}return set.apply(this,arguments)}}
},{seed,fault});return p;}
for(const id of ids){
 def('ID-REG-'+id,'initial registration exact digits and optional nickname, no special teacher designation',async c=>{
   const p=await page(c,profile(null,''));await p.goto(index());await vis(p,'#registration');await p.locator('#studentNo').fill(id);await p.locator('#nickname').fill('');await click(p,'#regForm button[type=submit]');await hidden(p,'#registration');assert.equal(await readId(p),id);assert.equal((await snap(p)).mathlab_nickname,'');assert.deepEqual(await p.evaluate(()=>[1,2,3].map(n=>canEnterGrade(n))),[true,true,true]);
   // closeReg starts asynchronous refreshRooms; await the first usable grade
   // screen, then keep the original visible pending-label and disabled checks.
   await vis(p,'#gradeView');
   await p.waitForFunction(()=>{const main=document.querySelector('main');return main&&!main.inert&&getComputedStyle(main).visibility==='visible';});
   for(const grade of [2,3]){const b=p.locator('[data-grade="'+grade+'"]');await b.waitFor({state:'visible'});assert.equal(await b.isDisabled(),true);assert.equal(await b.getAttribute('data-state'),'pending');assert.match(await b.innerText(),/準備中/)}
   await settings(p);assert.equal(await p.locator('#settingsStudentNoDisplay').innerText(),id);assert.equal(await p.locator('#settingsNickname').isDisabled(),false);await click(p,'#settingsCancel');
   await list(p);assert.match(await room(p,'112102').innerText(),/施錠中/);assert.equal(await room(p,'112205').getAttribute('aria-disabled'),'true');
   await p.goto(direct('112101'));await vis(p,'#appTitle');assert.equal(await p.locator('#studentDisplay .line1').innerText(),id);assert.doesNotMatch(await p.locator('#studentDisplay .line2').innerText(),/MathLAB MASTER/);
   await click(p,'#versionLabel');await click(p,'#appInfoCreator');assert.equal(await p.locator('#resetOverlay').isVisible(),false);
   await p.goto(direct('112102'));await vis(p,'#directAccess');assert.equal(await p.locator('#appTitle').isVisible(),false);
   return {gradePolicy:[1,2,3],pendingGradesNotOpened:true,exactStored:id,notTeacher:true};
 });
 for(const [clear,stars,allowed] of [[99,80,false],[100,79,false],[100,80,true]])def('ID-EXAM-'+id+'-'+clear+'-'+stars,'real formal 112101 exam qualification boundary (no teacher picker)',async c=>{
   const raw=fixture({clear,stars}),p=await page(c,{...profile(id),mathlab_test_112101:raw});await p.goto(direct('112101'));await vis(p,'#appTitle');const before=await snap(p);await click(p,'[data-menu="検定に挑戦"]');
   if(allowed){await p.waitForFunction(()=>document.querySelector('#practiceScreen')?.dataset.examState==='entry');assert.match(await p.locator('#practiceScreen .question-label').innerText(),/前期/);}
   else{await vis(p,'#examEligibilityDialog');assert.match(await p.locator('#examEligibilityDialog').innerText(),/100/);assert.match(await p.locator('#examEligibilityDialog').innerText(),/80/);}
   assert.equal(await p.locator('#examTeacherPhaseDialog').isVisible(),false);assert.deepEqual(await snap(p),before);return {clear,stars,allowed,teacherSelection:false};
 });
 def('ID-PREREQ-'+id,'formal stage2 completion unlocks normal prerequisite, not teacher exception',async c=>{
   const raw=fixture({round:2,stars:80,clear:100}),p=await page(c,{...profile(id),mathlab_test_112101:raw});await p.goto(index());await list(p);await p.waitForFunction(()=>Array.from(document.querySelectorAll('a.room[href]')).some(a=>a.href.includes('112102')));
   await room(p,'112102').click();await vis(p,'#appTitle');assert.equal(await p.locator('#studentDisplay .line1').innerText(),id);assert.equal((await snap(p)).mathlab_test_112101,raw);return {prerequisite:'112101 S1/S2 clear, S2 stars>=80'};
 });
}
for(const [id,grades,teacher] of [['1234',[true,false,false],false],['2315',[true,true,false],false],['3315',[true,true,true],false],['6113',[true,false,false],false],['9999',[true,true,true],true]])def('ID-OLD-'+id,'existing ID eligibility and real teacher permission regression',async c=>{
 const p=await page(c,profile(id));await p.goto(index());await vis(p,'#gradeView');assert.deepEqual(await p.evaluate(()=>[1,2,3].map(n=>canEnterGrade(n))),grades);await list(p);if(teacher)await p.waitForFunction(()=>document.querySelectorAll('a.room[href]').length===8);else assert.match(await room(p,'112102').innerText(),/施錠中/);
 await p.goto(direct('112101'));await vis(p,'#appTitle');await click(p,'#versionLabel');await click(p,'#appInfoCreator');assert.equal(await p.locator('#resetOverlay').isVisible(),teacher);return {grades,teacher};
});
for(const id of ['0000','0202','1000','1601','1136','6114','9998','abcd',''])def('ID-INVALID-REG-'+(id||'empty'),'invalid initial registration exact neutral error',async c=>{
 const p=await page(c,profile(null,''));await p.goto(index());await vis(p,'#registration');const before=await snap(p);await p.locator('#studentNo').fill(id);await click(p,'#regForm button[type=submit]');assert.equal(await p.locator('#error').innerText(),validError);assert.deepEqual(await snap(p),before);assert.equal(await p.locator('#registration').isVisible(),true);return {id,error:validError};
});
for(const key of ['Escape','Backspace','Enter'])def('ID-CANCEL-'+key,'default Cancel, left/right, close and restore focus/plain display without save',async c=>{
 const p=await page(c,profile('1013'));await p.goto(index());await settings(p);const before=await snap(p);assert.equal(await p.locator('#settingsStudentNoDisplay').innerText(),'1013');await dialog(p);
 await p.keyboard.press('ArrowRight');await focus(p,'memberIdConfirmAccept');await p.keyboard.press('ArrowLeft');await focus(p,'memberIdConfirmCancel');await p.keyboard.press(key);await hidden(p,'#memberIdConfirm');await focus(p,'settingsStudentNoDisplay');assert.equal(await p.locator('#settingsStudentNo').isDisabled(),true);assert.equal(await p.locator('#settingsStudentNoDisplay').innerText(),'1013');assert.deepEqual(await snap(p),before);return {key};
});
def('ID-REPEAT-CANCEL','held Enter on default Cancel cannot reopen confirmation or submit settings',async c=>{
 const p=await page(c,profile('0201'));await p.goto(index());await settings(p);const before=await snap(p);await dialog(p);await p.keyboard.down('Enter');await hidden(p,'#memberIdConfirm');await p.keyboard.down('Enter');await p.keyboard.down('Enter');await p.keyboard.up('Enter');await p.waitForTimeout(150);assert.equal(await p.locator('#memberIdConfirm').isVisible(),false);assert.equal(await p.locator('#settingsStudentNo').isDisabled(),true);await focus(p,'settingsStudentNoDisplay');assert.deepEqual(await snap(p),before);
});
def('ID-REPEAT-ACCEPT','held Enter authorizes editing only, repeated event never saves changed candidate',async c=>{
 const p=await page(c,profile('1013'));await p.goto(index());await settings(p);const before=await snap(p);await dialog(p);await p.keyboard.press('ArrowRight');await focus(p,'memberIdConfirmAccept');await p.keyboard.down('Enter');await hidden(p,'#memberIdConfirm');await vis(p,'#settingsStudentNo');await focus(p,'settingsStudentNo');await p.locator('#settingsStudentNo').fill('0201');await p.keyboard.down('Enter');await p.keyboard.down('Enter');await p.keyboard.up('Enter');await p.waitForTimeout(200);
 assert.deepEqual(await snap(p),before);assert.equal(await p.locator('#settingsScreen').isVisible(),true);assert.equal(await p.locator('#settingsStudentNo').inputValue(),'0201');
 await click(p,'#settingsForm button[type=submit]');await hidden(p,'#settingsScreen');assert.deepEqual(await snap(p),{...before,mathlab_number:'0201'});return {explicitSaveOnly:true};
});
def('ID-COMPOSE','synthetic IME Enter does not activate confirmation or submit edited ID',async c=>{
 const p=await page(c,profile('1013'));await p.goto(index());await settings(p);const before=await snap(p);await dialog(p);await p.keyboard.press('ArrowRight');
 const composition=()=>p.evaluate(()=>{const e=new KeyboardEvent('keydown',{key:'Enter',code:'Enter',isComposing:true,bubbles:true,cancelable:true});document.activeElement.dispatchEvent(e);return {defaultPrevented:e.defaultPrevented,isComposing:e.isComposing}});
 assert.deepEqual(await composition(),{defaultPrevented:true,isComposing:true});assert.equal(await p.locator('#memberIdConfirm').isVisible(),true);await focus(p,'memberIdConfirmAccept');assert.deepEqual(await snap(p),before);
 await p.keyboard.press('Enter');await hidden(p,'#memberIdConfirm');await p.locator('#settingsStudentNo').fill('0201');assert.deepEqual(await composition(),{defaultPrevented:true,isComposing:true});await p.waitForTimeout(100);assert.equal(await p.locator('#settingsScreen').isVisible(),true);assert.deepEqual(await snap(p),before);return {syntheticComposition:true,physicalIME:false};
});
def('ID-CANCEL-SETTINGS','accept/modify editor then settings Cancel leaves exact all keys unchanged',async c=>{
 const p=await page(c,profile('0201'));await p.goto(index());await settings(p);const before=await snap(p);await edit(p);await p.locator('#settingsStudentNo').fill('1013');await click(p,'#settingsCancel');await hidden(p,'#settingsScreen');assert.deepEqual(await snap(p),before);await settings(p);assert.equal(await p.locator('#settingsStudentNoDisplay').innerText(),'0201');assert.equal(await p.locator('#settingsStudentNo').isDisabled(),true);
});
def('ID-INVALID-EDIT','settings invalid ID exact neutral error and no record modification',async c=>{
 const p=await page(c,profile('1013'));await p.goto(index());await settings(p);const before=await snap(p);await edit(p);
 for(const id of ['0202','9998','1000','6114','abcd','']){await p.locator('#settingsStudentNo').fill(id);await click(p,'#settingsForm button[type=submit]');assert.equal(await p.locator('#settingsError').innerText(),validError,id);assert.deepEqual(await snap(p),before,id);}
});
def('ID-WRITE-FAIL','native storage write fault leaves unchanged old ID/profile/learning records and no success',async c=>{
 const p=await page(c,profile('1013'),true);await p.goto(index());await settings(p);const before=await snap(p);await edit(p);await p.locator('#settingsStudentNo').fill('0201');await p.evaluate(()=>{window.__profileFault=true});await click(p,'#settingsForm button[type=submit]');await p.waitForFunction(()=>document.querySelector('#settingsError')?.textContent.includes('保存'));assert.equal(await p.locator('#settingsScreen').isVisible(),true);assert.deepEqual(await snap(p),before);return {message:await p.locator('#settingsError').innerText()};
});
def('ID-TEACHER-STUDENT','material exit to platform edit, teacher→special student revokes room/reset access and commits only explicit save',async c=>{
 const p=await page(c,profile('9999','MathLAB MASTER'));await p.goto(direct('112102'));await vis(p,'#appTitle');assert.equal(await p.locator('#settings').count(),0);
 await click(p,'#exitRoom');await vis(p,'#materialView');await click(p,'#backUnit');await click(p,'#backGrade');await vis(p,'#gradeView');await settings(p);const before=await snap(p);await edit(p);await p.locator('#settingsStudentNo').fill('0201');assert.deepEqual(await snap(p),before);await click(p,'#settingsForm button[type=submit]');await hidden(p,'#settingsScreen');assert.deepEqual(await snap(p),{...before,mathlab_number:'0201',mathlab_nickname:''});
 await list(p);assert.match(await room(p,'112102').innerText(),/施錠中/);await p.goto(direct('112102'));await vis(p,'#directAccess');await p.goto(direct('112101'));await vis(p,'#appTitle');assert.equal(await p.locator('#studentDisplay .line1').innerText(),'0201');await click(p,'#versionLabel');await click(p,'#appInfoCreator');assert.equal(await p.locator('#resetOverlay').isVisible(),false);
});
(async()=>{try{
 await prepRounds();await new Promise((ok,bad)=>server.listen(0,'127.0.0.1',ok).once('error',bad));base='http://127.0.0.1:'+server.address().port;
 for(const [name,engine] of Object.entries({chromium,webkit})){
  if(process.env.BROWSER&&process.env.BROWSER!==name)continue;
  let browser;try{
   browser=await engine.launch({headless:true,...(name==='chromium'?{args:['--no-sandbox'],...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{})}:{})});
   report.browsers[name]=browser.version();
   for(const t of cases){if(process.env.ID_FILTER&&!new RegExp(process.env.ID_FILTER).test(t.id))continue;const start=Date.now(),ctx=await browser.newContext({viewport:{width:960,height:640},...(name==='webkit'?{hasTouch:true,deviceScaleFactor:2}:{})});
    try{await ctx.route('**/*',route=>route.request().url().startsWith(base)?route.continue():route.abort());const observed=await t.fn(ctx);report.cases.push({browser:name,id:t.id,title:t.title,pass:true,elapsedMs:Date.now()-start,observed});console.log('PASS',name,t.id);}
    catch(e){report.cases.push({browser:name,id:t.id,title:t.title,pass:false,elapsedMs:Date.now()-start,error:e.stack||String(e)});console.error('FAIL',name,t.id,e.message);}finally{await ctx.close();}
   }
  }catch(e){report.cases.push({browser:name,id:'BROWSER-LAUNCH',pass:false,error:e.stack||String(e)});console.error('FAIL',name,e.message)}finally{if(browser)await browser.close();}
 }
 }catch(e){report.cases.push({id:'FATAL',pass:false,error:e.stack||String(e)});console.error(e)}finally{await new Promise(ok=>server.close(ok));const i=process.argv.indexOf('--json');if(i>=0)fs.writeFileSync(process.argv[i+1],JSON.stringify(report,null,2));const f=report.cases.filter(x=>!x.pass);console.log(JSON.stringify({cases:report.cases.length,passed:report.cases.filter(x=>x.pass).length,failed:f.length}));if(f.length||!report.cases.length)process.exitCode=1;}
})();
