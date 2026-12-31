#!/usr/bin/env node
'use strict';
/* Independent native geometry STUDY only; no cap or product modification.
 * Test-only HTTP overlay exposes already-existing rendering functions. */
const fs=require('fs'),path=require('path'),http=require('http'),crypto=require('crypto'),assert=require('node:assert/strict'),pw=require('playwright');
const args=process.argv.slice(2),arg=(k,d)=>args.includes(k)?args[args.indexOf(k)+1]:d,repo=path.resolve(arg('--repo',process.cwd())),root=repo+'/mathlab',fixture=JSON.parse(fs.readFileSync(path.resolve(arg('--fixture',path.join(__dirname,'fixtures.json'))),'utf8')),engine=arg('--browser','chromium'),device=arg('--viewport','pc'),hand=arg('--handedness','right'),out=path.resolve(arg('--out','input-limit-width-evidence')),filter=arg('--case',null),materialFilter=arg('--material',null),executable=arg('--executable',undefined);
const cases=fixture.cases.filter(x=>(!filter||new RegExp(filter).test(x.label))&&(!materialFilter||x.materialId===materialFilter));let mj;try{mj=path.dirname(require.resolve('mathjax/es5/tex-chtml.js'))}catch{}assert.ok(mj,'MathJax 3.2.2 local pin required');
const ids=Object.keys(fixture.meta.materialMetadata),allIds=['112101','112102','112103','112104','112201','112202','112203','112204','122101','122102','122103','122201','122202','122203','122301'],hash=b=>crypto.createHash('sha256').update(b).digest('hex'),sha={};for(const n of ['mathlab.html','mathlab_review_reasons.js','mathlab_materials.js','mathlab_engine.js',...allIds.map(x=>x+'_mathlab.js')])sha[n]=hash(fs.readFileSync(root+'/'+n));const mime={'.html':'text/html','.js':'application/javascript','.css':'text/css','.png':'image/png','.svg':'image/svg+xml','.woff':'font/woff','.woff2':'font/woff2'};
const HOOK=`
window.__inputLimitWidthStudy=Object.freeze({
 async selectStageProblem(roundNumber,num){
   if(examReviewState)exitExamReview();const scr=$('practiceScreen');scr.classList.remove('review-mode');delete scr.dataset.reviewMode;
   const idx=(num-1)%100,generated=await generateRoundForUI(roundNumber),d=loadLearningData(),r={...generated,progress:{},currentQuestionIndex:idx,noMissClearCount:idx,clearCount:0};
   for(let i=0;i<idx;i++)r.progress[r.questionOrder[i]]={isCleared:true,hasFirstAttemptMistake:false,latestClearNoMiss:true,notebookEntries:[]};
   d.round.currentRound=r;d.round.pendingRoundNumber=null;d.round.roundRecords=Array.from({length:roundNumber-1},(_,i)=>i+1).map(roundNumber=>({roundNumber,noMissClearCount:100,clearCount:0,completedAt:'2025-01-01T00:00:00Z'}));
   if(!await saveLearningData(d))throw Error('synthetic stage3 prerequisite save failed');
   selectionRound=roundNumber;selectionIndex=idx;await startMaterialQuestion(idx);
   if(materialQuestion?.number!==num||!materialCanEdit())throw Error('normal actual Q206 selection failed');
   activateMathInput();await this.settled();return {q:structuredClone(materialQuestion),tex:typedQuestionLabel(getMaterialAdapter(),materialQuestion,{mode:'practice',phase:roundNumber}),hint:$('derivationHintBody').textContent};
 },
 directNative(input){
   const a=getMaterialAdapter(),c=materialJudgeContext(input);
   const d=a.judgeInput(structuredClone(c)),n=window.MathLABEngine.judgeInput(structuredClone(c),a),dm=a.getForcedModel(structuredClone(c)),nm=window.MathLABEngine.getForcedModel(a,structuredClone(c));
   return {input,direct:d,native:n,directModel:dm,nativeModel:nm};
 },
 async measureHintSensitivity(){
   await this.settled();
   const hb=$('derivationHintFormula'),o=hb.querySelector('mjx-container'),box=hb.closest('.hint');if(!o||!box)throw Error('model geometry missing');
   const b=box.getBoundingClientRect(),sx=b.width/box.offsetWidth,cs=getComputedStyle(box),left=b.left+(box.clientLeft+parseFloat(cs.paddingLeft))*sx,right=b.left+(box.clientLeft+box.clientWidth-parseFloat(cs.paddingRight))*sx;
   function bounds(){const rs=[o,...o.querySelectorAll('mjx-math,mjx-mfrac,mjx-c,mjx-mo')].filter(e=>!e.closest('mjx-assistive-mml')).map(e=>e.getBoundingClientRect()).filter(r=>r.width>0&&r.height>0);const l=Math.min(...rs.map(r=>r.left)),rt=Math.max(...rs.map(r=>r.right));return {bodyFont:parseFloat(getComputedStyle(hb).fontSize),mathFont:parseFloat(getComputedStyle(o).fontSize),width:(rt-l)/sx,availableWidth:(right-left)/sx,innerOverflow:Math.max(0,left-l,rt-right)/sx,outerOverflow:Math.max(0,b.left-l,rt-b.right)/sx,scrollWidth:box.scrollWidth,clientWidth:box.clientWidth};}
   const style=hb.getAttribute('style'),mathStyle=o.getAttribute('style'),before=bounds();let body21,math26;
   try{hb.style.fontSize='21px';void hb.offsetWidth;body21=bounds();if(style===null)hb.removeAttribute('style');else hb.setAttribute('style',style);o.style.fontSize='26px';void o.offsetWidth;math26=bounds();}
   finally{if(style===null)hb.removeAttribute('style');else hb.setAttribute('style',style);if(mathStyle===null)o.removeAttribute('style');else o.setAttribute('style',mathStyle);}
   return {before,body21,math26,restored:bounds()};
 },
 async actualJudge(){
   const result=await judgeNewPracticeAnswer();await notebookTypesetQueue;await this.settled();
   const snap=practiceJudgment.snapshot();
   return {result,stage:snap.currentStage,forceTarget:snap.forceTarget,forcedModel:snap.forcedModel??null,wrong:snap.materialIncorrectCount,body:$('derivationHintBody').textContent,heading:$('derivationHintHeading').textContent,formula:$('derivationHintFormula').textContent,notebook:structuredClone(derivationNotebookEntries),actualMath:!!$('derivationHintFormula').querySelector('mjx-container'),acceptedSteps:structuredClone(snap.acceptedSteps)};
 },
 async regressionRender(){
   const a=getMaterialAdapter(),q=materialQuestion,ctx={mode:'practice',phase:practiceJudgmentRound??selectionRound};
   const expected=q.type==='linear'?mathListToTex(window.MathLABLinear.toMathList(q.expression)):window.MathLABEngine.getQuestionLabel(a,q,ctx);
   const actual=typedQuestionLabel(a,q,ctx);await this.settled();
   return {id:a.metadata.materialId,q:structuredClone(q),expected,actual,unchanged:expected===actual,display:!!document.querySelector('#practiceScreen .question-formula mjx-container mjx-math'),hasHook:typeof a.getQuestionMathList==='function'};
 },
 async renderSample(sample) {
   const q=sample.q, old=materialQuestion, adapter=getMaterialAdapter();
   const before=JSON.stringify(q), base=window.MathLABLinear.toMathList(q.expression);
   const expected=structuredClone(base);
   // Independent structure check: only leading (-scalar) before group in prefix adjacencies.
   // This is not based on hook's rendered list.
   if(sample.changed){if(expected[0]?.value!=='(')throw Error('original group missing');let depth=0,idx=-1;for(let i=0;i<expected.length;i++){if(expected[i].value==='(')depth++;if(expected[i].value===')'&&!--depth){idx=i;break;}}if(idx<0)throw Error('closing group missing');expected.splice(idx,1);expected.shift();}
   let expectedTex=mathListToTex(expected);
   materialQuestion=q;
   try{
     renderMaterialQuestion();await this.settled();
     const qf=document.querySelector('#practiceScreen .question-formula'),o=qf.querySelector('mjx-container'),mb=o?.querySelector('mjx-math');
     const observed=typedQuestionLabel(adapter,q,{mode:sample.kind,phase:sample.phase});
     const count=l=>l.filter(x=>x.type==='char'&&(x.value==='('||x.value===')')).length;
     const domMath=o?.querySelector('mjx-assistive-mml')?.textContent||'';
     const glyphs=[...o.querySelectorAll('mjx-c')].map(x=>x.className).filter(x=>/mjx-c2[89](?: |$)/.test(x));
     return {before:mathListToTex(base),expectedTex,observed,astUnchanged:JSON.stringify(q)===before,match:observed===expectedTex,expectedParenCount:count(expected),glyphParenCount:glyphs.length,domMath,mathRendered:!!mb,html:o.innerHTML.slice(0,12000),hint:$('derivationHintBody').textContent,model:$('derivationHintFormula').textContent};
   }finally{materialQuestion=old;}
 },
 async legacyQuestionReview(q,set) {
    const cfg=window.MathLABEngine.resolveExamConfig(materialConfig,set.phase), rows=set.questions.map(x=>({question:structuredClone(x),answers:[],started:false,finalCorrect:false}));
    rows[0]={question:structuredClone(q),answers:[{kind:'judge',value:'1',result:'incorrect',stage:null}],started:true,finalCorrect:false};
    rows[0].question.number=1;
    const result={examId:'b'.repeat(32),examDate:'2020-01-01T00:00:00Z',phase:set.phase,elapsedMs:300000,result:'timeUp',correctCount:0,incorrectCount:1,rowTimeoutCount:0,noMistakeQuestionCount:0,configVersion:'synthetic',generationVersion:set.generationVersion,seed:set.seed,questionIdentities:rows.map((r,i)=>'synthetic-'+i),questions:rows,consecutiveCorrectCount:0,problemSetId:set.problemSetId,examSettings:cfg};
    const old=JSON.stringify(result);examShowReview(result,{type:'start'});await notebookTypesetQueue;await this.settled();
    const o=document.querySelector('#practiceScreen .question-formula mjx-container'),label=examReviewState?.labels?.get(1);
    return {astUnchanged:JSON.stringify(result)===old,success:!!o,rendered:o?.innerHTML.slice(0,12000),fallback:examReviewState?.labelFallback,tex:typedQuestionLabel(getMaterialAdapter(),q,{mode:'exam',phase:set.phase}),label};
 },

 async measure(f,previewOnly=false) {
  // Synthetic rendering only. Does not set a real question, judge, or save.
  const scr=document.getElementById('practiceScreen');
  if(examReviewState)exitExamReview();showView('practice','practice');scr.classList.remove('review-mode');delete scr.dataset.reviewMode;scr.classList.add('has-equals');$('answerInput').removeAttribute('aria-hidden');scr.dataset.inputMode='calculation';
  const rect=e=>{const r=e.getBoundingClientRect();return {left:r.left,top:r.top,right:r.right,bottom:r.bottom,width:r.width,height:r.height};};
  const union=rs=>{rs=rs.filter(r=>r.width>0&&r.height>0);if(!rs.length)return null;let left=Math.min(...rs.map(x=>x.left)),top=Math.min(...rs.map(x=>x.top)),right=Math.max(...rs.map(x=>x.right)),bottom=Math.max(...rs.map(x=>x.bottom));return {left,top,right,bottom,width:right-left,height:bottom-top};};
  const ink=o=>union([o,...o.querySelectorAll('mjx-math,mjx-mfrac,mjx-c,mjx-mo,mjx-stretchy-v,mjx-mi,mjx-mn')].filter(e=>!e.closest('mjx-assistive-mml')).map(rect));
  async function settled(){await queueMathJax(async()=>{});await document.fonts.ready;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));}
  function geom(e,box,o,baseHeight=null){const b=rect(box),r=rect(e),sx=b.width/box.offsetWidth,sy=b.height/box.offsetHeight,cs=getComputedStyle(e),l=r.left+(e.clientLeft+parseFloat(cs.paddingLeft||0))*sx,rt=r.left+(e.clientLeft+e.clientWidth-parseFloat(cs.paddingRight||0))*sx,t=baseHeight===null?b.top:b.top,bt=baseHeight===null?b.top+box.clientHeight*sy:b.top+baseHeight*sy,z=ink(o);if(!z||!(sx>0&&sy>0))throw Error('missing native mathink');return {font:parseFloat(getComputedStyle(o).fontSize),ownerFont:parseFloat(getComputedStyle(e).fontSize),width:z.width/sx,height:z.height/sy,availableWidth:(rt-l)/sx,availableHeight:(bt-t)/sy,overflowX:Math.max(0,l-z.left,z.right-rt)/sx,overflowY:Math.max(0,t-z.top,z.bottom-bt)/sy,formulaFractions:o.querySelectorAll('mjx-mfrac').length,rects:{ink:z,available:{left:l,right:rt,top:t,bottom:bt}},scaleX:sx,scaleY:sy};}
  // Current production node contract and cap, unlike synthetic injected AST.
  const cap=maxAnswerLength(),nodeCount=countMathNodes(f.list);if(nodeCount!==f.nodeCount)throw Error('independent node count disagreement');
  const list=structuredClone(f.list),editor=document.getElementById('answerEditor'),box=editor.closest('.input-side'),poses=[[list.length]];
  if(f.scope.includes('arbitrary')||f.scope.includes('provisional')){poses.push([0],[Math.floor(list.length/2)]);const fi=list.findIndex(x=>x.type==='frac');if(fi>=0)poses.push([fi,'num',0],[fi,'den',0]);}
  const input=[];
  for(const pos of poses){mathInputState.activeSide='right';mathInputState.active=true;mathInputState.pendingSuperscript=false;mathInputSides.right.root=structuredClone(list);mathInputSides.right.path=pos;renderMathInput();await settled();const o=editor.querySelector('mjx-container');if(!o)throw Error('input typeset missing');const actual=geom(editor,box,o);const oldE=editor.getAttribute('style'),oldO=o.getAttribute('style');let min18;try{editor.style.fontSize='18px';o.style.fontSize='18px';void editor.offsetWidth;min18=geom(editor,box,o);}finally{if(oldE===null)editor.removeAttribute('style');else editor.setAttribute('style',oldE);if(oldO===null)o.removeAttribute('style');else o.setAttribute('style',oldO);}input.push({cursor:pos,actual,min18});}
  // Actual practice notebook layout using an isolated synthetic submitted row.
  const tex=mathListToTex(list),qf=scr.querySelector('.question-formula'),qb=qf.closest('.question-formula-box');
  let questionFixture='expression-as-question-stress-only',qLabel=tex;
  if(f.q){try{qLabel=typedQuestionLabel(getMaterialAdapter(),f.q,{mode:f.mode||'practice',phase:f.phase||1});questionFixture='actual-fixture-question';}catch{try{qLabel=savedReviewFormula(f.q);questionFixture='saved-fixture-question';}catch{}}}
  if(typeof qLabel!=='string'){qLabel=tex;questionFixture='expression-as-question-stress-only';}
  await renderQuestionFormula(qf,qLabel);await settled();
  const qo=qf.querySelector('mjx-container');
  const question=qo?{...geom(qb,qb,qo),source:questionFixture}:null;
  const rowEntry={mode:'calculation',correct:true,rightTex:tex,hasFraction:notebookHasFraction(list)};
  renderNotebookRows([rowEntry],{review:false});await notebookTypesetQueue;await settled();
  const nr=$('derivationNotebook').querySelector('.notebook-render-row'),ne=nr?.querySelector('.note-right'),no=ne?.querySelector('mjx-container');
  if(!nr||!ne||!no)throw Error('practice notebook missing');
  const notebook={...geom(ne,nr,no,nr.classList.contains('fraction-row')?54:27),scrollWidth:nr.closest('.notebook').scrollWidth,clientWidth:nr.closest('.notebook').clientWidth,overflowStyle:getComputedStyle(nr.closest('.notebook')).overflowX};
  const oldNote=no.getAttribute('style');try{no.style.fontSize='18px';void no.offsetWidth;notebook.min18=geom(ne,nr,no,nr.classList.contains('fraction-row')?54:27);}finally{if(oldNote===null)no.removeAttribute('style');else no.setAttribute('style',oldNote);}
  // Actual step-up renderer connected to a synthetic presentation-only model.
  // The synthetic model is not a judgment or a claim that the material emits it.
  const oldJudgment=practiceJudgment,oldForce=forceTarget,oldQ=materialQuestion;
  try{
    materialQuestion=f.q||oldQ;forceTarget=null;practiceJudgment={snapshot:()=>({pendingSupport:{count:3,required:true,model:{stage:1,input:f.raw,message:'合成幅検証'}}})};
    renderMaterialHints('',true);await settled();
  }finally{practiceJudgment=oldJudgment;forceTarget=oldForce;materialQuestion=oldQ;}
  const hb=$('derivationHintFormula'),ho=hb.querySelector('mjx-container'),hp=hb.closest('.hint');
  if(!ho)throw Error('step-up model typeset missing');
  const stepup={...geom(hp,hp,ho),scrollWidth:hp.scrollWidth,clientWidth:hp.clientWidth,overflowStyle:getComputedStyle(hp).overflowX,syntheticModel:true};
  const oldStep=ho.getAttribute('style');try{ho.style.fontSize='18px';void ho.offsetWidth;stepup.min18=geom(hp,hp,ho);}finally{if(oldStep===null)ho.removeAttribute('style');else ho.setAttribute('style',oldStep);}
  if(previewOnly)return {input,question,notebook,stepup};
  // Read-only historical answer from synthetic serialized data. Render with the
  // actual review projection and existing notebook rows, including dedup.
  const context={materialId:f.materialId,questionType:f.materialId.startsWith('122')?'linear':'numeric',variable:f.variable||'x'};
  const events=[{kind:'judge',value:f.raw,result:'incorrect',stage:null},{kind:'judge',value:f.raw,result:'incorrect',stage:null},{kind:'judge',value:'123456789',result:'correct',stage:null}];
  let payload=events;
  if(f.legacyReview&&f.q){
   const q=structuredClone(f.q);q.number=1;
   const phase='early',c=window.MathLABEngine.resolveExamConfig(materialConfig,phase),cfg={phase,questionCount:c.questionCount,rowTimeSeconds:c.rowTimeSeconds,totalTimeSeconds:c.totalTimeSeconds,lpLimit:c.lpLimit,tpLimit:c.tpLimit,rowTimeoutMode:c.rowTimeoutMode},count=cfg.questionCount;
   // All rows/formal counts are structurally valid but synthetic: saved old
   // generation zero forces the product's savedReviewFormula fallback.
   const rows=Array.from({length:count},(_,i)=>({question:{...structuredClone(q),number:i+1},answers:i===0?events:[],started:i===0,finalCorrect:i===0}));
   payload={examId:'a'.repeat(32),examDate:'2020-01-01T00:00:00Z',phase,elapsedMs:300000,result:'timeUp',correctCount:1,incorrectCount:2,rowTimeoutCount:0,noMistakeQuestionCount:0,configVersion:'synthetic-legacy',generationVersion:0,seed:'synthetic-legacy',questionIdentities:rows.map((r,i)=>'synthetic-'+i),questions:rows,consecutiveCorrectCount:0,...(q.type==='linear'?{problemSetId:'synthetic-legacy',examSettings:cfg}:{})};
  }
  const serialized=JSON.stringify(payload);localStorage.setItem('stage13_synthetic_history',serialized);
  const loaded=JSON.parse(localStorage.getItem('stage13_synthetic_history'));
  let projected;
  if(f.legacyReview&&f.q){
    const oldResult=loaded;
    // Invoke actual history schema check and screen entry, not an injected DOM row.
    const checked=window.MathLabExamRuntime.reviewQuestions(oldResult);
    examShowReview(oldResult,{type:'start'});
    await notebookTypesetQueue;await settled();
    if(!examReviewState||!examReviewState.labelFallback||!scr.classList.contains('review-mode'))throw Error('legacy history screen/fallback not active');
    if(JSON.stringify(oldResult)!==serialized)throw Error('legacy history object mutated');
    projected=uniqueReviewNotebookEntries(checked[0].answers,context);
  }else{
    scr.classList.add('review-mode');scr.dataset.reviewMode='true';scr.classList.remove('has-equals');
    projected=uniqueReviewNotebookEntries(loaded,context);renderNotebookRows(projected,{review:true});await notebookTypesetQueue;await settled();
  }
  const row=document.querySelector('#derivationNotebook .review-error-row'),exp=row?.querySelector('.review-answer-expression'),o=exp?.querySelector('mjx-container'),status=row?.querySelector('.review-answer-status');if(!row||!o||!status)throw Error('review projection missing');
  const rr=rect(row),sc=rr.width/row.offsetWidth,cs=getComputedStyle(row),l=rr.left+(row.clientLeft+parseFloat(cs.paddingLeft))*sc,rt=rr.left+(row.clientLeft+row.clientWidth-parseFloat(cs.paddingRight))*sc,z=ink(o),baseH=row.classList.contains('fraction-row')?54:27,below=row.classList.contains('review-reason-below'),later=rect(status);
  const review={font:parseFloat(getComputedStyle(o).fontSize),width:z.width/sc,availableWidth:(rt-l)/sc,overflowX:Math.max(0,l-z.left,z.right-rt)/sc,overflowY:Math.max(0,rr.top-z.top,z.bottom-(rr.top+baseH*sc))/sc,rowHeight:rr.height/sc,baseHeight:baseH,below,reason:status.textContent,overflowFlag:row.dataset.reviewOverflow==='true',reasonOverlap:below?Math.max(0,(z.bottom-later.top)/sc):Math.max(0,(z.right-later.left)/sc),paneScrollWidth:row.closest('.notebook').scrollWidth,paneClientWidth:row.closest('.notebook').clientWidth,overflowStyle:getComputedStyle(row.closest('.notebook')).overflowX};
  if(localStorage.getItem('stage13_synthetic_history')!==serialized)throw Error('synthetic historical data modified');
  localStorage.removeItem('stage13_synthetic_history');
  // No correctness answer may be in the actual review projection.
  const correctHidden=projected.length===1&&projected[0].value===f.raw;
  return {cap,nodeCount,withinCurrentCap:nodeCount<=cap,syntheticInjection: true,legacyReview:!!f.legacyReview,input,question,notebook,stepup,review,correctHidden,projected:projected.map(x=>({result:x.result,reason:x.reason?.shortLabel})),mathjax:MathJax.version};
 },

 setCap(cap) {
  if(materialId==='112104'&&cap!==24)throw Error('112104 must retain 24');
  if(!Number.isInteger(cap)||cap<4||cap>72)throw Error('test cap invalid');
  maxAnswerLength=()=>cap;
  clearMathInput(true);
  return maxAnswerLength();
 },
 async setupPractice() {
   if(examIsActive()){const st=phaseRuntime.snapshot();phaseRuntime.stop(st.token,'STALE_RESPONSE');examRuntime.active=false;examStopTimer();phaseRuntime.returnBefore(st.token);discardExamUi();}
   if(examReviewState)exitExamReview();
   showView('start');if(!await ensureMaterialRoundSafely())throw Error('practice generation failed');
   await startMaterialQuestion(0);
   if(!materialCanEdit())throw Error('practice editor not enabled');
   activateMathInput();return true;
 },
 async setupExam(set) {
   // Isolated preverified exam fixture; generation already performed through actual Engine.
   // Start actual phase runtime and same examLoadQuestion and timer functions as product.
   // This bypasses only choice/worker/loading to expose edit-only timing test.
   if(examIsActive()){const st=phaseRuntime.snapshot();phaseRuntime.stop(st.token,'STALE_RESPONSE');examRuntime.active=false;examStopTimer();phaseRuntime.returnBefore(st.token);discardExamUi();}
   if(examReviewState)exitExamReview();
   const phase=set.phase,adapter=getMaterialAdapter(),basis=generationBasis('exam',phase);
   showView('practice','exam');
   const start=phaseRuntime.begin({phase,examConfig:adapter.metadata.examConfig,streaks:{phase:{current:0,max:0},material:{current:0,max:0}}});
   if(!start.ok)throw Error('exam begin');
   const token=start.state.token;if(!phaseRuntime.generationSucceeded(token).ok)throw Error('exam generation adoption');
   const active=phaseRuntime.firstRendered(token);if(!active.ok)throw Error('exam first rendered');
   Object.assign(examRuntime,{active:true,finished:false,examPhase:phase,settings:window.MathLABEngine.resolveExamConfig(materialConfig,phase),verifiedSet:set,basis,token,examId:'1'.repeat(32),questionIdentities:set.questions.map(q=>window.MathLABEngine.getQuestionIdentity(adapter,q,{mode:'exam',phase})),pendingSave:null,lastResult:null});
   examLoadQuestion(0);examSetTimerText(active.state);examRuntime.timerId=setInterval(()=>advanceExamClock(),100);
   if(!materialCanEdit())throw Error('exam editor not enabled');activateMathInput();return true;
 },
 stopExam(){if(examIsActive()){const st=phaseRuntime.snapshot();phaseRuntime.stop(st.token,'STALE_RESPONSE');examRuntime.active=false;examStopTimer();phaseRuntime.returnBefore(st.token);discardExamUi();}return true;},
 snapshot(){
  const exam=examIsActive(),r=exam?phaseRuntime.snapshot():null,e=$('inputLimitMessage'),j=practiceJudgment?.snapshot()??null;
  const math=$('answerEditor').querySelector('mjx-container');
  return {cap:maxAnswerLength(),root:structuredClone(mathInputSides.right.root),nodeCount:countMathNodes(mathInputSides.right.root),raw:getMaterialAnswerText(),cursor:[...mathInputSides.right.path],revision:examInputRevision,notice:e.hidden?'':e.textContent,noticeVisible:!e.hidden&&e.getClientRects().length>0,verdict:$('derivationHintHeading').dataset.verdict??null,heading:$('derivationHintHeading').textContent,hint:$('derivationHintBody').textContent,model:$('derivationHintFormula').textContent,practice:j?{materialIncorrectCount:j.materialIncorrectCount,ordinaryIncorrectCount:j.ordinaryIncorrectCount,acceptedSteps:j.acceptedSteps,answerHistory:j.answerHistory,pendingSupport:j.pendingSupport}:null,notebook:structuredClone(derivationNotebookEntries),recordRaw:rawLearningData().raw,exam:r?{state:r.state,lp:r.lp,tp:r.tp,incorrectCount:r.incorrectCount,correctCount:r.correctCount,rowTimeoutCount:r.rowTimeoutCount,rowEpoch:r.rowEpoch,deadline:r.deadline,rowRemainingMs:r.rowRemainingMs,totalRemainingMs:r.totalRemainingMs}:null,canEdit:materialCanEdit(),focus:document.activeElement?.id,mathFont:math?parseFloat(getComputedStyle(math).fontSize):null};
 },
 async settled(){await queueMathJax(async()=>{});await document.fonts.ready;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));return true;},
 async inputGeom(){
  await this.settled();
  const editor=$('answerEditor'),box=editor.closest('.input-side'),o=editor.querySelector('mjx-container');
  if(!o)throw Error('math render missing');
  const r=box.getBoundingClientRect(),sx=r.width/box.offsetWidth,sy=r.height/box.offsetHeight;
  const rr=[o,...o.querySelectorAll('mjx-math,mjx-mfrac,mjx-c,mjx-mo,mjx-mi,mjx-mn')].filter(e=>!e.closest('mjx-assistive-mml')).map(e=>e.getBoundingClientRect()).filter(q=>q.width>0&&q.height>0);
  let l=Math.min(...rr.map(x=>x.left)),rt=Math.max(...rr.map(x=>x.right)),top=Math.min(...rr.map(x=>x.top)),bt=Math.max(...rr.map(x=>x.bottom));
  return {font:parseFloat(getComputedStyle(o).fontSize),width:(rt-l)/sx,height:(bt-top)/sy,availableWidth:editor.clientWidth,availableHeight:box.clientHeight,fitWidth:(rt-l)/sx<=editor.clientWidth+.5,fitHeight:(bt-top)/sy<=box.clientHeight+.5,overflowX:getComputedStyle(box).overflowX};
 }

});
`;
const server=http.createServer((req,res)=>{try{const u=new URL(req.url,'http://localhost');if(!u.pathname.startsWith('/test/'))return res.writeHead(404).end();const n=decodeURIComponent(u.pathname.slice(6)),f=path.resolve(root,n);if(!f.startsWith(root+path.sep)||!fs.existsSync(f)||!fs.statSync(f).isFile())return res.writeHead(404).end();const b=fs.readFileSync(f);res.setHeader('content-type',mime[path.extname(f)]||'application/octet-stream');if(n==='mathlab.html'){const t=b.toString(),mark='\n})().catch(error=>{';assert.equal(t.split(mark).length,2,'unique hook insertion');return res.end(t.replace(mark,HOOK+mark));}if(n==='mathlab_materials.js'){let t=b.toString();for(const id of allIds){const re=new RegExp('("id"\\s*:\\s*"'+id+'"[^{}]*?"status"\\s*:\\s*")(open|pending)(")','g');assert.equal([...t.matchAll(re)].length,1);t=t.replace(re,'$1open$3');}return res.end(t);}return res.end(b);}catch(e){res.writeHead(500).end(String(e.stack||e));}});

