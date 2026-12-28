'use strict';
/* Stage13-5 independent supplemental Chromium UI regression. Only local isolated origin, synthesized fixture state, and native product files; no product edits. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const {chromium}=require('playwright');
const root=path.resolve(process.env.STAGE13_DIST||path.join(__dirname,'site/dist'));
const outDir=path.resolve(process.env.PC_EVIDENCE||path.join(__dirname,'evidence'));fs.mkdirSync(outDir,{recursive:true});
const f=require(path.join(root,'fixtures.json')), ids=Object.keys(f.metadata);
const phaseNames={early:'前期',middle:'中期',late:'後期'};
const report={scope:'PC相当 Chromium supplementary S1 case 001 exact formal questions; input, timer display, and manual judgment. Physical devices not tested.',cases:[]};
const server=http.createServer((req,res)=>{const rel=decodeURIComponent(new URL(req.url,'http://localhost').pathname).replace(/^\/+/,''), file=path.resolve(root,rel||'index.html');if(!file.startsWith(root+path.sep))return res.writeHead(403).end();let type={'.html':'text/html; charset=utf-8','.js':'application/javascript','.json':'application/json','.css':'text/css','.png':'image/png','.svg':'image/svg+xml'}[path.extname(file)]||'application/octet-stream';fs.readFile(file,(e,b)=>e?res.writeHead(404).end():res.writeHead(200,{'Content-Type':type}).end(b))});
let browser,base,mathRoot;
try{mathRoot=path.dirname(require.resolve('mathjax/es5/tex-chtml.js'))}catch{}
const save=()=>fs.writeFileSync(path.join(outDir,'pc-practice-supplement.json'),JSON.stringify(report,null,2));
async function check(id,label,fn){if(process.env.PC_ONLY&&!id.includes(process.env.PC_ONLY))return;let start=Date.now(),ctx;
 try{ctx=await browser.newContext({viewport:{width:1280,height:900},deviceScaleFactor:1});const cdn='https://cdn.jsdelivr.net/npm/mathjax@3/es5/';await ctx.route('**/*',r=>{let url=r.request().url();if(url.startsWith(base))return r.continue();if(mathRoot&&url.startsWith(cdn)){let p=path.resolve(mathRoot,url.slice(cdn.length).split('?')[0]);if(p.startsWith(mathRoot+path.sep)&&fs.existsSync(p))return r.fulfill({path:p,headers:{'access-control-allow-origin':'*'}})}return r.abort()});const d=await fn(ctx);report.cases.push({id,label,pass:true,ms:Date.now()-start,detail:d});console.log('PASS',id,label)}catch(e){let diagnostic=[];for(const p of ctx?.pages()||[]){try{diagnostic.push(await p.evaluate(()=>({url:location.href,view:document.querySelector('#stage')?.dataset.view,exam:document.querySelector('#practiceScreen')?.dataset.examState,hint:document.querySelector('#derivationHintBody')?.textContent,dialogs:[...document.querySelectorAll('dialog[open]')].map(x=>[x.id,x.textContent]),reset:document.querySelector('#resetStatus')?.textContent,editor:document.querySelector('#answerEditor')?.textContent})));}catch{}}report.cases.push({id,label,pass:false,ms:Date.now()-start,error:e.stack||String(e),diagnostic});console.error('FAIL',id,e.message)}finally{if(ctx)await ctx.close();save()}}
