import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
const BASE=(process.env.BASE_URL||'http://127.0.0.1:4173').replace(/\/$/,'');
const OUT=process.env.MATHLAB_ARTIFACT_DIR||process.env.ARTIFACT_DIR||process.env.BROWSER_ARTIFACT_DIR||'test-results/t08';
fs.mkdirSync(OUT,{recursive:true});
const ids=['112101','112102','112103','112201','112202','112203'], results=[];
const browser=await chromium.launch({headless:true});
// Test-only observation of the actual async-IIFE state; no state mutations.
const observationHook = `
window.__v533Observe=()=>({
 input:getMaterialAnswerText(),path:[...mathInputState.path],notes:JSON.stringify(derivationNotebookEntries),
 history:JSON.stringify(answerHistory),stage:reachedStage,errors:materialIncorrectCount,stageErrors:stageIncorrectCount,
 force:forceTarget,data:localStorage.getItem(MATERIAL_DATA_KEY),
 controls:['judgeDerivationButton','stepControlButton','backControlButton'].map(id=>document.getElementById(id).outerHTML)
});
`;
async function observeRoute(route){
 const response=await route.fetch();
 const html=await response.text(),marker='})().catch(error=>{';
 if(html.split(marker).length!==2)throw Error('Unique observation hook marker missing');
 await route.fulfill({response,body:html.replace(marker,observationHook+'\n'+marker)});
}

