#!/usr/bin/env node
'use strict';
/* Browser integration with actual common HTML, storage, judgment, Worker, and
 * synthetic 122301 route only; no new production material file or registration. */
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict'),crypto=require('node:crypto'),pw=require('playwright');
const CLI=process.argv.slice(2),root=path.resolve(CLI.includes('--repo')?CLI[CLI.indexOf('--repo')+1]+'/mathlab':path.resolve(__dirname,'../mathlab')),E=require(root+'/mathlab_engine.js');global.MathLABEngine=E;const M=require(root+'/122301_mathlab.js'),S=require(root+'/mathlab_storage_schema.js'),L=require(root+'/mathlab_linear.js');const ids=['122101','122102','122103','122201','122202','122203'];const sources=Object.fromEntries(ids.map(id=>[id,require(root+'/'+id+'_mathlab.js')]));assert.equal(S.registerMaterial(M.metadata),true);for(const a of Object.values(sources))assert.equal(S.registerMaterial(a.metadata),true);
const cli=process.argv.slice(2),arg=(n,d)=>cli.includes(n)?cli[cli.indexOf(n)+1]:d,engine=arg('--browser','chromium'),output=arg('--json',null),exe=arg('--executable',undefined);
const overlay=process.env.STAGE301_OVERLAY==='1';
const report={overlay,scope:'Native existing UI and MathJax geometry, with isolated test-only rendering hook in HTTP response; actual artifact bytes are unchanged. Canonical 500 and supplied independently approved witnesses; selected maximums receive real key entry and grading. Mathematical proof of all paths is a separate required gate. Physical PC/iPad not tested.',cases:[],engine,artifacts:{},fatal:null};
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
 if(name==='mathlab.html'&&scene!=='closed'){
  const t=raw.toString(),mark="\n})().catch(error=>{";
  assert.equal(t.split(mark).length,2,'actual UI hook marker must be unique');
  return res.end(t.replace(mark,'\n'+GEOMETRY_HOOK+mark));
 }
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
 if(scene!=='closed'&&scene!=='dependency-failure'&&allowed){await p.waitForFunction(()=>document.querySelector('#stage')?.style.visibility==='visible',null,{timeout:20000});assert.equal(await p.evaluate(()=>MathLabMaterial.metadata.questionType),material.startsWith('122')?'linear':undefined);assert.equal(await p.evaluate(()=>MathLabMaterial.metadata.materialId),material)}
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
/*
 * The injected code runs INSIDE the production script closure. It does not
 * change the committed HTML, CSS or judgment, only exposes the already
 * existing render functions to an isolated synthetic test. Geometry is read
 * after their actual MathJax queues and ResizeObserver/RAF work complete.
 * Any displayed formulas are test input, not stored learner records.
 */
