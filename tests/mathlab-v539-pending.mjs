import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import fs from 'node:fs';
import path from 'node:path';
const require=createRequire(import.meta.url);
const {chromium}=await import('playwright').catch(()=>require('playwright'));
const baseUrl=process.env.MATHLAB_BASE_URL||process.env.BASE_URL||'http://127.0.0.1:4173';
const artifactDir=process.env.MATHLAB_ARTIFACT_DIR||process.env.ARTIFACT_DIR||'test-results/pending-v533';
fs.mkdirSync(artifactDir,{recursive:true});
const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_EXECUTABLE?{executablePath:process.env.CHROMIUM_EXECUTABLE,args:['--no-sandbox']}: {})});
const ids=['112101','112102','112103','112201','112202','112203'];
const pendingHeading='判定保留：途中式から考えよう';
const results=[],failures=[];
// Test-only bridge appended to the served HTML response immediately before
// the async IIFE closes. No production function is replaced: the bridge
// exposes only snapshots, actual input handlers, and fixture setup.
const bridge = `window.__pendingTest=Object.freeze({
 snapshot: ()=>({
 input:getMaterialAnswerText(),path:JSON.parse(JSON.stringify(mathInputState.path)),root:JSON.parse(JSON.stringify(mathInputSides.right.root)),
 notebook:JSON.parse(JSON.stringify(derivationNotebookEntries)),history:JSON.parse(JSON.stringify(answerHistory)),
 steps:JSON.parse(JSON.stringify(acceptedStageSteps)),accepted:acceptedSteps.slice(),wrong:materialIncorrectCount,stageWrong:stageIncorrectCount,
 stage:reachedStage,current:currentStage,force:forceTarget,index:materialQuestionIndex,locked:materialQuestionLocked,
 storage:localStorage.getItem(MATERIAL_DATA_KEY),controls:['judgeDerivationButton','stepControlButton','backControlButton'].map(id=>{let b=document.getElementById(id);return {text:b.textContent,disabled:b.disabled,cls:b.className,title:b.title,aria:b.getAttribute('aria-disabled')}}),
 heading:document.getElementById('derivationHintHeading').textContent,body:document.getElementById('derivationHintBody').textContent
}),
 input:()=>getMaterialAnswerText(), key:k=>handleMathInputKey(k),
 index:()=>materialQuestionIndex, context:s=>materialJudgeContext(s),
 forced:()=>forceTarget, exam:()=>({active:examRuntime.active,correctCount:examRuntime.correctCount}),
 question:()=>JSON.parse(JSON.stringify(materialQuestion)),
 load:()=>loadLearningData(),save:d=>saveLearningData(d),leave:()=>leaveMaterialQuestion()
});\n`;
const capture=async p=>p.evaluate(()=>window.__pendingTest.snapshot());
function assertPending(before,after,expectedHint){
 assert.equal(after.heading,pendingHeading);assert.equal(after.body,expectedHint);
 for(const k of Object.keys(before))if(k!=='heading'&&k!=='body')assert.deepEqual(after[k],before[k],'pending must preserve '+k);
}
function normalize(s){return String(s).replace(/[×✕]/g,'*').replace(/−/g,'-').replace(/\s/g,'')}
async function type(p,value){
 const text=normalize(value);
 await p.locator('#answerEditor').focus();
 await p.evaluate(s=>{
  // Enter via the app's actual input handlers, including genuine structured
  // fraction construction and cursor motion. No direct assignment of editor
  // nodes, judgment result, counters or hint state.
  const send=x=>{if(!window.__pendingTest.key(x))throw Error('unhandled key '+x)};
  const chars=x=>{for(const c of x)send(c)};
  while(s.length){
   const f=s.match(/^\(([0-9*]+)\)\/\(([0-9*]+)\)/);
   if(f){
    const den=f[2].match(/^\d+/)[0];chars('('+den+')');send('frac');
    if(f[2].length>den.length){send('left');chars(f[2].slice(den.length));send('right')}
    chars(f[1]);send('right');s=s.slice(f[0].length);
   }else{send(s[0]);s=s.slice(1)}
  }
 },text);
 const actual=normalize(await p.evaluate(()=>window.__pendingTest.input()));
 assert.equal(actual,text,'real math input conversion');
}
async function clear(p){
 const value=await p.evaluate(()=>window.__pendingTest.input());if(!value)return;
 assert.equal(await p.locator('#backControlButton').innerText(),'全消去');
 await p.locator('#backControlButton').click();assert.equal(await p.evaluate(()=>window.__pendingTest.input()),'');
}
async function submit(p,s){await clear(p);await type(p,s);await p.locator('#judgeDerivationButton').click();return capture(p)}
async function open(id,round,selector){
 const c=await browser.newContext(),p=await c.newPage(),errors=[];
 p.on('pageerror',e=>errors.push(e.message));p.setDefaultTimeout(12000);
 await p.route('**/mathlab/mathlab.html?*',async route=>{
  const response=await route.fetch(),html=await response.text(),marker='})().catch(error=>{',i=html.lastIndexOf(marker);
  assert.ok(i>0&&html.indexOf(marker)===i,'unique closure insertion point');
  await route.fulfill({response,body:html.slice(0,i)+bridge+html.slice(i)});
 });

 await c.addInitScript(()=>{localStorage.setItem('mathlab_number','9999');localStorage.setItem('mathlab_nickname','検証');});
 const response=await p.goto(baseUrl+'/mathlab/mathlab.html?material='+id,{waitUntil:'domcontentloaded'});assert.equal(response?.status(),200);
 await p.waitForFunction(id=>window.MathLabMaterial?.materialId===id&&!!window.__pendingTest,id);
 await p.locator('#appTitle').waitFor({state:'visible'});
 let f;
 if(round){
  f=await p.evaluate(({round,selector})=>{
   const a=window.MathLabMaterial,g=a.generateRound({roundNumber:round});
   const candidates=g.questionOrder.map((k,i)=>({q:g.questions[k],i}));
   const expression=t=>t.map((v,i)=>i===0?String(v):v>0?'+'+v:String(v)).join('');
   function inputs(q){
    let xs=q.steps?.flat()||[];
    if(a.getIntermediateExpression)xs.push(a.getIntermediateExpression(q));
    if(a.materialId==='112103'){
     const pos=q.terms.filter(v=>v>0),neg=q.terms.filter(v=>v<0);
     xs.push(expression(q.terms),expression(pos.concat(neg)),String(pos.reduce((x,y)=>x+y,0))+String(neg.reduce((x,y)=>x+y,0)));
    }
    if(a.materialId==='112201'&&q.answer!==0){const body=q.terms.map(Math.abs).join('*');xs.push(q.answer<0?'-('+body+')':body)}
    return [...new Set(xs.filter(Boolean))];
   }
   const ctx=q=>({question:q,roundNumber:round,mode:'practice',acceptedSteps:[],acceptedStageSteps:[],reachedStage:a.getInitialStage?.({question:q})||0,forceTarget:null});
   function cancellation(q){
    if(!q.num||!q.den)return null;
    for(let i=0;i<q.num.length;i++)for(let j=0;j<q.den.length;j++)for(let d=2;d<=Math.min(q.num[i],q.den[j]);d++)if(q.num[i]%d===0&&q.den[j]%d===0){
     const n=q.num.slice(),m=q.den.slice();n[i]/=d;m[j]/=d;
     const s=(q.sign<0?'-':'')+'('+n.join('*')+')/('+m.join('*')+')';
     const verdict=a.judgeInput({...ctx(q),input:s});
     if(s!==q.answer&&(verdict.result==='pending'||verdict.result==='intermediate'&&verdict.stage===4))return s;
    }
    return null;
   }
   const choices=candidates.map(({q,i})=>{
    const initial=ctx(q),target=a.getForcedStage(initial),steps=inputs(q);
    return {q,i,target,steps,forcedStep:steps.find(s=>{const j=a.judgeInput({...initial,forceTarget:target,input:s});return j.result==='intermediate'&&j.stage===target}),cancel:cancellation(q),final:String(q.answer),normalFinal:a.judgeInput({...initial,input:String(q.answer)}).result};
   });
   const pick=choices.find(x=>(!['pending1','pending2','cancel'].includes(selector)||x.i>0)&&(selector==='pending1'?x.q.steps?.length===1&&x.normalFinal==='pending':
      selector==='pending2'?x.q.steps?.length===2&&x.normalFinal==='pending':
      selector==='cancel'?x.cancel&&x.normalFinal==='pending':
      selector==='forced'?Number.isInteger(x.target)&&!!x.forcedStep&&(a.materialId!=='112203'||round===1||!!x.cancel)&&(a.materialId!=='112202'||round!==2||x.q.steps.length>=2):
      selector==='direct'?x.normalFinal==='correct':true));
   if(!pick)throw Error('actual generated question unavailable '+selector);
   const data=window.__pendingTest.load(),progress={};
   for(let i=0;i<pick.i;i++)progress[g.questionOrder[i]]={isCleared:true,hasFirstAttemptMistake:false,latestClearNoMiss:true};
   data.round.currentRound={...g,progress,currentQuestionIndex:pick.i,noMissClearCount:pick.i,clearCount:0};data.round.pendingRoundNumber=null;
   if(!window.__pendingTest.save(data))throw Error('fixture save failed');
   return pick;
  },{round,selector});
  await p.locator('[data-menu="問題演習"]').click();
  await p.locator('#selectionGrid .selection-item[data-index="'+f.i+'"]').click();
  await p.locator('#practiceScreen').waitFor({state:'visible'});
  assert.equal(await p.evaluate(()=>window.__pendingTest.index()),f.i);
 }
 return {c,p,errors,f};
}
async function run(name,pids,fn){
 let session;
 try{session=await fn();assert.deepEqual(session?.errors||[],[],'pageerror');results.push({name,pids,status:'PASS'});console.log('PASS',name,pids.join(','));}
 catch(e){failures.push({name,pids,error:e.stack||String(e)});console.error('FAIL',name,pids.join(','),e.message)}
 finally{if(session?.c)await session.c.close()}
}
async function withOpen(id,round,selector,body){const s=await open(id,round,selector);try{await body(s);assert.deepEqual(s.errors,[]);return s}catch(e){await s.p.screenshot({path:path.join(artifactDir,id+'-S'+(round??'exam')+'-'+(selector??'exam')+'-FAIL.png'),fullPage:true}).catch(()=>{});await s.c.close();throw e}}
async function pendingSubmit(p,value){
 await clear(p);await type(p,value);await p.keyboard.press('ArrowLeft');
 const before=await capture(p),hint=await p.evaluate(()=>{const x=window.__pendingTest.context('');x.pending=true;return window.__pendingTest.forced()===null?window.MathLabMaterial.getNormalHint(x):window.MathLabMaterial.getForcedHint(x)});
 await p.locator('#judgeDerivationButton').click();const after=await capture(p);
 assertPending(before,after,hint);return after;
}
async function completeRequired(p,q,steps){
 for(const s of steps){const z=await submit(p,s);assert.equal(z.heading,'いいね！');}
 const z=await submit(p,String(q.answer));assert.equal(z.locked,true);assert.notEqual(z.heading,pendingHeading);return z;
}
try{
 for(const [id,round,selector] of [['112202',1,'pending1'],['112202',2,'pending2'],['112203',1,'cancel']]){
  await run('normal mandatory '+id+' S'+round,['P01','P02','P03','P04','P05','P06','P08','P09','P12','P13','P14','P15'],()=>withOpen(id,round,selector,async({p,f})=>{
   let z=await pendingSubmit(p,f.final);
   assert.equal(z.wrong,0);assert.equal(z.notebook.length,0);
   const repeat=await pendingSubmit(p,f.final);assert.equal(repeat.wrong,0);assert.deepEqual(repeat.history,[]);
   if(id==='112202'&&round===2)await pendingSubmit(p,f.q.steps[1][0]);
   if(id==='112203')await pendingSubmit(p,f.cancel);
   // Input edit/arrow/delete/all-clear must not remove the pending hint.
   const hint=await capture(p);await p.keyboard.press('ArrowRight');
   assert.equal((await capture(p)).heading,pendingHeading);
   await p.locator('#stepControlButton').click();assert.equal((await capture(p)).body,hint.body);
   await clear(p);assert.equal((await capture(p)).heading,pendingHeading);assert.equal((await capture(p)).body,hint.body);
   await p.locator('#judgeDerivationButton').click();assert.equal((await capture(p)).heading,pendingHeading);assert.equal((await capture(p)).body,hint.body);
   await type(p,'1');assert.equal((await capture(p)).heading,pendingHeading);assert.equal((await capture(p)).body,hint.body);
   // The normal active-input control is 全消去, not a leave action.
   // Invoke the existing real navigation routine through the test bridge;
   // then use the actual selection DOM to switch directly while pending.
   await p.evaluate(()=>window.__pendingTest.leave());
   await p.locator('#selectionScreen').waitFor({state:'visible'});
   await p.locator('#selectionGrid .selection-item[data-index="'+(f.i-1)+'"]').click();
   let switched=await capture(p);assert.equal(switched.index,f.i-1);assert.notEqual(switched.heading,pendingHeading);
   await p.locator('#backControlButton').click();
   await p.locator('#selectionGrid .selection-item[data-index="'+f.i+'"]').click();
   switched=await capture(p);assert.equal(switched.index,f.i);assert.notEqual(switched.heading,pendingHeading);assert.equal(switched.wrong,0);
   await pendingSubmit(p,f.final);
   const steps=id==='112203'?[f.q.steps[2][0]]:f.q.steps.map(s=>s[0]);
   z=await completeRequired(p,f.q,steps);
   assert.equal(z.heading,'ノーミスクリア！★を獲得！');assert.equal(z.wrong,0);
   const saved=JSON.parse(z.storage),qkey=saved.round.currentRound.questionOrder[f.i];
   assert.equal(saved.round.currentRound.progress[qkey].latestClearNoMiss,true);
   await p.locator('#stepControlButton').click();
   const next=await capture(p);assert.notEqual(next.heading,pendingHeading);assert.equal(next.index,f.i+1);assert.equal(next.wrong,0);
  }));
 }
 await run('112203 incorrect cancellation',['P09'],()=>withOpen('112203',1,'cancel',async({p,f})=>{
   const bad=f.cancel.replace(/\d+/,x=>String(Number(x)+1));
   assert.notEqual(bad,f.cancel);
   let ctx=await p.evaluate(s=>window.MathLabMaterial.judgeInput(window.__pendingTest.context(s)),bad);
   assert.equal(ctx.result,'incorrect');
   const z=await submit(p,bad);assert.equal(z.wrong,1);assert.equal(z.history.at(-1).result,'incorrect');assert.notEqual(z.heading,pendingHeading);
 }));
 for(const id of ids){
  const drill=(id==='112101'||id==='112202')?3:2;
  for(const round of [id==='112202'?2:1,drill])await run('forced '+id+' S'+round,['P02','P03','P04','P06','P07','P08','P09','P12','P13','P14'],()=>withOpen(id,round,'forced',async({p,f})=>{
   let z=await submit(p,'999999');assert.equal(z.wrong,1);assert.equal(z.history.at(-1).result,'incorrect');
   z=await submit(p,'888888');assert.equal(z.wrong,2);assert.equal(z.force,f.target);
   const force=z.force;z=await pendingSubmit(p,f.final);assert.equal(z.force,force);assert.equal(z.wrong,2);
   const repeated=await pendingSubmit(p,f.final);assert.equal(repeated.force,force);assert.equal(repeated.wrong,2);
   // A mathematically valid later intermediate is pending, not merely
   // a blocked final answer. Verify both adapter-owned and common lock paths.
   if(id==='112202'&&round===2){
     assert.equal(force,1);assert.ok(f.q.steps.length>=2);
     const later=f.q.steps[1][0],verdict=await p.evaluate(s=>window.MathLabMaterial.judgeInput(window.__pendingTest.context(s)),later);
     assert.deepEqual(verdict,{result:'pending',stage:null});
     const q=await pendingSubmit(p,later);assert.equal(q.force,1);assert.equal(q.wrong,2);
   }
   if(id==='112203'&&round>1){
     assert.equal(force,3);assert.ok(f.cancel);
     const verdict=await p.evaluate(s=>window.MathLabMaterial.judgeInput(window.__pendingTest.context(s)),f.cancel);
     assert.deepEqual(verdict,{result:'intermediate',stage:4});
     const q=await pendingSubmit(p,f.cancel);assert.equal(q.force,3);assert.equal(q.wrong,2);
   }
   z=await submit(p,'777777');assert.equal(z.wrong,3);assert.equal(z.force,force);assert.notEqual(z.heading,pendingHeading);
   if(id==='112203'){
     for(let i=0;i<2;i++){
       const earlier=f.q.steps[i][0];z=await submit(p,earlier);
       assert.equal(z.history.at(-1).result,'intermediate');assert.equal(z.history.at(-1).stage,i+1);
       assert.equal(z.force,force);assert.equal(z.stage,i+1);assert.equal(z.stageWrong,3);assert.equal(z.wrong,3);
     }
   }
   z=await submit(p,f.forcedStep);assert.equal(z.force,null);assert.equal(z.stage,force);
   assert.equal(z.stageWrong,0);assert.equal(z.wrong,3);
   if(id==='112202')for(let i=force;i<f.q.steps.length;i++)await submit(p,f.q.steps[i][0]);
   z=await submit(p,f.final);assert.equal(z.locked,true);assert.equal(z.wrong,3);
   const saved=JSON.parse(z.storage),qkey=saved.round.currentRound.questionOrder[f.i];assert.equal(saved.round.currentRound.progress[qkey].latestClearNoMiss,false);
  }));
  for(const round of (['112202','112203'].includes(id)?[drill]:[1,drill]))await run('direct '+id+' S'+round,['P11','P05'],()=>withOpen(id,round,'direct',async({p,f})=>{
   const z=await submit(p,f.final);assert.equal(z.locked,true);assert.equal(z.heading,'ノーミスクリア！★を獲得！');
  }));
  await run('exam '+id,['P10','P11'],()=>withOpen(id,null,null,async({p})=>{
   await p.locator('[data-menu="検定に挑戦"]').click();await p.locator('#judgeDerivationButton').click();
   await p.waitForFunction(()=>window.__pendingTest.exam().active===true);
   let z=await submit(p,'999999');assert.equal(z.wrong,1);assert.notEqual(z.heading,pendingHeading);assert.equal(z.force,null);
   // All ten correct finals advance even where practice has mandatory steps.
   for(let i=0;i<10;i++){
    const ans=await p.evaluate(()=>String(window.__pendingTest.question().answer));await submit(p,ans);
    assert.equal(await p.evaluate(()=>window.__pendingTest.exam().correctCount),i+1);
   }
   const saved=await p.evaluate(()=>window.__pendingTest.load().exam);assert.equal(saved.summary.examCount,1);assert.equal(saved.history.result,'clear');assert.equal(saved.history.questionIdentities.length,10);assert.equal(saved.history.incorrectCount,1);
  }));
 }
}finally{await browser.close()}
console.log('PENDING_RESULTS_JSON '+JSON.stringify({results,failures}));
if(failures.length)process.exitCode=1;
