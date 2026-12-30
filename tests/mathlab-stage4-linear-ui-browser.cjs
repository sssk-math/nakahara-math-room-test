#!/usr/bin/env node
'use strict';
/* Browser integration with actual common HTML, storage, judgment, Worker, and
 * synthetic 122101 route only; no new production material file or registration. */
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict'),crypto=require('node:crypto'),pw=require('playwright');
const root=path.resolve(__dirname,'../mathlab'),fixture=fs.readFileSync(path.join(__dirname,'fixtures/mathlab-stage4-linear-material.js'),'utf8');
const cli=process.argv.slice(2),arg=(n,d)=>cli.includes(n)?cli[cli.indexOf(n)+1]:d,engine=arg('--browser','chromium'),output=arg('--json',null),exe=arg('--executable',undefined);
const report={scope:'Actual common HTML/MathJax/Worker/Storage on localhost; test-only HTTP response modifies pending synthetic fixture access, not production catalog; real records and physical PC/iPad untouched',cases:[],engine,artifacts:{},fatal:null};
for(const n of fs.readdirSync(root))if(/^mathlab.*\.(js|html|css)$/.test(n)||n==='index.html')report.artifacts[n]=crypto.createHash('sha256').update(fs.readFileSync(path.join(root,n))).digest('hex');
report.artifacts.fixture=crypto.createHash('sha256').update(fixture).digest('hex');report.artifacts.suite=crypto.createHash('sha256').update(fs.readFileSync(__filename)).digest('hex');
let mathJaxDir;try{mathJaxDir=path.dirname(require.resolve('mathjax/es5/tex-chtml.js'))}catch{}
const MIMES={'.html':'text/html','.js':'application/javascript','.css':'text/css','.png':'image/png','.svg':'image/svg+xml','.woff':'font/woff'};
const server=http.createServer((req,res)=>{
 const url=new URL(req.url,'http://localhost'),m=url.pathname.match(/^\/fx\/([^/]+)\/(.+)$/);if(!m)return res.writeHead(404).end();
 const [,scene,name]=m;
 if(name==='blank.html'){res.setHeader('content-type','text/html');return res.end('<!doctype html><title>isolated peer</title>')}
 if(name==='122101_mathlab.js'){res.setHeader('content-type','application/javascript');return res.end('globalThis.__fixtureId="122101";globalThis.__fixtureScenario='+JSON.stringify(scene)+';'+fixture)}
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
async function isolated(scene,fn){
 const c=await browser.newContext({viewport:{width:1024,height:768},hasTouch:true});let p;
 try{
 await c.route('**/*',r=>{const u=r.request().url();if(u.startsWith(base))return r.continue();let prefix='https://cdn.jsdelivr.net/npm/mathjax@3/es5/';if(mathJaxDir&&u.startsWith(prefix)){const local=path.resolve(mathJaxDir,u.slice(prefix.length).split('?')[0]);if(local.startsWith(mathJaxDir+path.sep)&&fs.existsSync(local))return r.fulfill({path:local,headers:{'access-control-allow-origin':'*','content-type':MIMES[path.extname(local)]||'application/octet-stream'}})}return r.abort()});
 p=await c.newPage();p.setDefaultTimeout(15000);const diagnostics=[];p.on('pageerror',e=>diagnostics.push(e.stack||String(e)));
 await p.addInitScript(()=>{
 if(!sessionStorage.getItem('linear-fixture-init')){localStorage.setItem('mathlab_number','9999');localStorage.setItem('mathlab_nickname','synthetic isolated teacher');localStorage.setItem('mathlab_handedness','right');localStorage.setItem('mathlab_test_112101','SYNTHETIC_SENTINEL_DO_NOT_CHANGE');localStorage.setItem('mathlab_other_setting','SYNTHETIC_SETTING');sessionStorage.setItem('linear-fixture-init','1')}
 const Native=Worker;window.requests=[];window.responses=[];window.nativeErrors=[];window.Worker=class extends Native{postMessage(m,...a){requests.push(structuredClone(m));return super.postMessage(m,...a)}constructor(...a){super(...a);this.addEventListener('message',e=>responses.push(e.data));this.addEventListener('error',e=>nativeErrors.push(String(e.message)))}};
 });
 await p.goto(base+'/fx/'+scene+'/mathlab.html?material=122101',{waitUntil:'domcontentloaded'});
 if(scene!=='closed'){await p.waitForFunction(()=>document.querySelector('#stage')?.style.visibility==='visible',null,{timeout:20000});assert.equal(await p.evaluate(()=>MathLabMaterial.metadata.questionType),'linear')}
 return await fn(p,c,diagnostics);
 }catch(e){try{e.diagnostics=await p.evaluate(()=>({url:location.href,view:document.querySelector('#stage')?.dataset.view,exam:document.querySelector('#practiceScreen')?.dataset.examState,body:document.querySelector('#derivationHintBody')?.innerText,heading:document.querySelector('#derivationHintHeading')?.innerText,dialogs:[...document.querySelectorAll('dialog[open]')].map(d=>({id:d.id,text:d.innerText})),requests:window.requests,responses:window.responses?.map(r=>({token:r.token,ok:r.result?.ok,code:r.result?.code})),errors:window.nativeErrors}))}catch{}throw e}
 finally{await c.close()}
}
async function enter(p,phase){await p.locator('[data-menu="検定に挑戦"]').click();await p.locator('#examTeacherPhaseDialog [data-exam-phase='+JSON.stringify(phase)+']').click();await waitState(p,'entry');if(phase!=='early'){await p.locator('#examPhaseNoticeOK').waitFor({state:'visible'});await p.locator('#examPhaseNoticeOK').click();await p.locator('#examPhaseNoticeDialog').waitFor({state:'hidden'})}await p.locator('#judgeDerivationButton').click();await waitState(p,'active')}
async function type(p,s){for(const k of s)await p.locator('[data-math-key='+JSON.stringify(k)+']').first().tap()}
const judge=p=>p.locator('#judgeDerivationButton').click();
async function noHint(p){const out=await p.evaluate(()=>({body:document.querySelector('#derivationHintBody').textContent,formula:document.querySelector('#derivationHintFormula').textContent,heading:document.querySelector('#derivationHintHeading').textContent,verdict:document.querySelector('#derivationHintHeading').dataset.verdict,notebook:document.querySelector('#practiceScreen').textContent.includes('SYNTHETIC_MODEL')}));
 assert.ok(!/SYNTHETIC_.*(?:HINT|MODEL)/.test(out.body+out.formula+out.heading));assert.equal(out.formula,'');assert.equal(out.notebook,false);return out}
(async()=>{
 try{
 await new Promise((r,j)=>server.listen(0,'127.0.0.1',r).once('error',j));base='http://127.0.0.1:'+server.address().port;
 browser=await pw[engine].launch({headless:true,...(engine==='chromium'?{args:['--no-sandbox']}:{}),...(exe?{executablePath:exe}:{})});report.browserVersion=browser.version();
 await tc('unmodified catalog pending entry rejects teacher direct access',()=>isolated('closed',async p=>{await p.waitForFunction(()=>document.querySelector('#stage')?.style.visibility==='hidden'&&document.querySelector('#directAccess')?.style.display!=='none');assert.equal(await read(p),null);assert.equal(await p.evaluate(()=>window.MathLabMaterial===undefined),true);return 'pending rejected'}));
 for(const [phase,count,row] of [['early',8,30],['middle',6,45],['late',5,60]])await tc('actual UI '+phase+' config, 5 exam hint checkpoints, autonomous intermediate, saved history',()=>isolated('fast',async(p,c,errors)=>{
  await enter(p,phase);
  const answer=await p.evaluate(()=>responses.at(-1).result.set.questions[0].answer.coefficient[0]);
  assert.equal(answer,2);
  assert.equal(await p.evaluate(()=>requests.at(-1).request.count),count);
  assert.match(await p.locator('#practiceScreen .question-label').innerText(),new RegExp('全 '+count+' 問'));
  const startRow=Number(await p.locator('#rowTimerDisplay').innerText());assert.ok(startRow>row-5&&startRow<=row,startRow+' vs '+row);
  await p.waitForFunction(()=>window.MathJax?.version==='3.2.2'&&document.querySelector('#practiceScreen .question-formula mjx-container'));
  const initial=await read(p),observed=[];
  observed.push(await noHint(p)); // immediate
  await type(p,'9');await judge(p);await p.waitForFunction(()=>document.querySelector('#examLP').getAttribute('aria-label')==='LP 残り4');observed.push(await noHint(p));
  // Retype after an incorrect submission; the common UI normally retains the answer.
  await judge(p);assert.equal(await p.locator('#examLP').getAttribute('aria-label'),'LP 残り4');await p.keyboard.press('Backspace');await type(p,'8');await judge(p);await p.waitForFunction(()=>document.querySelector('#examLP').getAttribute('aria-label')==='LP 残り3');observed.push(await noHint(p));
  // Clear physical input using common backspace and send autonomous intermediate.
  await p.keyboard.press('Backspace');await type(p,'x+x+1');observed.push(await noHint(p));await judge(p);
  await p.waitForFunction(()=>document.querySelector('#derivationHintHeading').dataset.verdict==='intermediate');observed.push(await noHint(p));
  for(let k=0;k<count;k++){await type(p,String(k+2)+'x+1');await judge(p);if(k<count-1)await p.waitForFunction(n=>document.querySelector('#practiceScreen .question-label').textContent.includes('第 '+n+' 問'),k+2)}
  await p.locator('#examResultDialog').waitFor({state:'visible'});const saved=await read(p);assert.notEqual(saved,initial);const data=JSON.parse(saved);assert.equal(data.exam.history.phase,phase);assert.equal(data.exam.history.questions.length,count);assert.equal(data.exam.history.correctCount,count);assert.equal(data.exam.history.incorrectCount,2);
  assert.equal(data.exam.history.questions[0].question.type,'linear');assert.deepEqual(data.exam.history.questions[0].question.answer,{variable:'x',coefficient:[2,1],constant:[1,1]});assert.equal(data.exam.history.questions[0].question.expression.left.right.name,'x');
  assert.equal(data.exam.phases[phase].examCount,1);
  for(const ph of ['early','middle','late'].filter(x=>x!==phase))assert.equal(data.exam.phases[ph].examCount,0);
  assert.equal(await p.evaluate(()=>localStorage.getItem('mathlab_test_112101')),'SYNTHETIC_SENTINEL_DO_NOT_CHANGE');assert.equal(await p.evaluate(()=>localStorage.getItem('mathlab_other_setting')),'SYNTHETIC_SETTING');
  assert.equal(errors.length,0,errors.join('\n'));
  await p.reload();await p.waitForFunction(()=>document.querySelector('#stage')?.style.visibility==='visible');assert.equal(await read(p),saved);
  return {phase,count,row,observed,historyQuestions:data.exam.history.questions.length};
 }));
 }catch(e){report.fatal=e.stack||String(e);console.error('FATAL',report.fatal)}
 finally{if(browser)await browser.close();if(server.listening)await new Promise(r=>server.close(r));report.total=report.cases.length;report.passed=report.cases.filter(c=>c.pass).length;if(output){fs.mkdirSync(path.dirname(output),{recursive:true});fs.writeFileSync(output,JSON.stringify(report,null,2)+'\n')}console.log(JSON.stringify({engine,browser:report.browserVersion,total:report.total,passed:report.passed,fatal:report.fatal}));if(report.fatal||!report.total||report.passed!==report.total)process.exitCode=1}
})();
