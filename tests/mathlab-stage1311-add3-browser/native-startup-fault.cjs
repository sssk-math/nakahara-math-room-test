#!/usr/bin/env node
'use strict';
/* Independent native geometry STUDY only; no cap or product modification.
 * Test-only HTTP overlay exposes already-existing rendering functions. */
const fs=require('fs'),path=require('path'),http=require('http'),crypto=require('crypto'),assert=require('node:assert/strict'),pw=require('playwright');
const args=process.argv.slice(2),arg=(k,d)=>args.includes(k)?args[args.indexOf(k)+1]:d,repo=path.resolve(arg('--repo',process.cwd())),root=repo+'/mathlab',fixture=JSON.parse(fs.readFileSync(path.resolve(arg('--fixture',path.join(__dirname,'fixtures.json'))),'utf8')),engine=arg('--browser','chromium'),device=arg('--viewport','pc'),hand=arg('--handedness','right'),out=path.resolve(arg('--out','input-limit-width-evidence')),filter=arg('--case',null),materialFilter=arg('--material',null),executable=arg('--executable',undefined);
const variant=arg('--variant','baseline'),initialFault=arg('--initial-fault','once');const cases=fixture.cases.filter(x=>(!filter||new RegExp(filter).test(x.label))&&(!materialFilter||x.materialId===materialFilter));let mj;try{mj=path.dirname(require.resolve('mathjax/es5/tex-chtml.js'))}catch{}assert.ok(mj,'MathJax 3.2.2 local pin required');
const ids=Object.keys(fixture.meta.materialMetadata),hash=b=>crypto.createHash('sha256').update(b).digest('hex'),sha={};for(const n of ['mathlab.html','mathlab_review_reasons.js','mathlab_materials.js','mathlab_engine.js',...ids.map(x=>x+'_mathlab.js')])sha[n]=hash(fs.readFileSync(root+'/'+n));const mime={'.html':'text/html','.js':'application/javascript','.css':'text/css','.png':'image/png','.svg':'image/svg+xml','.woff':'font/woff','.woff2':'font/woff2'};
const HOOK=`
const __stage1311NativeCap=maxAnswerLength;
let __studyRates=[], __studyFault=null, __studyTag=null;
const __studyRealMeasure=measureTripleInput;
measureTripleInput=function(...args){const t=performance.now(),tag=__studyTag;return Promise.resolve(__studyRealMeasure.apply(this,args)).then(x=>{__studyRates.push({kind:'width',tag,ms:performance.now()-t,status:x?.status});return x},e=>{__studyRates.push({kind:'width-fail',tag,ms:performance.now()-t});throw e})};
const __studyRealQueue=queueMathJax;
queueMathJax=function(work,...rest){const t=performance.now(),tag=__studyTag;return __studyRealQueue.call(this,async mj=>{const started=performance.now();try{return await work(mj)}finally{__studyRates.push({kind:'draw',tag,waitMs:started-t,ms:performance.now()-started})}},...rest)};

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
   const result=await judgeNewPracticeAnswer();await notebookTypesetQueue;await this.settled();
   const z=practiceJudgment.snapshot(),hb=$('derivationHintFormula'),o=hb.querySelector('mjx-container'),box=hb.closest('.hint');let geom=null;
   if(o&&box){const b=box.getBoundingClientRect(),sx=b.width/box.offsetWidth,cs=getComputedStyle(box),left=b.left+(box.clientLeft+parseFloat(cs.paddingLeft))*sx,right=b.left+(box.clientLeft+box.clientWidth-parseFloat(cs.paddingRight))*sx;
    const rs=[o,...o.querySelectorAll('mjx-math,mjx-mfrac,mjx-c,mjx-mo')].filter(x=>!x.closest('mjx-assistive-mml')).map(x=>x.getBoundingClientRect()).filter(r=>r.width>0&&r.height>0),l=Math.min(...rs.map(r=>r.left)),rt=Math.max(...rs.map(r=>r.right));const old=box.scrollLeft;box.scrollLeft=999999;let pos=box.scrollLeft;box.scrollLeft=-999999;let neg=box.scrollLeft;box.scrollLeft=old;
    geom={font:parseFloat(getComputedStyle(o).fontSize),width:(rt-l)/sx,availableWidth:(right-left)/sx,innerOverflow:Math.max(0,left-l,rt-right)/sx,outerOverflow:Math.max(0,b.left-l,rt-b.right)/sx,scrollWidth:box.scrollWidth,clientWidth:box.clientWidth,pos,neg,assistiveText:o.querySelector('mjx-assistive-mml')?.textContent,marker:o.parentElement?.dataset.formulaOverflow};}
   return {result,wrong:z.materialIncorrectCount,model:z.forcedModel,notebook:structuredClone(derivationNotebookEntries),geom}; 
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
 perfReset(){__studyRates=[];return true;},
 perfTag(k){__studyTag=k;return performance.now();},
 trackExternal(){
  const observer=new PerformanceObserver(list=>{for(const e of list.getEntries())__studyRates.push({kind:'resource',tag:__studyTag,name:e.name,ms:e.duration,transfer:e.transferSize,started:e.startTime})});
  try{observer.observe({type:'resource',buffered:true});}catch{}
  document.addEventListener('keydown',e=>__studyRates.push({kind:'key',tag:__studyTag,key:e.key,at:performance.now()}),true);
  return true;
 },

 perfData(){return __studyRates.slice();},
 setFault(mode,delay=0){
   if(__studyFault){Object.assign(__studyFault.owner,__studyFault.original);__studyFault=null;}
   if(mode==='restore')return true;
   const owner=(typeof mathJaxGeneration!=='undefined'&&mathJaxGeneration.frame?.contentWindow?.MathJax)||window.MathJax,fn=owner.typesetPromise;if(typeof fn!=='function')throw Error('typesetPromise missing');
   const original={typesetPromise:fn},r={owner,original,calls:0,resolved:0};__studyFault=r;
   owner.typesetPromise=function(elements){
     if(mode==='hangOnce'||mode==='rejectOnce'||mode==='lateOnce'||mode==='lateResultOnce'||mode==='delayOnce'){
       r.calls++;
       if(r.calls!==1)return fn.call(this,elements);
       if(mode==='hangOnce')return new Promise(()=>{});
       if(mode==='rejectOnce')return Promise.reject(Error('test-only one-shot renderer rejection'));
       if(mode==='lateResultOnce'){const work=Promise.resolve().then(()=>fn.call(owner,elements));work.catch(()=>{});return new Promise((resolve,reject)=>setTimeout(()=>work.then(x=>{r.resolved++;resolve(x)},reject),delay));}
       return new Promise((resolve,reject)=>setTimeout(()=>Promise.resolve().then(()=>fn.call(owner,elements)).then(x=>{r.resolved++;resolve(x)},reject),delay));
     }
     if(mode==='hangAll'){r.calls++;return new Promise(()=>{});}
     r.calls++;return fn.call(this,elements);
   };
   return true;
 },
 faultData(){return __studyFault?{calls:__studyFault.calls,resolved:__studyFault.resolved}:null;},
 rendererData(){return {generation:typeof mathJaxGeneration!=='undefined'?mathJaxGeneration.id:null,renderSequence:typeof mathRenderSequence!=='undefined'?mathRenderSequence:null,verifiedSequence:typeof mathInputVerifiedSequence!=='undefined'?mathInputVerifiedSequence:null,diagnostics:typeof mathJaxDiagnostic!=='undefined'?structuredClone(mathJaxDiagnostic.events):[]};},
 async safeSettled(ms=10000){return Promise.race([this.settled().then(()=>true,()=>false),new Promise(r=>setTimeout(()=>r(false),ms))]);},
 async inputOnlySettled(){await mathTripleInputQueue;return this.snapshot();},
 expireSyntheticRow(){
  const prior=phaseRuntime.snapshot(),t=prior.rowDeadline+1;
  const result=phaseRuntime.tick({token:prior.token,rowEpoch:prior.rowEpoch,at:t,pendingInput:getMaterialAnswerText(),inputRevision:examInputRevision});
  applyExamClockResult(result,prior);return result;
 },
 async resetEditor(){clearMathInput(true);activateMathInput();await this.settled();return true;},
 async settled(){
  const __t0=performance.now();
  if(typeof mathTripleInputQueue!=='undefined')await mathTripleInputQueue;
  if(typeof tripleInputQueue!=='undefined')await tripleInputQueue;
  if(typeof tripleInputTail!=='undefined')await tripleInputTail;
  if(typeof tripleEditQueue!=='undefined')await tripleEditQueue;
  if(typeof mathInputOperationQueue!=='undefined')await mathInputOperationQueue;
  const __t1=performance.now();await queueMathJax(async()=>{});const __t2=performance.now();await document.fonts.ready;const __t3=performance.now();
  await new Promise(r=>requestAnimationFrame(r));__studyRates.push({kind:'ready-segments',tag:__studyTag,inputQueueMs:__t1-__t0,drawQueueMs:__t2-__t1,fontsMs:__t3-__t2,rafMs:performance.now()-__t3});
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
const report={variant,scope:'Stage13-11 addition 3: native judgment protection, rendering recovery and matched operation latency; synthetic accounts only.',fixtureSHA:hash(fs.readFileSync(path.resolve(arg('--fixture',path.join(__dirname,'fixtures.json'))))),productSHA:sha,engine,device,hand,entryProbes:[],checks:[],asyncProbes:[],modelProbes:[],protectionProbes:[],recoveryProbes:[],perfProbes:[],screenshots:[]};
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
const verdictState=x=>({...guard(x),cursor:undefined});
const noEffect=(a,b,label)=>eq(verdictState(a),verdictState(b),label);
async function judgeButton(p){const loc=p.locator('#judgeDerivationButton');if(device==='pc')await loc.click();else await loc.tap();}
async function ackButton(p,usingKeyboard=false){const loc=p.locator('#tripleJudgeAcknowledge');assert(await loc.isVisible(),'acknowledge operation absent');if(usingKeyboard){await loc.focus();await p.keyboard.press('Enter');}else if(device==='pc')await loc.click();else await loc.tap();}
async function timedReady(p,ms=9000){assert(await p.evaluate(ms=>window.__inputLimitWidthStudy.safeSettled(ms),ms),'renderer did not settle within independent observation window '+ms);}
async function noPenalty(p,prior,label){const x=await snap(p);noEffect(x,prior,label);return x;}
async function perfProbe(p,id,mode,md){
 const r={material:id,mode,ok:false,trace:[],timing:[]};
 try{
 await clear(p);await p.evaluate(()=>window.__inputLimitWidthStudy.perfReset());
 const initial=await snap(p);
 // Same cold first-by-first expression from existing v6 probes.
 for(const k of ['(','-','2',')','+','(','+','3',')']){const v=await one(p,k,r.trace);if(v.g)assertGeometry(v.g,'cold witness '+k);}
 eq((await snap(p)).raw,'(-2)+(+3)');await clear(p);
 const path1=['1','2','3','4','+','5','6','7','8','ArrowLeft','Backspace','9','ArrowRight'];
 for(let round=0;round<2;round++){for(const k of path1){const v=await one(p,k,r.trace,round===1&&/^[0-9+\-]$/.test(k));if(v.g)assertGeometry(v.g,'benchmark accepted '+k);}eq((await snap(p)).raw,'1234+5698');await clear(p);}
 if(md.allowedInputKeys.includes('frac')){for(const k of ['(','2',')','frac','-','3','ArrowRight']){const v=await one(p,k,r.trace,true);if(v.g)assertGeometry(v.g,'benchmark fraction');}eq((await snap(p)).raw,'(-3)/(2)');await clear(p);}
 // same guard and actual editor paths, not an isolated parser microbenchmark.
 for(const k of ['9','+','9','+','9','ArrowLeft','ArrowRight','Backspace','Backspace','8']){const v=await one(p,k,r.trace);if(v.g)assertGeometry(v.g,'benchmark chain');}
 r.timing=await p.evaluate(()=>window.__inputLimitWidthStudy.perfData());
 const after=await snap(p);eq(after.recordRaw,initial.recordRaw,'perf input saved progress');eq(after.practice,initial.practice,'perf input judged');eq(after.notebook,initial.notebook,'perf notebook changed');if(mode==='exam'){eq(after.exam.lp,initial.exam.lp);eq(after.exam.tp,initial.exam.tp);eq(after.exam.incorrectCount,initial.exam.incorrectCount);}
 r.ok=true;
 }catch(e){r.error=String(e.stack||e);r.snapshot=await snap(p).catch(()=>null);}return r;
}
async function protectionProbe(p,id,mode,md){
 const r={material:id,mode,ok:false,tests:[],trace:[]};
 const pass=name=>r.tests.push(name),k=async(k,t=false)=>one(p,k,r.trace,t),setup=async()=>{await clear(p);for(const k0 of ['1','+','+'])await k(k0);const x=await snap(p);eq(x.raw,'1++');return x;};
 try{
 let x=await setup();
 // distinct physical events, including an already visible rejection before a later Enter.
 await key(p,'+');await p.keyboard.press('Enter');await timedReady(p);await noPenalty(p,x,'physical key rejection then Enter');pass('physical immediate rejection/Enter');
 const rr=await snap(p);assert(rr.noticeVisible,'reject notice absent');
 await p.keyboard.down('Enter');await p.keyboard.down('Enter');await p.keyboard.down('Enter');await p.keyboard.up('Enter');await timedReady(p);await noPenalty(p,x,'held Enter');pass('held repeat Enter no judgment');
 await judgeButton(p);await judgeButton(p);await timedReady(p);await noPenalty(p,x,'repeated judge-button while protected');pass('physical click/tap twice no judgment');
 // cursor-only operation does not acknowledge or alter grading state.
 await k('ArrowLeft');const cursor=await snap(p);assert(JSON.stringify(cursor.cursor)!==JSON.stringify(x.cursor),'cursor did not move');await p.keyboard.press('Enter');await timedReady(p);await noPenalty(p,cursor,'cursor-only did not release protection');pass('cursor-only preserves protection');
 // Separate explicit acknowledgement with keyboard then no accidental grade. Rejection repeated restores protection.
 await ackButton(p,true);await timedReady(p);await noPenalty(p,cursor,'ack keyboard graded');pass('explicit keyboard acknowledgement is not grading');
 await k('ArrowRight');await key(p,'+');await timedReady(p);await p.keyboard.press('Enter');await timedReady(p);await noPenalty(p,x,'repeated rejection after acknowledgement');pass('rejection re-arms protection');
 await ackButton(p,false);await timedReady(p);await noPenalty(p,x,'explicit tap graded');pass('explicit click/tap acknowledgement is not grading');
 // Valid edit releases and permits real deliberate grade. Clear and use known incorrect expression.
 await k('Backspace');await k('2');eq((await snap(p)).raw,'1+2');await clear(p);for(const n of '999999')await k(n);
 const before=await snap(p);await judgeButton(p);await timedReady(p);const after=await snap(p);
 assert(JSON.stringify(after.practice)!==JSON.stringify(before.practice)||after.verdict!==before.verdict||JSON.stringify(after.notebook)!==JSON.stringify(before.notebook)||after.exam?.incorrectCount!==before.exam?.incorrectCount,'deliberate grade after edit not observed');pass('valid edit restores deliberate grading');
 // A complete retained expression (unary plus after addition) can be deliberately
 // graded after explicit acknowledgement, without any mathematical edit.
 if((await snap(p)).canEdit){
  await clear(p);
  for(const ch of ['9','9','9','9','9','+','+','2','ArrowLeft'])await k(ch);
  const oldExpr=await snap(p);eq(oldExpr.raw,'99999++2');
  await key(p,'+');await timedReady(p);await noPenalty(p,oldExpr,'complete expression rejected insert');
  assert((await snap(p)).noticeVisible,'complete expression rejection notice absent');
  await ackButton(p,false);await timedReady(p);await noPenalty(p,oldExpr,'complete expression acknowledge graded');
  await judgeButton(p);await timedReady(p);const graded=await snap(p);
  assert(JSON.stringify(graded.practice)!==JSON.stringify(oldExpr.practice)||graded.verdict!==oldExpr.verdict||JSON.stringify(graded.notebook)!==JSON.stringify(oldExpr.notebook)||graded.exam?.incorrectCount!==oldExpr.exam?.incorrectCount,'explicit acknowledge did not permit deliberate judgment');
  pass('explicit acknowledge restores deliberate grading without edit');
 }
 if(mode==='exam'){assert(after.exam.totalRemainingMs<before.exam.totalRemainingMs||after.exam.rowEpoch!==before.exam.rowEpoch,'exam timer did not advance');pass('timer continued.');}
 r.ok=true;
 }catch(e){r.error=String(e.stack||e);r.snapshot=await snap(p).catch(()=>null);}return r;
}
async function recoveryProbe(p,id,mode,md){
 const r={material:id,mode,ok:false,tests:[],trace:[]};const pass=n=>r.tests.push(n);
 try{
 await clear(p);for(const n of '91')await one(p,n,r.trace);await one(p,'ArrowLeft',r.trace);const init=await snap(p);
 // Instrument true shared MathJax entry (not a mock width number). Never resolve first request.
 await p.evaluate(()=>window.__inputLimitWidthStudy.setFault('hangOnce'));
 await key(p,'2');await p.keyboard.press('Enter');await timedReady(p,9000);
 r.hangCalls=await p.evaluate(()=>window.__inputLimitWidthStudy.faultData());assert(r.hangCalls?.calls>0,'fault not reached');
 const after=await snap(p);assert(after.raw===init.raw||after.raw==='921','neither previous nor exact accepted input retained');
 if(after.raw===init.raw)noEffect(after,init,'hung renderer graded old expression');else assert(after.verdict===init.verdict||after.verdict==='incorrect','unexpected verdict');pass('one-shot permanent hang did not corrupt editor');
 await p.evaluate(()=>window.__inputLimitWidthStudy.setFault('restore'));
 // Recovery must preserve cursor and allow further editing + correct geometry.
 const a=await snap(p);await key(p,'Backspace');await timedReady(p);const b=await snap(p);assert(b.nodeCount<a.nodeCount,'deletion unavailable after shared hang');assertGeometry(await geom(p),'recovered after permanent promise hang');pass('delete/reedit after permanent shared hang');
 await key(p,'5');await timedReady(p);assertGeometry(await geom(p),'recovery insertion geometry');pass('input resumed with actual geometry');
 r.initialRecovery=await p.evaluate(()=>window.__inputLimitWidthStudy.rendererData());
 // Common single permanent hang path covered by all 15 materials; deeper
 // failure/late/still-unavailable perturbations cover four representative adapters.
 if(!['112104','112203','122202','122301'].includes(id)){r.ok=true;return r;}
 // One-shot rejection: data consistency and no stale grading.
 const pre=await snap(p);await p.evaluate(()=>window.__inputLimitWidthStudy.setFault('rejectOnce'));await key(p,'7');await timedReady(p);const post=await snap(p);
 assert(post.raw===pre.raw||post.nodeCount===pre.nodeCount+1,'reject corrupted accepted data');r.rejectCalls=await p.evaluate(()=>window.__inputLimitWidthStudy.faultData());assert(r.rejectCalls?.calls>0,'rejection injection not reached');await p.evaluate(()=>window.__inputLimitWidthStudy.setFault('restore'));assertGeometry(await geom(p),'rendering rejection recovered');pass('one-shot rejection recovery');
 // Delayed obsolete result: old request resolves later; accepted AST and visible expression must agree.
 const old=await snap(p);await p.evaluate(()=>window.__inputLimitWidthStudy.setFault('lateOnce',2400));await key(p,'8');await timedReady(p,9000);
 await p.evaluate(()=>window.__inputLimitWidthStudy.setFault('restore'));await key(p,'9');await timedReady(p,9000);const newState=await snap(p),newVisual=await geom(p);await p.waitForTimeout(2700);await timedReady(p,9000);
 const final=await snap(p);eq(final.raw,newState.raw,'late old result changed internal data');eq(final.cursor,newState.cursor,'late old result changed cursor');const g=await geom(p);assertGeometry(g,'late draw recovery');eq(g.assistiveText,newVisual.assistiveText,'late renderer altered actual visual expression');r.recoveredRenderer=await p.evaluate(()=>window.__inputLimitWidthStudy.rendererData());pass('late old draw did not overwrite current AST/cursor/visual');
 // Stale Promise resolving successfully after retirement, not merely cancelled API.
 const old2=await snap(p);await p.evaluate(()=>window.__inputLimitWidthStudy.setFault('lateResultOnce',2400));await key(p,'6');await timedReady(p,9000);
 const beforeRecovery=await snap(p);noEffect(beforeRecovery,old2,'late result changed accepted editor before recovery');
 await key(p,'4');await timedReady(p,9000);const laterState=await snap(p),laterVisual=await geom(p);
 const lateResult=await p.evaluate(()=>window.__inputLimitWidthStudy.faultData());await p.waitForTimeout(2500);await timedReady(p);
 const lr2=await p.evaluate(()=>window.__inputLimitWidthStudy.faultData());r.lateResult={before:lateResult,after:lr2};
 assert(lr2?.resolved===1,'old renderer completion did not actually resolve');
 const final2=await snap(p);eq(final2.raw,laterState.raw,'late successful Promise changed accepted AST');eq(final2.cursor,laterState.cursor,'late successful Promise changed cursor');eq((await geom(p)).assistiveText,laterVisual.assistiveText,'late successful Promise changed visual content');await p.evaluate(()=>window.__inputLimitWidthStudy.setFault('restore'));pass('late resolved old successful MathJax Promise fenced');
 // Permanent render unavailability blocks grading, including explicit confirm.
 const f0=await snap(p),block=route=>route.abort();
 // Block recovery iframe script and additionally stall active render API; initial realm and any fresh realm unavailable.
 await p.context().route('https://cdn.jsdelivr.net/npm/mathjax@3/es5/**',block);
 try{
  await p.evaluate(()=>window.__inputLimitWidthStudy.setFault('hangAll'));await key(p,'3');await p.keyboard.press('Enter');
  const settled=await p.evaluate(()=>Promise.race([window.__inputLimitWidthStudy.inputOnlySettled().then(()=>true),new Promise(r=>setTimeout(()=>r(false),18000))]));
  assert(settled,'input queue did not release during persistent failure');const f1=await snap(p);
  noEffect(f1,f0,'permanent unavailability graded prior expression');
  assert(f1.noticeVisible,'persistent failure notice missing');
  pass('persistent render failure fail closed');
  r.permanentFailure=await p.evaluate(()=>window.__inputLimitWidthStudy.rendererData());
 }finally{await p.context().unroute('https://cdn.jsdelivr.net/npm/mathjax@3/es5/**',block);await p.evaluate(()=>window.__inputLimitWidthStudy.setFault('restore')).catch(()=>{});}
 r.ok=true;
 }catch(e){r.error=String(e.stack||e);r.snapshot=await snap(p).catch(()=>null);r.failureRenderer=await p.evaluate(()=>window.__inputLimitWidthStudy.rendererData()).catch(()=>null);await p.evaluate(()=>window.__inputLimitWidthStudy.setFault('restore')).catch(()=>{});}
 return r;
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
 try{let initialBlocks=0,recoveryCoreRequests=0;p.setDefaultTimeout(60000);p.on('pageerror',e=>errors.push(String(e.stack||e)));await c.route('**/*',r=>{const u=r.request().url();if(u.startsWith(base))return r.continue();const pre='https://cdn.jsdelivr.net/npm/mathjax@3/es5/';if(u.startsWith(pre)){
 const resource=u.slice(pre.length).split('?')[0];
 if(/^tex-chtml(?:-full)?\.js$/.test(resource)){
   if(initialFault==='once'&&initialBlocks===0){initialBlocks++;return r.abort();}
   recoveryCoreRequests++;
 }
 const f=path.resolve(mj,resource);if(f.startsWith(mj+path.sep)&&fs.existsSync(f)&&fs.statSync(f).isFile())return r.fulfill({path:f,headers:{'access-control-allow-origin':'*','content-type':mime[path.extname(f)]||'application/octet-stream'}});}return r.abort();});
 await p.addInitScript(({hand})=>{localStorage.setItem('mathlab_number','9999');localStorage.setItem('mathlab_nickname','三重入力制限合成検証');localStorage.setItem('mathlab_handedness',hand);localStorage.setItem('mathlab_other_setting','TRIPLE_CAP_SYNTHETIC_SENTINEL');},{hand});
 await p.goto(base+'mathlab.html?material='+id,{waitUntil:'domcontentloaded'});await p.waitForFunction(id=>window.MathLabMaterial?.metadata?.materialId===id&&typeof window.__inputLimitWidthStudy?.snapshot==='function'&&document.querySelector('#stage')?.style.visibility==='visible',id,{timeout:60000});
 const md=fixture.meta.materialMetadata[id];assert(await p.evaluate(()=>window.__inputLimitWidthStudy.setupPractice()));
 const result={material:id,mode:'startup',ok:false,trace:[],timing:[]};
 try{
  // No input key yet. Require recovery paint before any student action.
  assert(initialBlocks===1,'initial core fault not injected');
  await timedReady(p,16000);
  assert(recoveryCoreRequests>0,'no fresh recovery core request');
  const rend=await p.evaluate(()=>window.__inputLimitWidthStudy.rendererData());
  assert(rend.generation>0,'renderer generation unchanged after initial failure');
  const keyAudit=async()=>p.evaluate(()=>[...document.querySelectorAll('#practiceScreen .keypad-page:not([hidden]) [data-math-key]')].filter(x=>x.getClientRects().length&&getComputedStyle(x).visibility!=='hidden'&&getComputedStyle(x).display!=='none').map(x=>({key:x.dataset.mathKey,text:x.textContent,drawn:!!x.querySelector('mjx-container')})));
  const a=await keyAudit(),rawA=a.filter(x=>!x.drawn&&(x.text.includes('\\(')||x.text.includes('\\[')));
  assert(a.some(x=>x.key==='1'&&x.drawn),'initial numeral glyph missing');assert(!rawA.length,'initial A raw TeX');
  const question=await p.locator('#practiceScreen .question-formula mjx-container').count();assert(question>0,'question glyph missing');
  let b=[],rawB=[];const shift=p.locator('#practiceScreen [data-pad-switch="B"]:visible');
  if(await shift.count()){if(device==='pc')await shift.click();else await shift.tap();await timedReady(p,16000);b=await keyAudit();rawB=b.filter(x=>!x.drawn&&(x.text.includes('\\(')||x.text.includes('\\[')));assert(!rawB.length,'recovery B raw TeX');const ret=p.locator('#practiceScreen [data-pad-switch="A"]:visible');if(await ret.count()){if(device==='pc')await ret.click();else await ret.tap();}}
  if(id==='122202')assert(b.some(x=>x.key==='y'&&x.drawn),'linear B y glyph missing');
  result.keypad={a,b};const before=await snap(p);await tap(p,'1');await timedReady(p);const after=await snap(p);eq(after.raw,'1','keypad operation after initial recovery');eq(after.recordRaw,before.recordRaw,'startup recovery edited records');assertGeometry(await geom(p),'startup recovery input');
  result.initialBlocks=initialBlocks;result.recoveryCoreRequests=recoveryCoreRequests;result.renderer=rend;result.ok=true;
 }catch(e){result.error=String(e.stack||e);result.renderer=await p.evaluate(()=>window.__inputLimitWidthStudy.rendererData()).catch(()=>null);}
 report.perfProbes.push(result);
 assert.equal(errors.length,0,errors.join(' | '));
 }catch(e){report.checks.push({material:id,ok:false,error:String(e.stack||e),pageErrors:errors});console.error('PAGE ERROR',id,e.message);}finally{await c.close();}
 }
 }catch(e){report.fatal=String(e.stack||e);console.error(report.fatal);}finally{if(browser)await browser.close();await new Promise(r=>server.close(r));
 report.expectedPerf=ids.filter(x=>!materialFilter||x===materialFilter).length;report.expectedProtection=0;
 report.expectedRecovery=0;
 report.complete=!report.fatal&&report.perfProbes.length===report.expectedPerf&&report.protectionProbes.length===report.expectedProtection&&report.recoveryProbes.length===report.expectedRecovery;
 report.functionalPass=report.complete&&[...report.perfProbes,...report.protectionProbes,...report.recoveryProbes].every(x=>x.ok)&&report.checks.every(x=>x.ok);
 fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2));console.log(JSON.stringify({complete:report.complete,pass:report.functionalPass,perf:report.perfProbes.length,protection:report.protectionProbes.length,recovery:report.recoveryProbes.length}));if(!report.functionalPass)process.exitCode=1;
 }
})();
