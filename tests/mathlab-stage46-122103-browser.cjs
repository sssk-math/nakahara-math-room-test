#!/usr/bin/env node
'use strict';
/* Browser integration with actual common HTML, storage, judgment, Worker, and
 * synthetic 122103 route only; no new production material file or registration. */
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict'),crypto=require('node:crypto'),pw=require('playwright');
const root=path.resolve(__dirname,'../mathlab'),E=require(root+'/mathlab_engine.js');global.MathLABEngine=E;const M=require(root+'/122103_mathlab.js'),N=require(root+'/122102_mathlab.js'),S=require(root+'/mathlab_storage_schema.js');assert.equal(S.registerMaterial(M.metadata),true);assert.equal(S.registerMaterial(N.metadata),true);
const cli=process.argv.slice(2),arg=(n,d)=>cli.includes(n)?cli[cli.indexOf(n)+1]:d,engine=arg('--browser','chromium'),output=arg('--json',null),exe=arg('--executable',undefined);
const report={scope:'Actual formal 122103 adapter/Common HTML/MathJax/Worker/Storage on localhost. Only synthetic test-catalog HTTP response opens 122103; no product registration or real learner data. Physical PC/iPad not tested.',cases:[],engine,artifacts:{},fatal:null};
for(const n of fs.readdirSync(root))if(/^mathlab.*\.(js|html|css)$/.test(n)||n==='index.html')report.artifacts[n]=crypto.createHash('sha256').update(fs.readFileSync(path.join(root,n))).digest('hex');
report.artifacts['122103_mathlab.js']=crypto.createHash('sha256').update(fs.readFileSync(path.join(root,'122103_mathlab.js'))).digest('hex');report.artifacts.suite=crypto.createHash('sha256').update(fs.readFileSync(__filename)).digest('hex');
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
  const s=raw.toString(),needle=/"id": "122103",\s*"formalName": "かっこがある加法・減法",\s*"buttonName": "かっこがある加法・減法",\s*"order": 5,\s*"status": "pending"/;
  if(!needle.test(s))return res.writeHead(500).end('synthetic catalog fixture expected old pending entry');
  return res.end(s.replace(needle,x=>x.replace('"pending"','"open"')));
 }
 return res.end(raw);
});
let browser,base;
async function tc(name,fn){let start=Date.now();try{const observed=await fn();report.cases.push({name,pass:true,ms:Date.now()-start,observed});console.log('PASS',name)}catch(e){report.cases.push({name,pass:false,ms:Date.now()-start,error:e.stack||String(e),diagnostics:e.diagnostics});console.error('FAIL',name,e.message)}}
const read=p=>p.evaluate(()=>localStorage.getItem('mathlab_test_122103'));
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
 if(!sessionStorage.getItem('stage46-fixture-init')){
 localStorage.setItem('mathlab_number',member);localStorage.setItem('mathlab_nickname','stage46 synthetic participant');localStorage.setItem('mathlab_handedness','right');
 localStorage.setItem('mathlab_test_112101','SYNTHETIC_SENTINEL_DO_NOT_CHANGE');localStorage.setItem('mathlab_other_setting','SYNTHETIC_SETTING');
 if(record!==null)localStorage.setItem('mathlab_test_122103',record);if(prereq!==null)for(const [id,raw] of Object.entries(prereq))if(raw!==null)localStorage.setItem('mathlab_test_'+id,raw);sessionStorage.setItem('stage46-fixture-init','1');
 }
 if(withClock){const now=performance.now.bind(performance);window.clockOffset=0;Object.defineProperty(performance,'now',{configurable:true,value:()=>now()+window.clockOffset});}
 const Native=Worker;window.requests=[];window.responses=[];window.nativeErrors=[];window.Worker=class extends Native{postMessage(m,...a){requests.push(structuredClone(m));return super.postMessage(m,...a)}constructor(...a){super(...a);this.addEventListener('message',e=>responses.push(e.data));this.addEventListener('error',e=>nativeErrors.push(String(e.message)))}};
 },{member,record,prereq,withClock});
  await p.goto(base+'/fx/'+scene+'/mathlab.html?material=122103',{waitUntil:'domcontentloaded'});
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
function value(e,v){
 if(e.kind==='integer')return[zero,rat(BigInt(e.digits))];if(e.kind==='variable'){assert.equal(e.name,v);return[one,zero]}
 if(e.kind==='group')return value(e.child,v);if(e.kind==='unary'){const a=value(e.child,v);return e.op==='-'?a.map(neg):a}
 const l=value(e.kind==='fraction'?e.numerator:e.left,v),r=value(e.kind==='fraction'?e.denominator:e.right,v),op=e.kind==='fraction'?'/':e.op;
 if(op==='+')return [add(l[0],r[0]),add(l[1],r[1])];if(op==='-')return [add(l[0],neg(r[0])),add(l[1],neg(r[1]))];
 if(op==='*'){assert.ok(l[0][0]===0n||r[0][0]===0n);return[add(mul(l[0],r[1]),mul(l[1],r[0])),mul(l[1],r[1])]}assert.equal(op,'/');assert.equal(r[0][0],0n);return[div(l[0],r[1]),div(l[1],r[1])]
}
function parts(q){
 const terms=[];function walk(e,sign=1){if(e.kind==='binary'&&['+','-'].includes(e.op)){walk(e.left,sign);walk(e.right,e.op==='-'?-sign:sign)}else if(e.kind==='group'){walk(e.child,sign)}else if(e.kind==='unary'&&e.child.kind==='group'){walk(e.child,-sign)}else{const [m,n]=value(e,q.variable);assert.ok((m[0]!==0n)!==(n[0]!==0n));const a=m[0]!==0n?m:n;terms.push({kind:m[0]!==0n?'M':'N',v:sign<0?neg(a):a})}}
 walk(q.expression);return terms;
}
async function expandedInput(p,q,{reorder=false,wrong=false,touch=false}={}){
 let ts=parts(q);if(reorder)ts=[...ts.filter(t=>t.kind==='M'),...ts.filter(t=>t.kind==='N')];
 for(const [i,t] of ts.entries())await writeTerm(p,wrong&&i===ts.length-1?neg(t.v):t.v,t.kind==='M'?q.variable:'',i===0,{touch});
}
function finalValue(q){
 const [m,n]=value(q.expression,q.variable),serial=a=>a.map(Number);assert.deepEqual(q.answer,{variable:q.variable,coefficient:serial(m),constant:serial(n)});return [m,n]
}
async function fractionInput(p,n,d,{touch=false,numeratorText=null}={}){
 await chars(p,d);if(touch)await p.locator('[data-math-key="frac"]').tap();else await p.keyboard.press('/');
 await chars(p,numeratorText===null?n:numeratorText);await p.keyboard.press('ArrowRight');
}
async function writeTerm(p,a,letter,first=true,{touch=false,forceFraction=false}={}){
 const [n,d]=a;if(n<0n)await chars(p,'-');else if(!first)await chars(p,'+');
 if(letter&&abs(n)===1n&&d===1n&&!forceFraction){await chars(p,letter);return}
 if(d===1n&&!forceFraction)await chars(p,abs(n));else await fractionInput(p,abs(n),d,{touch});
 if(letter)await chars(p,letter)
}
async function finalInput(p,q,touch=false){
 const [m,n]=finalValue(q);if(!m[0]&&!n[0]){await chars(p,'0');return}
 if(m[0])await writeTerm(p,m,q.variable,true,{touch});
 if(n[0])await writeTerm(p,n,'',!m[0],{touch});
}
async function groupInput(p,q,{touch=false}={}){
 const all=parts(q);
 for(const [i,kind] of ['M','N'].entries()){
  const terms=all.filter(t=>t.kind===kind);if(!terms.length)continue;const first=kind==='M'||!all.some(t=>t.kind==='M');
  if(terms.length===1){await writeTerm(p,terms[0].v,kind==='M'?q.variable:'',first,{touch});continue}
  if(!first)await chars(p,'+');await chars(p,'(');
  for(const [j,t] of terms.entries())await writeTerm(p,t.v,'',j===0,{touch});
  await chars(p,')');if(kind==='M')await chars(p,q.variable)
 }
}
function commonTerms(q){
 const ts=parts(q);assert.ok(ts.every(t=>t.kind==='M'));
 const l=ts.reduce((a,t)=>a*t.v[1]/gcd(a,t.v[1]),1n);return {l,nums:ts.map(t=>t.v[0]*(l/t.v[1]))};
}
async function commonFraction(p,q,{unreduced=false,denominator=null}={}){
 const data=commonTerms(q),l=denominator??data.l,nums=data.nums.map(n=>n*(l/data.l)),total=nums.reduce((a,b)=>a+b,0n);
 if(unreduced){await writeTerm(p,[total,l],q.variable,true,{forceFraction:true});return}
 const expr=nums.map((n,i)=>(i&&n>=0n?'+':'')+String(n)).join('');
 await fractionInput(p,null,l,{numeratorText:expr,touch:true});await chars(p,q.variable)
}
const allRounds={},preRounds={122102:{}};
async function prepareRounds(){
 for(let stage=1;stage<=5;stage++){const r=await E.generateRound({roundNumber:stage},M);assert.ok(r.ok,JSON.stringify(r));allRounds[stage]=r.set}
 for(const [id,m] of [['122102',N]])for(let stage=1;stage<=2;stage++){const r=await E.generateRound({roundNumber:stage},m);assert.ok(r.ok,JSON.stringify(r));preRounds[id][stage]=r.set}
}
function makeRecord(id,set,{clear=0,stars=0,formal=stars===100&&clear===100,notice={},priorCompleted=true}={}){
 const r=S.newRecord({materialId:id}),stage=set.phase,order=set.questions.map(q=>'q'+String(q.number).padStart(3,'0')),progress=Object.fromEntries(order.slice(0,clear).map((k,i)=>[k,{isCleared:true,hasFirstAttemptMistake:i>=stars,latestClearNoMiss:i<stars}]));
 const time='2026-12-30T00:00:00Z';r.round.currentRound={roundNumber:stage,questions:Object.fromEntries(set.questions.map((q,i)=>[order[i],q])),questionOrder:order,progress,currentQuestionIndex:0,noMissClearCount:stars,clearCount:clear-stars,generationVersion:set.generationVersion,problemSetId:set.problemSetId,seed:set.seed,plan:set.plan,...(formal?{completedAt:time}:{})};
 for(let s=1;s<stage;s++)if(priorCompleted)r.round.roundRecords.push({roundNumber:s,noMissClearCount:100,clearCount:0,completedAt:time});
 r.practice.problems=Object.fromEntries(order.slice(0,clear).map((k,i)=>[stage+':'+k,{status:i<stars?'noMissClear':'clear'}]));r.practice.totalCorrect=(stage-1)*100+clear;r.practice.totalIncorrect=clear-stars;Object.assign(r.examPhaseNotice,notice);
 const raw=JSON.stringify(r);if(priorCompleted){const checked=S.inspect(raw,{materialId:id,generationVersion:set.generationVersion,problemSetId:set.problemSetId});assert.equal(checked.practice.writable,true,JSON.stringify(checked.issues));assert.equal(checked.exam.writable,true,JSON.stringify(checked.issues))}return raw
}
const pre=(id,stage,clear,stars,priorCompleted=true)=>makeRecord(id,preRounds[id][stage],{clear,stars,priorCompleted});
const goodPre=()=>({122102:pre('122102',2,100,80)});
const own=(stage,clear,stars)=>makeRecord('122103',allRounds[stage],{clear,stars});
const firstFraction=qs=>qs.findIndex(q=>parts(q).some(t=>t.v[1]>1n));
const threeBracket=qs=>qs.findIndex(q=>q.id==='12'&&parts(q).length===6);
const nonTrivialOrder=qs=>qs.findIndex(q=>{const ts=parts(q),k=ts.map(t=>t.kind).join('');return k.includes('NM')&&ts.length>=3&&ts.every(t=>t.v[1]===1n)});
const twoMinus=qs=>qs.findIndex(q=>q.id==='9');
const fractionCommonIx=qs=>qs.findIndex(q=>{const ms=parts(q).filter(t=>t.kind==='M');return ms.length>=2&&ms.some(t=>t.v[1]>1n)&&q.answer.coefficient[0]!==0&&q.answer.constant[0]!==0});
const negativeIx=qs=>qs.findIndex(q=>q.answer.coefficient[0]<0&&q.answer.coefficient[1]>1);
const firstKindIx=kind=>qs=>qs.findIndex(q=>{const ts=parts(q);return ts[0].kind===kind&&q.answer.coefficient[0]!==0&&q.answer.constant[0]!==0&&q.answer.coefficient[1]===1&&q.answer.constant[1]===1});
const canonicalIx=target=>qs=>qs.findIndex(q=>q.answer.coefficient[0]===target&&q.answer.coefficient[1]===1&&(target!==0||q.answer.constant[0]===0));
async function assertTargetOpen(p,n){const buttons=p.locator('#selectionGrid button');assert.equal(await buttons.nth(n-1).isEnabled(),true,'target must unlock through synthetic completed prefix');assert.equal(await buttons.nth(n-1).getAttribute('class').then(x=>/status-clear|status-perfect/.test(x)),false,'target must be untouched');if(n<100)assert.equal(await buttons.nth(n).isEnabled(),false,'next question must remain locked')}
async function practice(p,n=1){await p.locator('[data-menu="問題演習"]').click();await waitView(p,'selection');await assertTargetOpen(p,n);await p.locator('#selectionGrid button').nth(n-1).click();await waitView(p,'practice')}
async function checkSentinels(p){assert.equal(await p.evaluate(()=>localStorage.getItem('mathlab_test_112101')),'SYNTHETIC_SENTINEL_DO_NOT_CHANGE');assert.equal(await p.evaluate(()=>localStorage.getItem('mathlab_other_setting')),'SYNTHETIC_SETTING')}
async function noHint(p){const out=await p.evaluate(()=>({body:document.querySelector('#derivationHintBody').textContent,formula:document.querySelector('#derivationHintFormula').textContent,heading:document.querySelector('#derivationHintHeading').textContent,verdict:document.querySelector('#derivationHintHeading').dataset.verdict}));assert.ok(['途中式または答えを入力しよう。','もう一度入力して判定しよう。','次の途中式または答えを入力しよう。','あと1回のミスで検定終了だよ。',''].includes(out.body),JSON.stringify(out));assert.equal(out.formula,'');assert.ok(!/係数|同類項|符号|まとめ|模範|通分|約分|分母|分子|かっこ|括弧/.test(out.body+out.heading));return out}
(async()=>{
try{
 await prepareRounds();await new Promise((r,j)=>server.listen(0,'127.0.0.1',r).once('error',j));base='http://127.0.0.1:'+server.address().port;
 browser=await pw[engine].launch({headless:true,...(engine==='chromium'?{args:['--no-sandbox']}:{}),...(exe?{executablePath:exe}:{})});report.browserVersion=browser.version();
 await tc('product unchanged catalog rejects pending 122103 for teacher',()=>isolated('closed',async p=>{await p.locator('#directAccess').waitFor({state:'visible'});assert.equal(await read(p),null);return 'pending rejected'}));
 for(const id of ['122102'])for(const [stage,clear,stars,prior,allowed] of [[1,99,80,true,false],[1,100,79,true,false],[1,100,100,true,false],[2,99,80,true,false],[2,100,79,true,false],[2,100,80,false,false],[2,100,80,true,true]])await tc('prerequisite AND '+id+' S'+stage+' '+clear+'/'+stars+' prior='+prior,()=>{
  const pr=goodPre();pr[id]=pre(id,stage,clear,stars,prior);return isolated('open',async p=>{if(allowed)assert.equal(await p.locator('#startMaterialNumber').innerText(),'122103');else await p.locator('#directAccess').waitFor({state:'visible'});for(const [k,v] of Object.entries(pr))assert.equal(await p.evaluate(k=>localStorage.getItem('mathlab_test_'+k),k),v);return {id,stage,clear,stars,prior,allowed}},{member:'1111',prereq:pr,allowed})
 });
 for(const member of ['6113','1013','0201'])await tc('special ID '+member+' remains student; missing prerequisites denied',()=>isolated('open',async p=>{await p.locator('#directAccess').waitFor({state:'visible'});assert.equal(await read(p),null);return member},{member,allowed:false}));
 for(const [stage,clear,stars,phase] of [[1,99,80,null],[1,100,79,null],[1,100,80,'early'],[1,100,100,'early'],[2,100,79,'early'],[2,100,100,'middle'],[3,100,99,'middle'],[3,100,100,'late']])await tc('student own S'+stage+' '+clear+'/'+stars+' => '+String(phase),()=>isolated('open',async p=>{
  await p.locator('[data-menu="検定に挑戦"]').click();if(!phase){await p.locator('#examEligibilityDialog').waitFor({state:'visible'});return 'locked'}
  await waitState(p,'entry');assert.equal(await p.locator('#examTeacherPhaseDialog').count(),0);
  if(phase!=='early'){await p.locator('#examPhaseNoticeOK').waitFor({state:'visible'});await p.locator('#examPhaseNoticeOK').click();await p.locator('#examPhaseNoticeDialog').waitFor({state:'hidden'})}
  await p.locator('#judgeDerivationButton').click();await waitState(p,'active');assert.equal(await p.evaluate(()=>requests.at(-1).request.phase),phase);return phase
 },{member:'1111',prereq:goodPre(),record:own(stage,clear,stars)}));
 await tc('new learner formal S1 generation, first question unlocked and second locked, reload preserves set',()=>isolated('open',async p=>{
  const raw0=await read(p);await p.locator('[data-menu="問題演習"]').click();await waitView(p,'selection');assert.equal(await p.locator('#selectionGrid button').count(),100);await assertTargetOpen(p,1);
  const before=JSON.parse(await read(p));assert.deepEqual(before.round.currentRound.questionOrder.map(k=>before.round.currentRound.questions[k]),allRounds[1].questions);
  await p.locator('#selectionGrid button').nth(0).click();await waitView(p,'practice');const q=allRounds[1].questions[0];
  await expandedInput(p,q,{touch:true});await judge(p);await waitVerdict(p,'intermediate');await finalInput(p,q);await judge(p);await waitVerdict(p,'correct');await p.waitForFunction(()=>JSON.parse(localStorage.getItem('mathlab_test_122103')).practice.totalCorrect===1);const saved=await read(p);assert.notEqual(saved,raw0);await checkSentinels(p);
  await p.reload();await p.waitForFunction(()=>document.querySelector('#stage')?.style.visibility==='visible');assert.equal(await read(p),saved);return {q:q.number,record:true}
 }));
 for(let stage=1;stage<=5;stage++)await tc('formal S'+stage+' full100 list and actual source-order expansion/final fraction reply',()=>isolated('open',async p=>{
  await p.locator('[data-menu="問題演習"]').click();await waitView(p,'selection');assert.equal(await p.locator('#selectionGrid button').count(),100);
  const current=JSON.parse(await read(p)).round.currentRound;assert.deepEqual(current.questionOrder.map(k=>current.questions[k]),allRounds[stage].questions);
  const n=firstFraction(current.questionOrder.map(k=>current.questions[k]));assert.ok(n>=0);await assertTargetOpen(p,n+1);await p.locator('#selectionGrid button').nth(n).click();await waitView(p,'practice');
  await p.waitForFunction(()=>window.MathJax?.version==='3.2.2'&&document.querySelector('#practiceScreen .question-formula mjx-container'));
  const q=allRounds[stage].questions[n],before=JSON.parse(await read(p)).practice.totalCorrect;
  if(stage<=2){await finalInput(p,q);await judge(p);await waitVerdict(p,'pending');await clearInput(p);await expandedInput(p,q,{touch:true});await judge(p);await waitVerdict(p,'intermediate')}
  await finalInput(p,q,stage%2===1);assert.equal(JSON.parse(await read(p)).practice.totalCorrect,before);await judge(p);await waitVerdict(p,'correct');
  await p.waitForFunction(n=>JSON.parse(localStorage.getItem('mathlab_test_122103')).practice.totalCorrect===n,before+1);const after=JSON.parse(await read(p));assert.equal(after.round.currentRound.progress[after.round.currentRound.questionOrder[n]].latestClearNoMiss,true);await checkSentinels(p);return {stage,questions:100,answer:q.answer,mandatoryExpansion:stage<=2};
 },{target:{stage,choose:firstFraction}}));
 await tc('S1 100th star learning badge and durable S2 generation',()=>isolated('open',async p=>{await practice(p,100);const q=allRounds[1].questions[99];await expandedInput(p,q);await judge(p);await waitVerdict(p,'intermediate');await finalInput(p,q);await judge(p);await p.locator('#badgeAwardDialog').waitFor({state:'visible'});let r=JSON.parse(await read(p));assert.equal(r.badges.learning.starCount,100);assert.ok(r.round.currentRound.completedAt);await p.locator('#badgeAwardNextStage').click();await p.waitForFunction(()=>JSON.parse(localStorage.getItem('mathlab_test_122103')).round.currentRound.roundNumber===2);r=JSON.parse(await read(p));assert.deepEqual(r.round.currentRound.questionOrder.map(k=>r.round.currentRound.questions[k]),allRounds[2].questions);await checkSentinels(p);return {star:100,stage:2}},{record:own(1,99,99)}));
 await tc('unknown saved schema protects existing raw without automatic initialization',()=>isolated('open',async p=>{const r=await read(p);assert.equal(r,'{"schemaVersion":999,"sentinel":"unknown"}');await p.reload();await p.waitForFunction(()=>document.querySelector('#stage')?.style.visibility==='visible');assert.equal(await read(p),r);return 'protected'},{record:'{"schemaVersion":999,"sentinel":"unknown"}'}));
 for(const s of [1,2])await tc('S'+s+' required expansion rejects order change without marking correct, then exact original order',()=>isolated('open',async p=>{
  const ix=nonTrivialOrder(allRounds[s].questions),q=allRounds[s].questions[ix];await practice(p,ix+1);
  const before=JSON.parse(await read(p)).practice.totalCorrect;
  await expandedInput(p,q,{reorder:true});await judge(p);await waitVerdict(p,'pending');assert.equal(JSON.parse(await read(p)).practice.totalCorrect,before);await clearInput(p);
  await expandedInput(p,q,{wrong:true});await judge(p);await waitVerdict(p,'incorrect');await clearInput(p);
  await expandedInput(p,q,{touch:true});await judge(p);await waitVerdict(p,'intermediate');await groupInput(p,q);await judge(p);await waitVerdict(p,'intermediate');await finalInput(p,q);await judge(p);await waitVerdict(p,'correct');
  return {q:q.number,source:parts(q).map(t=>[t.kind,t.v.map(Number)])}
 },{target:{stage:s,choose:nonTrivialOrder}}));
 for(const s of [4,5])await tc('S'+s+' real three parentheses six terms, MathJax, optional original expansion and exact result',()=>isolated('open',async p=>{
  const ix=threeBracket(allRounds[s].questions),q=allRounds[s].questions[ix];await practice(p,ix+1);await p.waitForFunction(()=>window.MathJax?.version==='3.2.2'&&document.querySelector('#practiceScreen .question-formula mjx-container'));
  assert.equal(parts(q).length,6);await expandedInput(p,q,{touch:true});await judge(p);await waitVerdict(p,'intermediate');await finalInput(p,q);await judge(p);await waitVerdict(p,'correct');return {q:q.number,id:q.id,terms:6};
 },{target:{stage:s,choose:threeBracket}}));
 await tc('S1 two errors force original expansion, skip pending, stage errors display model once then final',()=>isolated('open',async p=>{
  const ix=twoMinus(allRounds[1].questions),q=allRounds[1].questions[ix];await practice(p,ix+1);const before=JSON.parse(await read(p)).practice.totalCorrect;
  await chars(p,'999');await judge(p);await waitVerdict(p,'incorrect');const hint=await p.locator('#derivationHintBody').innerText();assert.ok(hint.length>0);const duplicateBefore=await read(p);await judge(p);assert.equal(await read(p),duplicateBefore);await clearInput(p);await chars(p,'998');await judge(p);await waitVerdict(p,'incorrect');
  await p.locator('#derivationHintFormula mjx-container').waitFor({state:'visible'});const displayed=await p.locator('#derivationHintFormula').innerText();assert.ok(displayed.length>0);assert.equal(await p.locator('#derivationNotebook .note-row.is-correct').count(),0);
  await clearInput(p);await finalInput(p,q,true);await judge(p);await waitVerdict(p,'pending');
  await clearInput(p);await chars(p,'999');await judge(p);await waitVerdict(p,'incorrect');const repeatedBefore=await read(p);await judge(p);assert.equal(await read(p),repeatedBefore);
  await p.locator('#derivationHintFormula mjx-container').waitFor({state:'visible'});assert.equal(await p.locator('#derivationHintFormula').innerText(),displayed);assert.equal(await p.locator('#derivationNotebook .note-row.is-correct').count(),0);
  await clearInput(p);await expandedInput(p,q,{touch:true});await judge(p);await waitVerdict(p,'intermediate');await finalInput(p,q);await judge(p);await waitVerdict(p,'correct');const r=JSON.parse(await read(p));assert.equal(r.practice.totalCorrect,before+1);assert.equal(r.round.currentRound.progress[r.round.currentRound.questionOrder[ix]].latestClearNoMiss,false);return {q:q.number,hint}
 },{target:{stage:1,choose:twoMinus}}));
 for(const [target,invalid] of [[1,'1x'],[-1,'-1x'],[0,'0x']])await tc('canonical final '+target+' and forbidden '+invalid,()=>isolated('open',async p=>{
  const ix=canonicalIx(target)(allRounds[3].questions),q=allRounds[3].questions[ix];await practice(p,ix+1);
  // Use actual problem variable, not assumed x.
  await chars(p,invalid.replace('x',q.variable));const n=finalValue(q)[1];if(n[0])await writeTerm(p,n,'',false);await judge(p);await waitVerdict(p,'incorrect');await clearInput(p);await finalInput(p,q);await judge(p);await waitVerdict(p,'correct');return {q:q.number,target};
 },{target:{stage:3,choose:canonicalIx(target)}}));
 await tc('S3 original expansion then like-term group, exact common numerator fraction and final',()=>isolated('open',async p=>{
  const ix=fractionCommonIx(allRounds[3].questions),q=allRounds[3].questions[ix];await practice(p,ix+1);
  await expandedInput(p,q,{touch:true});await judge(p);await waitVerdict(p,'intermediate');await groupInput(p,q);await judge(p);await waitVerdict(p,'intermediate');
  const ms=parts(q).filter(t=>t.kind==='M'),l=ms.reduce((a,t)=>a*t.v[1]/gcd(a,t.v[1]),1n),nums=ms.map(t=>t.v[0]*(l/t.v[1]));
  const expr=nums.map((n,i)=>(i&&n>=0n?'+':'')+String(n)).join('');await fractionInput(p,null,l,{numeratorText:expr,touch:true});await chars(p,q.variable);await writeTerm(p,finalValue(q)[1],'',false);await judge(p);await waitVerdict(p,'intermediate');
  await finalInput(p,q);await judge(p);await waitVerdict(p,'correct');return {q:q.number,denominator:String(l),numerators:nums.map(String)};
 },{target:{stage:3,choose:fractionCommonIx}}));
 for(const layout of ['negative numerator','negative denominator'])await tc('S3 forbidden final '+layout+' despite same mathematical fraction',()=>isolated('open',async p=>{
  const ix=negativeIx(allRounds[3].questions),q=allRounds[3].questions[ix],[n,d]=q.answer.coefficient;await practice(p,ix+1);
  if(layout==='negative numerator')await fractionInput(p,n,d,{touch:true});else{await chars(p,'(-'+d+')');await p.keyboard.press('/');await chars(p,Math.abs(n));await p.keyboard.press('ArrowRight')}
  await chars(p,q.variable);const cn=finalValue(q)[1];if(cn[0])await writeTerm(p,cn,'',false);await judge(p);await waitVerdict(p,'incorrect');await clearInput(p);await finalInput(p,q);await judge(p);await waitVerdict(p,'correct');return {q:q.number,answer:q.answer,layout};
 },{target:{stage:3,choose:negativeIx}}));
 for(const kind of ['M','N'])await tc('conditional constant-first final after '+kind+' first exact expansion',()=>isolated('open',async p=>{
  const ix=firstKindIx(kind)(allRounds[3].questions),q=allRounds[3].questions[ix];await practice(p,ix+1);
  await expandedInput(p,q);await judge(p);await waitVerdict(p,'intermediate');const [m,n]=finalValue(q);
  await writeTerm(p,n,'');await writeTerm(p,m,q.variable,false);await judge(p);
  if(kind==='N')await waitVerdict(p,'correct');else {await waitVerdict(p,'incorrect');await clearInput(p);await finalInput(p,q);await judge(p);await waitVerdict(p,'correct')}
  return {q:q.number,kind,answer:q.answer}
 },{target:{stage:3,choose:firstKindIx(kind)}}));
 for(const [phase,count,row] of [['early',8,30],['middle',6,45],['late',6,60]])await tc('native '+phase+' exam five hint checkpoints, voluntary original-order expansion, all final fractions history/reload',()=>isolated('open',async(p,c,errors)=>{
  await enter(p,phase);const questions=await p.evaluate(()=>responses.at(-1).result.set.questions);assert.equal(questions.length,count);const q=questions[0];if(phase==='late')assert.equal(questions.filter(q=>q.id==='12'&&parts(q).length===6).length,1);assert.equal(await p.evaluate(()=>requests.at(-1).request.count),count);const timer=Number(await p.locator('#rowTimerDisplay').innerText());assert.ok(timer>row-5&&timer<=row);
  const initial=await read(p),observed=[await noHint(p)];await chars(p,'999');await judge(p);await waitVerdict(p,'incorrect');await p.waitForFunction(()=>document.querySelector('#examLP').getAttribute('aria-label')==='LP 残り4');observed.push(await noHint(p));await judge(p);assert.equal(await p.locator('#examLP').getAttribute('aria-label'),'LP 残り4');await clearInput(p);await chars(p,'998');await judge(p);await p.waitForFunction(()=>document.querySelector('#examLP').getAttribute('aria-label')==='LP 残り3');observed.push(await noHint(p));
  await clearInput(p);await expandedInput(p,q,{touch:true});observed.push(await noHint(p));await judge(p);await waitVerdict(p,'intermediate');observed.push(await noHint(p));assert.equal(await p.locator('#derivationNotebook .note-row.is-correct').count(),1);
  for(let k=0;k<count;k++){await finalInput(p,questions[k],k%2===0);await judge(p);if(k<count-1)await p.waitForFunction(n=>document.querySelector('#practiceScreen .question-label').textContent.includes('第 '+n+' 問'),k+2)}
  await p.locator('#examResultDialog').waitFor({state:'visible'});const saved=await read(p),data=JSON.parse(saved);assert.notEqual(saved,initial);assert.equal(data.exam.history.phase,phase);assert.equal(data.exam.history.correctCount,count);assert.equal(data.exam.history.incorrectCount,2);assert.deepEqual(data.exam.history.questions.map(x=>x.question),questions);assert.equal(data.exam.phases[phase].examCount,1);await checkSentinels(p);assert.equal(errors.length,0,errors.join('\n'));await p.reload();await p.waitForFunction(()=>document.querySelector('#stage')?.style.visibility==='visible');assert.equal(await read(p),saved);return {phase,count,row,observed}
 }));
 for(const [phase,row] of [['early',30],['middle',45],['late',60]])await tc('simulated clock '+phase+' TP3 and LP5 independent',()=>isolated('open',async p=>{await enter(p,phase);for(const left of [2,1,0]){await p.evaluate(ms=>window.clockOffset+=ms,row*1000+100);if(left>0){await p.waitForFunction(l=>document.querySelector('#examTP').getAttribute('aria-label')==='TP 残り'+l,left);assert.equal(await p.locator('#examLP').getAttribute('aria-label'),'LP 残り5')}}await p.locator('#examResultDialog').waitFor({state:'visible'});const r=JSON.parse(await read(p));assert.equal(r.exam.history.rowTimeoutCount,3);assert.equal(r.exam.history.incorrectCount,0);return phase},{withClock:true}));
 await tc('native second tab rejects old exam epoch without writing old result',()=>isolated('open',async(p,c)=>{await enter(p,'early');const before=await read(p);const peer=await c.newPage();await peer.goto(base+'/fx/open/blank.html');await peer.evaluate(()=>{const key='mathlab_test_122103',v=JSON.parse(localStorage.getItem(key));v.exam.resetEpoch='b'.repeat(32);localStorage.setItem(key,JSON.stringify(v))});await p.waitForFunction(()=>document.querySelector('#practiceScreen').dataset.examState!=='active');const after=JSON.parse(await read(p));assert.equal(after.exam.resetEpoch,'b'.repeat(32));assert.deepEqual(after.exam.phases,JSON.parse(before).exam.phases);await checkSentinels(p);return 'stale discarded'}));
}catch(e){report.fatal=e.stack||String(e);console.error('FATAL',report.fatal)}
finally{if(browser)await browser.close();if(server.listening)await new Promise(r=>server.close(r));report.total=report.cases.length;report.passed=report.cases.filter(c=>c.pass).length;if(output){fs.mkdirSync(path.dirname(output),{recursive:true});fs.writeFileSync(output,JSON.stringify(report,null,2)+'\n')}console.log(JSON.stringify({engine,browser:report.browserVersion,total:report.total,passed:report.passed,fatal:report.fatal}));if(report.fatal||!report.total||report.passed!==report.total)process.exitCode=1}
})();
