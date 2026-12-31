import assert from 'node:assert/strict';
import fs from 'node:fs';
import {chromium} from 'playwright';
const expected=JSON.parse(fs.readFileSync(new URL('./fixtures/mathlab-platform-approved-94.json',import.meta.url),'utf8'));
const base=process.env.BASE_URL||'http://127.0.0.1:4173',index=base+'/mathlab/index.html',direct=id=>base+'/mathlab/mathlab.html?material='+id;
const browser=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{})});
const results=[];
async function run(name,member,fn,options={}){
 const context=await browser.newContext({viewport:{width:960,height:640},...options});
 const page=await context.newPage();const errors=[];page.on('pageerror',e=>errors.push(String(e)));
 if(member!==null)await context.addInitScript(id=>{if(!sessionStorage.getItem('platform-seeded')){localStorage.setItem('mathlab_number',id);localStorage.setItem('mathlab_nickname','合成テスト');localStorage.setItem('mathlab_handedness','left');localStorage.setItem('mathlab_test_112104','{"synthetic":true}');sessionStorage.setItem('platform-seeded','1');}},member);
 try{await fn(page,context);assert.deepEqual(errors,[]);results.push({name,pass:true});console.log('PASS',name);}
 catch(e){results.push({name,pass:false,error:String(e.stack||e)});console.error('FAIL',name,e.message);}
 finally{await context.close();}
}
const vis=(p,s)=>p.locator(s).waitFor({state:'visible',timeout:12000});
const start=async p=>{await p.goto(index);await vis(p,'main');};
const raw=p=>p.evaluate(()=>Object.fromEntries(Object.keys(localStorage).sort().map(k=>[k,localStorage.getItem(k)])));
for(const member of ['1234','2234','3234','6113','1013','0201','9999'])await run('P04/P03 '+member,member,async p=>{
 await start(p);const before=await raw(p);const grades=await p.locator('#gradeChoices [data-grade]').evaluateAll(es=>es.map(e=>e.dataset.state));assert.deepEqual(grades,member==='9999'?['open','open','open']:['open','pending','pending']);
 await p.locator('#platformVersion').click();await vis(p,'#appInfoOverlay');for(const [id,text] of [['totalMaterials','8／94 教材'],['gradeMaterials1','8／36 教材'],['gradeMaterials2','0／19 教材'],['gradeMaterials3','0／39 教材']])assert.equal(await p.locator('#'+id).textContent(),text);
 await p.keyboard.press('Escape');await p.locator('[data-grade="1"]').click();await vis(p,'#unitView');assert.deepEqual(await p.locator('#unitChoices [data-unit]').evaluateAll(es=>es.map(e=>e.dataset.state)),member==='9999'?['open','open','open','pending','pending','pending','pending']:['open','pending','pending','pending','pending','pending','pending']);
 await p.locator('[data-unit="112"]').click();await vis(p,'#materialView');assert.equal(await p.locator('[data-series="112"] section').count(),3);assert.equal(await p.locator('[data-series="112"] .room.disabled').count(),9);assert.deepEqual(await raw(p),before);
});
await run('P05 teacher 94 exact, 32 visible headings, 86 pending click/key', '9999',async p=>{
 await start(p);const before=await raw(p);let total=0,pending=0,heads=0;
 for(const g of [1,2,3]){
  await p.locator('[data-grade="'+g+'"]').click();await vis(p,'#unitView');
  for(const u of [...new Set(expected.filter(r=>r.grade===g).map(r=>r.unit))]){
   await p.locator('[data-unit="'+g+u+'2"]').click();await vis(p,'#materialView');
   const panel=p.locator('[data-series="'+g+u+'2"]'),rows=expected.filter(r=>r.grade===g&&r.unit===u);
   const observed=await panel.locator('.room').evaluateAll(es=>es.map(e=>({id:e.querySelector('.number').textContent,name:e.querySelector('.name').textContent,pending:e.classList.contains('disabled')})));
   // ver.7.15 approved 122204 visual line break only; catalog's formal/button names remain the approved original.
   assert.deepEqual(observed,rows.map(r=>({id:r.id,name:r.id==='122204'?'分数式×数分配法則を含む式の計算':r.button,pending:r.status==='準備中'})));
   const metadata=await p.evaluate(ids=>ids.map(id=>{const m=window.MathLabMaterials.find(id);return {id,formal:m.formalName,button:m.buttonName}}),rows.map(r=>r.id));
   assert.deepEqual(metadata,rows.map(r=>({id:r.id,formal:r.formal,button:r.button})));
   if(rows.some(r=>r.id==='122204')){const split=await panel.locator('[data-material-id="122204"] .name-lines').evaluate(e=>[...e.childNodes].map(n=>n.nodeName==='BR'?'BR':n.textContent));assert.deepEqual(split,['分数式×数','BR','分配法則を含む式の計算']);}
   total+=observed.length;heads+=await panel.locator('section').count();
   for(const r of rows.filter(r=>r.status==='準備中')){
    const card=panel.locator('[data-material-id="'+r.id+'"]');assert.equal(await card.getAttribute('href'),null);assert.equal(await card.getAttribute('aria-disabled'),'true');await card.evaluate(e=>e.click());await card.focus();await p.keyboard.press('Enter');assert.equal(new URL(p.url()).pathname,new URL(index).pathname);pending++;
   }
   await p.keyboard.press('Backspace');await vis(p,'#unitView');
  }
  await p.locator('#backGrade').click();
 }
 assert.deepEqual([total,pending,heads],[94,86,32]);assert.deepEqual(await raw(p),before);
});
await run('P07 86 pending direct and unknown; no material JS request', '9999',async p=>{
 const fetched=[];p.on('request',r=>{if(/\/\d{6}_mathlab\.js/.test(r.url()))fetched.push(r.url());});await p.route('https://cdn.jsdelivr.net/**',r=>r.abort());
 for(const id of [...expected.filter(r=>r.status==='準備中').map(r=>r.id),'999999','bad']){
  await p.goto(direct(id),{waitUntil:'domcontentloaded'});await vis(p,'#directAccess');assert.equal(await p.locator('#stage').evaluate(el=>el.inert),true);
 }
 assert.equal(fetched.length,0);
});
await run('P07 direct old alias / new alias / denied student pending', '1234',async p=>{
 for(const id of ['111','112','11']){await p.goto(index+'?unit='+id);await vis(p,'#materialView');assert.equal(await p.locator('[data-series="112"]').isVisible(),true);}
 for(const id of ['121','122','212','132','142','999']){await p.goto(index+'?unit='+id);await vis(p,'#gradeView');}
});
await run('P07 teacher historical aliases each logical unit', '9999',async p=>{
 for(const g of [1,2,3])for(const u of [...new Set(expected.filter(r=>r.grade===g).map(r=>r.unit))])for(const suffix of ['1','2']){await p.goto(index+'?unit='+g+u+suffix);await vis(p,'#materialView');assert.equal(await p.locator('[data-series="'+g+u+'2"]').isVisible(),true);}
});
await run('P09 read-only collection only 8 formal names', '9999',async p=>{
 await start(p);const before=await raw(p);await p.locator('#collectionEntry').click();await vis(p,'#collectionView');assert.equal(await p.locator('.collection-row').count(),8);assert.equal(await p.locator('.collection-unit').count(),1);assert.equal(await p.locator('.collection-unit').textContent(),'第1単元　正の数・負の数');assert.deepEqual(await p.locator('.collection-material-name > span').allTextContents(),expected.filter(r=>r.status==='開放済み').map(r=>r.formal));await p.locator('#collectionGradeNext').click();assert.equal(await p.locator('.collection-row').count(),0);await p.locator('#collectionGradeNext').click();assert.equal(await p.locator('.collection-row').count(),0);assert.deepEqual(await raw(p),before);
});
await run('P11 missing catalog fail closed index and direct', '9999',async p=>{
 await p.route('**/mathlab_materials.js?*',r=>r.abort());await start(p);assert.equal(await p.locator('[data-grade]').count(),0);assert.match(await p.locator('#gradeChoices').textContent(),/確認できません/);await p.goto(direct('112101'));await vis(p,'#directAccess');assert.equal(await p.locator('#stage').evaluate(e=>e.inert),true);
});
await run('P08 iPad-sized landscape teacher all 8 lists, card text fitted', '9999',async p=>{
 await start(p);for(const g of [1,2,3])for(const u of [...new Set(expected.filter(r=>r.grade===g).map(r=>r.unit))]){await p.goto(index+'?unit='+g+u+'2');await vis(p,'#materialView');const card=p.locator('[data-series="'+g+u+'2"] .room');const fits=await card.evaluateAll(es=>es.map(e=>{const x=e.querySelector('.name'),v=x.querySelector('.name-lines');return v.offsetWidth<=x.clientWidth-12+1;}));assert.ok(fits.every(Boolean));}
},{viewport:{width:1194,height:834},isMobile:true,hasTouch:true,deviceScaleFactor:2});
await run('P03/P09 synthetic release across 121/122, grouped same unit; no record creation', '9999',async p=>{
 const source=fs.readFileSync(new URL('../mathlab/mathlab_materials.js',import.meta.url),'utf8');
 const changed=source.replace(/("id": "121101"[\s\S]*?"status": )"pending"/,'$1"open"').replace(/("id": "122101"[\s\S]*?"status": )"pending"/,'$1"open"');
 assert.notEqual(source,changed);
 await p.route('**/mathlab_materials.js?*',r=>r.fulfill({body:changed,contentType:'text/javascript'}));
 for(const id of ['121101','122101'])await p.route('**/'+id+'_mathlab.js?*',r=>r.fulfill({contentType:'text/javascript',body:'window.MathLabMaterial='+JSON.stringify({materialId:id,materialName:'合成メタデータ',learningStageEnd:1,learningClearRate:.8,prerequisiteMaterials:[]})+';'}));
 await start(p);const before=await raw(p);await p.locator('#platformVersion').click();assert.equal(await p.locator('#totalMaterials').textContent(),'10／94 教材');await p.keyboard.press('Escape');
 await p.locator('#collectionEntry').click();await vis(p,'#collectionView');
 assert.equal(await p.locator('.collection-row').count(),10);
 assert.deepEqual(await p.locator('.collection-unit').allTextContents(),['第1単元　正の数・負の数','第2単元　文字の式']);
 assert.deepEqual(await p.locator('.collection-row').evaluateAll(es=>es.slice(-2).map(e=>e.dataset.materialId)),['121101','122101']);
 assert.deepEqual(await p.locator('.collection-material-name > span').evaluateAll(es=>es.slice(-2).map(e=>e.textContent)),['文字式の表し方','加法・減法']);
 assert.deepEqual(await raw(p),before);
});
await run('P07 synthetic grade2 release still denies grade1 direct before JS', '1234',async p=>{
 const source=fs.readFileSync(new URL('../mathlab/mathlab_materials.js',import.meta.url),'utf8');
 const changed=source.replace(/("id": "211101"[\s\S]*?"status": )"pending"/,'$1"open"');
 await p.route('**/mathlab_materials.js?*',r=>r.fulfill({body:changed,contentType:'text/javascript'}));
 const fetched=[];p.on('request',r=>{if(r.url().includes('211101_mathlab.js'))fetched.push(r.url());});
 await start(p);assert.equal(await p.locator('[data-grade="2"]').getAttribute('data-state'),'locked');await p.goto(direct('211101'));await vis(p,'#directAccess');assert.equal(fetched.length,0);
});
for(const id of expected.filter(r=>r.status==='開放済み').map(r=>r.id))await run('P06/P07 direct entry and exit '+id,'9999',async p=>{
 // Do not seed the deliberately malformed 112104 value for exercise startup.
 await start(p);await p.evaluate(()=>localStorage.removeItem('mathlab_test_112104'));
 await p.goto(direct(id));await vis(p,'#appTitle');assert.equal(await p.locator('#startMaterialNumber').textContent(),id);await p.waitForFunction(()=>document.querySelector('#versionLabel')?.textContent==='ver.7.18');assert.equal(await p.locator('#appVersion').textContent(),'ver.7.18（6.69／1.49）');
 await p.locator('#exitRoom').click();await vis(p,'#materialView');assert.equal(await p.locator('[data-series="112"]').isVisible(),true);
});
await browser.close();const passed=results.filter(r=>r.pass).length;console.log(JSON.stringify({passed,total:results.length,results}));if(passed!==results.length)process.exitCode=1;
