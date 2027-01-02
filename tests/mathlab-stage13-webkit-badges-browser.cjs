#!/usr/bin/env node
'use strict';
/* Independent actual product HTML + actual Worker/controller/policy/runtime +
 * IDB/LocalStorage integration using only synthetic disposable fixtures.
 * No product code or real learner data is selected or modified by the suite. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http'),{createHash}=require('node:crypto'),{chromium,webkit}=require('playwright');
const root=path.resolve(__dirname,'../mathlab'),schema=require(path.join(root,'mathlab_storage_schema.js'));
const argv=process.argv.slice(2),arg=(n,d)=>{const i=argv.indexOf(n);return i<0?d:argv[i+1]};
const exe=arg('--executable',process.env.CHROMIUM_PATH||process.env.MATHLAB_CHROMIUM_EXECUTABLE),output=arg('--json',null);
const fixture=fs.readFileSync(path.join(__dirname,'fixtures/mathlab-generation-material.js'),'utf8'),adapter=fs.readFileSync(path.join(__dirname,'fixtures/mathlab-exam-runtime-adapter.js'),'utf8'),resultAdapter=fs.readFileSync(path.join(__dirname,'fixtures/mathlab-result-adapter.js'),'utf8');
let mathJaxDir;try{mathJaxDir=path.dirname(require.resolve('mathjax/es5/tex-chtml.js'))}catch{mathJaxDir=path.resolve(__dirname,'../../../mathlab-stage106/browser-ci/package/es5')}
const hash=b=>createHash('sha256').update(b).digest('hex');
const files=Object.fromEntries(fs.readdirSync(root).filter(n=>n==='index.html'||/^mathlab.*\.(js|html|css)$/.test(n)).map(n=>[n,fs.readFileSync(path.join(root,n))]));
const assetFiles=[];function assetWalk(dir){for(const x of fs.readdirSync(dir,{withFileTypes:true})){const f=path.join(dir,x.name);if(x.isDirectory())assetWalk(f);else if(/\.(png|svg)$/.test(x.name))assetFiles.push([path.relative(root,f),fs.readFileSync(f)])}}assetWalk(path.join(root,'images/badges'));
const report={scope:'WebKit18.4 independent actual SVG source and rendered-size test; original Chromium suite preserved. Actual product HTML and common files, native browser Worker/IndexedDB/LocalStorage; isolated synthetic adapters and records. Real-clock vs injected clock cases marked. No product material generation/physical device acceptance.',artifacts:Object.fromEntries([...Object.entries(files),['mathlab-generation-material.js',fixture],['mathlab-exam-runtime-adapter.js',adapter],['mathlab-result-adapter.js',resultAdapter],...assetFiles].map(([n,b])=>[n,hash(b)])),browser:null,cases:[],fatal:null};
const allowed=new Set(['fast','slowgen','timeoutgen','valFail','legacy','oldView']);
const server=http.createServer((req,res)=>{
 const url=new URL(req.url,'http://localhost'),m=url.pathname.match(/^\/fx\/([A-Za-z]+)\/(.+)$/);if(!m||!allowed.has(m[1]))return res.writeHead(404).end();
 const [_,scenario,file]=m;if(file==='blank.html'){res.setHeader('content-type','text/html');return res.end('<!doctype html><title>isolated external writer</title>')}const material=file.match(/^(112\d{3})_mathlab\.js$/);
 if(material&&scenario!=='legacy'){
  res.setHeader('content-type','text/javascript');return res.end('globalThis.__fixtureId='+JSON.stringify(material[1])+';globalThis.__fixtureScenario='+JSON.stringify(scenario)+';'+fixture+'\n'+adapter+'\n'+resultAdapter)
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
async function withContext(browser,fn){let c=await browser.newContext({viewport:{width:960,height:640}});try{return await fn(c)}catch(e){const diagnostics=[];for(const p of c.pages())try{diagnostics.push(await p.evaluate(()=>({url:location.href,view:document.querySelector('#stage')?.dataset.view,exam:document.querySelector('#practiceScreen')?.dataset.examState,dialogs:[...document.querySelectorAll('dialog[open]')].map(d=>({id:d.id,text:d.textContent})),raw:Object.fromEntries(Object.keys(localStorage).filter(k=>k.startsWith('mathlab_test_')).map(k=>{try{let r=JSON.parse(localStorage.getItem(k));return [k,{history:r.exam?.history,phases:r.exam?.phases,summary:r.exam?.summary,practice:r.practice?.totalCorrect}]}catch{return[k,'sentinel']}})),judgments:window.stage105Audit?.judgments?.slice(-5),writes:window.stage105Audit?.writeCalls,events:window.stage105Audit?.states?.slice(-5)})))}catch(err){diagnostics.push(String(err))}for(let i=0;i<diagnostics.length;i++)if(diagnostics[i]&&typeof diagnostics[i]==='object')diagnostics[i].console=c.pages()[i]?.__console?.slice(-15);e.diagnostics=diagnostics;console.error('DIAGNOSTICS',JSON.stringify(diagnostics));throw e}finally{await c.close()}}
async function setup(c,base,{id='112101',member='1111',raw=record(id),scenario='fast',faultNotice=false,controlled=false,failImages=false,wallTime=null,mathJax=false}={}){
 const p=await c.newPage();p.setDefaultTimeout(10000);p.__console=[];p.on('console',msg=>{if(['error','warning'].includes(msg.type()))p.__console.push(msg.text())});p.on('pageerror',err=>p.__console.push(err.stack||String(err)));
 await c.route('**/*',r=>{const url=r.request().url();if(url.startsWith(base)){if(failImages&&url.includes('/images/badges/'))return r.abort();return r.continue()}const prefix='https://cdn.jsdelivr.net/npm/mathjax@3/es5/';if(mathJax&&url.startsWith(prefix)){const f=path.resolve(mathJaxDir,url.slice(prefix.length).split('?')[0]);return fs.existsSync(f)?r.fulfill({path:f,headers:{'access-control-allow-origin':'*','content-type':f.endsWith('.js')?'application/javascript':f.endsWith('.woff')?'font/woff':'application/octet-stream'}}):r.abort()}return r.abort()});
 await p.addInitScript(({id,member,raw,faultNotice,controlled,wallTime})=>{
   let key='mathlab_test_'+id;
   if(!sessionStorage.getItem('stage105-fixture')){localStorage.setItem('mathlab_number',member);localStorage.setItem('mathlab_nickname','isolated fixture');if(raw!==null)localStorage.setItem(key,raw);localStorage.setItem('mathlab_test_'+(id==='112204'?'112203':'112204'),'synthetic other');localStorage.setItem('mathlab_'+id,'production sentinel');sessionStorage.setItem('stage105-fixture','1')}
   const NativeDate=Date;window.__wallOffset=0;if(wallTime!==null)window.Date=class extends NativeDate{constructor(...a){super(...(a.length?a:[wallTime+window.__wallOffset]))}static now(){return wallTime+window.__wallOffset}};
   const nativeNow=performance.now.bind(performance);window.__clockOffset=0;
   if(controlled)Object.defineProperty(performance,'now',{configurable:true,value:()=>nativeNow()+window.__clockOffset});
   window.stage105Audit={created:0,terminated:0,requests:[],responses:[],states:[],noticesFailed:0,writeCalls:[]};
   if(faultNotice){
      const set=Storage.prototype.setItem;
      Storage.prototype.setItem=function(k,v){if(k===key){try{const a=JSON.parse(this.getItem(k)),b=JSON.parse(v);if(a?.examPhaseNotice&&b?.examPhaseNotice&&Object.keys(b.examPhaseNotice).some(x=>b.examPhaseNotice[x]&&!a.examPhaseNotice[x])){stage105Audit.noticesFailed++;throw new DOMException('injected notice save fault','QuotaExceededError')}}catch(e){if(e.name==='QuotaExceededError')throw e}}return set.apply(this,arguments)}
   }
   const nativeSet=Storage.prototype.setItem,nativeGet=Storage.prototype.getItem;
   window.stage107Fault=null;window.stage108PracticeFault=false;let injectedReadback=false;
   Storage.prototype.setItem=function(k,v){
     const tracked=k===key,prev=tracked?nativeGet.call(this,k):null;
     let formal=false;if(tracked)try{formal=JSON.parse(v).exam?.history?.examId!==JSON.parse(prev).exam?.history?.examId&&!!JSON.parse(v).exam?.history?.examId}catch{}
     if(tracked)stage105Audit.writeCalls.push({key:k,formal,kind:window.stage107Fault,attempt:true});
     if(tracked&&!formal&&window.stage108PracticeFault){window.stage108PracticeFault=false;throw new DOMException('Injected practice award quota','QuotaExceededError')}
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
 },{id,member,raw,faultNotice,controlled,wallTime});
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
 browser=process.env.MATHLAB_BROWSER==='webkit'?await webkit.launch({headless:true}):await chromium.launch({headless:true,args:['--no-sandbox'],...(exe?{executablePath:exe}:{})});report.browser=browser.version();
 const ids=['112101','112102','112103','112104','112201','112202','112203','112204'],countById={112101:10,112102:10,112103:8,112104:6,112201:10,112202:8,112203:6,112204:6};
 const obj=async(p,id='112101')=>JSON.parse(await read(p,id)),allRaw=p=>p.evaluate(()=>Object.fromEntries(Object.keys(localStorage).sort().map(k=>[k,localStorage.getItem(k)])));
 const formalWrites=async p=>(await getAudit(p)).writeCalls.filter(x=>x.formal&&x.done).length;
 const eAward=p=>p.locator('#examBadgeAwardDialog'),pAward=p=>p.locator('#badgeAwardDialog'),result=p=>p.locator('#examResultDialog'),failDialog=p=>p.locator('#examResultSaveFailureDialog');
 const oldDate='2026-12-20',oldISO='2026-12-20T00:00:00Z',thresholds=[10,50,100],series=['attempt','clear','perfect'],ranks=['ΣⅠ','ΣⅡ','ΣⅢ'],sLabels=['受検','クリア','ノーミス'];
 function examRecord(id,totals,{phase='early',notice={},split=null,badges=null,practice=record(id)}={}){
   const r=JSON.parse(practice),n=countById[id];
   const put=(ph,[a,c,p])=>Object.assign(r.exam.phases[ph],{examCount:a,clearCount:c,noMistakeClearCount:p,totalCorrect:c*n,lastExamAt:a?oldISO:null,bestTime:p?123456:null,currentConsecutiveCorrectCount:0,consecutiveCorrectRecord:0});
   if(split)for(const [ph,values] of Object.entries(split))put(ph,values);else put(phase,totals);
   r.exam.lastUpdated=totals[0]?oldISO:null;Object.assign(r.examPhaseNotice,notice);
   if(badges)r.examBadges=badges;else r.examBadges=Object.fromEntries(series.map((s,i)=>[s,thresholds.map(t=>totals[i]>=t?oldDate:null)]));
   const raw=JSON.stringify(r),inspection=schema.inspect(raw,{materialId:id});assert.equal(inspection.exam.writable,true,JSON.stringify(inspection.issues));return raw
 }
 function practiceRecord({stage,stars,earned=[]}){
  const r=JSON.parse(record('112101',{round:stage,stars,clear:stars}));for(const [k,v] of earned)r.badges[k]={earnedAt:oldISO,starCount:v};return JSON.stringify(r)
 }
 const dateJST=iso=>new Date(Date.parse(iso)+9*3600000).toISOString().slice(0,10),trim=s=>s.trim().replace(/\s+/g,' ');
 const labelsAward=async p=>eAward(p).locator('.exam-badge-award-card').allTextContents();
 const finishAward=async p=>{await eAward(p).waitFor({state:'visible'});await p.keyboard.press('Enter');await result(p).waitFor({state:'visible'});await waitState(p,'finished');assert.equal(await eAward(p).count(),0)};
 const plainInput=async p=>(await p.locator('#answerEditor').textContent()).replace(/^\\\(/,'').replace(/\\\)$/,'').replace(/\\color\{[^}]*\}\{\\vert\}/g,'').replace(/\s/g,'');
 const replace=async(p,text)=>{await p.locator('#answerEditor').focus();for(let i=0;i<6;i++)await p.keyboard.press('Backspace');await typeAnswer(p,text);assert.equal(await plainInput(p),String(text))};
 const playClear=async(p,id='112101',wrong=false)=>{if(wrong){await replace(p,'9');await judge(p);await p.waitForFunction(()=>document.querySelector('#examLP').getAttribute('aria-label')==='LP 残り4')};for(let i=0;i<countById[id];i++){let label=await p.locator('#practiceScreen .question-label').innerText();await replace(p,String(i+3));await judge(p);if(i<countById[id]-1)await p.waitForFunction(l=>document.querySelector('#practiceScreen .question-label').textContent!==l,label,{timeout:5000})}};
 const expire=async p=>{await setOffset(p,300001)};
 const noAward=async p=>{await result(p).waitFor({state:'visible'});assert.equal(await eAward(p).count(),0)};
 const startRecords=async p=>{await p.locator('[data-menu="学習記録"]').click();await p.waitForFunction(()=>document.querySelector('#stage').dataset.view==='records')};
 const endResult=async p=>{await result(p).getByRole('button',{name:'終了する',exact:true}).click();await p.waitForFunction(()=>document.querySelector('#stage').dataset.view==='start')};
 const awardExpected=(rank,indices=[0,1,2])=>indices.map(i=>sLabels[i]+' '+ranks[rank]);
 async function awardCheck(p,id,rank,indices=[0,1,2]){
  await eAward(p).waitFor({state:'visible'});assert.equal(await result(p).count(),0);let a=await obj(p,id),day=dateJST(a.exam.history.examDate);assert.deepEqual((await labelsAward(p)).map(trim),awardExpected(rank,indices));assert.equal(await formalWrites(p),1);
  for(const i of indices)assert.equal(a.examBadges[series[i]][rank],day);assert.ok(series.every(s=>a.examBadges[s].length===3));return a
 }
 for(const [rank,threshold] of thresholds.entries())await test('perfect formal clear crosses '+threshold+' across all three series; one ordered award then result','native Worker+IDB+LS',()=>withContext(browser,async c=>{
  const id='112101',raw=examRecord(id,[threshold-1,threshold-1,threshold-1]),p=await setup(c,base,{id,raw,controlled:true});await active(p);await playClear(p,id);const a=await awardCheck(p,id,rank);
  for(const s of series)for(let j=0;j<rank;j++)assert.equal(a.examBadges[s][j],oldDate);
  const saved=await read(p,id),sizes=await eAward(p).locator('.exam-badge-icon').evaluateAll(x=>x.map(y=>({w:y.getBoundingClientRect().width,h:y.getBoundingClientRect().height})));assert.ok(sizes.length===3&&sizes.every(x=>Math.abs(x.w-sizes[0].w)<.1&&Math.abs(x.h-sizes[0].h)<.1));
  for(const key of ['ArrowLeft','ArrowRight','ArrowUp','9','Backspace','Escape']){await p.keyboard.press(key);assert.equal(await eAward(p).isVisible(),true);assert.equal(await result(p).count(),0)}
  await p.mouse.click(5,5);await p.waitForTimeout(500);assert.equal(await eAward(p).isVisible(),true);assert.equal(await read(p,id),saved);await finishAward(p);assert.equal(await read(p,id),saved);assert.equal(await formalWrites(p),1);await endResult(p);await startRecords(p);for(const s of ['Attempt','Clear','Perfect'])assert.equal(await p.locator('#recordExam'+s+'Badges .badge-earned').count(),rank+1);assert.equal(await read(p,id),saved);return {rank,threshold,day:dateJST(a.exam.history.examDate),sizes}
 }));
 await test('all-period cumulative counts cross threshold: early4 + late5 then late formal perfect','native teacher selection and Worker',()=>withContext(browser,async c=>{
  const id='112101',raw=examRecord(id,[9,9,9],{split:{early:[4,4,4],late:[5,5,5]},notice:{late:true}}),p=await setup(c,base,{id,member:'9999',raw,controlled:true});await active(p,{teacherPhase:'late'});await playClear(p,id);let a=await awardCheck(p,id,0);assert.equal(a.exam.phases.early.examCount,4);assert.equal(a.exam.phases.late.examCount,6);assert.equal(a.exam.history.phase,'late');await finishAward(p);return a.examBadges
 }));
 await test('timeUp only attempt award; non-perfect clear only attempt/clear, no perfect','native formal outcomes',()=>withContext(browser,async c=>{
  const p=await setup(c,base,{raw:examRecord('112101',[9,0,0]),controlled:true});await active(p);await expire(p);let a=await awardCheck(p,'112101',0,[0]);assert.deepEqual(a.examBadges.clear,[null,null,null]);assert.deepEqual(a.examBadges.perfect,[null,null,null]);await finishAward(p);await endResult(p);return a.examBadges
 }));
 await test('imperfect clear grants attempt and clear but not perfect','native actual LP and clear',()=>withContext(browser,async c=>{
  const p=await setup(c,base,{raw:examRecord('112101',[9,9,0]),controlled:true});await active(p);await playClear(p,'112101',true);const a=await awardCheck(p,'112101',0,[0,1]);assert.deepEqual(a.examBadges.perfect,[null,null,null]);await finishAward(p);return a.examBadges
 }));
 await test('valid old dates kept, deficient earned records filled only on formal completion; correction/award in one write','native actual formal timeUp',()=>withContext(browser,async c=>{
  const badges={attempt:[oldDate,null,null],clear:[null,null,null],perfect:[null,null,null]},raw=examRecord('112101',[50,20,5],{badges}),p=await setup(c,base,{raw,controlled:true});const baseline=await read(p);await active(p);assert.equal(await read(p),baseline);assert.equal(await eAward(p).count(),0);await expire(p);await eAward(p).waitFor({state:'visible'});const a=await obj(p),day=dateJST(a.exam.history.examDate);assert.deepEqual((await labelsAward(p)).map(trim),['受検 ΣⅡ','クリア ΣⅠ']);assert.deepEqual(a.examBadges.attempt,[oldDate,day,null]);assert.deepEqual(a.examBadges.clear,[day,null,null]);assert.deepEqual(a.examBadges.perfect,[null,null,null]);assert.equal(await formalWrites(p),1);await finishAward(p);return a.examBadges
 }));
 await test('quota failure suppresses awards, manual retry after JST midnight uses original completion date; no duplicate on reload','native injected quota plus controlled wall clock',()=>withContext(browser,async c=>{
  const wallTime=Date.parse('2026-12-28T14:59:59Z'),p=await setup(c,base,{raw:examRecord('112101',[9,0,0]),controlled:true,wallTime});await active(p);const b=await read(p);await p.evaluate(()=>stage107Fault='quota');await expire(p);await failDialog(p).waitFor({state:'visible'});assert.equal(await eAward(p).count(),0);assert.equal(await result(p).count(),0);assert.equal(await read(p),b);await p.evaluate(()=>{__wallOffset=2000});await p.locator('#examResultSaveRetry').click();let a=await awardCheck(p,'112101',0,[0]);assert.equal(a.examBadges.attempt[0],'2026-12-28');assert.equal(dateJST(a.exam.history.examDate),'2026-12-28');await finishAward(p);const raw=await read(p);await p.reload({waitUntil:'domcontentloaded'});await p.waitForFunction(()=>document.querySelector('#stage').style.visibility==='visible');assert.equal(await eAward(p).count(),0);assert.equal(await read(p),raw);return a.examBadges
 }));
 await test('uncertain write has persisted award but no notice until receipt; retry no second write','native injected readback',()=>withContext(browser,async c=>{
  const p=await setup(c,base,{raw:examRecord('112101',[9,0,0]),controlled:true});await active(p);await p.evaluate(()=>stage107Fault='readback');await expire(p);await failDialog(p).waitFor({state:'visible'});assert.equal(await eAward(p).count(),0);assert.equal(await result(p).count(),0);let raw=await read(p),a=JSON.parse(raw);assert.ok(a.examBadges.attempt[0]);assert.equal(await formalWrites(p),1);await p.locator('#examResultSaveRetry').click();await eAward(p).waitFor({state:'visible'});assert.equal(await read(p),raw);assert.equal(await formalWrites(p),1);assert.deepEqual((await labelsAward(p)).map(trim),['受検 ΣⅠ']);await finishAward(p);return a.examBadges
 }));
 await test('active second tab and generation rejection cannot acquire badges','native Worker BC gate',()=>withContext(browser,async c=>{
  const p=await setup(c,base,{raw:examRecord('112101',[9,0,0]),controlled:true});await active(p);const b=await read(p),peer=await c.newPage();await peer.goto(base+'/fx/fast/blank.html');await peer.addScriptTag({url:base+'/fx/fast/mathlab_storage_gate.js'});let r=await peer.evaluate(async()=>{window.peerGate=MathLabStorageGate.create();return peerGate.ready()});assert.equal(r.ok,false);await p.locator('#learningSaveFailureDialog').waitFor({state:'visible'});assert.equal(await read(p),b);assert.equal(await eAward(p).count(),0);assert.equal(await formalWrites(p),0);return r.code
 }));
 await test('aborted and rejected exam do not acquire; eligible stored count does not award on entry/read-only','native abort and independent generation rejection',()=>withContext(browser,async c=>{
  const p=await setup(c,base,{raw:examRecord('112101',[10,10,10],{badges:{attempt:[null,null,null],clear:[null,null,null],perfect:[null,null,null]}}),controlled:true});let b=await read(p);await startRecords(p);assert.equal(await eAward(p).count(),0);assert.equal(await read(p),b);await p.locator('#recordBack').click();await active(p);await abortConfirm(p,true);assert.equal(await formalWrites(p),0);assert.deepEqual((await obj(p)).examBadges,JSON.parse(b).examBadges);assert.equal(await eAward(p).count(),0);return 'no award'
 }));
 await test('below threshold formal result and generation rejection cannot award','native isolated Worker outcomes',()=>withContext(browser,async c=>{
  const p=await setup(c,base,{raw:examRecord('112101',[8,0,0]),controlled:true});await active(p);await expire(p);await noAward(p);assert.deepEqual((await obj(p)).examBadges.attempt,[null,null,null]);await endResult(p);await p.close();
  const q=await setup(c,base,{raw:examRecord('112101',[9,0,0]),controlled:true,scenario:'valFail'});await enter(q);let b=await read(q);await begin(q);await q.locator('#generationFailureDialog').waitFor({state:'visible'});assert.equal(await eAward(q).count(),0);assert.equal(await read(q),b);assert.equal(await formalWrites(q),0);return 'no award'
 }));
 async function practiceOpen(p,number){await p.locator('[data-menu="問題演習"]').click();await p.waitForFunction(()=>document.querySelector('#stage').dataset.view==='selection');await p.locator('#selectionGrid button').nth(number-1).click();await p.waitForFunction(()=>document.querySelector('#stage').dataset.view==='practice')}
 for(const cfg of [{name:'learning',stage:2,stars:99,number:100,total:200,earned:[]},{name:'proficiency',stage:4,stars:49,number:50,total:350,earned:[['learning',200]]},{name:'mastery',stage:5,stars:99,number:100,total:500,earned:[['learning',200],['proficiency',350]]}])await test('practice '+cfg.name+' award threshold '+cfg.total+' and one successful write','native actual exercise UI',()=>withContext(browser,async c=>{
  const p=await setup(c,base,{member:'9999',raw:practiceRecord(cfg),controlled:true,failImages:cfg.name==='mastery'});if(cfg.name==='mastery')await p.emulateMedia({reducedMotion:'reduce'});await practiceOpen(p,cfg.number);const b=await obj(p),before=(await getAudit(p)).writeCalls.filter(x=>x.done).length;await replace(p,String(cfg.number+2));await judge(p);await pAward(p).waitFor({state:'visible'});let a=await obj(p);assert.equal(a.badges[cfg.name].starCount,cfg.total);assert.ok(Date.parse(a.badges[cfg.name].earnedAt));for(const [k] of cfg.earned)assert.deepEqual(a.badges[k],b.badges[k]);assert.deepEqual(a.exam,b.exam);assert.deepEqual(a.examBadges,b.examBadges);assert.equal((await getAudit(p)).writeCalls.filter(x=>x.done).length,before+1);assert.equal(await pAward(p).getAttribute('data-badge'),cfg.name);assert.match(await p.locator('#badgeAwardCount').innerText(),new RegExp(String(cfg.total)));
  if(cfg.name==='learning'){assert.equal(await pAward(p).getAttribute('data-combined-stage'),'2');assert.equal(await p.locator('#stageAdvanceDialog').count(),0);assert.equal(await p.locator('#badgeAwardNextStage').isVisible(),true);assert.equal(await p.locator('#badgeAwardOK').count(),0);await p.locator('#badgeAwardNextStage').click();await p.waitForFunction(()=>!document.getElementById('badgeAwardDialog'));assert.equal((await obj(p)).round.currentRound.roundNumber,3);assert.deepEqual((await obj(p)).badges,a.badges)}
  if(cfg.name==='proficiency'){assert.equal(await p.locator('#badgeAwardNextStage').count(),0);await p.keyboard.press('Enter');assert.equal(await pAward(p).count(),0)}
  if(cfg.name==='mastery'){await pAward(p).locator('.material-badge-icon svg:not([hidden])').waitFor({state:'visible'});assert.equal(await p.locator('#badgeAwardNextStage').count(),0);assert.equal(await p.evaluate(()=>document.activeElement.id),'badgeAwardRecords');assert.equal(await pAward(p).evaluate(e=>getComputedStyle(e).animationName),'none');await p.keyboard.press('Backspace');assert.equal(await pAward(p).isVisible(),true);await p.keyboard.press('ArrowRight');assert.equal(await p.evaluate(()=>document.activeElement.id),'badgeAwardSelection');await p.keyboard.press('ArrowLeft');await p.keyboard.press('Enter');await p.waitForFunction(()=>document.querySelector('#stage').dataset.view==='records');assert.match(await p.locator('#recordBadgeNext').innerText(),/制覇達成/);assert.equal(await p.locator('#recordBadgeProgress').getAttribute('aria-valuenow'),'500')}
  return a.badges
 }));
 await test('practice quota rollback does not notify or grant; explicit confirm then one manual judgment awards','native exercise injected quota',()=>withContext(browser,async c=>{
  const cfg={stage:2,stars:99,earned:[]},p=await setup(c,base,{member:'9999',raw:practiceRecord(cfg)});await practiceOpen(p,100);const b=await read(p);await p.evaluate(()=>stage108PracticeFault=true);await replace(p,'102');await judge(p);await p.locator('#learningSaveFailureDialog').waitFor({state:'visible'});assert.equal(await pAward(p).count(),0);assert.equal(await read(p),b);await p.getByRole('button',{name:'保存環境を再確認'}).click();await p.waitForFunction(()=>document.querySelector('#learningSaveFailureDialog p')?.textContent.includes('変更前の記録を確認しました'));await p.getByRole('button',{name:'閉じる',exact:true}).last().click();await judge(p);await pAward(p).waitFor({state:'visible'});assert.equal((await obj(p)).badges.learning.starCount,200);return 'rollback and manual retry'
 }));
 await test('entry reconciles missing practice badge silently; no exam badge backfill and no duplicate on reload','native entry correction exception',()=>withContext(browser,async c=>{
  const raw=examRecord('112101',[10,10,10],{practice:practiceRecord({stage:2,stars:100}),badges:{attempt:[null,null,null],clear:[null,null,null],perfect:[null,null,null]}}),p=await setup(c,base,{member:'9999',raw});let a=await obj(p);assert.deepEqual(a.badges.learning,{earnedAt:null,starCount:null});assert.deepEqual(a.examBadges,JSON.parse(raw).examBadges);assert.equal(await pAward(p).count(),0);assert.equal(await eAward(p).count(),0);let b=await read(p);await p.reload({waitUntil:'domcontentloaded'});await p.waitForFunction(()=>document.querySelector('#stage').style.visibility==='visible');assert.equal(await read(p),b);assert.equal(await pAward(p).count(),0);return a.badges
 }));
 await test('real MathJax loaded award and input geometry with no clipped notification','native MathJax 3.2.2',()=>withContext(browser,async c=>{
  const p=await setup(c,base,{member:'9999',raw:practiceRecord({stage:2,stars:99}),mathJax:true});await practiceOpen(p,100);await p.waitForFunction(()=>document.querySelector('#practiceScreen .question-formula mjx-container')&&window.MathJax?.version==='3.2.2',null,{timeout:15000});await p.evaluate(()=>document.fonts.ready);await typeAnswer(p,'102');await judge(p);await pAward(p).waitFor({state:'visible'});assert.equal((await obj(p)).badges.learning.starCount,200);const geometry=await p.evaluate(()=>{const R=e=>{let r=e.getBoundingClientRect();return{x:r.x,y:r.y,w:r.width,h:r.height,right:r.right,bottom:r.bottom}};let d=R(document.querySelector('#badgeAwardDialog')),stage=R(document.querySelector('#stage')),buttons=[...document.querySelectorAll('#badgeAwardDialog button')].map(R);return {mathJax:MathJax.version,d,stage,buttons,inside:d.x>=stage.x-.5&&d.y>=stage.y-.5&&d.right<=stage.right+.5&&d.bottom<=stage.bottom+.5,buttonsFit:buttons.every(r=>r.x>=d.x-.5&&r.y>=d.y-.5&&r.right<=d.right+.5&&r.bottom<=d.bottom+.5)}});assert.ok(geometry.inside&&geometry.buttonsFit);assert.equal(geometry.buttons.length,1);assert.equal(await p.locator('#badgeAwardOK').count(),0);await p.locator('#badgeAwardNextStage').click();await p.waitForFunction(()=>!document.getElementById('badgeAwardDialog'));assert.equal((await obj(p)).round.currentRound.roundNumber,3);return geometry
 }));
 // Actual platform entry, read-only synthetic records, no off-origin data.
 function collectionRecords(){
  const raw={};for(const id of ids)raw[examKey(id)]=record(id,{stars:0,clear:0});
  raw[examKey('112101')]=examRecord('112101',[100,50,10],{practice:practiceRecord({stage:5,stars:100,earned:[['learning',200],['proficiency',350],['mastery',500]]})});
  raw[examKey('112102')]='malformed JSON sentinel';
  const q=JSON.parse(raw[examKey('112103')]);q.badges.learning={earnedAt:null,starCount:null};raw[examKey('112103')]=JSON.stringify(q);
  delete raw[examKey('112104')];return raw
 }
 async function platform(c,base,{member='1111',raw=collectionRecords(),failImages=false}={}){
  const p=await c.newPage();p.setDefaultTimeout(10000);p.__console=[];p.on('console',msg=>{if(['error','warning'].includes(msg.type()))p.__console.push(msg.text())});await c.route('**/*',r=>r.request().url().startsWith(base)&&!(failImages&&r.request().url().includes('/images/badges/'))?r.continue():r.abort());
  await p.addInitScript(({member,raw})=>{if(!sessionStorage.getItem('stage108-platform-fixture')){for(const [k,v] of Object.entries(raw))localStorage.setItem(k,v);localStorage.setItem('mathlab_number',member);localStorage.setItem('mathlab_nickname','isolated collection');localStorage.setItem('mathlab_handedness','right');localStorage.setItem('mathlab_112101','production sentinel');localStorage.setItem('other-setting','keep');sessionStorage.setItem('stage108-platform-fixture','1')}window.stage108Writes=[];const set=Storage.prototype.setItem,remove=Storage.prototype.removeItem;Storage.prototype.setItem=function(k,v){stage108Writes.push({kind:'set',key:k});return set.call(this,k,v)};Storage.prototype.removeItem=function(k){stage108Writes.push({kind:'remove',key:k});return remove.call(this,k)}},{member,raw});
  await p.goto(base+'/fx/fast/index.html',{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>document.querySelector('main')?.style.visibility==='visible',null,{timeout:15000});return p
 }
 const collection=p=>p.locator('#collectionView'),rows=p=>p.locator('.collection-row'),detail=p=>p.locator('#collectionDialogDetail'),modal=p=>p.locator('#collectionDialog'),row=(p,id)=>p.locator('.collection-row[data-material-id="'+id+'"]');
 const openCollection=async p=>{await p.locator('#collectionEntry').click();await collection(p).waitFor({state:'visible'})};
 const closeDetail=async(p,key='Enter')=>{await p.keyboard.press(key);await modal(p).waitFor({state:'hidden'})};

 // WebKit 18.4 diagnostic job 161737977306: SVG naturalWidth/Height are
 // 64px logical rendered size or intrinsic 650px depending on browser version.
 // Both engines must verify exact asset bytes, source dimensions and rendered 64px.
 // The original Chromium suite is preserved, not edited. This engine-specific
 // independent oracle adds source byte SHA and dimensions and retains layout/UI checks.
 const webkitAssetCheck=async p=>{
   await p.waitForFunction(()=>[...document.querySelectorAll('#collectionDialogDetail img')].length>0&&[...document.querySelectorAll('#collectionDialogDetail img')].every(x=>{const svg=x.getAttribute('src').endsWith('.svg');return x.complete&&x.naturalWidth===x.naturalHeight&&(x.naturalWidth===650||(svg&&x.naturalWidth===64))}),null,{timeout:10000});
   const measured=await p.evaluate(async()=>{
    const stage=document.querySelector('#stage'),scale=stage.getBoundingClientRect().width/stage.offsetWidth;
    const out=[];
    for(const img of document.querySelectorAll('#collectionDialogDetail img')){
      const src=img.getAttribute('src'),response=await fetch(img.src),bytes=new Uint8Array(await response.arrayBuffer()),hash=[...new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))].map(x=>x.toString(16).padStart(2,'0')).join('');
      const svg=src.endsWith('.svg'),box=img.getBoundingClientRect(),entry={src,status:response.status,mime:response.headers.get('content-type'),hash,svg,complete:img.complete,natural:[img.naturalWidth,img.naturalHeight],rendered:[box.width,box.height],expectedRendered:64*scale};
      if(svg){const x=new DOMParser().parseFromString(new TextDecoder().decode(bytes),'image/svg+xml').documentElement;entry.node=x.localName;entry.source=[x.getAttribute('width'),x.getAttribute('height')].map(Number);entry.viewBox=x.getAttribute('viewBox')}
      else{const dv=new DataView(bytes.buffer);entry.pngSignature=[...bytes.slice(0,8)];entry.source=[dv.getUint32(16),dv.getUint32(20)];}
      out.push(entry);
    }return out;
   });
   const assets=new Map(assetFiles.map(([name,buf])=>[name,hash(buf)]));
   for(const item of measured){assert.equal(item.status,200);assert.equal(item.complete,true);assert.equal(item.hash,assets.get(item.src));assert.deepEqual(item.source,[650,650]);assert.equal(item.natural[0],item.natural[1]);assert.ok(item.natural[0]===650||(item.svg&&item.natural[0]===64),JSON.stringify(item));
     if(item.svg){assert.match(item.mime,/^image\/svg\+xml/);assert.equal(item.node,'svg');assert.equal(item.viewBox,'0 0 650 650')}
     else{assert.match(item.mime,/^image\/png/);assert.deepEqual(item.pngSignature,[137,80,78,71,13,10,26,10])}
     assert.ok(item.rendered.every(n=>Math.abs(n-item.expectedRendered)<.5),JSON.stringify(item));
   }
   console.log('WEBKIT-BADGE-SOURCE-AND-RENDER',JSON.stringify(measured));
   return measured;
 };
 const waitFirstBadges=async p=>{await p.waitForFunction(()=>document.querySelector('.collection-row[data-material-id="112101"]')?.querySelectorAll('.collection-summary-slot img,.collection-summary-slot svg').length===4, null,{timeout:15000})};
 for(const member of ['1111','2111','3111','9999','6113'])await test('collection initial grade/member '+member+' actual 3-grade and empty navigation','native platform UI read-only',()=>withContext(browser,async c=>{
  const p=await platform(c,base,{member});const b=await allRaw(p);await openCollection(p);let first=member==='2111'?2:member==='3111'?3:1;assert.match(await p.locator('#collectionGradeLabel').innerText(),new RegExp('第'+first+'学年'));
  if(first===1){assert.deepEqual(await rows(p).evaluateAll(a=>a.map(x=>x.dataset.materialId)),[...ids,'122101','122201']);assert.equal(await p.locator('#collectionGradePrev').isDisabled(),true);await p.keyboard.press('ArrowLeft');assert.match(await p.locator('#collectionGradeLabel').innerText(),/第1学年/)}
  else {assert.equal(await rows(p).count(),0);assert.equal(await p.locator('#collectionEmpty').isVisible(),true);await p.keyboard.press('Enter');assert.equal(await modal(p).isVisible(),false)}
  while(!/第3学年/.test(await p.locator('#collectionGradeLabel').innerText()))await p.keyboard.press('ArrowRight');assert.equal(await rows(p).count(),0);assert.equal(await p.locator('#collectionGradeNext').isDisabled(),true);await p.keyboard.press('ArrowLeft');assert.match(await p.locator('#collectionGradeLabel').innerText(),/第2学年/);await p.keyboard.press('ArrowLeft');assert.deepEqual(await rows(p).evaluateAll(a=>a.map(x=>x.dataset.materialId)),[...ids,'122101','122201']);assert.equal(await p.evaluate(()=>document.activeElement.dataset.materialId),ids[0]);await p.keyboard.press('Backspace');await p.locator('#gradeView').waitFor({state:'visible'});assert.equal(await p.evaluate(()=>document.activeElement.id),'collectionEntry');await openCollection(p);assert.match(await p.locator('#collectionGradeLabel').innerText(),new RegExp('第'+first+'学年'));assert.equal(await p.evaluate(()=>MathLabCollection.initialGrade('unknown')),1);assert.deepEqual(await allRaw(p),b);assert.deepEqual(await p.evaluate(()=>stage108Writes),[]);return {first,rows:ids,unknownFallback:1}
 }));
 for(const viewport of [{width:960,height:640},{width:1024,height:768}])await test('collection detail twelve badges, actual assets, focus/scroll/backside/geometry '+viewport.width,'native platform & pointer/touch',async()=>{
  const c=await browser.newContext({viewport,hasTouch:true});try{
   const p=await platform(c,base);const b=await allRaw(p);await openCollection(p);await waitFirstBadges(p);assert.equal(await row(p,'112101').locator('.collection-summary-slot img,.collection-summary-slot svg').count(),4);assert.equal(await row(p,'112104').locator('.collection-summary-slot img,.collection-summary-slot svg').count(),0);
   await row(p,'112101').tap();await modal(p).waitFor({state:'visible'});await p.waitForFunction(()=>document.querySelectorAll('#collectionDialogDetail .collection-badge').length===12);assert.deepEqual(await detail(p).locator('.collection-badge').evaluateAll(a=>a.map(x=>x.dataset.series)),['practice','practice','practice','attempt','attempt','attempt','clear','clear','clear','perfect','perfect','perfect']);let d=await detail(p).locator('.collection-badge').evaluateAll(a=>a.map(x=>({series:x.dataset.series,id:x.dataset.badgeId,earned:x.dataset.earned,date:x.querySelector('.collection-badge-date').textContent,condition:x.querySelector('.collection-badge-condition').textContent})));
   assert.deepEqual(d.map(x=>x.earned),['true','true','true','true','true','true','true','true','false','true','false','false']);assert.deepEqual(d.filter(x=>x.series==='attempt').map(x=>x.condition),['10回','50回','100回']);assert.match(d[3].date,/2026\/12\/20/);assert.match(await detail(p).innerText(),/残り\s*50回|残り\s*40回/);assert.equal(await detail(p).locator('[role="progressbar"]').count(),1);
   await webkitAssetCheck(p);const geometry=await p.evaluate(()=>{const R=x=>{let r=x.getBoundingClientRect();return{x:r.x,y:r.y,w:r.width,h:r.height,right:r.right,bottom:r.bottom}};const panel=document.querySelector('#collectionDialog .collection-dialog-panel'),close=document.querySelector('#collectionDialogClose'),body=document.querySelector('#collectionDialogDetail'),list=document.querySelector('#collectionList'),stage=document.querySelector('#stage');const icons=[...body.querySelectorAll('.collection-badge-image')].map(R);return {panel:R(panel),close:R(close),body:R(body),stage:R(stage),list:R(list),scrollHeight:body.scrollHeight,clientHeight:body.clientHeight,icons,actual:[...body.querySelectorAll('img')].map(x=>({complete:x.complete,w:x.naturalWidth,h:x.naturalHeight,src:x.getAttribute('src')}))}});
   assert.ok(geometry.panel.x>=geometry.stage.x-.5&&geometry.panel.right<=geometry.stage.right+.5&&geometry.panel.y>=geometry.stage.y-.5&&geometry.panel.bottom<=geometry.stage.bottom+.5);assert.ok(geometry.body.bottom<=geometry.close.y+.5);assert.ok(geometry.scrollHeight>geometry.clientHeight);assert.ok(Math.abs(geometry.close.x+geometry.close.w/2-geometry.panel.x-geometry.panel.w/2)<2);assert.equal(geometry.icons.length,12);assert.ok(geometry.icons.every(x=>Math.abs(x.w-geometry.icons[0].w)<.5&&Math.abs(x.h-geometry.icons[0].h)<.5));assert.ok(geometry.actual.every(x=>x.complete&&x.w===x.h&&(x.w===650||(x.src.endsWith('.svg')&&x.w===64))),JSON.stringify(geometry.actual));assert.equal(await collection(p).evaluate(e=>e.inert),true);await p.keyboard.press('ArrowRight');assert.match(await p.locator('#collectionGradeLabel').innerText(),/第1学年/);await p.locator('#collectionGradeNext').dispatchEvent('click');assert.match(await p.locator('#collectionGradeLabel').innerText(),/第1学年/);await p.keyboard.press('End');assert.ok(await detail(p).evaluate(e=>e.scrollTop>0));await closeDetail(p);assert.equal(await p.evaluate(()=>document.activeElement.dataset.materialId),'112101');
   for(let i=0;i<7;i++)await p.keyboard.press('ArrowDown');assert.equal(await p.evaluate(()=>document.activeElement.dataset.materialId),'112204');let scroll=await p.locator('#collectionList').evaluate(e=>e.scrollTop);await p.keyboard.press('Enter');await modal(p).waitFor({state:'visible'});await closeDetail(p,'Backspace');assert.equal(await p.evaluate(()=>document.activeElement.dataset.materialId),'112204');assert.equal(await p.locator('#collectionList').evaluate(e=>e.scrollTop),scroll);assert.deepEqual(await allRaw(p),b);assert.deepEqual(await p.evaluate(()=>stage108Writes),[]);return {viewport,geometry}
  }finally{await c.close()}
 });
 await test('all eight actual material details 96 cards order, thresholds, asset dimensions and no badge write','native actual platform',()=>withContext(browser,async c=>{
  const raw=Object.fromEntries(ids.map(id=>[examKey(id),record(id,{stars:0,clear:0})])),p=await platform(c,base,{raw}),b=await allRaw(p);await openCollection(p);const learning={112101:2,112102:1,112103:1,112104:2,112201:1,112202:2,112203:1,112204:1};let totals=[];
  for(const id of ids){await row(p,id).click();await modal(p).waitFor({state:'visible'});await p.waitForFunction(id=>document.querySelector('#collectionDialogDetail')?.dataset.materialId===id&&document.querySelectorAll('#collectionDialogDetail .collection-badge[data-known="true"]').length===12,id,{timeout:15000});
   let cards=await detail(p).locator('.collection-badge').evaluateAll(a=>a.map(x=>({series:x.dataset.series,id:x.dataset.badgeId,earned:x.dataset.earned,condition:x.querySelector('.collection-badge-condition')?.textContent,date:x.querySelector('.collection-badge-date')?.textContent})));let t=100*learning[id];assert.deepEqual(cards.map(x=>x.series),['practice','practice','practice','attempt','attempt','attempt','clear','clear','clear','perfect','perfect','perfect']);assert.deepEqual(cards.map(x=>x.id),['learning','proficiency','mastery','sigma1','sigma2','sigma3','sigma1','sigma2','sigma3','sigma1','sigma2','sigma3']);assert.deepEqual(cards.slice(0,3).map(x=>x.condition),[t,t+(500-t)/2,500].map(n=>'★ '+n+'問'));assert.deepEqual(cards.slice(3).map(x=>x.condition),Array(3).fill(['10回','50回','100回']).flat());assert.ok(cards.every(x=>x.earned==='false'&&x.date==='未獲得'));await webkitAssetCheck(p);assert.equal(await detail(p).locator('.collection-badge-image').count(),12);await closeDetail(p);totals.push({id,count:cards.length})}
  assert.equal(totals.reduce((n,x)=>n+x.count,0),96);assert.deepEqual(await allRaw(p),b);assert.deepEqual(await p.evaluate(()=>stage108Writes),[]);return totals
 }));
 await test('locked material is included in collection but remains locked at actual room entry; pending material never listed','native actual platform',()=>withContext(browser,async c=>{
  const p=await platform(c,base,{member:'1111',raw:{}});const b=await allRaw(p);await openCollection(p);assert.equal(await row(p,'112104').count(),1);assert.equal(await row(p,'112105').count(),0);await p.keyboard.press('Backspace');await p.locator('#gradeView').waitFor({state:'visible'});await p.locator('#gradeView [data-grade="1"]').click();assert.equal(await p.locator('#collectionEntry').isVisible(),false);await p.locator('#unitView [data-unit="112"]').click();assert.equal(await p.locator('#collectionEntry').isVisible(),false);const lock=p.locator('#materialView a.room').filter({hasText:'112104'});await p.waitForFunction(()=>[...document.querySelectorAll('#materialView a.room')].some(x=>x.textContent.includes('112104')&&x.classList.contains('locked')));assert.match(await lock.innerText(),/施錠中/);assert.equal(await lock.getAttribute('href'),null);assert.equal(await lock.locator('img[src*="badge"]').count(),0);await lock.click();await p.locator('#accessDialog').waitFor({state:'visible'});assert.match(await p.locator('#accessDetails').innerText(),/112103/);await p.locator('#accessClose').click();assert.deepEqual(await allRaw(p),b);assert.deepEqual(await p.evaluate(()=>stage108Writes),[]);return 'locked included, access unchanged'
 }));
 await test('collection malformed record unknown preserves bytes; unknown acquisition date, missing record, image fallbacks','native actual platform and injected image errors',()=>withContext(browser,async c=>{
  const p=await platform(c,base,{failImages:true});const b=await allRaw(p);await openCollection(p);await p.waitForFunction(()=>document.querySelector('.collection-row[data-material-id="112101"]')?.querySelectorAll('.collection-summary-slot svg').length===4,null,{timeout:15000});await row(p,'112102').click();await modal(p).waitFor({state:'visible'});assert.match(await detail(p).innerText(),/不明|記録を確認/);assert.equal(await detail(p).locator('.collection-badge').count(),12);await closeDetail(p);await row(p,'112103').click();await modal(p).waitFor({state:'visible'});assert.match(await detail(p).innerText(),/獲得日：不明/);await closeDetail(p);await row(p,'112104').click();await modal(p).waitFor({state:'visible'});assert.equal(await detail(p).locator('.collection-badge[data-earned="true"]').count(),0);await closeDetail(p);assert.deepEqual(await allRaw(p),b);assert.deepEqual(await p.evaluate(()=>stage108Writes),[]);return 'unknown and fallback no writes'
 }));
 }catch(e){report.fatal=e.stack||String(e);console.error('FATAL',report.fatal)}
 finally{if(browser)await browser.close().catch(()=>{});if(server.listening)await new Promise(r=>server.close(r));report.passed=report.cases.filter(x=>x.pass).length;report.total=report.cases.length;if(output){fs.mkdirSync(path.dirname(path.resolve(output)),{recursive:true});fs.writeFileSync(output,JSON.stringify(report,null,2)+'\n')}console.log(JSON.stringify({browser:report.browser,passed:report.passed,total:report.total,fatal:report.fatal},null,2));if(report.fatal||report.passed!==report.total)process.exitCode=1}
})();
