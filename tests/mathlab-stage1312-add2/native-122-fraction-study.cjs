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
let __stage1312Cap=null,__stage1312Trace=[];
maxAnswerLength=function(){return __stage1312Cap===null?__stage1311NativeCap():__stage1312Cap;};
const __stage1312Operation=runTripleEditorOperation,__stage1312Delta=allowInputNodeDelta,__stage1312Structure=tripleStructureInsertionAllowed;
let __stage1312Reject=null;
allowInputNodeDelta=function(delta){const r=__stage1312Delta(delta);if(!r)__stage1312Reject={kind:'node',count:countMathNodes(mathInputState.root),delta,cap:maxAnswerLength()};return r;};
tripleStructureInsertionAllowed=function(list,i,value){const r=__stage1312Structure(list,i,value);if(!r)__stage1312Reject={kind:'structure',value};return r;};
runTripleEditorOperation=function(operation,measure){return Promise.resolve(__stage1312Operation(()=>{__stage1312Reject=null;operation();},measure)).then(result=>{__stage1312Trace.push({status:result?.status||'legacy',reason:result?.reason||null,gate:__stage1312Reject,...(result?.metric?{metric:result.metric}:{}),...(result?.status==='width'?{metric:result}:{} )});return result;});};

window.__inputLimitWidthStudy=Object.freeze({
 setTrialCap(cap){if(cap!==null&&(!Number.isInteger(cap)||cap<1||cap>100))throw Error('bad trial cap');__stage1312Cap=cap;return {native:__stage1311NativeCap(),cap:maxAnswerLength()};},
 takeTrace(){const a=__stage1312Trace;__stage1312Trace=[];return a;},
 async probeComplete(list,fullCursor=false){
   const poses=[];
   function walk(ls,prefix){if(fullCursor){for(let i=0;i<=ls.length;i++)poses.push([...prefix,i]);}
    else for(const i of new Set([0,Math.floor(ls.length/2),ls.length]))poses.push([...prefix,i]);
    for(let i=0;i<ls.length;i++)if(ls[i].type==='frac'){walk(ls[i].num,[...prefix,i,'num']);walk(ls[i].den,[...prefix,i,'den']);}}
   walk(list,[]);
   const pre=JSON.stringify(this.snapshot());
   const result=[];
   for(const cursor of poses){const tex=mathListWithCursorTex(list,cursor);const metric=await measureTripleInput(tex,$('answerEditor'),()=>true);result.push({cursor,tex,metric});}
   if(pre!==JSON.stringify(this.snapshot()))throw Error('direct width probe mutated editor or state');
   return result;
 },

 async selectModelQuestion(roundNumber,num){
   if(examReviewState)exitExamReview();const scr=$('practiceScreen');scr.classList.remove('review-mode');delete scr.dataset.reviewMode;
   const idx=(num-1)%100,generated=await generateRoundForUI(roundNumber),d=loadLearningData(),r={...generated,progress:{},currentQuestionIndex:idx,noMissClearCount:idx,clearCount:0};
   for(let i=0;i<idx;i++)r.progress[r.questionOrder[i]]={isCleared:true,hasFirstAttemptMistake:false,latestClearNoMiss:true,notebookEntries:[]};
   d.round.currentRound=r;d.round.pendingRoundNumber=null;d.round.roundRecords=Array.from({length:roundNumber-1},(_,i)=>i+1).map(roundNumber=>({roundNumber,noMissClearCount:100,clearCount:0,completedAt:'2025-01-01T00:00:00Z'}));
   if(!await saveLearningData(d))throw Error('synthetic stage3 prerequisite save failed');
   selectionRound=roundNumber;selectionIndex=idx;await startMaterialQuestion(idx);if(materialQuestion?.number!==num||!materialCanEdit())throw Error('actual Q206 start failed');activateMathInput();await this.settled();
   return structuredClone(materialQuestion);
 },

 async selectLocalSupportQuestion(q){
  // Structural-compatible synthetic saved round: deliberately not a claim of
  // canonical generation. No validator or storage check is overridden.
  if(examReviewState)exitExamReview();
  const scr=$('practiceScreen');scr.classList.remove('review-mode');delete scr.dataset.reviewMode;
  const roundNumber=Math.ceil(q.number/100),idx=(q.number-1)%100,
  generated=await generateRoundForUI(roundNumber),d=loadLearningData(),
  r={...generated,progress:{},currentQuestionIndex:idx,noMissClearCount:idx,clearCount:0};
  const original=structuredClone(r.questions[r.questionOrder[idx]]);
  r.questions[r.questionOrder[idx]]=structuredClone(q);
  const structurallyCompatible=verifiedRoundContract(r,getMaterialAdapter());
  if(!structurallyCompatible)throw Error('synthetic round rejected by product structural contract');
  for(let i=0;i<idx;i++)r.progress[r.questionOrder[i]]={isCleared:true,hasFirstAttemptMistake:false,latestClearNoMiss:true,notebookEntries:[]};
  d.round.currentRound=r;d.round.pendingRoundNumber=null;
  d.round.roundRecords=Array.from({length:roundNumber-1},(_,i)=>i+1).map(roundNumber=>({roundNumber,noMissClearCount:100,clearCount:0,completedAt:'2025-01-01T00:00:00Z'}));
  if(!await saveLearningData(d))throw Error('synthetic support-round save rejected');
  selectionRound=roundNumber;selectionIndex=idx;await startMaterialQuestion(idx);
  if(JSON.stringify(materialQuestion)!==JSON.stringify(q)||!materialCanEdit())throw Error('synthetic local question could not enter product editor');
  activateMathInput();await this.settled();return {question:structuredClone(materialQuestion),original,structurallyCompatible,synthetic:true};
 },
  async actualJudge(readOnly=false){
   const result=readOnly?$('derivationHintHeading').dataset.verdict:await judgeMaterialAnswer();await notebookTypesetQueue;await this.settled();
   const z=practiceJudgment.snapshot(),hb=$('derivationHintFormula'),o=hb.querySelector('mjx-container'),box=hb.closest('.hint');let geom=null;
   if(o&&box){const b=box.getBoundingClientRect(),sx=b.width/box.offsetWidth,cs=getComputedStyle(box),left=b.left+(box.clientLeft+parseFloat(cs.paddingLeft))*sx,right=b.left+(box.clientLeft+box.clientWidth-parseFloat(cs.paddingRight))*sx;
    const rs=[o,...o.querySelectorAll('mjx-math,mjx-mfrac,mjx-c,mjx-mo')].filter(x=>!x.closest('mjx-assistive-mml')).map(x=>x.getBoundingClientRect()).filter(r=>r.width>0&&r.height>0),l=Math.min(...rs.map(r=>r.left)),rt=Math.max(...rs.map(r=>r.right));const old=box.scrollLeft;box.scrollLeft=999999;let pos=box.scrollLeft;box.scrollLeft=-999999;let neg=box.scrollLeft;box.scrollLeft=old;
    geom={font:parseFloat(getComputedStyle(o).fontSize),width:(rt-l)/sx,availableWidth:(right-left)/sx,innerOverflow:Math.max(0,left-l,rt-right)/sx,outerOverflow:Math.max(0,b.left-l,rt-b.right)/sx,scrollWidth:box.scrollWidth,clientWidth:box.clientWidth,pos,neg,assistiveText:o.querySelector('mjx-assistive-mml')?.textContent,marker:o.parentElement?.dataset.formulaOverflow};}
   return {result,wrong:z.materialIncorrectCount,model:z.forcedModel,pendingSupport:structuredClone(z.pendingSupport),currentStage:z.currentStage,acceptedSteps:structuredClone(z.acceptedSteps),recordRaw:rawLearningData().raw,notebook:structuredClone(derivationNotebookEntries),geom}; 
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
const report={variant,scope:'Stage13-12追加②: approved integrated V3 with original provisional cap35; candidate comparison only isolated serve hook, no formal changes. Prior witnesses editor-only; actual forced models separate. Synthetic profile and records.',fixtureSHA:hash(fs.readFileSync(path.resolve(arg('--fixture',path.join(__dirname,'fixtures.json'))))),productSHA:sha,engine,device,hand,entryProbes:[],checks:[],asyncProbes:[],modelProbes:[],measurements:[],screenshots:[]};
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
async function actualModel(p,f){
 const q=await p.evaluate(f=>window.__inputLimitWidthStudy.selectModelQuestion(f.phase,f.q.number),f);eq(q.number,f.q.number);
 const trace=[];for(const wrong of ['999999','999998']){await clear(p);for(const k of wrong)await one(p,k,trace);const j=await p.evaluate(()=>window.__inputLimitWidthStudy.actualJudge());if(wrong==='999998'){assert(j.model&&j.geom,'model missing');assert(j.geom.font>=17.95&&j.geom.innerOverflow<=.5&&j.geom.outerOverflow<=.5&&Math.abs(j.geom.pos)<=.5&&Math.abs(j.geom.neg)<=.5,'actual model geometry');eq(canonical(j.model.input),canonical(f.raw),'model altered');await shot(p,'model-'+f.materialId+'-'+f.q.number);await clear(p);await typeList(p,f.list,trace);const typed=await snap(p);eq(canonical(typed.raw),canonical(rawList(f.list)),'model hand input');const jj=await p.evaluate(()=>window.__inputLimitWidthStudy.actualJudge());eq(jj.result,'intermediate','model verdict');return{material:f.materialId,q:f.q.number,model:j.model.input,modelGeometry:j.geom,trace,ok:true};}}
 throw Error('model test incomplete');
}

const capTrialDefault={112101:10,112102:8,112103:17,112104:24,112201:12,112202:19,112203:28,112204:35,122101:20,122102:37,122103:40,122201:20,122202:22,122203:36,122301:26};
const mapFile=arg('--caps',null);
const trial=mapFile?JSON.parse(fs.readFileSync(mapFile)):capTrialDefault;
const extraPath=arg('--extra',null),extras=extraPath?JSON.parse(fs.readFileSync(extraPath)):[];
for(const f of extras){const old=cases.find(x=>x.materialId===f.materialId&&x.label===f.label);if(!old){cases.push(f);}if(!fixture.entryCases.some(x=>x.materialId===f.materialId&&x.label===f.label))fixture.entryCases.push({materialId:f.materialId,label:f.label});}
const supplementaryLabels=[];
for(const f of cases.filter(f=>supplementaryLabels.includes(f.label)))if(!fixture.entryCases.some(x=>x.materialId===f.materialId&&x.label===f.label))fixture.entryCases.push({materialId:f.materialId,label:f.label});

const narrow={122102:33,122103:29,122203:28};
const contrastLabels=['contrast-35','contrast-38','122103 reasonable sequential32','new-lcm-122103-ID12-34-65','contrast-57','122203 accepted34'];
const isContrast=f=>contrastLabels.includes(f.label)&&!!narrow[f.materialId];
const override=p=>async cap=>p.evaluate(cap=>window.__inputLimitWidthStudy.setTrialCap(cap),cap);
const details=p=>p.evaluate(()=>window.__inputLimitWidthStudy.takeTrace());
const keyList=xs=>xs.flatMap(x=>x.type==='char'?[x.value]:x.type==='frac'?['(',...keyList(x.den),')','frac',...keyList(x.num),'ArrowRight']:(()=>{throw Error('unsupported node '+x.type)})());
const recordGuard=x=>({practice:x.practice,notebook:x.notebook,recordRaw:x.recordRaw,verdict:x.verdict,heading:x.heading,hint:x.hint,model:x.model,exam:x.exam&&Object.fromEntries(Object.entries(x.exam).filter(([k])=>!['rowRemainingMs','totalRemainingMs'].includes(k)))});
const rejectGuard=x=>({root:x.root,raw:x.raw,nodeCount:x.nodeCount,cursor:x.cursor,revision:x.revision,...recordGuard(x)});
function classify(rec){const o=rec.operations.at(-1);if(!o)return null;return o.gate?.kind||o.status;}
async function step(p,k,trace,{touch=false}={}){
 const before=await snap(p);await details(p);const r=await one(p,k,null,touch);const operations=await details(p);const after=r.x;
 const o={key:k,nodeCount:after.nodeCount,raw:after.raw,cursor:after.cursor,notice:after.notice,geom:r.g,operations};
 if(r.g)assertGeometry(r.g,'accepted prefix '+k);
 if(o.notice&&after.noticeVisible&&operations.some(x=>['limit','width','unknown'].includes(x.status))){
    eq(rejectGuard(after),rejectGuard(before),'rejected operation changed prior equation/record');
    o.refusal=classify(o);
 }
 trace.push(o);return o;
}
async function candidateEntry(p,f,mode,name,cap){
 await clear(p);const cfg=await override(p)(cap);const initial=await snap(p),trace=[];
 assert(initial.canEdit&&initial.nodeCount===0);eq(initial.cap,cfg.cap);
 let refusal=null;
 const keys=keyList(f.list);
 for(let i=0;i<keys.length;i++){
   const z=await step(p,keys[i],trace,{touch:i===0||i%11===0});
   if(z.refusal){refusal={...z,index:i};break;}
 }
 const end=await snap(p),expected=rawList(f.list),complete=canonical(end.raw)===canonical(expected)&&end.nodeCount===f.nodeCount;
 const result={material:f.materialId,label:f.label,mode,variant:name,expected,actual:end.raw,cap:cfg.cap,nativeCap:cfg.native,nodes:f.nodeCount,complete,firstRefusal:refusal,maxAcceptedNodes:Math.max(0,...trace.map(x=>x.nodeCount)),trace,
     geometry:end.nodeCount?await geom(p):null,actualOperations:trace.length,expectedOperations:keys.length,readOnly:JSON.stringify(recordGuard(initial))===JSON.stringify(recordGuard(end))};
 eq(recordGuard(end),recordGuard(initial),'entry modified record/judgment/LP/TP');
 if(refusal){
    const before=await snap(p);
    await p.keyboard.press('Enter');await ready(p);const after=await snap(p);
    eq(rejectGuard(after),rejectGuard(before),'blocked entry + Enter mutated state');
    result.rejectedEnterProtected=true;
 }
 if(complete){
    // Demonstrate reversible ordinary cursor movement and edit reserve; adding
    // +1 represents a temporary edit, not an educational verdict.
    const edits=[];
    const at0=await snap(p);
    await step(p,'ArrowLeft',edits);await step(p,'ArrowRight',edits);
    const cursorBack=await snap(p);eq(cursorBack.raw,at0.raw,'cursor movement altered formula');
    eq(cursorBack.cursor,at0.cursor,'cursor roundtrip failed');
    let reserve=0;
    for(const k of ['+','1']){const z=await step(p,k,edits,{touch:true});if(z.refusal)break;reserve++;}
    for(let i=0;i<reserve;i++)await step(p,'Backspace',edits);
    const recovered=await snap(p);
    eq(recovered.raw,at0.raw,'editing reserve rollback did not recover');
    eq(recovered.nodeCount,at0.nodeCount,'editing reserve nodes mismatch');
    eq(recordGuard(recovered),recordGuard(at0),'editing changed record/judgment');
    result.editReserveNodes=reserve;
    result.editTrace=edits;result.editContentRestored=true;
    result.editPeak=Math.max(result.maxAcceptedNodes,...edits.map(e=>e.nodeCount));
 }
 result.ok=true;
 console.log('ENTRY',mode,name,f.materialId,f.label,cfg.cap,complete?'complete':'refused',refusal?.refusal||'',result.maxAcceptedNodes,result.editReserveNodes??'');
 return result;
}
async function boundaryCandidate(p,id,mode,md){
 await clear(p);const cfg=await override(p)(trial[id]??null),trace=[];
 const initial=await snap(p);let refusal=null;
 // Short-cap values <=45 digits can be attempted with ordinary UI.
 // Above 45 use a compact fraction construction where supported.
 const keys=cfg.cap<=45?Array(cfg.cap+1).fill('1'):md.allowedInputKeys.includes('frac')?['(',...Array(Math.floor((cfg.cap-1)/2)).fill('1'),')','frac',...Array(cfg.cap-1-Math.floor((cfg.cap-1)/2)+1).fill('1')]:Array(cfg.cap+1).fill('1');
 for(let i=0;i<keys.length;i++){const z=await step(p,keys[i],trace,{touch:i===0||i===keys.length-1});if(z.refusal){refusal=z;break;}}
 assert(refusal,'expected a cap/width refusal');
 const before=await snap(p);await p.keyboard.press('Enter');await ready(p);eq(rejectGuard(await snap(p)),rejectGuard(before),'blocked boundary + Enter judged');
 // Always allow deleting after an input limit. No test-only AST assignments.
 const z=await step(p,'Backspace',trace);assert(z.nodeCount<before.nodeCount,'delete after refusal did not reduce node count');
 eq(recordGuard(await snap(p)),recordGuard(initial),'boundary mutated record/judgment');
 return {material:id,mode,cap:cfg.cap,nativeCap:cfg.native,actualPeak:Math.max(...trace.map(t=>t.nodeCount)),refusal,trace,ok:true};
}

async function actualPendingProbe(p,f){
 await override(p)(null);await p.evaluate(()=>window.__inputLimitWidthStudy.setupPractice());
 const local=await p.evaluate(q=>window.__inputLimitWidthStudy.selectLocalSupportQuestion(q),f.q);
 const steps=[];
 for(let i=0;i<4;i++){
   const ex=f.actualPendingPath[i],trace=[];await clear(p);
   for(const k of keyList(ex.list)){const a=await step(p,k,trace,{touch:k==='frac'});assert(!a.refusal,'native35 path denied: '+ex.raw)}
   const before=await snap(p);eq(canonical(before.raw),canonical(ex.raw),'actual support path input mismatch');
   await p.keyboard.press('Enter');await ready(p);
   // Storage commit may await the native isolated profile transaction.
   await p.waitForFunction(i=>{const z=window.__inputLimitWidthStudy.snapshot();return z.verdict===(i===0?'intermediate':'pending')&&(i===0||z.practice?.pendingSupport?.count===i);},i,{timeout:30000});
   const after=await p.evaluate(()=>window.__inputLimitWidthStudy.actualJudge(true));
   eq(after.result,i===0?'intermediate':'pending','actual pending verdict');
   if(i===0)eq(after.wrong,0);
   else {eq(after.pendingSupport?.count,i);eq(after.wrong,i===3?1:0)}
   steps.push({input:ex.raw,trace,before,after});
 }
 const final=steps.at(-1).after;
 assert(final.pendingSupport?.required&&final.pendingSupport.model,'actual pending model missing');
 eq(canonical(final.pendingSupport.model.input),canonical(f.raw),'actual emitted model differs');
 assert(final.geom,'actual emitted formula geometry missing');
 await shot(p,'actual-pending-model-native35-'+f.label);
 // Same emitted teaching formula cannot be accepted by old cap35; try through
 // real editor and capture refusal, including no penalty/acceptance on Enter.
 const modelNative=await candidateEntry(p,f,'practice','native-pending-model',null);
 assert(!modelNative.complete&&modelNative.firstRefusal?.refusal==='node','37-node model unexpectedly accepted at 35');
 const short=f.actualPendingPath[5],trace=[];await clear(p);
 for(const k of keyList(short.list)){const x=await step(p,k,trace);assert(!x.refusal,'short equivalent support correction refused')}
 const typed=await snap(p);eq(canonical(typed.raw),canonical(short.raw));
 await p.keyboard.press('Enter');await ready(p);
 await p.waitForFunction(()=>{const z=window.__inputLimitWidthStudy.snapshot();return z.verdict==='intermediate'&&z.practice?.pendingSupport?.required===false;},{},{timeout:30000});
 const corrected=await p.evaluate(()=>window.__inputLimitWidthStudy.actualJudge(true));
 eq(corrected.wrong,1,'extra penalty after correct support progression');
 return {ok:true,local,steps,modelNative,short:{input:short.raw,trace,corrected},actualModelGeom:final.geom};
}

async function actualT3Probe(p,f){
 await override(p)(null);
 const local=await p.evaluate(q=>window.__inputLimitWidthStudy.selectLocalSupportQuestion(q),f.q),steps=[];
 for(let i=0;i<f.actualT3Path.length;i++){
  const ex=f.actualT3Path[i],trace=[];await clear(p);
  for(const k of keyList(ex.list)){const a=await step(p,k,trace,{touch:k==='frac'});assert(!a.refusal,'T3 native35 refused: '+ex.raw)}
  const before=await snap(p);eq(canonical(before.raw),canonical(ex.raw),'T3 typed mismatch');
  await p.keyboard.press('Enter');await ready(p);
  await p.waitForFunction(({v,count,wrong,required})=>{const z=window.__inputLimitWidthStudy.snapshot();return z.verdict===v&&z.practice?.pendingSupport?.count===count&&z.practice?.materialIncorrectCount===wrong&&z.practice?.pendingSupport?.required===required;},{v:ex.expectedVerdict,count:ex.expectedCount,wrong:ex.expectedWrong,required:ex.expectedRequired},{timeout:30000});
  const after=await p.evaluate(()=>window.__inputLimitWidthStudy.actualJudge(true));
  eq(after.result,ex.expectedVerdict);eq(after.pendingSupport.count,ex.expectedCount);eq(after.wrong,ex.expectedWrong);eq(after.pendingSupport.required,ex.expectedRequired);
  steps.push({input:ex.raw,nodeCount:ex.nodeCount,trace,before,after});
  if(i===3)await shot(p,'T3-third-pending-'+f.label);
 }
 const defectReproduced=f.label.endsWith('T3-retained')&&steps.slice(1,4).every(x=>x.after.pendingSupport.count===0&&x.after.wrong===0);
 const control=f.label.endsWith('T3-canonical-control')&&steps.slice(1,4).every((x,i)=>x.after.pendingSupport.count===i+1)&&steps[3].after.wrong===1;
 assert(defectReproduced||control,'T3 actual diagnostic not reproduced');
 return {ok:true,local,steps,defectReproduced,control,scope:'synthetic compatible saved round, no checker override; defect reproduced is not product pass'};
}
(async()=>{let browser;report.widthOnly=[];report.candidateBoundary=[];report.pendingActual=[];report.t3Actual=[];try{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port+'/test/';
 browser=await pw[engine].launch({headless:true,...(executable?{executablePath:executable}:{}),...(engine==='chromium'?{args:['--no-sandbox','--disable-dev-shm-usage']}:{})});report.browserVersion=browser.version();
 report.trialCaps=trial;report.scope += ' Candidate caps only in instrumentation. Full cursor width-only and synthetic surfaces distinguished from actual editor; selected true forced models judged separately.';
 for(const id of ids.filter(id=>(!materialFilter||id===materialFilter)&&extras.some(f=>f.materialId===id))){
  const c=await browser.newContext({viewport:viewports[device],hasTouch:device!=='pc'}),p=await c.newPage(),errors=[];
  try{p.setDefaultTimeout(60000);p.on('pageerror',e=>errors.push(String(e.stack||e)));await c.route('**/*',r=>{const u=r.request().url();if(u.startsWith(base))return r.continue();const pre='https://cdn.jsdelivr.net/npm/mathjax@3/es5/';if(u.startsWith(pre)){const f=path.resolve(mj,u.slice(pre.length).split('?')[0]);if(f.startsWith(mj+path.sep)&&fs.existsSync(f)&&fs.statSync(f).isFile())return r.fulfill({path:f,headers:{'access-control-allow-origin':'*','content-type':mime[path.extname(f)]||'application/octet-stream'}});}return r.abort();});
   await p.addInitScript(({hand})=>{localStorage.setItem('mathlab_number','9999');localStorage.setItem('mathlab_nickname','段階13-12入力方式合成検証');localStorage.setItem('mathlab_handedness',hand);localStorage.setItem('mathlab_other_setting','CAP_1312_SYNTHETIC_SENTINEL');},{hand});
   await p.goto(base+'mathlab.html?material='+id,{waitUntil:'domcontentloaded'});await p.waitForFunction(id=>window.MathLabMaterial?.metadata?.materialId===id&&typeof window.__inputLimitWidthStudy?.snapshot==='function'&&document.querySelector('#stage')?.style.visibility==='visible',id,{timeout:60000});
   const md=fixture.meta.materialMetadata[id];assert(await p.evaluate(()=>window.__inputLimitWidthStudy.setupPractice()));
   // Baseline V6 no overrides for a compact geometry measurement. Explicitly no input acceptance means we can separately observe widths outside the cap.
   const entries=extras.filter(f=>f.materialId===id);
   const wantedWidth=entries.filter(f=>f.widthProbe!==false);
   for(const f of wantedWidth){try{
      await clear(p);await override(p)(null);const before=await snap(p);
      const metrics=await p.evaluate(f=>window.__inputLimitWidthStudy.probeComplete(f.list,true),f);
      eq(rejectGuard(await snap(p)),rejectGuard(before),'direct width probe modified UI');
      assert(metrics.every(m=>['ok','width'].includes(m.metric.status)),'width probe indeterminate');
      report.widthOnly.push({material:id,label:f.label,nodeCount:f.nodeCount,raw:f.raw,metrics,ok:true});console.log('WIDTH',id,f.label,metrics.length,Math.max(...metrics.map(m=>m.metric.inkWidth)));
   }catch(e){report.widthOnly.push({material:id,label:f.label,ok:false,error:String(e.stack||e)});}}
   for(const f of entries){
     const scenarios=[['native',null],...Array.from(new Set(f.trialCaps||[f.nodeCount,f.nodeCount+2])).filter(n=>n!==35).map(n=>['candidate-'+n,n])];
     for(const [label,cap] of scenarios){try{const r=await candidateEntry(p,f,'practice',label,cap);report.entryProbes.push(r);if(f.captureScreenshot!==false&&(label==='native'||label===scenarios.at(-1)[0]))await shot(p,'entry-'+id+'-'+f.label.replace(/[^a-zA-Z0-9_-]/g,'_')+'-'+label);}
       catch(e){report.entryProbes.push({material:id,label:f.label,mode:'practice',variant:label,ok:false,error:String(e.stack||e),snapshot:await snap(p).catch(()=>null)});console.error('ENTRY ERROR',id,f.label,label,e.message);}}
   }

   // Preserve actual exam timing and input behavior on each largest suitable witness.
   // Fixture already verified by product engine; no synthetic answer is judged
   // against an unrelated exam question.
   const examWitness=entries.filter(f=>f.examProbe!==false).sort((a,b)=>b.nodeCount-a.nodeCount)[0];
   if(examWitness){
     const cap=Math.max(35,...(examWitness.trialCaps||[examWitness.nodeCount+2]));
     try{await override(p)(cap===35?null:cap);await p.evaluate(ex=>window.__inputLimitWidthStudy.setupExam(ex),fixture.sets[id].exam);
       report.entryProbes.push(await candidateEntry(p,examWitness,'exam','candidate-'+cap,cap===35?null:cap));
     }catch(e){report.entryProbes.push({material:id,label:examWitness.label,mode:'exam',variant:'candidate-'+cap,ok:false,error:String(e.stack||e),snapshot:await snap(p).catch(()=>null)});}
     finally{await p.evaluate(()=>window.__inputLimitWidthStudy.stopExam());}
   }
   // Real generated practice questions and actual MathLAB forced model from two
   // consecutive wrong answers, followed by actual accepted model hand entry.
   await override(p)(null);
   for(const f of models.filter(f=>f.materialId===id)){try{
      const m=await actualModel(p,f);report.modelProbes.push({...m,cap:35});console.log('MODEL',id,f.q.number,m.ok);
    }catch(e){report.modelProbes.push({material:id,q:f.q.number,ok:false,error:String(e.stack||e),snapshot:await snap(p).catch(()=>null)});}}
   for(const f of entries.filter(f=>f.actualPendingPath)){try{
      const a=await actualPendingProbe(p,f);report.pendingActual.push({material:id,label:f.label,...a});
      console.log('ACTUAL SUPPORT',id,f.label,a.actualModelGeom.width,a.actualModelGeom.availableWidth);
     }catch(e){report.pendingActual.push({material:id,label:f.label,ok:false,error:String(e.stack||e),snapshot:await snap(p).catch(()=>null)});console.error('ACTUAL SUPPORT ERROR',id,f.label,e.message);}}
   for(const f of entries.filter(f=>f.actualT3Path)){try{
      const a=await actualT3Probe(p,f);report.t3Actual.push({material:id,label:f.label,...a});
      console.log('ACTUAL T3',f.label,a.defectReproduced,a.control);
     }catch(e){report.t3Actual.push({material:id,label:f.label,ok:false,error:String(e.stack||e),snapshot:await snap(p).catch(()=>null)});console.error('ACTUAL T3 ERROR',id,f.label,e.message);}}
   await override(p)(null);
   for(const f of entries.filter(f=>f.surfaceProbe!==false)){try{
      const before=await p.evaluate(()=>JSON.stringify(Object.fromEntries(Object.entries(localStorage).sort())));
      const a=await p.evaluate(f=>window.__inputLimitWidthStudy.measure(f,false),f);
      assert(a.question&&a.notebook&&a.stepup&&a.review&&a.input.length,'surface missing');assert(a.correctHidden,'review projection leaks or duplicated correct answer');
      assert(a.input.every(x=>x.min18.font>=17.95),'synthetic floor below 18');
      eq(await p.evaluate(()=>JSON.stringify(Object.fromEntries(Object.entries(localStorage).sort()))),before,'synthetic display mutation of records');
      report.measurements.push({material:id,label:f.label,source:'synthetic projection of exact proposed expression, not accepted input or emitted model; synthetic incorrect review rows and dedup explicitly distinguished from actual exam verdict',...a,ok:true});
      console.log('SURFACE',id,f.label,a.input[0].min18.width,a.notebook.min18.width,a.stepup.min18.width,a.review.width);
      await shot(p,'surface-'+id+'-'+f.label.replace(/[^a-zA-Z0-9_-]/g,'_'));
    }catch(e){report.measurements.push({material:id,label:f.label,ok:false,error:String(e.stack||e)});console.error('SURFACE ERROR',id,f.label,e.message);}}
   assert.equal(errors.length,0,errors.join(' | '));
  }catch(e){report.checks.push({material:id,ok:false,error:String(e.stack||e),pageErrors:errors});console.error('PAGE ERROR',id,e.message);}finally{await c.close();}
 }
 }catch(e){report.fatal=String(e.stack||e);console.error(report.fatal);}finally{if(browser)await browser.close();await new Promise(r=>server.close(r));
 report.complete=!report.fatal;
 // A refused candidate is a scientifically valid outcome, not a test failure.
 report.harnessPass=report.complete&&[...report.entryProbes,...report.candidateBoundary,...report.modelProbes,...report.widthOnly,...report.measurements,...report.pendingActual,...report.t3Actual,...report.checks].every(x=>x.ok);
 report.trialOutcomes={entries:report.entryProbes.length,typed:report.entryProbes.filter(x=>x.complete).length,refused:report.entryProbes.filter(x=>x.firstRefusal).length,models:report.modelProbes.length,boundary:report.candidateBoundary.length,widthOnly:report.widthOnly.length,surfaces:report.measurements.length,pendingActual:report.pendingActual.length,t3Actual:report.t3Actual.length};
 fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2));console.log(JSON.stringify({complete:report.complete,harnessPass:report.harnessPass,...report.trialOutcomes}));if(!report.harnessPass)process.exitCode=1;
 }
})();
