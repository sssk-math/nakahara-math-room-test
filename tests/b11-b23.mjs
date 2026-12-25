import assert from 'node:assert/strict';

const pending='判定保留：途中式から考えよう';
const bridge=`window.__b539=Object.freeze({snapshot:()=>JSON.parse(JSON.stringify({
 input:getMaterialAnswerText(),root:mathInputSides.right.root,path:mathInputState.path,
 accepted:acceptedStageSteps,history:answerHistory,notebook:derivationNotebookEntries,
 stage:reachedStage,current:currentStage,wrong:materialIncorrectCount,stageWrong:stageIncorrectCount,
 force:forceTarget,locked:materialQuestionLocked,index:materialQuestionIndex,
 q:materialQuestion,heading:document.getElementById('derivationHintHeading').textContent,
 hint:document.getElementById('derivationHintBody').textContent,
 storage:localStorage.getItem(MATERIAL_DATA_KEY)
}))});\n`;
const snap=p=>p.evaluate(()=>window.__b539.snapshot());
const data=p=>p.evaluate(()=>JSON.parse(localStorage.getItem('mathlab_test_112204')));
const norm=s=>s.replace(/\s/g,'').replace(/[×✕]/g,'*').replace(/−/g,'-');
const product=a=>a.reduce((a,b)=>a*b,1);
const gcd=(a,b)=>b?gcd(b,a%b):a;
const frac=(a,b,s=1)=>(s<0?'-':'')+'('+a.join('*')+')/('+b.join('*')+')';
function factors(q){
 const ts=q.terms.map(([n,d],i)=>i&&q.operators[i-1]==='D'?[Math.sign(n)*d,Math.abs(n)]:[n,d]);
 const a=ts.map(([n])=>Math.abs(n)),b=ts.map(([,d])=>d),s=ts.reduce((s,[n])=>s*Math.sign(n),1);
 const t=ts.map(([n,d])=>d===1?String(Math.abs(n)):frac([Math.abs(n)],[d]));
 const A=product(a),B=product(b),g=gcd(A,B);
 const final=B/g===1?String(s*A/g):frac([A/g],[B/g],s);
 assert.equal(final,q.answer,'independent final answer');
 return {a,b,s,first:ts.map(([n],i)=>n<0?'(-'+t[i]+')':t[i]).join('*'),
  second:(s<0?'-':'')+'('+t.join('*')+')',third:frac(a,b,s),final};
}
function cancellation(q){
 const {a,b,s,final}=factors(q),out=[];let x=a.slice(),y=b.slice();
 while(true){
   let found=false;
   outer:for(let i=0;i<x.length;i++)for(let j=0;j<y.length;j++){
     const g=gcd(x[i],y[j]);if(g<=1)continue;
     let d=2;while(g%d)d++;x[i]/=d;y[j]/=d;found=true;break outer;
   }
   if(!found)break;
   const form=frac(x,y,s);if(form!==final)out.push({form,a:x.slice(),b:y.slice()});
 }
 return out;
}
async function tap(env,p,sel){const l=typeof sel==='string'?p.locator(sel):sel;await l.waitFor({state:'visible'});if(env.device==='tablet')await l.tap();else await l.click();}
async function key(env,p,k){
 if(env.device==='tablet'||k==='frac'){
   await tap(env,p,p.locator('[data-math-key="'+k+'"]'));
 }else{await p.keyboard.press(({left:'ArrowLeft',right:'ArrowRight'})[k]||k);}
}
async function enter(env,p,s){
 s=norm(s);
 if((await snap(p)).input){await tap(env,p,'#backControlButton');assert.equal((await snap(p)).input,'');}
 await p.locator('#answerEditor').focus();
 const send=async x=>{for(const c of x)await key(env,p,c)};
 let remain=s;
 while(remain.length){
  const m=remain.match(/^\(([0-9*]+)\)\/\(([0-9*]+)\)/);
  if(m){const den=m[2].match(/^\d+/)[0];await send('('+den+')');await key(env,p,'frac');
    if(m[2].length>den.length){await key(env,p,'left');await send(m[2].slice(den.length));await key(env,p,'right');}
    await send(m[1]);await key(env,p,'right');remain=remain.slice(m[0].length);
  }else{await key(env,p,remain[0]);remain=remain.slice(1);}
 }
 assert.equal(norm((await snap(p)).input),s,'UI structured input preserves expression');
}
async function judge(env,p,s){await enter(env,p,s);await tap(env,p,'#judgeDerivationButton');return snap(p);}
function accepted(z,stage){assert.equal(z.history.at(-1)?.result,'intermediate');assert.equal(z.history.at(-1)?.stage,stage);assert.equal(z.accepted.at(-1)?.stage,stage);assert.equal(z.input,'');assert.equal(z.heading,'いいね！');}
function correct(z){assert.equal(z.history.at(-1)?.result,'correct');assert.equal(z.history.at(-1)?.stage,5);assert.equal(z.locked,true);}
function incorrect(z,n){assert.equal(z.history.at(-1)?.result,'incorrect');assert.equal(z.wrong,n);assert.equal(z.locked,false);}
function assertPending(before,after){assert.equal(after.heading,pending);for(const k of Object.keys(before))if(!['heading','hint'].includes(k))assert.deepEqual(after[k],before[k],k);}
async function setup(env,p,round=1,pick=()=>true){
 // Pure diagnostic read-only snapshot: no production functions replaced.
 await p.route('**/mathlab/mathlab.html?*',async route=>{
  const r=await route.fetch(),html=await r.text(),m='})().catch(error=>{',i=html.lastIndexOf(m);
  assert.ok(i>0&&html.indexOf(m)===i);await route.fulfill({response:r,body:html.slice(0,i)+bridge+html.slice(i)});
 });
 const r=await p.goto(env.baseURL.replace(/\/$/,'')+'/mathlab/mathlab.html?material=112204',{waitUntil:'domcontentloaded'});
 assert.equal(r.status(),200);await p.waitForFunction(()=>window.__b539&&window.MathLabMaterial?.materialId==='112204');
 const g=await p.evaluate(n=>window.MathLabMaterial.generateRound({roundNumber:n}),round);
 const i=g.questionOrder.findIndex((id,i)=>pick(g.questions[id],i));
 assert.ok(i>=0,'actual generated matching fixture available');
 // Fixture only: preceding questions pre-completed; tested question stays
 // untouched. Genuine generated questions and version identifiers remain unchanged.
 await p.evaluate(({g,i})=>{
  let progress={},problems={};
  for(let j=0;j<i;j++){const k=g.questionOrder[j];progress[k]={isCleared:true,latestClearNoMiss:true,hasFirstAttemptMistake:false};problems[g.roundNumber+':'+k]={status:'noMissClear'};}
  localStorage.setItem('mathlab_test_112204',JSON.stringify({practice:{problems,totalCorrect:i,totalIncorrect:0},
   round:{currentRound:{...g,progress,currentQuestionIndex:i,noMissClearCount:i,clearCount:0},roundRecords:[]}}));
 },{g,i});
 await tap(env,p,'[data-menu="問題演習"]');
 await tap(env,p,'#selectionGrid .selection-item[data-index="'+i+'"]');
 const z=await snap(p);assert.equal(z.index,i);assert.deepEqual(z.q,g.questions[g.questionOrder[i]]);
 return {q:z.q,i,g,f:factors(z.q)};
}
const options={member:'9999'};
export async function runJudgmentRecords(env){
 const run=(id,label,fn)=>env.runCase(id,label,fn,options);
 await run('B11','第1段階：逆数に直す（旧B10）',async p=>{
  const {f}=await setup(env,p,1,q=>q.operators.includes('D')&&q.sign<0);
  accepted(await judge(env,p,f.first),1);
 });
 await run('B12','第2段階：積の符号（旧B10）',async p=>{
  const {f}=await setup(env,p,1,q=>q.sign<0);accepted(await judge(env,p,f.second),2);
 });
 await run('B13','第3段階：分子1保持／分母1省略（旧B10）',async p=>{
  const {f}=await setup(env,p,1,q=>q.num.includes(1)&&q.den.includes(1)&&q.num.some(n=>n!==1));
  const omitted=f.a.filter(n=>n!==1);incorrect(await judge(env,p,frac(omitted,f.b,f.s)),1);
  const b=f.b.filter(n=>n!==1);accepted(await judge(env,p,frac(f.a,b.length?b:[1],f.s)),3);
 });
 await run('B14','第4段階：反復約分、約分で生じた1省略（旧B11）',async p=>{
  const {f,q}=await setup(env,p,1,q=>{const c=cancellation(q);return c.length>=3&&c[0].a.some((n,i)=>n===1&&q.num[i]>1)&&c[1].a.some((n,i)=>n===1&&q.num[i]>1)&&c[2].a.length>c[1].a.filter(n=>n!==1).length&&frac(c[1].a.filter(n=>n!==1),c[1].b.filter(n=>n!==1),q.sign)!==q.answer;});
  const steps=cancellation(q);accepted(await judge(env,p,f.third),3);
  const first=await judge(env,p,steps[0].form);accepted(first,4);
  // Merely deleting an existing 1 without canceling additional factors must fail.
  const omitOnly=frac(steps[0].a.filter(n=>n!==1),steps[0].b,f.s);
  const noReduction=await judge(env,p,omitOnly);incorrect(noReduction,1);assert.deepEqual(noReduction.accepted,first.accepted);
  const x=steps[1].a.filter(n=>n!==1),y=steps[1].b.filter(n=>n!==1);
  // Keep a product representation when complete reduction would equal final.
  const omitted=frac(x.length?x:[1],y.length?y:[1],f.s);
  const form=omitted===f.final?steps[1].form:omitted;
  const second=await judge(env,p,form);accepted(second,4);
  assert.ok(steps[2].a.length>x.length,'third expression reintroduces the omitted numerator slot');
  // This is an arithmetically equal *further* reduction, but the omitted
  // numerator 1 reappears. The previous accepted factor slots are immutable.
  const reintroduced=await judge(env,p,steps[2].form);incorrect(reintroduced,2);
  assert.deepEqual(reintroduced.accepted,second.accepted);assert.equal(reintroduced.stage,4);
  correct(await judge(env,p,f.final));
 });
 await run('B15','最終解答：学習必須後・ドリル直接・既約標準表記（旧B12）',async p=>{
  const {f}=await setup(env,p,2,q=>q.answerType!=='I'&&!q.reduction);
  assert.doesNotMatch((await snap(p)).hint,/わり算をかけ算|積の符号|1つの分数|約分できる/);
  incorrect(await judge(env,p,frac([product(f.a)*2/gcd(product(f.a),product(f.b))],[product(f.b)*2/gcd(product(f.a),product(f.b))],f.s)),1);
  correct(await judge(env,p,f.final));
 });
 await run('B16','必須段階・判定保留、入力とカーソル維持（旧B14）',async p=>{
  const {f}=await setup(env,p,1,q=>q.answerType!=='I'&&!q.reduction);
  await enter(env,p,f.final);await key(env,p,'left');let before=await snap(p);
  await tap(env,p,'#judgeDerivationButton');let after=await snap(p);assertPending(before,after);assert.equal(after.hint,'1つの分数にまとめよう。');
  await tap(env,p,'#judgeDerivationButton');assertPending(before,await snap(p));
  await tap(env,p,'#stepControlButton');assert.equal((await snap(p)).heading,pending);
  await tap(env,p,'#backControlButton');assert.equal((await snap(p)).heading,pending);
  await tap(env,p,'#judgeDerivationButton');assert.equal((await snap(p)).heading,pending);
  accepted(await judge(env,p,f.third),3);const z=await judge(env,p,f.final);correct(z);assert.equal(z.wrong,0);
 });
 await run('B17','解答ノートの正誤と段階（旧B13）',async p=>{
  const {f}=await setup(env,p,1,q=>q.operators.includes('D'));
  accepted(await judge(env,p,f.first),1);incorrect(await judge(env,p,'0'),1);
  accepted(await judge(env,p,f.third),3);const z=await judge(env,p,f.final);correct(z);
  assert.deepEqual(z.notebook.map(e=>e.correct),[true,false,true,true]);
  assert.equal(z.notebook[0].stageIndex,1);assert.equal(z.notebook[2].stageIndex,3);assert.equal(z.notebook[3].stageIndex,5);
  assert.ok(await p.locator('#derivationNotebook').isVisible());assert.ok(await p.locator('#derivationNotebook').innerText());
  assert.ok(await p.locator('#derivationNotebook .note-row.is-correct').count()>0);
 });
 await run('B18','誤答回数、強制移行、保存（旧B16）',async p=>{
  const {f}=await setup(env,p);const b=await data(p);
  incorrect(await judge(env,p,'0'),1);const z=await judge(env,p,'0');incorrect(z,2);
  assert.equal(z.force,3);assert.equal(z.stageWrong,2);assert.equal((await data(p)).practice.totalIncorrect,b.practice.totalIncorrect+2);
  accepted(await judge(env,p,f.third),3);
 });
 await run('B19','通常ヒント・約分／答え／ドリル非表示（旧B15）',async p=>{
  const {f}=await setup(env,p,1,q=>q.operators.includes('D')&&q.reduction);
  assert.match((await snap(p)).hint,/わり算をかけ算になおそう/);
  const a=await judge(env,p,f.first);accepted(a,1);assert.match(a.hint,/積の符号を決めよう/);
  const b=await judge(env,p,f.second);accepted(b,2);assert.match(b.hint,/1つの分数にまとめよう/);
  const c=await judge(env,p,f.third);accepted(c,3);assert.match(c.hint,/約分できるところを探そう/);
 });
 await run('B20','強制移行先3、保留、解除、最終強制（旧B16・17）',async p=>{
  const {f}=await setup(env,p,2,q=>q.operators.includes('D'));const initial=await data(p);
  incorrect(await judge(env,p,'0'),1);const t=await judge(env,p,'0');assert.equal(t.force,3);assert.match(t.hint,/1つの分数にまとめよう/);
  await enter(env,p,f.final);const before=await snap(p);await tap(env,p,'#judgeDerivationButton');assertPending(before,await snap(p));
  const early=await judge(env,p,f.first);accepted(early,1);assert.equal(early.force,3);
  const pass=await judge(env,p,f.third);accepted(pass,3);assert.equal(pass.force,null);assert.equal(pass.stageWrong,0);assert.equal(pass.wrong,2);assert.equal((await data(p)).practice.totalIncorrect,initial.practice.totalIncorrect+2);
  await judge(env,p,'0');const z=await judge(env,p,'0');assert.equal(z.force,'final');assert.match(z.hint,/答えを求めよう/);
  const end=await judge(env,p,f.final);correct(end);assert.equal(end.force,null);assert.equal(end.wrong,4);assert.equal((await data(p)).practice.totalIncorrect,initial.practice.totalIncorrect+4);
 });
 await run('B21','★・☆・再挑戦（旧B18）',async p=>{
  const {q,f,i}=await setup(env,p,2);incorrect(await judge(env,p,'0'),1);
  const z=await judge(env,p,f.final);correct(z);assert.equal(z.wrong,1);
  await tap(env,p,'#backControlButton');const cell='#selectionGrid .selection-item[data-index="'+i+'"]';
  assert.equal(await p.locator(cell+' .selection-item-star').innerText(),'☆');await tap(env,p,cell);
  assert.equal(await p.locator('#judgeDerivationButton').innerText(),'再挑戦');await tap(env,p,'#judgeDerivationButton');
  correct(await judge(env,p,f.final));await tap(env,p,'#backControlButton');assert.equal(await p.locator(cell+' .selection-item-star').innerText(),'★');
 });
 await run('B22','100問完了・次ステージ・閲覧専用・完了日（旧B19・20）',async p=>{
  const {f}=await setup(env,p,1,(_,i)=>i===99);accepted(await judge(env,p,f.third),3);correct(await judge(env,p,f.final));
  const before=await data(p),complete=before.round.roundRecords.find(x=>x.roundNumber===1);
  assert.ok(complete?.completedAt);assert.equal(complete.noMissClearCount,100);
  await tap(env,p,'#backControlButton');await tap(env,p,'#selectionNext');
  await tap(env,p,'#stageAdvanceDialog button');await p.waitForFunction(()=>document.getElementById('selectionPage').textContent==='ステージ2');
  const after=await data(p);assert.equal(after.round.currentRound.roundNumber,2);assert.equal(after.round.currentRound.questionOrder.length,100);
  assert.equal(after.round.roundRecords.find(x=>x.roundNumber===1).completedAt,complete.completedAt);
  await tap(env,p,'#selectionPrev');assert.equal(await p.locator('#selectionGrid .selection-item:disabled').count(),100);
  await tap(env,p,'#selectionBack');await tap(env,p,'[data-menu="学習記録"]');
  assert.match(await p.locator('#recordRoundHistory').innerText(),/ステージ1/);
  assert.match(await p.locator('#recordRoundHistory').innerText(),/完了日/);
 });
 await run('B23','保存・再読込・記録復元（旧B21）',async p=>{
  const {f,i}=await setup(env,p,1);accepted(await judge(env,p,f.third),3);correct(await judge(env,p,f.final));const before=await data(p);
  await p.reload({waitUntil:'domcontentloaded'});await p.waitForFunction(()=>window.__b539);
  assert.deepEqual(await data(p),before);
  await tap(env,p,'[data-menu="問題演習"]');const cell='#selectionGrid .selection-item[data-index="'+i+'"]';
  assert.equal(await p.locator(cell+' .selection-item-star').innerText(),'★');
  await tap(env,p,cell);const z=await snap(p);assert.equal(z.locked,true);assert.deepEqual(z.notebook,before.round.currentRound.progress[before.round.currentRound.questionOrder[i]].notebookEntries);
 });
}
