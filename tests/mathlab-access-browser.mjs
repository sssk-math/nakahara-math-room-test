import assert from 'node:assert/strict';
import {chromium} from 'playwright';
const base=process.env.BASE_URL||'http://127.0.0.1:4173';
const index=base+'/mathlab/index.html', direct=id=>base+'/mathlab/mathlab.html?material='+id;
const browser=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{})});
const room=(p,id)=>p.locator('.room').filter({has:p.locator('.number',{hasText:id})});
const visible=async(p,s)=>p.locator(s).waitFor({state:'visible'});
const enter112=async p=>{await p.locator('[data-grade="1"]').click();await p.locator('[data-unit="112"]').click();await visible(p,'#materialView')};
const list=async p=>{await p.goto(index);await visible(p,'main');await enter112(p)};
const title=async p=>visible(p,'#appTitle');
const locked=async p=>visible(p,'#directAccess');
async function seed(p){await p.evaluate(()=>{const questionOrder=Array.from({length:100},(_,i)=>'q'+String(i+1).padStart(3,'0'));localStorage.setItem('mathlab_test_112101',JSON.stringify({round:{currentRound:{roundNumber:2,questionOrder,questions:Object.fromEntries(questionOrder.map(k=>[k,{}])),progress:Object.fromEntries(questionOrder.map((k,i)=>[k,{isCleared:true,latestClearNoMiss:i<80,hasFirstAttemptMistake:i>=80}]))}}}));});}
async function fixedClose(p,details,close){const d=p.locator(details),b=p.locator(close);await b.waitFor({state:'visible'});const before=await b.boundingBox();assert.ok(before);const geometry=await b.evaluate(e=>{const r=e.getBoundingClientRect(),a=e.parentElement.getBoundingClientRect();return r.top>=a.top&&r.bottom<=a.bottom&&r.bottom<=innerHeight});assert.ok(geometry,'close button must fit inside panel and viewport');await d.evaluate(e=>{e.scrollTop=e.scrollHeight});const after=await b.boundingBox();assert.ok(Math.abs(before.y-after.y)<1,'close button must remain fixed');assert.equal(await d.evaluate(e=>getComputedStyle(e).overflowY),'auto');}
const cases=[
 ['grade and unit navigation','1234',async p=>{await p.goto(index);await visible(p,'#gradeView');for(const g of [2,3]){const b=p.locator('[data-grade="'+g+'"]');assert.equal(await b.isDisabled(),true);assert.match(await b.innerText(),/準備中/)} await p.locator('[data-grade="1"]').click();for(const [id,n] of [['112',17],['122',9],['132',9]]){await p.locator('[data-unit="'+id+'"]').click();const pane=p.locator('[data-series="'+id+'"]');await pane.waitFor({state:'visible'});assert.equal(await pane.locator('.room').count(),n);if(id!=='112')assert.equal(await pane.locator('.room.disabled[aria-disabled="true"]').count(),n);await p.locator('#backUnit').click();}assert.equal(await p.locator('#materialView .room').count(),35);assert.equal(await p.locator('#unitChoices .room').count(),7);assert.equal(await p.locator('#unitChoices button[data-state="pending"][aria-disabled="true"]').count(),4);assert.equal(await p.locator('#unitChoices .room[data-state="open"]').count(),3);await p.locator('#backGrade').click();await visible(p,'#gradeView')}],
 ['registration',null,async p=>{await p.goto(index);await visible(p,'#registration')}],
 ['register',null,async p=>{await p.goto(index);await visible(p,'#registration');await p.locator('#studentNo').fill('1234');await p.locator('#regForm button[type=submit]').click();await visible(p,'main')}],
 ['registered','1234',async p=>{await list(p);assert.equal(await p.locator('#registration').isVisible(),false);await p.waitForFunction(()=>/^ver\.\d+\.\d+$/.test(document.getElementById('platformVersion').textContent));const version=await p.locator('#platformVersion').innerText();await p.goto(direct('112101'));await title(p);assert.equal(await p.locator('#versionLabel').innerText(),version)}],
 ['open room','1234',async p=>{await list(p);await room(p,'112101').click();await title(p)}],
 ['locked room','1234',async p=>{await list(p);assert.match(await room(p,'112102').getAttribute('class'),/locked/);assert.match(await room(p,'112102').innerText(),/施錠中/);assert.ok(await room(p,'112102').locator('svg path').count())}],
 ['condition dialog','1234',async p=>{await list(p);await room(p,'112102').click();await visible(p,'#accessDialog')}],
 ['condition details','1234',async p=>{await list(p);await room(p,'112102').click();await visible(p,'#accessDialog');await fixedClose(p,'#accessDetails','#accessClose');const t=await p.locator('#accessDetails').innerText();for(const x of ['112101','ステージ1','ステージ2','クリアまであと100問','★クリアまであと80問'])assert.ok(t.includes(x),x)}],
 ['preparing','1234',async p=>{await list(p);assert.equal(await room(p,'112205').getAttribute('aria-disabled'),'true');assert.equal(await room(p,'112205').getAttribute('href'),null)}],
 ['unregistered direct',null,async p=>{await p.goto(direct('112102'));await p.waitForURL('**/mathlab/index.html');await visible(p,'#registration')}],
 ['locked direct','1234',async p=>{await p.goto(direct('112102'));await locked(p);await fixedClose(p,'#directAccessDetails','#directAccessClose');assert.equal(await p.locator('#appTitle').isVisible(),false)}],
 ['allowed direct','1234',async p=>{await p.goto(direct('112101'));await title(p)}],
 ['unlock','1234',async p=>{await list(p);await seed(p);await p.reload();await visible(p,'main');await enter112(p);assert.match(await room(p,'112102').getAttribute('href'),/112102/);await room(p,'112102').click();await title(p)}],
 ['teacher list','9999',async p=>{await list(p);assert.equal(await p.locator('a.room[href]').count(),7);assert.equal(await p.locator('.room.locked').count(),0)}],
 ['teacher direct','9999',async p=>{await p.goto(direct('112203'));await title(p)}],
 ['member change','9999',async p=>{await p.goto(direct('112102'));await title(p);await p.locator('#settings').click();const confirmed=p.waitForEvent('dialog').then(async d=>{assert.equal(d.type(),'confirm');assert.equal(d.message(),'メンバーIDを変更しますか？');await d.accept()});await Promise.all([confirmed,p.locator('#settingsStudentNoDisplay').click()]);await p.locator('#settingsStudentNo').fill('1234');await p.locator('#settingsForm button[type=submit]').click();await locked(p)}],
 ['navigation','1234',async p=>{await list(p);await room(p,'112101').click();await title(p);await p.goBack();await visible(p,'main');await p.goForward();await title(p);await p.reload();await title(p)}],
 ['record preservation','1234',async p=>{await list(p);await seed(p);const before=await p.evaluate(()=>localStorage.getItem('mathlab_test_112101'));await p.goto(direct('112103'));await locked(p);await p.locator('#directAccessClose').click();await visible(p,'main');assert.equal(await p.evaluate(()=>localStorage.getItem('mathlab_test_112101')),before)}],
 ['load error','1234',async p=>{await p.route('**/112101_mathlab.js?*',r=>r.abort());await list(p);await room(p,'112102').click();await visible(p,'#accessDialog');assert.match(await p.locator('#accessMessage').innerText(),/確認できません/)}]
];
let failed=0;
try{for(const [name,member,run] of cases){const c=await browser.newContext();const p=await c.newPage();p.setDefaultTimeout(15000);if(member)await p.addInitScript(m=>{if(!sessionStorage.getItem('access-test-init')){localStorage.setItem('mathlab_number',m);sessionStorage.setItem('access-test-init','1')}},member);try{await run(p);console.log('PASS',name)}catch(e){failed++;console.error('FAIL',name,e)}finally{await c.close()}}}finally{await browser.close()}
if(failed)process.exitCode=1;
