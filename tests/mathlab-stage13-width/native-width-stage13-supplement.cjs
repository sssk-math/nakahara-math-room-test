#!/usr/bin/env node
'use strict';
/* Independent native geometry STUDY only; no cap or product modification.
 * Test-only HTTP overlay exposes already-existing rendering functions. */
const fs=require('fs'),path=require('path'),http=require('http'),crypto=require('crypto'),assert=require('node:assert/strict'),pw=require('playwright');
const args=process.argv.slice(2),arg=(k,d)=>args.includes(k)?args[args.indexOf(k)+1]:d,repo=path.resolve(arg('--repo',process.cwd())),root=repo+'/mathlab',fixture=JSON.parse(fs.readFileSync(path.resolve(arg('--fixture',path.join(__dirname,'fixtures.json'))),'utf8')),engine=arg('--browser','chromium'),device=arg('--viewport','pc'),hand=arg('--handedness','right'),out=path.resolve(arg('--out','input-limit-width-evidence')),filter=arg('--case',null),materialFilter=arg('--material',null),executable=arg('--executable',undefined);
const cases=fixture.cases.filter(x=>(!filter||new RegExp(filter).test(x.label))&&(!materialFilter||x.materialId===materialFilter));assert.ok(cases.length);let mj;try{mj=path.dirname(require.resolve('mathjax/es5/tex-chtml.js'))}catch{}assert.ok(mj,'MathJax 3.2.2 local pin required');
const ids=Object.keys(fixture.meta.materialMetadata),hash=b=>crypto.createHash('sha256').update(b).digest('hex'),sha={};for(const n of ['mathlab.html','mathlab_review_reasons.js','mathlab_materials.js','mathlab_engine.js',...ids.map(x=>x+'_mathlab.js')])sha[n]=hash(fs.readFileSync(root+'/'+n));const mime={'.html':'text/html','.js':'application/javascript','.css':'text/css','.png':'image/png','.svg':'image/svg+xml','.woff':'font/woff','.woff2':'font/woff2'};
const HOOK=`
window.__inputLimitWidthStudy=Object.freeze({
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
  // Proposal envelope only: use the existing 960 CSSpx stage width,
  // inset 16 CSSpx at either side; no product UI changed.
  const stageWidth=$('stage').clientWidth,panWidth=stageWidth-32,maxInput=Math.max(...input.map(z=>z.min18.width));
  const fullPanelEstimate={stageWidth,availableWidth:panWidth,maxInputAt18:maxInput,notebookAt18:notebook.min18.width,modelAt18:stepup.min18.width,fitInput:maxInput<=panWidth+.5,fitNotebook:notebook.min18.width<=panWidth+.5,fitModel:stepup.min18.width<=panWidth+.5,viewportWidth:innerWidth,viewportHeight:innerHeight,stageScale:$('stage').getBoundingClientRect().width/$('stage').offsetWidth,proposalOnly:true};
  if(previewOnly)return {input,question,notebook,stepup,fullPanelEstimate};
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
  return {cap,nodeCount,withinCurrentCap:nodeCount<=cap,syntheticInjection: true,legacyReview:!!f.legacyReview,input,question,notebook,stepup,fullPanelEstimate,review,correctHidden,projected:projected.map(x=>({result:x.result,reason:x.reason?.shortLabel})),mathjax:MathJax.version};
 },
 async groupedSupportProbe(id){
  if(!['122102','122103','122301'].includes(id))return null;
  if(examReviewState)exitExamReview();
  const scr=$('practiceScreen');showView('practice','practice');scr.classList.remove('review-mode');delete scr.dataset.reviewMode;
  const adapter=getMaterialAdapter(),L=window.MathLABLinear,J=window.MathLabJudgment,E=window.MathLABEngine;
  const raw=id==='122102'?'(1)/(2)x+(1)/(3)+(1)/(4)x+(1)/(6)':id==='122103'?'((1)/(2)x+(1)/(3))+((1)/(4)x+(1)/(6))':'(x+1)/(2)+(x-1)/(4)';
  const expression=L.parseInput(raw,'x'),value=L.evaluate(expression,'x'),q={type:'linear',number:1,id:id==='122301'?'9':'12',variable:'x',expression,answer:{variable:'x',coefficient:value.coefficient,constant:value.constant},attrs:id==='122301'?{rangeStage:5}:{}};
  const probe={id,events:[],label:'native judgment and actual hint renderer; synthetic editor input, save candidate, exam state; no student records'};
  const check=(x,m)=>{if(!x)throw Error(m)};
  const token='stage13-native-probe',state=J.create({adapter,question:q,mode:'practice',roundNumber:3,token});
  const oldJudgment=practiceJudgment,oldQ=materialQuestion,oldMode=scr.dataset.mode;
  let rawSave=null,storedPhase1=null;
  // Exercise the production record candidate builder entirely in memory.
  if(id!=='122301'){
   const S=window.MathLabStorageSchema,pe='1'.repeat(32),ee='2'.repeat(32),md=adapter.metadata;
   const fresh=JSON.stringify(S.newRecord({materialId:id,practiceEpoch:pe,examEpoch:ee}));
   const set={material:id,mode:'practice',phase:1,seed:E.practiceSeed(md,1),generationVersion:md.generationVersion,problemSetId:md.problemSetId,questions:Array.from({length:100},(_,i)=>({...structuredClone(q),number:i+1})),plan:{}};
   const reset=S.prepareResetCommit(fresh,{materialId:id,activity:'practice',member:'9999',expectedRaw:fresh,expectedPracticeEpoch:pe,expectedExamEpoch:ee,metadata:md,verifiedSet:set,epoch:'3'.repeat(32)});
   rawSave=reset.raw;storedPhase1={materialId:id,generationVersion:md.generationVersion,problemSetId:md.problemSetId,resetEpoch:reset.resetEpoch,roundNumber:1,questionId:'q001',retryingClear:false,now:'2026-12-31T01:24:00Z',learningStageEnd:md.learningStageEnd,badgeEvaluator:null};
  }
  try{
   materialQuestion=q;practiceJudgment=state;projectPracticeJudgment(state.snapshot());
   const input=async s=>{mathInputState.activeSide='right';mathInputSides.right.root=reviewExpressionMathList(s);mathInputSides.right.path=[mathInputSides.right.root.length];renderMathInput();await queueMathJax(async()=>{});await document.fonts.ready;return getMaterialAnswerText();};
   const go=async s=>{
    const submitted=await input(s),before=JSON.stringify(mathInputSides.right.root),plan=state.begin(submitted,token,{displayKey:mathListToTex(mathInputSides.right.root)});
    check(plan.ok,'begin '+s+' '+plan.reason);
    if(plan.requiresSave&&rawSave!==null){rawSave=window.MathLabRecords.preparePracticeCommit(rawSave,{...storedPhase1,correct:plan.result==='correct',materialIncorrectCount:plan.candidate.materialIncorrectCount,notebookEntries:[]}).raw;}
    const done=state.finish(plan,{saved:true,token});check(done.ok,'finish '+s);projectPracticeJudgment(state.snapshot());renderMaterialHints('',done.result==='pending');await queueMathJax(async()=>{});await document.fonts.ready;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
    const snap=state.snapshot(),body=$('derivationHintBody').textContent,model=$('derivationHintFormula').querySelector('mjx-container'),unchanged=before===JSON.stringify(mathInputSides.right.root);check(unchanged,'model auto-wrote input');
    const dims=model?{font:parseFloat(getComputedStyle(model).fontSize),width:model.getBoundingClientRect().width/($('stage').getBoundingClientRect().width/$('stage').offsetWidth),available:$('derivationHintFormula').clientWidth}:null;
    probe.events.push({submitted,result:done.result,reason:done.judged?.reason,penalty:plan.pendingSupportPenalty===true,requiresSave:plan.requiresSave,snapshot:snap,body,modelDisplayed:!!model,dims,editorUnchanged:unchanged});
    return probe.events.at(-1);
   };
   if(id==='122301'){
    for(let i=0;i<3;i++){const x=await go('(4x+4)/(8)+(2x-2)/(8)');check(x.result==='pending'&&!x.penalty&&!x.modelDisplayed&&!x.snapshot.pendingSupport,'122301 unexpected support');}
   }else{
    const s1='(4)/(8)x+(2)/(8)x+(4)/(12)+(2)/(12)',s2='(6)/(12)x+(3)/(12)x+(6)/(18)+(3)/(18)',s3='(8)/(16)x+(4)/(16)x+(8)/(24)+(4)/(24)';
    const a=await go(s1);check(a.result==='pending'&&a.snapshot.pendingSupport.count===1&&!a.penalty&&!a.modelDisplayed,'initial pending');
    const d=await go(s1);check(d.snapshot.pendingSupport.count===1&&!d.penalty,'duplicate pending');
    const b=await go(s2);check(b.result==='pending'&&b.snapshot.pendingSupport.count===2&&!b.penalty&&!b.modelDisplayed,'second pending');
    const c=await go(s3);check(c.result==='pending'&&c.snapshot.pendingSupport.count===3&&c.penalty&&c.modelDisplayed&&c.snapshot.pendingSupport.target==='MN'&&c.snapshot.materialIncorrectCount===1&&c.snapshot.ordinaryIncorrectCount===0&&c.snapshot.forceTarget===null,'third pending');
    check(a.body!==b.body&&b.body!==c.body,'three displayed support messages differ');
    const part=await go('(1)/(2)x+(1)/(4)x+(2)/(6)+(1)/(6)');check(part.result==='intermediate'&&part.snapshot.pendingSupport.target==='M'&&part.modelDisplayed&&!part.penalty,'partial N group');
    const remaining=part.snapshot.pendingSupport.model.input,m=await go(remaining);check(m.result==='intermediate'&&!m.snapshot.pendingSupport.required&&!m.modelDisplayed,'manual remaining M');
    const end=await go('(3)/(4)x+(1)/(2)');check(end.result==='correct'&&end.snapshot.materialIncorrectCount===1,'final correct');
    const saved=JSON.parse(rawSave),progress=saved.round.currentRound.progress.q001;
    check(saved.practice.totalIncorrect===1&&saved.practice.totalCorrect===1&&progress.hasFirstAttemptMistake&&progress.isCleared&&!progress.latestClearNoMiss,'star/no-miss two save transitions');
    probe.syntheticRecord={totalIncorrect:saved.practice.totalIncorrect,totalCorrect:saved.practice.totalCorrect,progress};
   }
   // Exam verdicts preserve LP/TP/timer and never display a support model.
   const rt=window.MathLabExamRuntime.create(),phase='late',start=rt.begin({phase,examConfig:adapter.metadata.examConfig,streaks:{phase:{current:0,max:0},material:{current:0,max:0}}});
   check(start.ok,'exam begin');const et=start.state.token;rt.generationSucceeded(et);let er=rt.firstRendered(et,0).state,old=rt.snapshot();
   let ex=J.create({adapter,question:q,mode:'exam',phase,roundNumber:null,token:'e'});
   scr.dataset.mode='exam';practiceJudgment=ex;
   probe.exam=[];
   const arr=id==='122301'?['(4x+4)/(8)+(2x-2)/(8)']:['(4)/(8)x+(2)/(8)x+(4)/(12)+(2)/(12)','(6)/(12)x+(3)/(12)x+(6)/(18)+(3)/(18)','(8)/(16)x+(4)/(16)x+(8)/(24)+(4)/(24)'];
   for(let i=0;i<arr.length;i++){
    const judged=J.classify(adapter,ex.context(arr[i])),res=rt.judge({token:et,rowEpoch:er.rowEpoch,at:(i+1)*1000,verdict:judged,input:arr[i]});er=res.state;
    renderMaterialHints('',true);check(judged.result==='pending'&&res.event==='pending'&&er.lp===old.lp&&er.tp===old.tp&&er.rowEpoch===old.rowEpoch&&er.deadline===old.deadline&&!$('derivationHintFormula').textContent&&!ex.snapshot().pendingSupport,'exam preservation');
    probe.exam.push({judged,event:res.event,lp:er.lp,tp:er.tp,rowEpoch:er.rowEpoch,deadline:er.deadline,hint:$('derivationHintFormula').textContent});
   }
   return probe;
  }finally{practiceJudgment=oldJudgment;materialQuestion=oldQ;scr.dataset.mode=oldMode;materialQuestionLocked=false;}
 },
 async capProbe(){
  // Test actual production insertion guard, not actual physical key events.
  // Test-only fresh empty editor, never actual student/exam state.
  const scr=document.getElementById('practiceScreen');if(examReviewState)exitExamReview();showView('practice','practice');scr.classList.remove('review-mode');delete scr.dataset.reviewMode;
  mathInputState.activeSide='right';mathInputState.active=true;mathInputState.pendingSuperscript=false;mathInputSides.right.root=[];mathInputSides.right.path=[0];
  const cap=maxAnswerLength();for(let i=0;i<=cap;i++)insertMathCharacter('+');
  const count=countMathNodes(mathInputSides.right.root);const raw=getMaterialAnswerText();return {cap,count,raw,extraRejected:count===cap,kind:'isolated native insertMathCharacter (not full real key entry)'};
 }
});
`;
const server=http.createServer((req,res)=>{try{const u=new URL(req.url,'http://localhost');if(!u.pathname.startsWith('/test/'))return res.writeHead(404).end();const n=decodeURIComponent(u.pathname.slice(6)),f=path.resolve(root,n);if(!f.startsWith(root+path.sep)||!fs.existsSync(f)||!fs.statSync(f).isFile())return res.writeHead(404).end();const b=fs.readFileSync(f);res.setHeader('content-type',mime[path.extname(f)]||'application/octet-stream');if(n==='mathlab.html'){const t=b.toString(),mark='\n})().catch(error=>{';assert.equal(t.split(mark).length,2,'unique hook insertion');return res.end(t.replace(mark,HOOK+mark));}if(n==='mathlab_materials.js'){let t=b.toString();for(const id of ids){const re=new RegExp('("id"\\s*:\\s*"'+id+'"[^{}]*?"status"\\s*:\\s*")(open|pending)(")','g');assert.equal([...t.matchAll(re)].length,1);t=t.replace(re,'$1open$3');}return res.end(t);}return res.end(b);}catch(e){res.writeHead(500).end(String(e.stack||e));}});
const viewports={pc:{width:1280,height:800},'ipad-landscape':{width:1024,height:683},'ipad-portrait':{width:768,height:1024}};assert.ok(viewports[device]);const report={scope:'Stage13 native width measurements; actual render functions with isolated MathJax geometry, no change to production. Overflow is an observed finding, not execution failure. Inputs over current cap rendered by synthetic injection only; isolated production insertion guard probe separate.',fixtureSHA:hash(fs.readFileSync(path.resolve(arg('--fixture',path.join(__dirname,'fixtures.json'))))),productSHA:sha,engine,device,hand,measurements:[],capProbes:[],screenshots:[]};fs.mkdirSync(out,{recursive:true});
(async()=>{let browser;try{await new Promise(r=>server.listen(0,'127.0.0.1',r));const base=`http://127.0.0.1:${server.address().port}/test/`;browser=await pw[engine].launch({headless:true,...(executable?{executablePath:executable}:{}),...(engine==='chromium'?{args:['--no-sandbox','--disable-dev-shm-usage']}:{})});report.browserVersion=browser.version();for(const id of [...new Set(cases.map(x=>x.materialId))]){const c=await browser.newContext({viewport:viewports[device],hasTouch:device!=='pc'}),p=await c.newPage(),errors=[];try{p.setDefaultTimeout(30000);p.on('pageerror',e=>errors.push(String(e.stack||e)));await c.route('**/*',r=>{const u=r.request().url();if(u.startsWith(base))return r.continue();const pre='https://cdn.jsdelivr.net/npm/mathjax@3/es5/';if(u.startsWith(pre)){const f=path.resolve(mj,u.slice(pre.length).split('?')[0]);if(f.startsWith(mj+path.sep)&&fs.existsSync(f)&&fs.statSync(f).isFile())return r.fulfill({path:f,headers:{'access-control-allow-origin':'*','content-type':mime[path.extname(f)]||'application/octet-stream'}});}return r.abort();});await p.addInitScript(({hand})=>{localStorage.setItem('mathlab_number','9999');localStorage.setItem('mathlab_nickname','入力幅合成検証');localStorage.setItem('mathlab_handedness',hand);localStorage.setItem('mathlab_other_setting','INPUT_WIDTH_SYNTHETIC_SENTINEL');},{hand});await p.goto(base+'mathlab.html?material='+id,{waitUntil:'domcontentloaded'});await p.waitForFunction(id=>window.MathLabMaterial?.metadata?.materialId===id&&typeof window.__inputLimitWidthStudy?.measure==='function'&&document.querySelector('#stage')?.style.visibility==='visible',id,{timeout:30000});const before=await p.evaluate(()=>Object.fromEntries(Object.entries(localStorage).sort()));for(const x of cases.filter(x=>x.materialId===id)){let a;try{if(x.capturePractice){await p.evaluate(x=>window.__inputLimitWidthStudy.measure(x,true),x);const n=engine+'-'+device+'-'+id+'-'+x.label.replace(/[^A-Za-z0-9_-]+/g,'_')+'-practice.png',f=path.join(out,n);await p.screenshot({path:f});report.screenshots.push({name:n,sha:hash(fs.readFileSync(f))});}a=await p.evaluate(x=>window.__inputLimitWidthStudy.measure(x),x);assert.equal(a.mathjax,'3.2.2');assert.equal(a.nodeCount,x.nodeCount);assert.equal(a.cap,x.currentInputLimit);assert.ok(a.input.every(z=>z.min18.font>=17.95&&z.actual.font>=17.95));assert.ok(a.review.font>=17.95);assert.equal(a.projected.length,1);assert.ok(a.correctHidden);assert.ok(a.question&&a.notebook&&a.stepup);report.measurements.push({fixture:x,ok:true,observed:a});const w=Math.max(...a.input.map(z=>z.min18.width));console.log('MEASURE',id,x.label,x.nodeCount,'cap',a.cap,'input18',w.toFixed(3),'review',a.review.width.toFixed(3),'overflow',a.review.overflowX.toFixed(3));if(x.legacyReview||x.capturePractice||/39|35-witness|57|lcm22/.test(x.label)){const name=engine+'-'+device+'-'+id+'-'+x.label.replace(/[^A-Za-z0-9_\-]+/g,'_')+'.png',f=path.join(out,name);await p.screenshot({path:f});report.screenshots.push({name,sha:hash(fs.readFileSync(f))});}}catch(e){report.measurements.push({fixture:x,ok:false,error:String(e.stack||e),observed:a});console.error('ERROR',id,x.label,e.message);}}
 const probe=await p.evaluate(()=>window.__inputLimitWidthStudy.capProbe());report.capProbes.push({materialId:id,...probe});assert.equal(probe.extraRejected,true);if(['122102','122103','122301'].includes(id)){report.groupedSupport??=[];try{const support=await p.evaluate(id=>window.__inputLimitWidthStudy.groupedSupportProbe(id),id);report.groupedSupport.push({ok:true,...support});console.log('GROUPED SUPPORT',id,support.events.length,support.exam.length);}catch(e){report.groupedSupport.push({ok:false,id,error:String(e.stack||e)});console.error('GROUPED SUPPORT ERROR',id,e.message);}}assert.deepEqual(await p.evaluate(()=>Object.fromEntries(Object.entries(localStorage).sort())),before);assert.equal(errors.length,0,errors.join('\n'));
 }catch(e){report.measurements.push({materialId:id,ok:false,error:String(e.stack||e),pageErrors:errors});console.error('PAGE ERROR',id,e.message);}finally{await c.close();}}}catch(e){report.fatal=String(e.stack||e);console.error(report.fatal);}finally{if(browser)await browser.close();await new Promise(r=>server.close(r));report.expectedCases=cases.length;report.measurementComplete=!report.fatal&&report.measurements.length===cases.length&&report.measurements.every(x=>x.ok)&&report.capProbes.every(x=>x.extraRejected)&&report.groupedSupport?.length===3&&report.groupedSupport.every(x=>x.ok);fs.writeFileSync(path.join(out,'report.json'),JSON.stringify(report,null,2));console.log(JSON.stringify({measurementComplete:report.measurementComplete,cases:report.measurements.length,expected:cases.length,capProbes:report.capProbes.length}));if(!report.measurementComplete)process.exitCode=1;}})();
