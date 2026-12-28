'use strict';
const assert=require('assert/strict'),fs=require('fs'),path=require('path'),{webkit,devices}=require('playwright'),base='http://127.0.0.1:4173/';
const definitions=require('./site/dist/cases.json'),f=require('./site/dist/fixtures.json'),ids=Object.keys(f.metadata);
const report=[];
const check=async(name,fn)=>{let start=Date.now();try{let detail=await fn();report.push({name,pass:true,ms:Date.now()-start,detail});console.log('PASS',name)}catch(e){report.push({name,pass:false,ms:Date.now()-start,error:e.stack});console.error('FAIL',name,e.message)}finally{fs.writeFileSync('evidence/automated-ipad.json',JSON.stringify(report,null,2))}};
(async()=>{
const browser=await webkit.launch({headless:true});const descriptor=devices['iPad Pro 11 landscape'];let context=await browser.newContext({...descriptor,viewport:{width:960,height:640},screen:{width:1194,height:834},acceptDownloads:true});await context.route('https://cdn.jsdelivr.net/npm/mathjax@3/**',r=>{const root=path.dirname(require.resolve('mathjax/es5/tex-chtml.js')),url=r.request().url(),file=path.join(root,url.split('/es5/')[1].split('?')[0]);return fs.existsSync(file)?r.fulfill({path:file,headers:{'access-control-allow-origin':'*'}}):r.abort()});
const p=await context.newPage();const helperDialogs=[];p.on('dialog',d=>{helperDialogs.push({type:d.type(),message:d.message()});return d.accept()});p.setDefaultTimeout(7000);let errors=[];p.on('pageerror',e=>errors.push(String(e)));
const load=async()=>{await p.goto(base);await p.locator('.case-row').first().waitFor()};
const select=async id=>{await p.locator('#search').fill(id);await p.locator('.case-row').filter({hasText:new RegExp('^'+id.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+' ')}).first().click();await p.locator('#caseId').filter({hasText:id}).waitFor()};
const prep=async id=>{await select(id);await p.locator('#prepare').click();await p.locator('#prepStatus').filter({hasText:'準備完了：'+id}).waitFor()};
const material=async id=>{const a=await p.locator('#openMaterial').getAttribute('href');const q=await context.newPage();q.setDefaultTimeout(8000);await q.goto(new URL(a,base).href,{waitUntil:'domcontentloaded'});return q};
const visible=async q=>q.waitForFunction(()=>document.querySelector('#stage')?.style.visibility==='visible');
const modal=async q=>{await q.locator('#examPhaseNoticeOK').click();await q.locator('#examPhaseNoticeDialog').waitFor({state:'hidden'})};
await load();
await check('初期状態PC・iPad全未実施、103必須＋1別観測',async()=>{assert.match(await p.locator('#counts').innerText(),/合格 0.*未実施 103/);assert.equal(await p.locator('.case-row').count(),104);await p.locator('#device').selectOption('iPad');assert.match(await p.locator('#counts').innerText(),/合格 0.*未実施 103/);await p.locator('#device').selectOption('PC')});
await check('全104の事前状態生成・独立構造と集計',async()=>{let o=await p.evaluate(()=>{let a=[];for(let c of cases){try{let records=candidate(c),ok=true;for(let [id,raw] of Object.entries(records)){let r=JSON.parse(raw),m=fixtures.metadata[id],q=r.round.currentRound;const v=MathLabStorageSchema.inspect(raw,{materialId:id,generationVersion:m.generationVersion,problemSetId:m.problemSetId});ok&&=v.practice.writable&&v.exam.writable&&q.questionOrder.length===100&&q.noMissClearCount===Object.values(q.progress).filter(x=>x.isCleared&&x.latestClearNoMiss).length&&q.clearCount===Object.values(q.progress).filter(x=>x.isCleared&&!x.latestClearNoMiss).length;}a.push({id:c.id,ok})}catch(e){a.push({id:c.id,ok:false,error:e.message})}}return a});assert.equal(o.filter(x=>x.ok).length,104,JSON.stringify(o.filter(x=>!x.ok)));return o.length});
await check('端末別記録・再読込・未完了抽出・証跡ファイル・エクスポート',async()=>{await select('112101-A');await p.locator('#model').fill('AUTOMATED TEST PC');await p.locator('#os').fill('Linux');await p.locator('#saveDevice').click();await p.locator('#notes').fill('synthetic note');await p.locator('[data-status="fail"]').click();fs.mkdirSync('evidence/test-source',{recursive:true});fs.writeFileSync('evidence/test-source/test.txt','synthetic evidence');
 const filePath=path.resolve('evidence/test-source/test.txt'),fileInput=p.locator('#evidenceFile'),listItem=p.locator('#evidenceList').filter({hasText:'test.txt'});
 await p.evaluate(()=>{window.__fileEvents=[];for(const type of ['input','change'])document.querySelector('#evidenceFile').addEventListener(type,e=>window.__fileEvents.push({type:e.type,trusted:e.isTrusted,files:[...e.target.files].map(f=>({name:f.name,size:f.size,type:f.type}))}))});
 let fileMode='native Playwright filechooser';
 try{const chooser=p.waitForEvent('filechooser',{timeout:5000});await fileInput.click();await (await chooser).setFiles(filePath)}catch(e){fileMode='Playwright setInputFiles fallback';console.error('IPAD-NATIVE-FILECHOOSER-OBSERVATION',String(e));await fileInput.setInputFiles(filePath)}
 const beforeExplicit=await p.evaluate(()=>({events:window.__fileEvents.slice(),files:[...document.querySelector('#evidenceFile').files].map(f=>({name:f.name,size:f.size,type:f.type})),list:document.querySelector('#evidenceList').textContent}));
 try{await listItem.waitFor({timeout:3000})}catch(e){
  // Explicit synthetic event only when actual browser automation selected the real file
  // but no change/input event was delivered. If an actual event was delivered and
  // storage failed, do not mask a product/helper defect: throw original failure.
  const d=await p.evaluate(()=>({events:window.__fileEvents.slice(),files:[...document.querySelector('#evidenceFile').files].map(f=>({name:f.name,size:f.size,type:f.type})),list:document.querySelector('#evidenceList').textContent}));
  console.error('IPAD-EVIDENCE-DIAGNOSTICS',JSON.stringify({dialogs:helperDialogs,observed:d}));
  assert.ok(!d.events.some(x=>x.type==='change'),'Real change event delivered but persistence failed; no retry allowed');
  assert.deepEqual(d.files,[{name:'test.txt',size:18,type:'text/plain'}]);
  fileMode='headless file selection + explicit synthetic change (physical picker unverified)';
  await fileInput.dispatchEvent('change');
  await listItem.waitFor({timeout:7000});
 }
 const fileEvidence={mode:fileMode,beforeExplicit,events:await p.evaluate(()=>window.__fileEvents.slice())};
 assert.ok(fileEvidence.events.some(e=>e.type==='change'));
await p.reload();await p.locator('#caseTitle').filter({hasText:'入室'}).waitFor();assert.equal(await p.locator('#notes').inputValue(),'synthetic note');assert.equal(await p.locator('#model').inputValue(),'AUTOMATED TEST PC');await p.locator('#filter').selectOption('fail');assert.equal(await p.locator('.case-row').count(),1);await p.locator('#device').selectOption('iPad');assert.match(await p.locator('#counts').innerText(),/不合格 0/);await p.locator('#filter').selectOption('all');await p.locator('#device').selectOption('PC');let dl=p.waitForEvent('download');await p.locator('#export').click();let d=await dl,j=JSON.parse(fs.readFileSync(await d.path()));assert.equal(j.devices.PC.results['112101-A'].status,'fail');assert.equal(j.evidence.length,1);assert.equal(j.evidence[0].dataUrl.split(',')[1],Buffer.from('synthetic evidence').toString('base64'));return {evidence:j.evidence.length,baseline:j.baseline,fileEvidence}});
await check('正式キー・対象外キー保全とテスト消去',async()=>{await p.evaluate(()=>{localStorage.setItem('mathlab_112101','production-sentinel');localStorage.setItem('unrelated','keep')});await prep('OPEN-80');let z=await p.evaluate(()=>({real:localStorage.getItem('mathlab_112101'),other:localStorage.getItem('unrelated'),test:JSON.parse(localStorage.getItem('mathlab_test_112101')).round.currentRound.noMissClearCount}));assert.deepEqual(z,{real:'production-sentinel',other:'keep',test:80});await p.locator('#resetTest').click();await p.locator('#prepStatus').filter({hasText:'テスト用データのみ消去'}).waitFor();assert.equal(await p.evaluate(()=>localStorage.getItem('mathlab_112101')),'production-sentinel');assert.equal(await p.evaluate(()=>localStorage.getItem('mathlab_test_112101')),null);assert.match(await p.locator('#counts').innerText(),/不合格 1/)});
for(const id of ids)await check('実教材入室 '+id,async()=>{await prep(id+'-A');let q=await material(id);try{await visible(q);assert.match(q.url(),new RegExp(id));await q.locator('[data-menu="問題演習"]').click();await q.waitForFunction(()=>document.querySelector('#stage').dataset.view==='selection');assert.equal(await q.locator('#selectionGrid button').count(),100);return q.url()}finally{await q.close()}});
for(const [id,m] of Object.entries(f.metadata))for(const phase of m.examConfig.phases)await check('実教材生徒区分・開始 '+id+' '+phase,async()=>{await prep(id+'-E-'+phase);let q=await material(id);try{await visible(q);await q.locator('[data-menu="検定に挑戦"]').click();if(phase!=='early')await modal(q);await q.waitForFunction(()=>document.querySelector('#practiceScreen')?.dataset.examState==='entry');assert.match(await q.locator('#practiceScreen .question-label').innerText(),new RegExp({early:'前期',middle:'中期',late:'後期'}[phase]));await q.locator('#judgeDerivationButton').click();await q.waitForFunction(()=>document.querySelector('#practiceScreen')?.dataset.examState==='active');assert.equal(await q.locator('#examLP').getAttribute('aria-label'),'LP 残り5');assert.equal(await q.locator('#examTP').getAttribute('aria-label'),'TP 残り3');return {row:await q.locator('#rowTimerDisplay').innerText(),elapsed:await q.locator('#examElapsedDisplay').innerText()}}finally{await q.close()}});
for(const [id,m] of Object.entries(f.metadata))for(const phase of m.examConfig.phases)await check('実Worker probe '+id+' '+phase,async()=>{let q=await context.newPage();try{await q.goto(base+'mathlab/probe.html?material='+id+'&phase='+phase);await q.locator('#run').click();await q.locator('#status').filter({hasText:'応答受信'}).waitFor();const r=JSON.parse(await q.locator('#out').innerText())[0];assert.equal(r.ok,true);assert.equal(r.questions,m.examConfig.questionCount);assert.ok(r.elapsedMs<3000);return r}finally{await q.close()}});
for(const [id,m] of Object.entries(f.metadata))for(const phase of m.examConfig.phases)await check('先生選択実教材 '+id+' '+phase,async()=>{await prep(id+'-T-'+phase);let q=await material(id);try{await visible(q);await q.locator('[data-menu="検定に挑戦"]').click();await q.locator('#examTeacherPhase_'+phase).click();if(phase!=='early')await modal(q);await q.waitForFunction(()=>document.querySelector('#practiceScreen')?.dataset.examState==='entry');assert.match(await q.locator('#practiceScreen .question-label').innerText(),new RegExp({early:'前期',middle:'中期',late:'後期'}[phase]));await q.locator('#judgeDerivationButton').click();await q.waitForFunction(()=>document.querySelector('#practiceScreen')?.dataset.examState==='active');await q.locator('#backControlButton').click();await q.locator('#examAbortCancel').click();await q.waitForFunction(()=>document.querySelector('#practiceScreen')?.dataset.examState==='active');await q.locator('#backControlButton').click();await q.locator('#examAbortConfirm').click();await q.waitForFunction(()=>document.querySelector('#practiceScreen')?.dataset.examState==='entry');const r=await q.evaluate(id=>JSON.parse(localStorage.getItem('mathlab_test_'+id)),id);assert.equal(r.exam.phases[phase].examCount,0);return 'phase selected; aborted with no exam count'}finally{await q.close()}});
await check('補助 保存値SHA照合とエクスポート',async()=>{await prep('OPEN-80');await p.locator('#snapshot').click();await p.locator('#snapshotStatus').filter({hasText:'全テストキー一致'}).waitFor();await p.evaluate(()=>localStorage.setItem('mathlab_nickname','changed synthetic'));await p.locator('#snapshot').click();await p.locator('#snapshotStatus').filter({hasText:'mathlab_nickname'}).waitFor();return 'read-only compare'});
await check('模擬QUOTA 実画面の正解保存失敗・旧raw維持',async()=>{await prep('FAULT-QUOTA');let q=await material('112101');try{await visible(q);await q.locator('[data-menu="問題演習"]').click();await q.waitForFunction(()=>document.querySelector('#stage').dataset.view==='selection');await q.locator('#selectionGrid button').nth(99).click();await q.waitForFunction(()=>document.querySelector('#stage').dataset.view==='practice');const raw=await q.evaluate(()=>localStorage.getItem('mathlab_test_112101'));await q.locator('#stage13QuotaArm').click();let answer=f.sets['112101']['3'].questions[99].answer[0];await q.locator('#answerEditor').focus();for(const k of String(answer))await q.keyboard.press(k);await q.locator('#judgeDerivationButton').click();await q.locator('#learningSaveFailureDialog').waitFor({state:'visible'});assert.equal(await q.evaluate(()=>localStorage.getItem('mathlab_test_112101')),raw);return 'old raw unchanged'}finally{await q.close()}});
await check('実MathJax描画 112204',async()=>{await prep('112204-P');let q=await material('112204');try{await visible(q);await q.locator('[data-menu="問題演習"]').click();await q.waitForFunction(()=>document.querySelector('#stage').dataset.view==='selection');await q.locator('#selectionGrid button').first().click();await q.waitForFunction(()=>window.MathJax?.version==='3.2.2'&&document.querySelector('#practiceScreen .question-formula mjx-container'));const r=await q.evaluate(()=>{let a=document.querySelector('#practiceScreen .question-formula mjx-container').getBoundingClientRect(),b=document.querySelector('#stage').getBoundingClientRect();return {version:MathJax.version,contains:a.width>0&&a.height>0&&a.left>=b.left-.5&&a.right<=b.right+.5}});assert.equal(r.contains,true);return r}finally{await q.close()}});
for(const id of ['OPEN-99','OPEN-79','OPEN-80'])await check('開放境界 '+id,async()=>{await prep(id);let q=await material('112101');try{await visible(q);await q.locator('[data-menu="検定に挑戦"]').click();if(id==='OPEN-80')await q.waitForFunction(()=>document.querySelector('#practiceScreen')?.dataset.examState==='entry');else await q.locator('#examEligibilityDialog').waitFor({state:'visible'});return id}finally{await q.close()}});
for(const id of ['AND-1','AND-2','AND-3','AND-4'])await check('前提AND '+id,async()=>{await prep(id);let q=await material('112203');try{if(id==='AND-4')await visible(q);else await q.locator('#directAccess').waitFor({state:'visible'});return id}finally{await q.close()}});
for(const id of ['FAULT-DELAY','FAULT-TIMEOUT','FAULT-STALE','FAULT-WORKER','FAULT-IDB'])await check('模擬 '+id,async()=>{await prep(id);let q=await material('112101');try{let pre=await q.evaluate(()=>localStorage.getItem('mathlab_test_112101'));await visible(q);await q.locator('[data-menu="検定に挑戦"]').click();if(id==='FAULT-IDB'){await q.locator('#examEligibilityDialog').waitFor({state:'visible'});return 'IDB rejected'}await q.locator('#examTeacherPhase_early').click();await q.locator('#judgeDerivationButton').click();if(id==='FAULT-DELAY'){await q.waitForFunction(()=>document.querySelector('#practiceScreen')?.dataset.examState==='active');return 'delayed accepted'}await q.waitForFunction(()=>document.querySelector('#practiceScreen')?.dataset.examState==='entry'&&!document.querySelector('#judgeDerivationButton')?.disabled,{},{timeout:9000});assert.equal(await q.evaluate(()=>localStorage.getItem('mathlab_test_112101')),pre);return 'safe rejection; raw unchanged'}finally{await q.close()}});
await check('iPad横画面相当 viewport960×640 補助ページ横溢れなし',async()=>{await p.setViewportSize({width:960,height:640});assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);await p.screenshot({path:'evidence/helper-ipad-960x640.png',fullPage:true});return {viewport: [960,640]}});
await check('IPAD-ENV WebKit/iPad user-agent, touch, DPR, 3:2 logical viewport',async()=>{
 const r=await p.evaluate(()=>({ua:navigator.userAgent,touch:navigator.maxTouchPoints,dpr:devicePixelRatio,viewport:[innerWidth,innerHeight],screen:[screen.width,screen.height]}));
 assert.match(r.ua,/iPad/);assert.equal(r.dpr,2);assert.deepEqual(r.viewport,[960,640]);
 // WebKitGTK headless may report maxTouchPoints=0 despite Playwright touch dispatch.
 // Keep raw indicator, and require captured real browser touch/pointer event instead of relying on the UA claim.
 await p.evaluate(()=>{window.__ipadEvents=[];for(const type of ['touchstart','touchend','pointerdown','pointerup','click'])document.addEventListener(type,e=>window.__ipadEvents.push({type:e.type,pointerType:e.pointerType||null,isTrusted:e.isTrusted}),{capture:true,once:true})});
 await p.locator('h1').tap();
 const events=await p.evaluate(()=>window.__ipadEvents);assert.ok(events.some(e=>e.isTrusted&&(e.type==='touchstart'||e.pointerType==='touch')),JSON.stringify({r,events}));
 return {...r,events,maxTouchPointsObservation:'engine metadata only; trusted touch/pointer input separately proven',engine:browser.version(),simulation:'Playwright WebKit, not physical Safari'};
});
// Read the rendered MathJax MathItem original TeX (not inaccessible product lexical functions).
// Strip only the blue caret marker; require current connected MathJax render and exact remaining TeX.
const assertRenderedInput=async(q,expected)=>{
 await q.waitForFunction(expected=>{
  const editor=document.querySelector('#answerEditor'),m=window.MathJax?.startup?.document?.getMathItemsWithin?.(editor)||[],current=m.filter(x=>x.typesetRoot?.isConnected&&editor.contains(x.typesetRoot));
  if(current.length!==1)return false;
  return current[0].math.replaceAll('\\color{#2563eb}{\\vert}','')===expected;
 },expected);
};
for(const id of ['112104','112202','112203','112204'])await check('IPAD-FRACTION-TOUCH '+id,async()=>{
 // The original -F fixture represents a completed phase and is read-only; use the same material's round99 fixture and its last unfinished exercise.
 await prep(id+'-D');let q=await material(id);try{
 await visible(q);await q.locator('[data-menu="問題演習"]').tap();
 await q.waitForFunction(()=>document.querySelector('#stage').dataset.view==='selection');
 await q.locator('#selectionGrid button').nth(99).tap();
 await q.waitForFunction(()=>document.querySelector('#stage').dataset.view==='practice');
 await q.waitForFunction(()=>window.MathJax?.version==='3.2.2'&&document.querySelector('#practiceScreen .question-formula mjx-container'));
 // Touchscreen taps, not direct DOM event dispatch.
 const tap=async k=>{await q.locator('#keypadAPage [data-math-key="'+k+'"]').tap()};
 await tap('2');await tap('frac');await tap('1');
 await assertRenderedInput(q,'\\dfrac{1}{2}');
 await q.waitForFunction(()=>document.querySelector('#answerEditor mjx-mfrac'));
 // Input remains unjudged; an actual key action changes the cursor, deletion changes input.
 const before=await q.evaluate(()=>({notebook:document.querySelector('#derivationNotebook').childElementCount}));
 await tap('left');await tap('right');await assertRenderedInput(q,'\\dfrac{1}{2}');
 await q.locator('#answerEditor').focus();await q.keyboard.press('Backspace');
 await assertRenderedInput(q,'\\dfrac{}{2}');
 await tap('1');await assertRenderedInput(q,'\\dfrac{1}{2}');
 await q.locator('[data-pad-switch="B"]').tap();assert.equal(await q.locator('#keypadBPage').isVisible(),true);
 await q.locator('#keypadBPage [data-pad-switch="A"]').tap();assert.equal(await q.locator('#keypadAPage').isVisible(),true);
 assert.equal(await q.evaluate(()=>document.querySelector('#derivationNotebook').childElementCount),before.notebook);
 await q.waitForFunction(()=>document.querySelector('#answerEditor mjx-mfrac'));
 const geom=await q.evaluate(()=>{
  const ed=document.querySelector('#answerEditor'),o=ed.querySelector('mjx-container'),side=ed.closest('.input-side'),s=side.getBoundingClientRect(),r=o.getBoundingClientRect();
  return {font:parseFloat(getComputedStyle(ed).fontSize),contains:r.left>=s.left-1&&r.right<=s.right+1&&r.top>=s.top-1&&r.bottom<=s.bottom+1,answer:MathJax.startup.document.getMathItemsWithin(ed).filter(x=>x.typesetRoot?.isConnected&&ed.contains(x.typesetRoot)).map(x=>x.math),focus:document.activeElement?.id,mathjax:MathJax.version};
 });
 assert.ok(geom.font>=18&&geom.font<=24);assert.ok(geom.contains,JSON.stringify(geom));
 await q.screenshot({path:'evidence/ipad-fraction-'+id+'.png'});
 return geom;
 }finally{await q.close()}
});
await check('IPAD-LAYOUT viewport orientation and simulated logical scaling',async()=>{
 await prep('LAYOUT');let q=await material('112204');try{
 await visible(q);await q.locator('[data-menu="問題演習"]').tap();
 await q.waitForFunction(()=>document.querySelector('#stage').dataset.view==='selection');
 await q.locator('#selectionGrid button').first().tap();
 await q.waitForFunction(()=>window.MathJax?.version==='3.2.2'&&document.querySelector('#practiceScreen .question-formula mjx-container'));
 const sizes=[[960,640],[1194,834],[834,1194],[768,512],[1200,800],[960,640]],measurements=[];
 for(const [w,h] of sizes){
  await q.setViewportSize({width:w,height:h});
  await q.waitForFunction(({w,h})=>{const z=document.querySelector('#stage').getBoundingClientRect(),scale=Math.min(w/960,h/640);return Math.abs(z.width-960*scale)<=1&&Math.abs(z.height-640*scale)<=1},{w,h});
  const g=await q.evaluate(()=>{
   const stage=document.querySelector('#stage'),rect=x=>{const r=x.getBoundingClientRect();return {left:r.left,right:r.right,top:r.top,bottom:r.bottom,width:r.width,height:r.height}};
   const a=rect(stage),formula=rect(document.querySelector('#practiceScreen .question-formula mjx-container')),input=rect(document.querySelector('#answerInput')),notebook=rect(document.querySelector('#derivationNotebook'));
   return {viewport:[innerWidth,innerHeight],stage:a,formula,input,notebook,visualViewport:window.visualViewport&&[visualViewport.width,visualViewport.height,visualViewport.scale],orientation:screen.orientation?.type||null};
  });
  assert.ok(g.stage.left>=-1&&g.stage.right<=w+1&&g.stage.top>=-1&&g.stage.bottom<=h+1,JSON.stringify(g));
  assert.ok(g.formula.left>=g.stage.left-1&&g.formula.right<=g.stage.right+1&&g.formula.top>=g.stage.top-1&&g.formula.bottom<=g.stage.bottom+1,JSON.stringify(g));
  assert.ok(g.input.top>=g.notebook.bottom-1,JSON.stringify(g));measurements.push(g);
 }
 await q.screenshot({path:'evidence/ipad-layout-restored.png'});return {measurements,limit:'Viewport rotation and scale changes only; real pinch zoom and OS orientation not reproduced'};
 }finally{await q.close()}
});
await check('IPAD-KEYS touchscreen navigation + physical-key equivalent, software-keyboard scope',async()=>{
 await prep('KEYS');let q=await material('112104');try{
 await visible(q);
 await q.locator('[data-menu="問題演習"]').tap();
 await q.waitForFunction(()=>document.querySelector('#stage').dataset.view==='selection');
 await q.locator('#selectionGrid button').first().tap();
 await q.waitForFunction(()=>document.querySelector('#stage').dataset.view==='practice');
 await q.locator('#keypadAPage [data-math-key="4"]').tap();
 await assertRenderedInput(q,'4');
 await q.locator('#answerEditor').focus();await q.keyboard.press('2');await assertRenderedInput(q,'42');
 await q.keyboard.press('Backspace');await assertRenderedInput(q,'4');
 await q.locator('#backControlButton').tap();await assertRenderedInput(q,'');
 const r=await q.evaluate(()=>({answerTag:document.querySelector('#answerEditor').tagName,contentEditable:document.querySelector('#answerEditor').isContentEditable,active:document.activeElement?.id,visualViewport:window.visualViewport&&[visualViewport.width,visualViewport.height]}));return {...r,limit:'Actual iPad soft keyboard presentation not proven'};
 }finally{await q.close()}
});

await context.close();await browser.close();console.log('TOTAL',report.length,report.filter(x=>x.pass).length,report.filter(x=>!x.pass).length,'page errors',errors);if(report.some(x=>!x.pass))process.exit(1)
})().catch(e=>{console.error(e);process.exit(1)})
