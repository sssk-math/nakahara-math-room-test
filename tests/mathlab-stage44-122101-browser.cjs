#!/usr/bin/env node
'use strict';
/* Browser integration with actual common HTML, storage, judgment, Worker, and
 * synthetic 122101 route only; no new production material file or registration. */
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict'),crypto=require('node:crypto'),pw=require('playwright');
const root=path.resolve(__dirname,'../mathlab'),E=require(root+'/mathlab_engine.js');global.MathLABEngine=E;const M=require(root+'/122101_mathlab.js'),N=require(root+'/112103_mathlab.js'),S=require(root+'/mathlab_storage_schema.js');assert.equal(S.registerMaterial(M.metadata),true);
const cli=process.argv.slice(2),arg=(n,d)=>cli.includes(n)?cli[cli.indexOf(n)+1]:d,engine=arg('--browser','chromium'),output=arg('--json',null),exe=arg('--executable',undefined);
const report={scope:'Actual formal 122101 adapter/Common HTML/MathJax/Worker/Storage on localhost. Only synthetic test-catalog HTTP response opens 122101; no product registration or real learner data. Physical PC/iPad not tested.',cases:[],engine,artifacts:{},fatal:null};
for(const n of fs.readdirSync(root))if(/^mathlab.*\.(js|html|css)$/.test(n)||n==='index.html')report.artifacts[n]=crypto.createHash('sha256').update(fs.readFileSync(path.join(root,n))).digest('hex');
report.artifacts['122101_mathlab.js']=crypto.createHash('sha256').update(fs.readFileSync(path.join(root,'122101_mathlab.js'))).digest('hex');report.artifacts.suite=crypto.createHash('sha256').update(fs.readFileSync(__filename)).digest('hex');
let mathJaxDir;try{mathJaxDir=path.dirname(require.resolve('mathjax/es5/tex-chtml.js'))}catch{}
const MIMES={'.html':'text/html','.js':'application/javascript','.css':'text/css','.png':'image/png','.svg':'image/svg+xml','.woff':'font/woff'};
const server=http.createServer((req,res)=>{
 const url=new URL(req.url,'http://localhost'),m=url.pathname.match(/^\/fx\/([^/]+)\/(.+)$/);if(!m)return res.writeHead(404).end();
 const [,scene,name]=m;
 if(name==='blank.html'){res.setHeader('content-type','text/html');return res.end('<!doctype html><title>isolated peer</title>')}

 const file=path.resolve(root,name);if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile())return res.writeHead(404).end();
 res.setHeader('content-type',MIMES[path.extname(file)]||'application/octet-stream');
 const raw=fs.readFileSync(file);
 if(name==='mathlab_materials.js'&&scene!=='closed'){
  const s=raw.toString(),needle=/"id": "122101",\s*"formalName": "加法・減法",\s*"buttonName": "加法・減法",\s*"order": 3,\s*"status": "pending"/;
  if(!needle.test(s))return res.writeHead(500).end('synthetic catalog fixture expected old pending entry');
  return res.end(s.replace(needle,x=>x.replace('"pending"','"open"')));
 }
 return res.end(raw);
});
let browser,base;
async function tc(name,fn){let start=Date.now();try{const observed=await fn();report.cases.push({name,pass:true,ms:Date.now()-start,observed});console.log('PASS',name)}catch(e){report.cases.push({name,pass:false,ms:Date.now()-start,error:e.stack||String(e),diagnostics:e.diagnostics});console.error('FAIL',name,e.message)}}
const read=p=>p.evaluate(()=>localStorage.getItem('mathlab_test_122101'));
const waitState=(p,s)=>p.waitForFunction(s=>document.querySelector('#practiceScreen').dataset.examState===s,s,{timeout:15000});
const waitView=(p,s)=>p.waitForFunction(s=>document.querySelector('#stage').dataset.view===s,s,{timeout:15000});
async function isolated(scene,fn,{member='9999',record=null,prereq=null,allowed=true,withClock=false}={}){
 const c=await browser.newContext({viewport:{width:1024,height:768},hasTouch:true});let p;
 try{
 await c.route('**/*',r=>{const u=r.request().url();if(u.startsWith(base))return r.continue();let prefix='https://cdn.jsdelivr.net/npm/mathjax@3/es5/';if(mathJaxDir&&u.startsWith(prefix)){const local=path.resolve(mathJaxDir,u.slice(prefix.length).split('?')[0]);if(local.startsWith(mathJaxDir+path.sep)&&fs.existsSync(local))return r.fulfill({path:local,headers:{'access-control-allow-origin':'*','content-type':MIMES[path.extname(local)]||'application/octet-stream'}})}return r.abort()});
 p=await c.newPage();p.setDefaultTimeout(15000);const diagnostics=[];p.on('pageerror',e=>diagnostics.push(e.stack||String(e)));p.on('console',m=>{if(m.type()==='error')console.error('BROWSER',m.text())});
 await p.addInitScript(({member,record,prereq,withClock})=>{
 if(!sessionStorage.getItem('stage44-fixture-init')){
 localStorage.setItem('mathlab_number',member);localStorage.setItem('mathlab_nickname','stage44 synthetic participant');localStorage.setItem('mathlab_handedness','right');
 localStorage.setItem('mathlab_test_112101','SYNTHETIC_SENTINEL_DO_NOT_CHANGE');localStorage.setItem('mathlab_other_setting','SYNTHETIC_SETTING');
 if(record!==null)localStorage.setItem('mathlab_test_122101',record);if(prereq!==null)localStorage.setItem('mathlab_test_112103',prereq);sessionStorage.setItem('stage44-fixture-init','1');
 }
 if(withClock){const now=performance.now.bind(performance);window.clockOffset=0;Object.defineProperty(performance,'now',{configurable:true,value:()=>now()+window.clockOffset});}
 const Native=Worker;window.requests=[];window.responses=[];window.nativeErrors=[];window.Worker=class extends Native{postMessage(m,...a){requests.push(structuredClone(m));return super.postMessage(m,...a)}constructor(...a){super(...a);this.addEventListener('message',e=>responses.push(e.data));this.addEventListener('error',e=>nativeErrors.push(String(e.message)))}};
 },{member,record,prereq,withClock});
  await p.goto(base+'/fx/'+scene+'/mathlab.html?material=122101',{waitUntil:'domcontentloaded'});
 if(scene!=='closed'&&allowed){await p.waitForFunction(()=>document.querySelector('#stage')?.style.visibility==='visible',null,{timeout:20000});assert.equal(await p.evaluate(()=>MathLabMaterial.metadata.questionType),'linear')}
 return await fn(p,c,diagnostics);
 }catch(e){try{e.diagnostics=await p.evaluate(()=>({url:location.href,view:document.querySelector('#stage')?.dataset.view,exam:document.querySelector('#practiceScreen')?.dataset.examState,body:document.querySelector('#derivationHintBody')?.innerText,heading:document.querySelector('#derivationHintHeading')?.innerText,dialogs:[...document.querySelectorAll('dialog[open]')].map(d=>({id:d.id,text:d.innerText})),requests:window.requests,responses:window.responses?.map(r=>({token:r.token,ok:r.result?.ok,code:r.result?.code})),errors:window.nativeErrors}))}catch{}throw e}
 finally{await c.close()}
}
async function enter(p,phase){await p.locator('[data-menu="検定に挑戦"]').click();await p.locator('#examTeacherPhaseDialog [data-exam-phase='+JSON.stringify(phase)+']').click();await waitState(p,'entry');if(phase!=='early'){await p.locator('#examPhaseNoticeOK').waitFor({state:'visible'});await p.locator('#examPhaseNoticeOK').click();await p.locator('#examPhaseNoticeDialog').waitFor({state:'hidden'})}await p.locator('#judgeDerivationButton').click();await waitState(p,'active')}
const judge=p=>p.locator('#judgeDerivationButton').click();
async function type(p,s){for(const k of s)await p.keyboard.press(k);}
async function touchType(p,s){for(const k of s)await p.locator('[data-math-key='+JSON.stringify(k)+']').first().tap()}
async function clearInput(p){await p.locator('#backControlButton').click()}
const waitVerdict=(p,v)=>p.waitForFunction(v=>document.querySelector('#derivationHintHeading').dataset.verdict===v,v,{timeout:15000});
const noteRows=p=>p.locator('#derivationNotebook .note-row');
function integerCoefficients(expr,v){
 // Independent exact signed arithmetic. BigInt has one zero, so conversion
 // at the final boundary is canonical +0 rather than JS negative zero.
 function exact(e){
  if(e.kind==='integer')return [0n,BigInt(e.digits)];
  if(e.kind==='variable'){assert.equal(e.name,v);return [1n,0n]}
  if(e.kind==='group')return exact(e.child);
  if(e.kind==='unary'){const t=exact(e.child);return e.op==='-'?[-t[0],-t[1]]:t;}
  assert.equal(e.kind,'binary');const l=exact(e.left),r=exact(e.right);
  if(e.op==='+')return [l[0]+r[0],l[1]+r[1]];
  if(e.op==='-')return [l[0]-r[0],l[1]-r[1]];
  assert.equal(e.op,'*');assert.ok(!l[0]||!r[0]);return [l[0]*r[1]+l[1]*r[0],l[1]*r[1]];
 }
 return exact(expr).map(n=>{const a=Number(n);assert.ok(Number.isSafeInteger(a)&&BigInt(a)===n);return a});
}
function final(q){let [m,n]=integerCoefficients(q.expression,q.variable);assert.deepEqual(q.answer,{variable:q.variable,coefficient:[m,1],constant:[n,1]});let s=m?(m===1?q.variable:m===-1?'-'+q.variable:String(m)+q.variable):'';if(n)s+=(n>0&&s?'+':'')+String(n);return s||'0'}
function nextForm(q){
 const ts=[];function walk(e,sign=1){if(e.kind==='binary'&&['+','-'].includes(e.op)){walk(e.left,sign);walk(e.right,e.op==='-'?-sign:sign)}else {const t=integerCoefficients(e,q.variable);ts.push(t.map(n=>n*sign))}}walk(q.expression);
 const m=ts.filter(x=>x[0]).map(x=>x[0]),n=ts.filter(x=>x[1]).map(x=>x[1]);
 const join=ns=>ns.map((x,i)=>(i&&x>0?'+':'')+String(x)).join('');
 let a=m.length>1?'('+join(m)+')'+q.variable:m[0]===1?q.variable:m[0]===-1?'-'+q.variable:m.length?String(m[0])+q.variable:'';
 const b=n.length>1?'('+join(n)+')':n.length?String(n[0]):'';if(b)a+=(a&&b[0]!=='-'?'+':'')+b;return a;
}
const oldGood=()=>prerequisite(100,80);
const allRounds={};let prereqRound;
async function prepareRounds(){
 for(let stage=1;stage<=5;stage++){const r=await E.generateRound({roundNumber:stage},M);assert.ok(r.ok,JSON.stringify(r));allRounds[stage]=r.set;}
 const n=await E.generateRound({roundNumber:1},N);assert.ok(n.ok,JSON.stringify(n));prereqRound=n.set;
}
function makeRecord(id,set,{clear=0,stars=0,formal=stars===100&&clear===100,notice={}}={}){
 const r=S.newRecord({materialId:id}),stage=set.phase,order=set.questions.map(q=>'q'+String(q.number).padStart(3,'0')),progress=Object.fromEntries(order.slice(0,clear).map((k,i)=>[k,{isCleared:true,hasFirstAttemptMistake:i>=stars,latestClearNoMiss:i<stars}]));
 const time='2026-12-30T00:00:00Z';
 r.round.currentRound={roundNumber:stage,questions:Object.fromEntries(set.questions.map((q,i)=>[order[i],q])),questionOrder:order,progress,currentQuestionIndex:0,noMissClearCount:stars,clearCount:clear-stars,generationVersion:set.generationVersion,problemSetId:set.problemSetId,seed:set.seed,plan:set.plan,...(formal?{completedAt:time}:{})};
 for(let s=1;s<stage;s++)r.round.roundRecords.push({roundNumber:s,noMissClearCount:100,clearCount:0,completedAt:time});
 r.practice.problems=Object.fromEntries(order.slice(0,clear).map((k,i)=>[stage+':'+k,{status:i<stars?'noMissClear':'clear'}]));r.practice.totalCorrect=(stage-1)*100+clear;r.practice.totalIncorrect=clear-stars;Object.assign(r.examPhaseNotice,notice);
 const raw=JSON.stringify(r),checked=S.inspect(raw,{materialId:id,generationVersion:set.generationVersion,problemSetId:set.problemSetId});assert.equal(checked.practice.writable,true,JSON.stringify(checked.issues));assert.equal(checked.exam.writable,true,JSON.stringify(checked.issues));return raw
}
const prerequisite=(clear,stars)=>makeRecord('112103',prereqRound,{clear,stars});
const own=(stage,clear,stars)=>makeRecord('122101',allRounds[stage],{clear,stars});
async function practice(p,n=1){await p.locator('[data-menu="問題演習"]').click();await waitView(p,'selection');await p.locator('#selectionGrid button').nth(n-1).click();await waitView(p,'practice')}
async function checkSentinels(p){assert.equal(await p.evaluate(()=>localStorage.getItem('mathlab_test_112101')),'SYNTHETIC_SENTINEL_DO_NOT_CHANGE');assert.equal(await p.evaluate(()=>localStorage.getItem('mathlab_other_setting')),'SYNTHETIC_SETTING')}
async function noHint(p){
 const out=await p.evaluate(()=>({body:document.querySelector('#derivationHintBody').textContent,formula:document.querySelector('#derivationHintFormula').textContent,heading:document.querySelector('#derivationHintHeading').textContent,verdict:document.querySelector('#derivationHintHeading').dataset.verdict}));
 assert.ok(['途中式または答えを入力しよう。','もう一度入力して判定しよう。','次の途中式または答えを入力しよう。','あと1回のミスで検定終了だよ。',''].includes(out.body),JSON.stringify(out));
 assert.equal(out.formula,'');assert.ok(!/係数|同類項|符号|まとめ|模範|計算方法/.test(out.body+out.heading));return out;
}
(async()=>{
try{
 await prepareRounds();
 await new Promise((r,j)=>server.listen(0,'127.0.0.1',r).once('error',j));base='http://127.0.0.1:'+server.address().port;
 browser=await pw[engine].launch({headless:true,...(engine==='chromium'?{args:['--no-sandbox']}:{}),...(exe?{executablePath:exe}:{})});report.browserVersion=browser.version();
 await tc('product unchanged catalog: teacher pending direct access refused',()=>isolated('closed',async p=>{await p.locator('#directAccess').waitFor({state:'visible'});assert.equal(await read(p),null);assert.equal(await p.evaluate(()=>window.MathLabMaterial===undefined),true);return 'pending rejected'}));
 for(const [clear,stars,allowed] of [[99,80,false],[100,79,false],[100,80,true]])await tc('prerequisite 112103 S1 '+clear+'/'+stars,()=>isolated('open',async p=>{
  if(allowed)assert.equal(await p.locator('#startMaterialNumber').innerText(),'122101');else await p.locator('#directAccess').waitFor({state:'visible'});
  const r=JSON.parse(await p.evaluate(()=>localStorage.getItem('mathlab_test_112103')));assert.equal(r.round.currentRound.noMissClearCount,stars);assert.equal(r.round.currentRound.clearCount,clear-stars);
  return {clear,stars,allowed};
 },{member:'1111',prereq:prerequisite(clear,stars),allowed}));
 for(const member of ['6113','1013','0201'])await tc('special ID '+member+' remains student; missing prerequisite denied',()=>isolated('open',async p=>{await p.locator('#directAccess').waitFor({state:'visible'});assert.equal(await read(p),null);return member},{member,allowed:false}));
 for(const [stage,clear,stars,phase] of [[1,99,80,null],[1,100,79,null],[1,100,80,'early'],[1,100,100,'middle'],[2,100,99,'middle'],[2,100,100,'late']])await tc('student own S'+stage+' '+clear+'/'+stars+' => '+String(phase),()=>isolated('open',async p=>{
  await p.locator('[data-menu="検定に挑戦"]').click();if(!phase){await p.locator('#examEligibilityDialog').waitFor({state:'visible'});return 'locked'}
  await waitState(p,'entry');assert.equal(await p.locator('#examTeacherPhaseDialog').count(),0);
  if(phase!=='early'){await p.locator('#examPhaseNoticeOK').waitFor({state:'visible'});await p.locator('#examPhaseNoticeOK').click();await p.locator('#examPhaseNoticeDialog').waitFor({state:'hidden'})}
  await p.locator('#judgeDerivationButton').click();await waitState(p,'active');assert.equal(await p.evaluate(()=>requests.at(-1).request.phase),phase);return phase
 },{member:'1111',prereq:oldGood(),record:own(stage,clear,stars)}));
 for(let stage=1;stage<=5;stage++)await tc('formal S'+stage+' full 100 list, actual answer and record',()=>isolated('open',async p=>{
  await p.locator('[data-menu="問題演習"]').click();await waitView(p,'selection');assert.equal(await p.locator('#selectionGrid button').count(),100);
  const current=JSON.parse(await read(p)).round.currentRound;assert.deepEqual(current.questionOrder.map(k=>current.questions[k]),allRounds[stage].questions);
  await p.locator('#selectionGrid button').first().click();await waitView(p,'practice');await p.waitForFunction(()=>window.MathJax?.version==='3.2.2'&&document.querySelector('#practiceScreen .question-formula mjx-container'));
  const solution=final(allRounds[stage].questions[0]);await type(p,solution);const before=JSON.parse(await read(p)).practice.totalCorrect;assert.equal(before,(stage-1)*100);await judge(p);
  await p.waitForFunction(n=>JSON.parse(localStorage.getItem('mathlab_test_122101')).practice.totalCorrect===n,before+1);
  const after=JSON.parse(await read(p));assert.equal(after.round.currentRound.progress[after.round.currentRound.questionOrder[0]].latestClearNoMiss,true);
  await checkSentinels(p);return {stage,questions:100,solution};
 },{record:stage===1?null:own(stage,0,0)}));
 await tc('formal S2 200th star grants learning badge, durable S3 generation',()=>isolated('open',async p=>{
  await practice(p,100);await type(p,final(allRounds[2].questions[99]));await judge(p);await p.locator('#badgeAwardDialog').waitFor({state:'visible'});
  let r=JSON.parse(await read(p));assert.equal(r.badges.learning.starCount,200);assert.ok(r.round.currentRound.completedAt);assert.equal(await p.locator('#badgeAwardDialog').getAttribute('data-combined-stage'),'2');await p.locator('#badgeAwardNextStage').click();await p.waitForFunction(()=>JSON.parse(localStorage.getItem('mathlab_test_122101')).round.currentRound.roundNumber===3);
  r=JSON.parse(await read(p));assert.deepEqual(r.round.currentRound.questionOrder.map(k=>r.round.currentRound.questions[k]),allRounds[3].questions);await checkSentinels(p);return {learning:r.badges.learning.starCount,stage:3};
 },{record:own(2,99,99)}));
 await tc('noncompatible persisted data protected, no implicit initialization',()=>isolated('open',async p=>{
  const raw=await read(p);assert.equal(raw,'{"schemaVersion":999,"sentinel":"old unknown data"}');await checkSentinels(p);await p.reload();await p.waitForFunction(()=>document.querySelector('#stage')?.style.visibility==='visible');assert.equal(await read(p),raw);return 'unknown schema preserved';
 },{record:'{"schemaVersion":999,"sentinel":"old unknown data"}'}));
 await tc('practice forced required stage, pending final, forced two misses model once, accepted intermediate and final',()=>isolated('open',async p=>{
  await practice(p);const q=allRounds[1].questions[0],solution=final(q),mid=nextForm(q);assert.notEqual(mid,solution);
  await touchType(p,'999');await judge(p);await waitVerdict(p,'incorrect');
  const hint=await p.locator('#derivationHintBody').innerText();assert.ok(hint.length>0);
const duplicateBefore=await read(p);await judge(p);assert.equal(await read(p),duplicateBefore);await clearInput(p);await type(p,'998');await judge(p);await waitVerdict(p,'incorrect');
  await p.locator('#derivationHintFormula mjx-container').waitFor({state:'visible'});const displayed=await p.locator('#derivationHintFormula').innerText();assert.ok(displayed.length>0);assert.equal(await p.locator('#derivationNotebook .note-row.is-correct').count(),0);
  await clearInput(p);await type(p,solution);await judge(p);await waitVerdict(p,'pending');
  await clearInput(p);await type(p,'999');await judge(p);await waitVerdict(p,'incorrect');const repeatedBefore=await read(p);await judge(p);assert.equal(await read(p),repeatedBefore);
  await p.locator('#derivationHintFormula mjx-container').waitFor({state:'visible'});assert.equal(await p.locator('#derivationHintFormula').innerText(),displayed);assert.equal(await p.locator('#derivationNotebook .note-row.is-correct').count(),0);
  await clearInput(p);await type(p,mid);await judge(p);await waitVerdict(p,'intermediate');await type(p,solution);await judge(p);await waitVerdict(p,'correct');
  const r=JSON.parse(await read(p));assert.equal(r.practice.totalCorrect,1);assert.equal(r.round.currentRound.progress[r.round.currentRound.questionOrder[0]].latestClearNoMiss,false);await checkSentinels(p);return {solution,mid,hint}
 }));
 for(const [phase,count,row] of [['early',10,20],['middle',8,30],['late',8,45]])await tc('actual '+phase+' exam all questions, five hint checkpoints, voluntary intermediate, history + reload',()=>isolated('open',async(p,c,errors)=>{
  await enter(p,phase);const questions=await p.evaluate(()=>responses.at(-1).result.set.questions);assert.equal(questions.length,count);const q=questions[0];
  assert.equal(await p.evaluate(()=>requests.at(-1).request.count),count);
  const startRow=Number(await p.locator('#rowTimerDisplay').innerText());assert.ok(startRow>row-5&&startRow<=row);
  await p.waitForFunction(()=>window.MathJax?.version==='3.2.2'&&document.querySelector('#practiceScreen .question-formula mjx-container'));
  const initial=await read(p),observed=[];observed.push(await noHint(p));
  await touchType(p,'999');await judge(p);await waitVerdict(p,'incorrect');await p.waitForFunction(()=>document.querySelector('#examLP').getAttribute('aria-label')==='LP 残り4');observed.push(await noHint(p));await judge(p);assert.equal(await p.locator('#examLP').getAttribute('aria-label'),'LP 残り4');await clearInput(p);await type(p,'998');await judge(p);await p.waitForFunction(()=>document.querySelector('#examLP').getAttribute('aria-label')==='LP 残り3');observed.push(await noHint(p));
  await clearInput(p);const intermediate=nextForm(q);await type(p,intermediate);observed.push(await noHint(p));await judge(p);await waitVerdict(p,'intermediate');observed.push(await noHint(p));
  assert.equal(await p.locator('#derivationNotebook .note-row.is-correct').count(),1);
  for(let k=0;k<count;k++){await type(p,final(questions[k]));await judge(p);if(k<count-1)await p.waitForFunction(n=>document.querySelector('#practiceScreen .question-label').textContent.includes('第 '+n+' 問'),k+2)}
  await p.locator('#examResultDialog').waitFor({state:'visible'});const saved=await read(p);assert.notEqual(saved,initial);const data=JSON.parse(saved);
  assert.equal(data.exam.history.phase,phase);assert.equal(data.exam.history.questions.length,count);assert.equal(data.exam.history.correctCount,count);assert.equal(data.exam.history.incorrectCount,2);
  assert.deepEqual(data.exam.history.questions.map(x=>x.question),questions);assert.equal(data.exam.phases[phase].examCount,1);
  for(const ph of ['early','middle','late'].filter(x=>x!==phase))assert.equal(data.exam.phases[ph].examCount,0);
  await checkSentinels(p);assert.equal(errors.length,0,errors.join('\n'));await p.reload();await p.waitForFunction(()=>document.querySelector('#stage')?.style.visibility==='visible');assert.equal(await read(p),saved);return {phase,count,row,observed,intermediate};
 }));
 for(const [phase,row] of [['early',20],['middle',30],['late',45]])await tc('simulated clock on native UI '+phase+' TP3 cumulative and LP unaffected',()=>isolated('open',async p=>{
  await enter(p,phase);for(const [i,left] of [2,1,0].entries()){
   await p.evaluate(ms=>window.clockOffset+=ms,row*1000+100);if(left>0){await p.waitForFunction(left=>document.querySelector('#examTP').getAttribute('aria-label')==='TP 残り'+left,left);assert.equal(await p.locator('#examLP').getAttribute('aria-label'),'LP 残り5')}
  }
  await p.locator('#examResultDialog').waitFor({state:'visible'});const r=JSON.parse(await read(p));assert.equal(r.exam.history.rowTimeoutCount,3);assert.equal(r.exam.history.incorrectCount,0);await checkSentinels(p);return {phase,timeout:r.exam.history.rowTimeoutCount}
 },{withClock:true}));
 await tc('native second tab prevents unsafe old exam commit',()=>isolated('open',async(p,c)=>{
  await enter(p,'early');const before=await read(p);const peer=await c.newPage();await peer.goto(base+'/fx/open/blank.html');await peer.evaluate(()=>{const key='mathlab_test_122101',v=JSON.parse(localStorage.getItem(key));v.exam.resetEpoch='b'.repeat(32);localStorage.setItem(key,JSON.stringify(v))});
  await p.waitForFunction(()=>document.querySelector('#practiceScreen').dataset.examState!=='active');const after=JSON.parse(await read(p));assert.equal(after.exam.resetEpoch,'b'.repeat(32));assert.deepEqual(after.exam.phases,JSON.parse(before).exam.phases);await checkSentinels(p);return 'old result discarded';
 }));
}catch(e){report.fatal=e.stack||String(e);console.error('FATAL',report.fatal)}
finally{if(browser)await browser.close();if(server.listening)await new Promise(r=>server.close(r));report.total=report.cases.length;report.passed=report.cases.filter(c=>c.pass).length;if(output){fs.mkdirSync(path.dirname(output),{recursive:true});fs.writeFileSync(output,JSON.stringify(report,null,2)+'\n')}console.log(JSON.stringify({engine,browser:report.browserVersion,total:report.total,passed:report.passed,fatal:report.fatal}));if(report.fatal||!report.total||report.passed!==report.total)process.exitCode=1}
})();
