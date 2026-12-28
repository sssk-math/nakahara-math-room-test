#!/usr/bin/env node
'use strict';
/* Independent actual product HTML + actual Worker/controller/policy/runtime +
 * IDB/LocalStorage integration using only synthetic disposable fixtures.
 * No product code or real learner data is selected or modified by the suite. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http'),{createHash}=require('node:crypto'),{chromium,webkit}=require('playwright');
const root=path.resolve(__dirname,'../mathlab'),schema=require(path.join(root,'mathlab_storage_schema.js'));
const argv=process.argv.slice(2),arg=(n,d)=>{const i=argv.indexOf(n);return i<0?d:argv[i+1]};
const engine=arg('--browser','chromium');
const exe=arg('--executable',process.env.CHROMIUM_PATH||process.env.MATHLAB_CHROMIUM_EXECUTABLE),output=arg('--json',null);
const fixture=fs.readFileSync(path.join(__dirname,'fixtures/mathlab-generation-material.js'),'utf8'),adapter=fs.readFileSync(path.join(__dirname,'fixtures/mathlab-exam-runtime-adapter.js'),'utf8'),resultAdapter=fs.readFileSync(path.join(__dirname,'fixtures/mathlab-result-adapter.js'),'utf8');
const hash=b=>createHash('sha256').update(b).digest('hex');
const files=Object.fromEntries(fs.readdirSync(root).filter(n=>/^mathlab.*\.(js|html)$/.test(n)).map(n=>[n,fs.readFileSync(path.join(root,n))]));
const report={scope:'Actual product HTML and common files, native browser Worker/IndexedDB/LocalStorage; isolated synthetic adapters and records. Real-clock vs injected clock cases marked. No product material generation/physical device acceptance. Stage13-10 section8 result keyboard, failure and badge precedence.',artifacts:Object.fromEntries([...Object.entries(files),['mathlab-generation-material.js',fixture],['mathlab-exam-runtime-adapter.js',adapter],['mathlab-result-adapter.js',resultAdapter]].map(([n,b])=>[n,hash(b)])),browser:null,cases:[],fatal:null};
const allowed=new Set(['fast','slowgen','timeoutgen','valFail','legacy','oldView']);
const server=http.createServer((req,res)=>{
 const url=new URL(req.url,'http://localhost'),m=url.pathname.match(/^\/fx\/([A-Za-z]+)\/([^/]+)$/);if(!m||!allowed.has(m[1]))return res.writeHead(404).end();
 const [_,scenario,file]=m;if(file==='blank.html'){res.setHeader('content-type','text/html');return res.end('<!doctype html><title>isolated external writer</title>')}const material=file.match(/^(112\d{3})_mathlab\.js$/);
 if(material&&scenario!=='legacy'){
  res.setHeader('content-type','text/javascript');return res.end('globalThis.__fixtureId='+JSON.stringify(material[1])+';globalThis.__fixtureScenario='+JSON.stringify(scenario)+';'+fixture+'\n'+adapter+'\n'+resultAdapter)
 }
 if(Object.hasOwn(files,file)){res.setHeader('content-type',file.endsWith('.html')?'text/html':'text/javascript');return res.end(files[file])}
 const p=path.resolve(root,file);if(!p.startsWith(root+path.sep))return res.writeHead(403).end();
 fs.readFile(p,(e,b)=>{if(e)return res.writeHead(404).end();res.setHeader('content-type',file.endsWith('.css')?'text/css':file.endsWith('.js')?'text/javascript':'application/octet-stream');res.end(b)})
});
const examKey=id=>'mathlab_test_'+id,fixtureTime='2026-12-27T00:00:00Z';
function record(id,{round=1,stars=80,clear=100,notice={},streak=false,priorCompleted=true}={}){
 const r=schema.newRecord({materialId:id}),q=Array.from({length:100},(_,i)=>({number:(round-1)*100+i+1,id:'0',terms:[[i+1,1],[2,1]],ops:['+'],answer:[i+3,1],attrs:{display:'fixture'}}));
 const order=q.map(x=>'q'+String(x.number).padStart(3,'0')),progress=Object.fromEntries(order.map((k,i)=>[k,{hasFirstAttemptMistake:i<clear&&i>=stars,isCleared:i<clear,latestClearNoMiss:i<stars}]));
 r.round.currentRound={roundNumber:round,questions:Object.fromEntries(q.map((x,i)=>[order[i],x])),questionOrder:order,progress,currentQuestionIndex:0,noMissClearCount:stars,clearCount:clear-stars,generationVersion:1,problemSetId:'isolated-worker-fixture',seed:'mathlab:'+id+':1:'+round+':practice',plan:{fixture:true}};
 if(priorCompleted)for(let s=1;s<round;s++)r.round.roundRecords.push({roundNumber:s,noMissClearCount:100,clearCount:0,completedAt:fixtureTime});
 if(stars===100&&clear===100)r.round.currentRound.completedAt=fixtureTime;
 r.practice.problems=Object.fromEntries(order.slice(0,clear).map((k,i)=>[round+':'+k,{status:i<stars?'noMissClear':'clear'}]));
 r.practice.totalCorrect=(round-1)*100+clear;r.practice.totalIncorrect=clear-stars;
 Object.assign(r.examPhaseNotice,notice);
 if(streak){const e=r.exam.phases.early;Object.assign(e,{examCount:2,clearCount:1,noMistakeClearCount:0,totalCorrect:12,lastExamAt:fixtureTime,currentConsecutiveCorrectCount:3,consecutiveCorrectRecord:7});Object.assign(r.exam.summary,{currentConsecutiveCorrectCount:3,consecutiveCorrectRecord:7})}
 const s=JSON.stringify(r),v=schema.inspect(s,{materialId:id,generationVersion:1,problemSetId:'isolated-worker-fixture'});assert.equal(v.practice.writable,true,JSON.stringify(v.issues));assert.equal(v.exam.writable,true,JSON.stringify(v.issues));return s
}
async function test(name,kind,fn){if(arg('--only',null)&&!name.includes(arg('--only',null)))return;let t=Date.now();try{let observed=await fn();report.cases.push({name,kind,pass:true,ms:Date.now()-t,observed});console.log('PASS',name)}catch(e){report.cases.push({name,kind,pass:false,ms:Date.now()-t,error:e.stack||String(e),diagnostics:e.diagnostics});console.error('FAIL',name,e.message)}}
async function withContext(browser,fn){let c=await browser.newContext({viewport:{width:960,height:640}});try{return await fn(c)}catch(e){const diagnostics=[];for(const p of c.pages())try{diagnostics.push(await p.evaluate(()=>({url:location.href,view:document.querySelector('#stage')?.dataset.view,exam:document.querySelector('#practiceScreen')?.dataset.examState,focus:document.activeElement?.outerHTML,dialogs:[...document.querySelectorAll('dialog[open]')].map(d=>({id:d.id,text:d.textContent})),raw:Object.fromEntries(Object.keys(localStorage).filter(k=>k.startsWith('mathlab_test_')).map(k=>{try{let r=JSON.parse(localStorage.getItem(k));return [k,{history:r.exam?.history,phases:r.exam?.phases,summary:r.exam?.summary,practice:r.practice?.totalCorrect}]}catch{return[k,'sentinel']}})),judgments:window.stage105Audit?.judgments?.slice(-5),writes:window.stage105Audit?.writeCalls,events:window.stage105Audit?.states?.slice(-5)})))}catch(err){diagnostics.push(String(err))}for(let i=0;i<diagnostics.length;i++)if(diagnostics[i]&&typeof diagnostics[i]==='object')diagnostics[i].console=c.pages()[i]?.__console?.slice(-15);e.diagnostics=diagnostics;console.error('DIAGNOSTICS',JSON.stringify(diagnostics));throw e}finally{await c.close()}}
async function setup(c,base,{id='112101',member='1111',raw=record(id),scenario='fast',faultNotice=false,controlled=false}={}){
 const p=await c.newPage();p.setDefaultTimeout(10000);p.__console=[];p.on('console',msg=>{if(['error','warning'].includes(msg.type()))p.__console.push(msg.text())});p.on('pageerror',err=>p.__console.push(err.stack||String(err)));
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
   const nativeSet=Storage.prototype.setItem,nativeGet=Storage.prototype.getItem;
   window.stage107Fault=null;let injectedReadback=false;
   Storage.prototype.setItem=function(k,v){
     const tracked=k===key,prev=tracked?nativeGet.call(this,k):null;
     let formal=false;if(tracked)try{formal=JSON.parse(v).exam?.history?.examId!==JSON.parse(prev).exam?.history?.examId&&!!JSON.parse(v).exam?.history?.examId}catch{}
     if(tracked)stage105Audit.writeCalls.push({key:k,formal,kind:window.stage107Fault,attempt:true});
     if(formal&&window.stage107Fault==='quota'){window.stage107Fault=null;throw new DOMException('Injected test-only formal save quota','QuotaExceededError')}
     const out=nativeSet.apply(this,arguments);
     if(formal&&window.stage107Fault==='readback'){window.stage107Fault=null;injectedReadback=true;}
     if(tracked)stage105Audit.writeCalls.push({key:k,formal,done:true});
     return out;
   };
   Storage.prototype.getItem=function(k){if(k===key&&injectedReadback){injectedReadback=false;return 'injected readback mismatch';}return nativeGet.apply(this,arguments)};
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
 assert.equal(actual.lastExamAt,h.examDate);assert.equal(h.questions.length,request.count);assert.equal(h.questionIdentities.length,request.count);assert.equal(new Set(h.questionIdentities).size,request.count);
 assert.deepEqual(h.questionIdentities,h.questions.map(x=>JSON.stringify(x.question.terms)));
 h.questions.forEach((q,i)=>{assert.equal(q.question.number,i+1);assert.equal(q.started,clear||i===0);assert.equal(q.finalCorrect,clear);if(i>0&&!clear)assert.deepEqual(q.answers,[])});
 const expectedEvents=result==='mistakeLimit'?Array.from({length:5},()=>['judge','incorrect','9']):result==='rowTimeoutLimit'?Array.from({length:3},()=>['rowTimeout','rowTimeout','']):result==='timeUp'?[['unsubmittedAtTimeUp','unsubmitted','9']]:[['judge','correct','3']];
 assert.deepEqual(h.questions[0].answers.map(x=>[x.kind,x.result,x.value]),expectedEvents);
 if(clear){h.questions.forEach((q,i)=>assert.deepEqual(q.answers.map(x=>[x.kind,x.result,x.value]),[['judge','correct',String(i+3)]]));assert.equal(actual.bestTime,h.elapsedMs);assert.equal(h.consecutiveCorrectCount,request.count)}else assert.equal(actual.bestTime,prior.bestTime);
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
 assert.ok(['chromium','webkit'].includes(engine),'unsupported engine'); browser=await (engine==='webkit'?webkit:chromium).launch({headless:true,...(engine==='chromium'?{args:['--no-sandbox'],...(exe?{executablePath:exe}:{})}:{})});report.browser=engine+' '+browser.version();
 const allIds=['112101','112102','112103','112104','112201','112202','112203','112204'];
 const counts={112101:10,112102:10,112103:8,112104:6,112201:10,112202:8,112203:6,112204:6};
 const labels={early:'前期',middle:'中期',late:'後期'};
 const obj=async(p,id='112101')=>JSON.parse(await read(p,id));
 const otherKeys=async(p,id)=>p.evaluate(k=>Object.fromEntries(Object.keys(localStorage).filter(x=>x!==k).map(x=>[x,localStorage.getItem(x)])),examKey(id));
 const formalWrites=async p=>(await getAudit(p)).writeCalls.filter(x=>x.formal&&x.done).length;
 const result=p=>p.locator('#examResultDialog');
 const failDialog=p=>p.locator('#examResultSaveFailureDialog');
 const resultButton=(p,txt)=>result(p).getByRole('button',{name:txt,exact:true});
 const verdict=p=>p.locator('#derivationHintHeading').getAttribute('data-verdict');
 const plainInput=async p=>(await p.locator('#answerEditor').textContent()).replace(/^\\\(/,'').replace(/\\\)$/,'').replace(/\\color\{[^}]*\}\{\\vert\}/g,'').replace(/\s/g,'');
 const replace=async(p,text)=>{await p.locator('#answerEditor').focus();for(let n=0;n<6;n++)await p.keyboard.press('Backspace');await typeAnswer(p,text);assert.equal(await plainInput(p),String(text))};
 const judgeInput=async(p,text)=>{await replace(p,text);await judge(p)};
 const waitResult=async p=>{await result(p).waitFor({state:'visible',timeout:12000});await waitState(p,'finished')};
 const questionLabel=p=>p.locator('#practiceScreen .question-label').innerText();
 const review=async p=>{await resultButton(p,'結果を見る').click();await p.locator('#practiceScreen[data-review-mode="true"]').waitFor({state:'visible'})};
 const backReview=async p=>{await back(p);await p.locator('#practiceScreen[data-review-mode="true"]').waitFor({state:'hidden'})};
 const startRecord=async p=>{await p.locator('[data-menu="学習記録"]').click();await p.waitForFunction(()=>document.querySelector('#stage').dataset.view==='records')};
 const endExam=async p=>{await resultButton(p,'終了する').click();await p.waitForFunction(()=>document.querySelector('#stage').dataset.view==='start')};
 const expire=async(p,withInput=false)=>{if(withInput)await replace(p,'9');await setOffset(p,300001);await waitResult(p)};
 const assertPreserved=(before,after)=>{for(const k of ['practice','round','badges','examBadges','examPhaseNotice'])assert.deepEqual(after[k],before[k],k+' preserved');assert.equal(after.exam.resetEpoch,before.exam.resetEpoch)};
 const verifyDetail=(h,{phase='early',reason,count=10,correct,miss,timeout}={})=>{
  assert.equal(h.phase,phase);assert.equal(h.result,reason);assert.equal(h.questions.length,count);assert.equal(h.questionIdentities.length,count);assert.equal(new Set(h.questionIdentities).size,count);assert.match(h.examId,/^[0-9a-f]{32}$/);assert.match(h.seed,/^[0-9a-f]{32}$/);assert.ok(Number.isFinite(Date.parse(h.examDate)));assert.ok(Number.isSafeInteger(h.elapsedMs));assert.equal(h.generationVersion,1);assert.equal(h.correctCount,correct);assert.equal(h.incorrectCount,miss);assert.equal(h.rowTimeoutCount,timeout);assert.ok(!('plan'in h));assert.ok(!('candidate_count'in h));assert.ok(!('terminal'in h));assert.equal(typeof h.newBestTime,'boolean');assert.equal(typeof h.newStreak,'boolean');
 };
 const assertRowLabels=async p=>{const t=await result(p).innerText(),keys=['正解数','ノーミスクリア数','ミス回数','クリアタイム','1問の平均クリアタイム','連続正解数'];let prev=-1;for(const k of keys){const i=t.indexOf(k);assert.ok(i>prev,k);prev=i}return t};
 const clear=async(p,count=10)=>{for(let i=0;i<count;i++){const label=await questionLabel(p);await judgeInput(p,String(i+3));if(i<count-1)await p.waitForFunction(label=>document.querySelector('#practiceScreen .question-label').textContent!==label,label,{timeout:5000})}await waitResult(p)};

 // Explicit independent expected button names and key effects from the approved contract.
 const R='結果を見る',N='再挑戦する',E='終了する';
 const focus=p=>p.evaluate(()=>({id:document.activeElement?.id,text:document.activeElement?.textContent.trim(),tag:document.activeElement?.tagName}));
 const expectFocus=async(p,t)=>assert.equal((await focus(p)).text,t);
 const key=(p,k)=>p.keyboard.press(k);
 const synthetic=async(p,k,extra={})=>p.evaluate(({k,extra})=>{const e=new KeyboardEvent('keydown',{key:k,bubbles:true,cancelable:true,...extra});document.activeElement.dispatchEvent(e);return e.defaultPrevented},{k,extra});
 const onStart=p=>p.waitForFunction(()=>document.querySelector('#stage').dataset.view==='start');
 const noAction=async(p,id,raw,writes=1)=>{assert.ok(await p.locator('#'+id).isVisible());assert.equal(await read(p),raw);assert.equal(await formalWrites(p),writes)};
 const badge=p=>p.locator('#examBadgeAwardDialog');
 const failure=p=>p.locator('#examResultSaveRetry');
 const badgeRecord=()=>{let r=JSON.parse(record('112101'));r.exam.phases.early.examCount=9;r.exam.phases.early.lastExamAt=fixtureTime;return JSON.stringify(r)};
 await test('13-10-result-01 saved attempted result focus and nonwrapping arrow / native Tab / modal key safety','native product HTML + IDB',()=>withContext(browser,async c=>{
   const p=await setup(c,base,{controlled:true});await active(p);await expire(p,true);
   const raw=await read(p);assert.equal(await resultButton(p,R).isEnabled(),true);await expectFocus(p,R);
   await key(p,'ArrowLeft');await expectFocus(p,R);
   await key(p,'ArrowRight');await expectFocus(p,N);
   await key(p,'ArrowRight');await expectFocus(p,E);
   await key(p,'ArrowRight');await expectFocus(p,E);
   await key(p,'ArrowLeft');await expectFocus(p,N);
   for(const k of ['ArrowUp','ArrowDown','Escape']){await key(p,k);await expectFocus(p,N);await noAction(p,'examResultDialog',raw)}
   assert.equal(await synthetic(p,'Enter',{repeat:true}),true);
   for(const k of ['Enter','Backspace','ArrowLeft','ArrowRight']){assert.equal(await synthetic(p,k,{isComposing:true}),true);await expectFocus(p,N)}
   await key(p,'Tab');await expectFocus(p,E);
   await key(p,'Shift+Tab');await expectFocus(p,N);
   await noAction(p,'examResultDialog',raw);await key(p,'Backspace');await onStart(p);assert.equal(await read(p),raw);assert.equal(await formalWrites(p),1);
   return {saved:true,modalPersists:true,focusOrder:[R,N,E],writes:1};
 }));
 await test('13-10-result-02 saved zero-attempt result skips disabled review and ends by Enter','native product HTML + IDB',()=>withContext(browser,async c=>{
   const p=await setup(c,base,{controlled:true});await active(p);await expire(p,false);const raw=await read(p);
   assert.equal(await resultButton(p,R).isDisabled(),true);await expectFocus(p,N);await key(p,'ArrowLeft');await expectFocus(p,N);
   await key(p,'ArrowRight');await expectFocus(p,E);await key(p,'ArrowRight');await expectFocus(p,E);
   await key(p,'ArrowLeft');await expectFocus(p,N);await key(p,'ArrowLeft');await expectFocus(p,N);
   await key(p,'ArrowRight');await key(p,'Enter');await onStart(p);assert.equal(await read(p),raw);assert.equal(await formalWrites(p),1);
   return {reviewDisabled:true,focusFallback:N,writes:1};
 }));
 await test('13-10-result-03 Enter opens review / returns result / review read-only','native product HTML + IDB',()=>withContext(browser,async c=>{
   const p=await setup(c,base,{controlled:true});await active(p);await expire(p,true);const raw=await read(p);
   await expectFocus(p,R);await key(p,'Enter');await p.locator('#practiceScreen[data-review-mode="true"]').waitFor({state:'visible'});assert.equal(await read(p),raw);await backReview(p);await waitResult(p);await expectFocus(p,R);
   await key(p,'Backspace');await onStart(p);assert.equal(await read(p),raw);assert.equal(await formalWrites(p),1);return {review:true,rawUnchanged:true};
 }));
 await test('13-10-result-04 held Enter on retry never starts the replacement exam until fresh Enter','native held keyboard + real Worker',()=>withContext(browser,async c=>{
   const p=await setup(c,base,{controlled:true});await active(p);await expire(p,true);const raw=await read(p);await key(p,'ArrowRight');await expectFocus(p,N);
   await p.keyboard.down('Enter');await waitState(p,'entry');await p.keyboard.down('Enter');await p.waitForTimeout(120);
   assert.equal((await getAudit(p)).created,1);await waitState(p,'entry');assert.equal(await read(p),raw);await p.keyboard.up('Enter');
   await key(p,'Enter');await waitState(p,'active');assert.equal((await getAudit(p)).created,2);assert.notEqual((await getAudit(p)).requests[0].request.seed,(await getAudit(p)).requests[1].request.seed);
   assert.equal(await read(p),raw);assert.equal(await formalWrites(p),1);return {heldCreated:1,freshCreated:2,writes:1};
 }));
 for(const fault of ['quota','readback']) await test('13-10-result-05 '+fault+' failure modal only offers resave; atomic retry and held Enter','native isolated LocalStorage fault',()=>withContext(browser,async c=>{
   const p=await setup(c,base,{controlled:true});await active(p);const before=await read(p);await p.evaluate(f=>{stage107Fault=f},fault);
   await replace(p,'9');await setOffset(p,300001);await failDialog(p).waitFor({state:'visible'});const failedRaw=await read(p),failedWrites=fault==='quota'?0:1;
   assert.equal(await result(p).count(),0);assert.equal(await badge(p).count(),0);assert.equal(await formalWrites(p),failedWrites);
   if(fault==='quota')assert.equal(failedRaw,before);else assert.notEqual(failedRaw,before);
   assert.equal(await failDialog(p).locator('button').count(),1);assert.equal((await focus(p)).id,'examResultSaveRetry');
   for(const k of ['Escape','Backspace','ArrowLeft','ArrowRight','ArrowUp','ArrowDown']){await key(p,k);await noAction(p,'examResultSaveFailureDialog',failedRaw,failedWrites)}
   for(const opts of [{repeat:true},{isComposing:true}]){assert.equal(await synthetic(p,'Enter',opts),true);await noAction(p,'examResultSaveFailureDialog',failedRaw,failedWrites)}
   await p.keyboard.down('Enter');await waitResult(p);await expectFocus(p,R);const saved=await read(p);
   await p.keyboard.down('Enter');await p.keyboard.up('Enter');await noAction(p,'examResultDialog',saved);
   assert.equal(JSON.parse(saved).exam.phases.early.examCount,1);if(fault==='readback')assert.equal(saved,failedRaw);
   assert.equal(await p.locator('#practiceScreen[data-review-mode="true"]').count(),0);await key(p,'Backspace');await onStart(p);assert.equal(await read(p),saved);
   return {fault,oldRawProtected:fault==='quota',formalWrites:1};
 }));
 await test('13-10-result-06 badge modal precedes result, repeat and IME cannot act, one save/award','native isolated threshold data, actual badge modal',()=>withContext(browser,async c=>{
   const p=await setup(c,base,{controlled:true,raw:badgeRecord()});await active(p);await replace(p,'9');await setOffset(p,300001);
   await badge(p).waitFor({state:'visible'});assert.equal(await result(p).count(),0);const raw=await read(p);
   assert.equal(JSON.parse(raw).exam.phases.early.examCount,10);assert.ok(JSON.parse(raw).examBadges.attempt[0]);assert.equal((await focus(p)).id,'examBadgeAwardConfirm');
   for(const k of ['Escape','Backspace','ArrowRight','ArrowLeft','9']){await key(p,k);await noAction(p,'examBadgeAwardDialog',raw);assert.equal(await result(p).count(),0)}
   for(const opts of [{repeat:true},{isComposing:true}]){assert.equal(await synthetic(p,'Enter',opts),true);await noAction(p,'examBadgeAwardDialog',raw)}
   await p.keyboard.down('Enter');await waitResult(p);await expectFocus(p,R);assert.equal(await badge(p).count(),0);
   await p.keyboard.down('Enter');await p.keyboard.up('Enter');await noAction(p,'examResultDialog',raw);await key(p,'Backspace');await onStart(p);
   assert.equal(await read(p),raw);assert.equal(await formalWrites(p),1);
   return {precedence:true,oneAward:true,writes:1};
 }));
 }catch(e){report.fatal=e.stack||String(e);console.error('FATAL',report.fatal)}
 finally{if(browser)await browser.close().catch(()=>{});if(server.listening)await new Promise(r=>server.close(r));report.passed=report.cases.filter(x=>x.pass).length;report.total=report.cases.length;if(output){fs.mkdirSync(path.dirname(path.resolve(output)),{recursive:true});fs.writeFileSync(output,JSON.stringify(report,null,2)+'\n')}console.log(JSON.stringify({browser:report.browser,passed:report.passed,total:report.total,fatal:report.fatal},null,2));if(report.fatal||report.passed!==report.total)process.exitCode=1}
})();
