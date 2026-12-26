import {chromium,webkit} from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const engine=process.env.MATHLAB_ENGINE||'chromium',device=process.env.MATHLAB_DEVICE||'desktop',tablet=device==='tablet';
const BASE=(process.env.BASE_URL||'http://127.0.0.1:4173').replace(/\/$/,'');
const OUT=process.env.MATHLAB_ARTIFACT_DIR||'artifacts/v556-rendering';
fs.mkdirSync(OUT,{recursive:true});
const browser=await ({chromium,webkit}[engine]).launch({headless:true,...(engine==='chromium'&&process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']}: {})});
const source=fs.readFileSync(new URL('../mathlab/mathlab.html',import.meta.url),'utf8');
const sha=crypto.createHash('sha256').update(source).digest('hex');
const viewport=tablet?{width:768,height:512}:{width:1200,height:800};
const results=[],evidence=[];
const checkLayout90=process.env.MATHLAB_LAYOUT_90_CHECK==='1';
const context=await browser.newContext({viewport,hasTouch:tablet,isMobile:tablet,deviceScaleFactor:1});
const page=await context.newPage(),errors=[];
page.setDefaultTimeout(30000);page.on('pageerror',e=>errors.push(String(e.stack||e)));
await context.addInitScript(()=>localStorage.setItem('mathlab_number','9999'));
await page.route('**/mathlab/mathlab.html?*',async route=>{
 const res=await route.fetch(),src=await res.text();assert.equal(src,source);
 const marker="accessStage.inert=false;accessStage.style.visibility='visible';",i=src.lastIndexOf(marker);assert(i>=0);
 // The fixture's only purpose is to exercise actual renderer branches in
 // controlled available sizes. Product functions and UI markup are unchanged.
 const hook=`window.__render556={
  settled:async()=>{await mathJaxWorkQueue;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))},
  formula:(label)=>renderQuestionFormula(document.querySelector('#practiceScreen .question-formula'),label),
  input:()=>getMaterialAnswerText()
 };\n`;
 await route.fulfill({response:res,body:src.slice(0,i)+hook+src.slice(i)});
});
const L=id=>page.locator('#'+id),click=l=>tablet?l.tap():l.click();
async function settle(){await page.evaluate(()=>window.__render556.settled());}
async function input(keys){
 if((await L('backControlButton').innerText()).trim()==='全消去')await click(L('backControlButton'));
 if(!tablet)await L('answerEditor').focus();
 for(const k of keys){if(tablet)await click(page.locator('#practiceScreen [data-math-key='+JSON.stringify(k==='/'?'frac':k)+']'));else if(k==='/')await page.keyboard.press('/');else await page.keyboard.type(k);}
 await settle();
}
async function read(selector,answer){
 const metrics=await page.locator(selector).evaluate((el,answer)=>{
  const output=el.querySelector('mjx-container');
  if(!output)throw Error('MathJax container missing');
  const side=answer?el.closest('.input-side'):el.closest('.question-formula-box');
  const b=side.getBoundingClientRect(),scaleX=b.width/side.offsetWidth,scaleY=b.height/side.offsetHeight;
  const rs=[output,...output.querySelectorAll('mjx-math,mjx-mfrac,mjx-c,mjx-mo,mjx-stretchy-v')].map(x=>x.getBoundingClientRect()).filter(r=>r.width>0&&r.height>0);
  const width=Math.max(...rs.map(r=>r.right))-Math.min(...rs.map(r=>r.left)),height=Math.max(...rs.map(r=>r.bottom))-Math.min(...rs.map(r=>r.top));
  const glyphs=[...output.querySelectorAll('mjx-c')].map(g=>({className:g.className,font:parseFloat(getComputedStyle(g).fontSize),frac:!!g.closest('mjx-mfrac'),width:g.getBoundingClientRect().width/scaleX,height:g.getBoundingClientRect().height/scaleY}));
  return {scaleX,scaleY,availableWidth:(answer?el.clientWidth:side.clientWidth)*scaleX,availableHeight:(answer?side.clientHeight:side.clientHeight-12)*scaleY,width,height,font:parseFloat(getComputedStyle(output).fontSize),inlineFont:output.style.fontSize,editorFont:parseFloat(getComputedStyle(el).fontSize),fractions:[...output.querySelectorAll('mjx-mfrac')].filter(f=>!f.parentElement?.closest('mjx-mfrac')).map(f=>({font:parseFloat(getComputedStyle(f).fontSize),style:f.style.fontSize})),delimiters:[...output.querySelectorAll('mjx-mo')].filter(m=>m.querySelector('mjx-stretchy-v')&&!m.closest('mjx-mfrac')).map(m=>({font:parseFloat(getComputedStyle(m).fontSize),style:m.style.fontSize})),glyphs};
 },answer);
 return metrics;
}
function within(m){assert.ok(m.width<=m.availableWidth+.6,JSON.stringify(m));assert.ok(m.height<=m.availableHeight+.6,JSON.stringify(m));}
function equalSeven(m){
 const sevens=m.glyphs.filter(g=>String(g.className).split(/\s+/).includes('mjx-c37'));
 const whole=sevens.find(g=>!g.frac),num=sevens.find(g=>g.frac);assert(whole&&num,JSON.stringify(m));
 assert.ok(Math.abs(whole.font-num.font)<.1,JSON.stringify({whole,num}));
 // Same character at same em should have same glyph dimensions; allow
 // <=1 CSS px for actual browser subpixel layout rounding.
 assert.ok(Math.abs(whole.width-num.width)<=1&&Math.abs(whole.height-num.height)<=1,JSON.stringify({whole,num}));
}
async function run(id,fn){
 try{const metrics=await fn();evidence.push({id,metrics});results.push({id,status:'PASS'});console.log('PASS',id,JSON.stringify(metrics));await page.screenshot({path:path.join(OUT,id+'-PASS.png')});}
 catch(e){results.push({id,status:'FAIL',error:String(e.stack||e)});console.error('FAIL',id,e.message);await page.screenshot({path:path.join(OUT,id+'-FAIL.png')}).catch(()=>{});}
}
try{
 await page.goto(BASE+'/mathlab/mathlab.html?material=112204',{waitUntil:'domcontentloaded'});
 await page.waitForFunction(()=>typeof window.__render556?.settled==='function'&&!document.getElementById('stage').inert,{},{timeout:90000});
 await page.waitForFunction(()=>!!window.MathJax?.startup?.promise&&typeof window.MathJax?.typesetPromise==='function',{},{timeout:90000});
 await click(page.locator('[data-menu="問題演習"]'));await click(page.locator('#selectionGrid [data-index="0"]'));await L('practiceScreen').waitFor();
 await settle();
 const answerSel='#answerEditor';
 const qSel='#practiceScreen .question-formula';
 await run('R01-actual-question-base-and-bounds',async()=>{
  const m=await read(qSel,false);assert.equal(m.font,24);assert.equal(m.inlineFont,'24px');assert(m.fractions.length>0);within(m);assert.ok(tablet?m.scaleX<1:m.scaleX>1);return m;
 });
 await run('R02-question-mixed-em',async()=>{
  await page.evaluate(()=>window.__render556.formula('7+\\frac{7}{5}'));await settle();
  const m=await read(qSel,false);assert.equal(m.font,24);assert.equal(m.fractions.length,1);assert.equal(m.fractions[0].style,'');within(m);equalSeven(m);return m;
 });
 await run('R03-question-fraction-only-shrink',async()=>{
  // A smaller available formula box exercises the lower font-size branch;
  // the integer and top-level container must retain 24 px.
  const box=page.locator('#practiceScreen .question-formula-box');
  const old=await box.getAttribute('style');
  try{
   // MathJax can use a fixed-size parenthesis glyph around an ordinary
   // fraction, with no mjx-stretchy-v element. Use a nested fraction to
   // exercise the actual stretchy delimiter branch. Measure a full-sized
   // reference first, then constrain available height to 88% of that
   // measured envelope (above the 18/24 = 75% minimum).
   const label='7+\\left(\\dfrac{\\dfrac{7}{5}}{\\dfrac{5}{7}}\\right)';
   await box.evaluate(e=>{e.style.height='220px';e.style.flex='0 0 220px'});
   await page.evaluate(t=>window.__render556.formula(t),label);await settle();
   const base=await read(qSel,false);evidence.push({id:'R03-full-size-fixture',metrics:base});
   assert.equal(base.font,24);assert.equal(base.fractions.length,1);assert.equal(base.fractions[0].font,24);
   assert.equal(base.delimiters.length,2,JSON.stringify(base));
   const constrainedCSS=Math.floor(base.height/base.scaleY*.88)+14;
   await box.evaluate((e,h)=>{e.style.height=h+'px';e.style.flex='0 0 '+h+'px'},constrainedCSS);
   await page.evaluate(t=>window.__render556.formula(t),label);await settle();
   const m=await read(qSel,false);evidence.push({id:'R03-constrained-fixture',metrics:m});
   assert.equal(m.font,24);assert.equal(m.fractions.length,1);assert.ok(m.fractions[0].font>=18&&m.fractions[0].font<24,JSON.stringify(m));assert.equal(m.delimiters.length,2);for(const d of m.delimiters)assert.equal(d.style,m.fractions[0].style);const g=m.glyphs.find(g=>!g.frac&&String(g.className).split(/\s+/).includes('mjx-c37'));assert.equal(g?.font,24);within(m);return m;
  }finally{await box.evaluate((e,s)=>s===null?e.removeAttribute('style'):e.setAttribute('style',s),old);}
 });
 await run('R04-answer-mixed-em-normal',async()=>{
  await input('7+5/7');assert.equal(await page.evaluate(()=>window.__render556.input()),'7+(7)/(5)');
  const m=await read(answerSel,true);assert.equal(m.font,24);assert.equal(m.editorFont,24);assert.equal(m.fractions.length,1);equalSeven(m);within(m);return m;
 });
 await run('R05-answer-width-and-scale-fit',async()=>{
  const side=page.locator('#answerEditor').locator('..'),old=await side.getAttribute('style');
  try{
   // The first run measured a 292.7 CSS px envelope at 18px; an available
   // 332 CSS px lies above that minimum and below the 24px ~390px envelope.
   await side.evaluate(e=>e.style.maxWidth='340px');await input('9*9*9*9*9*9*9*9*9*9');
   const m=await read(answerSel,true);assert.ok(m.font>=18&&m.font<24,JSON.stringify(m));assert.equal(m.font,m.editorFont);within(m);return m;
  }finally{await side.evaluate((e,s)=>s===null?e.removeAttribute('style'):e.setAttribute('style',s),old);}
 });
 await run('R06-answer-height-and-scale-fit',async()=>{
  const side=page.locator('#answerEditor').locator('..'),old=await side.getAttribute('style');
  try{
   // Measured envelope 40.97 CSS px at 18px, 53.97 CSS px at 24px.
   // 47 CSS px exercises the feasible height-driven shrink branch.
   await side.evaluate(e=>e.style.height='47px');await input('7+5/7');
   const m=await read(answerSel,true);assert.ok(m.font>=18&&m.font<24,JSON.stringify(m));assert.equal(m.font,m.editorFont);equalSeven(m);within(m);return m;
  }finally{await side.evaluate((e,s)=>s===null?e.removeAttribute('style'):e.setAttribute('style',s),old);}
 });
 if(checkLayout90)await run('R08-question-answer-equal-height-problem200',async()=>{
  const sizes=await page.locator('#practiceScreen .left-content').evaluate(el=>{
   const q=el.querySelector('.question-formula-box'),a=el.querySelector('.answer-input'),n=el.querySelector('.notebook');
   return {left:el.offsetHeight,question:q.offsetHeight,answer:a.offsetHeight,notebook:n.offsetHeight,questionVisual:q.getBoundingClientRect().height,answerVisual:a.getBoundingClientRect().height};
  });
  assert.equal(sizes.left,540);assert.equal(sizes.question,90);assert.equal(sizes.answer,90);assert.equal(sizes.notebook,318);
  assert.ok(Math.abs(sizes.questionVisual-sizes.answerVisual)<.1,JSON.stringify(sizes));
  await page.evaluate(()=>window.__render556.formula('(-\\frac{3}{8})\\times6\\div\\frac{7}{9}\\times(-7)'));await settle();
  const m=await read(qSel,false);assert.equal(m.font,24);assert.equal(m.fractions.length,2);
  for(const frac of m.fractions){assert.equal(frac.style,'');assert.equal(frac.font,24);}
  within(m);return {sizes,formula:m};
 });
 await run('R07-actual-resize-refit',async()=>{
  await page.setViewportSize(tablet?{width:540,height:360}:{width:960,height:640});await input('7+5/7');
  const m=await read(answerSel,true);assert.equal(m.font,24);equalSeven(m);within(m);assert.ok(tablet?m.scaleX<.7:m.scaleX>.99&&m.scaleX<1.01);return m;
 });
 assert.deepEqual(errors,[]);
}finally{
 await browser.close();fs.writeFileSync(path.join(OUT,'rendering-v556-results.json'),JSON.stringify({engine,device,viewport,sourceSHA256:sha,results,evidence,errors},null,2));
 console.log('TOTAL',results.filter(r=>r.status==='PASS').length,'/',results.length);
 if(results.length!==(checkLayout90?8:7)||results.some(r=>r.status!=='PASS')||errors.length)process.exitCode=1;
}