const GEOMETRY_HOOK=`
window.__stage301Geometry=Object.freeze({
 inputText(){return getMaterialAnswerText()},
 notebookCount(){return document.querySelectorAll('#derivationNotebook .note-row').length},
 question(){return structuredClone(materialQuestion)},
 practiceState(){return practiceJudgment?.snapshot()??null},
 examState(){return phaseRuntime?.snapshot()??null},
 async paint({kind,text,q,variable='x',number=1,reviewResult='intermediate',label=null,cursor='right',reviewHistory=null,metaProbe=null}) {
  const scr=document.getElementById('practiceScreen');
  const target=document.getElementById('answerEditor');
  const form=document.getElementById('derivationHintFormula');
  function box(e){const r=e.getBoundingClientRect();return {left:r.left,top:r.top,right:r.right,bottom:r.bottom,width:r.width,height:r.height}}
  function gap(e){const r=box(e),c=getComputedStyle(e),sx=r.width/e.offsetWidth||1,sy=r.height/e.offsetHeight||sx;
    return{left:r.left+(e.clientLeft+parseFloat(c.paddingLeft||0))*sx,top:r.top+(e.clientTop+parseFloat(c.paddingTop||0))*sy,right:r.left+(e.clientLeft+e.clientWidth-parseFloat(c.paddingRight||0))*sx,bottom:r.top+(e.clientTop+e.clientHeight-parseFloat(c.paddingBottom||0))*sy,sx,sy}}
  function union(es){const rs=es.filter(Boolean).map(box).filter(r=>r.width>0&&r.height>0);if(!rs.length)return null;
    const left=Math.min(...rs.map(r=>r.left)),right=Math.max(...rs.map(r=>r.right)),top=Math.min(...rs.map(r=>r.top)),bottom=Math.max(...rs.map(r=>r.bottom));return {left,right,top,bottom,width:right-left,height:bottom-top}}
  function visibleInk(o){if(!o)return null;return union([o,...o.querySelectorAll('mjx-math,mjx-mfrac,mjx-c,mjx-mo,mjx-stretchy-v')].filter(e=>!e.closest('mjx-assistive-mml')))}
  function geometry(pane,owner,o,{additional=[]}={}) {
    const content=gap(owner),ink=visibleInk(o),row=additional.length?union(additional):null,sz=o?Number.parseFloat(getComputedStyle(o).fontSize):null;
    if(!ink||!Number.isFinite(content.sx)||!content.sx)throw Error('missing MathJax visible geometry '+kind+'/'+pane);
    const overflowX=Math.max(0,content.left-ink.left,ink.right-content.right),overflowY=Math.max(0,content.top-ink.top,ink.bottom-content.bottom);
    return {pane,font:sz,ownerFont:Number.parseFloat(getComputedStyle(owner).fontSize),width:ink.width/content.sx,height:ink.height/content.sy,availableWidth:(content.right-content.left)/content.sx,availableHeight:(content.bottom-content.top)/content.sy,overflowX:overflowX/content.sx,overflowY:overflowY/content.sy,fit:overflowX<=.5&&overflowY<=.5,ink,content,row};
  }
  async function settled(){await queueMathJax(async()=>{});await document.fonts.ready;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));}
  scr.classList.remove('review-mode');scr.classList.remove('has-equals');scr.dataset.inputMode='calculation';
  const model=q||null;variable=model?.variable||variable;
  const list=kind==='question'&&model?MathLABLinear.toMathList(model.expression):MathLABLinear.toMathList(MathLABLinear.parseInput(text,variable));
  const tex=mathListToTex(list);
  if(kind==='question'){
    const e=scr.querySelector('.question-formula'),b=e.closest('.question-formula-box');
    await renderQuestionFormula(e,label||tex);await settled();
    return {kind,tex,geometry:geometry('question',b,e.querySelector('mjx-container'))};
  }
  if(kind==='model'){
    const modelMath=document.createElement('span');modelMath.textContent='\\\\('+tex+'\\\\)';
    const instruction=document.createElement('span');instruction.className='hint-body';instruction.textContent='入力したら判定しよう。';
    form.replaceChildren(modelMath,document.createElement('br'),instruction);
    await typesetMathIn([modelMath]);await settled();
    return {kind,tex,geometry:geometry('model',form.closest('.hint'),modelMath.querySelector('mjx-container'))};
  }
  if(kind==='input'){
    mathInputState.activeSide='right';mathInputSides.right.root=list;mathInputSides.right.path=[cursor==='left'?0:list.length];
    renderMathInput();await settled();
    // Production fitAnswerMath deliberately uses editor.clientWidth and
    // side.clientHeight. Reproduce that exact width/height contract plus
    // check edges in actual viewport space.
    const e=target,o=e.querySelector('mjx-container'),b=e.closest('.input-side');
    const g=geometry('input',e,o);
    const avail=b.clientHeight*box(b).height/b.offsetHeight;
    g.availableHeight=b.clientHeight;
    g.fit=g.overflowX<=.5&&g.height<=avail/g.content.sy+.5;
    // Overall owner font is the production ANSWER_FONT_MIN contract; it is
    // not a claim every MathJax glyph possesses that CSS point size.
    g.font=Number.parseFloat(getComputedStyle(e).fontSize);
    return {kind,tex,geometry:g};
  }
  if(kind==='notebook'){
    renderNotebookRows([{leftTex:'',rightTex:tex,hasEquals:false,hasFraction:/\\\\(?:d?frac|tfrac)\\b/.test(tex),stageIndex:1,correct:true,mode:'calculation'}]);await notebookTypesetQueue;await settled();
    const row=document.querySelector('#derivationNotebook .note-row'),right=row.querySelector('.note-right');
    const g=geometry('notebook',right,right.querySelector('mjx-container')),rowBox=gap(row);
    g.availableHeight=(rowBox.bottom-rowBox.top)/rowBox.sy;
    g.overflowY=Math.max(0,rowBox.top-g.ink.top,g.ink.bottom-rowBox.bottom)/rowBox.sy;
    g.fit=g.overflowX<=.5&&g.overflowY<=.5;
    return {kind,tex,geometry:g};
  }
  if(kind==='review'){
    scr.classList.add('review-mode');scr.classList.add('has-equals');
    const projected=reviewHistory?uniqueReviewNotebookEntries(reviewHistory):[{value:text,number,numbers:[number],outcomes:[reviewVerdictLabel({result:reviewResult,isCorrect:true})],result:reviewResult,isCorrect:true}];
    renderNotebookRows(projected,{review:true});await notebookTypesetQueue;await settled();
    const targetRow=Math.max(0,projected.findIndex(r=>r.value===text));
    const row=document.querySelectorAll('#derivationNotebook .review-answer-item')[targetRow],expr=row.querySelector('.review-answer-expression'),o=expr.querySelector('mjx-container'),n=row.querySelector('.review-answer-number'),st=row.querySelector('.review-answer-status');
    if(metaProbe){
      if(metaProbe.compact){
       const entry=projected[targetRow],nums=metaProbe.testNumbers||entry.numbers,fullNumber=nums.join('・')+'回目：',fullStatus=entry.outcomes.join('・');
       const short={'途中式正解':'途中○','正解':'○','不正解':'×','判定保留':'保留','判定対象外':'対象外','未提出':'未提出','時間切れ':'時間切れ'};
       function tokens(el,items,full,separator){
        el.setAttribute('aria-label',full);el.title=full;
        const nodes=[];items.forEach((t,i)=>{const span=document.createElement('span');span.style.whiteSpace='nowrap';span.textContent=(i?separator:'')+t;if(i)nodes.push(document.createElement('wbr'));nodes.push(span)});
        el.replaceChildren(...nodes);
       }
       tokens(n,nums.map(String),fullNumber,',');tokens(st,entry.outcomes.map(t=>short[t]||t),fullStatus,'/');
      }
      for(const [el,width] of [[n,metaProbe.number],[st,metaProbe.status]]){
       Object.assign(el.style,{flex:'0 0 '+width+'px',width:width+'px',minWidth:width+'px',maxWidth:width+'px',whiteSpace:metaProbe.singleLine?'nowrap':'normal',wordBreak:metaProbe.compact?'normal':'break-all',overflowWrap:metaProbe.compact?'normal':'anywhere',fontSize:(metaProbe.font||15)+'px',lineHeight:'1.1'});
      }
      await settled();
    }
    const g=geometry('review',row,o,{additional:[n,st]});
    const a=box(n),b=box(st),ink=g.ink,rowBounds=gap(row);
    g.availableWidth=(rowBounds.right-rowBounds.left-a.width-b.width)/g.content.sx-28;
    g.actualExpressionSlotWidth=(b.left-14*g.content.sx-(a.right+14*g.content.sx))/g.content.sx;
    g.labelWidth=a.width/g.content.sx;g.statusWidth=b.width/g.content.sx;
    if(metaProbe){
     const details=el=>{const range=document.createRange();range.selectNodeContents(el);const lines=[...range.getClientRects()].map(r=>({top:r.top,bottom:r.bottom,left:r.left,right:r.right}));const rect=box(el),tops=[...new Set(lines.map(l=>Math.round(l.top*10)/10))];return {text:el.textContent,ariaLabel:el.getAttribute('aria-label'),title:el.title,font:parseFloat(getComputedStyle(el).fontSize),width:rect.width/g.content.sx,height:rect.height/g.content.sy,lines,count:tops.length,scrollWidth:el.scrollWidth,clientWidth:el.clientWidth,scrollHeight:el.scrollHeight,clientHeight:el.clientHeight,fit:lines.every(l=>l.left>=rect.left-.5&&l.right<=rect.right+.5&&l.top>=rowBounds.top-.5&&l.bottom<=rowBounds.bottom+.5)&&tops.length<=(metaProbe.singleLine?1:2)}};
     g.meta={diagnosticOnly:true,number:details(n),status:details(st),rowHeight:(rowBounds.bottom-rowBounds.top)/g.content.sy};
    }
    g.fit=g.fit&&ink.left>=a.right+14*g.content.sx-.5&&ink.right<=b.left-14*g.content.sx+.5&&g.row.right<=rowBounds.right+.5&&(!g.meta||g.meta.number.fit&&g.meta.status.fit);
    return {kind,tex,geometry:g};
  }
  if(kind==='review-final'){
    if(!model)throw Error('review-final requires original question');
    scr.classList.add('review-mode');scr.classList.add('has-equals');
    renderNotebookRows([{value:text,number,result:'correct',isCorrect:true}],{review:true,answer:model.answer});await notebookTypesetQueue;await settled();
    return {kind,tex,geometry:geometry('review-final',target,target.querySelector('mjx-container'))};
  }
  throw Error('unknown render kind '+kind);
 }
});
`;
const VIEWPORTS={pc:{width:1280,height:800},ipad:{width:1024,height:683},'ipad-rotated':{width:683,height:1024}};
const mode=arg('--mode','candidate'),viewportKey=arg('--viewport','ipad');
assert.ok(VIEWPORTS[viewportKey]);
const viewport=VIEWPORTS[viewportKey],touch=viewportKey!=='pc',manifestFile=arg('--manifest',null),maxCanonical=Number(arg('--max-canonical','500'));
const geometryRows=[];
function judgeNode(q,text,prior=[],mode='practice'){return M.judgeInput(ctx(q,text,mode,prior))}
function validInput(q,text,prior=[]){return judgeNode(q,text,prior).result==='intermediate'}
function intermediateCandidates(q){
 const prior=[],modelSteps=[],rows=[];
 while(prior.length<10){
  const c=ctx(q,'','practice',prior),next=M.getForcedStage(c);
  if(next==='final')break;
  const t=M.getForcedModel({...c,forceTarget:next});
  if(typeof t!=='string'||!t||prior.includes(t))break;
  if(judgeNode(q,t,prior).result!=='intermediate')throw Error('model not valid intermediate '+q.id+' '+t);
  rows.push({q,text:t,kind:'model',prior:[...prior]});modelSteps.push(t);prior.push(t);
 }
 // IDs8/9: enumerate every common multiple up to product, including
 // partitioned separate fractions, numerator/variable separated forms and
 // sign presentation. These are accepted only if the REAL judge accepts.
 if(['8','9'].includes(q.id)){
  const terms=directTerms(q.expression),ds=terms.map(t=>value(t.n.denominator,q.variable)[1][0]),prod=ds.reduce((a,b)=>a*b,1n),lc=ds.reduce((a,b)=>a*b/gcd(a,b),1n);
  for(let d=lc;d<=prod;d+=lc){
   const grouped=[],pieces=[];
   for(const {n,sign} of terms){const [a,b]=value(n.numerator,q.variable);const u=a[0]*sign*d/a[1]/value(n.denominator,q.variable)[1][0],k=b[0]*sign*d/b[1]/value(n.denominator,q.variable)[1][0];
    const nt=(u<0n?'-':'')+(abs(u)===1n?'':String(abs(u)))+q.variable+(k<0n?'-':'+')+abs(k);
    grouped.push('('+nt+')/('+d+')');
    for(const [x,v] of [[u,q.variable],[k,'']])if(x)pieces.push({x,v});
   }
   const positive=t=>t.x<0n?'-':'',base=(t,vc)=>'('+abs(t.x)+(vc?t.v:'')+')/('+d+')'+(vc?'':t.v);
   for(const vc of [true,false]){
    for(const wrapped of [false,true]){
     const forms=pieces.map((t,i)=>wrapped&&i&&t.x<0n?'+(-'+base(t,vc)+')':(i&&t.x>0n?'+':positive(t))+base(t,vc));
     for(const text of [forms.join(''),grouped.join('+')])if(validInput(q,text)&&!rows.some(r=>r.text===text))rows.push({q,text,kind:'intermediate',prior:[]});
    }
   }
  }
 }
 return rows;
}
function canonicalRows(q){
 expectedFinal(q);
 const rows=[{q,kind:'question'},{q,text:standard(q),kind:'final',prior:[]}];
 if(q.answer.coefficient[0]&&q.answer.constant[0]&&(q.answer.coefficient[1]>1||q.answer.constant[1]>1))rows.push({q,text:single(q),kind:'final',prior:[]});
 return rows.concat(intermediateCandidates(q));
}
function historicalRows(){return [
 {q:longRaw,text:longInput,kind:'intermediate',historical:true,expectFit:false},
 {q:longRaw,text:compactLong,kind:'intermediate',historical:true,expectFit:false},
 {q:sourceLong,text:sourceLongInput,kind:'intermediate',historical:true,expectFit:true},
 {q:Q('(-15x-14)÷(-(9)/(8))-(-12x-11)÷(-(9)/(8))',5,{sourceId:'12',sourceStage:5}),text:'(-15x)×(-(8)/(9))+(-14)×(-(8)/(9))-(-12x)×(-(8)/(9))-(-11)×(-(8)/(9))',kind:'intermediate',historical:true,expectFit:false},
]}
const calibration=[
 '1','8','11','88','111','888','x','a','b','y','1x+1','8x+8','-8x-8','(-8x)','(-8)','(8x+8)','(-8x-8)',
 '(1)/(2)','(8)/(9)','(88)/(99)','(888)/(999)','(88x)/(99)','(88)/(99)x','(-(88x))/(99)','(-8x)/9','(-8/9)',
 '(-9x/18)+(-8/18)+(-7x/18)+(-6/18)+(-5x/18)+(-4/18)',
 '(-15x)×(-(8)/(9))+(-14)×(-(8)/(9))-(-12x)×(-(8)/(9))-(-11)×(-(8)/(9))',
 '(-8x-8)/9+(-8x-8)/9+(-8x-8)/6','-99x+99-99x+99-99x','-99x-99x-99x-99x-99x',
].map(text=>({text,variable:/^[aby]$/.test(text)?text:'x',kind:'probe'}));
function rolePanes(row){
 if(row.reviewHistory)return ['review'];
 if(row.kind==='question')return ['question'];
 if(row.kind==='model')return ['model','input','notebook','review'];
 if(row.kind==='probe')return ['question','model','input','notebook','review'];
 if(row.kind==='final')return ['input','notebook','review','review-final'];
 return ['input','notebook','review'];
}
async function runGeometryRows(p,rows){
 const rawBefore=await read(p),failures=[],observed=[];
 for(const row of rows){
  if(row.kind!=='question'&&row.kind!=='probe'){
    const r=judgeNode(row.q,row.text,row.prior||[]);
    const wanted=row.kind==='final'?'correct':'intermediate';
    if(r.result!==wanted)throw Error('independent witness must remain accepted '+JSON.stringify({row,r,wanted}));
    // Test the actual bound adapter inside the native browser as well as Node.
    const browserVerdict=await actualVerdict(p,row.q,row.text,'practice',row.prior||[]);
    if(browserVerdict.result!==wanted)throw Error('native judge changed legal witness '+JSON.stringify({row,browserVerdict,wanted}));
  }
  if(row.reviewHistory){
    const first=await actualVerdict(p,row.q,row.text,'exam',row.prior||[]);
    const repeat=await actualVerdict(p,row.q,row.text,'exam',[...(row.prior||[]),row.text]);
    assert.equal(first.result,'intermediate');
    assert.equal(repeat.result,'incorrect');
    const actual=await p.evaluate(({question,history})=>{
      const j=window.MathLabJudgment.create({adapter:window.MathLabMaterial,question,mode:'exam',phase:'early',roundNumber:null,token:901,legacy:false});
      const out=[];
      for(const h of history){const plan=j.begin(h.value,901);if(!plan.ok)throw Error(JSON.stringify(plan));const done=j.finish(plan,{saved:true,token:901});if(!done.ok)throw Error(JSON.stringify(done));out.push(done.result)}
      return {out,state:j.snapshot()};
    },{question:row.q,history:row.reviewHistory});
    assert.deepEqual(actual.out,row.reviewHistory.map(h=>h.result));
    assert.equal(actual.state.materialIncorrectCount,row.reviewHistory.filter(h=>h.result==='incorrect').length);
    row.historyController=actual;
  }
  const panes=rolePanes(row);
  for(const kind of panes){
    const result=await p.evaluate(x=>window.__stage301Geometry.paint(x),{...row,kind,q:row.kind==='probe'?undefined:row.q,number:11});
    const g=result.geometry;
    // 18px is the product input base-point contract. Notebook renderer may
    // preserve the previous fraction scaling contract separately; report it.
    const parsedNodes=row.kind==='question'?0:count(L.toMathList(L.parseInput(row.text,row.q?.variable||row.variable||'x')));
    const fontOK=kind==='input'?g.font>=18:true;
    const ok=g.fit&&fontOK&&(kind!=='input'||parsedNodes<=M.metadata.maxInputNodes||row.historical||row.kind==='probe');
    const evidence={id:row.q?.id,number:row.q?.number,stage:row.stage,role:row.kind,kind,nodes:parsedNodes,text:row.text,expression:row.kind==='question'?row.q.expression:undefined,prior:row.prior||[],tex:result.tex,historical:!!row.historical,reviewHistory:row.reviewHistory||null,metaProbe:row.metaProbe||null,historyController:row.historyController||null,geometry:g,ok};
    observed.push(evidence);geometryRows.push(evidence);
    if(!ok&&!row.historical&&row.kind!=='probe')failures.push(evidence);
  }
 }
 assert.equal(await read(p),rawBefore,'test renderer changed synthetic practice data');await checkSentinels(p);
 return {count:rows.length,paneChecks:observed.length,failures,observed};
}
(async()=>{
 try{
  assert.equal(M.metadata.learningStageEnd,0);
  assert.deepEqual(M.metadata.judgmentSourceMaterials,ids);
  // Module API is the actual candidate judgment, bound to unmodified 6 sources.
  assert.equal(M.bindSourceJudgments(ids.map(id=>sources[id])),true);
  await prepareRounds();
  await new Promise((r,j)=>server.listen(0,'127.0.0.1',r).once('error',j));base='http://127.0.0.1:'+server.address().port;
  browser=await pw[engine].launch({headless:true,...(engine==='chromium'?{args:['--no-sandbox']}:{}),...(exe?{executablePath:exe}:{})});report.browserVersion=browser.version();report.viewport=viewport;report.mode=mode;report.inputCapacity=M.metadata.maxInputNodes;
  report.artifacts.geometryHook=crypto.createHash('sha256').update(GEOMETRY_HOOK).digest('hex');
  if(mode==='calibrate'){
   await tc('native pane calibration and previous long failure counterexamples',()=>isolated('open',async p=>{
    await practice(p,1);
    const additional=manifestFile?JSON.parse(fs.readFileSync(manifestFile,'utf8')):[];
    const manifest=Array.isArray(additional)?additional:additional.rows;
    assert.ok(Array.isArray(manifest));
    const quick=CLI.includes('--quick-calibration');const raw=await runGeometryRows(p,(quick?manifest.filter(r=>r.metaProbe):[...calibration,...historicalRows(),...manifest]).map(r=>({...r,historical:true})));if(!quick)assert.ok(raw.observed.some(r=>r.historical&&!r.ok),'negative historical display counterexample must be observed');else assert.ok(raw.observed.length>0&&raw.observed.every(r=>r.geometry.meta),'metadata-only diagnostics not executed');
    return raw;
   },{viewport,touch}));
  }else{
   const candidate=Object.values(allRounds).flatMap(r=>r.questions).slice(0,maxCanonical).flatMap(q=>canonicalRows(q).map(x=>({...x,stage:Math.floor((q.number-1)/100)+1})));
   const external=manifestFile?JSON.parse(fs.readFileSync(manifestFile,'utf8')):[],witnesses=Array.isArray(external)?external:external.rows;
   assert.ok(Array.isArray(witnesses));assert.ok(witnesses.length,'independent witness manifest missing or empty');
   for(const [i,row] of [...candidate,...witnesses].entries()){if(row.q)assert.ok(row.q.expression&&row.q.answer,'nonraw fixture '+i);}
   await tc('canonical and independent allowable-path witnesses render at existing bounds',()=>isolated('open',async p=>{
    await practice(p,1);const raw=await runGeometryRows(p,[...candidate,...witnesses]);report.displayFailures=raw.failures;
    assert.equal(raw.failures.length,0,JSON.stringify(raw.failures.slice(0,3)));return raw;
   },{viewport,touch}));
   // Actual inherited v7.17 controller: identical consecutive wrong inputs
   // are not counted or persisted. Interleave distinct wrong replies to
   // exercise the legitimate terminal LP5 grouped review history.
   await tc('bounded LP5 grouped review history of actual widest accepted paths',()=>isolated('open',async p=>{
    await practice(p,1);
    const J=require(root+'/mathlab_judgment.js'),candidates=[];
    for(const id of Array.from({length:10},(_,j)=>String(j))){
      const ranked=geometryRows.filter(r=>r.id===id&&r.kind==='review'&&['intermediate','model'].includes(r.role)&&!r.historical&&r.stage).sort((a,b)=>b.geometry.width-a.geometry.width);
      for(const r of ranked){
        const q=allRounds[r.stage]?.questions.find(q=>q.number===r.number&&q.id===id);if(!q)continue;
        const prior=r.prior||[],text=r.text,sequence=[...prior,text,text,'999',text,'998',text],j=J.create({adapter:M,question:q,mode:'exam',phase:'early',roundNumber:null,token:913,legacy:false}),history=[];
        let pass=true;
        for(const [i,input] of sequence.entries()){
          const plan=j.begin(input,913);if(!plan.ok){pass=false;break}
          const done=j.finish(plan,{saved:true,token:913});if(!done.ok){pass=false;break}
          const expect=i<=prior.length?'intermediate':'incorrect';
          if(done.result!==expect){pass=false;break}
          history.push({value:input,result:expect,isCorrect:expect==='intermediate'});
        }
        if(!pass||j.snapshot().materialIncorrectCount!==5)continue;
        candidates.push({q,text,kind:'intermediate',prior,stage:r.stage,reviewHistory:history});break;
      }
    }
    assert.ok(candidates.length,'no compatible LP history fixture');
    const raw=await runGeometryRows(p,candidates);report.groupedReviewFailures=raw.failures;
    assert.equal(raw.failures.length,0,JSON.stringify(raw.failures.slice(0,2)));return raw;
   },{viewport,touch}));
   // Native key-entry + grade of each ID's actually generated worst
   // intermediate by measured ratio, never a fake stored question.
   for(const id of Array.from({length:10},(_,j)=>String(j))){
    const byId=geometryRows.filter(r=>r.id===id&&r.kind==='input'&&r.role!=='final'&&!r.historical&&r.stage&&typeof r.text==='string').sort((a,b)=>b.geometry.width/b.geometry.availableWidth-a.geometry.width/a.geometry.availableWidth);
    if(!byId.length)continue;
    const r=byId[0],stage=r.stage,ix=allRounds[stage].questions.findIndex(q=>q.number===r.number&&q.id===id);
    if(ix<0)continue;
    await tc('native generated '+id+' measured maximum real key and judge',()=>isolated('open',async p=>{
     const q=allRounds[stage].questions[ix],raw=await read(p);await practice(p,ix+1);
     for(const t of [...r.prior,r.text]){
      await modelInput(p,t,touch,q.variable);const d=await display(p);
      assert.ok(d.font>=18&&d.width<=d.availableWidth+.5&&d.height<=d.availableHeight+.5,JSON.stringify(d));
      const countBefore=await p.evaluate(()=>window.__stage301Geometry.notebookCount());
      await judge(p);await p.waitForFunction(n=>document.querySelector('#derivationHintHeading').dataset.verdict==='intermediate'&&window.__stage301Geometry.inputText()===''&&window.__stage301Geometry.notebookCount()>n,countBefore);
     }
     await finalInput(p,q,touch);const d=await display(p);
     assert.ok(d.font>=18&&d.width<=d.availableWidth+.5&&d.height<=d.availableHeight+.5,JSON.stringify(d));
     await judge(p);await waitVerdict(p,'correct');
     await checkSentinels(p);assert.notEqual(await read(p),raw);
     return {q,maximum:r,final:d};
    },{target:{stage,choose:qs=>qs.findIndex(q=>q.number===r.number&&q.id===id)},viewport,touch}));
   }

   // C-approved explicit unnecessary notation must be treated as an
   // ordinary actual wrong submission, not pending, automatic correction, or
   // a width-dependent correctness decision. Real v7.17 duplicate suppression
   // and actual save/forced model state are part of this path.
   const practiceTarget=allRounds[1].questions.findIndex(q=>count(L.toMathList(L.parseInput(standard(q),q.variable)))+6<=M.metadata.maxInputNodes&&intermediateCandidates(q).some(r=>r.kind==='model'));
   if(practiceTarget>=0)await tc('native explicit unnecessary notation wrong/save/force/no-miss',()=>isolated('open',async p=>{
    const q=allRounds[1].questions[practiceTarget],final=standard(q),bad1='(('+final+'))',bad2='((('+final+')))';await practice(p,practiceTarget+1);
    assert.equal((await actualVerdict(p,q,bad1)).result,'incorrect');assert.equal((await actualVerdict(p,q,bad1)).reason,'unnecessaryNotation');
    await modelInput(p,bad1,touch,q.variable);await judge(p);await waitVerdict(p,'incorrect');
    await p.waitForFunction(()=>window.__stage301Geometry.practiceState()?.materialIncorrectCount===1);
    const before=await p.evaluate(()=>({state:window.__stage301Geometry.practiceState(),note:window.__stage301Geometry.notebookCount(),input:window.__stage301Geometry.inputText()})),record=await read(p);
    assert.equal(before.note,1);
    await judge(p);await p.waitForTimeout(100);
    assert.deepEqual(await p.evaluate(()=>({state:window.__stage301Geometry.practiceState(),note:window.__stage301Geometry.notebookCount(),input:window.__stage301Geometry.inputText()})),before);
    assert.equal(await read(p),record);
    await clearInput(p);await modelInput(p,bad2,touch,q.variable);await judge(p);
    await p.waitForFunction(()=>window.__stage301Geometry.practiceState()?.materialIncorrectCount===2&&!!window.__stage301Geometry.practiceState()?.forcedModel);
    const forced=await p.evaluate(()=>({state:window.__stage301Geometry.practiceState(),note:window.__stage301Geometry.notebookCount(),input:window.__stage301Geometry.inputText(),heading:document.querySelector('#derivationHintHeading').textContent,model:document.querySelector('#derivationHintFormula').textContent}));
    assert.equal(forced.note,2);assert.equal(forced.heading,'途中式を使って考えよう');assert.ok(forced.model);assert.notEqual(forced.input,forced.state.forcedModel.input);assert.ok(!forced.state.answerHistory.some(h=>h.input===forced.state.forcedModel.input));
    await clearInput(p);await modelInput(p,forced.state.forcedModel.input,touch,q.variable);await judge(p);await waitVerdict(p,'intermediate');
    await p.waitForFunction(()=>window.__stage301Geometry.practiceState()?.forceTarget===null&&window.__stage301Geometry.inputText()==='');
    await modelInput(p,final,touch,q.variable);await judge(p);await waitVerdict(p,'correct');await p.waitForFunction(()=>window.__stage301Geometry.practiceState()?.locked===true);
    const after=await p.evaluate(()=>window.__stage301Geometry.practiceState());assert.equal(after.materialIncorrectCount,2);assert.equal(after.answerHistory.filter(h=>h.result==='incorrect').length,2);
    const saved=JSON.parse(await read(p)),k='q'+String(q.number).padStart(3,'0');
    assert.equal(saved.round.currentRound.progress[k].isCleared,true);assert.equal(saved.round.currentRound.progress[k].latestClearNoMiss,false);await checkSentinels(p);
    return {q,before,forced,after,savedProgress:saved.round.currentRound.progress[k]};
   },{target:{stage:1,choose:()=>practiceTarget},viewport,touch}));
   else await tc('native explicit unnecessary notation wrong/save/force/no-miss',()=>{throw Error('no legal candidate model fixture')});
   await tc('native exam unnecessary notation LP5→4; duplicate ignored; no model, no no-miss',()=>isolated('open',async p=>{
    await enter(p,'early');const q=await p.evaluate(()=>window.__stage301Geometry.question()),final=standard(q),bad='(('+final+'))';
    const initial=await p.evaluate(()=>window.__stage301Geometry.examState());assert.equal(initial.lp,5);assert.equal(initial.tp,3);
    await modelInput(p,bad,touch,q.variable);await judge(p);await waitVerdict(p,'incorrect');await p.waitForFunction(()=>window.__stage301Geometry.examState().lp===4);
    const before=await p.evaluate(()=>window.__stage301Geometry.examState());assert.equal(before.tp,3);assert.equal(before.questions[0].answers.length,1);await noHint(p);
    await judge(p);await p.waitForTimeout(100);const repeated=await p.evaluate(()=>window.__stage301Geometry.examState());assert.equal(repeated.lp,before.lp);assert.equal(repeated.tp,before.tp);assert.deepEqual(repeated.questions[0].answers,before.questions[0].answers);await noHint(p);
    await clearInput(p);await modelInput(p,final,touch,q.variable);await judge(p);await p.waitForFunction(()=>window.__stage301Geometry.examState().index===1);
    const after=await p.evaluate(()=>window.__stage301Geometry.examState());assert.equal(after.lp,4);assert.equal(after.tp,3);assert.equal(after.correctCount,1);assert.equal(after.noMistakeQuestionCount,0);assert.equal(after.questions[0].answers.length,2);await checkSentinels(p);
    return {q,bad,before,repeated,after};
   },{viewport,touch}));

   // Actual 35-node legacy capacity and unchanged geometry, each old material.
   // Do not grade the arbitrary digit sequence. The test only exercises key
   // capacity and UI layout with a synthetic, isolated teacher identity.
   for(const id of [...['112101','112102','112103','112104','112201','112202','112203','112204'],...ids]){
    await tc('legacy '+id+' actual key35/36 and existing frame',()=>isolated('open',async p=>{
     await practice(p,1);
     const observed=await p.evaluate(id=>({raw:localStorage.getItem('mathlab_test_'+id),capacity:MathLABEngine.resolveMaxInputNodes(MathLabMaterial.metadata)}),id);
     assert.equal(observed.capacity,35);
     await chars(p,'1'.repeat(34));await p.waitForTimeout(100);
     await p.keyboard.press('2');await p.waitForFunction(()=>window.__stage301Geometry.inputText()==='1'.repeat(34)+'2');
     const state=await p.evaluate(()=>window.__stage301Geometry.inputText());
     await p.keyboard.press('3');await p.waitForTimeout(50);
     assert.equal(await p.evaluate(()=>window.__stage301Geometry.inputText()),state);
     assert.equal(await p.evaluate(id=>localStorage.getItem('mathlab_test_'+id),id),observed.raw);
     const dimensions=await p.evaluate(()=>({input:document.getElementById('answerEditor').clientWidth,side:document.querySelector('.input-right').clientHeight,question:document.querySelector('.question-formula-box').clientWidth,notebook:document.querySelector('.notebook').clientWidth,model:document.querySelector('.hint').clientWidth}));
     return {material:id,capacity:observed.capacity,dimensions};
    },{material:id,viewport,touch}));
   }
  }
 }catch(e){report.fatal=e.stack||String(e);console.error('FATAL',e)}
 finally{
  if(browser)await browser.close();if(server.listening)await new Promise(r=>server.close(r));
  report.geometryRows=geometryRows;report.paneChecks=geometryRows.length;
  report.total=report.cases.length;report.passed=report.cases.filter(r=>r.pass).length;
  if(output){fs.mkdirSync(path.dirname(output),{recursive:true});fs.writeFileSync(output,JSON.stringify(report,null,2)+'\n')}
  console.log(JSON.stringify({engine,mode,viewport,total:report.total,passed:report.passed,paneChecks:report.paneChecks,fatal:report.fatal}));if(report.fatal||!report.total||report.passed!==report.total)process.exitCode=1;
 }
})();
