'use strict';
// Native focused browser regression of the actual candidate HTML and saved
// exam lifecycle. Test-only HTTP server, synthetic member, no live data.
const fs=require('fs'),path=require('path'),http=require('http'),A=require('node:assert/strict'),crypto=require('crypto'),pw=require('playwright');
const argv=process.argv.slice(2),arg=(k,d)=>argv.includes(k)?argv[argv.indexOf(k)+1]:d;
const root=path.resolve(arg('--repo',path.resolve(__dirname,'..')),'mathlab'),engine=arg('--browser','chromium'),out=path.resolve(arg('--json','review-ui-focused.json'));
const E=require(root+'/mathlab_engine.js');global.MathLABEngine=E;
const S=require(root+'/mathlab_storage_schema.js'),M=require(root+'/112101_mathlab.js'),id='112101';
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const report={scope:'isolated candidate native UI with synthetic records, actual exam input/Worker/history, no product override or real data',engine,sources:Object.fromEntries(['mathlab.html','mathlab_review_reasons.js','mathlab_judgment.js','mathlab_exam_runtime.js','112101_mathlab.js'].map(n=>[n,sha(fs.readFileSync(path.join(root,n)))])),cases:[],fatal:null};
const MIME={'.html':'text/html','.js':'application/javascript','.css':'text/css','.png':'image/png','.svg':'image/svg+xml','.woff':'font/woff'};
const mj=path.dirname(require.resolve('mathjax/es5/tex-chtml.js'));
const server=http.createServer((req,res)=>{const u=new URL(req.url,'http://localhost'),f=path.resolve(root,u.pathname.slice(1));if(!f.startsWith(root+path.sep)||!fs.existsSync(f)||!fs.statSync(f).isFile())return res.writeHead(404).end();res.writeHead(200,{'content-type':MIME[path.extname(f)]||'application/octet-stream','cache-control':'no-store'});res.end(fs.readFileSync(f));});
let browser,base,stored;
const raw=p=>p.evaluate(()=>localStorage.getItem('mathlab_test_112101'));
const lp=(p,n)=>p.waitForFunction(n=>document.querySelector('#examLP').getAttribute('aria-label')==='LP 残り'+n,n);
const verdict=(p,s)=>p.waitForFunction(s=>document.querySelector('#derivationHintHeading').dataset.verdict===s,s);
const waitState=(p,s)=>p.waitForFunction(s=>document.querySelector('#practiceScreen').dataset.examState===s,s,{timeout:20000});
async function waitReady(p){await p.waitForFunction(()=>window.MathJax?.version==='3.2.2'&&document.querySelector('#practiceScreen .question-formula mjx-container'),null,{timeout:20000});}
async function enter(p){await p.locator('[data-menu="検定に挑戦"]').click();await p.locator('#examTeacherPhaseDialog [data-exam-phase="early"]').click();await waitState(p,'entry');if(await p.locator('#examPhaseNoticeOK').isVisible())await p.locator('#examPhaseNoticeOK').click();await p.locator('#judgeDerivationButton').click();await waitState(p,'active');await waitReady(p);return p.evaluate(()=>window.__reviewFocusedWorkers.find(x=>x.type==='result'&&x.result?.ok)?.result.set);}
function intermediate(q){const c={question:q,input:'',mode:'practice',roundNumber:1,phase:null,reachedStage:0,currentStage:1,forceTarget:1,acceptedSteps:[],acceptedStageSteps:[],answerHistory:[],materialIncorrectCount:0,stageIncorrectCount:0};const t=M.getForcedModel(c);A.equal(M.judgeInput({...c,input:t||'',mode:'exam',roundNumber:null,phase:'early',forceTarget:null}).result,'intermediate');return t}
const final=q=>String(q.terms[0][0]+q.terms[1][0]);
async function put(p,text,clear=false){if(clear)await p.locator('#backControlButton').click();await p.locator('#answerEditor').focus();for(const k of String(text))await p.keyboard.press(k);await p.waitForTimeout(50)}
async function hit(p){await p.locator('#judgeDerivationButton').click();await p.waitForTimeout(100)}
async function review(p){await p.locator('#examResultDialog').waitFor({state:'visible'});const saved=await raw(p),h=JSON.parse(saved).exam.history;A.equal(h.result,'mistakeLimit');A.equal(h.incorrectCount,5);await p.locator('#examResultDialog').getByRole('button',{name:'結果を見る'}).click();await p.waitForFunction(()=>document.querySelector('#practiceScreen').dataset.reviewMode==='true');await waitReady(p);return {saved,h};}
const selected=p=>p.locator('#derivationNotebook .review-error-row[aria-pressed="true"]');
const rows=p=>p.locator('#derivationNotebook .review-answer-item');
const detail=p=>p.locator('#derivationHintBody').innerText();
async function noCorrectDOM(p){const r=await p.evaluate(()=>({aria:document.querySelector('#answerInput').getAttribute('aria-hidden'),visibility:getComputedStyle(document.querySelector('#answerInput')).visibility,answer:document.querySelector('#answerEditor').innerHTML,left:document.querySelector('#leftAnswerEditor').innerHTML,numbers:document.querySelectorAll('#derivationNotebook .review-answer-number').length,correct:document.querySelectorAll('#derivationNotebook .is-correct,.review-correct-expression').length,formula:document.querySelector('#derivationHintFormula').textContent}));
 A.equal(r.aria,'true');A.equal(r.visibility,'hidden');A.equal(r.answer,'');A.equal(r.left,'');A.equal(r.numbers,0);A.equal(r.correct,0);A.equal(r.formula,'');return r}
