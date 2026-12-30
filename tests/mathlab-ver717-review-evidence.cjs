'use strict';
// Real publicly served ver7.17, fresh nonpersistent browser context. The
// observer only copies Worker results; no product HTML/CSS/JS overrides.
const fs=require('fs'),path=require('path'),assert=require('node:assert/strict'),crypto=require('node:crypto'),pw=require('playwright'),{execFileSync}=require('node:child_process');
const base='https://sssk-math.github.io/nakahara-math-room-test/mathlab/',expected='1f4042e733f2706520b40af0735403197e26c837',root=path.resolve(__dirname,'../mathlab');
const cli=process.argv.slice(2),arg=(k,d)=>cli.includes(k)?cli[cli.indexOf(k)+1]:d,engine=arg('--browser','chromium'),only=arg('--only',null),onlyViewport=arg('--viewport',null),output=path.resolve(arg('--out','evidence/717-review'));
fs.mkdirSync(output,{recursive:true});const report={scope:'Unmodified actual GitHub Pages public bytes, isolated synthetic member/records in fresh browser only. No actual teacher/student record access. Physical devices not tested.',main:expected,public:base,browser:engine,cases:[],sha:[],screenshots:[]};
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const E=require(root+'/mathlab_engine.js');global.MathLABEngine=E;const S=require(root+'/mathlab_storage_schema.js'),M=require(root+'/112101_mathlab.js'),id='112101';
const waitState=(p,s)=>p.waitForFunction(s=>document.querySelector('#practiceScreen').dataset.examState===s,s,{timeout:20000});
const waitLP=(p,n)=>p.waitForFunction(n=>document.getElementById('examLP')?.getAttribute('aria-label')==='LP 残り'+n,n);
const waitVerdict=(p,s)=>p.waitForFunction(s=>document.querySelector('#derivationHintHeading').dataset.verdict===s,s);
const input=p=>p.evaluate(()=>document.querySelector('#answerEditor')?.textContent);
async function waitReady(p){await p.waitForFunction(()=>window.MathJax?.version==='3.2.2'&&document.querySelector('#practiceScreen .question-formula mjx-container'),null,{timeout:20000});}
async function enter(p){await p.locator('[data-menu="検定に挑戦"]').click();await p.locator('#examTeacherPhaseDialog [data-exam-phase="early"]').click();await waitState(p,'entry');if(await p.locator('#examPhaseNoticeOK').isVisible())await p.locator('#examPhaseNoticeOK').click();await p.locator('#judgeDerivationButton').click();await waitState(p,'active');await waitReady(p);}
async function put(p,text,{clear=false}={}){if(clear)await p.locator('#backControlButton').click();await p.locator('#answerEditor').focus();for(const key of String(text))await p.keyboard.press(key);await p.waitForTimeout(60);}
async function hit(p){await p.locator('#judgeDerivationButton').click();await p.waitForTimeout(100);}
const raw=p=>p.evaluate(()=>localStorage.getItem('mathlab_test_112101'));
function model(q){const c={question:q,input:'',mode:'practice',roundNumber:1,phase:null,reachedStage:0,currentStage:1,forceTarget:1,acceptedSteps:[],acceptedStageSteps:[],answerHistory:[],materialIncorrectCount:0,stageIncorrectCount:0};const x=M.getForcedModel(c);const r=M.judgeInput({...c,input:x||'',mode:'exam',roundNumber:null,phase:'early',forceTarget:null});return r.result==='intermediate'?x:null;}
function final(q){return String(q.terms[0][0]+q.terms[1][0])}
async function screenshot(p,name,meta){await p.waitForTimeout(400);const file=path.join(output,name+'.png');await p.screenshot({path:file,fullPage:false});report.screenshots.push({file:path.basename(file),sha256:sha(fs.readFileSync(file)),...meta});}
async function review(p){await p.locator('#examResultDialog').waitFor({state:'visible'});const saved=await raw(p),history=JSON.parse(saved).exam.history;assert.equal(history.result,'mistakeLimit');assert.equal(history.incorrectCount,5);await p.locator('#examResultDialog').getByRole('button',{name:'結果を見る'}).click();await p.waitForFunction(()=>document.querySelector('#practiceScreen').dataset.reviewMode==='true');await waitReady(p);await p.waitForFunction(()=>document.querySelector('#derivationNotebook .review-answer-item mjx-container'));await p.waitForTimeout(200);const rows=await p.locator('#derivationNotebook .review-answer-item').evaluateAll(rows=>rows.map(r=>({number:r.querySelector('.review-answer-number')?.textContent,status:r.querySelector('.review-answer-status')?.textContent,expression:r.querySelector('.review-answer-expression')?.textContent,html:r.innerText})));assert.equal(await raw(p),saved);return {history,rows,savedSHA:sha(saved)};}
let browser;
(async()=>{try{
 execFileSync('git',['merge-base','--is-ancestor',expected,'HEAD']);execFileSync('git',['diff','--quiet',expected,'HEAD','--','mathlab']);
 // Every actual served product file, including images, compared to fixed main.
 const files=fs.readdirSync(root,{recursive:true}).filter(n=>fs.statSync(path.join(root,n)).isFile()&&!n.startsWith('tests'+path.sep)&&!n.endsWith('.md')&&!n.endsWith('.txt'));
 for(let i=0;i<files.length;i+=8)await Promise.all(files.slice(i,i+8).map(async n=>{const url=base+n.split(path.sep).map(encodeURIComponent).join('/')+'?v717Evidence='+expected;const r=await fetch(url,{cache:'no-store',signal:AbortSignal.timeout(30000)});assert.ok(r.ok,url+' '+r.status);const got=Buffer.from(await r.arrayBuffer()),local=fs.readFileSync(path.join(root,n));const a=sha(got),b=sha(local);report.sha.push({file:n,public:a,main:b,match:a===b});assert.equal(a,b,n+' actual public mismatch');}));
 assert.ok(report.sha.some(x=>x.file==='mathlab.html'&&x.match));console.log('Public SHA',report.sha.length,'/',files.length);
 const round=(await E.generateRound({roundNumber:1},M)).set;assert.equal(round.questions.length,100);
 const data=S.newRecord({materialId:id}),order=round.questions.map(q=>'q'+String(q.number).padStart(3,'0')),progress=Object.fromEntries(order.map(k=>[k,{isCleared:true,hasFirstAttemptMistake:false,latestClearNoMiss:true}]));
 data.round.currentRound={roundNumber:1,questions:Object.fromEntries(order.map((k,i)=>[k,round.questions[i]])),questionOrder:order,progress,currentQuestionIndex:0,noMissClearCount:100,clearCount:0,generationVersion:round.generationVersion,problemSetId:round.problemSetId,seed:round.seed,plan:round.plan,completedAt:'2026-12-30T00:00:00Z'};
 data.practice.problems=Object.fromEntries(order.map(k=>['1:'+k,{status:'noMissClear'}]));data.practice.totalCorrect=100;data.practice.totalIncorrect=0;
 const stored=JSON.stringify(data);assert.equal(S.inspect(stored,{materialId:id,generationVersion:round.generationVersion,problemSetId:round.problemSetId}).practice.writable,true);
 browser=await pw[engine].launch({headless:true,...(engine==='chromium'?{args:['--no-sandbox']}:{} )});report.browserVersion=browser.version();
 for(const [name,viewport] of [['pc',{width:1280,height:800}],['ipad',{width:1024,height:683}]]){
   if(onlyViewport&&name!==onlyViewport)continue;
   for(const mode of ['normal-distinct','normal-group','intermediate-then-wrong']){
    if(only&&mode!==only)continue;
    const c=await browser.newContext({viewport,hasTouch:name==='ipad'}),p=await c.newPage(),errors=[];
    try{
     p.setDefaultTimeout(20000);p.on('pageerror',e=>errors.push(String(e)));
     // No browser persistence across cases. Only a wholly synthetic record is written.
     await p.addInitScript(({stored})=>{if(!sessionStorage.getItem('ver717-review-init')){localStorage.setItem('mathlab_number','9999');localStorage.setItem('mathlab_nickname','検証用（合成）');localStorage.setItem('mathlab_handedness','right');localStorage.setItem('mathlab_test_112101',stored);localStorage.setItem('mathlab_other_setting','SYNTHETIC_SENTINEL');sessionStorage.setItem('ver717-review-init','1');}const Real=Worker;window.__reviewEvidenceWorkers=[];window.Worker=class extends Real{constructor(...args){super(...args);this.addEventListener('message',e=>window.__reviewEvidenceWorkers.push(structuredClone(e.data)))}};},{stored});
     await p.goto(base+'mathlab.html?material=112101&verify='+expected,{waitUntil:'domcontentloaded'});await p.waitForFunction(()=>document.querySelector('#stage')?.style.visibility==='visible'&&document.getElementById('versionLabel')?.textContent==='ver.7.17',null,{timeout:20000});
     assert.equal(await p.evaluate(()=>MathLabMaterial.metadata.materialId),id);await enter(p);
     const set=await p.evaluate(()=>window.__reviewEvidenceWorkers.find(x=>x.type==='result'&&x.result?.ok)?.result.set);assert.ok(set?.questions?.length);
     let q=set.questions[0],idx=0,expr;
     if(mode==='intermediate-then-wrong'){
      while(idx<set.questions.length&&(expr=model(q))===null){await put(p,final(q));await hit(p);idx++;q=set.questions[idx];assert.ok(q,'exam produced no intermediate candidates');await waitReady(p);}
      assert.ok(expr);await put(p,expr);await hit(p);await waitVerdict(p,'intermediate');await waitLP(p,5);
      await put(p,expr);await hit(p);await waitLP(p,4);await waitVerdict(p,'incorrect');await hit(p);await waitLP(p,4);
      for(const [text,lp] of [['999',3],[expr,2],['998',1],[expr,0]]){await put(p,text,{clear:true});await hit(p);if(lp)await waitLP(p,lp);}
     }else{
      await put(p,'999');await hit(p);await waitLP(p,4);
      if(mode==='normal-group'){await hit(p);await waitLP(p,4)}
      const tail=mode==='normal-distinct'?[['998',3],['997',2],['996',1],['995',0]]:[['998',3],['999',2],['997',1],['996',0]];
      for(const [text,lp] of tail){await put(p,text,{clear:true});await hit(p);if(lp)await waitLP(p,lp);}
     }
     const observed=await review(p),hist=observed.history.questions[idx].answers;
     if(mode==='intermediate-then-wrong'){
      assert.deepEqual(hist.map(x=>[x.value,x.result]),[[expr,'intermediate'],[expr,'incorrect'],['999','incorrect'],[expr,'incorrect'],['998','incorrect'],[expr,'incorrect']]);
      const target=observed.rows.find(r=>r.number?.includes('1・2・4・6'));assert.ok(target&&target.status.includes('途中式正解')&&target.status.includes('不正解'),JSON.stringify(observed.rows));
     }else if(mode==='normal-distinct'){assert.deepEqual(hist.map(x=>x.value),['999','998','997','996','995']);assert.deepEqual(observed.rows.map(r=>r.number),['1回目：','2回目：','3回目：','4回目：','5回目：']);assert.ok(observed.rows.every(r=>r.status==='不正解'));}
     else{assert.deepEqual(hist.map(x=>x.value),['999','998','999','997','996']);assert.ok(observed.rows.some(r=>r.number?.includes('1・3')&&r.status.includes('不正解')));}
     const version=await p.locator('#versionLabel').textContent();assert.equal(version,'ver.7.17');assert.equal(await p.evaluate(()=>localStorage.getItem('mathlab_other_setting')),'SYNTHETIC_SENTINEL');assert.equal(errors.length,0,errors.join('\n'));
     await screenshot(p,engine+'-'+name+'-'+mode,{version,viewport,material:id,mode,q,expression:expr,rows:observed.rows});report.cases.push({mode,viewport,q,expression:expr,rawSavedHistory:hist,rows:observed.rows,syntheticRecordSHA:observed.savedSHA,pass:true});console.log('PASS',name,mode,JSON.stringify(observed.rows));
    }catch(e){report.cases.push({name,mode,pass:false,error:String(e.stack||e),url:p.url(),body:await p.locator('body').innerText().catch(()=>null),errors});await screenshot(p,engine+'-'+name+'-'+mode+'-failure',{diagnostic:true}).catch(()=>{});console.error('FAIL',name,mode,e.message)}
    finally{await c.close()}
   }
 }
 }catch(e){report.fatal=String(e.stack||e);console.error(report.fatal)}finally{if(browser)await browser.close();fs.writeFileSync(path.join(output,'report.json'),JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify({sha:report.sha.length,cases:report.cases.map(c=>c.pass),fatal:report.fatal}));if(report.fatal||report.cases.length!==(only?1:3)*(onlyViewport?1:2)||report.cases.some(c=>!c.pass))process.exitCode=1;}
})();
