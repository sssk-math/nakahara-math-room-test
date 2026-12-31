#!/usr/bin/env node
'use strict';
/* Independent native geometry STUDY only; no cap or product modification.
 * Test-only HTTP overlay exposes already-existing rendering functions. */
const fs=require('fs'),path=require('path'),http=require('http'),crypto=require('crypto'),assert=require('node:assert/strict'),pw=require('playwright');
const args=process.argv.slice(2),arg=(k,d)=>args.includes(k)?args[args.indexOf(k)+1]:d,repo=path.resolve(arg('--repo',process.cwd())),root=repo+'/mathlab',fixture=JSON.parse(fs.readFileSync(path.resolve(arg('--fixture',path.join(__dirname,'fixtures.json'))),'utf8')),engine=arg('--browser','chromium'),device=arg('--viewport','pc'),hand=arg('--handedness','right'),out=path.resolve(arg('--out','input-limit-width-evidence')),filter=arg('--case',null),materialFilter=arg('--material',null),executable=arg('--executable',undefined);
const variant=arg('--variant','baseline');const cases=fixture.cases.filter(x=>(!filter||new RegExp(filter).test(x.label))&&(!materialFilter||x.materialId===materialFilter));let mj;try{mj=path.dirname(require.resolve('mathjax/es5/tex-chtml.js'))}catch{}assert.ok(mj,'MathJax 3.2.2 local pin required');
const ids=Object.keys(fixture.meta.materialMetadata),hash=b=>crypto.createHash('sha256').update(b).digest('hex'),sha={};for(const n of ['mathlab.html','mathlab_review_reasons.js','mathlab_materials.js','mathlab_engine.js',...ids.map(x=>x+'_mathlab.js')])sha[n]=hash(fs.readFileSync(root+'/'+n));const mime={'.html':'text/html','.js':'application/javascript','.css':'text/css','.png':'image/png','.svg':'image/svg+xml','.woff':'font/woff','.woff2':'font/woff2'};
const HOOK=`
const __stage1311NativeCap=maxAnswerLength;
window.__inputLimitWidthStudy=Object.freeze({
 async selectModelQuestion(roundNumber,num){
   if(examReviewState)exitExamReview();const scr=$('practiceScreen');scr.classList.remove('review-mode');delete scr.dataset.reviewMode;
   const idx=(num-1)%100,generated=await generateRoundForUI(roundNumber),d=loadLearningData(),r={...generated,progress:{},currentQuestionIndex:idx,noMissClearCount:idx,clearCount:0};
   for(let i=0;i<idx;i++)r.progress[r.questionOrder[i]]={isCleared:true,hasFirstAttemptMistake:false,latestClearNoMiss:true,notebookEntries:[]};
   d.round.currentRound=r;d.round.pendingRoundNumber=null;d.round.roundRecords=Array.from({length:roundNumber-1},(_,i)=>i+1).map(roundNumber=>({roundNumber,noMissClearCount:100,clearCount:0,completedAt:'2025-01-01T00:00:00Z'}));
   if(!await saveLearningData(d))throw Error('synthetic stage3 prerequisite save failed');
   selectionRound=roundNumber;selectionIndex=idx;await startMaterialQuestion(idx);if(materialQuestion?.number!==num||!materialCanEdit())throw Error('actual Q206 start failed');activateMathInput();await this.settled();
   return structuredClone(materialQuestion);
 },
 async actualJudge(){
   const result=await judgeMaterialAnswer();await notebookTypesetQueue;await this.settled();
   const z=practiceJudgment.snapshot(),hb=$('derivationHintFormula'),o=hb.querySelector('mjx-container'),box=hb.closest('.hint');let geom=null;
   if(o&&box){const b=box.getBoundingClientRect(),sx=b.width/box.offsetWidth,cs=getComputedStyle(box),left=b.left+(box.clientLeft+parseFloat(cs.paddingLeft))*sx,right=b.left+(box.clientLeft+box.clientWidth-parseFloat(cs.paddingRight))*sx;
    const rs=[o,...o.querySelectorAll('mjx-math,mjx-mfrac,mjx-c,mjx-mo')].filter(x=>!x.closest('mjx-assistive-mml')).map(x=>x.getBoundingClientRect()).filter(r=>r.width>0&&r.height>0),l=Math.min(...rs.map(r=>r.left)),rt=Math.max(...rs.map(r=>r.right));const old=box.scrollLeft;box.scrollLeft=999999;let pos=box.scrollLeft;box.scrollLeft=-999999;let neg=box.scrollLeft;box.scrollLeft=old;
    geom={font:parseFloat(getComputedStyle(o).fontSize),width:(rt-l)/sx,availableWidth:(right-left)/sx,innerOverflow:Math.max(0,left-l,rt-right)/sx,outerOverflow:Math.max(0,b.left-l,rt-b.right)/sx,scrollWidth:box.scrollWidth,clientWidth:box.clientWidth,pos,neg,assistiveText:o.querySelector('mjx-assistive-mml')?.textContent,marker:o.parentElement?.dataset.formulaOverflow};}
   return {result,wrong:z.materialIncorrectCount,model:z.forcedModel,notebook:structuredClone(derivationNotebookEntries),geom}; 
 },
 async measure(f,previewOnly=false) {
  // Synthetic rendering only. Does not set a real question, judge, or save.
  const scr=document.getElementById('practiceScreen');
  if(examReviewState)exitExamReview();showView('practice','practice');scr.classList.remove('review-mode');delete scr.dataset.reviewMode;scr.classList.add('has-equals');$('answerInput').removeAttribute('aria-hidden');scr.dataset.inputMode='calculation';
  const rect=e=>{const r=e.getBoundingClientRect();return {left:r.left,top:r.top,right:r.right,bottom:r.bottom,width:r.width,height:r.height};};
  const union=rs=>{rs=rs.filter(r=>r.width>0&&r.height>0);if(!rs.length)return null;let left=Math.min(...rs.map(x=>x.left)),top=Math.min(...rs.map(x=>x.top)),right=Math.max(...rs.map(x=>x.right)),bottom=Math.max(...rs.map(x=>x.bottom));return {left,top,right,bottom,width:right-left,height:bottom-top};};
  const ink=o=>union([o,...o.querySelectorAll('mjx-math,mjx-mfrac,mjx-c,mjx-mo,mjx-stretchy-v,mjx-mi,mjx-mn')].filter(e=>!e.closest('mjx-assistive-mml')).map(rect));
  async function settled(){await queueMathJax(async()=>{});await document.fonts.ready;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));}
  function scrollDiag(box,o){
    const r=rect(box),sx=r.width/box.offsetWidth,old=box.scrollLeft,oldTop=box.scrollTop;
    function attempt(){
      const cs=getComputedStyle(box),sw=box.scrollWidth,cw=box.clientWidth,sTop=box.scrollTop;
      box.scrollLeft=999999;const pos=box.scrollLeft;box.scrollLeft=-999999;const neg=box.scrollLeft;box.scrollLeft=old;box.scrollTop=oldTop;
      return {scrollWidth:sw,clientWidth:cw,overflowX:cs.overflowX,overflowY:cs.overflowY,positiveScrollLeft:pos,negativeScrollLeft:neg,restoredScrollLeft:box.scrollLeft,scrollTop:sTop};
    }
    const markers=[];for(let e=o;e;e=e.parentElement){if(e.dataset&&(e.dataset.formulaOverflow!==undefined||e.dataset.reviewOverflow!==undefined))markers.push({tag:e.tagName,id:e.id,formulaOverflow:e.dataset.formulaOverflow,reviewOverflow:e.dataset.reviewOverflow});if(e===box)break;}const original=attempt(),assist=[...o.querySelectorAll('mjx-assistive-mml')];
    const assistive=assist.map(a=>({text:a.textContent,rect:rect(a),scrollWidth:a.scrollWidth,clientWidth:a.clientWidth,clip:getComputedStyle(a).clip,clipPath:getComputedStyle(a).clipPath,overflow:getComputedStyle(a).overflow,display:getComputedStyle(a).display,position:getComputedStyle(a).position,ariaHidden:a.getAttribute('aria-hidden')}));
    const styles=assist.map(a=>a.getAttribute('style'));let withoutAssistive;
    try{for(const a of assist)a.style.setProperty('display','none','important');void box.offsetWidth;withoutAssistive=attempt();}
    finally{for(let i=0;i<assist.length;i++){if(styles[i]===null)assist[i].removeAttribute('style');else assist[i].setAttribute('style',styles[i]);}box.scrollLeft=old;box.scrollTop=oldTop;void box.offsetWidth;}
    const restored=attempt(),z=ink(o);
    const outside=z?Math.max(0,r.left-z.left,z.right-r.right)/sx:null;
    return {original,withoutAssistive,restored,markers,assistive,assistivePreserved:assist.every((a,i)=>a.getAttribute('style')===styles[i]&&a.textContent===assistive[i].text),outerInkOverflow:outside,boxRect:r,inkRect:z};
  }
  function geom(e,box,o,baseHeight=null){const b=rect(box),r=rect(e),sx=b.width/box.offsetWidth,sy=b.height/box.offsetHeight,cs=getComputedStyle(e),l=r.left+(e.clientLeft+parseFloat(cs.paddingLeft||0))*sx,rt=r.left+(e.clientLeft+e.clientWidth-parseFloat(cs.paddingRight||0))*sx,t=baseHeight===null?b.top:b.top,bt=baseHeight===null?b.top+box.clientHeight*sy:b.top+baseHeight*sy,z=ink(o);if(!z||!(sx>0&&sy>0))throw Error('missing native mathink');return {font:parseFloat(getComputedStyle(o).fontSize),ownerFont:parseFloat(getComputedStyle(e).fontSize),width:z.width/sx,height:z.height/sy,availableWidth:(rt-l)/sx,availableHeight:(bt-t)/sy,overflowX:Math.max(0,l-z.left,z.right-rt)/sx,overflowY:Math.max(0,t-z.top,z.bottom-bt)/sy,formulaFractions:o.querySelectorAll('mjx-mfrac').length,rects:{ink:z,available:{left:l,right:rt,top:t,bottom:bt}},scaleX:sx,scaleY:sy};}
  // Current production node contract and cap, unlike synthetic injected AST.
  const cap=maxAnswerLength(),nodeCount=countMathNodes(f.list);if(nodeCount!==f.nodeCount)throw Error('independent node count disagreement');
  const list=structuredClone(f.list),editor=document.getElementById('answerEditor'),box=editor.closest('.input-side'),poses=[[list.length]];
  if(f.scope.includes('arbitrary')||f.scope.includes('provisional')){poses.push([0],[Math.floor(list.length/2)]);const fi=list.findIndex(x=>x.type==='frac');if(fi>=0)poses.push([fi,'num',0],[fi,'den',0]);}
  const input=[];
  for(const pos of poses){mathInputState.activeSide='right';mathInputState.active=true;mathInputState.pendingSuperscript=false;mathInputSides.right.root=structuredClone(list);mathInputSides.right.path=pos;renderMathInput();await settled();const o=editor.querySelector('mjx-container');if(!o)throw Error('input typeset missing');const actual=geom(editor,box,o);const oldE=editor.getAttribute('style'),oldO=o.getAttribute('style');let min18;try{editor.style.fontSize='18px';o.style.fontSize='18px';void editor.offsetWidth;min18=geom(editor,box,o);}finally{if(oldE===null)editor.removeAttribute('style');else editor.setAttribute('style',oldE);if(oldO===null)o.removeAttribute('style');else o.setAttribute('style',oldO);}input.push({cursor:pos,actual,min18,scroll:scrollDiag(box,o)});}
  // Actual practice notebook layout using an isolated synthetic submitted row.
  const tex=mathListToTex(list),qf=scr.querySelector('.question-formula'),qb=qf.closest('.question-formula-box');
  let questionFixture='expression-as-question-stress-only',qLabel=tex;
  if(f.q){try{qLabel=typedQuestionLabel(getMaterialAdapter(),f.q,{mode:f.mode||'practice',phase:f.phase||1});questionFixture='actual-fixture-question';}catch{try{qLabel=savedReviewFormula(f.q);questionFixture='saved-fixture-question';}catch{}}}
  if(typeof qLabel!=='string'){qLabel=tex;questionFixture='expression-as-question-stress-only';}
  await renderQuestionFormula(qf,qLabel);await settled();
  const qo=qf.querySelector('mjx-container');
  const question=qo?{...geom(qb,qb,qo),source:questionFixture,scroll:scrollDiag(qb,qo)}:null;
  const rowEntry={mode:'calculation',correct:true,rightTex:tex,hasFraction:notebookHasFraction(list)};
  renderNotebookRows([rowEntry],{review:false});await notebookTypesetQueue;await settled();
  const nr=$('derivationNotebook').querySelector('.notebook-render-row'),ne=nr?.querySelector('.note-right'),no=ne?.querySelector('mjx-container');
  if(!nr||!ne||!no)throw Error('practice notebook missing');
  const notebook={...geom(ne,nr,no,nr.classList.contains('fraction-row')?54:27),scrollWidth:nr.closest('.notebook').scrollWidth,clientWidth:nr.closest('.notebook').clientWidth,overflowStyle:getComputedStyle(nr.closest('.notebook')).overflowX,scroll:scrollDiag(nr.closest('.notebook'),no)};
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
  const stepup={...geom(hp,hp,ho),scrollWidth:hp.scrollWidth,clientWidth:hp.clientWidth,overflowStyle:getComputedStyle(hp).overflowX,syntheticModel:true,scroll:scrollDiag(hp,ho)};
  const oldStep=ho.getAttribute('style');try{ho.style.fontSize='18px';void ho.offsetWidth;stepup.min18=geom(hp,hp,ho);}finally{if(oldStep===null)ho.removeAttribute('style');else ho.setAttribute('style',oldStep);}
  if(previewOnly)return {input,question,notebook,stepup};
  // Read-only historical answer from synthetic serialized data. Render with the
  // actual review projection and existing notebook rows, including dedup.
  const context={materialId:f.materialId,questionType:f.materialId.startsWith('122')?'linear':'numeric',variable:f.variable||'x'};
  const expectedReviewRaw=f.legacyActualIntermediate?Array(18).fill('9').join('+'):f.raw;
  const events=f.legacyActualIntermediate?[{kind:'judge',value:f.raw,result:'intermediate',stage:1},{kind:'judge',value:expectedReviewRaw,result:'incorrect',stage:null},{kind:'judge',value:'123456789',result:'correct',stage:null}]:[{kind:'judge',value:f.raw,result:'incorrect',stage:null},{kind:'judge',value:f.raw,result:'incorrect',stage:null},{kind:'judge',value:'123456789',result:'correct',stage:null}];
  let payload=events;
  if(f.legacyReview&&f.q){
   const q=structuredClone(f.q);q.number=1;
   const phase='early',c=window.MathLABEngine.resolveExamConfig(materialConfig,phase),cfg={phase,questionCount:c.questionCount,rowTimeSeconds:c.rowTimeSeconds,totalTimeSeconds:c.totalTimeSeconds,lpLimit:c.lpLimit,tpLimit:c.tpLimit,rowTimeoutMode:c.rowTimeoutMode},count=cfg.questionCount;
   // All rows/formal counts are structurally valid but synthetic: saved old
   // generation zero forces the product's savedReviewFormula fallback.
   const rows=Array.from({length:count},(_,i)=>({question:{...structuredClone(q),number:i+1},answers:i===0?events:[],started:i===0,finalCorrect:i===0}));
   payload={examId:'a'.repeat(32),examDate:'2020-01-01T00:00:00Z',phase,elapsedMs:300000,result:'timeUp',correctCount:1,incorrectCount:f.legacyActualIntermediate?1:2,rowTimeoutCount:0,noMistakeQuestionCount:0,configVersion:'synthetic-legacy',generationVersion:0,seed:'synthetic-legacy',questionIdentities:rows.map((r,i)=>'synthetic-'+i),questions:rows,consecutiveCorrectCount:0,...(q.type==='linear'?{problemSetId:'synthetic-legacy',examSettings:cfg}:{})};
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
  const review={font:parseFloat(getComputedStyle(o).fontSize),width:z.width/sc,availableWidth:(rt-l)/sc,overflowX:Math.max(0,l-z.left,z.right-rt)/sc,overflowY:Math.max(0,rr.top-z.top,z.bottom-(rr.top+baseH*sc))/sc,rowHeight:rr.height/sc,baseHeight:baseH,below,reason:status.textContent,overflowFlag:row.dataset.reviewOverflow==='true',reasonOverlap:below?Math.max(0,(z.bottom-later.top)/sc):Math.max(0,(z.right-later.left)/sc),paneScrollWidth:row.closest('.notebook').scrollWidth,paneClientWidth:row.closest('.notebook').clientWidth,overflowStyle:getComputedStyle(row.closest('.notebook')).overflowX,scroll:scrollDiag(row.closest('.notebook'),o)};
  if(localStorage.getItem('stage13_synthetic_history')!==serialized)throw Error('synthetic historical data modified');
  localStorage.removeItem('stage13_synthetic_history');
  // No correctness answer may be in the actual review projection.
  const correctHidden=projected.length===1&&projected[0].value===expectedReviewRaw;
  return {cap,nativeCap:__stage1311NativeCap(),nodeCount,withinCurrentCap:nodeCount<=cap,syntheticInjection: true,legacyReview:!!f.legacyReview,input,question,notebook,stepup,review,correctHidden,projected:projected.map(x=>({result:x.result,reason:x.reason?.shortLabel})),mathjax:MathJax.version};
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
  return {cap:maxAnswerLength(),nativeCap:__stage1311NativeCap(),root:structuredClone(mathInputSides.right.root),nodeCount:countMathNodes(mathInputSides.right.root),raw:getMaterialAnswerText(),cursor:[...mathInputSides.right.path],revision:examInputRevision,notice:e.hidden?'':e.textContent,noticeVisible:!e.hidden&&e.getClientRects().length>0,verdict:$('derivationHintHeading').dataset.verdict??null,heading:$('derivationHintHeading').textContent,hint:$('derivationHintBody').textContent,model:$('derivationHintFormula').textContent,practice:j?{materialIncorrectCount:j.materialIncorrectCount,ordinaryIncorrectCount:j.ordinaryIncorrectCount,acceptedSteps:j.acceptedSteps,answerHistory:j.answerHistory,pendingSupport:j.pendingSupport}:null,notebook:structuredClone(derivationNotebookEntries),recordRaw:rawLearningData().raw,exam:r?{state:r.state,lp:r.lp,tp:r.tp,incorrectCount:r.incorrectCount,correctCount:r.correctCount,rowTimeoutCount:r.rowTimeoutCount,rowEpoch:r.rowEpoch,deadline:r.deadline,rowRemainingMs:r.rowRemainingMs,totalRemainingMs:r.totalRemainingMs}:null,canEdit:materialCanEdit(),focus:document.activeElement?.id,mathFont:math?parseFloat(getComputedStyle(math).fontSize):null};
 },
 setProbeMode(mode,delay=0){
  if(window.__probeOriginal){MathJax.typesetPromise=window.__probeOriginal;delete window.__probeOriginal;}
  if(mode==='restore')return;
  const orig=MathJax.typesetPromise;window.__probeOriginal=orig;
  MathJax.typesetPromise=function(elements){
    if(elements?.some(e=>e?.dataset?.tripleInputMeasure==='true')){
      if(mode==='fail')return Promise.reject(new Error('synthetic probe failure'));
      if(mode==='delay'||mode==='timeout')return new Promise((resolve,reject)=>setTimeout(()=>Promise.resolve().then(()=>orig.call(this,elements)).then(resolve,reject),delay));
    }
    return orig.call(this,elements);
  };
 },
 async inputOnlySettled(){await mathTripleInputQueue;return this.snapshot();},
 expireSyntheticRow(){
  const prior=phaseRuntime.snapshot(),t=prior.rowDeadline+1;
  const result=phaseRuntime.tick({token:prior.token,rowEpoch:prior.rowEpoch,at:t,pendingInput:getMaterialAnswerText(),inputRevision:examInputRevision});
  applyExamClockResult(result,prior);return result;
 },
 async resetEditor(){clearMathInput(true);activateMathInput();await this.settled();return true;},
 async settled(){
  if(typeof mathTripleInputQueue!=='undefined')await mathTripleInputQueue;
  if(typeof tripleInputQueue!=='undefined')await tripleInputQueue;
  if(typeof tripleInputTail!=='undefined')await tripleInputTail;
  if(typeof tripleEditQueue!=='undefined')await tripleEditQueue;
  if(typeof mathInputOperationQueue!=='undefined')await mathInputOperationQueue;
  await queueMathJax(async()=>{});await document.fonts.ready;
  await new Promise(r=>requestAnimationFrame(r));
  return true;
 },
 async inputGeom(){
  const editor=$('answerEditor'),box=editor.closest('.input-side'),o=editor.querySelector('mjx-container');
  if(!o)throw Error('math render missing');
  const r=box.getBoundingClientRect(),sx=r.width/box.offsetWidth,sy=r.height/box.offsetHeight;
  const rr=[o,...o.querySelectorAll('mjx-math,mjx-mfrac,mjx-c,mjx-mo,mjx-mi,mjx-mn')].filter(e=>!e.closest('mjx-assistive-mml')).map(e=>e.getBoundingClientRect()).filter(q=>q.width>0&&q.height>0);
  let l=Math.min(...rr.map(x=>x.left)),rt=Math.max(...rr.map(x=>x.right)),top=Math.min(...rr.map(x=>x.top)),bt=Math.max(...rr.map(x=>x.bottom));
  let old=box.scrollLeft;box.scrollLeft=99999;let scrollPos=box.scrollLeft;box.scrollLeft=-99999;let scrollNeg=box.scrollLeft;box.scrollLeft=old;
  return {font:parseFloat(getComputedStyle(o).fontSize),width:(rt-l)/sx,height:(bt-top)/sy,availableWidth:editor.clientWidth,availableHeight:box.clientHeight,fitWidth:(rt-l)/sx<=editor.clientWidth+.5,fitHeight:(bt-top)/sy<=box.clientHeight+.5,outerOverflow:Math.max(0,r.left-l,rt-r.right)/sx,scrollWidth:box.scrollWidth,clientWidth:box.clientWidth,scrollPos,scrollNeg,assistiveText:o.querySelector('mjx-assistive-mml')?.textContent??null,overflowX:getComputedStyle(box).overflowX};
 }

});
`;
const server=http.createServer((req,res)=>{try{const u=new URL(req.url,'http://localhost');if(!u.pathname.startsWith('/test/'))return res.writeHead(404).end();const n=decodeURIComponent(u.pathname.slice(6)),f=path.resolve(root,n);if(!f.startsWith(root+path.sep)||!fs.existsSync(f)||!fs.statSync(f).isFile())return res.writeHead(404).end();const b=fs.readFileSync(f);res.setHeader('content-type',mime[path.extname(f)]||'application/octet-stream');if(n==='mathlab.html'){const t=b.toString(),mark='\n})().catch(error=>{';assert.equal(t.split(mark).length,2,'unique hook insertion');return res.end(t.replace(mark,HOOK+mark));}if(n==='mathlab_materials.js'){let t=b.toString();for(const id of ids){const re=new RegExp('("id"\\s*:\\s*"'+id+'"[^{}]*?"status"\\s*:\\s*")(open|pending)(")','g');assert.equal([...t.matchAll(re)].length,1);t=t.replace(re,'$1open$3');}return res.end(t);}return res.end(b);}catch(e){res.writeHead(500).end(String(e.stack||e));}});

