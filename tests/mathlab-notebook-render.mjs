import {chromium,webkit} from 'playwright';
import assert from 'node:assert/strict';import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';
const BASE=(process.env.BASE_URL||'http://127.0.0.1:4173').replace(/\/$/,'');
const engine=process.env.MATHLAB_ENGINE||'chromium',device=process.env.MATHLAB_DEVICE||'desktop',tablet=device==='tablet';
const browser=await ({chromium,webkit}[engine]).launch({headless:true,...(engine==='chromium'&&process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']}: {})});
const out=process.env.MATHLAB_ARTIFACT_DIR||'report';fs.mkdirSync(out,{recursive:true});
const results=[],evidence=[],sourceHashes={};
const html=fs.readFileSync(new URL('../mathlab/mathlab.html',import.meta.url),'utf8');
const adapter=fs.readFileSync(new URL('../mathlab/112204_mathlab.js',import.meta.url),'utf8');
const sha=s=>crypto.createHash('sha256').update(s).digest('hex');
const L=(p,id)=>p.locator('#'+id),click=l=>tablet?l.tap():l.click(),menu=(p,s)=>click(p.locator('[data-menu='+JSON.stringify(s)+']'));
const samples=['(2)/(3)×(-(8)/(5))×(7)/(8)','-(2×8×7)/(3×5×8)','-3','-(14)/(15)'];
async function open(){
 const c=await browser.newContext({viewport:tablet?{width:960,height:640}:{width:1080,height:720},hasTouch:tablet,isMobile:tablet,deviceScaleFactor:1}),p=await c.newPage(),errors=[];
 p.setDefaultTimeout(30000);p.on('pageerror',e=>errors.push(String(e.stack||e)));
 await p.addInitScript(()=>localStorage.setItem('mathlab_number','9999'));
 await p.route('**/mathlab/112204_mathlab.js?*',async route=>{const res=await route.fetch(),src=await res.text();assert.equal(sha(src),sha(adapter));sourceHashes.adapter=sha(src);await route.fulfill({response:res,body:src});});
 await p.route('**/mathlab/mathlab.html?*',async route=>{
   const res=await route.fetch(),src=await res.text();assert.equal(sha(src),sha(html));sourceHashes.html=sha(src);
   const marker="accessStage.inert=false;accessStage.style.visibility='visible';",i=src.lastIndexOf(marker);assert.ok(i>=0);
   // The product functions are lexical to its async IIFE. Install a test-only
   // closure probe at final reveal, preserving product bytes otherwise.
   const hook=`window.__notebookProbe={
     settled:async()=>{await notebookTypesetQueue;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));},
     snap:()=>JSON.parse(JSON.stringify({q:materialQuestion,input:getMaterialAnswerText(),notes:derivationNotebookEntries,exam:examIsActive(),history:answerHistory,derivationStageIndex,derivationReviewVisible,currentStage,reachedStage,examWrong:examRuntime.incorrectCount,examIndex:examRuntime.index,examAnswers:examRuntime.answers})),
     naturalFixture:async(value,selector,base)=>{
       const parsed=reviewExpressionMathList(value),tex=mathListToTex(parsed),row=document.querySelector(selector),cell=row.querySelector(selector==='.note-row'?'.note-right':'.review-answer-expression');
       const probe=document.createElement('div');probe.dataset.naturalNotebookProbe='true';
       Object.assign(probe.style,{position:'absolute',left:'0',top:'0',fontSize:base+'px',lineHeight:'1',whiteSpace:'nowrap',background:'#fff',zIndex:'1000',pointerEvents:'none',visibility:'hidden'});
       row.closest('.notebook').append(probe);
       const output=await MathJax.tex2chtmlPromise(tex,{display:false,em:base,ex:base/2,containerWidth:cell.clientWidth||row.clientWidth});
       output.style.fontSize=base+'px';output.style.display='inline-block';probe.replaceChildren(output);
       // Independent documented conversion procedure, not the product fitter.
       document.getElementById('MJX-CHTML-styles')?.remove();
       document.head.appendChild(MathJax.chtmlStylesheet());
       void probe.offsetHeight;if(document.fonts?.ready)await document.fonts.ready;
       const rects=[output,...output.querySelectorAll('mjx-math,mjx-math *')].map(e=>e.getBoundingClientRect()).filter(r=>r.height>0&&r.width>0);
       const scale=row.getBoundingClientRect().height/row.offsetHeight,height=(Math.max(...rects.map(r=>r.bottom))-Math.min(...rects.map(r=>r.top)))/scale;
       const evidence={tex,nodeCount:countMathNodes(parsed),maxNodes:MAX_ANSWER_LENGTH,base,scale,heightCSS:height,availableCSS:52,topLevelFractions:[...output.querySelectorAll('mjx-mfrac')].filter(f=>!f.parentElement?.closest('mjx-mfrac')).map(f=>parseFloat(getComputedStyle(f).fontSize)),visibleRectangles:rects.length};
       probe.style.visibility='visible';return evidence;
     },
     exerciseFixture:(samples)=>{showView('practice','practice');derivationNotebookEntries=samples.map((v,i)=>{const nodes=reviewExpressionMathList(v);return {leftTex:'',rightTex:mathListToTex(nodes),hasEquals:false,hasFraction:notebookHasFraction(nodes),correct:i%4!==2,stageIndex:0,mode:'calculation'};});renderDerivationNotebook();},
     reviewFixture:(answers)=>{const q=window.MathLabMaterial.generateExam({roundNumber:1});const question=q.questions[q.questionOrder[0]];examShowReview({questions:[{question,answers},{question,answers:[]}]});}
   };\n`;
   await route.fulfill({response:res,body:src.slice(0,i)+hook+src.slice(i)});
 });
 await p.goto(BASE+'/mathlab/mathlab.html?material=112204',{waitUntil:'domcontentloaded'});
 await p.waitForFunction(()=>typeof window.__notebookProbe?.snap==='function'&&!document.getElementById('stage').inert,{},{timeout:90000});
 // MathJax startup is a different readiness condition, not part of the IIFE check.
 await p.waitForFunction(()=>!!window.MathJax?.startup?.promise&&typeof window.MathJax?.typesetPromise==='function',{},{timeout:90000});
 await p.evaluate(()=>MathJax.startup.promise);
 return {c,p,errors};
}
async function rendered(p,selector,rows,math){
 await p.waitForFunction(({selector,rows,math})=>{const root=document.getElementById('derivationNotebook');return root.querySelectorAll(selector).length===rows&&root.querySelectorAll(selector+' mjx-container').length===math;},{selector,rows,math},{timeout:90000});
 await p.evaluate(async()=>{await MathJax.startup.promise;await window.__notebookProbe.settled();});
}
async function measure(p,selector,label,expected){
 const x=await p.locator('#derivationNotebook').evaluate((root,selector)=>{
  const box=e=>{const b=e.getBoundingClientRect();return {x:b.x,y:b.y,top:b.top,bottom:b.bottom,left:b.left,right:b.right,width:b.width,height:b.height};};
  // Compare ALL raw DOM rectangles with actually painted rectangles.
  // Never ignore a visible descendant. Only the explicitly identified
  // assistive MathML subtree with absolute zero-area CSS clip is excluded.
  const diagnostic=e=>{
    const assistive=e.closest('mjx-assistive-mml'),css=assistive?getComputedStyle(assistive):null;
    const match=css?.clip.match(/^rect\(\s*(-?\d*\.?\d+)px[,\s]+(-?\d*\.?\d+)px[,\s]+(-?\d*\.?\d+)px[,\s]+(-?\d*\.?\d+)px\s*\)$/);
    const coords=match?.slice(1).map(Number);
    const clipped=!!(assistive&&css&&['absolute','fixed'].includes(css.position)&&coords&&coords[1]<=coords[3]&&coords[2]<=coords[0]);
    return {tag:e.localName,parent:e.parentElement?.localName,box:box(e),assistive:!!assistive,clipped,assistiveStyle:css?{position:css.position,clip:css.clip,clipPath:css.clipPath,overflow:css.overflow,visibility:css.visibility,display:css.display,ariaHidden:assistive.getAttribute('aria-hidden')}:null};
  };
  const fractionStructure=f=>{
    const own=sel=>[...f.querySelectorAll(sel)].find(e=>e.closest('mjx-mfrac')===f);
    const num=own('mjx-num'),den=own('mjx-den'),line=own('mjx-line');
    const lineStyle=line?getComputedStyle(line):null;
    let nestedDepth=0;for(let e=f.parentElement;e;e=e.parentElement)if(e.localName==='mjx-mfrac')nestedDepth++;
    return {fraction:box(f),num:num?box(num):null,den:den?box(den):null,line:line?box(line):null,lineBorder:lineStyle?parseFloat(lineStyle.borderTopWidth):null,lineStyle:lineStyle?.borderTopStyle,lineColor:lineStyle?.borderTopColor,nestedDepth};
  };
  const v=root.closest('.notebook'),style=getComputedStyle(v);
  const stage=document.getElementById('stage'),scale=stage.getBoundingClientRect().width/stage.offsetWidth;
  return {scale,viewport:box(v),scroll:{top:v.scrollTop,height:v.scrollHeight,client:v.clientHeight},background:style.backgroundImage,rows:[...root.querySelectorAll(selector)].map(r=>{const css=getComputedStyle(r);return {row:box(r),math:[...r.querySelectorAll('mjx-container')].map(box),mathExtent:[...r.querySelectorAll('mjx-container,mjx-container *')].map(diagnostic).filter(d=>!d.clipped).map(d=>d.box).filter(m=>m.width>0&&m.height>0),rawMathExtent:[...r.querySelectorAll('mjx-container,mjx-container *')].map(diagnostic).filter(d=>d.box.width>0&&d.box.height>0),minHeight:parseFloat(css.minHeight),fractionStructure:[...r.querySelectorAll('mjx-mfrac')].map(fractionStructure),renderingFonts:[...r.querySelectorAll('mjx-container')].map(m=>({font:parseFloat(getComputedStyle(m).fontSize),transform:m.style.transform,fractions:[...m.querySelectorAll('mjx-mfrac')].filter(f=>!f.parentElement?.closest('mjx-mfrac')).map(f=>({font:parseFloat(getComputedStyle(f).fontSize),style:f.style.fontSize})),ordinary:[...m.querySelectorAll('mjx-c')].filter(g=>!g.closest('mjx-mfrac')&&!g.closest('mjx-stretchy-v')&&!g.closest('mjx-mo')?.querySelector('mjx-stretchy-v')).map(g=>({font:parseFloat(getComputedStyle(g).fontSize),className:g.className}))})),fraction:r.classList.contains('fraction-row')||!!r.querySelector('mjx-mfrac'),color:css.color,correct:r.classList.contains('is-correct'),incorrect:r.classList.contains('is-incorrect'),text:r.innerText};})};
 },selector);
 evidence.push({label,...x});
 if(label.includes('nested')){
   const raw=x.rows.flatMap(r=>r.rawMathExtent.map(d=>({...d,row:r.row})));
   const out=d=>d.box.top<d.row.top-1||d.box.bottom>d.row.bottom+1;
   console.log('N06-ASSISTIVE-DIAGNOSTIC',JSON.stringify({label,visible:raw.filter(d=>!d.clipped).length,clipped:raw.filter(d=>d.clipped).length,clippedOut:raw.filter(d=>d.clipped&&out(d)).length,visibleOut:raw.filter(d=>!d.clipped&&out(d)).length,clippedExample:raw.find(d=>d.clipped&&out(d)),visibleExample:raw.find(d=>!d.clipped&&out(d))}));
   for(const row of x.rows)for(const d of row.rawMathExtent.filter(d=>d.clipped))assert.ok(d.assistive&&d.assistiveStyle.ariaHidden!=='true'&&['absolute','fixed'].includes(d.assistiveStyle.position),JSON.stringify(d));
 }
 assert.equal(x.rows.length,expected.length);assert.match(x.background,/repeating-linear-gradient/);assert.match(x.background,/27px/);
 for(let i=0;i<x.rows.length;i++){
  const r=x.rows[i],e=expected[i],min=e.fraction?54:27;assert.equal(r.fraction,e.fraction,JSON.stringify(r));assert.ok(r.minHeight>=min-0.5,JSON.stringify(r));const cssHeight=r.row.height/x.scale;assert.ok(cssHeight>=min-0.5,JSON.stringify(r));assert.ok(Math.abs(cssHeight/27-Math.round(cssHeight/27))<0.1,JSON.stringify(r));if(!e.fraction&&r.mathExtent.every(m=>m.height/x.scale<=21))assert.ok(Math.abs(cssHeight-27)<=1,JSON.stringify(r));assert.ok(Math.abs(cssHeight-min)<=0.5,JSON.stringify({expectedCSSHeight:min,actualCSSHeight:cssHeight,row:r}));const base=selector==='.note-row'?20:18;for(const m of r.renderingFonts){assert.equal(m.font,base,JSON.stringify(m));for(const g of m.ordinary)assert.ok(Math.abs(g.font-base)<.1,JSON.stringify(g));for(const f of m.fractions)assert.ok(f.font<=base+.1&&f.font>0,JSON.stringify(f));}
  if(e.fraction&&r.math.length){
   assert(r.fractionStructure.length>0,JSON.stringify(r));
   for(const f of r.fractionStructure){
    assert(f.num&&f.den&&f.line,JSON.stringify(f));
    assert(f.num.width>0&&f.num.height>0&&f.den.width>0&&f.den.height>0&&f.line.width>0,JSON.stringify(f));
    assert(f.lineBorder>0&&!['none','hidden'].includes(f.lineStyle)&&f.lineColor!=='transparent'&&f.lineColor!=='rgba(0, 0, 0, 0)',JSON.stringify(f));
    assert(f.num.bottom<=f.den.top+1&&f.line.top>=f.num.top-1&&f.line.bottom<=f.den.bottom+1,JSON.stringify(f));
   }
  }
  if(e.correct!==undefined){assert.equal(r.correct,e.correct);assert.equal(r.incorrect,!e.correct);assert.equal(r.color,e.correct?'rgb(34, 34, 34)':'rgb(220, 38, 38)');}
  if(e.text)assert.ok(r.text.includes(e.text),JSON.stringify(r));
  if(e.count!==undefined)assert.equal(r.math.length,e.count);
  for(const m of r.mathExtent){assert.ok(m.height>0&&m.width>0,JSON.stringify(r));assert.ok(m.top>=r.row.top-1&&m.bottom<=r.row.bottom+1,JSON.stringify(r));assert.ok(m.left>=r.row.left-1&&m.right<=r.row.right+1,JSON.stringify(r));}
  if(i){const prev=x.rows[i-1];assert.ok(prev.row.bottom<=r.row.top+1,JSON.stringify({prev,r}));if(prev.mathExtent.length&&r.mathExtent.length)assert.ok(Math.max(...prev.mathExtent.map(m=>m.bottom))<=Math.min(...r.mathExtent.map(m=>m.top))+1,JSON.stringify({prev,r}));}
 }
 return x;
}
async function run(id,fn){if(process.env.MATHLAB_NOTEBOOK_DIAGNOSTIC==='N06'&&!id.startsWith('N06'))return;let o;try{o=await open();await fn(o.p);assert.deepEqual(o.errors,[]);results.push({id,status:'PASS'});console.log('PASS',id);await o.p.screenshot({path:path.join(out,id+'-PASS.png')});}catch(e){results.push({id,status:'FAIL',error:String(e.stack||e),errors:o?.errors||[]});console.error('FAIL',id,e.message);if(o)await o.p.screenshot({path:path.join(out,id+'-FAIL.png')}).catch(()=>{});}finally{if(o)await o.c.close();}}
async function submit(p,text){
 if((await L(p,'backControlButton').innerText()).trim()==='全消去')await click(L(p,'backControlButton'));
 let key=String(text);const f=key.match(/^(-?)\(([^)]+)\)\/\(([^)]+)\)$/);if(f)key=f[1]+'('+f[3]+')/'+f[2];
 if(!tablet)await L(p,'answerEditor').focus();
 for(const c of key){if(tablet)await click(p.locator('#practiceScreen [data-math-key='+JSON.stringify(c==='/'?'frac':c)+']'));else if(c==='/')await p.keyboard.press('/');else await p.keyboard.type(c);}
 assert.equal((await p.evaluate(()=>window.__notebookProbe.snap().input)).replace(/×/g,'*'),String(text).replace(/×/g,'*'));
 await click(L(p,'judgeDerivationButton'));
}
try{
 await run('N01-practice-fixture-mixed',async p=>{
  await p.evaluate(s=>window.__notebookProbe.exerciseFixture(s),samples);await rendered(p,'.note-row',4,8);
  await measure(p,'.note-row','practice mixed fixture',samples.map((_,i)=>({fraction:i!==2,correct:i!==2,count:2})));await p.screenshot({path:path.join(out,'notebook.png')});
 });
 await run('N02-practice-fixture-scroll',async p=>{
  const many=Array.from({length:20},(_,i)=>samples[i%4]);await p.evaluate(s=>window.__notebookProbe.exerciseFixture(s),many);await rendered(p,'.note-row',20,40);
  await p.waitForFunction(()=>{const e=document.querySelector('#practiceScreen .notebook');return e.scrollHeight>e.clientHeight&&e.scrollTop>=e.scrollHeight-e.clientHeight-2;});
  const m=await measure(p,'.note-row','scroll fixture',many.map((_,i)=>({fraction:i%4!==2,correct:i%4!==2,count:2})));assert.ok(m.scroll.height>m.scroll.client);
  await p.locator('#practiceScreen .notebook').evaluate(e=>e.scrollTop=0);await p.waitForFunction(()=>document.querySelector('#practiceScreen .notebook').scrollTop===0);
  await p.screenshot({path:path.join(out,'scroll-top.png')});await p.locator('#practiceScreen .notebook').evaluate(e=>e.scrollTop=e.scrollHeight);
 });
 await run('N03-live-practice',async p=>{
  await menu(p,'問題演習');await L(p,'selectionScreen').waitFor();await click(p.locator('#selectionGrid [data-index="0"]'));await L(p,'practiceScreen').waitFor();
  await submit(p,'999999');await rendered(p,'.note-row',1,2);
  const q=await p.evaluate(()=>window.__notebookProbe.snap().q);await submit(p,q.answer);await rendered(p,'.note-row',2,4);
  await measure(p,'.note-row','live practice',[{fraction:false,correct:false,count:2},{fraction:String(q.answer).includes('/'),correct:true,count:2}]);
 });
 await run('N04-review-fixture',async p=>{
  const answers=[{value:samples[0],isCorrect:true},{value:'-3',isCorrect:false},{value:samples[1],isCorrect:true},{value:samples[3],isCorrect:true},{value:'時間切れ',isCorrect:false,result:'rowTimeout'}];
  await p.evaluate(a=>window.__notebookProbe.reviewFixture(a),answers);await rendered(p,'.review-answer-item',5,4);
  await measure(p,'.review-answer-item','review fixture',answers.map((a,i)=>({fraction:[0,2,3].includes(i),correct:a.isCorrect,count:i===4?0:1,text:(i+1)+'回目：'})));
  assert.match(await L(p,'derivationNotebook').innerText(),/時間切れ/);assert.equal(await p.locator('.review-answer-status').filter({hasText:'不正解'}).count(),2);
  await p.screenshot({path:path.join(out,'review.png')});
  await click(L(p,'stepControlButton'));await rendered(p,'.review-answer-item',1,0);await measure(p,'.review-answer-item','unanswered review fixture',[{fraction:false,count:0,text:'本人の解答：未解答'}]);
 });
 await run('N05-live-exam-review',async p=>{
  // Install the clock before the exam creates deadlines. Time-limit behavior
  // is independently tested; this case intentionally submits all three answers
  // before advancing the clock to obtain the real saved review.
  await p.clock.install();await menu(p,'検定に挑戦');await click(L(p,'judgeDerivationButton'));await p.waitForFunction(()=>window.__notebookProbe.snap().exam);
  await submit(p,'999999');
  const wrong=await p.evaluate(()=>window.__notebookProbe.snap());
  assert.equal(wrong.examWrong,1);assert.equal(await L(p,'examLP').getAttribute('aria-label'),'LP 残り4');assert.equal(wrong.notes.length,1);assert.equal(wrong.notes[0].correct,false);assert.equal(wrong.history[0].result,'incorrect');assert.equal(wrong.examAnswers[0][0].result,'incorrect');assert.equal(wrong.examAnswers[0][0].isCorrect,false);
  // Baseline 552dec4 also shows only correct lines, explicitly revealed
  // lines, or erroneous lines at derivationStageIndex. At initial stage,
  // currentStage=1, derivationStageIndex=0: wrong is retained but hidden.
  assert.equal(wrong.notes[0].stageIndex,1);assert.equal(wrong.derivationStageIndex,0);assert.equal(wrong.derivationReviewVisible,false);
  await rendered(p,'.note-row',0,0);assert.equal(await p.locator('#derivationNotebook .note-row').count(),0);
  evidence.push({label:'live exam wrong retained but hidden (baseline rule)',notes:wrong.notes,history:wrong.history,examAnswers:wrong.examAnswers,derivationStageIndex:wrong.derivationStageIndex,LP:await L(p,'examLP').getAttribute('aria-label')});
  const q=wrong.q;const third=(q.sign<0?'-':'')+'('+q.num.join('*')+')/('+q.den.join('*')+')';
  await submit(p,third);const intermediate=await p.evaluate(()=>window.__notebookProbe.snap());
  assert.equal(intermediate.notes.length,2);assert.equal(intermediate.notes.at(-1).correct,true);assert.equal(intermediate.history.at(-1).result,'intermediate');assert.equal(intermediate.examAnswers[0].at(-1).result,'intermediate');assert.equal(intermediate.derivationStageIndex,3);assert.equal(intermediate.examWrong,1);
  // Same established visibility rule: stage1 wrong remains hidden at stage3;
  // the one accepted fraction is rendered with both equality and expression.
  assert.equal(intermediate.notes[0].stageIndex,1);assert.equal(intermediate.derivationReviewVisible,false);await rendered(p,'.note-row',1,2);
  await measure(p,'.note-row','live exam intermediate',[{fraction:true,correct:true,count:2}]);await p.screenshot({path:path.join(out,'live-exam.png')});
  await submit(p,q.answer);const after=await p.evaluate(()=>window.__notebookProbe.snap());assert.equal(after.examIndex,1);assert.equal(after.examAnswers[0].length,3);assert.deepEqual(after.examAnswers[0].map(x=>[x.value.replace(/×/g,'*'),x.result,x.isCorrect]),[['999999','incorrect',false],[third,'intermediate',true],[String(q.answer),'correct',true]]);
  await p.clock.fastForward(301000);await L(p,'examResultDialog').waitFor();
  const saved=await p.evaluate(()=>JSON.parse(localStorage.getItem('mathlab_test_112204')).exam.history);
  assert.equal(saved.result,'timeUp');assert.equal(saved.incorrectCount,1);assert.deepEqual(saved.questions[0].answers,after.examAnswers[0]);assert.deepEqual(saved.questions[1].answers,[]);evidence.push({label:'live persisted exam answers',saved});
  await click(p.getByRole('button',{name:'結果を見る',exact:true}));
  await rendered(p,'.review-answer-item',3,3);await measure(p,'.review-answer-item','live exam review',[{fraction:false,correct:false,count:1,text:'1回目：'},{fraction:true,correct:true,count:1,text:'2回目：'},{fraction:String(q.answer).includes('/'),correct:true,count:1,text:'3回目：'}]);
  assert.equal(await p.locator('.review-answer-status').filter({hasText:'不正解'}).count(),1);
  await click(L(p,'stepControlButton'));await rendered(p,'.review-answer-item',1,0);await measure(p,'.review-answer-item','live exam unanswered',[{fraction:false,count:0,text:'本人の解答：未解答'}]);
 });
 async function verifySelective(p,selector,nested,base,label,expected,mustShrink=false){
  const initial=await p.evaluate(({nested,selector,base})=>window.__notebookProbe.naturalFixture(nested,selector,base),{nested,selector,base});
  try{await p.locator('[data-natural-notebook-probe="true"]').screenshot({path:path.join(out,label+'-initial-unscaled.png')});}
  finally{await p.locator('[data-natural-notebook-probe="true"]').evaluate(e=>e.remove());}
  assert.ok(initial.nodeCount<=initial.maxNodes,JSON.stringify(initial));
  assert.ok(initial.topLevelFractions.every(f=>Math.abs(f-base)<.1),JSON.stringify(initial));
  const need=initial.heightCSS>initial.availableCSS;
  if(mustShrink)assert.ok(need,JSON.stringify({label,initial,need}));
  const m=await measure(p,selector,label,expected);
  const structures=m.rows[0].fractionStructure;
  assert.equal(structures.length,mustShrink?15:3,JSON.stringify(structures));
  assert.equal(Math.max(...structures.map(f=>f.nestedDepth)),mustShrink?3:1,JSON.stringify(structures));
  const actual=m.rows[0].renderingFonts.flatMap(x=>x.fractions.map(f=>f.font));
  assert(actual.length>0);
  if(need)assert(actual.some(f=>f<base-.1),JSON.stringify({label,initial,actual,need}));
  else assert(actual.every(f=>Math.abs(f-base)<.1),JSON.stringify({label,initial,actual,need}));
  evidence.push({label:label+' independent initial and fitted',initial,need,actual,finalHeightCSS:(Math.max(...m.rows[0].mathExtent.map(r=>r.bottom))-Math.min(...m.rows[0].mathExtent.map(r=>r.top)))/m.scale});
  console.log('SELECTIVE-FIT',JSON.stringify({label,initial,need,actual}));
  await p.screenshot({path:path.join(out,label+'-actual-fitted.png')});
  await p.evaluate(async()=>{
    const additional=document.createElement('div');
    additional.style.cssText='position:absolute;visibility:hidden;top:0;left:0';
    additional.textContent='\\(\\left(\\dfrac{\\dfrac{7}{11}}{\\dfrac{13}{17}}\\right)\\)';document.body.append(additional);
    try{await MathJax.typesetPromise([additional]);if(document.fonts?.ready)await document.fonts.ready;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));}
    finally{MathJax.typesetClear([additional]);additional.remove();}
  });
  const after=await measure(p,selector,label+'-after-additional-typeset',expected);
  assert.deepEqual(after.rows[0].renderingFonts.flatMap(x=>x.fractions.map(f=>f.font)),actual);
  await p.screenshot({path:path.join(out,label+'-after-additional-typeset.png')});
 }
 await run('N06-fixed-rows-selective-nested-fraction-fit',async p=>{
  // Keep the original two-level fixture and all strict visible geometry
  // checks. Prove the need for reduction independently rather than forcing
  // reduction for a fraction that is naturally small enough.
  const nested='7+((7)/(5))/((5)/(7))';
  await p.evaluate(s=>window.__notebookProbe.exerciseFixture(s),[nested,'7+5',nested]);await rendered(p,'.note-row',3,6);
  await verifySelective(p,'.note-row',nested,20,'nested-N06-practice',[{fraction:true,correct:true,count:2},{fraction:false,correct:true,count:2},{fraction:true,correct:false,count:2}]);
  const answers=[{value:nested,isCorrect:true},{value:'7+5',isCorrect:false},{value:nested,isCorrect:true}];
  await p.evaluate(a=>window.__notebookProbe.reviewFixture(a),answers);await rendered(p,'.review-answer-item',3,3);
  await verifySelective(p,'.review-answer-item',nested,18,'nested-N06-review',[{fraction:true,correct:true,count:1},{fraction:false,correct:false,count:1},{fraction:true,correct:true,count:1}]);
 });
 await run('N07-deep-fraction-required-selective-fit',async p=>{
  // A legal 33-node expression: 15 fraction nodes, 16 digit leaves,
  // and the two ordinary glyphs 7+. It stays below the 35-node limit.
  let part='(7)/(5)';for(let depth=2;depth<=4;depth++)part='('+part+')/('+part+')';
  const nested='7+'+part;
  await p.evaluate(s=>window.__notebookProbe.exerciseFixture(s),[nested,'7+5',nested]);await rendered(p,'.note-row',3,6);
  await verifySelective(p,'.note-row',nested,20,'nested-N07-practice',[{fraction:true,correct:true,count:2},{fraction:false,correct:true,count:2},{fraction:true,correct:false,count:2}],true);
  const answers=[{value:nested,isCorrect:true},{value:'7+5',isCorrect:false},{value:nested,isCorrect:true}];
  await p.evaluate(a=>window.__notebookProbe.reviewFixture(a),answers);await rendered(p,'.review-answer-item',3,3);
  await verifySelective(p,'.review-answer-item',nested,18,'nested-N07-review',[{fraction:true,correct:true,count:1},{fraction:false,correct:false,count:1},{fraction:true,correct:true,count:1}],true);
 });
}finally{await browser.close();fs.writeFileSync(path.join(out,'notebook-render-results.json'),JSON.stringify({engine,device,sourceHashes,results,evidence},null,2));console.log('TOTAL',results.filter(x=>x.status==='PASS').length,'/',results.length);if(results.length!==(process.env.MATHLAB_NOTEBOOK_DIAGNOSTIC==='N06'?1:7)||results.some(x=>x.status!=='PASS'))process.exitCode=1;}
