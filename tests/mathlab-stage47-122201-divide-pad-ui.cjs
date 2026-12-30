#!/usr/bin/env node
'use strict';
/* Browser integration with actual common HTML, storage, judgment, Worker, and
 * synthetic 122201 route only; no new production material file or registration. */
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict'),crypto=require('node:crypto'),pw=require('playwright');
const root=path.resolve(__dirname,'../mathlab'),E=require(root+'/mathlab_engine.js');global.MathLABEngine=E;const M=require(root+'/122201_mathlab.js'),N=require(root+'/122101_mathlab.js'),P=require(root+'/112204_mathlab.js'),S=require(root+'/mathlab_storage_schema.js');assert.equal(S.registerMaterial(M.metadata),true);assert.equal(S.registerMaterial(N.metadata),true);
const cli=process.argv.slice(2),arg=(n,d)=>cli.includes(n)?cli[cli.indexOf(n)+1]:d,engine=arg('--browser','chromium'),output=arg('--json',null),exe=arg('--executable',undefined);
const report={scope:'Supplemental deterministic keypad B actual formal 122201 adapter/Common HTML/MathJax/Worker/Storage on localhost. Only synthetic test-catalog HTTP response opens 122201; no product registration or real learner data. Physical PC/iPad not tested.',cases:[],engine,artifacts:{},fatal:null};
for(const n of fs.readdirSync(root))if(/^mathlab.*\.(js|html|css)$/.test(n)||n==='index.html')report.artifacts[n]=crypto.createHash('sha256').update(fs.readFileSync(path.join(root,n))).digest('hex');
report.artifacts['122201_mathlab.js']=crypto.createHash('sha256').update(fs.readFileSync(path.join(root,'122201_mathlab.js'))).digest('hex');report.artifacts.suite=crypto.createHash('sha256').update(fs.readFileSync(__filename)).digest('hex');
let mathJaxDir;try{mathJaxDir=path.dirname(require.resolve('mathjax/es5/tex-chtml.js'))}catch{}
const MIMES={'.html':'text/html','.js':'application/javascript','.css':'text/css','.png':'image/png','.svg':'image/svg+xml','.woff':'font/woff'};
const server=http.createServer((req,res)=>{
 const url=new URL(req.url,'http://localhost'),m=url.pathname.match(/^\/fx\/([^/]+)\/(.+)$/);if(!m)return res.writeHead(404).end();
 const [,scene,name]=m;
 if(name==='blank.html'){res.setHeader('content-type','text/html');return res.end('<!doctype html><title>isolated peer</title>')}

 const file=path.resolve(root,name);if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile())return res.writeHead(404).end();
 res.setHeader('content-type',MIMES[path.extname(file)]||'application/octet-stream');
 const raw=fs.readFileSync(file);
 if(name==='mathlab_materials.js'&&scene!=='closed'){
  const s=raw.toString(),needle=/"id": "122201",\s*"formalName": "乗法・除法",\s*"buttonName": "乗法・除法",\s*"order": 6,\s*"status": "pending"/;
  if(!needle.test(s))return res.writeHead(500).end('synthetic catalog fixture expected old pending entry');
  return res.end(s.replace(needle,x=>x.replace('"pending"','"open"')));
 }
 return res.end(raw);
});
let browser,base;
async function tc(name,fn){let start=Date.now();try{const observed=await fn();report.cases.push({name,pass:true,ms:Date.now()-start,observed});console.log('PASS',name)}catch(e){report.cases.push({name,pass:false,ms:Date.now()-start,error:e.stack||String(e),diagnostics:e.diagnostics});console.error('FAIL',name,e.message)}}
const read=p=>p.evaluate(()=>localStorage.getItem('mathlab_test_122201'));
const waitState=(p,s)=>p.waitForFunction(s=>document.querySelector('#practiceScreen').dataset.examState===s,s,{timeout:15000});
const waitView=(p,s)=>p.waitForFunction(s=>document.querySelector('#stage').dataset.view===s,s,{timeout:15000});
async function isolated(scene,fn,{member='9999',record=null,prereq=null,allowed=true,withClock=false,target=null}={}){
 // A later practice question requires the previous question to be cleared.
 // Prepare a valid synthetic progression BEFORE loading the real page; the
 // selected target itself stays untouched and the next question stays locked.
 if(target){const ix=target.choose(allRounds[target.stage].questions);assert.ok(ix>=0);record=target.stage===1&&ix===0?null:own(target.stage,ix,ix)}
 const c=await browser.newContext({viewport:{width:1024,height:768},hasTouch:true});let p;
 try{
 await c.route('**/*',r=>{const u=r.request().url();if(u.startsWith(base))return r.continue();let prefix='https://cdn.jsdelivr.net/npm/mathjax@3/es5/';if(mathJaxDir&&u.startsWith(prefix)){const local=path.resolve(mathJaxDir,u.slice(prefix.length).split('?')[0]);if(local.startsWith(mathJaxDir+path.sep)&&fs.existsSync(local))return r.fulfill({path:local,headers:{'access-control-allow-origin':'*','content-type':MIMES[path.extname(local)]||'application/octet-stream'}})}return r.abort()});
 p=await c.newPage();p.setDefaultTimeout(15000);const diagnostics=[];p.on('pageerror',e=>diagnostics.push(e.stack||String(e)));p.on('console',m=>{if(m.type()==='error')console.error('BROWSER',m.text())});
 await p.addInitScript(({member,record,prereq,withClock})=>{
 if(!sessionStorage.getItem('stage47-fixture-init')){
 localStorage.setItem('mathlab_number',member);localStorage.setItem('mathlab_nickname','stage47 synthetic participant');localStorage.setItem('mathlab_handedness','right');
 localStorage.setItem('mathlab_test_112102','SYNTHETIC_SENTINEL_DO_NOT_CHANGE');localStorage.setItem('mathlab_other_setting','SYNTHETIC_SETTING');
 if(record!==null)localStorage.setItem('mathlab_test_122201',record);if(prereq!==null)for(const [id,raw] of Object.entries(prereq))if(raw!==null)localStorage.setItem('mathlab_test_'+id,raw);sessionStorage.setItem('stage47-fixture-init','1');
 }
 if(withClock){const now=performance.now.bind(performance);window.clockOffset=0;Object.defineProperty(performance,'now',{configurable:true,value:()=>now()+window.clockOffset});}
 const Native=Worker;window.requests=[];window.responses=[];window.nativeErrors=[];window.Worker=class extends Native{postMessage(m,...a){requests.push(structuredClone(m));return super.postMessage(m,...a)}constructor(...a){super(...a);this.addEventListener('message',e=>responses.push(e.data));this.addEventListener('error',e=>nativeErrors.push(String(e.message)))}};
 },{member,record,prereq,withClock});
  await p.goto(base+'/fx/'+scene+'/mathlab.html?material=122201',{waitUntil:'domcontentloaded'});
 if(scene!=='closed'&&allowed){await p.waitForFunction(()=>document.querySelector('#stage')?.style.visibility==='visible',null,{timeout:20000});assert.equal(await p.evaluate(()=>MathLabMaterial.metadata.questionType),'linear')}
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
function expectedFinal(q){const [m,n]=value(q.expression,q.variable);assert.deepEqual(q.answer,{variable:q.variable,coefficient:m.map(Number),constant:n.map(Number)});const [a,b]=m;assert.ok(a!==0n);assert.equal(n[0],0n);let mode='fraction';if(b===1n)mode='integer';else if(hasKind(q.expression,'decimal')&&!hasKind(q.expression,'fraction')){let d=b;for(let f of [2n,5n])while(d%f===0n)d/=f;if(d===1n){assert.equal(100n%b,0n);mode='decimal'}}
 return {a,b,mode,letter:q.variable};
}
async function fractionInput(p,n,d,{touch=false}={}){await chars(p,d);if(touch)await p.locator('[data-math-key="frac"]').tap();else await p.keyboard.press('/');await chars(p,n);await p.keyboard.press('ArrowRight')}
async function finalInput(p,q,touch=false,{prefix='',wrongType=false}={}){const {a,b,mode,letter}=expectedFinal(q);if(prefix)await chars(p,prefix);if(a<0n)await chars(p,'-');if(mode==='integer'){if(abs(a)!==1n)await chars(p,abs(a));}else if(mode==='decimal'&&!wrongType){const k=abs(a)*100n/b,raw=String(k/100n)+'.'+String(k%100n).padStart(2,'0').replace(/0$/,'');await chars(p,raw)}else await fractionInput(p,abs(a),b,{touch});await chars(p,letter)}
function integerProduct(q){return q.expression.op==='*'&&!hasKind(q.expression,'fraction')&&!hasKind(q.expression,'decimal')}
function operandAbs(n,v){const z=value(n,v),x=z[0][0]?z[0]:z[1];return abs(x[0]);}
async function productInput(p,q,{reverse=false,touch=false}={}){assert.ok(integerProduct(q));const {a}=expectedFinal(q),left=operandAbs(q.expression.left,q.variable),right=operandAbs(q.expression.right,q.variable);await chars(p,(a<0n?'-':'')+'('+String(reverse?right:left));if(touch)await p.locator('[data-math-key="*"]').tap();else await p.keyboard.press('*');await chars(p,String(reverse?left:right)+')'+q.variable)}
// Canonical strings are converted to actual key-by-key UI interactions.
// A voluntary proposed intermediate is checked in exam context before
// entering it, then native UI must independently return intermediate.
async function modelInput(p,text,touch=true){
 const type=async str=>{for(const k of str){if(k==='×'){if(touch)await p.locator('[data-math-key="*"]').tap();else await p.keyboard.press('*')}else if(k==='÷'){const divide=p.locator('[data-math-key="÷"]');let switched=false;if(!await divide.isVisible()){await p.locator('#keypadAPage [data-pad-switch="B"]').click();await p.locator('#keypadBPage').waitFor({state:'visible'});switched=true}await divide.click();if(switched){await p.locator('#keypadBPage [data-pad-switch="A"]').click();await p.locator('#keypadAPage').waitFor({state:'visible'})}}else await p.keyboard.press(k)}};
 let pos=0;for(const m of text.matchAll(/\(([^()]*)\)\/\(([^()]*)\)/g)){await type(text.slice(pos,m.index));await type(m[2]);if(touch)await p.locator('[data-math-key="frac"]').tap();else await p.keyboard.press('/');await type(m[1]);await p.keyboard.press('ArrowRight');pos=m.index+m[0].length}await type(text.slice(pos));
}
function intermediateFor(q,phase){const base={question:q,input:'',mode:'practice',phase:null,roundNumber:1,reachedStage:0,currentStage:1,acceptedSteps:[],acceptedStageSteps:[],answerHistory:[],forceTarget:null,stageIncorrectCount:0,materialIncorrectCount:0};const initial=M.getInitialStage(base);if(initial==='final')return null;const target=M.getForcedStage(base),model=M.getForcedModel({...base,forceTarget:target});if(typeof model!=='string')return null;const result=M.judgeInput({...base,input:model,mode:'exam',phase,roundNumber:null});return result?.result==='intermediate'?model:null}
function simpleIx(qs){return qs.findIndex(q=>integerProduct(q)&&operandAbs(q.expression.left,q.variable)!==operandAbs(q.expression.right,q.variable)&&abs(expectedFinal(q).a)>1n)}
function chooseFraction(qs){return qs.findIndex(q=>expectedFinal(q).mode==='fraction')}
function chooseDecimal(qs){return qs.findIndex(q=>expectedFinal(q).mode==='decimal')}
async function prepareRounds(){for(let stage=1;stage<=5;stage++){const r=await E.generateRound({roundNumber:stage},M);assert.ok(r.ok,JSON.stringify(r));allRounds[stage]=r.set}
 for(const [id,m,last] of [['122101',N,2],['112204',P,1]])for(let stage=1;stage<=last;stage++){const r=await E.generateRound({roundNumber:stage},m);assert.ok(r.ok,JSON.stringify(r));preRounds[id][stage]=r.set}}
function makeRecord(id,set,{clear=0,stars=0,formal=stars===100&&clear===100,notice={},priorCompleted=true}={}){
 const r=S.newRecord({materialId:id}),stage=set.phase,order=set.questions.map(q=>'q'+String(q.number).padStart(3,'0')),progress=Object.fromEntries(order.slice(0,clear).map((k,i)=>[k,{isCleared:true,hasFirstAttemptMistake:i>=stars,latestClearNoMiss:i<stars}]));
 const time='2026-12-30T00:00:00Z';r.round.currentRound={roundNumber:stage,questions:Object.fromEntries(set.questions.map((q,i)=>[order[i],q])),questionOrder:order,progress,currentQuestionIndex:0,noMissClearCount:stars,clearCount:clear-stars,generationVersion:set.generationVersion,problemSetId:set.problemSetId,seed:set.seed,plan:set.plan,...(formal?{completedAt:time}:{})};
 for(let s=1;s<stage;s++)if(priorCompleted)r.round.roundRecords.push({roundNumber:s,noMissClearCount:100,clearCount:0,completedAt:time});
 r.practice.problems=Object.fromEntries(order.slice(0,clear).map((k,i)=>[stage+':'+k,{status:i<stars?'noMissClear':'clear'}]));r.practice.totalCorrect=(stage-1)*100+clear;r.practice.totalIncorrect=clear-stars;Object.assign(r.examPhaseNotice,notice);
 const raw=JSON.stringify(r);if(priorCompleted){const checked=S.inspect(raw,{materialId:id,generationVersion:set.generationVersion,problemSetId:set.problemSetId});assert.equal(checked.practice.writable,true,JSON.stringify(checked.issues));assert.equal(checked.exam.writable,true,JSON.stringify(checked.issues))}return raw
}
const pre=(id,stage,clear,stars,priorCompleted=true)=>makeRecord(id,preRounds[id][stage],{clear,stars,priorCompleted});
const goodPre=()=>({122101:pre('122101',2,100,80),112204:pre('112204',1,100,80)});
const own=(stage,clear,stars)=>makeRecord('122201',allRounds[stage],{clear,stars});
async function assertTargetOpen(p,n){const buttons=p.locator('#selectionGrid button');assert.equal(await buttons.nth(n-1).isEnabled(),true,'target must unlock through synthetic completed prefix');assert.equal(await buttons.nth(n-1).getAttribute('class').then(x=>/status-clear|status-perfect/.test(x)),false,'target must be untouched');if(n<100)assert.equal(await buttons.nth(n).isEnabled(),false,'next question must remain locked')}
async function practice(p,n=1){await p.locator('[data-menu="問題演習"]').click();await waitView(p,'selection');await assertTargetOpen(p,n);await p.locator('#selectionGrid button').nth(n-1).click();await waitView(p,'practice')}
async function checkSentinels(p){assert.equal(await p.evaluate(()=>localStorage.getItem('mathlab_test_112102')),'SYNTHETIC_SENTINEL_DO_NOT_CHANGE');assert.equal(await p.evaluate(()=>localStorage.getItem('mathlab_other_setting')),'SYNTHETIC_SETTING')}
async function noHint(p){const out=await p.evaluate(()=>({body:document.querySelector('#derivationHintBody').textContent,formula:document.querySelector('#derivationHintFormula').textContent,heading:document.querySelector('#derivationHintHeading').textContent,verdict:document.querySelector('#derivationHintHeading').dataset.verdict}));assert.ok(['途中式または答えを入力しよう。','もう一度入力して判定しよう。','次の途中式または答えを入力しよう。','あと1回のミスで検定終了だよ。',''].includes(out.body),JSON.stringify(out));assert.equal(out.formula,'');assert.ok(!/係数|同類項|符号|まとめ|模範|通分|約分|分母|分子|かっこ|括弧/.test(out.body+out.heading));return out}
(async()=>{
try{
 await prepareRounds();await new Promise((r,j)=>server.listen(0,'127.0.0.1',r).once('error',j));base='http://127.0.0.1:'+server.address().port;
 browser=await pw[engine].launch({headless:true,...(engine==='chromium'?{args:['--no-sandbox']}:{}),...(exe?{executablePath:exe}:{})});report.browserVersion=browser.version();
 await tc('formal S1 question061 exact divide keypad B voluntary intermediate then manual final',()=>isolated('open',async p=>{
  const q=allRounds[1].questions[60];assert.equal(q.number,61);assert.equal(q.id,'6');assert.deepEqual(q.answer,{variable:'x',coefficient:[-7,4],constant:[0,1]});await practice(p,61);
  assert.equal(await p.locator('#keypadAPage').isVisible(),true);const divide=p.locator('[data-math-key="÷"]');assert.equal(await divide.isVisible(),false);const before=JSON.parse(await read(p)).practice.totalCorrect;await chars(p,'-(7');await p.locator('#keypadAPage [data-pad-switch="B"]').click();await p.locator('#keypadBPage').waitFor({state:'visible'});assert.equal(await divide.isVisible(),true);await divide.click();await p.locator('#keypadBPage [data-pad-switch="A"]').click();await p.locator('#keypadAPage').waitFor({state:'visible'});await chars(p,'4)x');assert.equal(JSON.parse(await read(p)).practice.totalCorrect,before);await judge(p);await waitVerdict(p,'intermediate');assert.equal(JSON.parse(await read(p)).practice.totalCorrect,before);assert.equal(await p.locator('#derivationNotebook .note-row.is-correct').count(),1);await finalInput(p,q,true);await judge(p);await waitVerdict(p,'correct');await p.waitForFunction(n=>JSON.parse(localStorage.getItem('mathlab_test_122201')).practice.totalCorrect===n,before+1);await checkSentinels(p);return {q,observed:['A visible','÷ hidden','B visible','÷ visible','A visible','voluntary intermediate','manual exact final'],answer:q.answer};
 },{target:{stage:1,choose:qs=>qs.findIndex(q=>q.number===61)}}));
}catch(e){report.fatal=e.stack||String(e);console.error('FATAL',report.fatal)}
finally{if(browser)await browser.close();if(server.listening)await new Promise(r=>server.close(r));report.total=report.cases.length;report.passed=report.cases.filter(c=>c.pass).length;if(output){fs.mkdirSync(path.dirname(output),{recursive:true});fs.writeFileSync(output,JSON.stringify(report,null,2)+'\n')}console.log(JSON.stringify({engine,browser:report.browserVersion,total:report.total,passed:report.passed,fatal:report.fatal}));if(report.fatal||!report.total||report.passed!==report.total)process.exitCode=1}
})();
