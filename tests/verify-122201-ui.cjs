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
await test('prerequisites-registered-student-80-stars',async()=>{
 await fresh(ID,false,null,'1234',false);await wait('#directAccess');assert.equal(await p.locator('#appTitle').isVisible(),false);
 const locked=await p.locator('#directAccessDetails').innerText();assert.match(locked,/122101/);assert.match(locked,/112204/);
 async function seed(stars122101,stars112204){
 await p.evaluate(({stars122101,stars112204})=>{function record(stage,stars){const order=Array.from({length:100},(_,i)=>'q'+String(i+1).padStart(3,'0'));return {round:{roundRecords:Array.from({length:stage-1},(_,i)=>({roundNumber:i+1,noMissClearCount:80,clearCount:20,completedAt:'2027-01-02T00:00:00Z'})),currentRound:{roundNumber:stage,questionOrder:order,questions:Object.fromEntries(order.map(k=>[k,{}])),progress:Object.fromEntries(order.map((k,i)=>[k,{isCleared:true,latestClearNoMiss:i<stars,hasFirstAttemptMistake:i>=stars}]))}}};}
 localStorage.setItem('mathlab_test_122101',JSON.stringify(record(2,stars122101)));localStorage.setItem('mathlab_test_112204',JSON.stringify(record(1,stars112204)));},{stars122101,stars112204});
 }
 await seed(79,80);await p.reload();await wait('#directAccess');assert.equal(await p.locator('#appTitle').isVisible(),false);
 await seed(80,79);await p.reload();await wait('#directAccess');assert.equal(await p.locator('#appTitle').isVisible(),false);
 await seed(80,80);await p.reload();await wait('#appTitle');assert.equal(await p.locator('#appTitle').isVisible(),true);return {locked,threshold79Reject:true,threshold80Accept:true};
});
await test('q001-integer-forced-and-synthetic-reload',async()=>{
 await practice(ID);let start=await state();assert.equal(start.q.number,1);
 await enter('999');await judge();const first=await state();await judge();const repeat=await state();assert.equal(first.incorrect,1);assert.equal(repeat.incorrect,first.incorrect);assert.deepEqual(repeat.history,first.history);
 await clear();await enter('998');await judge();const second=await state();assert.equal(second.incorrect,2);assert.ok(second.model?.input);assert.match(second.heading,/途中式/);assert.equal(second.input,'998');assert.equal(second.history.filter(h=>h.result==='incorrect').length,2);
 await clear();await enter('36x');await judge();const pending=await state();assert.equal(pending.forceTarget,second.forceTarget);assert.equal(pending.incorrect,2);
 await clear();await sequence('(9*4)x',device==='pc'?'keyboard':'touch');await judge();const inter=await state();assert.ok(inter.history.some(h=>h.result==='intermediate'),JSON.stringify(inter));
 await enter('36x');await judge();const end=await state();assert.ok(end.history.some(h=>h.result==='correct'));
 const raw=await p.evaluate(()=>window.__labUI.record());await p.reload();await wait('#appTitle');assert.equal(await p.evaluate(()=>window.__labUI.record()),raw);return {start,first,repeat,second,pending,inter,end,recordSaved:true};
});
await test('node-cap22-edit-and-protected-judgment',async()=>{
 await practice(ID);await sequence('1111111111111111111111',device==='pc'?'keyboard':'touch');const cap=await state();assert.equal(cap.nodes,22);validGeom((await geom())['#answerEditor']);await key('2',device==='pc'?'keyboard':'touch');const rejected=await state();assert.equal(rejected.input,cap.input);assert.ok(rejected.notice);
 await p.locator('#answerEditor').focus();await p.keyboard.press('Enter');await inputSettled();await judge();const after=await state();assert.deepEqual(after.history,rejected.history);assert.equal(after.incorrect,rejected.incorrect);
 await p.locator('#answerEditor').focus();await p.keyboard.press('ArrowLeft');await p.keyboard.press('Backspace');await inputSettled();await key('3');const edited=await state();assert.equal(edited.nodes,22);assert.notEqual(edited.input,cap.input);assert.equal(edited.notice,null);return {cap,rejected,after,edited};
});
await test('keypad-A-B-layout-and-decimal-q201',async()=>{
 await atQuestion(201);const a=await p.locator('[data-pad-switch="B"]:visible').count();assert.equal(a,1);
 const pads=await p.evaluate(()=>Array.from(document.querySelectorAll('[data-pad-switch]')).map(x=>Array.from(x.parentElement.children).map(y=>y.dataset.mathKey??(y.dataset.padSwitch?'switch':'spare'))));
 assert.deepEqual(pads[0],['7','8','9','+','-','=','4','5','6','*','÷','frac','1','2','3','x','y','a','0','(',')','left','right','switch']);
 assert.deepEqual(pads[1],['b','c','<','>','spare','spare','m','n','<=','>=',':','sqrt','p','q','{','}',',','.','pow2','pow3','π','left','right','switch']);
 const mode=device==='pc'?'keyboard':'touch';await sequence('-(0.4*2.3)y',mode);const before=await state();const g=await geom();validGeom(g['#answerEditor']);await judge();const inter=await state();assert.ok(inter.history.some(h=>h.result==='intermediate'),JSON.stringify(inter));await sequence('-0.92y',mode);await judge();const end=await state();assert.ok(end.history.some(h=>h.result==='correct'));return {before,inter,end,pads,g};
});
await test('q203-fraction-actual-editor',async()=>{
 await atQuestion(203);await fraction('3','8','a',true,device==='pc'?'keyboard':'touch');const before=await state();const g=await geom();validGeom(g['#answerEditor']);await judge();const after=await state();assert.ok(after.history.some(h=>h.result==='correct'),JSON.stringify(after));return {before,after,g};
});
await test('q301-fraction-product-actual-editor',async()=>{
 await atQuestion(301);const mode=device==='pc'?'keyboard':'touch';await fraction('12*8','(11*9)','x',true,mode);let before=await state();const g=await geom();validGeom(g['#answerEditor']);await judge();const inter=await state();assert.ok(inter.history.some(h=>h.result==='intermediate'),JSON.stringify(inter));await fraction('32','33','x',true,mode);await judge();const end=await state();assert.ok(end.history.some(h=>h.result==='correct'));return {before,inter,end,g};
});
await test('q408-mixed-fraction-decimal-standard-path',async()=>{
 const raw=await atQuestion(408),mode=device==='pc'?'keyboard':'touch';
 await fraction('8','7','b',false,mode);await sequence('*(',mode);await fraction('7','2','',true,mode);await sequence(')',mode);
 const first=await state();validGeom((await geom())['#answerEditor']);await judge();const inter1=await state();assert.ok(inter1.history.some(h=>h.result==='intermediate'),JSON.stringify(inter1));
 await fraction('8*7','(7*2)','b',true,mode);await judge();const inter2=await state();assert.equal(inter2.history.filter(h=>h.result==='intermediate').length,2,JSON.stringify(inter2));
 await sequence('-4b',mode);await judge();const end=await state();assert.ok(end.history.some(h=>h.result==='correct'));const save=JSON.parse(await p.evaluate(()=>window.__labUI.record()));assert.deepEqual(save.exam,JSON.parse(raw).exam);return {first,inter1,inter2,end};
});
await test('exam-all-phases-hint-force-and-LP-TP',async()=>{
 const phases=M.metadata.examConfig.phases;assert.deepEqual(phases,['early','middle','late']);console.log('metadata phases',phases);const tested=[];
 for(const phase of ['early','middle','late']){await exam(ID,phase);const initial=await state();assert.match(initial.lp,/残り5/);assert.match(initial.tp,/残り3/);const wrong=[];for(let i=0;i<5;i++){await clear();await enter(String(900+i));await judge();const current=await state();wrong.push(current);assert.equal(current.formula,'');if(i<4){assert.match(current.lp,new RegExp('残り'+(4-i)));assert.equal(current.forceTarget,null)}}
 await wait('#examResultDialog');const raw=await p.evaluate(()=>window.__labUI.record());const saved=JSON.parse(raw);assert.ok(saved.exam.history);await p.locator('#examResultDialog button',{hasText:'結果を見る'}).click();await p.waitForFunction(()=>document.querySelector('#practiceScreen').classList.contains('review-mode'));await settled();const review=await state();assert.match(review.heading,/振り返り/);assert.equal(await p.evaluate(()=>window.__labUI.record()),raw);await p.screenshot({path:path.join(out,engine+'-'+device+'-'+phase+'-review.png')});tested.push({phase,initial,wrong,review});}
 return tested;
});
// compare actual current product with latest published baseline, including published 122101.
for(const id of ['112101','112102','112103','112104','112201','112202','112203','112204','122101']) await test('published-regression-'+id,async()=>{assert.ok(baseline);const projection=d=>({input:d.input,nodes:d.nodes,history:d.history,incorrect:d.incorrect,stageIncorrectCount:d.stageIncorrectCount,forceTarget:d.forceTarget,heading:d.heading,body:d.body,formula:d.formula,note:d.note,model:d.model,q:d.q});async function actual(prior){await practice(id,0,prior);const start=await state();await enter('9');await judge();let first=await state();if(first.history.at(-1)?.result==='incorrect'){await judge();const repeat=await state();assert.equal(repeat.incorrect,first.incorrect);assert.deepEqual(repeat.history,first.history);}return {start:projection(start),first:projection(first),geometry:await geom()};}const current=await actual(false),old=await actual(true);assert.deepEqual(current.start,old.start);assert.deepEqual(current.first,old.first);return {current,old}});
})().catch(e=>report.fatal=e.stack).finally(async()=>{if(browser)await browser.close();server.close();report.passed=report.cases.filter(x=>x.pass).length;report.total=report.cases.length;fs.writeFileSync(path.join(out,engine+'-'+device+'.json'),JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify({passed:report.passed,total:report.total,fatal:report.fatal,errors:report.errors}));if(report.fatal||report.passed!==report.total)process.exitCode=1});
