#!/usr/bin/env node
'use strict';
/* Independent actual product HTML + actual Worker/controller/policy/runtime +
 * IDB/LocalStorage integration using only synthetic disposable fixtures.
 * No product code or real learner data is selected or modified by the suite. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http'),{createHash}=require('node:crypto'),{chromium}=require('playwright');
const root=path.resolve(__dirname,'../mathlab'),schema=require(path.join(root,'mathlab_storage_schema.js'));
const argv=process.argv.slice(2),arg=(n,d)=>{const i=argv.indexOf(n);return i<0?d:argv[i+1]};
const exe=arg('--executable',process.env.CHROMIUM_PATH||process.env.MATHLAB_CHROMIUM_EXECUTABLE),output=arg('--json',null);
const fixture=fs.readFileSync(path.join(__dirname,'fixtures/mathlab-generation-material.js'),'utf8'),adapter=fs.readFileSync(path.join(__dirname,'fixtures/mathlab-exam-runtime-adapter.js'),'utf8');
const hash=b=>createHash('sha256').update(b).digest('hex');
const files=Object.fromEntries(fs.readdirSync(root).filter(n=>/^mathlab.*\.(js|html)$/.test(n)).map(n=>[n,fs.readFileSync(path.join(root,n))]));
const report={scope:'Actual product HTML and common files, native browser Worker/IndexedDB/LocalStorage; isolated synthetic adapters and records. Real-clock vs injected clock cases marked. No product material generation/physical device acceptance.',artifacts:Object.fromEntries([...Object.entries(files),['mathlab-generation-material.js',fixture],['mathlab-exam-runtime-adapter.js',adapter]].map(([n,b])=>[n,hash(b)])),browser:null,cases:[],fatal:null};
const allowed=new Set(['fast','slowgen','timeoutgen','valFail','legacy']);
const server=http.createServer((req,res)=>{
 const url=new URL(req.url,'http://localhost'),m=url.pathname.match(/^\/fx\/([A-Za-z]+)\/([^/]+)$/);if(!m||!allowed.has(m[1]))return res.writeHead(404).end();
 const [_,scenario,file]=m;if(file==='blank.html'){res.setHeader('content-type','text/html');return res.end('<!doctype html><title>isolated external writer</title>')}const material=file.match(/^(112\d{3})_mathlab\.js$/);
 if(material&&scenario!=='legacy'){
  res.setHeader('content-type','text/javascript');return res.end('globalThis.__fixtureId='+JSON.stringify(material[1])+';globalThis.__fixtureScenario='+JSON.stringify(scenario)+';'+fixture+'\n'+adapter)
 }
 if(Object.hasOwn(files,file)){res.setHeader('content-type',file.endsWith('.html')?'text/html':'text/javascript');return res.end(files[file])}
 const p=path.resolve(root,file);if(!p.startsWith(root+path.sep))return res.writeHead(403).end();
 fs.readFile(p,(e,b)=>{if(e)return res.writeHead(404).end();res.setHeader('content-type',file.endsWith('.css')?'text/css':file.endsWith('.js')?'text/javascript':'application/octet-stream');res.end(b)})
});
const examKey=id=>'mathlab_test_'+id,fixtureTime='2026-12-27T00:00:00Z';
function record(id,{round=1,stars=80,clear=100,notice={},streak=false,priorCompleted=true}={}){
 const r=schema.newRecord({materialId:id}),q=Array.from({length:100},(_,i)=>({number:(round-1)*100+i+1,id:'0',terms:[[i+1,1],[2,1]],ops:['+'],answer:[i+3,1],attrs:{display:'fixture'}}));
 const order=q.map(x=>'q'+String(x.number).padStart(3,'0')),progress=Object.fromEntries(order.map((k,i)=>[k,{hasFirstAttemptMistake:i>=stars,isCleared:i<clear,latestClearNoMiss:i<stars}]));
 r.round.currentRound={roundNumber:round,questions:Object.fromEntries(q.map((x,i)=>[order[i],x])),questionOrder:order,progress,currentQuestionIndex:0,noMissClearCount:stars,clearCount:clear-stars,generationVersion:1,problemSetId:'isolated-worker-fixture',seed:'mathlab:'+id+':1:'+round+':practice',plan:{fixture:true}};
 if(priorCompleted)for(let s=1;s<round;s++)r.round.roundRecords.push({roundNumber:s,noMissClearCount:100,clearCount:0,completedAt:fixtureTime});
 if(stars===100&&clear===100)r.round.currentRound.completedAt=fixtureTime;
 r.practice.problems=Object.fromEntries(order.slice(0,clear).map((k,i)=>[round+':'+k,{status:i<stars?'noMissClear':'clear'}]));
 r.practice.totalCorrect=(round-1)*100+clear;r.practice.totalIncorrect=clear-stars;
 Object.assign(r.examPhaseNotice,notice);
 if(streak){const e=r.exam.phases.early;Object.assign(e,{examCount:2,clearCount:1,noMistakeClearCount:0,totalCorrect:12,lastExamAt:fixtureTime,currentConsecutiveCorrectCount:3,consecutiveCorrectRecord:7});Object.assign(r.exam.summary,{currentConsecutiveCorrectCount:3,consecutiveCorrectRecord:7})}
 const s=JSON.stringify(r),v=schema.inspect(s,{materialId:id,generationVersion:1,problemSetId:'isolated-worker-fixture'});assert.equal(v.practice.writable,true,JSON.stringify(v.issues));assert.equal(v.exam.writable,true,JSON.stringify(v.issues));return s
}
async function test(name,kind,fn){let t=Date.now();try{let observed=await fn();report.cases.push({name,kind,pass:true,ms:Date.now()-t,observed});console.log('PASS',name)}catch(e){report.cases.push({name,kind,pass:false,ms:Date.now()-t,error:e.stack||String(e)});console.error('FAIL',name,e.message)}}
async function withContext(browser,fn){let c=await browser.newContext({viewport:{width:960,height:640}});try{return await fn(c)}finally{await c.close()}}
async function setup(c,base,{id='112101',member='1111',raw=record(id),scenario='fast',faultNotice=false,controlled=false}={}){
 const p=await c.newPage();p.setDefaultTimeout(10000);
 await c.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());
 await p.addInitScript(({id,member,raw,faultNotice,controlled})=>{
   let key='mathlab_test_'+id;
   if(!sessionStorage.getItem('stage105-fixture')){localStorage.setItem('mathlab_number',member);localStorage.setItem('mathlab_nickname','isolated fixture');if(raw!==null)localStorage.setItem(key,raw);localStorage.setItem('mathlab_test_'+(id==='112204'?'112203':'112204'),'synthetic other');localStorage.setItem('mathlab_'+id,'production sentinel');sessionStorage.setItem('stage105-fixture','1')}
   const nativeNow=performance.now.bind(performance);window.__clockOffset=0;
   if(controlled)Object.defineProperty(performance,'now',{configurable:true,value:()=>nativeNow()+window.__clockOffset});
   window.stage105Audit={created:0,terminated:0,requests:[],responses:[],states:[],noticesFailed:0,writeCalls:[]};
   if(faultNotice){
      const set=Storage.prototype.setItem;
      Storage.prototype.setItem=function(k,v){if(k===key){try{const a=JSON.parse(this.getItem(k)),b=JSON.parse(v);if(a?.examPhaseNotice&&b?.examPhaseNotice&&Object.keys(b.examPhaseNotice).some(x=>b.examPhaseNotice[x]&&!a.examPhaseNotice[x])){stage105Audit.noticesFailed++;throw new DOMException('injected notice save fault','QuotaExceededError')}}catch(e){if(e.name==='QuotaExceededError')throw e}}return set.apply(this,arguments)}
   }
   const Native=window.Worker;
   window.Worker=class extends Native{constructor(...a){super(...a);stage105Audit.created++;this.addEventListener('message',e=>stage105Audit.responses.push(e.data))}terminate(){stage105Audit.terminated++;return super.terminate()}postMessage(m,...a){stage105Audit.requests.push(structuredClone(m));return super.postMessage(m,...a)}};
   window.addEventListener('DOMContentLoaded',()=>{const screen=document.querySelector('#practiceScreen');new MutationObserver(rs=>{for(const r of rs)stage105Audit.states.push({attribute:r.attributeName,previous:r.oldValue,current:screen.getAttribute(r.attributeName),time:performance.now(),total:document.querySelector('#examElapsedDisplay').textContent,row:document.querySelector('#rowTimerDisplay').textContent,lp:document.querySelector('#examLP').getAttribute('aria-label'),tp:document.querySelector('#examTP').getAttribute('aria-label')})}).observe(screen,{attributes:true,attributeOldValue:true,attributeFilter:['data-exam-state','data-generation-state']})});
 },{id,member,raw,faultNotice,controlled});
 await p.goto(base+'/fx/'+scenario+'/mathlab.html?material='+id,{waitUntil:'domcontentloaded'});
 await p.waitForFunction(()=>document.querySelector('#stage')?.style.visibility==='visible',null,{timeout:15000});
 return p
}
const waitState=(p,s)=>p.waitForFunction(s=>document.querySelector('#practiceScreen')?.dataset.examState===s,s,{timeout:12000});
const menu=p=>p.locator('[data-menu="検定に挑戦"]').click();
const begin=p=>p.locator('#judgeDerivationButton').click();
const back=p=>p.locator('#backControlButton').click();
const read=(p,id='112101')=>p.evaluate(k=>localStorage.getItem(k),examKey(id));
const getAudit=p=>p.evaluate(()=>structuredClone(stage105Audit));
const displays=async p=>({total:await p.locator('#examElapsedDisplay').innerText(),row:await p.locator('#rowTimerDisplay').innerText(),lp:await p.locator('#examLP').getAttribute('aria-label'),tp:await p.locator('#examTP').getAttribute('aria-label'),input:await p.locator('#answerInput').innerText(),label:await p.locator('#practiceScreen .question-label').innerText()});
const setOffset=(p,delta)=>p.evaluate(d=>{window.__clockOffset+=d},delta);
async function enter(p,{teacherPhase=null,notice=false}={}){
 await menu(p);
 if(teacherPhase){await p.locator('#examTeacherPhaseDialog [data-exam-phase='+JSON.stringify(teacherPhase)+']').click()}
 if(notice){await p.locator('#examPhaseNoticeOK').click();await p.locator('#examPhaseNoticeDialog').waitFor({state:'hidden'})}
 await waitState(p,'entry')
}
async function active(p,opts={}){await enter(p,opts);await begin(p);await waitState(p,'active')}
async function typeAnswer(p,value){for(const k of String(value))await p.locator('[data-math-key='+JSON.stringify(k)+']').first().click()}
const judge=p=>p.locator('#judgeDerivationButton').click();
async function abortConfirm(p,yes=true){await back(p);await p.locator('#examAbortDialog').waitFor({state:'visible'});await p.locator(yes?'#examAbortConfirm':'#examAbortCancel').click();await waitState(p,yes?'entry':'active')}
const expectPoint=(d,lp,tp)=>{assert.equal(d.lp,'LP 残り'+lp);assert.equal(d.tp,'TP 残り'+tp)};
// 10-7 formal result contract; replaces only the four 10-5 temporary non-saving assertions.
async function assertFormalResult(p,before,result,counts){
 await waitState(p,'finished');
 await p.locator('#examResultDialog').waitFor({state:'visible'});
 const beforeObj=JSON.parse(before),raw=await read(p),after=JSON.parse(raw),h=after.exam.history;
 assert.notEqual(raw,before,'formal result must be durably recorded');
 const a=await getAudit(p),request=a.requests[0].request,phase=request.phase;
 const prior=beforeObj.exam.phases[phase],actual=after.exam.phases[phase],clear=result==='clear',perfect=clear&&counts.incorrect===0&&counts.timeout===0;
 assert.equal(actual.examCount,prior.examCount+1);assert.equal(actual.clearCount,prior.clearCount+Number(clear));assert.equal(actual.noMistakeClearCount,prior.noMistakeClearCount+Number(perfect));assert.equal(actual.totalCorrect,prior.totalCorrect+counts.correct);
 assert.equal(h.result,result);assert.equal(h.phase,phase);assert.equal(h.seed,request.seed);
 assert.equal(h.correctCount,counts.correct);assert.equal(h.incorrectCount,counts.incorrect);assert.equal(h.rowTimeoutCount,counts.timeout);assert.equal(h.noMistakeQuestionCount,perfect?counts.correct:0);
 assert.equal(actual.lastExamAt,h.examDate);assert.equal(after.exam.lastUpdated,h.examDate);assert.equal(h.questions.length,request.count);assert.equal(h.questionIdentities.length,request.count);assert.equal(new Set(h.questionIdentities).size,request.count);
 assert.deepEqual(h.questionIdentities,h.questions.map(x=>JSON.stringify(x.question.terms)));
 h.questions.forEach((q,i)=>{assert.equal(q.question.number,i+1);assert.equal(q.started,clear||i===0);assert.equal(q.finalCorrect,clear);if(i>0&&!clear)assert.deepEqual(q.answers,[])});
 const expectedEvents=result==='mistakeLimit'?Array.from({length:5},(_,i)=>['judge','incorrect',String(9+i)]):result==='rowTimeoutLimit'?Array.from({length:3},()=>['rowTimeout','rowTimeout','']):result==='timeUp'?[['unsubmittedAtTimeUp','unsubmitted','9']]:[['judge','correct','3']];
 assert.deepEqual(h.questions[0].answers.map(x=>[x.kind,x.result,x.value]),expectedEvents);
 if(clear){h.questions.forEach((q,i)=>assert.deepEqual(q.answers.map(x=>[x.kind,x.result,x.value]),[['judge','correct',String(i+3)]]));assert.equal(actual.bestTime,h.elapsedMs)}else assert.equal(actual.bestTime,prior.bestTime);
 assert.equal(actual.currentConsecutiveCorrectCount,clear?request.count:0);
 assert.equal(actual.consecutiveCorrectRecord,clear?request.count:0);
 assert.deepEqual(after.exam.summary,{currentConsecutiveCorrectCount:clear?request.count:0,consecutiveCorrectRecord:clear?request.count:0});
 assert.equal(h.consecutiveCorrectCount,clear?request.count:0);assert.equal(h.newBestTime,clear);assert.equal(h.newStreak,clear);
 if(result==='timeUp')assert.equal(h.elapsedMs,300000);
 const normalized=structuredClone(after);normalized.exam=beforeObj.exam;
 assert.deepEqual(normalized,beforeObj,'all non-exam regions (exercise, badges, notices) must be preserved below badge threshold');
 for(const p of Object.keys(beforeObj.exam.phases).filter(x=>x!==phase))assert.deepEqual(after.exam.phases[p],beforeObj.exam.phases[p]);
 assert.equal(after.exam.resetEpoch,beforeObj.exam.resetEpoch);
 const preserved=await p.evaluate(()=>[localStorage.getItem('mathlab_test_112204'),localStorage.getItem('mathlab_112101'),localStorage.getItem('mathlab_number')]);
 assert.deepEqual(preserved,['synthetic other','production sentinel','1111']);
 assert.equal(schema.inspect(raw,{materialId:'112101',generationVersion:1,problemSetId:'isolated-worker-fixture'}).exam.historyValid,true);
 await p.waitForTimeout(100);assert.equal(await read(p),raw,'no duplicate save after result');
 return raw;
}
async function expectStopped(p){await waitState(p,'entry');let d=await displays(p);assert.equal(d.total,'5:00');assert.equal(d.row,'20.0');expectPoint(d,5,3);await p.waitForTimeout(350);assert.deepEqual(await displays(p),d);assert.equal(await p.locator('#examResultDialog').count(),0);return d}
(async()=>{let browser;
 try{
 await new Promise((r,j)=>server.listen(0,'127.0.0.1',r).once('error',j));const base='http://127.0.0.1:'+server.address().port;
 browser=await chromium.launch({headless:true,args:['--no-sandbox'],...(exe?{executablePath:exe}:{})});report.browser=browser.version();
 for(const [label,opts] of [['99 cleared',{clear:99,stars:80}],['79 stars',{clear:100,stars:79}]])await test('student eligibility blocked at '+label,'native UI',()=>withContext(browser,async c=>{
  const p=await setup(c,base,{raw:record('112101',opts)}),before=await read(p);await menu(p);await p.locator('#examEligibilityDialog').waitFor({state:'visible'});assert.equal((await getAudit(p)).created,0);assert.equal(await read(p),before);return {label,message:await p.locator('#examEligibilityDialog').innerText()}
 }));
 await test('student 100 clear/80 stars, start entry and active timing, successful generation not saved','native UI+Worker+IDB',()=>withContext(browser,async c=>{
  const p=await setup(c,base,{raw:record('112101'),scenario:'slowgen'}),before=await read(p);await enter(p);let entry=await displays(p);assert.equal(entry.total,'5:00');assert.equal(entry.row,'20.0');expectPoint(entry,5,3);
  await p.keyboard.press('9');assert.equal((await displays(p)).input,entry.input);await begin(p);await waitState(p,'generating');await p.keyboard.press('Enter');await p.keyboard.press('Backspace');assert.equal((await getAudit(p)).created,1);await waitState(p,'active');let d=await displays(p);expectPoint(d,5,3);let a=await getAudit(p);assert.equal(a.created,1);assert.equal(a.terminated,1);assert.equal(a.requests[0].request.phase,'early');assert.equal(a.requests[0].request.count,10);assert.match(a.requests[0].request.seed,/^[a-f0-9]{32}$/);assert.equal(await read(p),before);return {entry,active:d,states:a.states}
 }));
 await test('teacher selects middle, notice cancellation then OK persists; no worker before confirmation','native UI+IDB',()=>withContext(browser,async c=>{
  const id='112202',p=await setup(c,base,{id,member:'9999',raw:record(id,{clear:0,stars:0})});await menu(p);await p.locator('#examTeacherPhaseDialog [data-exam-phase="middle"]').click();await p.locator('#examPhaseNoticeDialog').waitFor({state:'visible'});assert.equal(JSON.parse(await read(p,id)).examPhaseNotice.middle,false);assert.equal((await getAudit(p)).created,0);
  await p.locator('#examPhaseNoticeCancel').click();assert.equal(JSON.parse(await read(p,id)).examPhaseNotice.middle,false);await back(p);await menu(p);await p.locator('#examTeacherPhaseDialog [data-exam-phase="middle"]').click();await p.locator('#examPhaseNoticeDialog').waitFor({state:'visible'});await p.locator('#examPhaseNoticeOK').click();await p.locator('#examPhaseNoticeDialog').waitFor({state:'hidden'});await waitState(p,'entry');assert.equal(JSON.parse(await read(p,id)).examPhaseNotice.middle,true);await begin(p);await waitState(p,'active');let a=await getAudit(p);assert.equal(a.requests[0].request.phase,'middle');assert.equal(a.requests[0].request.count,8);expectPoint(await displays(p),5,3);return a.requests[0].request.phase
 }));
 await test('student late notification OK persists and returning before attempt suppresses notification','native UI+IDB',()=>withContext(browser,async c=>{
  const id='112101',p=await setup(c,base,{raw:record(id,{round:2,clear:100,stars:100})});await enter(p,{notice:true});assert.equal(JSON.parse(await read(p)).examPhaseNotice.late,true);assert.equal((await getAudit(p)).created,0);await back(p);await menu(p);await waitState(p,'entry');assert.equal(await p.locator('#examPhaseNoticeDialog').count(),0);await begin(p);await waitState(p,'active');assert.equal((await getAudit(p)).requests[0].request.phase,'late');return 'late'
 }));
 await test('notice save failure protects previous flag and permits session exam','injected notice write fault in native UI',()=>withContext(browser,async c=>{
  const id='112101',p=await setup(c,base,{raw:record(id,{round:2,clear:100,stars:100}),faultNotice:true});await enter(p,{notice:true});assert.equal(JSON.parse(await read(p)).examPhaseNotice.late,false);assert.equal((await getAudit(p)).noticesFailed,1);await back(p);await menu(p);await waitState(p,'entry');assert.equal(await p.locator('#examPhaseNoticeDialog').count(),0);await begin(p);await waitState(p,'active');return (await getAudit(p)).requests[0].request.phase
 }));
 for(const id of ['112101','112102','112103','112104','112201','112202','112203','112204'])await test('teacher real selection list and all available sections '+id,'native UI synthetic metadata',()=>withContext(browser,async c=>{
  const phases=id==='112202'?['early','middle','late']:['early','late'],p=await setup(c,base,{id,member:'9999',raw:record(id,{clear:0,stars:0,notice:Object.fromEntries(phases.filter(x=>x!=='early').map(x=>[x,true]))})});const originals=await read(p,id);await menu(p);let choices=await p.locator('#examTeacherPhaseDialog [data-exam-phase]').evaluateAll(a=>a.map(x=>x.dataset.examPhase));assert.deepEqual(choices,phases);
  let seen=[];for(let i=0;i<phases.length;i++){let phase=phases[i];if(i)await p.locator('#examPhaseSelectButton').click();await p.locator('#examTeacherPhaseDialog [data-exam-phase='+JSON.stringify(phase)+']').click();await waitState(p,'entry');let label=(await displays(p)).label;assert.match(label,new RegExp(({early:'前期',middle:'中期',late:'後期'})[phase]));seen.push(phase)}assert.equal((await getAudit(p)).created,0);assert.equal(await read(p,id),originals);return seen
 }));
 await test('controlled monotonic row deadlines: pending/incorrect/empty no reset, intermediate/correct reset, timeout preserves input and counts once','native UI+Worker with injected monotonic clock',()=>withContext(browser,async c=>{
  const p=await setup(c,base,{controlled:true});await active(p);const b=await read(p);await setOffset(p,5000);await typeAnswer(p,2);await judge(p);let after=await displays(p);expectPoint(after,5,3);assert.ok(Number(after.row)<16);assert.match(after.input,/2/);
  await p.keyboard.press('Backspace');await typeAnswer(p,9);await judge(p);after=await displays(p);expectPoint(after,4,3);assert.ok(Number(after.row)<16);assert.match(after.input,/9/);
  await p.keyboard.press('Backspace');await judge(p);expectPoint(await displays(p),4,3);
  await typeAnswer(p,1);await judge(p);let inter=await displays(p);expectPoint(inter,4,3);assert.ok(Number(inter.row)>19);
  await typeAnswer(p,9);await setOffset(p,20001);await p.waitForFunction(()=>document.querySelector('#examTP').getAttribute('aria-label')==='TP 残り2');let timeout=await displays(p);expectPoint(timeout,4,2);assert.match(timeout.input,/9/);assert.equal(timeout.label,inter.label);await p.waitForTimeout(200);expectPoint(await displays(p),4,2);
  await p.keyboard.press('Backspace');await typeAnswer(p,3);await judge(p);let second=await displays(p);expectPoint(second,4,2);assert.notEqual(second.label,timeout.label);assert.ok(Number(second.row)>19);assert.equal(await read(p),b);return {after,intermediate:inter,timeout,second}
 }));
 await test('real 20-second row timeout exactly one TP and same input, no state save','native real clock UI',()=>withContext(browser,async c=>{
  const p=await setup(c,base);await active(p);let b=await read(p);await typeAnswer(p,9);let d=await displays(p),t=Date.now();await p.waitForFunction(()=>document.querySelector('#examTP').getAttribute('aria-label')==='TP 残り2',null,{timeout:23000});let elapsed=Date.now()-t;assert.ok(elapsed>=18500&&elapsed<=22500,String(elapsed));let after=await displays(p);expectPoint(after,5,2);assert.match(after.input,/9/);assert.equal(after.label,d.label);await p.waitForTimeout(250);expectPoint(await displays(p),5,2);assert.equal(await read(p),b);return {elapsed,after}
 }));
 await test('LP5 exhaust durably saves one formal result; explicit replay new seed','native UI+Worker',()=>withContext(browser,async c=>{
  const p=await setup(c,base);await active(p);const b=await read(p);for(let i=0;i<5;i++){if(i){await p.locator('#answerEditor').focus();for(let j=0;j<String(8+i).length;j++)await p.keyboard.press('Backspace');}await typeAnswer(p,9+i);await judge(p);if(i===0){await judge(p);expectPoint(await displays(p),4,3);}if(i<4)expectPoint(await displays(p),4-i,3)}const saved=await assertFormalResult(p,b,'mistakeLimit',{correct:0,incorrect:5,timeout:0});let a=await getAudit(p);
  await p.locator('#examResultDialog button').filter({hasText:'再挑戦'}).click();await waitState(p,'entry');await begin(p);await waitState(p,'active');let after=await getAudit(p);assert.equal(after.created,2);assert.notEqual(a.requests[0].request.seed,after.requests[1].request.seed);assert.equal(await read(p),saved);return after.requests.map(x=>x.request.seed)
 }));
 await test('reconcile result keyboard navigation and durable record preservation','native UI+Worker',()=>withContext(browser,async c=>{
  const p=await setup(c,base);await active(p);const b=await read(p);for(let i=0;i<5;i++){if(i){await p.locator('#answerEditor').focus();for(let j=0;j<String(8+i).length;j++)await p.keyboard.press('Backspace');}await typeAnswer(p,9+i);await judge(p);}
  const saved=await assertFormalResult(p,b,'mistakeLimit',{correct:0,incorrect:5,timeout:0});
  const focus=()=>p.evaluate(()=>document.activeElement.textContent);
  assert.equal(await focus(),'結果を見る');
  await p.keyboard.press('ArrowLeft');assert.equal(await focus(),'結果を見る');
  await p.keyboard.press('ArrowRight');assert.equal(await focus(),'再挑戦する');
  await p.keyboard.press('ArrowRight');assert.equal(await focus(),'終了する');
  await p.keyboard.press('ArrowRight');assert.equal(await focus(),'終了する');
  await p.keyboard.press('Escape');assert.equal(await p.locator('#examResultDialog').isVisible(),true);
  await p.keyboard.press('ArrowLeft');assert.equal(await focus(),'再挑戦する');
  await p.keyboard.press('Backspace');await p.locator('#examResultDialog').waitFor({state:'hidden'});assert.equal(await read(p),saved);
  return 'keyboard navigation and saved bytes preserved';
 }));
 await test('TP3 exhaust durably saves one formal result','native UI+Worker controlled monotonic clock',()=>withContext(browser,async c=>{
  const p=await setup(c,base,{controlled:true});await active(p);let b=await read(p);for(let tp=2;tp>=0;tp--){await setOffset(p,20001);await p.waitForFunction(tp=>document.querySelector('#examTP').getAttribute('aria-label')==='TP 残り'+tp,tp,{timeout:3000})}await assertFormalResult(p,b,'rowTimeoutLimit',{correct:0,incorrect:0,timeout:3});return 'TP exhausted'
 }));
 await test('total deadline takes precedence over row deadline; one formal result with unfinished input','native UI+Worker controlled monotonic clock',()=>withContext(browser,async c=>{
  const p=await setup(c,base,{controlled:true});await active(p);let b=await read(p);await typeAnswer(p,9);await setOffset(p,300001);await assertFormalResult(p,b,'timeUp',{correct:0,incorrect:0,timeout:0});let d=await displays(p);expectPoint(d,5,3);return d
 }));
 await test('abort cancel keeps active timer; confirm resets current streaks only and returns entry','native UI+Worker+IDB',()=>withContext(browser,async c=>{
  const p=await setup(c,base,{raw:record('112101',{streak:true}),controlled:true});await active(p);const b=JSON.parse(await read(p));await typeAnswer(p,9);await p.keyboard.press('Backspace');assert.equal(await p.locator('#examAbortDialog').count(),0);await back(p);await p.locator('#examAbortDialog').waitFor({state:'visible'});await setOffset(p,3000);await p.locator('#examAbortCancel').click();await waitState(p,'active');assert.ok(Number((await displays(p)).row)<18);assert.deepEqual(JSON.parse(await read(p)),b);
  await abortConfirm(p);let a=JSON.parse(await read(p));assert.equal(a.exam.phases.early.currentConsecutiveCorrectCount,0);assert.equal(a.exam.summary.currentConsecutiveCorrectCount,0);assert.equal(a.exam.phases.early.consecutiveCorrectRecord,b.exam.phases.early.consecutiveCorrectRecord);assert.equal(a.exam.summary.consecutiveCorrectRecord,b.exam.summary.consecutiveCorrectRecord);assert.equal(a.exam.phases.early.examCount,b.exam.phases.early.examCount);assert.deepEqual(a.exam.history,b.exam.history);assert.deepEqual(a.practice,b.practice);assert.deepEqual(a.examBadges,b.examBadges);let d=await displays(p);assert.equal(d.total,'5:00');assert.equal(d.row,'20.0');expectPoint(d,5,3);return {entry:d,summary:a.exam.summary}
 }));
 await test('generation cancel: Backspace ignored, explicit back cancels, no late adoption or save','native UI+Worker',()=>withContext(browser,async c=>{
  const p=await setup(c,base,{scenario:'slowgen'});await enter(p);let b=await read(p);await begin(p);await waitState(p,'generating');await p.keyboard.press('Backspace');assert.equal((await getAudit(p)).terminated,0);await back(p);await waitState(p,'entry');assert.equal((await getAudit(p)).terminated,1);await p.waitForTimeout(700);await waitState(p,'entry');assert.equal(await read(p),b);await begin(p);await waitState(p,'active');let a=await getAudit(p);assert.equal(a.created,2);assert.notEqual(a.requests[0].request.seed,a.requests[1].request.seed);assert.equal(await read(p),b);return a.requests.map(x=>x.request.seed)
 }));
 await test('full correct sequence durably saves perfect clear, no premature badge mutation','native UI+Worker',()=>withContext(browser,async c=>{
  const p=await setup(c,base);await active(p);let b=await read(p);
  for(let i=0;i<10;i++){const current=(await displays(p)).label;await typeAnswer(p,i+3);await judge(p);if(i<9)await p.waitForFunction(previous=>document.querySelector('#practiceScreen .question-label').textContent!==previous,current,{timeout:3000})}
  await assertFormalResult(p,b,'clear',{correct:10,incorrect:0,timeout:0});expectPoint(await displays(p),5,3);return await p.locator('#examResultDialog').innerText()
 }));
 await test('legacy record and adapter cannot start worker, retained byte-for-byte','native UI',()=>withContext(browser,async c=>{
  let legacyRaw=JSON.stringify({practice:{problems:{},totalCorrect:0,totalIncorrect:0},round:{currentRound:null,roundRecords:[]},exam:{summary:{examCount:12}},marker:'legacy-protect'});const p=await setup(c,base,{scenario:'legacy',member:'9999',raw:legacyRaw});
  await menu(p);await p.waitForFunction(()=>document.querySelector('#learningSaveFailureDialog')||document.querySelector('#examEligibilityDialog'));assert.notEqual(await p.locator('#stage').getAttribute('data-view'),'practice');assert.equal((await getAudit(p)).created,0);assert.equal(await read(p),legacyRaw);return 'legacy preserved'
 }));
 await test('member changes during slow generation, stale result discarded','native UI external member mutation',()=>withContext(browser,async c=>{
  const p=await setup(c,base,{scenario:'slowgen'});await enter(p);let b=await read(p);await begin(p);await waitState(p,'generating');await p.evaluate(()=>localStorage.setItem('mathlab_number','1112'));await p.locator('#generationFailureDialog').waitFor({state:'visible'});assert.equal((await getAudit(p)).terminated,1);assert.equal(await read(p),b);return 'stale member rejected'
 }));
 await test('second tab gate presence during slow generation, no result adoption or writes','native UI+Worker+BC+IDB',()=>withContext(browser,async c=>{
  const p=await setup(c,base,{scenario:'slowgen'});await enter(p);let b=await read(p);await begin(p);await waitState(p,'generating');
  const peer=await c.newPage();await peer.goto(base+'/fx/fast/blank.html');await peer.addScriptTag({url:base+'/fx/fast/mathlab_storage_gate.js'});let r=await peer.evaluate(async()=>{window.peerGate=MathLabStorageGate.create();return peerGate.ready()});assert.equal(r.ok,false);await p.locator('#generationFailureDialog').waitFor({state:'visible'});assert.match(await p.locator('#generationFailureDialog').innerText(),/数学LABは1つのタブで開いてください。ほかのタブを閉じ、記録を確認してください。/);assert.equal(await read(p),b);return r.code
 }));
 await test('external old-epoch replacement during generation rejected and newly written record preserved','native UI+Worker external noncooperating writer',()=>withContext(browser,async c=>{
  const p=await setup(c,base,{scenario:'slowgen'});await enter(p);let b=JSON.parse(await read(p));await begin(p);await waitState(p,'generating');b.exam.resetEpoch='ffffffffffffffffffffffffffffffff';let newRaw=JSON.stringify(b);
  const peer=await c.newPage();await peer.goto(base+'/fx/fast/blank.html');await peer.evaluate(({k,raw})=>localStorage.setItem(k,raw),{k:examKey('112101'),raw:newRaw});await p.locator('#generationFailureDialog').waitFor({state:'visible'});assert.equal(await read(p),newRaw);return (await getAudit(p)).terminated
 }));
 await test('member identity changes during active exam, no formal result or streak reset','native UI external identity mutation',()=>withContext(browser,async c=>{
  const p=await setup(c,base,{raw:record('112101',{streak:true})});await active(p);let b=await read(p);
  await p.evaluate(()=>localStorage.setItem('mathlab_number','1112'));await p.locator('#learningSaveFailureDialog').waitFor({state:'visible'});await expectStopped(p);assert.equal((await getAudit(p)).terminated,1);assert.equal(await read(p),b);return 'active identity stop; original streak retained'
 }));
 await test('active exam storage epoch replacement stops and does not overwrite reset record','native external noncooperating writer',()=>withContext(browser,async c=>{
  const p=await setup(c,base,{raw:record('112101',{streak:true})});await active(p);let b=JSON.parse(await read(p));b.exam.resetEpoch='eeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee';b.exam.summary.currentConsecutiveCorrectCount=1;let newRaw=JSON.stringify(b);let peer=await c.newPage();await peer.goto(base+'/fx/fast/blank.html');await peer.evaluate(({k,raw})=>localStorage.setItem(k,raw),{k:examKey('112101'),raw:newRaw});await p.locator('#learningSaveFailureDialog').waitFor({state:'visible'});await expectStopped(p);assert.equal(await read(p),newRaw);return 'external reset record preserved'
 }));
 await test('second tab opens during active exam, stop without streak or result mutation','native BC+IDB active competition',()=>withContext(browser,async c=>{
  const p=await setup(c,base,{raw:record('112101',{streak:true})});await active(p);let b=await read(p);let peer=await c.newPage();await peer.goto(base+'/fx/fast/blank.html');await peer.addScriptTag({url:base+'/fx/fast/mathlab_storage_gate.js'});let r=await peer.evaluate(async()=>{window.peerGate=MathLabStorageGate.create();return peerGate.ready()});assert.equal(r.ok,false);await p.locator('#learningSaveFailureDialog').waitFor({state:'visible'});assert.match(await p.locator('#learningSaveFailureDialog').innerText(),/数学LABは1つのタブで開いてください。ほかのタブを閉じ、記録を確認してください。/);await expectStopped(p);assert.equal(await read(p),b);return r.code
 }));
 for(const scenario of ['valFail','timeoutgen'])await test('generation failure '+scenario+' protects records and returns unspent entry','native UI+Worker fixture failure',()=>withContext(browser,async c=>{
  const p=await setup(c,base,{scenario,raw:record('112101',{streak:true})});await enter(p);let b=await read(p);await begin(p);await p.locator('#generationFailureDialog').waitFor({state:'visible'});assert.equal(await read(p),b);let d=await displays(p);expectPoint(d,5,3);assert.equal(d.total,'5:00');assert.equal(d.row,'20.0');assert.equal((await getAudit(p)).terminated,1);return d
 }));
 }catch(e){report.fatal=e.stack||String(e);console.error('FATAL',report.fatal)}
 finally{if(browser)await browser.close().catch(()=>{});if(server.listening)await new Promise(r=>server.close(r));report.passed=report.cases.filter(x=>x.pass).length;report.total=report.cases.length;if(output){fs.mkdirSync(path.dirname(path.resolve(output)),{recursive:true});fs.writeFileSync(output,JSON.stringify(report,null,2)+'\n')}console.log(JSON.stringify({browser:report.browser,passed:report.passed,total:report.total,fatal:report.fatal},null,2));if(report.fatal||report.passed!==report.total)process.exitCode=1}
})();
