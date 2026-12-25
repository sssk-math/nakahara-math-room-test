import assert from 'node:assert/strict';
import { chromium } from 'playwright';
const base=process.env.BASE_URL||process.env.MATHLAB_BASE_URL||'http://127.0.0.1:4173';
const index=base+'/mathlab/index.html', direct=id=>base+'/mathlab/mathlab.html?material='+id;
const executablePath=process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH;
const browser=await chromium.launch({headless:true,...(executablePath?{executablePath}:{}),args:['--no-sandbox']});
const room=(p,id)=>p.locator('[data-series="112"] .room').filter({has:p.locator('.number',{hasText:new RegExp('^'+id+'$')})});
const visible=async(p,s)=>p.locator(s).waitFor({state:'visible'});
const enter112=async p=>{await visible(p,'#gradeView');await p.locator('[data-grade="1"]').click();await p.locator('[data-unit="112"]').click();await visible(p,'#materialView');};
const list=async p=>{await p.goto(index);await visible(p,'main');await enter112(p)};
const status=async(p,id,expected)=>assert.equal((await room(p,id).locator('.status').innerText()).trim(),expected);
const ids=['112101','112102','112103','112201','112202','112203'];
async function seed(p,id,stage,stars,clears=100,initialStars=stars) {
 return p.evaluate(({id,stage,stars,clears,initialStars})=>{
  const questionOrder=Array.from({length:100},(_,i)=>'q'+String(i+1).padStart(3,'0'));
  const source={practice:{problems:{preserve:{isCleared:true}},totalCorrect:17,totalIncorrect:3},
   round:{currentRound:{roundNumber:stage,questionOrder,questions:Object.fromEntries(questionOrder.map(k=>[k,{}])),
   progress:Object.fromEntries(questionOrder.map((k,i)=>[k,{isCleared:i<clears,latestClearNoMiss:i<stars,hasFirstAttemptMistake:i>=initialStars}])),noMissClearCount:initialStars,clearCount:clears},roundRecords:[]},
   exam:{summary:{examCount:9,clearCount:4,noMistakeClearCount:2,consecutiveCorrectRecord:3}}};
  localStorage.setItem('mathlab_test_'+id,JSON.stringify(source));return JSON.stringify(source);
 },{id,stage,stars,clears,initialStars});
}
const reloadList=async p=>{await p.reload();await visible(p,'main');await enter112(p)};
const detailText=p=>p.locator('#accessDetails').innerText();
const cases=[
 ['T14 grade research-room names, state and fixed band geometry','1234',async p=>{
  await p.goto(index);await visible(p,'#gradeView');assert.equal(await p.locator('#stage').getAttribute('data-version'),'1.30');
  const grades=p.locator('#gradeView [data-grade]');
  assert.deepEqual(await grades.locator('.number').allTextContents(),['第1学年','第2学年','第3学年']);
  assert.deepEqual(await grades.locator('.name').allTextContents(),['NUMBER LAB','LOGIC LAB','THEORY LAB']);
  assert.deepEqual(await grades.locator('.status').allTextContents(),['入室','準備中','準備中']);
  const band=await grades.first().locator('.number').boundingBox();
  const first=await grades.first().boundingBox();
  assert.equal(Math.round(band.height),36);assert.equal(Math.round(first.height),116);
  await grades.first().click();await visible(p,'#unitView');
  assert.equal(await p.locator('#unitHeading').innerText(),'第1学年\n単元選択');
  const unitCards=p.locator('#unitChoices .room');
  assert.deepEqual(await unitCards.locator('.number').allTextContents(),Array.from({length:7},(_,i)=>'第'+(i+1)+'単元'));
  assert.deepEqual(await unitCards.locator('.status').allTextContents(),['入室','入室','入室','準備中','準備中','準備中','準備中']);
  const unitBand=await unitCards.first().locator('.number').boundingBox(), unitFirst=await unitCards.first().boundingBox();
  assert.equal(Math.round(unitBand.height),36);assert.equal(Math.round(unitFirst.height),116);
  assert.ok(Math.abs(first.y-unitFirst.y)<1&&Math.abs(first.x-unitFirst.x)<1,'card start positions align');
  await p.locator('[data-unit="112"]').click();await visible(p,'#materialView');
  assert.equal(await p.locator('#materialHeading').innerText(),'第1単元　正の数負の数');
  const matBand=await room(p,'112101').locator('.number').boundingBox(),matFirst=await room(p,'112101').boundingBox();
  assert.equal(Math.round(matBand.height),36);assert.equal(Math.round(matFirst.height),116);
  assert.ok(Math.abs(unitFirst.y-matFirst.y)<1&&Math.abs(unitFirst.x-matFirst.x)<1,'unit/material card start positions align');
  const backUnit=await p.locator('#backUnit').boundingBox();await p.locator('#backUnit').click();const backGrade=await p.locator('#backGrade').boundingBox();
  assert.ok(Math.abs(backUnit.y-backGrade.y)<1&&Math.abs(backUnit.x-backGrade.x)<1);
 }],
 ['T14 new learner status matrix and pending 122/132/grade cards','1234',async p=>{
  await list(p);
  for(const [i,id] of ids.entries())await status(p,id,i===0?'入室':'施錠中');await status(p,'112204','施錠中');
  assert.equal(await p.locator('[data-series="112"] .room.disabled[aria-disabled="true"]').count(),10);
  for(const id of ['112104','112205','112307']){await status(p,id,'準備中');assert.equal(await room(p,id).getAttribute('href'),null)}
  await p.locator('#backUnit').click();
  for(const series of ['122','132']){
   await p.locator('[data-unit="'+series+'"]').click();
   const pane=p.locator('[data-series="'+series+'"]');
   assert.equal(await pane.locator('.room').count(),9);
   assert.deepEqual(await pane.locator('.status').allTextContents(),Array(9).fill('準備中'));
   assert.equal(await pane.locator('.room[href]').count(),0);
   await p.locator('#backUnit').click();
  }
  await p.locator('#backGrade').click();assert.equal(await p.locator('[data-grade="2"]').isDisabled(),true);assert.equal(await p.locator('[data-grade="3"]').isDisabled(),true);
 }],
 ['T14 both prerequisite learning stages, 79/80 stars and 99/100 clears','1234',async p=>{
  await list(p);
  await seed(p,'112101',1,100);await reloadList(p);await status(p,'112102','施錠中');
  await seed(p,'112101',2,79,100);await reloadList(p);await status(p,'112102','施錠中');
  await room(p,'112102').click();await visible(p,'#accessDialog');let t=await detailText(p);
  assert.match(t,/ステージ1\s*完了/);assert.match(t,/ステージ2\s*未完了/);assert.match(t,/★クリアまであと1問/);await p.locator('#accessClose').click();
  await seed(p,'112101',2,80,99);await reloadList(p);await status(p,'112102','施錠中');
  await seed(p,'112101',2,80,100,75);await reloadList(p);await status(p,'112102','入室');
  assert.equal(await room(p,'112102').getAttribute('href'),direct('112102'));
  // AND prerequisites remain locked until 112102 itself completes; stage 1 uses 80% stars.
  await status(p,'112103','施錠中');await seed(p,'112102',1,79);await reloadList(p);await status(p,'112103','施錠中');
  await seed(p,'112102',1,80,100);await reloadList(p);await status(p,'112103','入室');
 }],
 ['T14 stale room re-evaluated on click, relock not erase records and reload','1234',async p=>{
  await list(p);await seed(p,'112101',2,80);const before=await seed(p,'112102',1,80);await reloadList(p);
  await status(p,'112102','入室');await status(p,'112103','入室');
  // Change prerequisite while platform remains open. Entry click must re-evaluate.
  const prerequisiteBefore=await seed(p,'112101',2,79);await room(p,'112102').click();await visible(p,'#accessDialog');
  await status(p,'112102','施錠中');await p.locator('#accessClose').click();
  await reloadList(p);await status(p,'112102','施錠中');
  const stored=await p.evaluate(()=>[localStorage.getItem('mathlab_test_112101'),localStorage.getItem('mathlab_test_112102')]);
  assert.deepEqual(stored,[prerequisiteBefore,before]);
  await p.goto(direct('112102'));await visible(p,'#directAccess');assert.equal(await p.locator('#appTitle').isVisible(),false);
  await p.locator('#directAccessClose').click();await visible(p,'#gradeView');
  assert.equal(await p.evaluate(()=>localStorage.getItem('mathlab_test_112102')),before);
 }],
 ['T14 teacher all six rooms and direct pending safe failure','9999',async p=>{
  await list(p);for(const id of ids)await status(p,id,'入室');await status(p,'112204','入室');
  for(const id of ['112104','112205','112307'])await status(p,id,'準備中');
  await p.goto(direct('112203'));await visible(p,'#appTitle');
  await p.reload();await visible(p,'#appTitle');assert.equal(await p.locator('#directAccess').isVisible(),false);
  await p.goto(direct('112104'));await p.getByText('教材を読み込めませんでした。教材JSのファイル名・設定を確認してください。',{exact:true}).waitFor({state:'visible'});
  assert.equal(await p.locator('#appTitle').isVisible(),false);
 }],
 ['T14 invalid prerequisite record never unlocks; error remains after reload','1234',async p=>{
  await list(p);await p.evaluate(()=>localStorage.setItem('mathlab_test_112101','broken-json'));await reloadList(p);
  await status(p,'112102','確認できません');assert.equal(await room(p,'112102').getAttribute('href'),null);
  await room(p,'112102').click();await visible(p,'#accessDialog');assert.match(await p.locator('#accessMessage').innerText(),/確認できません/);
  await p.locator('#accessClose').click();await p.goto(direct('112102'));await visible(p,'#directAccess');assert.equal(await p.locator('#appTitle').isVisible(),false);
  await p.reload();await visible(p,'#directAccess');assert.match(await p.locator('#directAccessMessage').innerText(),/確認できません/);
  assert.equal(await p.evaluate(()=>localStorage.getItem('mathlab_test_112101')),'broken-json');
 }]
];
let failures=0;
try{for(const [name,member,run] of cases){
 const c=await browser.newContext({viewport:{width:960,height:640}});
 const p=await c.newPage();p.setDefaultTimeout(15000);
 await p.addInitScript(m=>{if(!sessionStorage.getItem('t14-initialized')){localStorage.setItem('mathlab_number',m);sessionStorage.setItem('t14-initialized','1')}},member);
 try{await run(p);console.log('PASS',name)}catch(e){failures++;console.error('FAIL',name,e.stack||e)}finally{await c.close()}
}}finally{await browser.close()}
console.log('T14 extra:',cases.length-failures,'/',cases.length,'PASS');
if(failures)process.exitCode=1;