async function isolated(viewport,fn){const c=await browser.newContext({viewport,hasTouch:viewport.width<1200}),p=await c.newPage(),errors=[];
try{
 await c.route('**/*',route=>{const u=route.request().url();if(u.startsWith(base))return route.continue();const prefix='https://cdn.jsdelivr.net/npm/mathjax@3/es5/';if(u.startsWith(prefix)){const f=path.resolve(mj,u.slice(prefix.length).split('?')[0]);if(f.startsWith(mj+path.sep)&&fs.existsSync(f))return route.fulfill({path:f,headers:{'access-control-allow-origin':'*','content-type':MIME[path.extname(f)]||'application/octet-stream'}})}return route.abort()});
 p.setDefaultTimeout(20000);p.on('pageerror',e=>errors.push(String(e)));
 await p.addInitScript(({stored})=>{if(!sessionStorage.getItem('review-focused')){localStorage.setItem('mathlab_number','9999');localStorage.setItem('mathlab_nickname','synthetic review test');localStorage.setItem('mathlab_handedness','right');localStorage.setItem('mathlab_test_112101',stored);localStorage.setItem('mathlab_other_setting','SYNTHETIC_SENTINEL');sessionStorage.setItem('review-focused','1');}const Real=Worker;window.__reviewFocusedWorkers=[];window.Worker=class extends Real{constructor(...args){super(...args);this.addEventListener('message',e=>window.__reviewFocusedWorkers.push(structuredClone(e.data)))}};},{stored});
 await p.goto(base+'/mathlab.html?material=112101',{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>document.querySelector('#stage')?.style.visibility==='visible');A.equal(await p.evaluate(()=>MathLabMaterial.metadata.materialId),id);
 const obs=await fn(p);A.equal(errors.length,0,errors.join('\n'));A.equal(await p.evaluate(()=>localStorage.getItem('mathlab_other_setting')),'SYNTHETIC_SENTINEL');return obs;
}finally{await c.close()}}
async function tc(name,viewport,fn){try{const observed=await isolated(viewport,fn);report.cases.push({name,viewport,pass:true,observed});console.log('PASS',name,viewport.width)}catch(e){report.cases.push({name,viewport,pass:false,error:String(e.stack||e)});console.error('FAIL',name,e.message)}}
(async()=>{try{
 const generated=await E.generateRound({roundNumber:1},M);A.equal(generated.ok,true);
 const r=S.newRecord({materialId:id}),set=generated.set,order=set.questions.map(q=>'q'+String(q.number).padStart(3,'0')),progress=Object.fromEntries(order.map(k=>[k,{isCleared:true,hasFirstAttemptMistake:false,latestClearNoMiss:true}]));
 r.round.currentRound={roundNumber:1,questions:Object.fromEntries(order.map((k,i)=>[k,set.questions[i]])),questionOrder:order,progress,currentQuestionIndex:0,noMissClearCount:100,clearCount:0,generationVersion:set.generationVersion,problemSetId:set.problemSetId,seed:set.seed,plan:set.plan,completedAt:'2026-12-30T00:00:00Z'};
 r.practice.problems=Object.fromEntries(order.map(k=>['1:'+k,{status:'noMissClear'}]));r.practice.totalCorrect=100;r.practice.totalIncorrect=0;
 stored=JSON.stringify(r);A.equal(S.inspect(stored,{materialId:id,generationVersion:set.generationVersion,problemSetId:set.problemSetId}).practice.writable,true);
 await new Promise((ok,fail)=>server.listen(0,'127.0.0.1',ok).once('error',fail));base='http://127.0.0.1:'+server.address().port;
 browser=await pw[engine].launch({headless:true,...(engine==='chromium'?{args:['--no-sandbox']}:{})});report.browserVersion=browser.version();
 for(const viewport of [{width:1280,height:800},{width:1024,height:683}]){
  await tc('mixed correct/incorrect same TeX, objective reasons, keyboard and raw preservation',viewport,async p=>{
   const set=await enter(p),q=set.questions[0],expr=intermediate(q);
   await put(p,expr);await hit(p);await verdict(p,'intermediate');await lp(p,5);
   await put(p,expr);await hit(p);await lp(p,4);await hit(p);await lp(p,4);
   for(const [text,n] of [['-6-',3],[expr,2],['(',1],[expr,0]]){await put(p,text,true);await hit(p);if(n)await lp(p,n)}
   const {saved,h}=await review(p),history=h.questions[0].answers;
   A.deepEqual(history.map(a=>[a.value,a.result]),[[expr,'intermediate'],[expr,'incorrect'],['-6-','incorrect'],[expr,'incorrect'],['(','incorrect'],[expr,'incorrect']]);
   await p.waitForFunction(()=>document.querySelectorAll('#derivationNotebook .review-error-row').length===3);
   A.equal(await rows(p).count(),3);A.equal(await selected(p).count(),1);A.equal(await selected(p).locator('.review-answer-status').innerText(),'不正解');
   const first=await detail(p);A.ok(!first.includes('かっこの対応')&&!first.includes('式が途中'));
   await rows(p).nth(1).click();A.equal(await selected(p).locator('.review-answer-status').innerText(),'式未完成');A.ok((await detail(p)).includes('式が途中で終わっています。'));A.ok(!(await detail(p)).includes('かっこの対応'));
   await rows(p).nth(1).focus();await p.keyboard.press('ArrowDown');A.equal(await selected(p).locator('.review-answer-status').innerText(),'式未完成 他');const multi=await detail(p);A.ok(multi.includes('式が途中で終わっています。')&&multi.includes('かっこの対応が合っていません。'));
   const qlabel=await p.locator('#practiceScreen .question-label').innerText();await p.keyboard.press('Enter');A.equal(await p.locator('#practiceScreen .question-label').innerText(),qlabel);await p.keyboard.press('Space');A.equal(await selected(p).locator('.review-answer-status').innerText(),'式未完成 他');
   await p.keyboard.press('ArrowUp');A.equal(await selected(p).locator('.review-answer-status').innerText(),'式未完成');
   await p.waitForTimeout(300);const hidden=await noCorrectDOM(p);A.equal(await raw(p),saved);return {history,first,multi,hidden,savedSHA:sha(saved)};
  });
  await tc('pure correct row and answer hidden, previous/next selection reset',viewport,async p=>{
   const set=await enter(p),q=set.questions[0],expr=intermediate(q);await put(p,expr);await hit(p);await verdict(p,'intermediate');await put(p,final(q));await hit(p);
   await p.waitForFunction(()=>document.querySelector('#practiceScreen .question-label').textContent.includes('2'));
   for(const [text,n] of [['999',4],['998',3],['997',2],['996',1],['995',0]]){await put(p,text,n!==4);await hit(p);if(n)await lp(p,n)}
   const {saved,h}=await review(p);A.deepEqual(h.questions[0].answers.map(a=>a.result),['intermediate','correct']);
   A.equal(await p.locator('#derivationNotebook .review-error-row').count(),0);A.ok((await detail(p)).includes('不正解の入力はありません'));await noCorrectDOM(p);
   await p.locator('#stepControlButton').click();A.equal(await selected(p).locator('.review-answer-status').innerText(),'不正解');A.equal(await p.locator('#derivationNotebook .review-error-row').count(),5);
   await rows(p).nth(2).click();A.equal(await rows(p).nth(2).getAttribute('aria-pressed'),'true');
   await p.keyboard.press('ArrowLeft');A.equal(await p.locator('#derivationNotebook .review-error-row').count(),0);await noCorrectDOM(p);
   await p.keyboard.press('ArrowRight');A.equal(await rows(p).nth(0).getAttribute('aria-pressed'),'true');await p.waitForTimeout(400);await noCorrectDOM(p);
   A.equal(await raw(p),saved);return {first:h.questions[0].answers,second:h.questions[1].answers,savedSHA:sha(saved)};
  });
 }
}catch(e){report.fatal=String(e.stack||e);console.error(report.fatal)}finally{if(browser)await browser.close();if(server.listening)await new Promise(r=>server.close(r));fs.writeFileSync(out,JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify({cases:report.cases.map(c=>c.pass),fatal:report.fatal}));if(report.fatal||report.cases.length!==4||report.cases.some(c=>!c.pass))process.exitCode=1;}
})();
