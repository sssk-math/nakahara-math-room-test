const fs=require('fs'),path=require('path'),http=require('http'),assert=require('node:assert/strict'),{chromium,webkit}=require('playwright');
const repo=path.resolve(process.env.REPO||process.cwd()),out=process.env.OUT||'evidence',engine=process.env.ENGINE||'chromium',device=process.env.DEVICE||'pc',vp={pc:{width:1280,height:800},'ipad-landscape':{width:1024,height:683},'ipad-portrait':{width:768,height:1024}}[device];
const mj=path.dirname(require.resolve('mathjax/es5/tex-chtml.js')),prefix='https://cdn.jsdelivr.net/npm/mathjax@3/es5/',mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.png':'image/png','.svg':'image/svg+xml','.woff':'font/woff','.woff2':'font/woff2','.json':'application/json'};
const observer = `
window.__labUI=Object.freeze({state(){return JSON.parse(JSON.stringify({input:getMaterialAnswerText(),nodes:countMathNodes(mathInputSides.right.root),path:mathInputSides.right.path,history:answerHistory,incorrect:materialIncorrectCount,stageIncorrectCount,forceTarget,heading:$('derivationHintHeading').innerText,body:$('derivationHintBody').innerText,formula:$('derivationHintFormula').innerText,note:$('derivationNotebook').innerText,model:practiceJudgment?.snapshot()?.forcedModel,notice:(!$('inputLimitMessage')||$('inputLimitMessage').hidden)?null:$('inputLimitMessage').innerText,lp:$('examLP').getAttribute('aria-label'),tp:$('examTP').getAttribute('aria-label'),total:$('examElapsedDisplay').textContent,row:$('rowTimerDisplay').textContent,label:document.querySelector('.question-label').textContent,q:materialQuestion,judging:materialJudging,examActive:examIsActive()}));},async inputSettled(){if(typeof mathTripleInputQueue!=='undefined')await mathTripleInputQueue;},async settled(){await this.inputSettled();await queueMathJax(async()=>{});await document.fonts.ready;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));},active(){return examIsActive();},judging(){return materialJudging;},record(){return localStorage.getItem(MATERIAL_DATA_KEY);},rendererGeneration(){return typeof mathJaxGeneration==='undefined'?null:mathJaxGeneration.id;}});
`;
function instrument(raw){const marker='})().catch(error=>{';if(raw.split(marker).length!==2)throw Error('Unexpected product IIFE boundary');return raw.replace(marker,observer+marker)}
const baseline=process.env.BASELINE_REPO?path.resolve(process.env.BASELINE_REPO):null;const server=http.createServer((req,res)=>{let route=new URL(req.url,'http://x').pathname,root=route.startsWith('/baseline/')&&baseline?baseline:repo;if(root===baseline)route=route.slice('/baseline'.length);let f=path.join(root,route);if(!f.startsWith(root+'/'))return res.writeHead(403).end();fs.readFile(f,(e,b)=>e?res.writeHead(404).end():res.writeHead(200,{'content-type':mime[path.extname(f)]||'application/octet-stream'}).end(path.basename(f)==='mathlab.html'?instrument(b.toString('utf8')):b))});
const report={engine,device,viewport:vp,scope:'Actual product DOM/UI, material, Worker and storage; test-only HTTP overlay adds a read-only closure observer and queue waits, no question or judgment injection. MathJax timeout test injects a renderer fault only. Synthetic isolated contexts, not physical devices.',cases:[],errors:[]};let p,browser,ctx;
const wait=s=>p.locator(s).waitFor({state:'visible'}),click=s=>p.locator(s).click(),text=s=>p.locator(s).innerText(),judge=async()=>{await click('#judgeDerivationButton');await inputSettled();await p.waitForFunction(()=>!window.__labUI.judging());await p.waitForTimeout(150)},state=()=>p.evaluate(()=>window.__labUI.state());
async function fresh(id,prior=false,syntheticRaw=null,member='9999',unlocked=true){if(ctx)await ctx.close();ctx=await browser.newContext({viewport:vp,hasTouch:device!=='pc'});p=await ctx.newPage();p.on('pageerror',e=>report.errors.push(String(e.stack||e)));await ctx.route('**/*',r=>{const u=r.request().url();if(u.startsWith(base))return r.continue();if(u.startsWith(prefix)){const f=path.resolve(mj,u.slice(prefix.length).split('?')[0]);if(f.startsWith(mj+path.sep)&&fs.existsSync(f)&&fs.statSync(f).isFile())return r.fulfill({path:f,headers:{'access-control-allow-origin':'*','content-type':mime[path.extname(f)]||'application/octet-stream'}});}return r.abort()});await p.addInitScript(({id,syntheticRaw,member})=>{localStorage.setItem('mathlab_number',member);if(syntheticRaw!==null&&!localStorage.getItem('mathlab_test_'+id))localStorage.setItem('mathlab_test_'+id,syntheticRaw);},{id,syntheticRaw,member});await p.goto(base+(prior?'/baseline':'')+'/mathlab/mathlab.html?material='+id);if(unlocked){await wait('#appTitle');await p.waitForFunction(()=>!!window.__labUI);}}
async function practice(id='122201',i=0,prior=false){await fresh(id,prior);await click('[data-menu="問題演習"]');await wait('#selectionScreen');await p.locator('#selectionGrid button:enabled').nth(i).click();await wait('#practiceScreen');await settled();await click('#answerEditor')}
async function exam(id='122201',phase='early'){await fresh(id);await click('[data-menu="検定に挑戦"]');await wait('#examTeacherPhaseDialog');await click('#examTeacherPhaseDialog [data-exam-phase="'+phase+'"]');await wait('#practiceScreen');if(await p.locator('#examPhaseNoticeOK').isVisible())await click('#examPhaseNoticeOK');await click('#judgeDerivationButton');await p.waitForFunction(()=>window.__labUI.active(),null,{timeout:10000});await click('#answerEditor')}
async function inputSettled(){await p.evaluate(()=>window.__labUI.inputSettled());}
async function settled(){await inputSettled();await p.evaluate(()=>window.__labUI.settled());}
async function enter(s,mode='keyboard'){for(const ch of s){if(mode==='keyboard'){await p.keyboard.press(ch==='-'?'Minus':ch==='+'?'Shift+Equal':ch==='('?'Shift+Digit9':ch===')'?'Shift+Digit0':ch==='*'?'Shift+Digit8':ch)}else{await p.locator('[data-math-key="'+ch+'"]').tap()}await inputSettled()}}
async function clear(){const n=await p.evaluate(()=>window.__labUI.state().nodes);await p.locator('#answerEditor').focus();for(let i=0;i<n;i++)await p.keyboard.press('Backspace');await inputSettled()}
async function geom(){await settled();return p.evaluate(()=>Object.fromEntries(['#answerEditor','.question-formula-box','#derivationNotebook','#derivationHintFormula'].map(s=>{let e=document.querySelector(s),out=e.querySelector('mjx-container'),r=e.getBoundingClientRect(),rs=out?[out,...out.querySelectorAll('mjx-math,mjx-mfrac,mjx-c,mjx-mo,mjx-mi,mjx-mn')].filter(v=>!v.closest('mjx-assistive-mml')).map(v=>v.getBoundingClientRect()).filter(v=>v.width>0&&v.height>0):[],m=rs.length?{left:Math.min(...rs.map(v=>v.left)),right:Math.max(...rs.map(v=>v.right)),top:Math.min(...rs.map(v=>v.top)),bottom:Math.max(...rs.map(v=>v.bottom))}:null;if(m)m.width=m.right-m.left;let parent=e.closest('.input-side')||e,old=parent.scrollLeft;parent.scrollLeft=99999;let scrollPositive=parent.scrollLeft;parent.scrollLeft=-99999;let scrollNegative=parent.scrollLeft;parent.scrollLeft=old;return[s,{font:parseFloat(getComputedStyle(out||e).fontSize),scrollPositive,scrollNegative,parentScrollWidth:parent.scrollWidth,parentClientWidth:parent.clientWidth,width:e.clientWidth,scrollWidth:e.scrollWidth,visibleWidth:r.width,mathWidth:m?.width,mathLeft:m?.left,mathRight:m?.right,left:r.left,right:r.right,overflow:getComputedStyle(e).overflowX,whiteSpace:getComputedStyle(e).whiteSpace}]})))}
async function test(name,fn){if(process.env.ONLY_TESTS&&!name.includes(process.env.ONLY_TESTS))return;let t=Date.now();try{const result=await fn();report.cases.push({name,pass:true,ms:Date.now()-t,result});console.log('PASS',name)}catch(e){report.cases.push({name,pass:false,error:e.stack,ms:Date.now()-t});console.error('FAIL',name,e.message);try{await p.screenshot({path:path.join(out,engine+'-'+device+'-'+name.replace(/[^a-zA-Z0-9-]/g,'_')+'.png')});}catch{}}}
let base;
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));base='http://127.0.0.1:'+server.address().port;browser=await ({chromium,webkit}[engine]).launch({headless:true,...(engine==='chromium'?{args:['--no-sandbox'],...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{})}:{})});fs.mkdirSync(out,{recursive:true});
const ID='122201',R=path.join(repo,'mathlab'),E=require(R+'/mathlab_engine.js'),M=require(R+'/122201_mathlab.js'),S=require(R+'/mathlab_storage_schema.js');
async function atQuestion(num){
 const stage=Math.ceil(num/100),index=(num-1)%100,gen=await E.generateRound({roundNumber:stage},M);assert.ok(gen.ok);const {set}=gen,ids=set.questions.map(q=>'q'+String(q.number).padStart(3,'0'));
 assert.ok(S.registerMaterial(M.metadata));const data=S.newRecord({materialId:ID,practiceEpoch:'1'.repeat(32),examEpoch:'2'.repeat(32)}),now='2027-01-02T00:00:00Z';
 data.round.roundRecords=Array.from({length:stage-1},(_,i)=>({roundNumber:i+1,noMissClearCount:100,clearCount:0,completedAt:now}));
 data.round.currentRound={roundNumber:stage,generationVersion:set.generationVersion,problemSetId:set.problemSetId,seed:set.seed,plan:set.plan,questions:Object.fromEntries(ids.map((k,i)=>[k,set.questions[i]])),questionOrder:ids,progress:{},currentQuestionIndex:index,noMissClearCount:index,clearCount:0};
 for(const k of ids.slice(0,index)){data.round.currentRound.progress[k]={hasFirstAttemptMistake:false,isCleared:true,latestClearNoMiss:true};data.practice.problems[stage+':'+k]={status:'noMissClear'};}
 data.practice.totalCorrect=index;const raw=JSON.stringify(data);
 await fresh(ID,false,raw);await click('[data-menu="問題演習"]');await wait('#selectionScreen');await click('#selectionGrid [data-question-id="q'+String(num).padStart(3,'0')+'"]');await wait('#practiceScreen');await settled();await click('#answerEditor');assert.equal((await state()).q.number,num);return raw;
}
async function key(ch,mode='keyboard'){
 if(mode==='touch'||ch==='÷'){
  const loc=p.locator('[data-math-key="'+ch+'"]:visible');
  if(!await loc.count()){await p.locator('[data-pad-switch]:visible').click();}
  if(device==='pc')await loc.click();else await loc.tap();
  await inputSettled();
 }else await enter(ch);
}
async function sequence(s,mode='keyboard'){for(const ch of s)await key(ch,mode)}
async function fraction(n,d,variable,negative=false,mode='keyboard'){
 if(negative)await sequence('-',mode);await sequence(d,mode);
 if(mode==='keyboard'){await p.keyboard.press('/');await inputSettled();}else await key('frac',mode);
 await sequence(n,mode);
 if(mode==='keyboard'){await p.keyboard.press('ArrowRight');await inputSettled();}else await key('right',mode);
 await sequence(variable,mode);
}
function validGeom(g){assert.ok(g.font>=18);assert.equal(g.scrollPositive,0);assert.equal(g.scrollNegative,0);assert.ok(g.scrollWidth<=g.width+1);assert.ok(g.mathLeft>=g.left-1&&g.mathRight<=g.right+1);}

