#!/usr/bin/env node
'use strict';
// Actual common HTML, native browser and Worker, synthetic registration in the
// localhost test server only. No product fixture or production storage.
const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'../mathlab'),id='999901',key='mathlab_test_'+id,report={scope:'Isolated synthetic material; actual common HTML/module/Worker; no physical device or formal 122 material',cases:[],mathJax:false};
const fixture=fs.readFileSync(path.join(__dirname,'fixtures/mathlab-stage4-linear-material.js'),'utf8').replace("'/','x'","'frac','left','right','x'").replace("getForcedModel:()=>'SYNTHETIC_MODEL'","getForcedModel:()=> 'x+x+1'");
const html=fs.readFileSync(path.join(root,'mathlab.html'),'utf8');
const marker="accessStage.inert=false;accessStage.style.visibility='visible';",i=html.lastIndexOf(marker);
assert.ok(i>=0);
const hook=`window.__uiRead=()=>JSON.parse(JSON.stringify({input:getMaterialAnswerText(),q:materialQuestion,wrong:materialIncorrectCount,reached:reachedStage,force:forceTarget,locked:materialQuestionLocked,active:examIsActive(),state:phaseRuntime.snapshot(),note:derivationNotebookEntries,settings:examSettings(),answer:materialQuestion&&mathListToTex(reviewAnswerMathList(materialQuestion.answer))}));\n`;
const mime={'.html':'text/html','.js':'application/javascript','.png':'image/png','.svg':'image/svg','.webp':'image/webp'};
const server=http.createServer((req,res)=>{
 const url=new URL(req.url,'http://localhost'),name=url.pathname.replace(/^\/mathlab\//,'');let body;
 if(name===id+'_mathlab.js')body=fixture;
 else if(name==='mathlab.html')body=html.slice(0,i)+hook+html.slice(i);
 else if(name==='mathlab_materials.js')body=fs.readFileSync(path.join(root,name),'utf8')+`
 ;window.MathLabMaterials=Object.freeze({...window.MathLabMaterials,find:id=>id==='999901'?{id,unitId:'12',status:'open',grade:1}:null,canEnterMaterial:id=>id==='999901'});
 `;
 else {const p=path.resolve(root,name);if(!p.startsWith(root+'/')||!fs.existsSync(p)||!fs.statSync(p).isFile())return res.writeHead(404).end();body=fs.readFileSync(p);}
 res.setHeader('Content-Type',mime[path.extname(name)]||'application/octet-stream');res.end(body);
});
const read=p=>p.evaluate(()=>window.__uiRead()),hint=p=>p.locator('#derivationHintBody').innerText(),L=(p,k)=>p.locator('#'+k);
async function tc(name,fn){try{const observed=await fn();report.cases.push({name,pass:true,observed});console.log('PASS',name)}catch(e){report.cases.push({name,pass:false,error:e.stack});console.error('FAIL',name,e.message)}}
async function main(){
 let browser;try{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;
 browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});report.browser=browser.version();report.htmlSha=crypto.createHash('sha256').update(html).digest('hex');
 async function isolated(fn){const c=await browser.newContext({viewport:{width:1200,height:800}});try{
  await c.route('**/*',r=>r.request().url().startsWith(base)?r.continue():r.abort());const p=await c.newPage();p.setDefaultTimeout(8000);
  const errors=[];p.on('pageerror',e=>errors.push(String(e)));p.on('console',msg=>{if(msg.type()==='error')console.log('LOG',msg.text())});
  await c.addInitScript(()=>{localStorage.setItem('mathlab_number','9999');localStorage.setItem('mathlab_nickname','isolated fixture');localStorage.setItem('mathlab_999901','production sentinel');localStorage.setItem('mathlab_test_112101','other sentinel')});
  await p.goto(base+'/mathlab/mathlab.html?material='+id);await p.waitForFunction(()=>typeof window.__uiRead==='function');const answer=await fn(p);assert.deepEqual(errors,[]);assert.deepEqual(await p.evaluate(()=>[localStorage.getItem('mathlab_999901'),localStorage.getItem('mathlab_test_112101')]),['production sentinel','other sentinel']);return answer;
 }finally{await c.close()}}
 async function practice(p){await p.locator('[data-menu="問題演習"]').click();await p.locator('#selectionGrid [data-index="0"]').click();await p.waitForFunction(()=>window.__uiRead().q!==null)}
 async function type(p,keys){await L(p,'answerEditor').focus();for(const k of keys)await p.keyboard.press(k);}
 await tc('typed practice, raw decimal/division/fraction and incomplete input',()=>isolated(async p=>{
  await practice(p);
  assert.equal((await read(p)).q.type,'linear');assert.match(await hint(p),/SYNTHETIC/);
  await p.locator('[data-pad-switch="B"]').click();
  for(const k of ['y','.','÷'])await p.locator('[data-math-key='+JSON.stringify(k)+']').click();
  assert.equal((await read(p)).input,'y.÷');
  await L(p,'backControlButton').click(); // clear all
  await type(p,['2','.','5','/','1']);
  assert.equal((await read(p)).input,'(1)/(2.5)');
  await L(p,'backControlButton').click();
  await type(p,['2','+']);
  const before=await read(p);await L(p,'judgeDerivationButton').click();const after=await read(p);
  assert.equal(before.wrong,after.wrong);assert.equal(after.input,'2+');
  return {answer:after.answer,rawInput:after.input};
 }));
 for(const [phase,count,seconds] of [['early',8,30],['middle',6,45],['late',5,60]]) await tc('native Worker UI '+phase+' count/time, hidden hints and forced models',()=>isolated(async p=>{
  await p.locator('[data-menu="検定に挑戦"]').click();await L(p,'examTeacherPhase_'+phase).click();
  const notice=L(p,'examPhaseNoticeDialog');if(await notice.count()){await L(p,'examPhaseNoticeOK').click();await notice.waitFor({state:'detached'});}
  assert.equal((await read(p)).settings.questionCount,count);assert.equal((await read(p)).settings.rowTimeSeconds,seconds);
  assert.equal(await L(p,'rowTimerDisplay').textContent(),seconds.toFixed(1));await L(p,'judgeDerivationButton').click();
  await p.waitForFunction(()=>window.__uiRead().active);assert.equal((await read(p)).state.index,0);assert.doesNotMatch(await hint(p),/SYNTHETIC/);
  await type(p,['9']);await L(p,'judgeDerivationButton').click();assert.equal((await read(p)).wrong,1);assert.doesNotMatch(await hint(p),/SYNTHETIC/);
  await L(p,'judgeDerivationButton').click();assert.equal((await read(p)).wrong,1);await L(p,'backControlButton').click();await type(p,['8']);await L(p,'judgeDerivationButton').click();assert.equal((await read(p)).wrong,2);assert.equal((await read(p)).force,null);assert.doesNotMatch(await hint(p),/SYNTHETIC/);
  return {count,seconds,wrong:(await read(p)).wrong};
 }));
 }catch(e){report.fatal=String(e.stack||e);throw e;}finally{if(browser)await browser.close();server.close();report.passed=report.cases.filter(c=>c.pass).length;report.total=report.cases.length;if(process.env.UI_REPORT)fs.writeFileSync(process.env.UI_REPORT,JSON.stringify(report,null,2));if(report.passed!==report.total)process.exitCode=1;}
}
main().catch(e=>{console.error(e);process.exitCode=1});
