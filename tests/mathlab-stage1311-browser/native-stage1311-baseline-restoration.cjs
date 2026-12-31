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
 async selectQ206(){
   if(examReviewState)exitExamReview();const scr=$('practiceScreen');scr.classList.remove('review-mode');delete scr.dataset.reviewMode;
   const generated=await generateRoundForUI(3),d=loadLearningData(),r={...generated,progress:{},currentQuestionIndex:5,noMissClearCount:5,clearCount:0};
   for(let i=0;i<5;i++)r.progress[r.questionOrder[i]]={isCleared:true,hasFirstAttemptMistake:false,latestClearNoMiss:true,notebookEntries:[]};
   d.round.currentRound=r;d.round.pendingRoundNumber=null;d.round.roundRecords=[1,2].map(roundNumber=>({roundNumber,noMissClearCount:100,clearCount:0,completedAt:'2025-01-01T00:00:00Z'}));
   if(!await saveLearningData(d))throw Error('synthetic stage3 prerequisite save failed');
   selectionRound=3;selectionIndex=5;await startMaterialQuestion(5);if(materialQuestion?.number!==206||!materialCanEdit())throw Error('actual Q206 start failed');activateMathInput();await this.settled();
   return structuredClone(materialQuestion);
 },
 async actualJudge(){
   const result=await judgeNewPracticeAnswer();await notebookTypesetQueue;await this.settled();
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
    const preservedNodes=assist.map(a=>({parent:a.parentNode,next:a.nextSibling,markup:a.outerHTML}));let withoutAssistive;
    try{for(const a of assist)a.remove();void box.offsetWidth;withoutAssistive=attempt();}
    finally{for(let i=assist.length-1;i>=0;i--){const p=preservedNodes[i];p.parent.insertBefore(assist[i],p.next&&p.next.parentNode===p.parent?p.next:null);}box.scrollLeft=old;box.scrollTop=oldTop;void box.offsetWidth;}
    const restored=attempt(),z=ink(o);
    const outside=z?Math.max(0,r.left-z.left,z.right-r.right)/sx:null;
    return {original,withoutAssistive,restored,markers,assistive,assistivePreserved:assist.every((a,i)=>a.parentNode===preservedNodes[i].parent&&a.outerHTML===preservedNodes[i].markup&&a.textContent===assistive[i].text)&&original.scrollWidth===restored.scrollWidth&&original.clientWidth===restored.clientWidth,outerInkOverflow:outside,boxRect:r,inkRect:z};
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

 setCap(cap) {
  if(materialId==='112104'&&cap!==24)throw Error('112104 must retain 24');
  if(!Number.isInteger(cap)||cap<4||cap>72)throw Error('test cap invalid');
  const native=__stage1311NativeCap();if(native!==cap){if(materialId!=='122202'||cap!==22||native!==35)throw Error('native cap mismatch '+materialId+' '+native+' '+cap);maxAnswerLength=()=>cap;}else maxAnswerLength=__stage1311NativeCap;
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
  return {cap:maxAnswerLength(),nativeCap:__stage1311NativeCap(),root:structuredClone(mathInputSides.right.root),nodeCount:countMathNodes(mathInputSides.right.root),raw:getMaterialAnswerText(),cursor:[...mathInputSides.right.path],revision:examInputRevision,notice:e.hidden?'':e.textContent,noticeVisible:!e.hidden&&e.getClientRects().length>0,verdict:$('derivationHintHeading').dataset.verdict??null,heading:$('derivationHintHeading').textContent,hint:$('derivationHintBody').textContent,model:$('derivationHintFormula').textContent,practice:j?{materialIncorrectCount:j.materialIncorrectCount,ordinaryIncorrectCount:j.ordinaryIncorrectCount,acceptedSteps:j.acceptedSteps,answerHistory:j.answerHistory,pendingSupport:j.pendingSupport}:null,notebook:structuredClone(derivationNotebookEntries),recordRaw:rawLearningData().raw,exam:r?{state:r.state,lp:r.lp,tp:r.tp,incorrectCount:r.incorrectCount,correctCount:r.correctCount,rowTimeoutCount:r.rowTimeoutCount,rowEpoch:r.rowEpoch,deadline:r.deadline,rowRemainingMs:r.rowRemainingMs,totalRemainingMs:r.totalRemainingMs}:null,canEdit:materialCanEdit(),focus:document.activeElement?.id,mathFont:math?parseFloat(getComputedStyle(math).fontSize):null};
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
const server=http.createServer((req,res)=>{try{const u=new URL(req.url,'http://localhost');if(!u.pathname.startsWith('/test/'))return res.writeHead(404).end();const n=decodeURIComponent(u.pathname.slice(6)),f=path.resolve(root,n);if(!f.startsWith(root+path.sep)||!fs.existsSync(f)||!fs.statSync(f).isFile())return res.writeHead(404).end();const b=fs.readFileSync(f);res.setHeader('content-type',mime[path.extname(f)]||'application/octet-stream');if(n==='mathlab.html'){const t=b.toString(),mark='\n})().catch(error=>{';assert.equal(t.split(mark).length,2,'unique hook insertion');return res.end(t.replace(mark,HOOK+mark));}if(n==='mathlab_materials.js'){let t=b.toString();for(const id of ids){const re=new RegExp('("id"\\s*:\\s*"'+id+'"[^{}]*?"status"\\s*:\\s*")(open|pending)(")','g');assert.equal([...t.matchAll(re)].length,1);t=t.replace(re,'$1open$3');}return res.end(t);}return res.end(b);}catch(e){res.writeHead(500).end(String(e.stack||e));}});

const viewports={pc:{width:1280,height:800},'ipad-landscape':{width:1024,height:683},'ipad-portrait':{width:768,height:1024}};assert.ok(viewports[device]);
const report={variant,scope:'Stage13-11 isolated baseline/candidate all-material five surfaces, synthetic renderer stress and original review path distinguished; actual native cap/keyboard/tap, preverified synthetic exam setup; measurements distinguish cap/math acceptance from geometry/scroll fit. No product publication.',fixtureSHA:hash(fs.readFileSync(path.resolve(arg('--fixture',path.join(__dirname,'fixtures.json'))))),productSHA:sha,engine,device,hand,measurements:[],capProbes:[],entryProbes:[],screenshots:[]};fs.mkdirSync(out,{recursive:true});
const notice='これ以上入力できません。式を整理しましょう。';
const eq=(a,b,m)=>assert.deepEqual(a,b,m);
const guardFields=x=>({root:x.root,nodeCount:x.nodeCount,raw:x.raw,cursor:x.cursor,practice:x.practice,notebook:x.notebook,recordRaw:x.recordRaw,revision:x.revision,heading:x.heading,hint:x.hint,model:x.model,verdict:x.verdict,exam:x.exam&&Object.fromEntries(Object.entries(x.exam).filter(([k])=>!['rowRemainingMs','totalRemainingMs'].includes(k)))});
async function probeEntry(p,f){
 const snap=()=>p.evaluate(()=>window.__inputLimitWidthStudy.snapshot());let trace=[];
 await p.evaluate(cap=>window.__inputLimitWidthStudy.setCap(cap),f.currentInputLimit);const initial=await snap();
 const press=async k=>{if(k==='÷'){const key=p.locator('#practiceScreen [data-math-key="÷"]:visible');if(!await key.count())await p.locator('#practiceScreen [data-pad-switch="B"]:visible').click();if(device==='pc')await key.click();else await key.tap();}else await p.keyboard.press(k);const s=await snap();const geom=await p.evaluate(()=>window.__inputLimitWidthStudy.inputGeom()).catch(()=>null);trace.push({key:k,n:s.nodeCount,raw:s.raw,notice:s.notice,cursor:s.cursor,geom});};
 const frac=async()=>{const b=p.locator('#practiceScreen [data-math-key="frac"]:visible');if(!await b.count())await p.locator('#practiceScreen [data-pad-switch="A"]:visible').click();if(device==='pc')await b.click();else await b.tap();const s=await snap();const geom=await p.evaluate(()=>window.__inputLimitWidthStudy.inputGeom()).catch(()=>null);trace.push({key:'frac',n:s.nodeCount,raw:s.raw,notice:s.notice,cursor:s.cursor,geom});};
 async function typeList(xs){for(const x of xs){if(x.type==='char')await press(x.value==='×'?'*':x.value);else if(x.type==='frac'){await press('(');await typeList(x.den);await press(')');await frac();await typeList(x.num);await press('ArrowRight');}else throw Error('unsupported AST '+x.type);}}
 await typeList(f.list);const final=await snap(),g=await p.evaluate(()=>window.__inputLimitWidthStudy.inputGeom());
 const expected=f.list.map(function encode(x){return x.type==='char'?x.value:'('+x.num.map(encode).join('')+')/('+x.den.map(encode).join('')+')';}).join('');
 const complete=final.raw===expected&&final.nodeCount===f.nodeCount;
 const name=engine+'-'+device+'-'+f.materialId+'-'+f.label.replace(/[^a-zA-Z0-9_-]/g,'_')+'-entry.png',fn=path.join(out,name);await p.screenshot({path:fn});report.screenshots.push({name,sha:hash(fs.readFileSync(fn))});
 return {fixture:f,complete,expected,actual:final.raw,actualNodes:final.nodeCount,trace,geometry:g,readOnly:initial.recordRaw===final.recordRaw,judgmentUnchanged:JSON.stringify(initial.practice)===JSON.stringify(final.practice),expectedWithinCap:f.nodeCount<=f.currentInputLimit};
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
 const initial=await snapshot();assert(initial.canEdit);if(variant!=='baseline'||id!=='122202')assert.equal(initial.nativeCap,cap,'native cap must match approved');
 // Actual keyboard events throughout; first and rejected event use real keypad tap/click too.
 await tap('+');for(let i=1;i<cap-1;i++)await keyboard('+');
 let s=await snapshot();eq(s.nodeCount,cap-1,'cap-1');save('cap-1',s);
 await keyboard('+');await ready();let boundary=await snapshot();eq(boundary.nodeCount,cap,'cap reached');save('cap',boundary);
 const geom=await p.evaluate(()=>window.__inputLimitWidthStudy.inputGeom());const inputBox=p.locator('#answerEditor').locator('..');const ib=await inputBox.boundingBox();if(ib){await p.mouse.move(ib.x+ib.width/2,ib.y+ib.height/2);await p.mouse.wheel(180,0);await p.waitForTimeout(50);geom.wheelScrollLeft=await inputBox.evaluate(e=>{const x=e.scrollLeft;e.scrollLeft=0;return x;});}assert(geom.font>=17.95,'font under 18');await tap('+');let rej=await snapshot();eq(guardFields(rej),guardFields(boundary),'tap rejection mutated state');eq(rej.notice,notice);assert(rej.noticeVisible,'notice not visible');save('tap rejected',rej);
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
 for(const item of fixture.entryCases.filter(x=>x.materialId===id)){const f=cases.find(x=>x.materialId===id&&x.label===item.label);if(!f)continue;try{const r=await probeEntry(p,f);report.entryProbes.push(r);}catch(e){report.entryProbes.push({fixture:f,error:String(e.stack||e),complete:false});}}

 for(const cap of md.caps){try{const r=await probeCap(p,id,cap,'practice',md);report.capProbes.push(r);console.log('CAP',id,cap,'practice',r.steps.length,'geom',r.geom.width.toFixed(2),r.geom.availableWidth);}catch(e){report.capProbes.push({id,cap,mode:'practice',ok:false,error:String(e.stack||e),snapshot:await p.evaluate(()=>window.__inputLimitWidthStudy.snapshot())});console.error('CAP ERROR',id,cap,'practice',e.message);}}
 for(const cap of [md.caps[0]]){try{await p.evaluate(ex=>window.__inputLimitWidthStudy.setupExam(ex),fixture.sets[id].exam);const r=await probeCap(p,id,cap,'exam',md);report.capProbes.push(r);console.log('CAP',id,cap,'exam',r.steps.length,'geom',r.geom.width.toFixed(2),r.geom.availableWidth);}catch(e){report.capProbes.push({id,cap,mode:'exam',ok:false,error:String(e.stack||e),snapshot:await p.evaluate(()=>window.__inputLimitWidthStudy.snapshot())});console.error('CAP ERROR',id,cap,'exam',e.message);}finally{await p.evaluate(()=>window.__inputLimitWidthStudy.stopExam());}}
 const before=await p.evaluate(()=>Object.fromEntries(Object.entries(localStorage).sort()));
 for(const x of cases.filter(x=>x.materialId===id)){
  let a;try{await p.evaluate(cap=>window.__inputLimitWidthStudy.setCap(cap),x.currentInputLimit);if((x.label.startsWith('needed')&&['112203','112204','122102','122103','122202'].includes(id))||x.label==='standard20-cap22'){await p.evaluate(x=>window.__inputLimitWidthStudy.measure(x,true),x);const n=engine+'-'+device+'-'+id+'-'+x.label+'-stepup.png',fn=path.join(out,n);await p.screenshot({path:fn});report.screenshots.push({name:n,sha:hash(fs.readFileSync(fn))});}
 a=await p.evaluate(x=>window.__inputLimitWidthStudy.measure(x),x);
 const row=p.locator('#derivationNotebook').locator('..'),bb=await row.boundingBox();if(bb){await p.mouse.move(bb.x+bb.width/2,bb.y+bb.height/2);await p.mouse.wheel(180,0);await p.waitForTimeout(20);a.review.wheelScrollLeft=await row.evaluate(e=>{const x=e.scrollLeft;e.scrollLeft=0;return x;});}
 if(x.legacyReview&&x.label==='legacy-saved-35'){const n=engine+'-'+device+'-'+id+'-'+x.label+'.png',fn=path.join(out,n);await p.screenshot({path:fn});report.screenshots.push({name:n,sha:hash(fs.readFileSync(fn))});}assert.equal(a.mathjax,'3.2.2');assert.equal(a.nodeCount,x.nodeCount);assert.equal(a.cap,x.currentInputLimit);assert.ok(a.input.every(z=>z.min18.font>=17.95&&z.actual.font>=17.95));assert.ok(a.review.font>=17.95);assert.equal(a.projected.length,1);assert.ok(a.correctHidden);assert.ok(a.question&&a.notebook&&a.stepup);assert.ok(a.input.every(z=>z.scroll.assistivePreserved)&&[a.question,a.notebook,a.stepup,a.review].every(z=>z.scroll.assistivePreserved),'diagnostic assistive MML not restored');report.measurements.push({fixture:x,ok:true,observed:a});const w=Math.max(...a.input.map(z=>z.min18.width));console.log('MEAS',id,x.label,x.nodeCount,'cap',a.cap,'input18',w.toFixed(3),'review',a.review.width.toFixed(3));}
  catch(e){report.measurements.push({fixture:x,ok:false,error:String(e.stack||e),observed:a});console.error('MEAS ERROR',id,x.label,e.message);}
 }
 eq(await p.evaluate(()=>Object.fromEntries(Object.entries(localStorage).sort())),before,'geometry/history test mutated records');
 if(id==='122202'){
   const q=await p.evaluate(()=>window.__inputLimitWidthStudy.selectQ206());assert.equal(q.number,206);
   await p.evaluate(()=>window.__inputLimitWidthStudy.setCap(22));
   for(const k of '999')await p.keyboard.press(k);const j1=await p.evaluate(()=>window.__inputLimitWidthStudy.actualJudge());
   let ss=await p.evaluate(()=>window.__inputLimitWidthStudy.snapshot());if(ss.nodeCount)await p.locator('#backControlButton').click();
   for(const k of '998')await p.keyboard.press(k);const j2=await p.evaluate(()=>window.__inputLimitWidthStudy.actualJudge());
   assert.equal(j1.wrong,1);assert.equal(j2.wrong,2);assert.equal(j2.model?.input,'-7×(-12y)+(-7)×(-12)');assert(j2.geom);
   const name=engine+'-'+device+'-actual-122202-q206-model.png',fn=path.join(out,name);await p.screenshot({path:fn});report.screenshots.push({name,sha:hash(fs.readFileSync(fn))});
   ss=await p.evaluate(()=>window.__inputLimitWidthStudy.snapshot());if(ss.nodeCount)await p.locator('#backControlButton').click();
   for(const k of j2.model.input)await p.keyboard.press(k==='×'?'*':k);const j3=await p.evaluate(()=>window.__inputLimitWidthStudy.actualJudge());assert.equal(j3.result,'intermediate');
   report.actual122202={q,j1,j2,j3};
 }
 assert.equal(errors.length,0,errors.join(' | '));
 }catch(e){report.capProbes.push({id,ok:false,error:String(e.stack||e),pageErrors:errors});console.error('PAGE ERROR',id,e.message);}finally{await c.close();}
 }
 }catch(e){report.fatal=String(e.stack||e);console.error(report.fatal);}finally{if(browser)await browser.close();await new Promise(r=>server.close(r));
 report.expectedCases=cases.length;report.expectedCapProbes=ids.filter(id=>!materialFilter||id===materialFilter).reduce((s,id)=>s+fixture.meta.materialMetadata[id].caps.length+1,0);
 report.entryOutcome={expected:fixture.entryCases.filter(x=>!materialFilter||x.materialId===materialFilter).length,recorded:report.entryProbes.length,complete:report.entryProbes.filter(x=>x.complete).length,expectedWithinCapButIncomplete:report.entryProbes.filter(x=>x.expectedWithinCap&&!x.complete).length,traceErrors:report.entryProbes.filter(x=>x.error).length};
 report.complete=!report.fatal&&report.measurements.length===report.expectedCases&&report.measurements.every(x=>x.ok)&&report.capProbes.length===report.expectedCapProbes&&report.capProbes.every(x=>x.ok);fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2));console.log(JSON.stringify({complete:report.complete,cases:report.measurements.length,expectedCases:report.expectedCases,capProbes:report.capProbes.length,expectedCapProbes:report.expectedCapProbes}));if(!report.complete)process.exitCode=1;
 }
})();
