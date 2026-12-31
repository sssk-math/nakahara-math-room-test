#!/usr/bin/env node
'use strict';
/* Independent actual product HTML + actual Worker/controller/policy/runtime +
 * IDB/LocalStorage integration using only synthetic disposable fixtures.
 * No product code or real learner data is selected or modified by the suite. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http'),{createHash}=require('node:crypto'),{chromium}=require('playwright');
const root=path.resolve(__dirname,'../mathlab'),schema=require(path.join(root,'mathlab_storage_schema.js'));
const argv=process.argv.slice(2),arg=(n,d)=>{const i=argv.indexOf(n);return i<0?d:argv[i+1]};
const exe=arg('--executable',process.env.CHROMIUM_PATH||process.env.MATHLAB_CHROMIUM_EXECUTABLE),output=arg('--json',null);
const fixture=fs.readFileSync(path.join(__dirname,'fixtures/mathlab-generation-material.js'),'utf8'),adapter=fs.readFileSync(path.join(__dirname,'fixtures/mathlab-exam-runtime-adapter.js'),'utf8'),resultAdapter=fs.readFileSync(path.join(__dirname,'fixtures/mathlab-result-adapter.js'),'utf8');
const hash=b=>createHash('sha256').update(b).digest('hex');
const files=Object.fromEntries(fs.readdirSync(root).filter(n=>/^mathlab.*\.(js|html)$/.test(n)).map(n=>[n,fs.readFileSync(path.join(root,n))]));
const report={scope:'Actual product HTML and common files, native browser Worker/IndexedDB/LocalStorage; isolated synthetic adapters and records. Real-clock vs injected clock cases marked. No product material generation/physical device acceptance.',artifacts:Object.fromEntries([...Object.entries(files),['mathlab-generation-material.js',fixture],['mathlab-exam-runtime-adapter.js',adapter],['mathlab-result-adapter.js',resultAdapter]].map(([n,b])=>[n,hash(b)])),browser:null,cases:[],fatal:null};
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
async function withContext(browser,fn){let c=await browser.newContext({viewport:{width:960,height:640}});try{return await fn(c)}catch(e){const diagnostics=[];for(const p of c.pages())try{diagnostics.push(await p.evaluate(()=>({url:location.href,view:document.querySelector('#stage')?.dataset.view,exam:document.querySelector('#practiceScreen')?.dataset.examState,dialogs:[...document.querySelectorAll('dialog[open]')].map(d=>({id:d.id,text:d.textContent})),raw:Object.fromEntries(Object.keys(localStorage).filter(k=>k.startsWith('mathlab_test_')).map(k=>{try{let r=JSON.parse(localStorage.getItem(k));return [k,{history:r.exam?.history,phases:r.exam?.phases,summary:r.exam?.summary,practice:r.practice?.totalCorrect}]}catch{return[k,'sentinel']}})),judgments:window.stage105Audit?.judgments?.slice(-5),writes:window.stage105Audit?.writeCalls,events:window.stage105Audit?.states?.slice(-5)})))}catch(err){diagnostics.push(String(err))}for(let i=0;i<diagnostics.length;i++)if(diagnostics[i]&&typeof diagnostics[i]==='object')diagnostics[i].console=c.pages()[i]?.__console?.slice(-15);e.diagnostics=diagnostics;console.error('DIAGNOSTICS',JSON.stringify(diagnostics));throw e}finally{await c.close()}}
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
 const expectedEvents=result==='mistakeLimit'?Array.from({length:5},(_,i)=>['judge','incorrect',String(9+i)]):result==='rowTimeoutLimit'?Array.from({length:3},()=>['rowTimeout','rowTimeout','']):result==='timeUp'?[['unsubmittedAtTimeUp','unsubmitted','9']]:[['judge','correct','3']];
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
 await test('perfect clear saves one formal result, immutable history all planned tasks, two records and result UI six values','native HTML Worker IDB+LS',()=>withContext(browser,async c=>{
  const p=await setup(c,base,{raw:record('112101',{streak:true}),controlled:true});await active(p);let b=await obj(p),others=await otherKeys(p,'112101');await clear(p);const a=await obj(p),h=a.exam.history,e=a.exam.phases.early;
  assertPreserved(b,a);assert.deepEqual(await otherKeys(p,'112101'),others);assert.equal(await formalWrites(p),1);verifyDetail(h,{reason:'clear',correct:10,miss:0,timeout:0});assert.equal(h.noMistakeQuestionCount,10);assert.ok(h.questions.every(x=>x.started&&x.finalCorrect));assert.equal(e.examCount,b.exam.phases.early.examCount+1);assert.equal(e.clearCount,b.exam.phases.early.clearCount+1);assert.equal(e.noMistakeClearCount,1);assert.equal(e.bestTime,h.elapsedMs);assert.equal(e.totalCorrect,b.exam.phases.early.totalCorrect+10);assert.equal(e.currentConsecutiveCorrectCount,13);assert.equal(a.exam.summary.currentConsecutiveCorrectCount,13);assert.ok(h.newBestTime&&h.newStreak);assert.equal(a.exam.summary.consecutiveCorrectRecord,13);
  const t=await assertRowLabels(p);assert.match(t,/前期検定/);assert.match(t,/10\s*[/／]\s*10問/);assert.match(t,/NEW RECORD/);assert.equal((t.match(/NEW RECORD/g)||[]).length,2);const tenths=Math.floor(h.elapsedMs/100),fmt=Math.floor(tenths/600)+':'+String(Math.floor((tenths%600)/10)).padStart(2,'0')+'.'+(tenths%10),hundredths=Math.floor((h.elapsedMs+5*h.correctCount)/(10*h.correctCount)),avg=Math.floor(hundredths/100)+'.'+String(hundredths%100).padStart(2,'0')+'秒';assert.deepEqual(await result(p).locator('strong').allTextContents(),['10 / 10問','10問','0回',fmt,avg,'13問']);assert.equal(await p.locator('#examResultSaveWarning').count(),0);const stable=await read(p);await review(p);assert.match(await questionLabel(p),/前期検定.*第 1 問/);assert.ok(await p.locator('#judgeDerivationButton').isDisabled());assert.equal(await p.locator('#derivationNotebook .review-error-row').count(),0);assert.equal(await p.locator('#derivationNotebook .review-answer-expression').count(),0);assert.equal(await p.locator('#answerInput').getAttribute('aria-hidden'),'true');assert.equal(await p.locator('#answerEditor').textContent(),'');assert.match(await p.locator('#derivationNotebook').innerText(),/不正解の入力はありません/);await p.keyboard.press('ArrowRight');assert.match(await questionLabel(p),/第 2 問/);await p.keyboard.press('ArrowLeft');await p.keyboard.press('Backspace');await result(p).waitFor({state:'visible'});assert.equal(await result(p).innerText(),t);assert.equal(await read(p),stable);assert.equal(await formalWrites(p),1);await endExam(p);return {detail:h,resultText:t}
 }));
 await test('clear with two mistakes never updates best/perfect, counts each actual wrong answer and last streak','native HTML+Worker',()=>withContext(browser,async c=>{
  const p=await setup(c,base,{controlled:true});await active(p);await replace(p,'9');await judge(p);await judge(p);expectPoint(await displays(p),4,3);await judgeInput(p,'8');expectPoint(await displays(p),3,3);await clear(p);const a=await obj(p),h=a.exam.history;verifyDetail(h,{reason:'clear',correct:10,miss:2,timeout:0});assert.equal(h.noMistakeQuestionCount,9);assert.equal(a.exam.phases.early.noMistakeClearCount,0);assert.equal(a.exam.phases.early.bestTime,null);assert.equal(a.exam.phases.early.currentConsecutiveCorrectCount,10);assert.equal(h.questions[0].answers.filter(x=>x.result==='incorrect').length,2);assert.equal(await formalWrites(p),1);return h
 }));
 await test('LP5 formal end, actual empty/pending/intermediate/wrong history, all remaining display-only excluded','native HTML+Worker',()=>withContext(browser,async c=>{
  const p=await setup(c,base,{controlled:true});await active(p);await judge(p);await judgeInput(p,'2');await judgeInput(p,'1');await judgeInput(p,'3');await p.waitForFunction(()=>document.querySelector('#practiceScreen .question-label').textContent.includes('第 2 問'));for(let i=0;i<5;i++)await judgeInput(p,String(9+i));await waitResult(p);const a=await obj(p),h=a.exam.history;verifyDetail(h,{reason:'mistakeLimit',correct:1,miss:5,timeout:0});assert.deepEqual(h.questions[0].answers.map(x=>x.result),['ignored','pending','intermediate','correct']);assert.equal(h.questions[1].answers.length,5);assert.ok(h.questions.slice(2).every(x=>!x.started));assert.equal(a.exam.summary.currentConsecutiveCorrectCount,0);const t=await assertRowLabels(p);assert.equal((t.match(/未クリア/g)||[]).length,2);const stable=await read(p);await review(p);assert.match(await questionLabel(p),/第 1 問/);let first=await p.locator('#derivationNotebook').innerText();assert.match(first,/判定対象外/);assert.match(first,/判定保留/);assert.doesNotMatch(first,/途中式正解|正解：|[0-9]+回目/);assert.equal(await p.locator('#derivationNotebook .review-error-row').count(),0);assert.equal(await p.locator('#derivationNotebook .review-answer-expression').count(),0);assert.equal(await p.locator('#answerInput').getAttribute('aria-hidden'),'true');assert.equal(await p.locator('#answerEditor').textContent(),'');await p.keyboard.press('ArrowRight');assert.equal(await p.locator('#derivationNotebook .review-error-row').count(),5);assert.equal(await p.locator('#derivationNotebook .review-answer-number').count(),0);assert.match(await questionLabel(p),/第 2 問/);assert.ok(await p.locator('#stepControlButton').isDisabled());await p.keyboard.press('ArrowRight');assert.match(await questionLabel(p),/第 2 問/);await backReview(p);assert.equal(await read(p),stable);return {detail:h,review:first}
 }));
 await test('TP3 formal result with no input timeout still started, only one reviewed question','native Worker controlled monotonic clock',()=>withContext(browser,async c=>{
  const p=await setup(c,base,{controlled:true});await active(p);for(let n=2;n>=0;n--){await setOffset(p,20001);await p.waitForFunction(n=>document.querySelector('#examTP').getAttribute('aria-label')==='TP 残り'+n,n)}await waitResult(p);const h=(await obj(p)).exam.history;verifyDetail(h,{reason:'rowTimeoutLimit',correct:0,miss:0,timeout:3});assert.equal(h.questions[0].started,true);assert.deepEqual(h.questions[0].answers.map(x=>[x.kind,x.result,x.value]),Array(3).fill(['rowTimeout','rowTimeout','']));assert.ok(h.questions.slice(1).every(x=>!x.started));const stable=await read(p);await review(p);assert.equal(await p.locator('#judgeDerivationButton').isDisabled(),true);assert.equal(await p.locator('#stepControlButton').isDisabled(),true);assert.match(await p.locator('#derivationNotebook').innerText(),/時間切れ/);await backReview(p);assert.equal(await read(p),stable);return h
 }));
 for(const hasInput of [false,true])await test('overall timeout formal end '+(hasInput?'unsubmitted input':'zero attempted')+' detail/review','native Worker controlled monotonic clock',()=>withContext(browser,async c=>{
  const p=await setup(c,base,{controlled:true,raw:record('112101',{streak:true})});await active(p);await expire(p,hasInput);const h=(await obj(p)).exam.history;verifyDetail(h,{reason:'timeUp',correct:0,miss:0,timeout:0});assert.equal(h.questions[0].started,hasInput);assert.ok(h.questions.slice(1).every(x=>!x.started));assert.equal((await obj(p)).exam.summary.currentConsecutiveCorrectCount,0);
  if(hasInput){assert.deepEqual(h.questions[0].answers.map(x=>[x.kind,x.result,x.value]),[['unsubmittedAtTimeUp','unsubmitted','9']]);const r=await read(p);await review(p);assert.match(await p.locator('#derivationNotebook').innerText(),/未提出/);assert.equal(await p.locator('#derivationNotebook .review-error-row').count(),0);assert.equal(await p.locator('#derivationNotebook .review-answer-expression').count(),0);assert.equal(await p.locator('#derivationNotebook .review-answer-number').count(),0);await backReview(p);assert.equal(await read(p),r)}
  else assert.equal(await resultButton(p,'結果を見る').isDisabled(),true);
  return h
 }));
 for(const id of allIds)await test('formal result per configured phase plus latest overwrite '+id,'native HTML Worker synthetic material 17 sections',()=>withContext(browser,async c=>{
  const phases=id==='112202'?['early','middle','late']:['early','late'],p=await setup(c,base,{id,member:'9999',controlled:true,raw:record(id,{clear:0,stars:0,notice:Object.fromEntries(phases.filter(x=>x!=='early').map(x=>[x,true]))})});
  let seen=[],before=await obj(p,id);for(let i=0;i<phases.length;i++){const phase=phases[i];await active(p,{teacherPhase:phase});await expire(p,true);let a=await obj(p,id),h=a.exam.history;verifyDetail(h,{phase,reason:'timeUp',count:counts[id],correct:0,miss:0,timeout:0});assert.equal(a.exam.phases[phase].examCount,1);if(i)assert.notEqual(h.examId,seen.at(-1).examId);assertPreserved(before,a);assert.equal(await formalWrites(p),i+1);seen.push({phase,examId:h.examId,seed:h.seed,count:h.questions.length});await endExam(p)}
  let a=await obj(p,id);assert.equal(a.exam.history.phase,phases.at(-1));assert.equal(Object.values(a.exam.phases).reduce((n,e)=>n+e.examCount,0),phases.length);assert.equal(new Set(seen.map(x=>x.seed)).size,phases.length);return seen
 }));
 await test('definite quota result failure keeps old raw and no formal dialog, manual retry same result once','native injected LocalStorage quota',()=>withContext(browser,async c=>{
  const p=await setup(c,base,{controlled:true,raw:record('112101',{streak:true})});await active(p);let b=await read(p);await p.evaluate(()=>{stage107Fault='quota'});await replace(p,'9');await setOffset(p,300001);await failDialog(p).waitFor({state:'visible'});assert.equal(await result(p).count(),0);assert.equal(await read(p),b);assert.equal(await formalWrites(p),0);assert.match(await failDialog(p).innerText(),/未保存|保存/);assert.equal(await failDialog(p).getByRole('button',{name:'再挑戦する',exact:true}).count(),0);await p.locator('#examResultSaveRetry').click();await waitResult(p);let h=(await obj(p)).exam.history;verifyDetail(h,{reason:'timeUp',correct:0,miss:0,timeout:0});assert.equal(await formalWrites(p),1);assert.equal((await obj(p)).exam.phases.early.examCount,3);await endExam(p);return h
 }));
 await test('uncertain readback after native write: receipt confirmation no second write or double count','native injected readback mismatch',()=>withContext(browser,async c=>{
  const p=await setup(c,base,{controlled:true});await active(p);await p.evaluate(()=>{stage107Fault='readback'});await setOffset(p,300001);await failDialog(p).waitFor({state:'visible'});assert.equal(await result(p).count(),0);let b=await read(p);let h=JSON.parse(b).exam.history;assert.equal(await formalWrites(p),1);assert.equal(JSON.parse(b).exam.phases.early.examCount,1);await p.locator('#examResultSaveRetry').click();await waitResult(p);assert.equal(await read(p),b);assert.equal(await formalWrites(p),1);return h.examId
 }));
 await test('pending failed result + external resetEpoch never resurrects old result','native injected quota then external writer',()=>withContext(browser,async c=>{
  const p=await setup(c,base,{controlled:true});await active(p);await p.evaluate(()=>{stage107Fault='quota'});await setOffset(p,300001);await failDialog(p).waitFor({state:'visible'});let b=await obj(p);b.exam.resetEpoch='eeeeeeeeeeeeeeeeeeeeeeeeeeeeeeee';const raw=JSON.stringify(b);let peer=await c.newPage();await peer.goto(base+'/fx/fast/blank.html');await peer.evaluate(({k,raw})=>localStorage.setItem(k,raw),{k:examKey('112101'),raw});await p.locator('#examResultSaveRetry').click();await failDialog(p).waitFor({state:'visible'});assert.equal(await result(p).count(),0);assert.equal(await read(p),raw);assert.equal(await formalWrites(p),0);return 'resetEpoch protected'
 }));
 await test('pending failed result and changed member preserve old raw, no second formal attempt','native injected quota + changed identity',()=>withContext(browser,async c=>{
  const p=await setup(c,base,{controlled:true});await active(p);let b=await read(p);await p.evaluate(()=>stage107Fault='quota');await setOffset(p,300001);await failDialog(p).waitFor({state:'visible'});await p.evaluate(()=>localStorage.setItem('mathlab_number','1112'));await p.locator('#examResultSaveRetry').click();await failDialog(p).waitFor({state:'visible'});assert.equal(await result(p).count(),0);assert.equal(await read(p),b);assert.equal(await formalWrites(p),0);return 'member change blocked pending result'
 }));
 await test('active second tab or generation failure no formal result or stale write','native Worker+BC',()=>withContext(browser,async c=>{
  const p=await setup(c,base,{controlled:true,raw:record('112101',{streak:true})});await active(p);let b=await read(p),peer=await c.newPage();await peer.goto(base+'/fx/fast/blank.html');await peer.addScriptTag({url:base+'/fx/fast/mathlab_storage_gate.js'});let r=await peer.evaluate(async()=>{window.peerGate=MathLabStorageGate.create();return peerGate.ready()});assert.equal(r.ok,false);await p.locator('#learningSaveFailureDialog').waitFor({state:'visible'});assert.equal(await read(p),b);assert.equal(await formalWrites(p),0);assert.equal(await result(p).count(),0);return r.code
 }));
 await test('independent verification rejection leaves all prior state unchanged','native Worker failure',()=>withContext(browser,async c=>{
  const p=await setup(c,base,{scenario:'valFail',raw:record('112101',{streak:true})});await enter(p);const b=await read(p);await begin(p);await p.locator('#generationFailureDialog').waitFor({state:'visible'});assert.equal(await read(p),b);assert.equal(await formalWrites(p),0);assert.equal(await result(p).count(),0);return 'verification rejected'
 }));
 await test('abort saves only current streak reset, no formal history/counters, generation failure no write','native Worker IDB',()=>withContext(browser,async c=>{
  const p=await setup(c,base,{raw:record('112101',{streak:true}),controlled:true});await active(p);let b=await obj(p);await abortConfirm(p,false);assert.deepEqual(await obj(p),b);await abortConfirm(p,true);let a=await obj(p);assert.equal(await formalWrites(p),0);assert.equal(a.exam.phases.early.currentConsecutiveCorrectCount,0);assert.equal(a.exam.summary.currentConsecutiveCorrectCount,0);assert.equal(a.exam.phases.early.examCount,b.exam.phases.early.examCount);assert.deepEqual(a.exam.history,b.exam.history);assertPreserved(b,a);return a.exam.summary
 }));
 await test('result retry uses new seed, no mutation before next formal end; recent reading returns to entry and start record','native HTML Worker IDB',()=>withContext(browser,async c=>{
  const p=await setup(c,base,{controlled:true});await active(p);await expire(p,true);let saved=await read(p);let h=JSON.parse(saved).exam.history;await resultButton(p,'再挑戦する').click();await waitState(p,'entry');assert.equal(await read(p),saved);await p.locator('#stepControlButton').click();await p.locator('#practiceScreen[data-review-mode="true"]').waitFor({state:'visible'});await backReview(p);await waitState(p,'entry');assert.equal(await read(p),saved);await begin(p);await waitState(p,'active');const requests=(await getAudit(p)).requests;assert.notEqual(requests.at(-1).request.seed,h.seed);assert.equal(await read(p),saved);await expire(p,true);await endExam(p);await startRecord(p);const raw=await read(p);await p.locator('#recordLatestResult').click();await p.locator('#practiceScreen[data-review-mode="true"]').waitFor({state:'visible'});await backReview(p);await p.waitForFunction(()=>document.querySelector('#stage').dataset.view==='records');assert.equal(await read(p),raw);return 'review returns actual origin'
 }));
 for(const oldVersion of [1,0])await test('old-generation '+oldVersion+' saved detail reads saved questions/answers without Worker regeneration and no write','native read-only history review',()=>withContext(browser,async c=>{
  let original;{const p=await setup(c,base,{controlled:true});await active(p);await expire(p,true);original=await obj(p);await p.close()}
  const h=original.exam.history;h.generationVersion=oldVersion;original.round.currentRound.generationVersion=2;original.round.currentRound.seed='mathlab:112101:2:1:practice';h.questions[0].question.id='999';h.questions[0].question.terms=[[41,1],[2,1]];h.questions[0].question.answer=[43,1];h.questionIdentities[0]='historical-identity';const raw=JSON.stringify(original);
  const p=await setup(c,base,{raw,controlled:true,scenario:'oldView'});await startRecord(p);assert.equal(await p.locator('#recordLatestResult').isDisabled(),false);await p.locator('#recordLatestResult').click();await p.locator('#practiceScreen[data-review-mode="true"]').waitFor({state:'visible'});assert.match(await p.locator('#practiceScreen .question-formula').innerText(),/41/);assert.deepEqual(JSON.parse(await read(p)).exam.history.questions[0].question.answer,[43,1]);assert.equal(await p.locator('#answerInput').getAttribute('aria-hidden'),'true');assert.equal(await p.locator('#answerEditor').textContent(),'');assert.equal(await p.locator('#practiceScreen .review-correct-expression').count(),0);assert.equal((await getAudit(p)).created,0);assert.equal((await getAudit(p)).labels?.length??0,0);assert.equal(await read(p),raw);await backReview(p);assert.equal(await read(p),raw);return h.generationVersion
 }));
 await test('record seven rows, current phase best only, aggregate counters/date/streak, historical stage expansion read-only','native actual record UI',()=>withContext(browser,async c=>{
  const id='112101',r=JSON.parse(record(id,{round:2,clear:100,stars:100,notice:{late:true}}));const early=r.exam.phases.early,late=r.exam.phases.late;
  Object.assign(early,{examCount:5,clearCount:4,noMistakeClearCount:2,totalCorrect:45,bestTime:12345,lastExamAt:'2026-12-26T00:00:00Z',currentConsecutiveCorrectCount:2,consecutiveCorrectRecord:7});
  Object.assign(late,{examCount:2,clearCount:1,noMistakeClearCount:1,totalCorrect:12,bestTime:23456,lastExamAt:'2026-12-27T00:00:00Z',currentConsecutiveCorrectCount:5,consecutiveCorrectRecord:5});
  Object.assign(r.exam.summary,{currentConsecutiveCorrectCount:7,consecutiveCorrectRecord:9});r.exam.lastUpdated=late.lastExamAt;r.badges.learning={earnedAt:fixtureTime,starCount:200};
  const raw=JSON.stringify(r);assert.equal(schema.inspect(raw,{materialId:id,generationVersion:1,problemSetId:'isolated-worker-fixture'}).exam.writable,true);const p=await setup(c,base,{id,raw});await startRecord(p);const label=await p.locator('#recordScreen .record-right-inner .record-stat-label').allTextContents();assert.equal(label.length,7);assert.match(label.join('|'),/受検回数.*クリア回数.*ノーミスクリア回数.*最短クリア時間.*平均正解数.*現在の連続正解数.*最高連続正解記録/);assert.doesNotMatch(label.join('|'),/タイムアップ/);assert.match(label[3],/後期/);
  assert.equal(await p.locator('#recordAttempts').innerText(),'7回');assert.equal(await p.locator('#recordClears').innerText(),'5回');assert.equal(await p.locator('#recordPerfects').innerText(),'3回');assert.equal(await p.locator('#recordBestTime').innerText(),'0:23.4');assert.equal(await p.locator('#recordAverage').innerText(),'8.1問');const values=await p.locator('#recordScreen .record-right-inner .record-stat-value').allTextContents();assert.match(values[5],/7/);assert.match(values[6],/9/);assert.match(await p.locator('#recordLastDate').innerText(),/受検日/);
  const stage=p.locator('#recordRoundHistory .record-round-item').first();await stage.click();assert.match(await p.locator('#recordRoundHistory .record-round-detail').first().innerText(),/100問/);await stage.click();assert.equal(await read(p,id),raw);return {label,values,last:await p.locator('#recordLastDate').innerText()}
 }));
 await test('no attempt record safe zero and placeholders; latest unavailable, no write','native actual record UI',()=>withContext(browser,async c=>{
   const p=await setup(c,base);const b=await read(p);await startRecord(p);assert.equal(await p.locator('#recordAttempts').innerText(),'0回');assert.equal(await p.locator('#recordClears').innerText(),'0回');assert.equal(await p.locator('#recordPerfects').innerText(),'0回');assert.match(await p.locator('#recordBestTime').innerText(),/-:--\.-/);assert.match(await p.locator('#recordAverage').innerText(),/--\.-/);assert.equal(await p.locator('#recordLatestResult').isDisabled(),true);assert.equal(await read(p),b);return 'no record safe'
 }));
 await test('practice ignored/pending/intermediate no records; imperfect cleared retry remains clear, clean retry upgrades one star, star review read-only','native exercise UI IDB',()=>withContext(browser,async c=>{
  const p=await setup(c,base,{member:'9999',raw:record('112101',{clear:1,stars:0})});const select=async()=>{await p.locator('#selectionGrid button').first().click();await p.waitForFunction(()=>document.querySelector('#stage').dataset.view==='practice')};const toList=async()=>{await back(p);await p.waitForFunction(()=>document.querySelector('#stage').dataset.view==='selection')};
  await p.locator('[data-menu="問題演習"]').click();await p.waitForFunction(()=>document.querySelector('#stage').dataset.view==='selection');await select();await p.locator('#judgeDerivationButton').filter({hasText:'再挑戦'}).click();await p.waitForFunction(()=>document.querySelector('#judgeDerivationButton').textContent==='判定');let b=await read(p);
  await judge(p);await judgeInput(p,'99');await judgeInput(p,'98');await judgeInput(p,'1');assert.equal(await read(p),b);await judgeInput(p,'9');await p.waitForFunction(k=>JSON.parse(localStorage.getItem(k)).practice.totalIncorrect===2,examKey('112101'));let a=await obj(p);assert.equal(a.round.currentRound.progress.q001.isCleared,true);assert.equal(a.round.currentRound.progress.q001.latestClearNoMiss,false);await judgeInput(p,'3');await p.waitForFunction(k=>JSON.parse(localStorage.getItem(k)).practice.totalCorrect===2,examKey('112101'));await toList();await select();await p.locator('#judgeDerivationButton').filter({hasText:'再挑戦'}).click();await p.waitForFunction(()=>document.querySelector('#judgeDerivationButton').textContent==='判定');await judgeInput(p,'3');await p.waitForFunction(k=>JSON.parse(localStorage.getItem(k)).round.currentRound.progress.q001.latestClearNoMiss===true,examKey('112101'));a=await obj(p);assert.equal(a.round.currentRound.progress.q001.hasFirstAttemptMistake,true);assert.equal(a.round.currentRound.progress.q001.latestClearNoMiss,true);assert.equal(a.round.currentRound.noMissClearCount,0);assert.equal(a.round.currentRound.clearCount,1);assert.equal(a.practice.totalCorrect,3);
  await toList();let stable=await read(p);await select();assert.equal(await p.locator('#judgeDerivationButton').isDisabled(),true);await p.keyboard.press('9');await toList();assert.equal(await read(p),stable);assert.deepEqual(a.exam,JSON.parse(b).exam);return {practice:a.practice,latest:a.round.currentRound.progress.q001}
 }));
 await test('exercise 100th star records completion datetime, next stage opens, practice and exam storage independent','native practice UI IDB',()=>withContext(browser,async c=>{
  const p=await setup(c,base,{member:'1111',raw:record('112101',{stars:99,clear:99})});await p.locator('[data-menu="問題演習"]').click();await p.waitForFunction(()=>document.querySelector('#stage').dataset.view==='selection');await p.locator('#selectionGrid button').nth(99).click();await p.waitForFunction(()=>document.querySelector('#stage').dataset.view==='practice');const before=await obj(p);await replace(p,'102');await judge(p);await p.waitForFunction(k=>JSON.parse(localStorage.getItem(k)).round.currentRound.noMissClearCount===100,examKey('112101'));const a=await obj(p);assert.ok(a.round.currentRound.completedAt);assert.ok(a.round.roundRecords.some(x=>x.roundNumber===1&&x.completedAt));assert.deepEqual(a.exam,before.exam);assert.deepEqual(a.examBadges,before.examBadges);const completed=a.round.currentRound.completedAt;await back(p);await p.waitForFunction(()=>document.querySelector('#stage').dataset.view==='selection');assert.equal(await p.locator('#selectionNext').isVisible(),true);await p.locator('#selectionNext').click();await p.locator('#stageAdvanceDialog').waitFor({state:'visible'});await p.locator('#stageAdvanceDialog').getByRole('button',{name:/ステージ2.*へ/}).click();await p.waitForFunction(k=>JSON.parse(localStorage.getItem(k)).round.currentRound.roundNumber===2,examKey('112101'));let advanced=await obj(p);assert.equal(advanced.round.currentRound.noMissClearCount,0);assert.equal(advanced.round.roundRecords.find(x=>x.roundNumber===1).completedAt,completed);assert.deepEqual(advanced.exam,before.exam);return {completed,stage:advanced.round.currentRound.roundNumber}
 }));
 }catch(e){report.fatal=e.stack||String(e);console.error('FATAL',report.fatal)}
 finally{if(browser)await browser.close().catch(()=>{});if(server.listening)await new Promise(r=>server.close(r));report.passed=report.cases.filter(x=>x.pass).length;report.total=report.cases.length;if(output){fs.mkdirSync(path.dirname(path.resolve(output)),{recursive:true});fs.writeFileSync(output,JSON.stringify(report,null,2)+'\n')}console.log(JSON.stringify({browser:report.browser,passed:report.passed,total:report.total,fatal:report.fatal},null,2));if(report.fatal||report.passed!==report.total)process.exitCode=1}
})();
