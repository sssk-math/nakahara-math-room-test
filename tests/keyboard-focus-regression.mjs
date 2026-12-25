import {chromium,webkit} from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
const base=(process.env.BASE_URL||'http://127.0.0.1:4173').replace(/\/$/,'');
const out=process.env.MATHLAB_ARTIFACT_DIR||'artifacts/keyboard-focus-regression';
fs.mkdirSync(out,{recursive:true});
const engine=process.env.MATHLAB_ENGINE||'chromium',tablet=process.env.MATHLAB_DEVICE==='tablet';
const browser=await (engine==='webkit'?webkit:chromium).launch({headless:true});
const results=[];
const ids=['112101','112102','112103','112201','112202','112203','112204'];
const bridge=`window.__keyRegression=()=>({input:getMaterialAnswerText(),path:mathInputState.path.slice(),side:mathInputState.activeSide,exam:examIsActive(),entry:document.getElementById('practiceScreen').dataset.examEntry,active:document.activeElement?.id,locked:materialQuestionLocked});\n`;
const normalize=s=>s.replace(/×/g,'*');
for(const id of ids){
 let context=await browser.newContext({viewport:tablet?{width:960,height:640}:{width:1200,height:800},hasTouch:tablet,isMobile:tablet});
 const p=await context.newPage();p.setDefaultTimeout(60000);let errors=[],checks=[];
 p.on('pageerror',e=>errors.push(String(e)));
 const tap=async l=>tablet?l.tap():l.click();
 const snapshot=()=>p.evaluate(()=>window.__keyRegression());
 const mark=async label=>{let state=await snapshot();checks.push({label,...state});return state;};
 const key=async k=>p.keyboard.press(k);
 const center=async()=>{const editor=p.locator('#answerEditor');await editor.locator('mjx-container').waitFor({state:'visible'});await tap(editor.locator('mjx-container').first());};
 let err=null;
 try{
  await context.addInitScript(()=>{localStorage.setItem('mathlab_number','9999');});
  await p.route('**/mathlab/mathlab.html?*',async route=>{
   const r=await route.fetch(),s=await r.text(),m='})().catch(error=>{',i=s.lastIndexOf(m);
   assert.ok(i>0&&s.indexOf(m)===i);await route.fulfill({response:r,body:s.slice(0,i)+bridge+s.slice(i)});
  });
  await p.goto(base+'/mathlab/mathlab.html?material='+id,{waitUntil:'domcontentloaded'});
  await p.waitForFunction(()=>window.__keyRegression);
  assert.equal(await p.evaluate(()=>window.MathLabMaterial.materialId),id);
  await tap(p.locator('[data-menu="問題演習"]'));await tap(p.locator('#selectionGrid [data-index="0"]'));
  await center();assert.equal((await mark('practice clicked MathJax')).active,'answerEditor');
  const op=id.startsWith('11210')?'+':'*';
  for(const k of ['1','2',op,'3']){await key(k);assert.equal((await mark('practice key '+k)).active,'answerEditor');}
  assert.equal(normalize((await snapshot()).input),'12'+op+'3');
  await key('a');assert.equal(normalize((await snapshot()).input),'12'+op+'3');
  // Re-click nonempty MathJax through normal visible pointer/touch, no refocus.
  await center();assert.equal((await mark('practice re-click nonempty')).active,'answerEditor');
  await key('ArrowLeft');await key('Backspace');assert.equal((await snapshot()).input,'123');
  await tap(p.locator('#backControlButton'));assert.equal((await snapshot()).input,'');
  await tap(p.locator('[data-math-key="4"]'));await key('5');
  assert.equal((await mark('keypad then keyboard')).input,'45');
  // Reload starts a new view without any judged work; exam entry guard is actual.
  await p.reload({waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.__keyRegression);
  await tap(p.locator('[data-menu="検定に挑戦"]'));
  const ed=p.locator('#answerEditor'),b=await ed.boundingBox();assert.ok(b);
  // The exam-entry overlay may block the editor; a physical click at its center
  // is preferable to forcing a locator click or changing pointer-events.
  const x=b.x+b.width/2,y=b.y+b.height/2;
  if(tablet)await p.touchscreen.tap(x,y);else await p.mouse.click(x,y);
  await key('1');const entry=await mark('exam entry input blocked');
  assert.equal(entry.entry,'true');assert.equal(entry.exam,false);assert.equal(entry.input,'');
  await key('Enter');await p.waitForFunction(()=>window.__keyRegression().exam);
  await center();assert.equal((await mark('exam clicked MathJax')).active,'answerEditor');
  for(const k of ['1','2',op,'3'])await key(k);
  assert.equal(normalize((await mark('exam multi-key')).input),'12'+op+'3');
  assert.deepEqual(errors,[]);
 }catch(e){err=String(e.stack||e);}
 const row={id,engine,device:tablet?'tablet':'desktop',status:err?'FAIL':'PASS',error:err,pageErrors:errors,checks};
 results.push(row);console.log(row.status,id,err??'');await p.screenshot({path:path.join(out,id+'-'+row.status+'.png')}).catch(()=>{});
 fs.writeFileSync(path.join(out,'results.json'),JSON.stringify(results,null,2));await context.close();
}
await browser.close();if(results.some(r=>r.status!=='PASS'))process.exitCode=1;
