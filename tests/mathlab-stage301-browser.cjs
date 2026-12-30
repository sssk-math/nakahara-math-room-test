#!/usr/bin/env node
'use strict';
/* Browser integration with actual common HTML, storage, judgment, Worker, and
 * synthetic 122301 route only; no new production material file or registration. */
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict'),crypto=require('node:crypto'),pw=require('playwright');
const CLI=process.argv.slice(2),root=path.resolve(CLI.includes('--repo')?CLI[CLI.indexOf('--repo')+1]+'/mathlab':path.resolve(__dirname,'../mathlab')),E=require(root+'/mathlab_engine.js');global.MathLABEngine=E;const M=require(root+'/122301_mathlab.js'),S=require(root+'/mathlab_storage_schema.js'),L=require(root+'/mathlab_linear.js');const ids=['122101','122102','122103','122201','122202','122203'];const sources=Object.fromEntries(ids.map(id=>[id,require(root+'/'+id+'_mathlab.js')]));assert.equal(S.registerMaterial(M.metadata),true);for(const a of Object.values(sources))assert.equal(S.registerMaterial(a.metadata),true);
const cli=process.argv.slice(2),arg=(n,d)=>cli.includes(n)?cli[cli.indexOf(n)+1]:d,engine=arg('--browser','chromium'),output=arg('--json',null),exe=arg('--executable',undefined);
const overlay=process.env.STAGE301_OVERLAY==='1';
const report={overlay,scope:'Actual formal 122301 + 6 source adapter/Common HTML/MathJax/Worker/Storage on localhost. Synthetic test-catalog HTTP response opens only approved test dependencies; mathematical long-input witnesses exercise the actual browser parser/judge without becoming canonical generated problems; no product registration or real learner data. Physical PC/iPad not tested.',cases:[],engine,artifacts:{},fatal:null};
for(const n of fs.readdirSync(root))if(/^mathlab.*\.(js|html|css)$/.test(n)||n==='index.html')report.artifacts[n]=crypto.createHash('sha256').update(fs.readFileSync(path.join(root,n))).digest('hex');
report.artifacts['122301_mathlab.js']=crypto.createHash('sha256').update(fs.readFileSync(path.join(root,'122301_mathlab.js'))).digest('hex');report.artifacts.suite=crypto.createHash('sha256').update(fs.readFileSync(__filename)).digest('hex');
let mathJaxDir;try{mathJaxDir=path.dirname(require.resolve('mathjax/es5/tex-chtml.js'))}catch{}
const MIMES={'.html':'text/html','.js':'application/javascript','.css':'text/css','.png':'image/png','.svg':'image/svg+xml','.woff':'font/woff'};
const server=http.createServer((req,res)=>{
 const url=new URL(req.url,'http://localhost'),m=url.pathname.match(/^\/fx\/([^/]+)\/(.+)$/);if(!m)return res.writeHead(404).end();
 const [,scene,name]=m;
 if(name==='blank.html'){res.setHeader('content-type','text/html');return res.end('<!doctype html><title>isolated peer</title>')}

 const file=path.resolve(root,name);if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile())return res.writeHead(404).end();
 res.setHeader('content-type',MIMES[path.extname(file)]||'application/octet-stream');
 const raw=fs.readFileSync(file);
 if(scene==='dependency-failure'&&name==='122203_mathlab.js')return res.writeHead(404).end('synthetic dependency transport failure');
 if(name==='mathlab_materials.js'&&scene!=='closed'){
  let t=raw.toString();
  for(const id of [...ids,'122301']){
    const pattern=new RegExp('"id"\\s*:\\s*"'+id+'"([\\s\\S]*?)"status"\\s*:\\s*"pending"');
    if(pattern.test(t))t=t.replace(pattern,m=>m.replace('"pending"','"open"'));
    else if(!new RegExp('"id"\\s*:\\s*"'+id+'"[\\s\\S]*?"status"\\s*:\\s*"open"').test(t))return res.writeHead(500).end('synthetic catalog entry not found: '+id);
  }
  return res.end(t);
 }
 return res.end(raw);
});
let browser,base;
const caseFilter=arg('--case-filter',null);const filter=caseFilter?new RegExp(caseFilter):null;report.caseFilter=caseFilter;
async function tc(name,fn){if(filter&&!filter.test(name))return;let start=Date.now();try{const observed=await fn();report.cases.push({name,pass:true,ms:Date.now()-start,observed});console.log('PASS',name)}catch(e){report.cases.push({name,pass:false,ms:Date.now()-start,error:e.stack||String(e),diagnostics:e.diagnostics});console.error('FAIL',name,e.message)}}
const read=p=>p.evaluate(()=>localStorage.getItem('mathlab_test_122301'));
const waitState=(p,s)=>p.waitForFunction(s=>document.querySelector('#practiceScreen').dataset.examState===s,s,{timeout:15000});
const waitView=(p,s)=>p.waitForFunction(s=>document.querySelector('#stage').dataset.view===s,s,{timeout:15000});
async function isolated(scene,fn,{member='9999',record=null,prereq=null,allowed=true,withClock=false,target=null,viewport={width:1024,height:768},touch=false,material='122301'}={}){
 // A later practice question requires the previous question to be cleared.
 // Prepare a valid synthetic progression BEFORE loading the real page; the
 // selected target itself stays untouched and the next question stays locked.
 if(target){const ix=target.choose(allRounds[target.stage].questions);assert.ok(ix>=0);record=target.stage===1&&ix===0?null:own(target.stage,ix,ix)}
 const c=await browser.newContext({viewport,hasTouch:touch});let p;
 try{
 await c.route('**/*',r=>{const u=r.request().url();if(u.startsWith(base))return r.continue();let prefix='https://cdn.jsdelivr.net/npm/mathjax@3/es5/';if(mathJaxDir&&u.startsWith(prefix)){const local=path.resolve(mathJaxDir,u.slice(prefix.length).split('?')[0]);if(local.startsWith(mathJaxDir+path.sep)&&fs.existsSync(local))return r.fulfill({path:local,headers:{'access-control-allow-origin':'*','content-type':MIMES[path.extname(local)]||'application/octet-stream'}})}return r.abort()});
 p=await c.newPage();p.setDefaultTimeout(15000);const diagnostics=[];p.on('pageerror',e=>diagnostics.push(e.stack||String(e)));p.on('console',m=>{if(m.type()==='error')console.error('BROWSER',m.text())});
 await p.addInitScript(({member,record,prereq,withClock})=>{
 if(!sessionStorage.getItem('stage301-fixture-init')){
 localStorage.setItem('mathlab_number',member);localStorage.setItem('mathlab_nickname','stage301 synthetic participant');localStorage.setItem('mathlab_handedness','right');
 localStorage.setItem('mathlab_test_112102','SYNTHETIC_SENTINEL_DO_NOT_CHANGE');localStorage.setItem('mathlab_other_setting','SYNTHETIC_SETTING');
 if(record!==null)localStorage.setItem('mathlab_test_122301',record);if(prereq!==null)for(const [id,raw] of Object.entries(prereq))if(raw!==null)localStorage.setItem('mathlab_test_'+id,raw);sessionStorage.setItem('stage301-fixture-init','1');
 }
 if(withClock){const now=performance.now.bind(performance);window.clockOffset=0;Object.defineProperty(performance,'now',{configurable:true,value:()=>now()+window.clockOffset});}
 const Native=Worker;window.requests=[];window.responses=[];window.nativeErrors=[];window.inputTexHistory=[];
 new MutationObserver(()=>{const editor=document.getElementById('answerEditor'),t=editor?.firstElementChild?.textContent;
 if(typeof t==='string'&&t.startsWith('\\(')&&window.inputTexHistory.at(-1)!==t)window.inputTexHistory.push(t);
 }).observe(document,{childList:true,subtree:true});window.Worker=class extends Native{postMessage(m,...a){requests.push(structuredClone(m));return super.postMessage(m,...a)}constructor(...a){super(...a);this.addEventListener('message',e=>responses.push(e.data));this.addEventListener('error',e=>nativeErrors.push(String(e.message)))}};
 },{member,record,prereq,withClock});
  await p.goto(base+'/fx/'+scene+'/mathlab.html?material='+material,{waitUntil:'domcontentloaded'});
 if(scene!=='closed'&&scene!=='dependency-failure'&&allowed){await p.waitForFunction(()=>document.querySelector('#stage')?.style.visibility==='visible',null,{timeout:20000});assert.equal(await p.evaluate(()=>MathLabMaterial.metadata.questionType),'linear');assert.equal(await p.evaluate(()=>MathLabMaterial.metadata.materialId),material)}
 return await fn(p,c,diagnostics);
 }catch(e){try{e.diagnostics=await p.evaluate(()=>({url:location.href,view:document.querySelector('#stage')?.dataset.view,exam:document.querySelector('#practiceScreen')?.dataset.examState,body:document.querySelector('#derivationHintBody')?.innerText,heading:document.querySelector('#derivationHintHeading')?.innerText,dialogs:[...document.querySelectorAll('dialog[open]')].map(d=>({id:d.id,text:d.innerText})),requests:window.requests,responses:window.responses?.map(r=>({token:r.token,ok:r.result?.ok,code:r.result?.code})),errors:window.nativeErrors}))}catch{}throw e}
 finally{await c.close()}
}
async function enter(p,phase){await p.locator('[data-menu="検定に挑戦"]').click();await p.locator('#examTeacherPhaseDialog [data-exam-phase='+JSON.stringify(phase)+']').click();await waitState(p,'entry');if(phase!=='early'){await p.locator('#examPhaseNoticeOK').waitFor({state:'visible'});await p.locator('#examPhaseNoticeOK').click();await p.locator('#examPhaseNoticeDialog').waitFor({state:'hidden'})}await p.locator('#judgeDerivationButton').click();await waitState(p,'active')}
const judge=p=>p.locator('#judgeDerivationButton').click(),waitVerdict=(p,v)=>p.waitForFunction(v=>document.querySelector('#derivationHintHeading').dataset.verdict===v,v,{timeout:15000});
async function chars(p,s){for(const k of String(s))await p.keyboard.press(k)}
async function clearInput(p){await p.locator('#backControlButton').click()}
const gcd=(a,b)=>{a=a<0n?-a:a;b=b<0n?-b:b;while(b){[a,b]=[b,a%b]}return a},abs=n=>n<0n?-n:n;
const rat=(a,b=1n)=>{assert.notEqual(b,0n);if(b<0n){a=-a;b=-b}const g=gcd(a,b);return[a/g,b/g]};
const zero=[0n,1n],one=[1n,1n],add=(a,b)=>rat(a[0]*b[1]+b[0]*a[1],a[1]*b[1]),neg=a=>[-a[0],a[1]],mul=(a,b)=>rat(a[0]*b[0],a[1]*b[1]),div=(a,b)=>rat(a[0]*b[1],a[1]*b[0]);
const allRounds={},preRounds={122101:{},112204:{}};
function hasKind(n,k){return !!n&&(n.kind===k||['child','left','right','numerator','denominator'].some(x=>hasKind(n[x],k)))}
function value(e,v){
 if(e.kind==='integer')return [zero,rat(BigInt(e.digits))];if(e.kind==='decimal')return [zero,rat(BigInt(e.whole+e.fractional),10n**BigInt(e.fractional.length))];if(e.kind==='variable'){assert.equal(e.name,v);return [one,zero]}if(e.kind==='group')return value(e.child,v);if(e.kind==='unary'){const a=value(e.child,v);return e.op==='-'?a.map(neg):a}
 const l=value(e.kind==='fraction'?e.numerator:e.left,v),r=value(e.kind==='fraction'?e.denominator:e.right,v),op=e.kind==='fraction'?'/':e.op;
 if(op==='+')return[add(l[0],r[0]),add(l[1],r[1])];if(op==='-')return[add(l[0],neg(r[0])),add(l[1],neg(r[1]))];if(op==='*'){assert.ok(!l[0][0]||!r[0][0]);return[add(mul(l[0],r[1]),mul(l[1],r[0])),mul(l[1],r[1])]}assert.equal(op,'/');assert.equal(r[0][0],0n);return[div(l[0],r[1]),div(l[1],r[1])];
}
function expectedFinal(q){const [m,n]=value(q.expression,q.variable);assert.deepEqual(q.answer,{variable:q.variable,coefficient:m.map(Number),constant:n.map(Number)});return {m,n,letter:q.variable}}
function standard(q){const {m,n,letter}=expectedFinal(q);return [[m,letter],[n,'']].filter(([r])=>r[0]).map(([r,v],i)=>(r[0]<0n?'-':i?'+':'')+(r[1]===1n?(v&&abs(r[0])===1n?'':String(abs(r[0]))):'('+abs(r[0])+')/('+r[1]+')')+v).join('')||'0'}
function single(q){const {m,n,letter}=expectedFinal(q),d=m[1]*n[1]/gcd(m[1],n[1]),a=m[0]*d/m[1],b=n[0]*d/n[1];assert.ok(a&&b&&d>1n);const neg=a<0n;const num=(a<0n?'-':'')+(abs(a)===1n?'':String(abs(a)))+letter+(b<0n?'-':'+')+abs(b);return '('+num+')/('+d+')'}
async function finalInput(p,q,touch=false){return modelInput(p,standard(q),touch,q.variable)}
// Canonical strings are converted to actual key-by-key UI interactions.
// A voluntary proposed intermediate is checked in exam context before
// entering it, then native UI must independently return intermediate.
async function modelInput(p,text,touch=false,variable='x'){
 const list=L.toMathList(L.parseInput(text,variable));
 const key=async k=>{
  if(k==='×')k='*';
  if(k==='÷'){
   const loc=p.locator('[data-math-key="÷"]');let sw=false;
   if(!await loc.isVisible()){await p.locator('#keypadAPage [data-pad-switch="B"]').click();await p.locator('#keypadBPage').waitFor({state:'visible'});sw=true}
   await loc.click();if(sw){await p.locator('#keypadBPage [data-pad-switch="A"]').click();await p.locator('#keypadAPage').waitFor({state:'visible'})}
  }else await p.keyboard.press(k);
 };
 async function nodes(items){for(const x of items){if(x.type==='char'){await key(x.value);continue}assert.equal(x.type,'frac');
  await key('(');await nodes(x.den);await key(')');
  if(touch)await p.locator('[data-math-key="frac"]').tap();else await p.keyboard.press('/');
  await nodes(x.num);await p.keyboard.press('ArrowRight');
 }}
 await nodes(list);
 return {nodeCount:count(list),input:text};
}
function count(xs){return xs.reduce((n,x)=>n+1+(x.type==='frac'?count(x.num)+count(x.den):0),0)}
const composite=qs=>qs.findIndex(q=>q.id==='9');
const mixedFinal=qs=>qs.findIndex(q=>q.answer.coefficient[0]&&q.answer.constant[0]&&(q.answer.coefficient[1]>1||q.answer.constant[1]>1));
function directTerms(n,sign=1,out=[]){if(n.kind==='group')return directTerms(n.child,sign,out);if(n.kind==='unary'&&n.op==='-')return directTerms(n.child,-sign,out);if(n.kind==='binary'&&['+','-'].includes(n.op)){directTerms(n.left,sign,out);directTerms(n.right,sign*(n.op==='-'?-1:1),out)}else out.push({n,sign});return out}
function scaledProgress(q){const terms=directTerms(q.expression);const ds=terms.map(x=>value(x.n.denominator,q.variable)[1][0]);const d=ds.reduce((a,b)=>a*b,1n);return terms.map(({n,sign},i)=>{const [a,b]=value(n.numerator,q.variable),k=d/ds[i],u=a[0]*k,z=b[0]*k;return (sign<0?'-':i?'+':'')+'('+(u<0n?'-':'')+(abs(u)===1n?'':abs(u))+q.variable+(z<0n?'-':'+')+abs(z)+')/('+d+')'}).join('')}
async function prepareRounds(){for(let stage=1;stage<=5;stage++){const r=await E.generateRound({roundNumber:stage},M);assert.ok(r.ok,JSON.stringify(r));allRounds[stage]=r.set}
 for(const [id,source] of Object.entries(sources)){preRounds[id]={};for(const stage of M.metadata.prerequisiteStages[id]){const r=await E.generateRound({roundNumber:stage},source);assert.ok(r.ok,JSON.stringify(r));preRounds[id][stage]=r.set}}
}
function makeRecord(id,set,{clear=0,stars=0,formal=stars===100&&clear===100,notice={},priorCompleted=true}={}){
 const r=S.newRecord({materialId:id}),stage=set.phase,order=set.questions.map(q=>'q'+String(q.number).padStart(3,'0')),progress=Object.fromEntries(order.slice(0,clear).map((k,i)=>[k,{isCleared:true,hasFirstAttemptMistake:i>=stars,latestClearNoMiss:i<stars}]));
 const time='2026-12-30T00:00:00Z';r.round.currentRound={roundNumber:stage,questions:Object.fromEntries(set.questions.map((q,i)=>[order[i],q])),questionOrder:order,progress,currentQuestionIndex:0,noMissClearCount:stars,clearCount:clear-stars,generationVersion:set.generationVersion,problemSetId:set.problemSetId,seed:set.seed,plan:set.plan,...(formal?{completedAt:time}:{})};
 for(let s=1;s<stage;s++)if(priorCompleted)r.round.roundRecords.push({roundNumber:s,noMissClearCount:100,clearCount:0,completedAt:time});
 r.practice.problems=Object.fromEntries(order.slice(0,clear).map((k,i)=>[stage+':'+k,{status:i<stars?'noMissClear':'clear'}]));r.practice.totalCorrect=(stage-1)*100+clear;r.practice.totalIncorrect=clear-stars;Object.assign(r.examPhaseNotice,notice);
 const raw=JSON.stringify(r);if(priorCompleted){const checked=S.inspect(raw,{materialId:id,generationVersion:set.generationVersion,problemSetId:set.problemSetId});assert.equal(checked.practice.writable,true,JSON.stringify(checked.issues));assert.equal(checked.exam.writable,true,JSON.stringify(checked.issues))}return raw
}
const pre=(id,stage,clear,stars,priorCompleted=true)=>makeRecord(id,preRounds[id][stage],{clear,stars,priorCompleted});
const goodPre=()=>Object.fromEntries(ids.map(id=>[id,pre(id,Math.max(...M.metadata.prerequisiteStages[id]),100,80)]));
const own=(stage,clear,stars)=>makeRecord('122301',allRounds[stage],{clear,stars});
async function assertTargetOpen(p,n){const buttons=p.locator('#selectionGrid button');assert.equal(await buttons.nth(n-1).isEnabled(),true,'target must unlock through synthetic completed prefix');assert.equal(await buttons.nth(n-1).getAttribute('class').then(x=>/status-clear|status-perfect/.test(x)),false,'target must be untouched');if(n<100)assert.equal(await buttons.nth(n).isEnabled(),false,'next question must remain locked')}
async function practice(p,n=1){await p.locator('[data-menu="問題演習"]').click();await waitView(p,'selection');await assertTargetOpen(p,n);await p.locator('#selectionGrid button').nth(n-1).click();await waitView(p,'practice')}
async function checkSentinels(p){assert.equal(await p.evaluate(()=>localStorage.getItem('mathlab_test_112102')),'SYNTHETIC_SENTINEL_DO_NOT_CHANGE');assert.equal(await p.evaluate(()=>localStorage.getItem('mathlab_other_setting')),'SYNTHETIC_SETTING')}
async function noHint(p){const out=await p.evaluate(()=>({body:document.querySelector('#derivationHintBody').textContent,formula:document.querySelector('#derivationHintFormula').textContent,heading:document.querySelector('#derivationHintHeading').textContent,verdict:document.querySelector('#derivationHintHeading').dataset.verdict}));assert.ok(['途中式または答えを入力しよう。','もう一度入力して判定しよう。','次の途中式または答えを入力しよう。','あと1回のミスで検定終了だよ。',''].includes(out.body),JSON.stringify(out));assert.equal(out.formula,'');assert.ok(!/係数|同類項|符号|まとめ|模範|通分|約分|分母|分子|かっこ|括弧|分配|わろう|かけよう/.test(out.body+out.heading));return out}
function Q(raw,id,attrs={rangeStage:5},variable='x'){const expression=L.parseInput(raw,variable);return {type:'linear',number:1,id:String(id),variable,expression,answer:L.evaluate(expression,variable),attrs};}
function ctx(question,input,mode='practice',acceptedSteps=[]){return {question,input,mode,phase:mode==='exam'?'early':null,roundNumber:mode==='exam'?null:1,acceptedSteps,acceptedStageSteps:acceptedSteps.map((input,i)=>({input,stage:i+1})),answerHistory:[],reachedStage:acceptedSteps.length,currentStage:acceptedSteps.length+1,forceTarget:null,materialIncorrectCount:0,stageIncorrectCount:0};}
async function actualVerdict(p,q,input,mode='practice',prior=[]){return p.evaluate(c=>window.MathLABEngine.judgeInput(c,window.MathLabMaterial),ctx(q,input,mode,prior))}
const lastTex=p=>p.evaluate(()=>window.inputTexHistory.at(-1));
async function texChanged(p,old){await p.waitForFunction(v=>window.inputTexHistory.at(-1)!==v,old)}
async function display(p){
 await p.waitForFunction(()=>MathJax?.version==='3.2.2'&&document.querySelector('#answerEditor mjx-container'));
 await p.waitForTimeout(150);
 return p.evaluate(()=>{let e=document.getElementById('answerEditor'),o=e.querySelector('mjx-container'),b=e.closest('.input-side'),rects=[o,...o.querySelectorAll('mjx-math,mjx-mfrac,mjx-c,mjx-mo')].map(x=>x.getBoundingClientRect()).filter(x=>x.width&&x.height),bb=b.getBoundingClientRect(),sx=bb.width/b.offsetWidth,sy=bb.height/b.offsetHeight;
 const width=Math.max(...rects.map(r=>r.right))-Math.min(...rects.map(r=>r.left)),height=Math.max(...rects.map(r=>r.bottom))-Math.min(...rects.map(r=>r.top));
 return {font:Number.parseFloat(getComputedStyle(e).fontSize),width,height,availableWidth:e.clientWidth*sx,availableHeight:b.clientHeight*sy,formulaFractions:o.querySelectorAll('mjx-mfrac').length,renderedTex:window.inputTexHistory.at(-1),viewport:{w:innerWidth,h:innerHeight}};
 });
}
const longRaw=Q('(-8x-5)/9+(-7x-4)/9+(-5x-3)/6',9);
const longInput='-432x/486+(-270/486)+(-378x/486)+(-216/486)+(-405x/486)+(-243/486)';
const compactLong='-(432x)/(486)+(-(270)/(486))+(-(378x)/(486))+(-(216)/(486))+(-(405x)/(486))+(-(243)/(486))';
const vmEvidence={"b": {"tex": "-432\\dfrac{x}{486}+\\left(-\\dfrac{270}{486}\\right)+\\left(-378\\dfrac{x}{486}\\right)+\\left(-\\dfrac{216}{486}\\right)+\\left(-405\\dfrac{x}{486}\\right)+\\left(-\\dfrac{243}{486}\\right)"}, "c": {"tex": "-\\dfrac{13200}{14400}x-\\dfrac{15600}{14400}x+\\dfrac{10080}{14400}x+\\dfrac{24480}{14400}x"}, "d": {"tex": "\\left(-15x\\right)\\times \\left(-\\dfrac{8}{9}\\right)+\\left(-14\\right)\\times \\left(-\\dfrac{8}{9}\\right)-\\left(-12x\\right)\\times \\left(-\\dfrac{8}{9}\\right)-\\left(-11\\right)\\times \\left(-\\dfrac{8}{9}\\right)"}};
const rawTex=t=>String(t).replace(/^\\\(/,'').replace(/\\\)$/,'').replace(/\\color\{#2563eb\}\{\\vert\}/g,'');
const aligned='(-432x-270)/486+(-378x-216)/486+(-405x-243)/486';
const sourceLong=Q('-(11)/(12)x-(13)/(12)x+(7)/(10)x+(17)/(10)x',1,{sourceId:'11',sourceStage:5});
const sourceLongInput='-(13200)/(14400)x-(15600)/(14400)x+(10080)/(14400)x+(24480)/(14400)x';
const decimal=Q('0.6x÷(-4)',3,{sourceId:'10',sourceStage:5});
(async()=>{
try{
 assert.equal(M.metadata.learningStageEnd,0);
 assert.deepEqual(M.metadata.judgmentSourceMaterials,ids);
 assert.equal(M.metadata.maxInputNodes,Number(arg('--capacity','72')));
 await prepareRounds();
 await new Promise((r,j)=>server.listen(0,'127.0.0.1',r).once('error',j));base='http://127.0.0.1:'+server.address().port;
 browser=await pw[engine].launch({headless:true,...(engine==='chromium'?{args:['--no-sandbox']}:{}),...(exe?{executablePath:exe}:{})});report.browserVersion=browser.version();
 await tc('catalog pending refuses 9999',()=>isolated('closed',async p=>{await p.locator('#directAccess').waitFor({state:'visible'});assert.equal(await read(p),null);return 'pending refused'},{allowed:false}));
 await tc('dependency transport failure fail closed before writes',()=>isolated('dependency-failure',async p=>{await p.waitForTimeout(1200);assert.notEqual(await p.locator('#stage').evaluate(e=>e.style.visibility),'visible');assert.equal(await read(p),null);await checkSentinels(p);return 'dependency failed closed'},{allowed:false}));
 await tc('9999 dependencies loaded, active identity target only',()=>isolated('open',async p=>{assert.equal(await p.evaluate(()=>MathLabMaterial.metadata.materialId),'122301');assert.equal(await p.locator('#startMaterialNumber').innerText(),'122301');return await p.evaluate(()=>MathLabMaterial.metadata.judgmentSourceMaterials)}));
 for(const member of ['1111','6113','1013','0201'])await tc('member '+member+' all nine prerequisite stages AND',()=>isolated('open',async p=>{assert.equal(await p.locator('#startMaterialNumber').innerText(),'122301');await checkSentinels(p);return member},{member,prereq:goodPre()}));
 for(const id of ids)for(const [clear,stars] of [[99,80],[100,79]])await tc('prerequisite '+id+' last stage '+clear+'/'+stars,()=>{const pr=goodPre();pr[id]=pre(id,Math.max(...M.metadata.prerequisiteStages[id]),clear,stars);return isolated('open',async p=>{await p.locator('#directAccess').waitFor({state:'visible'});assert.equal(await read(p),null);for(const[k,v]of Object.entries(pr))assert.equal(await p.evaluate(k=>localStorage.getItem('mathlab_test_'+k),k),v);return {id,clear,stars}},{member:'1111',prereq:pr,allowed:false})});
 for(const id of ids.filter(id=>M.metadata.prerequisiteStages[id].length===2))await tc('prerequisite '+id+' first stage completion missing despite later stage',()=>{const pr=goodPre();pr[id]=makeRecord(id,preRounds[id][2],{clear:100,stars:80,priorCompleted:false});return isolated('open',async p=>{await p.locator('#directAccess').waitFor({state:'visible'});assert.equal(await read(p),null);return id},{member:'1111',prereq:pr,allowed:false})});
 for(const [stage,clear,stars,phase]of [[1,99,80,null],[1,100,79,null],[1,100,80,'early'],[1,100,100,'early'],[2,99,99,'early'],[2,100,99,'early'],[2,100,100,'late']])await tc('exam threshold S'+stage+' '+clear+'/'+stars+' '+phase,()=>isolated('open',async p=>{await p.locator('[data-menu="検定に挑戦"]').click();if(!phase){await p.locator('#examEligibilityDialog').waitFor({state:'visible'});return 'locked'}await waitState(p,'entry');if(phase==='late'){await p.locator('#examPhaseNoticeOK').waitFor({state:'visible'});await p.locator('#examPhaseNoticeOK').click();}await p.locator('#judgeDerivationButton').click();await waitState(p,'active');assert.equal(await p.evaluate(()=>requests.at(-1).request.phase),phase);return phase},{member:'1111',prereq:goodPre(),record:own(stage,clear,stars)}));
 for(let stage=1;stage<=5;stage++)await tc('S'+stage+' all-drill direct final and preservation',()=>isolated('open',async p=>{const ix=mixedFinal(allRounds[stage].questions)>=0?mixedFinal(allRounds[stage].questions):0,q=allRounds[stage].questions[ix];await practice(p,ix+1);const raw=await read(p);await finalInput(p,q,stage%2===0);assert.equal(await read(p),raw);await judge(p);await waitVerdict(p,'correct');await p.waitForFunction(n=>JSON.parse(localStorage.getItem('mathlab_test_122301')).round.currentRound.progress['q'+String(n).padStart(3,'0')]?.isCleared,q.number);const saved=await read(p);await p.reload();await p.waitForFunction(()=>document.querySelector('#stage')?.style.visibility==='visible');assert.equal(await read(p),saved);await checkSentinels(p);return {stage,q}},{target:{stage,choose:qs=>mixedFinal(qs)>=0?mixedFinal(qs):0},touch:stage%2===0}));
 await tc('S4 actual generated single fraction standard final',()=>isolated('open',async p=>{const ix=mixedFinal(allRounds[4].questions),q=allRounds[4].questions[ix];await practice(p,ix+1);await modelInput(p,single(q),true,q.variable);await judge(p);await waitVerdict(p,'correct');return {q,form:single(q)}},{target:{stage:4,choose:mixedFinal},touch:true}));
 await tc('S1 100th all-drill star no practice badge',()=>isolated('open',async p=>{const q=allRounds[1].questions[99];await practice(p,100);await finalInput(p,q);await judge(p);await waitVerdict(p,'correct');await p.waitForFunction(()=>JSON.parse(localStorage.getItem('mathlab_test_122301')).round.currentRound.completedAt);assert.equal(await p.locator('#badgeAwardDialog').count(),0);const r=JSON.parse(await read(p));assert.deepEqual(r.badges,{learning:null,proficiency:null,mastery:null});await checkSentinels(p);return {completedAt:r.round.currentRound.completedAt,badges:r.badges}},{record:own(1,99,99)}));
 await tc('unknown schema protected',()=>isolated('open',async p=>{const raw=await read(p);assert.equal(raw,'{"schemaVersion":999,"sentinel":"unknown"}');await p.reload();assert.equal(await read(p),raw);await checkSentinels(p);return 'protected'},{record:'{"schemaVersion":999,"sentinel":"unknown"}'}));
 for(const [size,viewport,touch]of [['PC',{width:1280,height:800},false],['iPad3:2',{width:1024,height:683},true]])await tc(size+' native input legal 66-node witness & rendering',()=>isolated('open',async p=>{
   await practice(p,1);const before=await read(p);
   // The fixture's math is explicitly a separate browser-side actual adapter
   // invocation, rather than a replaced canonical question or fake UI grade.
   assert.equal(count(L.toMathList(L.parseInput(longInput,'x'))),66);
   assert.equal((await actualVerdict(p,longRaw,longInput)).result,'intermediate');
   assert.equal((await actualVerdict(p,longRaw,longInput,'practice',[aligned])).result,'intermediate');
   assert.equal((await actualVerdict(p,longRaw,'('+longInput+')')).result,'incorrect');
   await modelInput(p,longInput,touch,'x');const rendered=await display(p);
   assert.ok(rendered.font>=18,JSON.stringify(rendered));assert.equal(rendered.formulaFractions,6);assert.equal(rawTex(rendered.renderedTex),vmEvidence.b.tex,'native typed expression must match all66 nodes');
   assert.ok(rendered.width<=rendered.availableWidth+.5&&rendered.height<=rendered.availableHeight+.5,'formal legitimate formula must fit '+JSON.stringify(rendered));
   assert.equal(await read(p),before);return rendered;
 },{viewport,touch}));
 for(const [size,viewport,touch]of [['PC',{width:1280,height:800},false],['iPad3:2',{width:1024,height:683},true]])await tc(size+' capacity N-1/N/N+1 native key and cursor',()=>isolated('open',async p=>{
   await practice(p,1);const capacity=M.metadata.maxInputNodes,before=await read(p);
   await chars(p,'1'.repeat(capacity-1));await p.waitForTimeout(150);const a=await lastTex(p);assert.ok(a&&a.includes('1'.repeat(capacity-1)));
   await p.keyboard.press('2');await texChanged(p,a);const b=await lastTex(p);assert.ok(b.includes('1'.repeat(capacity-1)+'2'));
   await p.keyboard.press('3');await p.waitForTimeout(100);assert.equal(await lastTex(p),b);
   await p.keyboard.press('ArrowLeft');await p.keyboard.press('Backspace');await p.keyboard.press('4');await p.keyboard.press('ArrowRight');await p.waitForTimeout(100);const c=await lastTex(p);assert.ok(c.includes('4'));
   assert.equal(await read(p),before);return{capacity,a,b,c};
 },{viewport,touch}));
 for(const [name,touch,viewport] of [['PC',false,{width:1280,height:800}],['iPad3:2',true,{width:1024,height:683}]])await tc(name+' source52 input & display',()=>isolated('open',async p=>{await practice(p,1);const before=await read(p);assert.equal((await actualVerdict(p,sourceLong,sourceLongInput)).result,'intermediate');assert.equal(count(L.toMathList(L.parseInput(sourceLongInput,'x'))),52);await modelInput(p,sourceLongInput,touch,'x');const obs=await display(p);assert.equal(obs.formulaFractions,4);assert.equal(rawTex(obs.renderedTex),vmEvidence.c.tex,'native source52 nodes exact');assert.ok(obs.font>=18&&obs.width<=obs.availableWidth+.5&&obs.height<=obs.availableHeight+.5,JSON.stringify(obs));assert.equal(await read(p),before);return obs},{touch,viewport}));
 for(const [name,touch,viewport] of [['PC',false,{width:1280,height:800}],['iPad3:2',true,{width:1024,height:683}]])await tc(name+' actual source122203 53-node reciprocal distribution',()=>isolated('open',async p=>{await practice(p,1);const before=await read(p),q=Q('(-15x-14)÷(-(9)/(8))-(-12x-11)÷(-(9)/(8))',5,{sourceId:'12',sourceStage:5}),text='(-15x)×(-(8)/(9))+(-14)×(-(8)/(9))-(-12x)×(-(8)/(9))-(-11)×(-(8)/(9))';assert.equal((await actualVerdict(p,q,text)).result,'intermediate');assert.equal(count(L.toMathList(L.parseInput(text,'x'))),53);await modelInput(p,text,touch,'x');const obs=await display(p);assert.equal(obs.formulaFractions,4);assert.equal(rawTex(obs.renderedTex),vmEvidence.d.tex,'native source122203 53 nodes exact');assert.ok(obs.font>=18&&obs.width<=obs.availableWidth+.5&&obs.height<=obs.availableHeight+.5,JSON.stringify(obs));assert.equal(await read(p),before);return obs},{touch,viewport}));
 await tc('legacy linear 122101 capacity35/36 unchanged in actual UI',()=>isolated('open',async p=>{await practice(p,1);assert.equal(await p.evaluate(()=>MathLABEngine.resolveMaxInputNodes(MathLabMaterial.metadata)),35);await chars(p,'1'.repeat(34));await p.waitForTimeout(100);const a=await lastTex(p);await p.keyboard.press('2');await texChanged(p,a);const b=await lastTex(p);assert.ok(b.includes('1'.repeat(34)+'2'));await p.keyboard.press('3');await p.waitForTimeout(100);assert.equal(await lastTex(p),b);return {oldCapacity:35,a,b}},{material:'122101'}));
 await tc('iPad touch keypad A/B, variable and left/right navigation',()=>isolated('open',async p=>{await practice(p,1);for(const k of ['2','x','+','3'])await p.locator('[data-math-key="'+k+'"]').tap();await p.waitForTimeout(100);const tex1=await lastTex(p);assert.equal(rawTex(tex1),'2x+3');await p.locator('[data-math-key="left"]').tap();await p.locator('[data-math-key="right"]').tap();await p.locator('#keypadAPage [data-pad-switch="B"]').tap();await p.locator('#keypadBPage').waitFor({state:'visible'});await p.locator('#keypadBPage [data-math-key="y"]').tap();await p.waitForTimeout(100);assert.equal(rawTex(await lastTex(p)),'2x+3y');await p.locator('#keypadBPage [data-pad-switch="A"]').tap();await p.locator('#keypadAPage').waitFor({state:'visible'});return 'touch keys and both pages'},{touch:true,viewport:{width:1024,height:683}}));
 await tc('actual fraction creation and cancellation by keyboard/touch',()=>isolated('open',async p=>{await practice(p,1);await chars(p,'(12)');await p.locator('[data-math-key="frac"]').tap();await p.waitForTimeout(100);let a=await lastTex(p);assert.match(a,/frac/);await p.keyboard.press('Backspace');await p.waitForTimeout(100);let b=await lastTex(p);assert.doesNotMatch(b,/frac/);assert.match(b,/12/);await p.keyboard.press('ArrowLeft');await p.keyboard.press('ArrowRight');return {a,b}},{touch:true}));
 for(const [name,touch,viewport] of [['PC',false,{width:1280,height:800}],['iPad3:2',true,{width:1024,height:683}]])await tc(name+' canonical66 numerator-letter fraction variant',()=>isolated('open',async p=>{await practice(p,1);const before=await read(p);assert.equal(count(L.toMathList(L.parseInput(compactLong,'x'))),66);assert.equal((await actualVerdict(p,longRaw,compactLong)).result,'intermediate');await modelInput(p,compactLong,touch,'x');const obs=await display(p);assert.equal(obs.formulaFractions,6);assert.ok(obs.font>=18&&obs.width<=obs.availableWidth+.5&&obs.height<=obs.availableHeight+.5,JSON.stringify(obs));assert.equal(await read(p),before);return obs},{touch,viewport}));
 await tc('capacity exact-boundary wrapped fraction cancellation refuses overflow',()=>isolated('open',async p=>{
  await practice(p,1);const cap=M.metadata.maxInputNodes,old=await read(p);
  // A wrapped denominator temporarily costs 2 parentheses; after creating an
  // empty fraction, insert one char outside it to fill the capacity exactly.
  await chars(p,'1'.repeat(cap-4)+'(12)');await p.keyboard.press('/');await p.waitForTimeout(100);
  // num index0 -> denominator end -> left through 2 digits -> outside before frac.
  for(let i=0;i<4;i++)await p.keyboard.press('ArrowLeft');
  await p.keyboard.press('2');
  // outside cursor before fraction -> denominator start -> end -> numerator start.
  for(let i=0;i<4;i++)await p.keyboard.press('ArrowRight');
  await p.waitForTimeout(100);const full=await lastTex(p);assert.ok(full.includes('2'));assert.match(full,/dfrac/);
  await p.keyboard.press('Backspace');await p.waitForTimeout(100);assert.equal(await lastTex(p),full,'wrapped cancellation must refuse overflow at full capacity');
  // Delete added prefix char by crossing denominator again, then return to
  // numerator. At capacity-1 the exact same cancellation succeeds.
  for(let i=0;i<4;i++)await p.keyboard.press('ArrowLeft');
  await p.keyboard.press('Backspace');
  for(let i=0;i<4;i++)await p.keyboard.press('ArrowRight');
  await p.keyboard.press('Backspace');await p.waitForTimeout(100);const removed=await lastTex(p);assert.doesNotMatch(removed,/dfrac/);assert.match(removed,/12/);assert.equal(await read(p),old);return{cap,full,removed};
 }));
 await tc('source122103 product denominator guard actual browser',()=>isolated('open',async p=>{const q=Q('(-(5)/(6)x-15)+(-(7)/(6)x-14)+(15x+15)',2,{sourceId:'12',sourceStage:5});assert.equal((await actualVerdict(p,q,'(-(30)/(36)-(42)/(36)+(540)/(36))x+(-15-14+15)')).result,'intermediate');assert.equal((await actualVerdict(p,q,'(-(60)/(72)-(84)/(72)+(1080)/(72))x+(-15-14+15)')).result,'incorrect');return 'source scope cap guarded'}));
 await tc('actual browser judge 52 source and source decimal intermediate/final',()=>isolated('open',async p=>{assert.equal((await actualVerdict(p,sourceLong,sourceLongInput)).result,'intermediate');assert.equal((await actualVerdict(p,decimal,'-0.15x')).result,'intermediate');assert.equal((await actualVerdict(p,decimal,'-0.15x','practice',['-0.15x'])).result,'incorrect');assert.equal((await actualVerdict(p,decimal,'-(3/20)x')).result,'correct');return 'actual source adapters';}));
 await tc('actual generated two errors model, manual voluntary step, final save',()=>isolated('open',async p=>{const ix=composite(allRounds[4].questions),q=allRounds[4].questions[ix];await practice(p,ix+1);const before=JSON.parse(await read(p)).practice.totalIncorrect;await chars(p,'999'+q.variable);for(let i=1;i<=2;i++){await judge(p);await waitVerdict(p,'incorrect');await p.waitForFunction(n=>JSON.parse(localStorage.getItem('mathlab_test_122301')).practice.totalIncorrect===n,before+i)}await p.locator('#derivationHintFormula mjx-container').waitFor({state:'visible'});const model=await p.locator('#derivationHintFormula').textContent();assert.ok(model);assert.equal(await p.locator('#derivationNotebook [data-model="true"]').count(),0);await clearInput(p);await modelInput(p,scaledProgress(q),true,q.variable);await judge(p);await waitVerdict(p,'intermediate');await finalInput(p,q,true);await judge(p);await waitVerdict(p,'correct');await checkSentinels(p);return{q,model}},{target:{stage:4,choose:composite},touch:true}));
 for(const phase of ['early','late'])await tc('native '+phase+' exam 8 real Worker, five no-hint checkpoints + saved history',()=>isolated('open',async(p,c,errors)=>{await enter(p,phase);const qs=await p.evaluate(()=>responses.at(-1).result.set.questions);assert.equal(qs.length,8);assert.equal(await p.evaluate(()=>requests.at(-1).request.count),8);const initialRow=Number(await p.locator('#rowTimerDisplay').innerText());assert.ok(initialRow<=45&&initialRow>40);assert.match(await p.locator('#examElapsedDisplay').innerText(),/^(5:00|4:5[0-9])$/);assert.equal(await p.locator('#examLP').getAttribute('aria-label'),'LP 残り5');assert.equal(await p.locator('#examTP').getAttribute('aria-label'),'TP 残り3');let observed=[await noHint(p)];await chars(p,'999x');await judge(p);await waitVerdict(p,'incorrect');observed.push(await noHint(p));await judge(p);await p.waitForFunction(()=>document.querySelector('#examLP').getAttribute('aria-label')==='LP 残り3');observed.push(await noHint(p));await clearInput(p);let inter=0;
 for(let i=0;i<8;i++){const q=qs[i];if(q.id==='9'){const t=scaledProgress(q);await modelInput(p,t,true,q.variable);observed.push(await noHint(p));await judge(p);await waitVerdict(p,'intermediate');observed.push(await noHint(p));inter++}await finalInput(p,q,true);await judge(p);if(i<7)await p.waitForFunction(n=>document.querySelector('#practiceScreen .question-label').textContent.includes('第 '+n+' 問'),i+2)}
 assert.equal(inter,1);assert.equal(observed.length,5);await p.locator('#examResultDialog').waitFor({state:'visible'});const saved=await read(p),r=JSON.parse(saved);assert.equal(r.exam.history.phase,phase);assert.equal(r.exam.history.correctCount,8);assert.equal(r.exam.history.incorrectCount,2);assert.equal(r.exam.phases[phase].examCount,1);await checkSentinels(p);assert.equal(errors.length,0,errors.join('\n'));await p.reload();await p.waitForFunction(()=>document.querySelector('#stage')?.style.visibility==='visible');assert.equal(await read(p),saved);return {phase,observed}},{touch:true}));
 for(const phase of ['early','late'])await tc('native '+phase+' TP3 no LP loss and 45s row clock',()=>isolated('open',async p=>{await enter(p,phase);for(const left of [2,1,0]){await p.evaluate(()=>window.clockOffset+=45100);if(left>0){await p.waitForFunction(l=>document.querySelector('#examTP').getAttribute('aria-label')==='TP 残り'+l,left);assert.equal(await p.locator('#examLP').getAttribute('aria-label'),'LP 残り5')}}await p.locator('#examResultDialog').waitFor({state:'visible'});const r=JSON.parse(await read(p));assert.equal(r.exam.history.rowTimeoutCount,3);assert.equal(r.exam.history.incorrectCount,0);return phase},{withClock:true}));
 await tc('second tab stale epoch result rejected',()=>isolated('open',async(p,c)=>{await enter(p,'early');const before=await read(p);const peer=await c.newPage();await peer.goto(base+'/fx/open/blank.html');await peer.evaluate(()=>{const k='mathlab_test_122301',v=JSON.parse(localStorage.getItem(k));v.exam.resetEpoch='b'.repeat(32);localStorage.setItem(k,JSON.stringify(v))});await p.waitForFunction(()=>document.querySelector('#practiceScreen').dataset.examState!=='active');const after=JSON.parse(await read(p));assert.equal(after.exam.resetEpoch,'b'.repeat(32));assert.deepEqual(after.exam.phases,JSON.parse(before).exam.phases);await checkSentinels(p);return 'stale discarded'}));
}catch(e){report.fatal=e.stack||String(e);console.error('FATAL',report.fatal)}
finally{if(browser)await browser.close();if(server.listening)await new Promise(r=>server.close(r));report.total=report.cases.length;report.passed=report.cases.filter(c=>c.pass).length;if(output){fs.mkdirSync(path.dirname(output),{recursive:true});fs.writeFileSync(output,JSON.stringify(report,null,2)+'\n')}console.log(JSON.stringify({engine,browser:report.browserVersion,total:report.total,passed:report.passed,fatal:report.fatal}));if(report.fatal||!report.total||report.passed!==report.total)process.exitCode=1}
})();