const viewports={pc:{width:1280,height:800},'ipad-landscape':{width:1024,height:683},'ipad-portrait':{width:768,height:1024}};assert.ok(viewports[device]);
const report={variant,scope:'Stage13-11 addition 2: actual native entry, structure/node/min18 gate and timing. Synthetic profiles only. Prior necessary witness fixtures; no production deployment.',fixtureSHA:hash(fs.readFileSync(path.resolve(arg('--fixture',path.join(__dirname,'fixtures.json'))))),productSHA:sha,engine,device,hand,entryProbes:[],checks:[],asyncProbes:[],modelProbes:[],measurements:[],screenshots:[]};
const models=JSON.parse(fs.readFileSync(path.resolve(arg('--models',path.join(__dirname,'actual-models-fixture.json'))),'utf8')).cases;
fs.mkdirSync(out,{recursive:true});
const eq=(a,b,m)=>assert.deepEqual(a,b,m),snap=p=>p.evaluate(()=>window.__inputLimitWidthStudy.snapshot()),ready=p=>p.evaluate(()=>window.__inputLimitWidthStudy.settled());
const geom=p=>p.evaluate(()=>window.__inputLimitWidthStudy.inputGeom());
const guard=x=>({root:x.root,nodeCount:x.nodeCount,raw:x.raw,cursor:x.cursor,practice:x.practice,notebook:x.notebook,recordRaw:x.recordRaw,revision:x.revision,verdict:x.verdict,heading:x.heading,hint:x.hint,model:x.model,exam:x.exam&&Object.fromEntries(Object.entries(x.exam).filter(([k])=>!['rowRemainingMs','totalRemainingMs'].includes(k)))});
function assertGeometry(g,ctx){assert(g,'render missing '+ctx);assert(g.font>=17.95,'font under 18 '+ctx);assert(g.fitWidth,'inner width overflow '+ctx);assert(g.outerOverflow<=.5,'outer ink overflow '+ctx);assert(Math.abs(g.scrollPos)<=.5&&Math.abs(g.scrollNeg)<=.5,'horizontal scroll '+ctx);assert(g.scrollWidth-g.clientWidth<=1,'scroll width overflow '+ctx);}
const rawList=xs=>xs.map(x=>x.type==='char'?x.value:'('+rawList(x.num)+')/('+rawList(x.den)+')').join('');
const canonical=s=>s.replace(/\*/g,'×').replace(/-/g,'-');
async function tap(p,k){let loc=p.locator('#practiceScreen [data-math-key='+JSON.stringify(k)+']:visible');if(!await loc.count())await p.locator('#practiceScreen [data-pad-switch]:visible').click();loc=p.locator('#practiceScreen [data-math-key='+JSON.stringify(k)+']:visible');if(device==='pc')await loc.click();else await loc.tap();}
async function key(p,k,{touch=false}={}){if(k==='frac'||k==='÷'||(touch&&/^[-+0-9]$/.test(k))){await tap(p,k);return;}await p.keyboard.press(k==='×'?'*':k);}
async function one(p,k,trace,touch=false){let t=performance.now();await key(p,k,{touch});await ready(p);const x=await snap(p),g=x.nodeCount?await geom(p):null;const rec={key:k,nodeCount:x.nodeCount,raw:x.raw,cursor:x.cursor,notice:x.notice,geom:g,latencyMs:Math.round((performance.now()-t)*100)/100};if(trace)trace.push(rec);return {x,g};}
async function clear(p){const x=await snap(p);if(x.nodeCount){const loc=p.locator('#backControlButton');if(device==='pc')await loc.click();else await loc.tap();await ready(p);}eq((await snap(p)).nodeCount,0,'real clear');}
async function typeList(p,xs,trace){for(const x of xs){if(x.type==='char'){await one(p,x.value,trace);}else if(x.type==='frac'){await one(p,'(',trace);await typeList(p,x.den,trace);await one(p,')',trace);await one(p,'frac',trace);await typeList(p,x.num,trace);await one(p,'ArrowRight',trace);}else throw Error('unsupported witness '+x.type);}}
async function shot(p,name){const fn=path.join(out,name+'.png');await p.screenshot({path:fn});report.screenshots.push({name:name+'.png',sha:hash(fs.readFileSync(fn))});}
async function entry(p,f){await clear(p);const start=await snap(p),trace=[];await typeList(p,f.list,trace);const end=await snap(p),expected=rawList(f.list);const complete=canonical(end.raw)===canonical(expected)&&end.nodeCount===f.nodeCount;const expectedWithin=f.nodeCount<=start.cap;let violations=[];for(const t of trace)if(t.geom)try{assertGeometry(t.geom,t.raw);}catch(e){violations.push(String(e.message));}const x={material:f.materialId,label:f.label,expected,actual:end.raw,cap:start.cap,nodes:f.nodeCount,complete,expectedWithin,trace,violations,readOnly:start.recordRaw===end.recordRaw,judgmentUnchanged:JSON.stringify(start.practice)===JSON.stringify(end.practice),errorsUnchanged:JSON.stringify(start.notebook)===JSON.stringify(end.notebook)};await shot(p,'entry-'+f.materialId+'-'+f.label.replace(/[^a-zA-Z0-9_-]/g,'_'));return x;}
async function probe(p,id,mode,md){
 await clear(p);const initial=await snap(p),cap=initial.cap,trace=[],outcome={material:id,mode,cap,ok:false,tests:[],trace};
 try{assert(initial.canEdit);assert.equal(cap,id==='112104'?24:id==='122202'?22:id==='122301'?64:35,'only existing native cap');
 const doKey=(k,touch=false)=>one(p,k,trace,touch),assertReject=async(k,before,label,touch=false)=>{const {x}=await doKey(k,touch);eq(guard(x),guard(before),label+' rejected edit mutated state');assert(x.notice&&x.noticeVisible,label+' notice not visible');outcome.tests.push(label);return x;};
 // Wrong values and unfinished bracket/sign/fraction expressions remain editable (no judge call).
 for(const k of ['(','-','2',')','+','(','+','3',')']){const r=await doKey(k);if(r.g)assertGeometry(r.g,'signed editable');}
 const sign=await snap(p);eq(sign.raw,'(-2)+(+3)','signed expression');outcome.tests.push('signed complete wrong expression editable');
 await clear(p);for(const k of ['1','+','2'])await doKey(k);eq((await snap(p)).raw,'1+2');await doKey('ArrowLeft');await doKey('Delete');eq((await snap(p)).raw,'1+','unfinished suffix remains editable');await doKey('3',true);eq((await snap(p)).raw,'1+3');outcome.tests.push('delete/reinsert cursor');
 if(md.allowedInputKeys.includes('frac')){await clear(p);for(const k of ['(','2',')','frac','-','3','ArrowRight'])await doKey(k);eq((await snap(p)).raw,'(-3)/(2)','fraction construction');outcome.tests.push('fraction and negative numerator');}
 // Robust node witness: 1-digit chain, no consecutive operators. For 64 use a compact stacked fraction.
 await clear(p);
 if(cap<=35){for(let i=0;i<cap;i++)await doKey('1',i===0);const b=await snap(p);eq(b.nodeCount,cap,'cap attained by compact digits');await assertReject('1',b,'node overflow',true);await doKey('ArrowLeft');await doKey('Delete');eq((await snap(p)).nodeCount,cap-1,'delete remains available');await doKey('1');eq((await snap(p)).nodeCount,cap);outcome.tests.push('node boundary repair');}
 else if(md.allowedInputKeys.includes('frac')){const den=Math.floor((cap-1)/2),num=cap-1-den;for(const k of ['(',...Array(den).fill('1'),')','frac',...Array(num).fill('1'),'ArrowRight'])await doKey(k);const b=await snap(p);eq(b.nodeCount,cap,'stacked node boundary');await assertReject('1',b,'stacked node overflow');}
 else outcome.tests.push('node boundary unattained: no compact fraction route');
 // Width probe: syntactically valid chain 9+9+...; accepted state must fit every prefix; blocked event preserves it.
 await clear(p);let widthReject=null;
 for(let i=0;i<cap+2;i++){const b=await snap(p),{x,g}=await doKey(i%2===0?'9':'+');if(x.raw===b.raw){eq(guard(x),guard(b),'valid chain rejected edit changed state');assert(x.notice&&x.noticeVisible,'no rejected-width/cap notice');widthReject={beforeNodes:b.nodeCount,attempt:i%2===0?'9':'+',notice:x.notice,cap};break;}assertGeometry(g,'accepted chain');}
 assert(widthReject,'must stop long chain');outcome.widthReject=widthReject;outcome.tests.push('valid chain width/node stop');
 // Redundant sign run: record first rejection; do not assume binary+/unary+ is invalid.
 await clear(p);await doKey('1');let structuralReject=null;
 for(let i=0;i<8;i++){const b=await snap(p);const {x,g}=await doKey('+',i===0);if(x.raw===b.raw){eq(guard(x),guard(b),'structure rejection altered state');assert(x.notice&&x.noticeVisible,'structure refusal notice missing');structuralReject={at:b.raw,nodes:b.nodeCount};break;}assertGeometry(g,'accepted signs');}
 assert(structuralReject&&structuralReject.nodes<8,'consecutive operator run not stopped early');outcome.structuralReject=structuralReject;outcome.tests.push('consecutive redundant signs');
 if(md.allowedInputKeys.includes('*')){await clear(p);await doKey('1');await doKey('*');const b=await snap(p);await assertReject('*',b,'consecutive multiply rejection');}
 // Burst: one native key at a time but do not wait for tentative MathJax. Final text must be ordered.
 await clear(p);const burstStart=await snap(p);const t=performance.now();for(const k of '1234+5678')await key(p,k);await ready(p);const burst=await snap(p);outcome.burst={ms:Math.round((performance.now()-t)*100)/100,actual:burst.raw,expected:'1234+5678'};eq(burst.raw,'1234+5678','burst dropped, reordered or duplicated keys');assertGeometry(await geom(p),'burst');outcome.tests.push('burst order');
 // Burst recovery with movement and deletion after a rejected symbol.
 await clear(p);for(const k of ['1','+','2','ArrowLeft','Backspace','-'])await key(p,k);await ready(p);const burstEdit=await snap(p);outcome.burstEdit=burstEdit.raw;eq(burstEdit.raw,'1-2','burst cursor repair');outcome.tests.push('burst cursor repair');
 // Rejected operation immediately followed by queued Enter must not judge the prior text.
 await clear(p);for(const k of ['1','+','+'])await key(p,k);await ready(p);const preRejectEnter=await snap(p);
 // Confirm same-sign pair exists before deliberate prohibited third sign.
 eq(preRejectEnter.raw,'1++','precondition for queued reject/Enter');
 await p.evaluate(()=>{const el=document.activeElement;for(const k of ['+','Enter'])el.dispatchEvent(new KeyboardEvent('keydown',{key:k,bubbles:true,cancelable:true}));});await ready(p);const postRejectEnter=await snap(p);
 eq(guard(postRejectEnter),guard(preRejectEnter),'queued rejected input + Enter judged prior expression');
 assert(postRejectEnter.notice&&postRejectEnter.noticeVisible,'queued reject notice missing');
 outcome.tests.push('reject+queued Enter nonjudgment');
 const final=await snap(p);eq(final.recordRaw,initial.recordRaw,'record changed');eq(final.practice,initial.practice,'practice judgment changed');eq(final.notebook,initial.notebook,'notes changed');eq(final.verdict,initial.verdict,'verdict changed');
 if(mode==='exam'){const at=await snap(p);await p.waitForTimeout(250);const later=await snap(p);assert(later.exam.totalRemainingMs<at.exam.totalRemainingMs,'timer did not continue');const nonTime=e=>Object.fromEntries(Object.entries(e).filter(([k])=>!['rowRemainingMs','totalRemainingMs'].includes(k)));eq(nonTime(later.exam),nonTime(initial.exam),'exam LP/TP/state changed');outcome.tests.push('exam timer/LP/TP unchanged');}
 outcome.ok=true;return outcome;}catch(e){outcome.error=String(e.message||e).slice(0,4000);outcome.snapshot=await snap(p).catch(()=>null);return outcome;}
}
async function asyncProbe(p,id,mode){
 const rec={material:id,mode,ok:false,tests:[]};
 await clear(p);await one(p,'1');const before=await snap(p);
 await p.evaluate(()=>window.__inputLimitWidthStudy.setProbeMode('delay',220));
 const t=performance.now();await key(p,'2');await key(p,'3');await key(p,'Backspace');
 await ready(p);const after=await snap(p);rec.delayMs=performance.now()-t;eq(after.raw,'12','queued delayed insertion/deletion');rec.tests.push('delayed insertion order/delete');
 await p.evaluate(()=>window.__inputLimitWidthStudy.setProbeMode('fail'));
 const f0=await snap(p);await key(p,'4');await ready(p);const f1=await snap(p);eq(guard(f1),guard(f0),'failed probe altered editor or penalty');assert(f1.noticeVisible,'failed probe lacks notice');rec.tests.push('failed probe fail closed');
 await p.evaluate(()=>window.__inputLimitWidthStudy.setProbeMode('restore'));await one(p,'5');eq((await snap(p)).raw,'125','recovery insertion');rec.tests.push('failed probe recovery');
 const timeout0=await snap(p);await p.evaluate(()=>window.__inputLimitWidthStudy.setProbeMode('timeout',1700));await key(p,'6');
 const q=await p.evaluate(()=>window.__inputLimitWidthStudy.inputOnlySettled());eq(guard(q),guard(timeout0),'timeout altered editor or penalty');assert(q.noticeVisible,'timeout notice absent');
 await key(p,'Backspace');const del=await p.evaluate(()=>window.__inputLimitWidthStudy.inputOnlySettled());eq(del.raw,'12','delete unavailable after timed-out probe');
 await p.evaluate(()=>window.__inputLimitWidthStudy.setProbeMode('restore'));await ready(p);assertGeometry(await geom(p),'recovered after timeout');rec.tests.push('timeout fail closed and delete recovery');
 if(mode==='exam'){
    await p.evaluate(()=>window.__inputLimitWidthStudy.setProbeMode('delay',350));const pre=await snap(p);
    await key(p,'7');const tick=await p.evaluate(()=>window.__inputLimitWidthStudy.expireSyntheticRow());
    await ready(p);const end=await snap(p);assert(tick.ok,'synthetic row tick failed');assert(end.exam.rowEpoch>pre.exam.rowEpoch||end.exam.rowTimeoutCount>pre.exam.rowTimeoutCount,'row timeout not advanced');eq(end.raw,pre.raw,'stale queued insertion crossed timeout');rec.tests.push('virtual row timeout stale input excluded');
 }
 await p.evaluate(()=>window.__inputLimitWidthStudy.setProbeMode('restore'));rec.ok=true;return rec;
}
async function actualModel(p,f){
 const q=await p.evaluate(f=>window.__inputLimitWidthStudy.selectModelQuestion(f.phase,f.q.number),f);eq(q.number,f.q.number);
 const trace=[];for(const wrong of ['999999','999998']){await clear(p);for(const k of wrong)await one(p,k,trace);const j=await p.evaluate(()=>window.__inputLimitWidthStudy.actualJudge());if(wrong==='999998'){assert(j.model&&j.geom,'model missing');assert(j.geom.font>=17.95&&j.geom.innerOverflow<=.5&&j.geom.outerOverflow<=.5&&Math.abs(j.geom.pos)<=.5&&Math.abs(j.geom.neg)<=.5,'actual model geometry');eq(canonical(j.model.input),canonical(f.raw),'model altered');await shot(p,'model-'+f.materialId+'-'+f.q.number);await clear(p);await typeList(p,f.list,trace);const typed=await snap(p);eq(canonical(typed.raw),canonical(rawList(f.list)),'model hand input');const jj=await p.evaluate(()=>window.__inputLimitWidthStudy.actualJudge());eq(jj.result,'intermediate','model verdict');return{material:f.materialId,q:f.q.number,model:j.model.input,modelGeometry:j.geom,trace,ok:true};}}
 throw Error('model test incomplete');
}
(async()=>{let browser;try{await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port+'/test/';
 browser=await pw[engine].launch({headless:true,...(executable?{executablePath:executable}:{}),...(engine==='chromium'?{args:['--no-sandbox','--disable-dev-shm-usage']}:{})});report.browserVersion=browser.version();
 for(const id of ids.filter(id=>!materialFilter||id===materialFilter)){
 const c=await browser.newContext({viewport:viewports[device],hasTouch:device!=='pc'}),p=await c.newPage(),errors=[];
 try{p.setDefaultTimeout(60000);p.on('pageerror',e=>errors.push(String(e.stack||e)));await c.route('**/*',r=>{const u=r.request().url();if(u.startsWith(base))return r.continue();const pre='https://cdn.jsdelivr.net/npm/mathjax@3/es5/';if(u.startsWith(pre)){const f=path.resolve(mj,u.slice(pre.length).split('?')[0]);if(f.startsWith(mj+path.sep)&&fs.existsSync(f)&&fs.statSync(f).isFile())return r.fulfill({path:f,headers:{'access-control-allow-origin':'*','content-type':mime[path.extname(f)]||'application/octet-stream'}});}return r.abort();});
 await p.addInitScript(({hand})=>{localStorage.setItem('mathlab_number','9999');localStorage.setItem('mathlab_nickname','三重入力制限合成検証');localStorage.setItem('mathlab_handedness',hand);localStorage.setItem('mathlab_other_setting','TRIPLE_CAP_SYNTHETIC_SENTINEL');},{hand});
 await p.goto(base+'mathlab.html?material='+id,{waitUntil:'domcontentloaded'});await p.waitForFunction(id=>window.MathLabMaterial?.metadata?.materialId===id&&typeof window.__inputLimitWidthStudy?.snapshot==='function'&&document.querySelector('#stage')?.style.visibility==='visible',id,{timeout:60000});
 const md=fixture.meta.materialMetadata[id];assert(await p.evaluate(()=>window.__inputLimitWidthStudy.setupPractice()));
 // Real model witnesses (five exact earlier fixtures). No cap override.
 for(const f of models.filter(f=>f.materialId===id)){
  try{const r=await actualModel(p,f);report.modelProbes.push(r);console.log('MODEL',id,f.q.number,r.ok);}
  catch(e){report.modelProbes.push({material:id,q:f.q.number,ok:false,error:String(e.stack||e),snapshot:await snap(p).catch(()=>null)});}
 }
 const before=await p.evaluate(()=>Object.fromEntries(Object.entries(localStorage).sort()));
 for(const f of cases.filter(f=>f.materialId===id&&(/^(needed-|legacy-saved-35-complete-chain$)/.test(f.label)||f.label==='standard20-cap22'||f.label==='122301 C-local model24'))){
  try{
   const a=await p.evaluate(f=>window.__inputLimitWidthStudy.measure(f),f);
   assert.equal(a.nodeCount,f.nodeCount);assert.equal(a.cap,f.currentInputLimit);assert(a.question&&a.notebook&&a.stepup&&a.review,'surface missing');assert(a.correctHidden,'correct answer leaked');
   assert(a.input.every(z=>z.actual.font>=17.95&&z.min18.font>=17.95));for(const z of [a.question,a.notebook,a.stepup,a.review]){assert(z.font>=17.95);assert(z.scroll.assistivePreserved,'assistive markup preservation');}
   report.measurements.push({fixture:f,ok:true,observed:a});await shot(p,'surface-'+id+'-'+f.label.replace(/[^a-zA-Z0-9_-]/g,'_'));
   console.log('SURFACE',id,f.label,'reviewOverflow',a.review.overflowX);
  }catch(e){report.measurements.push({fixture:f,ok:false,error:String(e.stack||e)});console.error('SURFACE failure',id,f.label,e.message);}
 }
 eq(await p.evaluate(()=>Object.fromEntries(Object.entries(localStorage).sort())),before,'surface/review projection modified records');
 assert.equal(errors.length,0,errors.join(' | '));
 }catch(e){report.checks.push({material:id,ok:false,error:String(e.stack||e),pageErrors:errors});console.error('PAGE ERROR',id,e.message);}finally{await c.close();}
 }
 }catch(e){report.fatal=String(e.stack||e);console.error(report.fatal);}finally{if(browser)await browser.close();await new Promise(r=>server.close(r));
 report.expectedModels=models.filter(f=>!materialFilter||f.materialId===materialFilter).length;report.expectedMeasurements=cases.filter(f=>(!materialFilter||f.materialId===materialFilter)&&(/^(needed-|legacy-saved-35-complete-chain$)/.test(f.label)||f.label==='standard20-cap22'||f.label==='122301 C-local model24')).length;
 report.complete=!report.fatal&&report.modelProbes.length===report.expectedModels&&report.measurements.length===report.expectedMeasurements;
 report.functionalPass=report.complete&&[...report.modelProbes,...report.measurements,...report.checks].every(x=>x.ok);
 fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2));console.log(JSON.stringify({complete:report.complete,pass:report.functionalPass,measurements:report.measurements.length,checks:report.checks.length,models:report.modelProbes.length}));if(!report.functionalPass)process.exitCode=1;
 }
})();