const viewports={pc:{width:1280,height:800},'ipad-landscape':{width:1024,height:683},'ipad-portrait':{width:768,height:1024}};assert.ok(viewports[device]);
const variant=arg('--variant','current');const report={variant,scope:'Stage13-6..9 isolated candidate cap + actual keyboard/tap editor events; preverified synthetic exam setup bypasses worker only. Geometry measurements distinguish cap and math acceptance. No whole-width display implementation.',fixtureSHA:hash(fs.readFileSync(path.resolve(arg('--fixture',path.join(__dirname,'fixtures.json'))))),productSHA:sha,engine,device,hand,measurements:[],capProbes:[],samples:[],legitimate:[],regression:[],screenshots:[]};fs.mkdirSync(out,{recursive:true});
const notice='これ以上入力できません。式を整理しましょう。';
const eq=(a,b,m)=>assert.deepEqual(a,b,m);
const guardFields=x=>({root:x.root,nodeCount:x.nodeCount,raw:x.raw,cursor:x.cursor,practice:x.practice,notebook:x.notebook,recordRaw:x.recordRaw,revision:x.revision,heading:x.heading,hint:x.hint,model:x.model,verdict:x.verdict,exam:x.exam&&Object.fromEntries(Object.entries(x.exam).filter(([k])=>!['rowRemainingMs','totalRemainingMs'].includes(k)))});
async function probeLegit(p,f){
 const snapshot=()=>p.evaluate(()=>window.__inputLimitWidthStudy.snapshot());
 await p.evaluate(cap=>window.__inputLimitWidthStudy.setCap(cap),f.currentInputLimit);
 const initial=await snapshot();
 for(const c of f.list){assert.equal(c.type,'char');await p.keyboard.press(c.value==='×'?'*':c.value);}
 let final=await snapshot();const geom=await p.evaluate(()=>window.__inputLimitWidthStudy.inputGeom());
 assert(final.nodeCount===Math.min(f.nodeCount,f.currentInputLimit));
 assert.equal(final.raw===f.raw,f.nodeCount<=f.currentInputLimit,'complete only if cap allows');
 if(f.nodeCount>f.currentInputLimit)assert.equal(final.notice,notice);
 assert.equal(initial.recordRaw,final.recordRaw);eq(initial.practice,final.practice);
 const name=engine+'-'+device+'-legitimate-'+f.label+'.png';const ff=path.join(out,name);await p.screenshot({path:ff});report.screenshots.push({name,sha:hash(fs.readFileSync(ff))});
 return {cap:f.currentInputLimit,fixture:f.raw,nodes:f.nodeCount,actual:final.raw,actualNodes:final.nodeCount,complete:final.raw===f.raw,notice:final.notice,geom,readOnly:initial.recordRaw===final.recordRaw};
}
async function probeCap(p,id,cap,mode,meta){
 const snapshot=()=>p.evaluate(()=>window.__inputLimitWidthStudy.snapshot());
 const ready=()=>p.evaluate(()=>window.__inputLimitWidthStudy.settled());
 const keyboard=k=>p.keyboard.press(k);
 const tap=async k=>{
   const selector='[data-math-key='+JSON.stringify(k)+']';
   const loc=p.locator('#practiceScreen '+selector+':visible');
   if(device==='pc')await loc.click();else await loc.tap();
 };
 const button=async id=>{const loc=p.locator('#'+id);if(device==='pc')await loc.click();else await loc.tap();};
 const clear=async()=>{let x=await snapshot();if(x.nodeCount)await button('backControlButton');eq((await snapshot()).nodeCount,0,'clear from real button');};
 const step=async(k,op='key')=>op==='tap'?tap(k):keyboard(k);
 const steps=[];const save=(name,x)=>steps.push({name,nodeCount:x.nodeCount,raw:x.raw,cursor:x.cursor,notice:x.notice,noticeVisible:x.noticeVisible,revision:x.revision,exam:x.exam,canEdit:x.canEdit});
 await p.evaluate(cap=>window.__inputLimitWidthStudy.setCap(cap),cap);
 const initial=await snapshot();assert(initial.canEdit);
 // Actual keyboard events throughout; first and rejected event use real keypad tap/click too.
 await tap('+');for(let i=1;i<cap-1;i++)await keyboard('+');
 let s=await snapshot();eq(s.nodeCount,cap-1,'cap-1');save('cap-1',s);
 await keyboard('+');await ready();let boundary=await snapshot();eq(boundary.nodeCount,cap,'cap reached');save('cap',boundary);
 const geom=await p.evaluate(()=>window.__inputLimitWidthStudy.inputGeom());assert(geom.font>=17.95,'font under 18');await tap('+');let rej=await snapshot();eq(guardFields(rej),guardFields(boundary),'tap rejection mutated state');eq(rej.notice,notice);assert(rej.noticeVisible,'notice not visible');save('tap rejected',rej);
 await keyboard('1');let kr=await snapshot();eq(guardFields(kr),guardFields(boundary),'keyboard rejection mutated state');eq(kr.notice,notice);save('key rejected',kr);
 const name=engine+'-'+device+'-'+id+'-'+mode+'-cap'+cap+'.png';const f=path.join(out,name);await p.screenshot({path:f});report.screenshots.push({name,sha:hash(fs.readFileSync(f))});
 if(mode==='exam'){await p.waitForTimeout(350);const next=await snapshot();assert(next.exam.totalRemainingMs<boundary.exam.totalRemainingMs,'exam timer did not progress');eq(guardFields(next),guardFields(boundary),'exam clock altered non-time fields during boundary interval');save('exam clock continued',next);}
 await keyboard('ArrowLeft');let moved=await snapshot();eq(moved.nodeCount,cap);assert(JSON.stringify(moved.cursor)!==JSON.stringify(rej.cursor));save('cursor moved despite cap',moved);
 await keyboard('Delete');let d=await snapshot();eq(d.nodeCount,cap-1);eq(d.notice,'');save('delete',d);
 await tap('1');let edit=await snapshot();eq(edit.nodeCount,cap);eq(edit.notice,'');save('repair',edit);
 // Clear, reconstruct bracket and (linear) character path using actual input events.
 await clear();for(let i=0;i<cap-3;i++)await keyboard('+');
 await keyboard('(');await keyboard('2');await keyboard(')');let br=await snapshot();eq(br.nodeCount,cap);save('bracket at cap',br);
 if(meta.allowedInputKeys.includes('frac')){
   // Wrapped denominator removes 2 bracket nodes and adds one structure node.
   await tap('frac');let fr=await snapshot();eq(fr.nodeCount,cap-1,'wrapped fraction count delta');assert(fr.cursor.includes('num'));save('wrapped fraction creation',fr);
   await keyboard('1');let frFull=await snapshot();eq(frFull.nodeCount,cap);save('numerator reaches cap',frFull);
   await keyboard('2');let frReject=await snapshot();eq(guardFields(frReject),guardFields(frFull),'nested numerator rejection changed input or state');eq(frReject.notice,notice);save('fraction numerator rejected',frReject);
   // Delete numerator, move right/outside, append one, move back into empty numerator;
   // restoring removed denominator parentheses would grow by one and must be blocked.
   await keyboard('Backspace');await keyboard('ArrowRight');await keyboard('1');let outer=await snapshot();eq(outer.nodeCount,cap,'outer append');await keyboard('ArrowLeft');await keyboard('ArrowLeft');
   const restoreBefore=await snapshot();assert(restoreBefore.cursor.includes('num'),'empty numerator cursor');await keyboard('Backspace');let restoreReject=await snapshot();eq(guardFields(restoreReject),guardFields(restoreBefore),'restore over cap mutated');eq(restoreReject.notice,notice);save('fraction bracket restoration rejected',restoreReject);
   // Remove outer appended char and retry restoration; must recover original editable parentheses.
   await keyboard('ArrowRight');await keyboard('Delete');await keyboard('ArrowLeft');await keyboard('Backspace');let restore=await snapshot();eq(restore.nodeCount,cap);assert(!restore.cursor.includes('num'));eq(restore.notice,'');save('fraction restoration after deletion',restore);
 }
 await clear();
 if(meta.questionType==='linear'){
  const v=meta.allowedInputKeys.includes('x')?'x':meta.allowedInputKeys.find(k=>/^[a-z]$/.test(k));assert(v,'linear allowed keys');
  for(let i=0;i<cap-1;i++)await keyboard('1');
  await keyboard(v);let last=await snapshot();eq(last.nodeCount,cap);await keyboard(v);let denied=await snapshot();eq(guardFields(denied),guardFields(last),'linear character rejection');eq(denied.notice,notice);save('linear variable rejection',denied);await clear();
 }
 const end=await snapshot();eq(end.recordRaw,initial.recordRaw,'persistent record changed during editor operations');eq(end.practice,initial.practice,'judgment changed during editor operations');eq(end.notebook,initial.notebook,'notebook changed during editor operations');eq(end.verdict,initial.verdict,'verdict changed during cap operations');
 if(mode==='exam')eq(Object.fromEntries(Object.entries(end.exam).filter(([k])=>!['rowRemainingMs','totalRemainingMs'].includes(k))),Object.fromEntries(Object.entries(initial.exam).filter(([k])=>!['rowRemainingMs','totalRemainingMs'].includes(k))),'exam counters changed during cap operations');
 return {id,cap,mode,ok:true,steps,geom};
}
(async()=>{let browser;try{await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port+'/test/';
 browser=await pw[engine].launch({headless:true,...(executable?{executablePath:executable}:{}),...(engine==='chromium'?{args:['--no-sandbox','--disable-dev-shm-usage']}:{})});report.browserVersion=browser.version();
 for(const id of ids.filter(id=>!materialFilter||id===materialFilter)){
 const c=await browser.newContext({viewport:viewports[device],hasTouch:device!=='pc'}),p=await c.newPage(),errors=[];
 try{p.setDefaultTimeout(60000);p.on('pageerror',e=>errors.push(String(e.stack||e)));await c.route('**/*',r=>{const u=r.request().url();if(u.startsWith(base))return r.continue();const pre='https://cdn.jsdelivr.net/npm/mathjax@3/es5/';if(u.startsWith(pre)){const f=path.resolve(mj,u.slice(pre.length).split('?')[0]);if(f.startsWith(mj+path.sep)&&fs.existsSync(f)&&fs.statSync(f).isFile())return r.fulfill({path:f,headers:{'access-control-allow-origin':'*','content-type':mime[path.extname(f)]||'application/octet-stream'}});}return r.abort();});
 await p.addInitScript(({hand})=>{localStorage.setItem('mathlab_number','9999');localStorage.setItem('mathlab_nickname','入力制限合成検証');localStorage.setItem('mathlab_handedness',hand);localStorage.setItem('mathlab_other_setting','INPUT_CAP_SYNTHETIC_SENTINEL');},{hand});
 await p.goto(base+'mathlab.html?material='+id,{waitUntil:'domcontentloaded'});await p.waitForFunction(id=>window.MathLabMaterial?.metadata?.materialId===id&&typeof window.__inputLimitWidthStudy?.measure==='function'&&document.querySelector('#stage')?.style.visibility==='visible',id,{timeout:60000});
 const md=fixture.meta.materialMetadata[id];
 const practice=await p.evaluate(()=>window.__inputLimitWidthStudy.setupPractice());assert(practice);
 // A separate actual generated Q206 flow in throwaway synthetic progress:
 // compare two mistakes, true model, standard input, independent old notation.
 const actual=[];
 for(const [cap,label] of [[20,'standard20'],[22,'legacy22'],[24,'legacy22']]){
   const start=await p.evaluate(()=>window.__inputLimitWidthStudy.selectStageProblem(3,206));
   assert.equal(start.q.number,206);eq(start.q,fixture.q206);assert(start.tex.startsWith('-7'));
   await p.evaluate(v=>window.__inputLimitWidthStudy.setCap(v),cap);
   for(const k of '999')await p.keyboard.press(k);
   const j1=await p.evaluate(()=>window.__inputLimitWidthStudy.actualJudge());
   assert.equal(j1.wrong,1);assert(!j1.actualMath);
   const mid=await p.evaluate(()=>window.__inputLimitWidthStudy.snapshot());
   if(mid.nodeCount)await p.locator('#backControlButton').click();
   for(const k of '998')await p.keyboard.press(k);
   const j2=await p.evaluate(()=>window.__inputLimitWidthStudy.actualJudge());
   assert.equal(j2.wrong,2);assert(j2.actualMath&&j2.forcedModel?.input);
   const contract=await p.evaluate(()=>window.__inputLimitWidthStudy.directNative('-7×(-12y)+(-7)×(-12)'));assert.equal(contract.direct.result,'incorrect');assert.equal(contract.native.result,'intermediate');assert.notEqual(contract.directModel,contract.nativeModel);const sensitivity=await p.evaluate(()=>window.__inputLimitWidthStudy.measureHintSensitivity());const fn=path.join(out,engine+'-'+device+'-actual-model-cap'+cap+'.png');await p.screenshot({path:fn});report.screenshots.push({name:path.basename(fn),sha:hash(fs.readFileSync(fn))});
   const reset=await p.evaluate(()=>window.__inputLimitWidthStudy.snapshot());
   if(reset.nodeCount)await p.locator('#backControlButton').click();
   const x=fixture.cases.find(x=>x.label===label+'-cap'+cap);for(const c of x.list)await p.keyboard.press(c.value==='×'?'*':c.value);
   let entered=await p.evaluate(()=>window.__inputLimitWidthStudy.snapshot());eq(entered.raw,x.raw);
   const j3=await p.evaluate(()=>window.__inputLimitWidthStudy.actualJudge());
   actual.push({cap,start,j1,j2,contract,sensitivity,entered:entered.raw,j3,actualModel:j2.forcedModel.input,standardModel:j2.forcedModel.input==='-7×(-12y)+(-7)×(-12)'});
 }
 report.actual=actual;
 for(const v of actual){assert.equal(v.j3.result,'intermediate');assert(v.standardModel);}
 report.unary=[];
 for(const num of [61,62,63,64]){
  const start=await p.evaluate(num=>window.__inputLimitWidthStudy.selectStageProblem(1,num),num);
  assert(+start.q.id>=24&&+start.q.id<=27&&start.tex.startsWith('-'));
  await p.evaluate(()=>window.__inputLimitWidthStudy.setCap(22));
  for(const k of '999')await p.keyboard.press(k);
  const j1=await p.evaluate(()=>window.__inputLimitWidthStudy.actualJudge());
  let ss=await p.evaluate(()=>window.__inputLimitWidthStudy.snapshot());if(ss.nodeCount)await p.locator('#backControlButton').click();
  for(const k of '998')await p.keyboard.press(k);
  const j2=await p.evaluate(()=>window.__inputLimitWidthStudy.actualJudge());
  assert(j1.wrong===1&&j2.wrong===2&&j2.actualMath&&j2.forcedModel?.input.startsWith('-1×'));
  const contract=await p.evaluate(value=>window.__inputLimitWidthStudy.directNative(value),j2.forcedModel.input);assert.equal(contract.direct.result,'incorrect');assert.equal(contract.native.result,'intermediate');const sensitivity=await p.evaluate(()=>window.__inputLimitWidthStudy.measureHintSensitivity());const fn=path.join(out,engine+'-'+device+'-actual-unary-id'+start.q.id+'.png');await p.screenshot({path:fn});report.screenshots.push({name:path.basename(fn),sha:hash(fs.readFileSync(fn))});
  ss=await p.evaluate(()=>window.__inputLimitWidthStudy.snapshot());if(ss.nodeCount)await p.locator('#backControlButton').click();
  for(const k of j2.forcedModel.input)await p.keyboard.press(k==='×'?'*':k);
  const entered=await p.evaluate(()=>window.__inputLimitWidthStudy.snapshot());eq(entered.raw,j2.forcedModel.input);
  const j3=await p.evaluate(()=>window.__inputLimitWidthStudy.actualJudge());assert.equal(j3.result,'intermediate');
  report.unary.push({start,j1,j2,contract,sensitivity,entered:entered.raw,j3});
 }
 assert.equal(errors.length,0,errors.join(' | '));
 }catch(e){report.capProbes.push({id,ok:false,error:String(e.stack||e),pageErrors:errors});console.error('PAGE ERROR',id,e.message);}finally{await c.close();}
 }
 }catch(e){report.fatal=String(e.stack||e);console.error(report.fatal);}finally{if(browser)await browser.close();await new Promise(r=>server.close(r));
 report.complete=!report.fatal&&report.capProbes.length===0&&report.actual?.length===3&&report.unary?.length===4;fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2));console.log(JSON.stringify({complete:report.complete,cases:report.measurements.length,expectedCases:report.expectedCases,capProbes:report.capProbes.length,expectedCapProbes:report.expectedCapProbes}));if(!report.complete)process.exitCode=1;
 }
})();
