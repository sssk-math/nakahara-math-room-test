import { chromium, webkit } from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
const baseURL=(process.env.BASE_URL||'http://127.0.0.1:4173').replace(/\/$/,'');
const out=process.env.MATHLAB_ARTIFACT_DIR||'artifacts/keyboard-focus-diagnostic';
fs.mkdirSync(out,{recursive:true});
const bridge=`window.__focusDiagnostic=()=>({
 input:getMaterialAnswerText(),active:mathInputState.active,side:mathInputState.activeSide,
 path:mathInputState.path.slice(),renderSequence:mathRenderSequence,
 editorFocus:document.activeElement===answerEditor,editorHTML:answerEditor.innerHTML.slice(0,300),
 mathjax:window.MathJax?.version??null
});\n`;
const browserType=process.env.MATHLAB_ENGINE||'chromium';
const tablet=process.env.MATHLAB_DEVICE==='tablet';
const kind=browserType==='webkit'?webkit:chromium;
const browser=await kind.launch({headless:true,...(process.env.CHROMIUM_EXECUTABLE&&browserType==='chromium'?{executablePath:process.env.CHROMIUM_EXECUTABLE,args:['--no-sandbox']}: {})});
const results=[];
const normalize=s=>s.replace(/×/g,'*');
for (const action of ['center','center-typeset','edge','focus','keypad','each-focus','mathjax-descendant','prevent-default-probe']) {
 const context=await browser.newContext({viewport:tablet?{width:960,height:640}:{width:1200,height:800},hasTouch:tablet,isMobile:tablet});
 const page=await context.newPage();page.setDefaultTimeout(30000);
 const errors=[];page.on('pageerror',e=>errors.push(String(e)));
 await context.addInitScript(()=>{
  localStorage.setItem('mathlab_number','9999');
  const trace=[];window.__trace=trace;
  const describe=e=>e&&({tag:e.tagName,id:e.id||'',cls:typeof e.className==='string'?e.className:'',tab:e.getAttribute?.('tabindex'),connected:e.isConnected});
  const relevant=e=>e.target===document.body||e.target===document.documentElement||e.target?.closest?.('#answerEditor,#practiceScreen .key');
  const add=(phase,e)=>{if(!relevant(e)&&!['focusin','focusout','blur','focus'].includes(e.type))return;
    trace.push({kind:'event',phase,type:e.type,key:e.key??null,defaultPrevented:e.defaultPrevented,target:describe(e.target),active:describe(document.activeElement),time:performance.now(),input:window.__focusDiagnostic?.().input??null});
  };
  for(const type of ['pointerdown','mousedown','pointerup','mouseup','click','focusin','focusout','focus','blur','keydown','keyup']){
   document.addEventListener(type,e=>add('capture',e),true);document.addEventListener(type,e=>add('bubble',e),false);
  }
  window.__describeFocus=()=>describe(document.activeElement);
  document.addEventListener('DOMContentLoaded',()=>{
   const editor=document.getElementById('answerEditor');
   const ob=new MutationObserver(records=>trace.push({kind:'mutation',removed:records.reduce((n,r)=>n+r.removedNodes.length,0),added:records.reduce((n,r)=>n+r.addedNodes.length,0),active:describe(document.activeElement),time:performance.now(),input:window.__focusDiagnostic?.().input??null}));
   ob.observe(editor,{childList:true,subtree:true});
  });
 });
 await page.route('**/mathlab/mathlab.html?*',async route=>{
  const r=await route.fetch(),s=await r.text(),m='})().catch(error=>{',i=s.lastIndexOf(m);
  assert.ok(i>0&&s.indexOf(m)===i);
  await route.fulfill({response:r,body:s.slice(0,i)+bridge+s.slice(i)});
 });
 const record={action,engine:browserType,device:tablet?'tablet':'desktop',snapshots:[],errors};
 async function state(label){const v=await page.evaluate(()=>({probe:window.__focusDiagnostic(),focus:window.__describeFocus()}));record.snapshots.push({label,...v});}
 try{
  await page.goto(baseURL+'/mathlab/mathlab.html?material=112204',{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>window.__focusDiagnostic);
  const click=async locator=>tablet?locator.tap():locator.click();
  await click(page.locator('[data-menu="問題演習"]'));
  await click(page.locator('#selectionGrid .selection-item[data-index="0"]'));
  const editor=page.locator('#answerEditor');
  if(action==='center-typeset'||action==='mathjax-descendant')await editor.locator('mjx-container').waitFor({state:'visible'});
  await page.evaluate(()=>{window.__trace.length=0;});
  await state('before');
  if(action==='prevent-default-probe') {
   // Controlled diagnostic intervention, never counted as an app pass.
   // Only cancels browser default pointer focus, keeps actual handler and keys.
   await page.evaluate(()=>document.getElementById('answerEditor').addEventListener('pointerdown',e=>e.preventDefault(),true));
  }
  if(['center','center-typeset','prevent-default-probe'].includes(action))await click(editor);
  if(action==='edge') {
   const box=await editor.boundingBox();
   if(tablet)await page.touchscreen.tap(box.x+3,box.y+3);else await page.mouse.click(box.x+3,box.y+3);
  }
  if(action==='focus'||action==='each-focus')await editor.focus();
  if(action==='keypad')await click(page.locator('[data-math-key="1"]'));
  if(action==='mathjax-descendant')await click(editor.locator('mjx-container').first());
  await state('after-action');
  for(const k of action==='keypad'?['2','*','3']:['1','2','*','3']){
   if(action==='each-focus')await editor.focus();
   await page.keyboard.press(k);await state('after-key-'+k);
  }
  record.final=normalize((await page.evaluate(()=>window.__focusDiagnostic())).input);
  record.pass=record.final==='12*3';
  record.trace=await page.evaluate(()=>window.__trace);
  await page.screenshot({path:path.join(out,action+'.png')});
 }catch(e){record.error=String(e.stack||e);record.trace=await page.evaluate(()=>window.__trace??[]).catch(()=>[]);}
 results.push(record);fs.writeFileSync(path.join(out,'diagnostic.json'),JSON.stringify({engine:browserType,browserVersion:browser.version(),tablet,results},null,2));
 console.log(action,record.final,record.pass,record.error??'',record.snapshots.map(x=>[x.label,x.focus?.tag,x.focus?.id,x.probe.input,x.probe.renderSequence]));
 await context.close();
}
await browser.close();
