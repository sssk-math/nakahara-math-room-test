#!/usr/bin/env node
'use strict';
/* Browser integration with actual common HTML, storage, judgment, Worker, and
 * synthetic 122301 route only; no new production material file or registration. */
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict'),crypto=require('node:crypto'),pw=require('playwright');
const root=path.resolve(__dirname,'../mathlab'),fixture=fs.readFileSync(path.join(__dirname,'fixtures/mathlab-122301-display-input-material.js'),'utf8');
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
 if(name==='122301_mathlab.js'){res.setHeader('content-type','application/javascript');return res.end('globalThis.__fixtureId="122301";globalThis.__fixtureScenario='+JSON.stringify(scene)+';'+fixture)}
 const file=path.resolve(root,name);if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile())return res.writeHead(404).end();
 res.setHeader('content-type',MIMES[path.extname(file)]||'application/octet-stream');
 const raw=fs.readFileSync(file);
 if(name==='mathlab_materials.js'&&scene!=='closed'){
  const s=raw.toString(),needle=/"id": "122301",\s*"formalName": "四則計算（総合）",\s*"buttonName": "四則計算（総合）",\s*"order": 10,\s*"status": "pending"/;
  if(!needle.test(s))return res.writeHead(500).end('synthetic catalog fixture expected old pending entry');
  return res.end(s.replace(needle,x=>x.replace('"pending"','"open"')));
 }
 if(name==='mathlab.html'){
 const h=raw.toString(),needle='function getMaterialAnswerText()';
 if(!h.includes(needle))return res.writeHead(500).end('missing read-only probe target');
 return res.end(h.replace(needle,'window.__displayProbe=()=>({text:getMaterialAnswerText(),count:countMathNodes(mathInputSides.right.root),path:mathInputState.path,raw:mathInputSides.right.root});'+needle));
 }
 return res.end(raw);
});
let browser,base;
async function tc(name,fn){let start=Date.now();try{const observed=await fn();report.cases.push({name,pass:true,ms:Date.now()-start,observed});console.log('PASS',name)}catch(e){report.cases.push({name,pass:false,ms:Date.now()-start,error:e.stack||String(e),diagnostics:e.diagnostics});console.error('FAIL',name,e.message)}}
const read=p=>p.evaluate(()=>localStorage.getItem('mathlab_test_122301'));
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
 await p.goto(base+'/fx/'+scene+'/mathlab.html?material=122301',{waitUntil:'domcontentloaded'});
 if(scene!=='closed'){await p.waitForFunction(()=>document.querySelector('#stage')?.style.visibility==='visible',null,{timeout:20000});assert.equal(await p.evaluate(()=>MathLabMaterial.metadata.questionType),'linear')}
 return await fn(p,c,diagnostics);
 }catch(e){try{e.diagnostics=await p.evaluate(()=>({url:location.href,view:document.querySelector('#stage')?.dataset.view,exam:document.querySelector('#practiceScreen')?.dataset.examState,body:document.querySelector('#derivationHintBody')?.innerText,heading:document.querySelector('#derivationHintHeading')?.innerText,dialogs:[...document.querySelectorAll('dialog[open]')].map(d=>({id:d.id,text:d.innerText})),requests:window.requests,responses:window.responses?.map(r=>({token:r.token,ok:r.result?.ok,code:r.result?.code})),errors:window.nativeErrors}))}catch{}throw e}
 finally{await c.close()}
}

