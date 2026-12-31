#!/usr/bin/env node
'use strict';
// Independent §6.3 and §6.1 on real product HTML/Worker on localhost.
// The catalog is opened only in isolated HTTP test response, never in repo.
// Read-only hook exposes real attempt state and exact input. Storage write spy
// delegates the unchanged operation and counts exact key writes, no live data.
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),A=require('node:assert/strict'),crypto=require('node:crypto'),pw=require('playwright');
const cli=process.argv.slice(2),arg=(n,d)=>cli.includes(n)?cli[cli.indexOf(n)+1]:d,engine=arg('--browser','chromium'),out=arg('--json',null),scope=arg('--scope','all15'),only=arg('--only',null),exe=arg('--executable',undefined);
const root=path.resolve(arg('--mathlab',path.resolve(__dirname,'../mathlab'))),E=require(root+'/mathlab_engine.js');global.MathLABEngine=E;
const S=require(root+'/mathlab_storage_schema.js'),ids=['112101','112102','112103','112104','112201','112202','112203','112204','122101','122102','122103','122201','122202','122203','122301'].slice(0,scope==='published8'?8:scope==='base14'?14:15);
const adapters=Object.fromEntries(ids.map(id=>[id,require(root+'/'+id+'_mathlab.js')]));
for(const a of Object.values(adapters))if(a.metadata.questionType==='linear')A.equal(S.registerMaterial(a.metadata),true);
if(adapters['122301']?.bindSourceJudgments)A.equal(adapters['122301'].bindSourceJudgments(adapters['122301'].metadata.judgmentSourceMaterials.map(id=>adapters[id])),true);
const sha=b=>crypto.createHash('sha256').update(b).digest('hex'),report={scope:'Formal §6.3 §6.1 native UI, real material + common sources, isolated localhost synthetic records; no actual product opening or user data; 122301 first run may use labelled pre-C source, re-run on actual final C candidate',ids,engine,artifacts:{},cases:[],fatal:null};
for(const n of fs.readdirSync(root))if(/^mathlab.*\.(js|html|css)$/.test(n)||n==='index.html'||ids.includes(n.split('_')[0])&&n.endsWith('_mathlab.js'))report.artifacts[n]=sha(fs.readFileSync(path.join(root,n)));
report.artifacts.suite=sha(fs.readFileSync(__filename));
const MIME={'.html':'text/html','.js':'application/javascript','.css':'text/css','.png':'image/png','.svg':'image/svg+xml','.woff':'font/woff'},mj=path.dirname(require.resolve('mathjax/es5/tex-chtml.js'));
const catalog=(text)=>{
 for(const id of ids.filter(id=>id.startsWith('122'))){
  const pattern=new RegExp('"id": "'+id+'",\\s*"formalName": "[^"]+",\\s*"buttonName": "[^"]+",\\s*"order": [0-9]+,\\s*"status": "(pending|open)"','g');
  A.equal([...text.matchAll(pattern)].length,1,'synthetic catalog single exact ID '+id);
  const formal=adapters[id].metadata.materialName;
  text=text.replace(pattern,v=>v.replace(/"formalName": "[^"]+"/,'"formalName": '+JSON.stringify(formal)).replace(/"buttonName": "[^"]+"/,'"buttonName": '+JSON.stringify(formal)).replace('"status": "pending"','"status": "open"'));
 }
 return text;
};
const hook=`Object.defineProperty(window,'stage72ReadOnly',{value:()=>({input:getMaterialAnswerText(),rows:derivationNotebookEntries.map(x=>({tex:x.rightTex,correct:x.correct,model:x.model===true})),wrong:materialIncorrectCount,stageWrong:stageIncorrectCount,force:forceTarget,stage:currentStage,reached:reachedStage,judging:materialJudging,history:answerHistory.map(x=>({...x})),accepted:[...acceptedSteps],model:practiceJudgment?.snapshot()?.forcedModel??null,exam:examIsActive()?phaseRuntime.snapshot():null,question:materialQuestion,questionIndex:materialQuestionIndex,questionId:materialQuestionId,normalHint:normalHintState,forcedHint:forcedHintState,operationHint:operationHintState,inputRevision:examInputRevision}),writable:false,configurable:false});\n`;
report.hookSHA=sha(hook);
const server=http.createServer((req,res)=>{
 const p=new URL(req.url,'http://127.0.0.1').pathname.slice(1),n=path.resolve(root,p);
 if(!n.startsWith(root+path.sep)||!fs.existsSync(n)||!fs.statSync(n).isFile())return res.writeHead(404).end();
 res.writeHead(200,{'content-type':MIME[path.extname(n)]||'application/octet-stream','cache-control':'no-store'});
 const bytes=fs.readFileSync(n);
 if(p==='mathlab.html'){const s=bytes.toString(),marker='})().catch(error=>{';A.equal(s.split(marker).length,2,'hook marker unique');return res.end(s.replace(marker,hook+marker));}
 if(p==='mathlab_materials.js')return res.end(catalog(bytes.toString()));
 return res.end(bytes);
});
let browser,base;const rounds={};
async function generate(){for(const id of ids){const x=await E.generateRound({roundNumber:1},adapters[id]);A.equal(x.ok,true,x.code);rounds[id]=x.set}}
function record(id,clear=0,stars=clear){
 const set=rounds[id],r=S.newRecord({materialId:id}),order=set.questions.map(q=>'q'+String(q.number).padStart(3,'0')),progress=Object.fromEntries(order.slice(0,clear).map((k,i)=>[k,{isCleared:true,hasFirstAttemptMistake:i>=stars,latestClearNoMiss:i<stars}]));
 r.round.currentRound={roundNumber:1,questions:Object.fromEntries(set.questions.map((q,i)=>[order[i],q])),questionOrder:order,progress,currentQuestionIndex:0,noMissClearCount:stars,clearCount:clear-stars,generationVersion:set.generationVersion,problemSetId:set.problemSetId,seed:set.seed,plan:set.plan,...(stars===100&&clear===100?{completedAt:'2026-12-30T00:00:00Z'}:{})};
 r.practice.problems=Object.fromEntries(order.slice(0,clear).map((k,i)=>['1:'+k,{status:i<stars?'noMissClear':'clear'}]));r.practice.totalCorrect=clear;r.practice.totalIncorrect=clear-stars;
 let raw=JSON.stringify(r),check=S.inspect(raw,{materialId:id,generationVersion:set.generationVersion,problemSetId:set.problemSetId});A.equal(check.practice.writable,true,JSON.stringify(check.issues));return raw;
}
const waitState=(p,s)=>p.waitForFunction(s=>document.querySelector('#practiceScreen').dataset.examState===s,s,{timeout:20000});
const waitView=(p,s)=>p.waitForFunction(s=>document.querySelector('#stage').dataset.view===s,s,{timeout:20000});
const raw=(p,id)=>p.evaluate(id=>localStorage.getItem('mathlab_test_'+id),id);
const data=async(p,id)=>JSON.parse(await raw(p,id));
const audit=p=>p.evaluate(()=>({...window.stage72ReadOnly(),head:document.querySelector('#derivationHintHeading')?.textContent,body:document.querySelector('#derivationHintBody')?.textContent,verdict:document.querySelector('#derivationHintHeading')?.dataset.verdict,formula:document.querySelector('#derivationHintFormula')?.textContent,hasMathJax:!!document.querySelector('#derivationHintFormula mjx-container'),writes:window.stage72Writes.slice(),view:document.querySelector('#stage')?.dataset.view}));
async function tc(name,f){if(only&&!name.includes(only))return;let t=Date.now();try{const observed=await f();report.cases.push({name,pass:true,ms:Date.now()-t,observed});console.log('PASS',name)}catch(e){report.cases.push({name,pass:false,ms:Date.now()-t,error:e.stack||String(e),diagnostics:e.diagnostics,observed:e.observed});console.error('FAIL',name,e.message)}}
async function isolated(id,fn,{prefix=0,clock=false,hand='right'}={}){
 const c=await browser.newContext({viewport:{width:1024,height:768},hasTouch:true});let p;
 try{
  await c.route('**/*',rt=>{const u=rt.request().url();if(u.startsWith(base))return rt.continue();const pre='https://cdn.jsdelivr.net/npm/mathjax@3/es5/';if(u.startsWith(pre)){const f=path.resolve(mj,u.slice(pre.length).split('?')[0]);if(f.startsWith(mj+path.sep)&&fs.existsSync(f))return rt.fulfill({path:f,headers:{'access-control-allow-origin':'*','content-type':MIME[path.extname(f)]||'application/octet-stream'}})}return rt.abort()});
  p=await c.newPage();p.setDefaultTimeout(16000);const errors=[];p.on('pageerror',e=>errors.push(e.stack||String(e)));
  await p.addInitScript(({id,stored,clock,hand})=>{
   if(!sessionStorage.getItem('stage72-init')){
    localStorage.setItem('mathlab_number','9999');localStorage.setItem('mathlab_nickname','stage72 isolated');localStorage.setItem('mathlab_handedness',hand);
    localStorage.setItem('mathlab_test_'+id,stored);localStorage.setItem('mathlab_test_'+(id==='112204'?'112203':'112204'),'OTHER_SENTINEL');localStorage.setItem('mathlab_other_setting','SETTING_SENTINEL');sessionStorage.setItem('stage72-init','1');
   }
   window.stage72Writes=[];const real=Storage.prototype.setItem;Storage.prototype.setItem=function(k,v){const ret=real.call(this,k,v);if(this===localStorage)stage72Writes.push({key:String(k),size:String(v).length});return ret;};
   if(clock){const now=performance.now.bind(performance);window.stage72Offset=0;Object.defineProperty(performance,'now',{configurable:true,value:()=>now()+stage72Offset});}
  },{id,stored:record(id,prefix),clock,hand});
  await p.goto(base+'/mathlab.html?material='+id,{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>typeof window.stage72ReadOnly==='function'&&document.querySelector('#stage')?.style.visibility==='visible',null,{timeout:20000});
  A.equal(await p.evaluate(()=>MathLabMaterial.metadata.materialId),id);
  const ans=await fn(p);A.equal(errors.length,0,errors.join('\n'));
  A.equal(await p.evaluate(k=>localStorage.getItem('mathlab_test_'+k),id==='112204'?'112203':'112204'),'OTHER_SENTINEL');A.equal(await p.evaluate(()=>localStorage.getItem('mathlab_other_setting')),'SETTING_SENTINEL');
  return ans;
 }catch(e){try{e.diagnostics=await audit(p)}catch{}throw e}finally{await c.close()}
}
async function practice(p,n=1){await p.locator('[data-menu="問題演習"]').click();await waitView(p,'selection');A.ok(await p.locator('#selectionGrid button').nth(n-1).isEnabled());await p.locator('#selectionGrid button').nth(n-1).click();await waitView(p,'practice');await p.waitForFunction(()=>window.MathJax?.version==='3.2.2'&&document.querySelector('#practiceScreen .question-formula mjx-container'));await idle(p);}
async function enterExam(p,phase='early'){await p.locator('[data-menu="検定に挑戦"]').click();await p.locator('#examTeacherPhaseDialog [data-exam-phase="'+phase+'"]').click();await waitState(p,'entry');if(await p.locator('#examPhaseNoticeDialog').count()){const b=p.locator('#examPhaseNoticeOK');if(await b.isVisible())await b.click()}await p.locator('#judgeDerivationButton').click();await waitState(p,'active');await idle(p);}
async function put(p,s){await p.locator('#answerEditor').focus();for(let i=0;i<75&&await p.evaluate(()=>window.stage72ReadOnly().input);i++)await p.keyboard.press('Backspace');for(const k of s)await p.keyboard.press(k);A.equal(await p.evaluate(()=>window.stage72ReadOnly().input),String(s),'actual parser text input');}
const hit=async(p,method='enter')=>{if(method==='enter')await p.keyboard.press('Enter');else await p.locator('#judgeDerivationButton').click();};
async function idle(p){await p.waitForFunction(()=>!window.stage72ReadOnly().judging);await p.waitForTimeout(85);await p.waitForFunction(()=>!window.stage72ReadOnly().judging);}
function statePart(x){return Object.fromEntries(['input','rows','wrong','stageWrong','force','stage','reached','history','accepted','model','head','body','verdict','normalHint','forcedHint','operationHint','inputRevision'].map(k=>[k,x[k]]))}
function examPart(e){return Object.fromEntries(['lp','tp','index','rowEpoch','rowDeadline','deadline','incorrectCount','rowTimeoutCount','questions'].map(x=>[x,e[x]]))}
function noMathHint(x){A.equal(x.force,null);A.equal(x.model,null);A.equal(x.formula,'');A.equal(x.hasMathJax,false);A.ok(!x.rows.some(y=>y.model));A.ok(!x.normalHint&&!x.forcedHint,'exam educational hint state');A.ok(!/符号|絶対値|同類項|約分|通分|逆数|分母|分子|模範|途中式を使って考えよう|小さい数|括弧|分配|わろう|かけよう/.test(x.body+' '+x.head),'exam prohibited mathematical hint');}
function sameRows(s,n){A.equal(s.rows.length,n);A.ok(s.rows.every(x=>!x.correct&&!x.model));}
async function repeatSequence(p,id,mode){
 const seq=['999','999','998','998','999','999'],expected=[1,1,2,2,3,3],states=[];
 const baseline=await data(p,id);if(mode==='exam')noMathHint(await audit(p));
 for(let i=0;i<seq.length;i++){
  if(i===0||seq[i]!==seq[i-1])await put(p,seq[i]);
  const before=await audit(p),recordBefore=await raw(p,id),dupe=i>0&&seq[i]===seq[i-1];await hit(p,i%2===0?'enter':'button');
  if(!dupe){await p.waitForFunction(n=>window.stage72ReadOnly().wrong===n,expected[i]);}
  await idle(p);const after=await audit(p);
  A.equal(after.wrong,expected[i]);A.equal(after.history.filter(x=>x.result==='incorrect').length,expected[i]);A.equal(after.input,seq[i]);
  sameRows(after,i<2?1:2);
  if(dupe){A.deepEqual(statePart(after),statePart(before));A.deepEqual(after.writes,before.writes,'duplicate must not write localStorage');A.equal(await raw(p,id),recordBefore);}
  if(mode==='exam'){
   noMathHint(after);A.equal(after.exam.lp,5-expected[i]);A.equal(after.exam.tp,3);A.equal(after.exam.incorrectCount,expected[i]);
   A.equal(after.exam.rowDeadline,before.exam.rowDeadline);A.equal(after.exam.deadline,before.exam.deadline);
   if(dupe)A.deepEqual(examPart(after.exam),examPart(before.exam));
   A.equal(await raw(p,id),recordBefore);A.deepEqual(after.writes,before.writes);
  }else A.equal((await data(p,id)).practice.totalIncorrect,baseline.practice.totalIncorrect+expected[i]);
  states.push({input:after.input,wrong:after.wrong,stageWrong:after.stageWrong,history:after.history,model:after.model,force:after.force,rows:after.rows,lp:after.exam?.lp,tp:after.exam?.tp,writes:after.writes.length});
 }
 A.deepEqual(states.at(-1).history.map(x=>x.input),['999','998','999']);
 if(mode==='exam'){
  for(const wrong of ['997','996']){await put(p,wrong);await hit(p,'button');if(wrong==='997')await p.waitForFunction(()=>window.stage72ReadOnly().wrong===4);}
  await p.locator('#examResultDialog').waitFor({state:'visible'});let saved=await raw(p,id),h=JSON.parse(saved).exam.history;
  A.equal(h.result,'mistakeLimit');A.equal(h.incorrectCount,5);A.deepEqual(h.questions[0].answers.filter(x=>x.result==='incorrect').map(x=>x.value),['999','998','999','997','996']);
  await p.locator('#examResultDialog').getByRole('button',{name:'結果を見る'}).click();await p.waitForFunction(()=>document.querySelector('#practiceScreen').dataset.reviewMode==='true');
  A.equal(await p.locator('#derivationNotebook .review-answer-item').count(),4,'four distinct expressions in review; five real wrong submissions in history');const errorRows=p.locator('#derivationNotebook .review-error-row');A.equal(await errorRows.count(),4);A.equal(await p.locator('#derivationNotebook .review-answer-item.is-correct').count(),0);A.equal(await p.locator('#derivationNotebook .review-answer-number').count(),0);A.equal(await p.locator('#answerInput').getAttribute('aria-hidden'),'true');A.equal(await p.locator('#answerEditor').textContent(),'');A.equal(await errorRows.first().getAttribute('aria-pressed'),'true');await errorRows.nth(1).click();A.equal(await errorRows.nth(1).getAttribute('aria-pressed'),'true');A.equal(await errorRows.first().getAttribute('aria-pressed'),'false');A.equal(await raw(p,id),saved);
  return {states,terminal:h.result,attempts:5,reviewRows:4};
 }
 return {states};
}
async function deadlineClick(p,which){
 // Same JS task moves the controlled monotonic clock and dispatches the real
 // judgment button. No artificial call into private exam tick or judge:
 // timer callback cannot interleave before click dispatch.
 await p.evaluate(which=>{const e=window.stage72ReadOnly().exam,target=which==='row'?e.rowDeadline:e.deadline;stage72Offset+=target-performance.now()+1;document.getElementById('judgeDerivationButton').click()},which);
}
async function expectExpiry(p,id,type){
 await enterExam(p);await put(p,'999');await hit(p);await p.waitForFunction(()=>window.stage72ReadOnly().wrong===1);await idle(p);const before=await audit(p),rawBefore=await raw(p,id);A.equal(before.exam.lp,4);
 await deadlineClick(p,type);
 if(type==='row'){
  await p.waitForFunction(()=>window.stage72ReadOnly().exam?.rowTimeoutCount===1);await idle(p);let after=await audit(p);
  A.equal(after.exam.tp,2);A.equal(after.exam.lp,4);A.equal(after.exam.incorrectCount,1);A.equal(after.exam.rowEpoch,before.exam.rowEpoch+1);A.equal(after.exam.deadline,before.exam.deadline);A.equal(after.input,'999');A.deepEqual(after.accepted,before.accepted);A.deepEqual(after.history,before.history);A.equal(await raw(p,id),rawBefore);noMathHint(after);
  // Timeout preserves in-progress input and stages; after row reset the same
  // previously judged wrong string is still suppressed until actual new input.
  await hit(p,'button');await idle(p);const repeat=await audit(p);A.equal(repeat.exam.lp,4);A.equal(repeat.exam.tp,2);A.equal(repeat.exam.incorrectCount,1);A.deepEqual(repeat.history,before.history);A.equal(repeat.exam.rowDeadline,after.exam.rowDeadline);
  return {before:examPart(before.exam),after:examPart(after.exam),repeat:examPart(repeat.exam)};
 }
 await p.locator('#examResultDialog').waitFor({state:'visible'});const h=(await data(p,id)).exam.history;A.equal(h.result,'timeUp');A.equal(h.incorrectCount,1);A.equal(h.rowTimeoutCount,0);A.equal(h.elapsedMs,300000);A.equal(h.questions[0].answers.filter(x=>x.result==='incorrect').length,1);return {terminal:h.result,wrong:h.incorrectCount,timeout:h.rowTimeoutCount,answers:h.questions[0].answers};
}
(async()=>{try{
 await generate();await new Promise((r,j)=>server.listen(0,'127.0.0.1',r).once('error',j));base='http://127.0.0.1:'+server.address().port;
 browser=await pw[engine].launch({headless:true,...(engine==='chromium'?{args:['--no-sandbox']}:{}),...(exe?{executablePath:exe}:{})});report.browserVersion=browser.version();
 for(const id of ids){
  await tc(id+' real practice §6.3 repeat & new distinct/old nonconsecutive, alternating Enter/button and record writes',()=>isolated(id,async p=>{await practice(p);return repeatSequence(p,id,'practice')}));
  await tc(id+' real exam §6.3 repeat+LP/TP/timers/no hints & historical review',()=>isolated(id,async p=>{await enterExam(p);return repeatSequence(p,id,'exam')},{prefix:100}));
 }
 await tc('112101 q008 true same-value different syntax, ★/☆ and retry reset',()=>isolated('112101',async p=>{
  await practice(p,8);let b=await audit(p),states=[];const seq=['4','4','+4','(4)','2+2','2+2','4'],counts=[1,1,2,3,4,4,5];
  for(let i=0;i<seq.length;i++){
   if(i===0||seq[i]!==seq[i-1])await put(p,seq[i]);const before=await audit(p);await hit(p,i%2?'button':'enter');await p.waitForFunction(n=>window.stage72ReadOnly().wrong===n,counts[i]);await idle(p);const after=await audit(p);
   if(i>0&&seq[i]===seq[i-1]){A.deepEqual(statePart(after),statePart(before));A.deepEqual(after.writes,before.writes);}
   states.push({input:after.input,history:after.history,wrong:after.wrong,rows:after.rows,model:after.model});
  }
  A.equal(states.at(-1).rows.length,4);A.deepEqual(states.at(-1).history.map(x=>x.input),['4','+4','(4)','2+2','4']);
  await p.waitForFunction(()=>document.querySelector('#derivationHintFormula mjx-container'));await put(p,'-(5+7)');await hit(p,'button');await p.waitForFunction(()=>document.querySelector('#derivationHintHeading').dataset.verdict==='intermediate');await idle(p);A.equal((await audit(p)).model,null);
  await put(p,'-12');await hit(p,'button');await p.waitForFunction(()=>JSON.parse(localStorage.getItem('mathlab_test_112101')).practice.totalCorrect===8);await idle(p);A.equal((await data(p,'112101')).practice.totalIncorrect,5);
  await p.locator('#backControlButton').click();await waitView(p,'selection');await p.locator('#selectionGrid button').nth(7).click();await waitView(p,'practice');await p.locator('#judgeDerivationButton').filter({hasText:'再挑戦'}).click();await p.waitForFunction(()=>document.querySelector('#judgeDerivationButton').textContent==='判定');await idle(p);
  let reset=await audit(p);A.equal(reset.wrong,0);A.equal(reset.history.length,0);A.equal(reset.model,null);await put(p,'4');await hit(p);await p.waitForFunction(()=>window.stage72ReadOnly().wrong===1);return {states,reset:{wrong:reset.wrong,history:reset.history},retryWrong:(await audit(p)).wrong};
 },{prefix:7,hand:'left'}));
 for(const which of ['row','whole'])await tc('112101 expiry '+which+' before suppression on unchanged input',()=>isolated('112101',p=>expectExpiry(p,'112101',which),{prefix:100,clock:true}));
 await tc('112101 real exam next-question reset accepts same prior wrong text',()=>isolated('112101',async p=>{
  await enterExam(p,'late');await put(p,'999');await hit(p);await p.waitForFunction(()=>window.stage72ReadOnly().wrong===1);const st=await audit(p),terms=st.question.terms;A.ok(terms.every(x=>x[1]===1));const answer=terms.reduce((n,x)=>n+x[0],0);
  await put(p,String(answer));await hit(p,'button');await p.waitForFunction(()=>window.stage72ReadOnly().questionIndex===1);const reset=await audit(p);A.equal(reset.wrong,0);A.equal(reset.history.length,0);A.equal(reset.exam.lp,4);await put(p,'999');await hit(p);await p.waitForFunction(()=>window.stage72ReadOnly().wrong===1);const after=await audit(p);A.equal(after.exam.lp,3);A.equal(after.history.length,1);return {answer,resetIndex:reset.questionIndex,lp:after.exam.lp};
 },{prefix:100}));
 await tc('112101 real exam actual ignored invocation breaks previous wrong run',()=>isolated('112101',async p=>{
  await enterExam(p);await put(p,'999');await hit(p);await p.waitForFunction(()=>window.stage72ReadOnly().wrong===1);await put(p,'');await hit(p,'button');await p.waitForFunction(()=>window.stage72ReadOnly().history.at(-1)?.result==='ignored');const a=await audit(p);A.equal(a.exam.lp,4);await put(p,'999');await hit(p);await p.waitForFunction(()=>window.stage72ReadOnly().wrong===2);const b=await audit(p);A.equal(b.exam.lp,3);A.deepEqual(b.history.map(x=>x.result),['incorrect','ignored','incorrect']);return {history:b.history,lp:b.exam.lp};
 },{prefix:100}));
 }catch(e){report.fatal=e.stack||String(e);console.error(report.fatal)}
 finally{if(browser)await browser.close();if(server.listening)await new Promise(r=>server.close(r));report.total=report.cases.length;report.passed=report.cases.filter(x=>x.pass).length;if(out){fs.mkdirSync(path.dirname(path.resolve(out)),{recursive:true});fs.writeFileSync(out,JSON.stringify(report,null,2)+'\n')}console.log(JSON.stringify({engine,total:report.total,passed:report.passed,fatal:report.fatal}));if(report.fatal||!report.total||report.passed!==report.total||(!only&&report.total!==ids.length*2+5))process.exitCode=1}
})();