function numericType(node){if(node.kind==='group'||node.kind==='unary')return numericType(node.child);if(node.kind==='binary')return numericType(node.left);return node.kind}
function answerInput(q){const [n,d]=q.answer.coefficient,neg=n<0?'−':'',a=Math.abs(n);
 if(d===1)return {text:(n===-1?'-':n===1?'':String(n))+'x'};
 const types=[numericType(q.expression.left),numericType(q.expression.right)];
 if(types.every(t=>t==='decimal')){assert.equal(100%d,0);return {text:String(n/d)+'x'}}
 return {n:String(a),d:String(d),negative:n<0};}
for(const phase of ['early','middle','late'])await test('new-exam-clear-'+phase,async()=>{
 await exam(ID,phase);const count={early:8,middle:8,late:6}[phase],seen=[],mode=device==='pc'?'keyboard':'touch';
 assert.equal(E.resolveExamConfig(M.metadata,phase).questionCount,count);
 for(let i=0;i<count;i++){
  const st=await state(),q=st.q;assert.equal(q.number,i+1);assert.equal(q.variable,'x');assert.equal(st.forceTarget,null);assert.equal(st.formula,'');assert.match(st.lp,/残り5/);assert.match(st.tp,/残り3/);await settled();const g=(await geom())['.question-formula-box'];assert.ok(g.font>=18);
  let independent=answerInput(q);if(independent.text!==undefined){await sequence(independent.text,mode)}else await fraction(independent.n,independent.d,'x',independent.negative,mode);
  const before=await state();assert.ok(before.nodes<=22);
  await judge();seen.push({q,input:before.input,nodes:before.nodes});
  if(i<count-1){await p.waitForFunction(n=>window.__labUI.state().q?.number===n,i+2);await click('#answerEditor');}
 }
 await wait('#examResultDialog');const raw=await p.evaluate(()=>window.__labUI.record());const h=JSON.parse(raw).exam.history;
 assert.equal(h.result,'clear');assert.equal(h.correctCount,count);assert.equal(h.incorrectCount,0);assert.equal(h.rowTimeoutCount,0);assert.equal(h.questions.length,count);assert.equal(h.examSettings.questionCount,count);assert.equal(h.examSettings.rowTimeSeconds,{early:30,middle:45,late:60}[phase]);assert.equal(h.examSettings.totalTimeSeconds,300);assert.ok(h.questions.every(q=>q.finalCorrect));
 await p.locator('#examResultDialog button',{hasText:'結果を見る'}).click();await p.waitForFunction(()=>document.querySelector('#practiceScreen').classList.contains('review-mode'));await settled();assert.equal(await p.evaluate(()=>window.__labUI.record()),raw);await p.screenshot({path:path.join(out,engine+'-'+device+'-'+phase+'-clear-review.png')});
 await p.reload();await wait('#appTitle');assert.equal(await p.evaluate(()=>window.__labUI.record()),raw);
 return {phase,count,seen,history:h};
});
})().catch(e=>report.fatal=e.stack).finally(async()=>{if(browser)await browser.close();server.close();report.passed=report.cases.filter(x=>x.pass).length;report.total=report.cases.length;fs.writeFileSync(path.join(out,engine+'-'+device+'.json'),JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify({passed:report.passed,total:report.total,fatal:report.fatal,errors:report.errors}));if(report.fatal||report.passed!==report.total)process.exitCode=1});
