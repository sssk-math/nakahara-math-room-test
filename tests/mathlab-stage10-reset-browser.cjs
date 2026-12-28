#!/usr/bin/env node
'use strict';
/* Independent actual product HTML + actual Worker/controller/policy/runtime +
 * IDB/LocalStorage integration using only synthetic disposable fixtures.
 * No product code or real learner data is selected or modified by the suite. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http'),{createHash}=require('node:crypto'),{chromium}=require('playwright');
const root=path.resolve(__dirname,'../mathlab'),schema=require(path.join(root,'mathlab_storage_schema.js'));
const argv=process.argv.slice(2),arg=(n,d)=>{const i=argv.indexOf(n);return i<0?d:argv[i+1]};
const exe=arg('--executable',process.env.CHROMIUM_PATH||process.env.MATHLAB_CHROMIUM_EXECUTABLE),output=arg('--json',null);
const fixture=fs.readFileSync(path.join(__dirname,'fixtures/mathlab-generation-material.js'),'utf8'),adapter=fs.readFileSync(path.join(__dirname,'fixtures/mathlab-exam-runtime-adapter.js'),'utf8'),resultAdapter=fs.readFileSync(path.join(__dirname,'fixtures/mathlab-result-adapter.js'),'utf8'),resetAdapter=fs.readFileSync(path.join(__dirname,'fixtures/mathlab-reset-adapter.js'),'utf8');
let mathJaxDir;try{mathJaxDir=path.dirname(require.resolve('mathjax/es5/tex-chtml.js'))}catch{mathJaxDir=path.resolve(__dirname,'../../../mathlab-stage106/browser-ci/package/es5')}
const hash=b=>createHash('sha256').update(b).digest('hex');
const files=Object.fromEntries(fs.readdirSync(root).filter(n=>n==='index.html'||/^mathlab.*\.(js|html|css)$/.test(n)).map(n=>[n,fs.readFileSync(path.join(root,n))]));
const assetFiles=[];function assetWalk(dir){for(const x of fs.readdirSync(dir,{withFileTypes:true})){const f=path.join(dir,x.name);if(x.isDirectory())assetWalk(f);else if(/\.(png|svg)$/.test(x.name))assetFiles.push([path.relative(root,f),fs.readFileSync(f)])}}assetWalk(path.join(root,'images/badges'));
const report={scope:'Actual product HTML and common files, native browser Worker/IndexedDB/LocalStorage; isolated synthetic adapters and records. Real-clock vs injected clock cases marked. No product material generation/physical device acceptance.',artifacts:Object.fromEntries([...Object.entries(files),['mathlab-generation-material.js',fixture],['mathlab-exam-runtime-adapter.js',adapter],['mathlab-result-adapter.js',resultAdapter],['mathlab-reset-adapter.js',resetAdapter],...assetFiles].map(([n,b])=>[n,hash(b)])),browser:null,cases:[],fatal:null};
const allowed=new Set(['fast','slowgen','timeoutgen','valFail','legacy','oldView','resetNever','resetSlow','resetBeyondExamLimit','resetThrown','resetValidatorReject','resetValidatorThrow','genFail','badMath','badCount','badId','badDuplicate']);
const server=http.createServer((req,res)=>{
 const url=new URL(req.url,'http://localhost'),m=url.pathname.match(/^\/fx\/([A-Za-z]+)\/(.+)$/);if(!m||!allowed.has(m[1]))return res.writeHead(404).end();
 const [_,scenario,file]=m;if(file==='blank.html'){res.setHeader('content-type','text/html');return res.end('<!doctype html><title>isolated external writer</title>')}const material=file.match(/^(112\d{3})_mathlab\.js$/);
 if(material&&scenario!=='legacy'){
  res.setHeader('content-type','text/javascript');return res.end('globalThis.__fixtureId='+JSON.stringify(material[1])+';globalThis.__fixtureScenario='+JSON.stringify(scenario)+';'+fixture+'\n'+adapter+'\n'+resultAdapter+'\n'+resetAdapter)
 }
 if(Object.hasOwn(files,file)){res.setHeader('content-type',file.endsWith('.html')?'text/html':file.endsWith('.css')?'text/css':'text/javascript');return res.end(files[file])}
 const p=path.resolve(root,file);if(!p.startsWith(root+path.sep))return res.writeHead(403).end();
 fs.readFile(p,(e,b)=>{if(e)return res.writeHead(404).end();res.setHeader('content-type',file.endsWith('.html')?'text/html':file.endsWith('.css')?'text/css':file.endsWith('.js')?'text/javascript':file.endsWith('.png')?'image/png':file.endsWith('.svg')?'image/svg+xml':'application/octet-stream');res.end(b)})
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
async function withContext(browser,fn){let c=await browser.newContext({viewport:{width:960,height:640}});try{return await fn(c)}catch(e){const diagnostics=[];for(const p of c.pages())try{diagnostics.push(await p.evaluate(()=>({url:location.href,view:document.querySelector('#stage')?.dataset.view,exam:document.querySelector('#practiceScreen')?.dataset.examState,reset:{overlay:document.querySelector('#resetOverlay')?.className,confirm:document.querySelector('#resetConfirmOverlay')?.className,status:document.querySelector('#resetStatus')?.textContent,progress:document.querySelector('#resetConfirmProgress')?.textContent},dialogs:[...document.querySelectorAll('dialog[open]')].map(d=>({id:d.id,text:d.textContent})),raw:Object.fromEntries(Object.keys(localStorage).filter(k=>k.startsWith('mathlab_test_')).map(k=>{try{let r=JSON.parse(localStorage.getItem(k));return [k,{history:r.exam?.history,phases:r.exam?.phases,summary:r.exam?.summary,practice:r.practice?.totalCorrect}]}catch{return[k,'sentinel']}})),judgments:window.stage105Audit?.judgments?.slice(-5),writes:window.stage105Audit?.writeCalls,events:window.stage105Audit?.states?.slice(-5)})))}catch(err){diagnostics.push(String(err))}for(let i=0;i<diagnostics.length;i++)if(diagnostics[i]&&typeof diagnostics[i]==='object')diagnostics[i].console=c.pages()[i]?.__console?.slice(-15);e.diagnostics=diagnostics;console.error('DIAGNOSTICS',JSON.stringify(diagnostics));throw e}finally{await c.close()}}
async function setup(c,base,{id='112101',member='1111',raw=record(id),scenario='fast',faultNotice=false,controlled=false,failImages=false,wallTime=null,mathJax=false,idbFault=null}={}){
 const p=await c.newPage();p.setDefaultTimeout(10000);p.__console=[];p.on('console',msg=>{if(['error','warning'].includes(msg.type()))p.__console.push(msg.text())});p.on('pageerror',err=>p.__console.push(err.stack||String(err)));
 await c.route('**/*',r=>{const url=r.request().url();if(url.startsWith(base)){if(failImages&&url.includes('/images/badges/'))return r.abort();return r.continue()}const prefix='https://cdn.jsdelivr.net/npm/mathjax@3/es5/';if(mathJax&&url.startsWith(prefix)){const f=path.resolve(mathJaxDir,url.slice(prefix.length).split('?')[0]);return fs.existsSync(f)?r.fulfill({path:f,headers:{'access-control-allow-origin':'*','content-type':f.endsWith('.js')?'application/javascript':f.endsWith('.woff')?'font/woff':'application/octet-stream'}}):r.abort()}return r.abort()});
 await p.addInitScript(({id,member,raw,faultNotice,controlled,wallTime,idbFault})=>{
   let key='mathlab_test_'+id;
   if(!sessionStorage.getItem('stage105-fixture')){localStorage.setItem('mathlab_number',member);localStorage.setItem('mathlab_nickname','isolated fixture');localStorage.setItem('mathlab_handedness','right');localStorage.setItem('mathlab_other_setting','untouched');if(raw!==null)localStorage.setItem(key,raw);localStorage.setItem('mathlab_test_'+(id==='112204'?'112203':'112204'),'synthetic other');localStorage.setItem('mathlab_'+id,'production sentinel');sessionStorage.setItem('stage105-fixture','1')}
   const NativeDate=Date;window.__wallOffset=0;if(wallTime!==null)window.Date=class extends NativeDate{constructor(...a){super(...(a.length?a:[wallTime+window.__wallOffset]))}static now(){return wallTime+window.__wallOffset}};
   if(idbFault==='unavailable')Object.defineProperty(window,'indexedDB',{configurable:true,value:undefined});
   else if(idbFault==='open') {const open=IDBFactory.prototype.open;IDBFactory.prototype.open=function(name,...args){if(name==='mathlab-write-guard')throw new DOMException('injected open failure','InvalidStateError');return open.call(this,name,...args)}}
   else if(idbFault==='blocked'){const open=IDBFactory.prototype.open;IDBFactory.prototype.open=function(name,...args){if(name==='mathlab-write-guard'){const req={};queueMicrotask(()=>req.onblocked?.(new Event('blocked')));return req}return open.call(this,name,...args)}}
   const nativeNow=performance.now.bind(performance);window.__clockOffset=0;
   if(controlled)Object.defineProperty(performance,'now',{configurable:true,value:()=>nativeNow()+window.__clockOffset});
   window.stage105Audit={created:0,terminated:0,requests:[],responses:[],states:[],noticesFailed:0,writeCalls:[],resetStatus:[]};
   window.stage109ResetFault=null;window.stage109TxFault=false;window.stage109WorkerFault=false;
   if(typeof IDBDatabase!=='undefined'){const tx=IDBDatabase.prototype.transaction;IDBDatabase.prototype.transaction=function(...a){if(this.name==='mathlab-write-guard'&&window.stage109TxFault){window.stage109TxFault=false;throw new DOMException('injected transaction failure','InvalidStateError')}const t=tx.apply(this,a);if(this.name==='mathlab-write-guard')window.stage109LastTx=t;return t}}
   if(faultNotice){
      const set=Storage.prototype.setItem;
      Storage.prototype.setItem=function(k,v){if(k===key){try{const a=JSON.parse(this.getItem(k)),b=JSON.parse(v);if(a?.examPhaseNotice&&b?.examPhaseNotice&&Object.keys(b.examPhaseNotice).some(x=>b.examPhaseNotice[x]&&!a.examPhaseNotice[x])){stage105Audit.noticesFailed++;throw new DOMException('injected notice save fault','QuotaExceededError')}}catch(e){if(e.name==='QuotaExceededError')throw e}}return set.apply(this,arguments)}
   }
   const nativeSet=Storage.prototype.setItem,nativeGet=Storage.prototype.getItem;
   window.stage107Fault=null;window.stage108PracticeFault=false;let injectedReadback=false;
   Storage.prototype.setItem=function(k,v){
     const tracked=k===key,prev=tracked?nativeGet.call(this,k):null;
     let formal=false,reset=null;if(tracked)try{formal=JSON.parse(v).exam?.history?.examId!==JSON.parse(prev).exam?.history?.examId&&!!JSON.parse(v).exam?.history?.examId}catch{}
     if(tracked)try{const x=JSON.parse(prev),y=JSON.parse(v);reset=x?.practice?.resetEpoch!==y?.practice?.resetEpoch?'practice':x?.exam?.resetEpoch!==y?.exam?.resetEpoch?'exam':null}catch{}
     if(tracked)stage105Audit.writeCalls.push({key:k,formal,reset,kind:window.stage109ResetFault??window.stage107Fault,attempt:true});
     if(reset&&window.stage109ResetFault==='quota'){window.stage109ResetFault=null;throw new DOMException('injected reset quota','QuotaExceededError')}
     if(tracked&&!formal&&window.stage108PracticeFault){window.stage108PracticeFault=false;throw new DOMException('Injected practice award quota','QuotaExceededError')}
     if(formal&&window.stage107Fault==='quota'){window.stage107Fault=null;throw new DOMException('Injected test-only formal save quota','QuotaExceededError')}
     const out=nativeSet.apply(this,arguments);
     if(formal&&window.stage107Fault==='readback'){window.stage107Fault=null;injectedReadback=true;}
     if(reset&&window.stage109ResetFault==='readback'){window.stage109ResetFault=null;injectedReadback=true}
     if(reset&&window.stage109ResetFault==='abortAfter'){window.stage109ResetFault=null;window.stage109LastTx?.abort()}
     if(tracked)stage105Audit.writeCalls.push({key:k,formal,reset,done:true});
     return out;
   };
   Storage.prototype.getItem=function(k){if(k===key&&injectedReadback){injectedReadback=false;return 'injected readback mismatch';}return nativeGet.apply(this,arguments)};
   const Native=window.Worker;
   window.Worker=class extends Native{constructor(...a){if(window.stage109WorkerFault)throw new Error('injected Worker constructor failure');super(...a);window.stage109Worker=this;stage105Audit.created++;this.addEventListener('message',e=>stage105Audit.responses.push(e.data))}terminate(){stage105Audit.terminated++;return super.terminate()}postMessage(m,...a){stage105Audit.requests.push(structuredClone(m));return super.postMessage(m,...a)}};
   window.addEventListener('DOMContentLoaded',()=>{const status=document.querySelector('#resetStatus');if(status)new MutationObserver(()=>{let saved;try{let r=JSON.parse(localStorage.getItem(key));saved={practice:r?.practice?.resetEpoch,exam:r?.exam?.resetEpoch}}catch{}stage105Audit.resetStatus.push({text:status.textContent,epochs:saved,writes:stage105Audit.writeCalls.filter(x=>x.reset&&x.done).length})}).observe(status,{childList:true,characterData:true,subtree:true});const screen=document.querySelector('#practiceScreen');new MutationObserver(rs=>{for(const r of rs)stage105Audit.states.push({attribute:r.attributeName,previous:r.oldValue,current:screen.getAttribute(r.attributeName),time:performance.now(),total:document.querySelector('#examElapsedDisplay').textContent,row:document.querySelector('#rowTimerDisplay').textContent,lp:document.querySelector('#examLP').getAttribute('aria-label'),tp:document.querySelector('#examTP').getAttribute('aria-label')})}).observe(screen,{attributes:true,attributeOldValue:true,attributeFilter:['data-exam-state','data-generation-state']})});
 },{id,member,raw,faultNotice,controlled,wallTime,idbFault});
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
 browser=await chromium.launch({headless:true,args:['--no-sandbox'],...(exe?{executablePath:exe}:{})});report.browser=browser.version();
 const allIds=['112101','112102','112103','112104','112201','112202','112203','112204'],counts={112101:10,112102:10,112103:8,112104:6,112201:10,112202:8,112203:6,112204:6};
 const id='112202',originalDate='2026-12-20T00:00:00Z',badgeDate='2026-12-20';
 const obj=async(p,m=id)=>JSON.parse(await read(p,m)),allRaw=p=>p.evaluate(()=>Object.fromEntries(Object.keys(localStorage).sort().map(k=>[k,localStorage.getItem(k)])));
 const otherRaw=async(p,m=id)=>p.evaluate(k=>Object.fromEntries(Object.keys(localStorage).filter(x=>x!==k).sort().map(x=>[x,localStorage.getItem(x)])),examKey(m));
 const resetWrites=async p=>(await getAudit(p)).writeCalls.filter(x=>x.reset&&x.done).length;
 const resetAttempts=async p=>(await getAudit(p)).writeCalls.filter(x=>x.reset&&x.attempt).length;
 const menuReset=p=>p.locator('#resetOverlay'),confirm=p=>p.locator('#resetConfirmOverlay'),status=p=>p.locator('#resetStatus'),errorDialog=p=>p.locator('#learningSaveFailureDialog');
 const successRe=/初期化しました/;
 function richRecord(m=id,{stage=3,stars=40,clear=50}={}){
  const r=JSON.parse(record(m,{round:stage,stars,clear,notice:Object.fromEntries(schema.phasesFor(m).filter(x=>x!=='early').map(x=>[x,true]))}));
  const sById={112101:2,112102:1,112103:1,112104:2,112201:1,112202:2,112203:1,112204:1};const S=sById[m],total=(stage-1)*100+stars;if(total>=100*S)r.badges.learning={earnedAt:originalDate,starCount:100*S};if(total>=100*S+(500-100*S)/2)r.badges.proficiency={earnedAt:originalDate,starCount:100*S+(500-100*S)/2};
  const phases=schema.phasesFor(m);for(let i=0;i<phases.length;i++)Object.assign(r.exam.phases[phases[i]],{examCount:10,clearCount:5,noMistakeClearCount:3,totalCorrect:5*counts[m]+2,bestTime:123456,lastExamAt:originalDate,currentConsecutiveCorrectCount:i===phases.length-1?counts[m]:0,consecutiveCorrectRecord:counts[m]});
  Object.assign(r.exam.summary,{currentConsecutiveCorrectCount:counts[m],consecutiveCorrectRecord:counts[m]+1});r.exam.lastUpdated=originalDate;
  r.exam.history={examId:'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa',examDate:originalDate,phase:phases.at(-1),elapsedMs:123456,result:'clear',correctCount:counts[m],incorrectCount:0,rowTimeoutCount:0,noMistakeQuestionCount:counts[m],configVersion:'old-fixture',generationVersion:1,seed:'historical-fixture',questionIdentities:Array.from({length:counts[m]},(_,i)=>'historic-'+i),questions:Array.from({length:counts[m]},(_,i)=>({question:{number:i+1,id:'0',terms:[[i+1,1],[2,1]],ops:['+'],answer:[i+3,1],attrs:{display:'old'}},answers:[{kind:'judge',value:String(i+3),result:'correct',stage:2}],started:true,finalCorrect:true})),consecutiveCorrectCount:counts[m],newBestTime:false,newStreak:false};
  const sums=[10*phases.length,5*phases.length,3*phases.length];r.examBadges=Object.fromEntries(['attempt','clear','perfect'].map((k,i)=>[k,[10,50,100].map(t=>sums[i]>=t?badgeDate:null)]));
  r.futureExtension={keep:['unknown',27]};r.practice.futurePractice='keep-practice';r.round.futureRound={v:1};r.exam.futureExam='keep-exam';
  const raw=JSON.stringify(r),v=schema.inspect(raw,{materialId:m,generationVersion:1,problemSetId:'isolated-worker-fixture'});assert.equal(v.practice.writable,true,JSON.stringify(v.issues));assert.equal(v.exam.writable,true,JSON.stringify(v.issues));assert.equal(v.exam.historyValid,true,JSON.stringify(v.issues));return raw
 }
 async function teacher(c,base,options={}){return setup(c,base,{id,member:'9999',raw:richRecord(id),...options})}
 async function openReset(p){await p.locator('#versionLabel').click();await p.locator('#appInfoCreator').click();await menuReset(p).waitFor({state:'visible'})}
 async function askReset(p,scope){await p.locator('[data-reset-scope="'+scope+'"]').click();await confirm(p).waitFor({state:'visible'});const target=await p.locator('#resetConfirmTarget').innerText(),material=new URL(p.url()).searchParams.get('material');assert.match(target,new RegExp(material));assert.match(target,scope==='practice'?/問題演習の記録/:/検定の記録/);assert.match(target,/保持する記録/);assert.match(target,/他教材、メンバー情報、共通設定/);assert.equal(await p.evaluate(()=>document.activeElement?.id),'resetCancel')}
 async function executeReset(p){await p.locator('#resetExecute').click()}
 async function awaitSuccess(p){await p.waitForFunction(()=>/初期化しました/.test(document.querySelector('#resetStatus')?.textContent||''),null,{timeout:15000});await confirm(p).waitFor({state:'hidden'})}
 async function awaitFailure(p){await p.waitForFunction(()=>document.querySelector('#learningSaveFailureDialog')||document.querySelector('#generationFailureDialog')||/失敗|できません|保護|取り消|停止|再確認|中止|ほかのタブ|1つのタブ/.test(document.querySelector('#resetStatus')?.textContent||''),null,{timeout:12000});assert.doesNotMatch(await status(p).innerText(),successRe)}
 async function closeReset(p){if(await menuReset(p).isVisible())await p.locator('#resetClose').click();if(await p.locator('#appInfoOverlay').isVisible())await p.keyboard.press('Escape')}
 function checkPracticeReset(before,after,m=id){
   assert.equal(after.schemaVersion,2);assert.match(after.practice.resetEpoch,/^[0-9a-f]{32}$/);assert.notEqual(after.practice.resetEpoch,before.practice?.resetEpoch);assert.notEqual(after.practice.resetEpoch,before.exam?.resetEpoch);
   assert.deepEqual(after.exam,before.exam);assert.deepEqual(after.examBadges,before.examBadges);assert.deepEqual(after.futureExtension,before.futureExtension);assert.ok(Object.values(after.examPhaseNotice).every(x=>x===false));
   assert.deepEqual(after.badges,{learning:null,proficiency:null,mastery:null});assert.equal(after.practice.totalCorrect,0);assert.equal(after.practice.totalIncorrect,0);assert.deepEqual(after.practice.problems,{});assert.equal(after.round.roundRecords.length,0);const r=after.round.currentRound;assert.equal(r.roundNumber,1);assert.equal(r.questionOrder.length,100);assert.equal(Object.keys(r.questions).length,100);assert.deepEqual(r.progress,{});assert.equal(r.currentQuestionIndex,0);assert.equal(r.noMissClearCount,0);assert.equal(r.clearCount,0);assert.equal(r.generationVersion,1);assert.equal(r.problemSetId,'isolated-worker-fixture');
   for(let i=0;i<100;i++){let q=r.questions[r.questionOrder[i]];assert.equal(q.number,i+1);assert.deepEqual(q.terms,[[i+1,1],[2,1]]);assert.deepEqual(q.answer,[i+3,1]);}
 }
 function checkExamReset(before,after,m=id){
   assert.equal(after.schemaVersion,2);assert.equal(after.exam.schemaVersion,2);assert.match(after.exam.resetEpoch,/^[0-9a-f]{32}$/);assert.notEqual(after.exam.resetEpoch,before.exam?.resetEpoch);assert.notEqual(after.exam.resetEpoch,before.practice?.resetEpoch);
   assert.deepEqual(after.practice,before.practice);assert.deepEqual(after.round,before.round);assert.deepEqual(after.badges,before.badges);assert.deepEqual(after.futureExtension,before.futureExtension);assert.ok(Object.values(after.examPhaseNotice).every(x=>x===false));assert.deepEqual(after.examBadges,{attempt:[null,null,null],clear:[null,null,null],perfect:[null,null,null]});
   assert.deepEqual(Object.keys(after.exam.phases),schema.phasesFor(m));for(const x of Object.values(after.exam.phases))assert.deepEqual(x,{examCount:0,clearCount:0,noMistakeClearCount:0,totalCorrect:0,bestTime:null,lastExamAt:null,currentConsecutiveCorrectCount:0,consecutiveCorrectRecord:0});assert.deepEqual(after.exam.summary,{currentConsecutiveCorrectCount:0,consecutiveCorrectRecord:0});assert.equal(after.exam.history,null);assert.equal(after.exam.lastUpdated,null)
 }
 async function assertConfirmedOnce(p,after,scope){assert.equal(await resetWrites(p),1);const a=await getAudit(p);const last=a.resetStatus.filter(x=>successRe.test(x.text)).at(-1);assert.ok(last);assert.equal(last.writes,1);assert.equal(last.epochs[scope],after[scope].resetEpoch);return {writes:last.writes,epoch:last.epochs[scope]}}
 await test('teacher actual entry, target labels and protection, cancel mouse/Escape/Backspace before execution','native UI read-only cancellation',()=>withContext(browser,async c=>{
  const p=await teacher(c,base);let raw=await allRaw(p);await openReset(p);assert.match(await p.locator('#resetMaterialLabel').innerText(),/112202/);
  for(const [scope,regex,key] of [['practice',/演習/,'mouse'],['exam',/検定/,'Escape'],['practice',/演習/,'Backspace']]){await askReset(p,scope);let t=await p.locator('#resetConfirmTarget').innerText();assert.match(t,regex);assert.match(t,/バッジ/);if(key==='mouse')await p.locator('#resetCancel').click();else await p.keyboard.press(key);await confirm(p).waitFor({state:'hidden'});assert.deepEqual(await allRaw(p),raw);assert.equal(await resetWrites(p),0)}
  await closeReset(p);assert.deepEqual(await allRaw(p),raw);assert.equal((await getAudit(p)).created,0);return 'cancel no mutation'
 }));
 for(const member of ['1111','6113'])await test('ordinary member '+member+' cannot open teacher reset or dispatch hidden execution','native actual UI role protection',()=>withContext(browser,async c=>{
  const m='112101',p=await setup(c,base,{id:m,member,raw:richRecord(m)});let b=await allRaw(p);await p.locator('#versionLabel').click();await p.locator('#appInfoCreator').click();assert.equal(await menuReset(p).isVisible(),false);await p.locator('[data-reset-scope="exam"]').dispatchEvent('click');await p.locator('#resetExecute').dispatchEvent('click');assert.equal(await confirm(p).isVisible(),false);assert.deepEqual(await allRaw(p),b);assert.equal(await resetWrites(p),0);return member
 }));
 await test('teacher identity changes while confirming, execution refused and raw remains exact','native changed member same-tab',()=>withContext(browser,async c=>{
  const p=await teacher(c,base);await openReset(p);await askReset(p,'exam');let b=await read(p,id);await p.evaluate(()=>localStorage.setItem('mathlab_number','0000'));await p.locator('#resetExecute').dispatchEvent('click');await p.waitForTimeout(250);assert.equal(await read(p,id),b);assert.equal(await resetWrites(p),0);assert.doesNotMatch(await status(p).innerText(),successRe);return 'invalid member refused'
 }));
 await test('practice reset actual Worker and independent validation, one candidate write, success only after confirmed epoch','native teacher UI Worker+IDB',()=>withContext(browser,async c=>{
  const p=await teacher(c,base);let before=await obj(p),others=await otherRaw(p);await openReset(p);await askReset(p,'practice');await executeReset(p);await awaitSuccess(p);const a=await obj(p);checkPracticeReset(before,a);assert.deepEqual(await otherRaw(p),others);const audit=await getAudit(p);assert.equal(audit.created,1);assert.equal(audit.terminated,1);const req=audit.requests[0].request;assert.equal(req.mode,'practice');assert.equal(req.phase,1);assert.equal(req.count,100);assert.deepEqual(req.previous,[]);assert.equal(req.material,id);assert.match(req.seed,/practice/);assert.equal(a.round.currentRound.seed,req.seed);return {...await assertConfirmedOnce(p,a,'practice'),request:req}
 }));
 await test('exam reset all 3 periods/statistics/9 badges/detail and flags; practice/other keys unchanged, no Worker','native teacher UI IDB',()=>withContext(browser,async c=>{
  const p=await teacher(c,base);let b=await obj(p),other=await otherRaw(p);await openReset(p);await askReset(p,'exam');await executeReset(p);await awaitSuccess(p);let a=await obj(p);checkExamReset(b,a);assert.deepEqual(await otherRaw(p),other);assert.equal((await getAudit(p)).created,0);await assertConfirmedOnce(p,a,'exam');const raw=await read(p,id);await closeReset(p);await menu(p);await p.locator('#examTeacherPhaseDialog [data-exam-phase="late"]').click();await p.locator('#examPhaseNoticeDialog').waitFor({state:'visible'});assert.equal(await read(p,id),raw);await p.locator('#examPhaseNoticeCancel').click();assert.equal(await read(p,id),raw);return {epoch:a.exam.resetEpoch,notice:'late reappears'}
 }));
 await test('deliberately slower than exam 3s still valid practice S1 reset; no early write or success','native Worker real time (no exam deadline)',()=>withContext(browser,async c=>{
  const p=await teacher(c,base,{scenario:'resetBeyondExamLimit'}),b=await read(p,id);await openReset(p);await askReset(p,'practice');const start=Date.now();await executeReset(p);await p.waitForFunction(()=>stage105Audit.created===1);await p.waitForTimeout(3100);assert.equal(await read(p,id),b);assert.doesNotMatch(await status(p).innerText(),successRe);await awaitSuccess(p);assert.ok(Date.now()-start>=3200);const a=await obj(p);checkPracticeReset(JSON.parse(b),a);return {elapsed:Date.now()-start,...await assertConfirmedOnce(p,a,'practice')}
 }));
 for(const scenario of ['resetThrown','resetValidatorReject','resetValidatorThrow','badMath','badCount','badDuplicate','genFail'])await test('failed reset generation/independent verification '+scenario+' preserves complete raw','native actual Worker failure fixture',()=>withContext(browser,async c=>{
  const p=await teacher(c,base,{scenario});let b=await allRaw(p);await openReset(p);await askReset(p,'practice');await executeReset(p);await awaitFailure(p);assert.deepEqual(await allRaw(p),b);assert.equal(await resetWrites(p),0);assert.equal((await getAudit(p)).created,1);assert.equal((await getAudit(p)).terminated,1);return scenario
 }));
 await test('never-ending generation explicitly cancelled; no late commit or automatic 3s exam timeout','native Worker cancellation',()=>withContext(browser,async c=>{
  const p=await teacher(c,base,{scenario:'resetNever'});let b=await allRaw(p);await openReset(p);await askReset(p,'practice');await executeReset(p);await p.waitForFunction(()=>stage105Audit.created===1);await p.waitForTimeout(3100);assert.equal(await read(p,id),b[examKey(id)]);assert.equal(await confirm(p).isVisible(),true);await p.locator('#resetCancel').click();await confirm(p).waitFor({state:'hidden'});assert.equal((await getAudit(p)).terminated,1);await p.waitForTimeout(250);assert.deepEqual(await allRaw(p),b);assert.equal(await resetWrites(p),0);return 'manual cancellation'
 }));
 await test('cancel slow generation then separate exam reset; stale S1 response cannot overwrite','native Worker old response disposal',()=>withContext(browser,async c=>{
  const p=await teacher(c,base,{scenario:'resetSlow'}),b=await obj(p);await openReset(p);await askReset(p,'practice');await executeReset(p);await p.waitForFunction(()=>stage105Audit.created===1);await p.locator('#resetCancel').click();await confirm(p).waitFor({state:'hidden'});await askReset(p,'exam');await executeReset(p);await awaitSuccess(p);const a=await obj(p);checkExamReset(b,a);await p.waitForTimeout(800);assert.deepEqual(await obj(p),a);assert.equal(await resetWrites(p),1);return 'stale S1 safely disposed'
 }));
 await test('Worker constructor unsupported and active messageerror safely fail without mutation','native injected Worker faults',()=>withContext(browser,async c=>{
  const p=await teacher(c,base);let b=await allRaw(p);await openReset(p);await askReset(p,'practice');await p.evaluate(()=>stage109WorkerFault=true);await executeReset(p);await awaitFailure(p);assert.deepEqual(await allRaw(p),b);assert.equal(await resetWrites(p),0);return 'constructor unsupported'
 }));
 await test('messageerror from active-reset Worker stops and never writes','native injected Worker messageerror',()=>withContext(browser,async c=>{
  const p=await teacher(c,base,{scenario:'resetNever'});let b=await allRaw(p);await openReset(p);await askReset(p,'practice');await executeReset(p);await p.waitForFunction(()=>!!window.stage109Worker);await p.evaluate(()=>stage109Worker.dispatchEvent(new Event('messageerror')));await awaitFailure(p);assert.deepEqual(await allRaw(p),b);assert.equal(await resetWrites(p),0);return 'messageerror stopped'
 }));
 await test('double click / Enter during in-flight generation permits exactly one Worker and one epoch','native teacher UI replay prevention',()=>withContext(browser,async c=>{
  const p=await teacher(c,base,{scenario:'resetSlow'});let b=await obj(p);await openReset(p);await askReset(p,'practice');await p.locator('#resetExecute').dblclick();await p.locator('#resetExecute').dispatchEvent('click');await p.keyboard.press('Enter');await awaitSuccess(p);let a=await obj(p);checkPracticeReset(b,a);assert.equal((await getAudit(p)).created,1);return await assertConfirmedOnce(p,a,'practice')
 }));
 await test('Enter during generating ignored; explicit Backspace cancels, no duplicate reset or save','native keyboard cancellation',()=>withContext(browser,async c=>{
  const p=await teacher(c,base,{scenario:'resetNever'}),b=await allRaw(p);await openReset(p);await askReset(p,'practice');await executeReset(p);await p.waitForFunction(()=>stage105Audit.created===1);assert.equal(await p.evaluate(()=>document.activeElement.id),'resetCancel');await p.keyboard.press('Enter');assert.equal(await confirm(p).isVisible(),true);assert.equal((await getAudit(p)).terminated,0);await p.keyboard.press('Backspace');await confirm(p).waitFor({state:'hidden'});assert.equal((await getAudit(p)).created,1);assert.equal((await getAudit(p)).terminated,1);assert.deepEqual(await allRaw(p),b);assert.equal(await resetWrites(p),0);return 'Enter ignored, explicit Backspace cancels'
 }));
 await test('raw changed during S1 generation, old snapshot refuses commit and new external bytes preserved','native external noncooperating writer',()=>withContext(browser,async c=>{
  const p=await teacher(c,base,{scenario:'resetSlow'});let b=await obj(p);await openReset(p);await askReset(p,'practice');await executeReset(p);await p.waitForFunction(()=>stage105Audit.created===1);b.futureExtension.keep.push('external update');let raw=JSON.stringify(b),peer=await c.newPage();await peer.goto(base+'/fx/fast/blank.html');await peer.evaluate(({k,raw})=>localStorage.setItem(k,raw),{k:examKey(id),raw});await awaitFailure(p);assert.equal(await read(p,id),raw);assert.equal(await resetWrites(p),0);return 'snapshot conflict'
 }));
 await test('member changes during generation, no stale S1 acceptance after worker resolution','native identity mutation',()=>withContext(browser,async c=>{
  const p=await teacher(c,base,{scenario:'resetSlow'}),b=await read(p,id);await openReset(p);await askReset(p,'practice');await executeReset(p);await p.waitForFunction(()=>stage105Audit.created===1);await p.evaluate(()=>localStorage.setItem('mathlab_number','1111'));await p.waitForTimeout(900);assert.equal(await read(p,id),b);assert.equal(await resetWrites(p),0);assert.doesNotMatch(await status(p).innerText(),successRe);return 'role recheck'
 }));
 await test('reload during pending generation discards candidate; no later write or automatic restart','native page disposal',()=>withContext(browser,async c=>{
  const p=await teacher(c,base,{scenario:'resetNever'}),b=await allRaw(p);await openReset(p);await askReset(p,'practice');await executeReset(p);await p.waitForFunction(()=>stage105Audit.created===1);await p.reload({waitUntil:'domcontentloaded'});await p.waitForFunction(()=>document.querySelector('#stage')?.style.visibility==='visible');assert.deepEqual(await allRaw(p),b);assert.equal(await resetWrites(p),0);assert.equal((await getAudit(p)).created,0);assert.equal(await menuReset(p).isVisible(),false);return 'no reload reset'
 }));
 for(const scope of ['practice','exam'])await test('quota during '+scope+' reset preserves raw and no confirmed success','native injected LocalStorage quota',()=>withContext(browser,async c=>{
  const p=await teacher(c,base),b=await allRaw(p);await openReset(p);await askReset(p,scope);await p.evaluate(()=>stage109ResetFault='quota');await executeReset(p);await awaitFailure(p);assert.deepEqual(await allRaw(p),b);assert.equal(await resetWrites(p),0);assert.equal(await resetAttempts(p),1);return scope
 }));
 for(const fault of ['readback','abortAfter'])await test('uncertain '+fault+' after reset write: no success until explicit receipt, no second epoch/write','native IDB/LS injected uncertain confirmation',()=>withContext(browser,async c=>{
  const p=await teacher(c,base),before=await obj(p),other=await otherRaw(p);await openReset(p);await askReset(p,'exam');await p.evaluate(fault=>stage109ResetFault=fault,fault);await executeReset(p);await awaitFailure(p);let a=await obj(p);checkExamReset(before,a);assert.equal(await resetWrites(p),1);assert.doesNotMatch(await status(p).innerText(),successRe);assert.deepEqual(await otherRaw(p),other);
  let raw=await read(p,id);const confirmReceipt=p.getByRole('button',{name:/保存結果を再確認|保存環境を再確認/});await confirmReceipt.click();await p.waitForFunction(()=>/初期化しました/.test(document.querySelector('#resetStatus')?.textContent||'')&&/初期化の保存済み結果を確認しました/.test(document.querySelector('#learningSaveFailureDialog')?.textContent||''),null,{timeout:10000});assert.equal(await read(p,id),raw);assert.equal(await resetWrites(p),1);await p.reload({waitUntil:'domcontentloaded'});await p.waitForFunction(()=>document.querySelector('#stage')?.style.visibility==='visible');assert.equal(await read(p,id),raw);assert.equal(await resetWrites(p),0);return {fault,epoch:a.exam.resetEpoch}
 }));
 for(const fault of ['unavailable','open','blocked'])await test('IDB '+fault+' blocks teacher reset with existing raw unchanged','native test-only IDB initialization fault',()=>withContext(browser,async c=>{
  const p=await teacher(c,base,{idbFault:fault}),b=await allRaw(p);await p.locator('#versionLabel').click();await p.locator('#appInfoCreator').click();if(await menuReset(p).isVisible()){await p.locator('[data-reset-scope="exam"]').dispatchEvent('click');if(await confirm(p).isVisible())await p.locator('#resetExecute').dispatchEvent('click')};await p.waitForTimeout(500);assert.deepEqual(await allRaw(p),b);assert.equal(await resetWrites(p),0);assert.doesNotMatch(await status(p).innerText(),successRe);return fault
 }));
 await test('IDB transaction creation failure during reset refuses without write','native injected transaction failure',()=>withContext(browser,async c=>{
  const p=await teacher(c,base),b=await allRaw(p);await openReset(p);await askReset(p,'exam');await p.evaluate(()=>stage109TxFault=true);await executeReset(p);await awaitFailure(p);assert.deepEqual(await allRaw(p),b);assert.equal(await resetWrites(p),0);return 'transaction unavailable'
 }));
 await test('native IDB gate contention past deadline never writes late reset','native real IndexedDB readwrite contention',()=>withContext(browser,async c=>{
  const p=await teacher(c,base),b=await allRaw(p);await openReset(p);await askReset(p,'exam');const peer=await c.newPage();await peer.goto(base+'/fx/fast/blank.html');await peer.evaluate(()=>new Promise((resolve,reject)=>{const req=indexedDB.open('mathlab-write-guard',1);req.onerror=()=>reject(req.error);req.onsuccess=()=>{const db=req.result,t=db.transaction('gate','readwrite'),start=performance.now();window.testHoldDone=false;t.oncomplete=t.onabort=()=>{window.testHoldDone=true;db.close()};let seen=false;const tick=()=>{const q=t.objectStore('gate').get('hold');q.onsuccess=()=>{if(!seen){seen=true;resolve(true)}if(performance.now()-start<2200)tick()}};tick()}}));await executeReset(p);await awaitFailure(p);await peer.waitForFunction(()=>window.testHoldDone,null,{timeout:5000});await p.waitForTimeout(250);assert.deepEqual(await allRaw(p),b);assert.equal(await resetWrites(p),0);return 'native contention timed out'
 }));
 async function holdGate(peer,ms){return peer.evaluate(ms=>new Promise((resolve,reject)=>{const req=indexedDB.open('mathlab-write-guard',1);req.onerror=()=>reject(req.error);req.onsuccess=()=>{const db=req.result,t=db.transaction('gate','readwrite'),start=performance.now();window.testHoldDone=false;t.oncomplete=t.onabort=()=>{window.testHoldDone=true;db.close()};let seen=false;const tick=()=>{const q=t.objectStore('gate').get('hold-stage109');q.onsuccess=()=>{if(!seen){seen=true;resolve(true)}if(performance.now()-start<ms)tick()}};tick()}}),ms)}
 for(const event of ['memberRestore','pagehide'])await test('native commit waiting then '+event+' invalidates operation even if member restored','native actual IDB queue plus event injection',()=>withContext(browser,async c=>{
  const p=await teacher(c,base),b=await read(p,id);await openReset(p);await askReset(p,'exam');const peer=await c.newPage();await peer.goto(base+'/fx/fast/blank.html');await holdGate(peer,950);await executeReset(p);await p.waitForTimeout(80);
  if(event==='memberRestore'){await peer.evaluate(()=>localStorage.setItem('mathlab_number','1111'));await p.waitForTimeout(80);await peer.evaluate(()=>localStorage.setItem('mathlab_number','9999'))}else await p.evaluate(()=>dispatchEvent(new PageTransitionEvent('pagehide',{persisted:true})));
  await peer.waitForFunction(()=>window.testHoldDone,null,{timeout:5000});await p.waitForTimeout(350);assert.equal(await read(p,id),b);assert.equal(await resetWrites(p),0);assert.doesNotMatch(await status(p).innerText(),successRe);return event
 }));
 await test('cooperating second tab conflicts with resetting teacher, no writes either tab','native BroadcastChannel+IDB',()=>withContext(browser,async c=>{
  const p=await teacher(c,base),b=await allRaw(p);await openReset(p);await askReset(p,'exam');const peer=await c.newPage();await peer.goto(base+'/fx/fast/blank.html');await peer.addScriptTag({url:base+'/fx/fast/mathlab_storage_gate.js'});const r=await peer.evaluate(async()=>{window.peerGate=MathLabStorageGate.create();return peerGate.ready()});assert.equal(r.ok,false);await p.locator('#resetExecute').dispatchEvent('click');await p.waitForTimeout(500);assert.deepEqual(await allRaw(p),b);assert.equal(await resetWrites(p),0);assert.doesNotMatch(await status(p).innerText(),successRe);return r.code
 }));
 await test('older pending normal result cannot resurrect after separately verified reset epoch is present','native actual two isolated teacher UIs and external replacement simulation',async()=>{
  const original=richRecord(id),c1=await browser.newContext({viewport:{width:960,height:640}}),c2=await browser.newContext({viewport:{width:960,height:640}});try{
   const p=await teacher(c1,base,{raw:original,controlled:true});await active(p,{teacherPhase:'early'});await p.evaluate(()=>stage107Fault='quota');await setOffset(p,300001);await p.locator('#examResultSaveFailureDialog').waitFor({state:'visible'});assert.equal(await read(p,id),original);
   // While a formal result is pending, hidden reset controls cannot be used.
   await p.locator('#appInfoCreator').dispatchEvent('click');assert.equal(await menuReset(p).isVisible(),false);
   const other=await teacher(c2,base,{raw:original});await openReset(other);await askReset(other,'exam');await executeReset(other);await awaitSuccess(other);let next=await read(other,id);checkExamReset(JSON.parse(original),JSON.parse(next));
   const peer=await c1.newPage();await peer.goto(base+'/fx/fast/blank.html');await peer.evaluate(({k,raw})=>localStorage.setItem(k,raw),{k:examKey(id),raw:next});await p.locator('#examResultSaveRetry').click();await p.waitForTimeout(300);assert.equal(await read(p,id),next);assert.equal(await p.locator('#examResultDialog').count(),0);assert.equal((await getAudit(p)).writeCalls.filter(x=>x.formal&&x.done).length,0);return {oldEpoch:JSON.parse(original).exam.resetEpoch,newEpoch:JSON.parse(next).exam.resetEpoch}
  }finally{await c1.close();await c2.close()}
 });
 for(const scope of ['practice','exam'])await test('old target '+scope+' reset upgrades only that activity, preserves opposite v2 and unknown raw','native mixed-format actual teacher UI',()=>withContext(browser,async c=>{
  const b=JSON.parse(richRecord(id));if(scope==='practice'){delete b.practice.resetEpoch;b.round.currentRound.generationVersion=0;}else{b.exam={summary:{examCount:42},history:{legacy:'protected'},custom:'legacy-exam'};b.examBadges={attempt:{sigma1:{earnedDate:badgeDate}},clear:{},perfect:{}};}
  const p=await teacher(c,base,{raw:JSON.stringify(b)});let before=await obj(p);await openReset(p);await askReset(p,scope);await executeReset(p);await awaitSuccess(p);let a=await obj(p);if(scope==='practice')checkPracticeReset(before,a);else checkExamReset(before,a);return await assertConfirmedOnce(p,a,scope)
 }));
 for(const scope of ['practice','exam'])await test('new target '+scope+' reset preserves untouched old opposite activity','native mixed-format actual teacher UI',()=>withContext(browser,async c=>{
  const b=JSON.parse(richRecord(id));if(scope==='exam'){delete b.practice.resetEpoch;b.round.currentRound.generationVersion=0;}else{b.exam={summary:{examCount:42},history:{legacy:'protected'},custom:'legacy-exam'};b.examBadges={attempt:{sigma1:{earnedDate:badgeDate}},clear:{},perfect:{}};}
  const p=await teacher(c,base,{raw:JSON.stringify(b)});let before=await obj(p);await openReset(p);await askReset(p,scope);await executeReset(p);await awaitSuccess(p);let a=await obj(p);if(scope==='practice')checkPracticeReset(before,a);else checkExamReset(before,a);return await assertConfirmedOnce(p,a,scope)
 }));
 await test('both old activities: teacher resets practice then exam separately, no implicit conversion','native old envelope actual teacher UI',()=>withContext(browser,async c=>{
  const b=JSON.parse(richRecord(id));delete b.schemaVersion;delete b.practice.resetEpoch;b.round.currentRound.generationVersion=0;b.exam={summary:{examCount:42},history:{legacy:'old'},custom:'old-exam'};b.examBadges={attempt:{sigma1:{earnedDate:badgeDate}},clear:{},perfect:{}};
  const p=await teacher(c,base,{raw:JSON.stringify(b)});let before=await obj(p);await openReset(p);await askReset(p,'practice');await executeReset(p);await awaitSuccess(p);let a=await obj(p);checkPracticeReset(before,a);assert.equal(schema.inspect(JSON.stringify(a),{materialId:id}).exam.writable,false);await askReset(p,'exam');await executeReset(p);await awaitSuccess(p);let final=await obj(p);checkExamReset(a,final);assert.equal(await resetWrites(p),2);assert.equal(schema.inspect(JSON.stringify(final),{materialId:id,generationVersion:1,problemSetId:'isolated-worker-fixture'}).exam.writable,true);return 'independent migration'
 }));
 for(const m of allIds)await test('both independently reset actual UI and metadata for '+m,'native synthetic material each activity',()=>withContext(browser,async c=>{
  const p=await teacher(c,base,{id:m,raw:richRecord(m)});let b=await obj(p,m),other=await otherRaw(p,m);await openReset(p);await askReset(p,'exam');await executeReset(p);await awaitSuccess(p);let a=await obj(p,m);checkExamReset(b,a,m);await askReset(p,'practice');await executeReset(p);await awaitSuccess(p);let d=await obj(p,m);checkPracticeReset(a,d,m);assert.equal(await resetWrites(p),2);assert.equal((await getAudit(p)).created,1);assert.deepEqual(await otherRaw(p,m),other);return {material:m,exam:d.exam.resetEpoch,practice:d.practice.resetEpoch}
 }));
 for(const [label,raw] of [['invalid JSON','not-json'],['null','null'],['array','[]'],['unknown version',JSON.stringify({...JSON.parse(richRecord(id)),schemaVersion:99})],['inseparable activity',JSON.stringify({...JSON.parse(richRecord(id)),practice:'unseparable'})]])await test('unsafe record '+label+' neither activity can reset raw','native abnormal raw safety',()=>withContext(browser,async c=>{
  const p=await teacher(c,base,{raw});let b=await allRaw(p);if(await errorDialog(p).isVisible()){assert.match(await errorDialog(p).innerText(),/保護|確認|読み取れ/);await errorDialog(p).getByRole('button',{name:'閉じる',exact:true}).click()}await openReset(p);for(const scope of ['practice','exam']){await p.locator('[data-reset-scope="'+scope+'"]').dispatchEvent('click');if(await confirm(p).isVisible()){await p.locator('#resetExecute').dispatchEvent('click');await p.waitForTimeout(150)}assert.deepEqual(await allRaw(p),b);assert.equal(await resetWrites(p),0);assert.doesNotMatch(await status(p).innerText(),successRe);if(await errorDialog(p).isVisible()){const closer=errorDialog(p).getByRole('button',{name:'閉じる',exact:true});if(await closer.count())await closer.click()}if(await confirm(p).isVisible())await p.locator('#resetCancel').dispatchEvent('click')};return label
 }));
 for(const viewport of [{width:960,height:640},{width:1024,height:768}])await test('teacher confirmation keyboard/touch geometry and reset updates actual records/collection '+viewport.width,'native pointer/touch and keyboard actual UI',async()=>{
  const c=await browser.newContext({viewport,hasTouch:true});try{const p=await teacher(c,base);let b=await obj(p),other=await otherRaw(p);await p.locator('#versionLabel').tap();await p.locator('#appInfoCreator').tap();await menuReset(p).waitFor({state:'visible'});await p.locator('[data-reset-scope="exam"]').tap();await confirm(p).waitFor({state:'visible'});assert.equal(await p.evaluate(()=>document.activeElement.id),'resetCancel');
   const geometry=await confirm(p).evaluate(e=>{let panel=e.querySelector('.reset-confirm-panel'),stage=document.querySelector('#stage'),buttons=[...panel.querySelectorAll('button')].map(x=>x.getBoundingClientRect()),a=panel.getBoundingClientRect(),s=stage.getBoundingClientRect();return {panel:{w:a.width,h:a.height},inside:a.left>=s.left-.5&&a.right<=s.right+.5&&a.top>=s.top-.5&&a.bottom<=s.bottom+.5,buttons:buttons.every(r=>r.left>=a.left-.5&&r.right<=a.right+.5&&r.top>=a.top-.5&&r.bottom<=a.bottom+.5),separate:buttons[0].right<=buttons[1].left+.5}});assert.ok(geometry.inside&&geometry.buttons&&geometry.separate);
   await p.keyboard.press('ArrowRight');assert.equal(await p.evaluate(()=>document.activeElement.id),'resetExecute');await p.keyboard.press('Enter');await awaitSuccess(p);let a=await obj(p);checkExamReset(b,a);await closeReset(p);await p.locator('[data-menu="学習記録"]').click();await p.waitForFunction(()=>document.querySelector('#stage').dataset.view==='records');assert.equal(await p.locator('#recordAttempts').innerText(),'0回');assert.equal(await p.locator('#recordLatestResult').isDisabled(),true);assert.equal(await p.locator('#recordExamAttemptBadges .badge-earned').count(),0);assert.equal(await p.locator('#recordBadgeCards .record-badge-card.badge-earned').count(),1);assert.equal(await p.locator('#recordBadgeCards .record-badge-card.badge-earned').getAttribute('data-badge'),'learning');assert.deepEqual(a.badges.learning,b.badges.learning);let saved=await read(p,id);await p.goto(base+'/fx/fast/index.html',{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>document.querySelector('main')?.style.visibility==='visible');await p.locator('#collectionEntry').click();await p.waitForFunction(id=>document.querySelector('.collection-row[data-material-id="'+id+'"] .collection-summary-slot[data-series="practice"]')?.children.length===1,id);await p.locator('.collection-row[data-material-id="'+id+'"]').tap();await p.locator('#collectionDialog').waitFor({state:'visible'});await p.waitForFunction(()=>document.querySelectorAll('#collectionDialogDetail .collection-badge').length===12);assert.equal(await p.locator('#collectionDialogDetail .collection-badge[data-earned="true"]').count(),1);assert.equal(await p.locator('#collectionDialogDetail .collection-badge[data-series="practice"][data-earned="true"]').count(),1);assert.equal(await read(p,id),saved);assert.deepEqual(await otherRaw(p),other);return geometry
  }finally{await c.close()}
 });
 }catch(e){report.fatal=e.stack||String(e);console.error('FATAL',report.fatal)}
 finally{if(browser)await browser.close().catch(()=>{});if(server.listening)await new Promise(r=>server.close(r));report.passed=report.cases.filter(x=>x.pass).length;report.total=report.cases.length;if(output){fs.mkdirSync(path.dirname(path.resolve(output)),{recursive:true});fs.writeFileSync(output,JSON.stringify(report,null,2)+'\n')}console.log(JSON.stringify({browser:report.browser,passed:report.passed,total:report.total,fatal:report.fatal},null,2));if(report.fatal||report.passed!==report.total)process.exitCode=1}
})();
