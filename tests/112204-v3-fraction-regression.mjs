import {chromium,webkit} from 'playwright';
import assert from 'node:assert/strict';import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';
const BASE=(process.env.BASE_URL||'http://127.0.0.1:4173').replace(/\/$/,'');
const ENGINE=process.env.MATHLAB_ENGINE||process.env.BROWSER_ENGINE||process.env.MATHLAB_BROWSER||'chromium',DEVICE=process.env.MATHLAB_DEVICE||'pc';
const VIEW=DEVICE==='tablet'?{width:1024,height:768}:{width:1280,height:800};
const OUT=process.env.MATHLAB_ARTIFACT_DIR||'artifacts/fraction-v544';fs.mkdirSync(OUT,{recursive:true});
const browser=await ({chromium,webkit}[ENGINE]).launch({headless:true,...(ENGINE==='chromium'&&process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']}:{} )});
const results=[],errors=[],K='mathlab_test_112204';
const L=(p,id)=>p.locator('#'+id),snap=p=>p.evaluate(()=>window.__fractionProbe()),norm=s=>String(s).replace(/×/g,'*');
const snapState=p=>p.evaluate(()=>window.__fractionProbe()),key=(p,k)=>{const l=p.locator('#practiceScreen [data-math-key='+JSON.stringify(k)+']');return DEVICE==='tablet'?l.tap():l.click();};
const examples=[
 ['5/8','(8)/(5)'],['5*9/8*7','(8*7)/(5*9)'],['(5*9)/8*7','(8*7)/(5*9)'],['-5*9/8*7','-(8*7)/(5*9)'],['(-5*9)/8*7','(8*7)/(-5*9)'],['-(5*9)/8*7','-(8*7)/(5*9)'],
 ['2+5/8','2+(8)/(5)'],['2-5/8','2-(8)/(5)'],['(2+5)/8','(8)/(2+5)'],['2*5/8','(8)/(2*5)'],['2*(5)/8','2*(8)/(5)'],
 ['5*(9+2)/8','5*(8)/(9+2)'],['(5*(9+2))/8','(8)/(5*(9+2))'],['((5+9)*2)/8','(8)/((5+9)*2)'],['(5+9)*2/8','(8)/((5+9)*2)'],
 ['(5/8→)','((8)/(5))'],['5/8→*9/7','(8)/(5)*(7)/(9)'],['5/8→+9/7','(8)/(5)+(7)/(9)'],['5/8→-9/7','(8)/(5)-(7)/(9)'],['5/8→*9*2/7','(8)/(5)*(7)/(9*2)']
];
const focus=p=>L(p,'answerEditor').focus();
async function send(p,s,mode='keyboard'){
 if(mode==='keyboard'){await focus(p);for(const c of s){if(c==='→')await p.keyboard.press('ArrowRight');else if(c==='←')await p.keyboard.press('ArrowLeft');else if(c==='↑')await p.keyboard.press('ArrowUp');else if(c==='↓')await p.keyboard.press('ArrowDown');else if(c==='/')await p.keyboard.press('/');else await p.keyboard.type(c);}}
 else for(const c of s)await key(p,{'/':'frac','→':'right','←':'left'}[c]||c);
}
async function clear(p){if((await L(p,'backControlButton').innerText()).trim()==='全消去')await L(p,'backControlButton').click();assert.equal((await snap(p)).input,'');}
async function type(p,s,mode='keyboard'){await clear(p);await send(p,s,mode);}
async function inputIs(p,s){const q=await snap(p);assert.equal(norm(q.input),s);return q;}
async function check(name,p,fn,screenshot=false){try{await fn();results.push({id:name,pass:true});console.log('PASS',name);if(screenshot)await p.screenshot({path:path.join(OUT,name+'.png')});}catch(e){results.push({id:name,pass:false,error:String(e.stack||e),state:await snap(p).catch(()=>null)});console.error('FAIL',name,e.message);await p.screenshot({path:path.join(OUT,name+'-FAIL.png')}).catch(()=>{});}}
async function open(id='112204',index=0){
 const c=await browser.newContext({viewport:VIEW,...(DEVICE==='tablet'?{hasTouch:true}:{} )}),p=await c.newPage();p.setDefaultTimeout(20000);p.on('pageerror',e=>errors.push({id,error:String(e)}));
 await c.addInitScript(()=>{localStorage.setItem('mathlab_number','9999');localStorage.setItem('mathlab_nickname','Browser fraction');});
 if(id==='112204')await p.route('**/mathlab/112204_mathlab.js?*',async r=>{const res=await r.fetch(),src=await res.text();assert.equal(crypto.createHash('sha1').update('blob '+Buffer.byteLength(src)+'\0').update(src).digest('hex'),crypto.createHash('sha1').update('blob '+fs.statSync(new URL('../mathlab/112204_mathlab.js',import.meta.url)).size+'\0').update(fs.readFileSync(new URL('../mathlab/112204_mathlab.js',import.meta.url))).digest('hex'));await r.fulfill({response:res,body:src});});
 await p.route('**/mathlab/mathlab.html?*',async r=>{const res=await r.fetch(),src=await res.text();assert.equal(src,fs.readFileSync(new URL('../mathlab/mathlab.html',import.meta.url),'utf8'));assert.equal(crypto.createHash('sha1').update('blob '+Buffer.byteLength(src)+'\0').update(src).digest('hex'),crypto.createHash('sha1').update('blob '+fs.statSync(new URL('../mathlab/mathlab.html',import.meta.url)).size+'\0').update(fs.readFileSync(new URL('../mathlab/mathlab.html',import.meta.url))).digest('hex'));
 const mark="accessStage.inert=false;accessStage.style.visibility='visible';",i=src.lastIndexOf(mark);assert(i>=0);
 const hook=`window.__fractionProbe=()=>JSON.parse(JSON.stringify({input:getMaterialAnswerText(),root:mathInputState.root,path:mathInputState.path,tex:mathListToTex(mathInputState.root),nodes:countMathNodes(mathInputState.root),notes:derivationNotebookEntries,history:answerHistory,accepted:acceptedStageSteps,reached:reachedStage,force:forceTarget,wrong:materialIncorrectCount,stageWrong:stageIncorrectCount,locked:materialQuestionLocked,q:materialQuestion,raw:localStorage.getItem(MATERIAL_DATA_KEY),focused:document.activeElement?.id,restore:mathInputState.root.map(n=>n.type==='frac'?!!n.restoreParens:null)}));\n`;
 await r.fulfill({response:res,body:src.slice(0,i)+hook+src.slice(i)});});
 await p.goto(BASE+'/mathlab/mathlab.html?material='+id,{waitUntil:'domcontentloaded'});
 await p.waitForFunction(()=>typeof window.__fractionProbe==='function'&&!document.getElementById('stage').inert,{},{timeout:60000});
 if(index>0)await p.evaluate(i=>{const k='mathlab_test_112204',d=JSON.parse(localStorage.getItem(k)),r=d.round.currentRound;for(const id of r.questionOrder.slice(0,i)){r.progress[id]={isCleared:true,latestClearNoMiss:true,hasFirstAttemptMistake:false};d.practice.problems['1:'+id]={status:'noMissClear'};}r.noMissClearCount=i;localStorage.setItem(k,JSON.stringify(d));},index);await p.locator('[data-menu="問題演習"]').click();await p.locator('#selectionGrid [data-index="'+index+'"]').click();await L(p,'answerEditor').waitFor();return {c,p};
}
let active;
try{
 active=await open();const p=active.p;
 for(const mode of ['keyboard','keypad'])for(let i=0;i<examples.length;i++){const [keys,expected]=examples[i];await check('F'+String(i+1).padStart(2,'0')+'-'+mode,p,async()=>{await type(p,keys,mode);const s=await inputIs(p,expected);assert.equal(s.focused,'answerEditor');assert(s.root.some(x=>x.type==='frac'));assert.match(s.tex,/\\dfrac/);await p.waitForFunction(({tex,count})=>{const el=document.getElementById('answerEditor'),items=window.MathJax?.startup?.document?.getMathItemsWithin?.([el]),rendered=items&&Array.from(items).at(-1)?.math;return typeof rendered==='string'&&rendered.replace(/\\color\{#2563eb\}\{\\vert\}/g,'')===tex&&el.querySelectorAll('mjx-mfrac').length===count;},{tex:s.tex,count:s.root.filter(x=>x.type==='frac').length},{timeout:15000});},[1,4,11,12,19].includes(i));}
 await check('mixed-redraw-focus',p,async()=>{await type(p,'5*9','keyboard');await key(p,'frac');await p.waitForFunction(()=>!!window.MathJax?.startup?.document,{},{timeout:30000});await p.evaluate(async()=>{await MathJax.startup.promise;await MathJax.typesetPromise([document.getElementById('answerEditor')]);});assert.equal((await snap(p)).focused,'answerEditor');for(const c of '8*7')await p.keyboard.type(c);assert.equal((await snap(p)).focused,'answerEditor');await inputIs(p,'(8*7)/(5*9)');assert(await p.locator('#answerEditor mjx-container').count()>0);},true);
 await check('cursor-left-right-vertical',p,async()=>{await type(p,'59/87');assert.deepEqual((await snap(p)).path,[0,'num',2]);await send(p,'←←←');assert.deepEqual((await snap(p)).path,[0,'den',2]);await send(p,'→');assert.deepEqual((await snap(p)).path,[0,'num',0]);await send(p,'→→→');assert.deepEqual((await snap(p)).path,[1]);await send(p,'←');assert.deepEqual((await snap(p)).path,[0,'num',2]);await send(p,'↓');assert.deepEqual((await snap(p)).path,[0,'den',2]);await send(p,'↑');assert.deepEqual((await snap(p)).path,[0,'num',2]);await type(p,'5/87');await send(p,'↓');assert.deepEqual((await snap(p)).path,[0,'den',1]);await send(p,'↑');assert.deepEqual((await snap(p)).path,[0,'num',1]);await send(p,'→→');assert.deepEqual((await snap(p)).path,[1]);await send(p,'↓');assert.deepEqual((await snap(p)).path,[0,'den',0]);},true);
 await check('delete-backspace-forward-keypad-clear',p,async()=>{await type(p,'59/87');const n=(await snap(p)).notes;await p.keyboard.press('Backspace');await inputIs(p,'(8)/(59)');await send(p,'←');await p.keyboard.press('Delete');await inputIs(p,'()/(59)');await send(p,'7');await L(p,'stepControlButton').click();await inputIs(p,'()/(59)');await clear(p);assert.deepEqual((await snap(p)).notes,n);});
 for(const [input,restored] of [['59/','59'],['(59)/','(59)'],['(-59)/','(-59)'],['-(59)/','-(59)'],['(5*(9+2))/','(5*(9+2))']])await check('restore-'+results.length,p,async()=>{await type(p,input);const before=await snap(p);await p.keyboard.press('Backspace');const after=await inputIs(p,restored);assert.deepEqual(after.notes,before.notes);assert.equal(after.raw,before.raw);assert.equal(after.root.some(x=>x.type==='frac'),false);},true);
 for(const [input,mode] of [['','keyboard'],['2+','keyboard'],['2*','keypad'],['2-','keyboard'],['()','keyboard'],['(5/8→)','keyboard'],['(5+2*)','keyboard'],['5/8','keyboard'],['5/8→','keyboard']])await check('invalid-'+results.length,p,async()=>{await type(p,input,mode);const before=await snapState(p);await send(p,'/',mode);const after=await snapState(p);assert.deepEqual(after,before);});
 await check('restore-after-deleting-numerator',p,async()=>{await type(p,'(5*9)/8');await p.keyboard.press('Backspace');await inputIs(p,'()/(5*9)');await L(p,'stepControlButton').click();const x=await inputIs(p,'(5*9)');assert.deepEqual(x.path,[5]);},true);
 await check('cursor-mid-expression',p,async()=>{await type(p,'2+5+7');await send(p,'←←');await send(p,'/8→');await inputIs(p,'2+(8)/(5)+7');});
 await check('unclosed-parenthesis',p,async()=>{await type(p,'(5/8');const s=await inputIs(p,'((8)/(5)');assert.equal(s.root[0].value,'(');assert.equal(s.root[1].type,'frac');});
 await check('cap35',p,async()=>{await type(p,'1'.repeat(35));const s=await snap(p);assert.equal(s.nodes,35);await send(p,'9/');assert.deepEqual(await snap(p),s);await type(p,'('+ '1'.repeat(33)+')');assert.equal((await snap(p)).nodes,35);await send(p,'/8');assert.equal((await snap(p)).nodes,35);const t=await snap(p);await send(p,'9');assert.deepEqual(await snap(p),t);});
 await check('S1-real-literal-and-products',p,async()=>{const q=(await snap(p)).q;assert.equal(q.problemNumber,1);assert.deepEqual(q.terms,[[9,8],[1,5]]);await type(p,'59/87');await inputIs(p,'(87)/(59)');await L(p,'judgeDerivationButton').click();let s=await snap(p);assert.equal(s.wrong,1);assert.equal(s.notes.at(-1).correct,false);await type(p,'8*5/9*1');await L(p,'judgeDerivationButton').click();s=await snap(p);assert.equal(s.reached,3);assert.equal(s.notes.at(-1).correct,true);assert.equal(s.accepted.at(-1).stage,3);await type(p,'40/9');await L(p,'judgeDerivationButton').click();assert.equal((await snap(p)).locked,true);},true);
 await active.c.close();active=null;
 // Independent fresh browser for actual stage2 sign, pending and force state.
 active=await open('112204',40);const q=active.p;
 await check('S1-sign-pending-force',q,async()=>{const prob=(await snap(q)).q;const fin=prob.answer.includes('/')?prob.answer.replace(/^(-?)\((\d+)\)\/\((\d+)\)$/,'$1$3/$2'):prob.answer;const third=(prob.sign<0?'-':'')+'('+prob.den.join('*')+')/'+prob.num.join('*');const pos=prob.inverseFactors.map(([n,d])=>d===1?String(Math.abs(n)):'('+d+')/'+Math.abs(n)+'→').join('*');const second=(prob.sign<0?'-':'+')+'('+pos+')';await type(q,fin);const a=await snap(q);await L(q,'judgeDerivationButton').click();const b=await snap(q);assert.deepEqual(b.notes,a.notes);assert.equal(b.raw,a.raw);assert.equal(b.reached,0);assert.equal(b.wrong,0);
 await type(q,'999');await L(q,'judgeDerivationButton').click();await L(q,'judgeDerivationButton').click();assert.equal((await snap(q)).force,3);
 await type(q,second);await L(q,'judgeDerivationButton').click();let s=await snap(q);assert.equal(s.accepted.at(-1).stage,2);assert.equal(s.force,3);
 await type(q,third);await L(q,'judgeDerivationButton').click();s=await snap(q);assert.equal(s.reached,3);assert.equal(s.force,null);await type(q,fin);await L(q,'judgeDerivationButton').click();assert.equal((await snap(q)).locked,true);},true);
 await active.c.close();active=null;
 active=await open();const r=active.p;
 await check('S1-real-reduction',r,async()=>{
  const third=q=>(q.sign<0?'-':'')+'('+q.den.join('*')+')/'+q.num.join('*');
  const final=q=>{if(!q.answer.includes('/'))return q.answer;const m=q.answer.match(/^(-?)\((\d+)\)\/\((\d+)\)$/);assert(m);return m[1]+m[3]+'/'+m[2];};
  let q=(await snap(r)).q;
  for(let i=0;i<20&&!q.reduction;i++){await type(r,third(q));await L(r,'judgeDerivationButton').click();assert.equal((await snap(r)).reached,3);await type(r,final(q));await L(r,'judgeDerivationButton').click();assert.equal((await snap(r)).locked,true);await r.keyboard.press('Enter');q=(await snap(r)).q;}
  assert(q.reduction,'no actual reducible generated problem found');await type(r,third(q));await L(r,'judgeDerivationButton').click();assert.equal((await snap(r)).reached,3);
  const n=q.num.slice(),d=q.den.slice(),gcd=(a,b)=>{while(b)[a,b]=[b,a%b];return a;};let done=false;
  for(let i=0;i<n.length&&!done;i++)for(let j=0;j<d.length&&!done;j++){const g=gcd(n[i],d[j]);if(g>1){n[i]/=g;d[j]/=g;done=true;}}
  assert(done);await type(r,(q.sign<0?'-':'')+'('+d.join('*')+')/'+n.join('*'));await L(r,'judgeDerivationButton').click();let s=await snap(r);assert.equal(s.reached,4);assert.equal(s.accepted.at(-1).stage,4);assert.equal(s.notes.at(-1).correct,true);
  await type(r,final(q));await L(r,'judgeDerivationButton').click();assert.equal((await snap(r)).locked,true);},true);
 await active.c.close();active=null;
 // Independent fresh runs for exactly the same stage3 and final answer, with and without restore metadata.
 const saveComparisons=[];
 for(const [kind,stage3,final] of [['unwrapped','8*5/9*1','40/9'],['wrapped','(8*5)/9*1','(40)/9']]){
  active=await open();const t=active.p;
  await check('restore-metadata-'+kind,t,async()=>{
   await type(t,stage3);let a=await inputIs(t,'(9*1)/(8*5)');assert.equal(a.restore[0],kind==='wrapped');const before=a.raw;
   assert(!JSON.stringify(a.root).includes('restoreParens'));await L(t,'judgeDerivationButton').click();a=await snap(t);assert.equal(a.reached,3);assert.equal(a.raw,before);
   await type(t,final);a=await inputIs(t,'(9)/(40)');assert.equal(a.restore[0],kind==='wrapped');await L(t,'judgeDerivationButton').click();const b=await snap(t);assert.equal(b.locked,true);assert(!b.raw.includes('restoreParens'));const d=JSON.parse(b.raw);
   saveComparisons.push({history:b.history,accepted:b.accepted,notes:b.notes,progress:d.round.currentRound.progress.q001,problem:d.practice.problems['1:q001'],correct:d.practice.totalCorrect,incorrect:d.practice.totalIncorrect});
  },true);await active.c.close();active=null;
 }
 active=await open();
 await check('restore-metadata-equivalent-judgment-and-save',active.p,async()=>{assert.equal(saveComparisons.length,2);assert.deepEqual(saveComparisons[0],saveComparisons[1]);},true);
 await active.c.close();active=null;
 for(const id of ['112101','112102','112103','112201']){active=await open(id);await check('disabled-fraction-'+id,active.p,async()=>{await type(active.p,'59');const before=await snap(active.p);await send(active.p,'/');assert.deepEqual(await snap(active.p),before);assert.equal(await active.p.locator('[data-math-key="frac"]').getAttribute('aria-disabled'),'true');await active.p.locator('[data-math-key="frac"]').dispatchEvent('click');assert.deepEqual(await snap(active.p),before);});await active.c.close();active=null;}
}finally{if(active)await active.c.close();await browser.close();fs.writeFileSync(path.join(OUT,'fraction-results.json'),JSON.stringify({engine:ENGINE,device:DEVICE,viewport:VIEW,results,errors,passed:results.filter(r=>r.pass).length,failed:results.filter(r=>!r.pass).length},null,2));console.log('TOTAL',results.filter(r=>r.pass).length,'/',results.length);if(results.some(r=>!r.pass)||errors.length)process.exitCode=1;}