const labels=['開始画面','問題選択','テンキー','物理キーボード','カーソル移動','分数入力','一文字削除','全消去','空判定','正しい途中式ノート','誤答ノート','入力表記維持','2誤答強制','強制前の途中式許容','指定段階で解除','強制中の最終解答拒否','学習・ドリルヒント','正解後の次問','コントロール切替','学習記録'];
for(const id of ids){
 const context=await browser.newContext({viewport:{width:1200,height:800}}),page=await context.newPage(),pageErrors=[];
 await page.route('**/mathlab/mathlab.html?*',observeRoute);
 page.setDefaultTimeout(10000);page.on('pageerror',e=>pageErrors.push(e.message));
 await context.addInitScript(()=>{localStorage.setItem('mathlab_number','9999');localStorage.setItem('mathlab_name','ブラウザ検証');});
 let fixture, activeCase=0;
 const row=(n,status,detail='')=>{const r={material:id,item:'T08-'+String(n).padStart(2,'0'),label:labels[n-1],status,detail};results.push(r);console.log(JSON.stringify(r));};
 const test=async(n,fn)=>{activeCase=n;try{const detail=await fn();row(n,'PASS',detail||'');}catch(e){row(n,'FAIL',String(e.stack||e));await page.screenshot({path:path.join(OUT,id+'-FAIL-'+n+'.png'),fullPage:true}).catch(()=>{});}};
 const na=(n,why)=>row(n,'N/A',why);
 const menu=()=>page.locator('[data-menu="問題演習"]');
 const btn=n=>page.locator('#'+n+'ControlButton');
 const judge=()=>page.locator('#judgeDerivationButton').click();
 const clear=async()=>{if((await btn('back').innerText()).trim()==='全消去')await btn('back').click();};
 const key=k=>page.locator('#practiceScreen [data-math-key='+JSON.stringify(k)+']').click();
 const keyboard=async s=>{await page.locator('#answerEditor').focus();for(const c of s)await page.keyboard.press(c==='×'?'*':c);};
 const tex=async()=>page.evaluate(()=>{
   const el=document.querySelector('#answerEditor');
   const items=window.MathJax?.startup?.document?.getMathItemsWithin?.([el]);
   let s=items&&Array.from(items).at(-1)?.math;
   if(typeof s!=='string')s=el.textContent;
   return s.replace(/\\color\{#2563eb\}\{\\vert\}/g,'').replace(/^\\\(|\\\)$/g,'');
 });
 const expectedTex=async text=>{await page.waitForFunction(expected=>{const el=document.querySelector('#answerEditor'),items=window.MathJax?.startup?.document?.getMathItemsWithin?.([el]);const s=(items&&Array.from(items).at(-1)?.math)||el.textContent;return s.replace(/\\color\{#2563eb\}\{\\vert\}/g,'').replace(/^\\\(|\\\)$/g,'')===expected;},text);};
 const count=()=>page.locator('#derivationNotebook .note-row').count();
 const calls=()=>page.evaluate(()=>window.__t08Calls||[]);
 const last=async()=>{const v=await calls();return v.at(-1);};
 const wrong='999999';
 const norm=s=>String(s).replace(/×/g,'*');
 // Encode the actual material's plain fraction format via denominator-first UI.
 // No direct access to mathInputState, grading, force, progression or record helpers.
 function parse(s){let out=[];for(let i=0;i<s.length;){if(s[i]==='('){let dep=1,j=i+1;for(;j<s.length&&dep;j++){if(s[j]==='(')dep++;if(s[j]===')')dep--;}if(!dep&&s[j]==='/'&&s[j+1]==='('){let k=j+2,d=1;for(;k<s.length&&d;k++){if(s[k]==='(')d++;if(s[k]===')')d--;}if(!d){out.push({num:s.slice(i+1,j-1),den:s.slice(j+2,k-1)});i=k;continue;}}}out.push(s[i++]);}return out;}
 async function enter(text){await clear();for(const token of parse(norm(text))){if(typeof token==='string'){await key(token);continue;}assert.match(token.den,/^\d/);await key('(');await key(token.den[0]);await key(')');await key('frac');await key('left');for(const c of token.den.slice(1))await key(c);await key('right');for(const c of token.num)await key(c);await key('right');}}
 async function submit(text){await enter(text);const n=(await calls()).length;await judge();const c=await last();assert.equal((await calls()).length,n+1);assert.equal(norm(c.ctx.input),norm(text));return c;}
 async function load(){const response=await page.goto(BASE+'/mathlab/mathlab.html?material='+id,{waitUntil:'domcontentloaded'});assert.equal(response?.status(),200);await page.locator('#stage').waitFor({state:'visible'});await menu().waitFor({state:'visible'});}
 async function prepare(drill=false){
  await load();
  fixture=await page.evaluate(({id,drill})=>{
   const a=window.MathLabMaterial;const stage=drill?(id==='112202'?4:a.learningStageEnd+1):(id==='112202'?2:1);
   const g=a.generateRound({roundNumber:stage});
   const options=q=>{
    if(q.steps)return q.steps.flat();
    if(a.getIntermediateExpression)return [a.getIntermediateExpression(q)];
    if(id==='112201'){const body=q.terms.map(Math.abs).join('×');return [q.answer<0?'-('+body+')':body];}
    if(id==='112103'){let seq=t=>t.map((x,i)=>i&&x>0?'+'+x:String(x)).join('');return [seq(q.terms),seq([...q.terms.filter(x=>x>0),...q.terms.filter(x=>x<0)]),q.terms.filter(x=>x>0).reduce((s,x)=>s+x,0)+'-'+Math.abs(q.terms.filter(x=>x<0).reduce((s,x)=>s+x,0))];}
    return [];
   };
   let idx=-1,solution;
   for(let i=0;i<g.questionOrder.length-1;i++){
    const q=g.questions[g.questionOrder[i]],c={question:q,roundNumber:stage,mode:'practice',acceptedSteps:[],acceptedStageSteps:[],reachedStage:a.getInitialStage?.({question:q})||0,currentStage:1,stageIncorrectCount:0,materialIncorrectCount:0,answerHistory:[],forceTarget:null};const target=a.getForcedStage(c);
    const opts=options(q).filter(Boolean);const first=opts.find(input=>a.judgeInput({...c,input}).result==='intermediate');const targetText=opts.find(input=>{const v=a.judgeInput({...c,input,forceTarget:target});return v.result==='intermediate'&&v.stage===target;});
    if(id==='112103'&&!drill&&!(c.reachedStage===0&&opts.length===3&&opts.every((input,n)=>a.judgeInput({...c,input}).stage===n+1)))continue;
    if(Number.isInteger(target)&&first&&targetText&&(id!=='112202'||q.steps.length>=2)){idx=i;solution={q,opts,first,target,targetText,c};break;}
   }
   if(idx<0)throw Error('条件を満たす実問題が見つからない: '+id+' stage '+stage);
   const progress={},problems={};g.questionOrder.slice(0,idx).forEach(k=>{progress[k]={isCleared:true,latestClearNoMiss:true,hasFirstAttemptMistake:false};problems[stage+':'+k]={status:'noMissClear'};});
   localStorage.setItem('mathlab_test_'+id,JSON.stringify({practice:{problems,totalCorrect:idx,totalIncorrect:0},round:{currentRound:{...g,progress,currentQuestionIndex:idx,noMissClearCount:idx,clearCount:0},roundRecords:[]}}));
   window.__t08Calls=[];const orig=a.judgeInput;window.__t08Probe=c=>orig.call(a,c); a.judgeInput=function(c){const result=orig.call(a,c);window.__t08Calls.push({ctx:JSON.parse(JSON.stringify(c)),result});return result;};
   return {index:idx,qid:g.questionOrder[idx],stage,...solution};
  },{id,drill});
  await menu().click();await page.locator('#selectionScreen').waitFor({state:'visible'});
  assert.equal(await page.locator('#selectionGrid .selection-item').count(),100);
  const cell=page.locator('#selectionGrid [data-index="'+fixture.index+'"]');assert.equal(await cell.isEnabled(),true);await cell.click();await page.locator('#practiceScreen').waitFor({state:'visible'});
 }
 const notes=()=>page.locator('#derivationNotebook .note-row');
 const controls=()=>page.locator('#practiceScreen .actions button').allTextContents();
 const errorNote=async()=>{assert.equal(await notes().last().evaluate(e=>e.classList.contains('is-incorrect')),true);};
 const acceptedNote=async()=>{assert.equal(await notes().last().evaluate(e=>e.classList.contains('is-correct')),true);};
 try{
  await test(1,async()=>{await load();assert.equal(await page.locator('#startMaterialNumber').innerText(),id);assert.equal(await page.locator('meta[name="mathlab-version"]').getAttribute('content'),'5.50');await page.screenshot({path:path.join(OUT,id+'-start.png')});});
  await test(2,async()=>{await prepare();assert.match(await page.locator('.question-label').innerText(),new RegExp(String((fixture.stage-1)*100+fixture.index+1).padStart(3,'0')));await page.screenshot({path:path.join(OUT,id+'-practice.png')});});
  await test(3,async()=>{await key('1');await key('2');await expectedTex('12');await page.locator('[data-pad-switch="B"]').click();assert.equal(await page.locator('#keypadBPage .key').count(),24);await page.locator('[data-pad-switch="A"]').click();});
  await test(4,async()=>{await clear();await keyboard('45');await expectedTex('45');});
  await test(5,async()=>{await clear();await key('1');await key('2');await key('left');await key('3');await expectedTex('132');await page.keyboard.press('ArrowRight');await key('4');await expectedTex('1324');});
  if(!['112202','112203'].includes(id))na(6,'教材許可キーに分数なし');else await test(6,async()=>{await enter('(3)/(2)');await expectedTex('\\dfrac{3}{2}');});
  await test(7,async()=>{await enter('123');await btn('step').click();await expectedTex('12');await page.keyboard.press('Backspace');await expectedTex('1');});
  await test(8,async()=>{await enter('123');await clear();await expectedTex('');});
  await test(9,async()=>{const n=await count(),c=(await calls()).length;await judge();assert.equal(await count(),n);assert.equal((await calls()).length,c);});
  await test(10,async()=>{const c=await submit(fixture.first);assert.equal(c.result.result,'intermediate');await acceptedNote();const row=notes().last().locator('.note-right');assert.ok(await row.innerHTML());});
  await test(11,async()=>{await submit(wrong);await errorNote();});
  await test(12,async()=>{const e=notes().last().locator('.note-right');const maths=await e.evaluate(el=>{const items=window.MathJax?.startup?.document?.getMathItemsWithin?.([el]);return (items&&Array.from(items).at(-1)?.math)||el.textContent;});assert.match(maths,/999999/);assert.equal(await notes().first().evaluate(e=>e.classList.contains('is-correct')),true);});
  await test(13,async()=>{await prepare();const c=await submit(wrong);assert.equal(c.ctx.stageIncorrectCount,0);const d=await submit(wrong);assert.equal(d.ctx.stageIncorrectCount,1);assert.match(await page.locator('#derivationHintHeading').innerText(),/途中式/);});
  // Choose an earlier legitimate stage at runtime from the actual mathematical fixture.
  if(id==='112202'){
   // Its first forced step is stage 1; reach it, trigger the second stage, and
   // exercise the valid earlier stage in that new forced state.
   const c=await submit(fixture.targetText);assert.equal(c.ctx.forceTarget,1);await acceptedNote();
   await submit(wrong);await submit(wrong);
   fixture.c={...fixture.c,acceptedSteps:[fixture.targetText],acceptedStageSteps:[{input:fixture.targetText,stage:1}],reachedStage:1,currentStage:2};
   fixture.target=2;fixture.targetText=fixture.q.steps[1][0];
  }
  if(id==='112103'){
   // Reach stage 2, then force stage 3. Stage 1 differs from the most
   // recently submitted stage 2 and remains legitimate during force.
   const c=await submit(fixture.targetText);assert.equal(c.ctx.forceTarget,1);await acceptedNote();
   const d=await submit(fixture.opts[1]);assert.equal(d.result.stage,2);await acceptedNote();
   await submit(wrong);await submit(wrong);
   fixture.c={...fixture.c,acceptedSteps:fixture.opts.slice(0,2),acceptedStageSteps:[{input:fixture.opts[0],stage:1},{input:fixture.opts[1],stage:2}],reachedStage:2,currentStage:3};fixture.target=3;fixture.targetText=fixture.opts[2];
  }
  const earlier=await page.evaluate(f=>{return f.opts.find(input=>{const v=window.__t08Probe({...f.c,input,forceTarget:f.target});return v.result==='intermediate'&&v.stage<f.target;});},fixture);
  if(!earlier&&id!=='112201')na(14,'選択した教材の初期強制段階より前に有効な途中式なし');else if(earlier)await test(14,async()=>{const c=await submit(earlier);assert.equal(c.ctx.forceTarget,fixture.target);assert.ok(c.result.stage<fixture.target);await acceptedNote();});
  // Test final rejection before unlocking (T16 logically precedes T15).
  await test(16,async()=>{await enter(String(fixture.q.answer));const before=await page.evaluate(()=>window.__v533Observe());await judge();const c=await last();assert.equal(c.ctx.forceTarget,fixture.target);assert.match(await page.locator('#derivationHintHeading').innerText(),/判定保留/);const after=await page.evaluate(()=>window.__v533Observe());assert.deepEqual(after,before);});
  await test(15,async()=>{const c=await submit(fixture.targetText);assert.equal(c.ctx.forceTarget,fixture.target);assert.equal(c.result.stage,fixture.target);await acceptedNote();const d=await submit(wrong);assert.equal(d.ctx.forceTarget,null);assert.equal(d.ctx.stageIncorrectCount,0);});
  if(id==='112201'&&!earlier)await test(14,async()=>{
   // Independent positive-product case: after stage 1, the final answer is
   // forced. The alternate valid stage-1 spelling must not unlock final.
   await prepare();assert.ok(fixture.q.answer>0);
   const positiveStep=fixture.q.terms.map(Math.abs).join('×'),alternate='+('+positiveStep+')';
   const c=await submit(positiveStep);assert.equal(c.result.result,'intermediate');assert.equal(c.result.stage,1);await acceptedNote();
   await submit(wrong);await submit(wrong);
   const earlierResult=await submit(alternate);assert.equal(earlierResult.ctx.forceTarget,'final');assert.equal(earlierResult.ctx.reachedStage,1);assert.equal(earlierResult.result.result,'intermediate');assert.equal(earlierResult.result.stage,1);await acceptedNote();
   const finalResult=await submit(String(fixture.q.answer));assert.equal(finalResult.ctx.forceTarget,'final');assert.equal(finalResult.result.result,'correct');await acceptedNote();assert.equal(await btn('step').innerText(),'次へ');
   await page.screenshot({path:path.join(OUT,id+'-force-final-earlier-cleared.png')});
   return 'stage 1別表記受理・強制最終維持・最終解答で解除';
  });
  await test(17,async()=>{await prepare();const normal=await page.evaluate(f=>window.MathLabMaterial.getNormalHint(f.c),fixture);assert.ok(normal);assert.ok((await page.locator('#derivationHintBody').innerText()).includes(normal));await prepare(true);const d=await submit(wrong);const drillNormal=await page.evaluate(c=>window.MathLabMaterial.getNormalHint(c),d.ctx);const before=await page.locator('#derivationHintBody').innerText();if(drillNormal)assert.ok(!before.includes(drillNormal));await submit(wrong);const hint=await page.evaluate(f=>window.MathLabMaterial.getForcedHint({...f.c,forceTarget:f.target,stageIncorrectCount:2}),fixture);assert.ok(hint);assert.ok((await page.locator('#derivationHintBody').innerText()).includes(hint));});
  await test(18,async()=>{await prepare();for(let i=0;i<8;i++){const ctx=i===0?fixture.c:await page.evaluate(f=>{const c=window.__t08Calls.at(-1);return {...c.ctx,acceptedSteps:[...c.ctx.acceptedSteps,c.ctx.input],acceptedStageSteps:[...c.ctx.acceptedStageSteps,{input:c.ctx.input,stage:c.result.stage}],reachedStage:c.result.stage};},fixture);const final=await page.evaluate(c=>window.__t08Probe({...c,input:String(c.question.answer)}),ctx);if(final.result==='correct'){await submit(String(fixture.q.answer));break;}const step=await page.evaluate(({c,opts})=>opts.find(input=>window.__t08Probe({...c,input}).result==='intermediate'),{c:ctx,opts:fixture.opts});assert.ok(step);await submit(step);}
   assert.equal(await btn('step').innerText(),'次へ');await page.screenshot({path:path.join(OUT,id+'-cleared.png')});await page.keyboard.press('Enter');assert.match(await page.locator('.question-label').innerText(),new RegExp(String((fixture.stage-1)*100+fixture.index+2).padStart(3,'0')));});
  await test(19,async()=>{assert.deepEqual(await controls(),['判定','消す','戻る']);await key('1');assert.deepEqual(await controls(),['判定','消す','全消去']);await clear();assert.deepEqual(await controls(),['判定','消す','全消去']);});
  await test(20,async()=>{const p=await page.evaluate(({id,qid})=>JSON.parse(localStorage.getItem('mathlab_test_'+id)).round.currentRound.progress[qid],{id,qid:fixture.qid});assert.equal(p.isCleared,true);assert.equal(p.latestClearNoMiss,true);assert.ok(p.notebookEntries.length);/* load fresh from persisted localStorage */await load();await page.locator('[data-menu="学習記録"]').click();await page.locator('#recordScreen').waitFor({state:'visible'});assert.ok((await page.locator('#recordPracticeTotal').innerText()).includes('★ '+(fixture.index+1)+'問'));await page.screenshot({path:path.join(OUT,id+'-record.png')});});
 }catch(e){console.error(id,'setup/dependent test failure',e);await page.screenshot({path:path.join(OUT,id+'-setup-failure.png'),fullPage:true}).catch(()=>{});}
 finally{
  for(let n=1;n<=20;n++)if(!results.some(x=>x.material===id&&x.item==='T08-'+String(n).padStart(2,'0')))row(n,'UNVERIFIED','前提操作で失敗');
  fs.writeFileSync(path.join(OUT,id+'-page-errors.json'),JSON.stringify(pageErrors,null,2));if(pageErrors.length){console.error(id,'page errors',pageErrors);process.exitCode=1;}await context.close();
 }
}
await browser.close();
fs.writeFileSync(path.join(OUT,'t08-results.json'),JSON.stringify(results,null,2));const totals={};for(const r of results)totals[r.status]=(totals[r.status]||0)+1;console.log('T08 TOTAL',JSON.stringify(totals));if(totals.FAIL||totals.UNVERIFIED)process.exitCode=1;