async function prep(ctx,id){const p=await ctx.newPage();p.on('dialog',d=>d.accept());p.setDefaultTimeout(8000);await p.goto(base);await p.locator('.case-row').first().waitFor();await p.locator('#search').fill(id);await p.locator('.case-row').filter({hasText:new RegExp('^'+id+' ')}).first().click();await p.locator('#prepare').click();await p.locator('#prepStatus').filter({hasText:'準備完了：'+id}).waitFor();await p.close()}
function visible(p){return p.waitForFunction(()=>document.querySelector('#stage')?.style.visibility==='visible')}
function view(p,v){return p.waitForFunction(v=>document.querySelector('#stage')?.dataset.view===v,v)}
function state(p,v){return p.waitForFunction(v=>document.querySelector('#practiceScreen')?.dataset.examState===v,v)}
const allRaw=p=>p.evaluate(()=>Object.fromEntries(Object.keys(localStorage).filter(k=>/^mathlab_(test_)?\d{6}$|^mathlab_(number|nickname|handedness)$/.test(k)).sort().map(k=>[k,localStorage.getItem(k)])));
const read=(p,id)=>p.evaluate(k=>localStorage.getItem(k),'mathlab_test_'+id);
const obj=async(p,id)=>JSON.parse(await read(p,id));
const others=(a,id)=>{let c=structuredClone(a);delete c['mathlab_test_'+id];return c};
async function open(ctx,id,{controlled=false}={}){const p=await ctx.newPage();p.setDefaultTimeout(9000);if(controlled)await p.addInitScript(()=>{const native=performance.now.bind(performance);let frozen=null;window.pcClock={freeze:()=>frozen=native(),advance:d=>frozen+=d};Object.defineProperty(performance,'now',{configurable:true,value:()=>frozen??native()});const Native=window.Worker;window.actualWorker=[];window.Worker=class extends Native{constructor(...args){super(...args);this.addEventListener('message',e=>window.actualWorker.push(e.data))}};window.addEventListener('DOMContentLoaded',()=>{const s=document.querySelector('#practiceScreen');new MutationObserver(()=>{if(s?.dataset.examState==='initial-render')window.pcClock.freeze()}).observe(s,{attributes:true,attributeFilter:['data-exam-state']})})});await p.goto(base+'mathlab/mathlab.html?material='+id,{waitUntil:'domcontentloaded'});await visible(p);return p}
const key='mathlab_test_';
async function list(p){await p.locator('[data-menu="問題演習"]').click();await view(p,'selection')}
async function choose(p,i){await p.locator('#selectionGrid button').nth(i).click();await view(p,'practice')}
const judge=p=>p.locator('#judgeDerivationButton').click();
async function input(p,a){
 if(await p.locator('#backControlButton').innerText()==='全消去')await p.locator('#backControlButton').click();
 await p.locator('#answerEditor').focus();
 if(typeof a==='string'){for(const ch of a)await p.keyboard.press(ch);return}
 const [n,d]=a;if(n<0)await p.keyboard.press('-');if(d===1){for(const ch of String(Math.abs(n)))await p.keyboard.press(ch);return}
 for(const ch of String(d))await p.keyboard.press(ch);await p.locator('[data-math-key="frac"]').click();for(const ch of String(Math.abs(n)))await p.keyboard.press(ch);await p.keyboard.press('ArrowRight');
}
function exact(q){let [n,d]=q.terms[0].map(BigInt);for(let j=1;j<q.terms.length;j++){let [a,b]=q.terms[j].map(BigInt);switch(q.ops[j-1]){case '+':n=n*b+a*d;d*=b;break;case '-':n=n*b-a*d;d*=b;break;case '*':n*=a;d*=b;break;case '/':n*=b;d*=a;break;default:throw Error('Unknown operator')}}if(d<0n){n=-n;d=-d}let a=n<0n?-n:n,b=d;while(b)[a,b]=[b,a%b];return [Number(n/a),Number(d/a)]}
async function active(p,phase){await p.locator('[data-menu="検定に挑戦"]').click();await p.waitForFunction(()=>document.querySelector('#examTeacherPhaseDialog')?.open||document.querySelector('#examPhaseNoticeDialog')?.open||document.querySelector('#practiceScreen')?.dataset.examState==='entry');if(await p.locator('#examTeacherPhaseDialog').isVisible())await p.locator('#examTeacherPhase_'+phase).click();if(phase!=='early'){await p.locator('#examPhaseNoticeOK').click();await p.locator('#examPhaseNoticeDialog').waitFor({state:'hidden'})}await state(p,'entry');assert.match(await p.locator('#practiceScreen .question-label').innerText(),new RegExp(phaseNames[phase]));await judge(p);await state(p,'active')}
async function openReset(p){await p.locator('#versionLabel').click();await p.locator('#appInfoCreator').click();await p.locator('#resetOverlay').waitFor({state:'visible'})}
async function askReset(p,id,scope){await p.locator('[data-reset-scope="'+scope+'"]').click();await p.locator('#resetConfirmOverlay').waitFor({state:'visible'});assert.match(await p.locator('#resetConfirmTarget').innerText(),new RegExp(id));assert.match(await p.locator('#resetConfirmTarget').innerText(),scope==='practice'?/問題演習の記録/:/検定の記録/);assert.equal(await p.evaluate(()=>document.activeElement.id),'resetCancel')}
async function execReset(p){await p.locator('#resetExecute').click();await p.waitForFunction(()=>/初期化しました/.test(document.querySelector('#resetStatus')?.textContent));await p.locator('#resetConfirmOverlay').waitFor({state:'hidden'})}
(async()=>{try{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));base='http://127.0.0.1:'+server.address().port+'/';browser=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{})});report.browser=browser.version();report.mathJaxLocal=!!mathRoot;

 for(const id of ids)await check(id+'-P','S1 問001・演習時計表示・未提出入力非変更・途中式／手動判定・次へ戻る',async ctx=>{
  await prep(ctx,id+'-P');const p=await open(ctx,id);await list(p);await choose(p,0);
  const q=f.sets[id]['1'].questions[0],a=exact(q),before=await read(p,id),r=await obj(p,id);assert.equal(q.number,1);assert.deepEqual(a,q.answer);assert.deepEqual(r.round.currentRound.questions.q001,q);
  const timers=await p.evaluate(()=>['examElapsedDisplay','rowTimerDisplay'].map(id=>getComputedStyle(document.getElementById(id),'::before').content));assert.deepEqual(timers,['"-:--"','"--.-"']);
  await judge(p);assert.equal(await read(p,id),before,'empty judge does not advance');
  await input(p,'1');assert.equal(await read(p,id),before,'pending unsubmitted input must not write');
  await p.locator('#backControlButton').click();assert.equal(await read(p,id),before,'erase must not write');
  const ns=q.terms.map(t=>t[0]);const intermediate={112101:'('+ns[0]+'+'+ns[1]+')',112102:String(ns[0])+(ns[1]>0?'-':'+')+Math.abs(ns[1])};if(id==='112101')intermediate[id]='+'+intermediate[id];
  if(id in intermediate){assert.ok(q.terms.every(([n,d])=>n>0&&d===1));await input(p,intermediate[id]);await judge(p);await p.locator('#derivationNotebook .note-row.is-correct:not([data-model="true"])').first().waitFor({state:'visible'});}
  else if(id==='112103'){const ns=q.terms.map(([n],i)=>i&&q.ops[i-1]==='-'?-n:n);const expr=ns=>ns.map((v,i)=>i&&v>=0?'+'+v:String(v)).join('');if(q.attrs.brackets.length){await input(p,expr(ns));await judge(p);}const ss=ns.filter(n=>n>0).concat(ns.filter(n=>n<0));if(expr(ss)!==expr(ns)){await input(p,expr(ss));await judge(p);}const pos=ns.filter(n=>n>0).reduce((a,b)=>a+b,0),neg=-ns.filter(n=>n<0).reduce((a,b)=>a+b,0);if(pos&&neg){await input(p,pos+'-'+neg);await judge(p);}await p.locator('#derivationNotebook .note-row.is-correct:not([data-model="true"])').first().waitFor({state:'visible'});}
  else if(id==='112203'||id==='112204'){let N=[],D=[];for(const [i,t] of q.terms.entries()){let [n,d]=t.map(Math.abs);if(i&&q.ops[i-1]==='/')[n,d]=[d,n];N.push(n);if(d!==1)D.push(d);}await p.locator('#answerEditor').focus();if(a[0]<0)await p.keyboard.press('-');for(const k of D.join('*')||'1')await p.keyboard.press(k);await p.locator('[data-math-key="frac"]').click();for(const k of N.join('*'))await p.keyboard.press(k);await p.keyboard.press('ArrowRight');await judge(p);await p.locator('#derivationNotebook .note-row.is-correct:not([data-model="true"])').first().waitFor({state:'visible'});}
  await input(p,a);assert.equal((await obj(p,id)).practice.totalCorrect,0);await judge(p);
  await p.waitForFunction(id=>JSON.parse(localStorage.getItem('mathlab_test_'+id)).round.currentRound.progress.q001?.latestClearNoMiss===true,id);
  assert.equal((await obj(p,id)).practice.totalCorrect,1);await p.locator('#stepControlButton').filter({hasText:'次へ'}).click();await p.waitForFunction(()=>document.querySelector('#practiceScreen .question-label').textContent.includes('002'));await p.locator('#backControlButton').click();await view(p,'selection');assert.equal((await obj(p,id)).round.currentRound.progress.q001.latestClearNoMiss,true);return {question:q.number,answer:a,manual:true,timeDisplay:timers,storedStar:true};
 });
 console.log('TOTAL',report.cases.length,report.cases.filter(x=>x.pass).length);if(report.cases.some(x=>!x.pass))process.exitCode=1;
 }catch(e){report.fatal=e.stack;console.error(e);process.exitCode=1}finally{save();await browser?.close();await new Promise(r=>server.close(r))}})();