const L=require(path.join(root,'mathlab_linear.js'));
function keyPlan(nodes){const out=[];for(const n of nodes){if(n.type==='char')out.push(n.value==='×'?'*':n.value);else if(n.type==='frac'){out.push(...n.den.map(x=>x.value),'frac',...n.num.map(x=>x.value==='×'?'*':x.value),'right')}else throw Error('node')}return out}
const data=[
 ['three38','(108x+162)/(216)-(108x+144)/(216)+(120x+120)/(216)',false],
 ['three38','(108x+162-108x-144+120x+120)/(216)',true],
 ['three38','(5)/(9)x+(23)/(36)',true],
 ['three38','(20x+23)/(36)',true],
 ['three41','(-108x-108)/(486)+(-108x-162)/(486)-(-162x-243)/(486)',false],
 ['three41','-(108x+108)/(486)-(108x+162)/(486)+(162x+243)/(486)',false],
 ['three41','(-108x-108-108x-162+162x+243)/(486)',true],
 ['three41','-(1)/(9)x-(1)/(18)',true],
 ['three41','(-2x-1)/(18)',true],
 ['five','9×2x-8×3x+4x-3x+5',true]
];
function canon(nodes){return nodes.map(n=>n.type==='char'?n.value:'('+canon(n.num)+')/('+canon(n.den)+')').join('')}
function size(nodes){return nodes.reduce((n,q)=>n+1+(q.type==='frac'?size(q.num)+size(q.den):0),0)}
async function bounds(p){return p.evaluate(()=>{const r=e=>{if(!e)return null;const b=e.getBoundingClientRect();return {width:b.width,height:b.height,x:b.x,y:b.y,font:getComputedStyle(e).fontSize,scrollWidth:e.scrollWidth,clientWidth:e.clientWidth}};return {version:MathJax.version,question:r(document.querySelector('#practiceScreen .question-formula mjx-container')),questionBox:r(document.querySelector('#practiceScreen .question-formula-box')),input:r(document.querySelector('#answerEditor mjx-container')),inputBox:r(document.querySelector('#answerEditor'))}})}
(async()=>{
 try{
 await new Promise((r,j)=>server.listen(0,'127.0.0.1',r).once('error',j));base='http://127.0.0.1:'+server.address().port;
 browser=await pw[engine].launch({headless:true,...(engine==='chromium'?{args:['--no-sandbox']}:{}),...(exe?{executablePath:exe}:{})});report.browserVersion=browser.version();
 for(const [i,[scene,text,complete]] of data.entries())await tc(scene+' '+text,()=>isolated(scene,async(p,c,errors)=>{
 await p.locator('[data-menu="問題演習"]').click();
 await p.locator('#selectionGrid [data-index="0"]').click();
 await p.waitForFunction(()=>MathJax?.version==='3.2.2'&&document.querySelector('#practiceScreen .question-formula mjx-container'));
 await p.locator('#answerEditor').click();
 const nodes=L.toMathList(L.parseInput(text,'x')),expected=canon(nodes),events=[];
 for(const k of keyPlan(nodes)){await p.keyboard.press(k==='frac'?'/':k==='right'?'ArrowRight':k);events.push({key:k,...await p.evaluate(()=>__displayProbe())})}
 await p.waitForTimeout(200);const actual=await p.evaluate(()=>__displayProbe()),dimensions=await bounds(p);
 if(output)await p.screenshot({path:path.join(path.dirname(output),engine+'-'+i+'.png')});
 assert.equal(actual.text,canon(actual.raw));assert.equal(actual.text===expected,complete);
 assert.equal(actual.count,complete?size(nodes):35);assert.equal(dimensions.version,'3.2.2');assert.equal(errors.length,0,errors.join('\n'));
 assert.equal(await p.evaluate(()=>localStorage.getItem('mathlab_test_112101')),'SYNTHETIC_SENTINEL_DO_NOT_CHANGE');
 return {expected,expectedNodes:size(nodes),actual,complete,events,dimensions,scope:'actual input; truncated expected for approved long steps; not acceptance'};
 }));
 }catch(e){report.fatal=e.stack||String(e);console.error('FATAL',report.fatal)}
 finally{if(browser)await browser.close();if(server.listening)await new Promise(r=>server.close(r));report.total=report.cases.length;report.passed=report.cases.filter(c=>c.pass).length;if(output){fs.mkdirSync(path.dirname(output),{recursive:true});fs.writeFileSync(output,JSON.stringify(report,null,2)+'\n')}console.log(JSON.stringify({engine,browser:report.browserVersion,total:report.total,passed:report.passed,fatal:report.fatal}));if(report.fatal||!report.total||report.passed!==report.total)process.exitCode=1}
})();
