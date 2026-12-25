import {chromium,webkit} from 'playwright';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
const base=(process.env.BASE_URL||'http://127.0.0.1:4173').replace(/\/$/,'');
const output=process.env.MATHLAB_ARTIFACT_DIR||'artifacts/mathjax-startup-race';
const engine=process.env.MATHLAB_ENGINE||'chromium',device=process.env.MATHLAB_DEVICE||'desktop',tablet=device==='tablet';
assert.ok(['chromium','webkit'].includes(engine));assert.ok(['desktop','tablet'].includes(device));
fs.mkdirSync(output,{recursive:true});
const browser=await (engine==='webkit'?webkit:chromium).launch({headless:true,...(engine==='chromium'&&process.env.CHROMIUM_EXECUTABLE?{executablePath:process.env.CHROMIUM_EXECUTABLE,args:['--no-sandbox']}: {})});
const hash=x=>crypto.createHash('sha256').update(x).digest('hex');
const source=fs.readFileSync(new URL('../mathlab/mathlab.html',import.meta.url),'utf8');
const report={engine,device,sourceSHA256:hash(source),servedSHA256:null,delay:{requested:false,released:false,fulfilled:false},checks:[],pageErrors:[],consoleErrors:[]};
const bridge=`
(()=>{
 let startupState='not-observed',lastPromise=null;
 const errors=[];
 function collect(root){
   if(root.nodeType!==1)return;
   const list=[...(root.matches?.('mjx-merror,[data-mml-node="merror"]')?[root]:[]),...root.querySelectorAll('mjx-merror,[data-mml-node="merror"]')];
   for(const x of list){
     if(errors.some(e=>e.element===x))continue;
     const r=x.getBoundingClientRect();
     errors.push({element:x,text:x.textContent,title:x.getAttribute('title'),width:r.width,height:r.height,time:performance.now()});
   }
 }
 const observer=new MutationObserver(records=>{for(const record of records){for(const node of record.addedNodes)collect(node);collect(record.target);}});
 observer.observe(document.documentElement,{subtree:true,childList:true});collect(document.documentElement);
 function observeStartup(){const p=window.MathJax?.startup?.promise;if(p&&p!==lastPromise){lastPromise=p;startupState='pending';p.then(()=>startupState='resolved',()=>startupState='rejected');}}
 setInterval(observeStartup,20);observeStartup();
 window.__startupRaceSnapshot=()=>{
   observeStartup();collect(document.documentElement);
   const ed=document.getElementById('answerEditor'),c=ed.querySelector('mjx-container'),r=c?.getBoundingClientRect(),glyphs=[...ed.querySelectorAll('mjx-container mjx-c')].map(n=>({className:n.getAttribute('class'),color:getComputedStyle(n).color,width:n.getBoundingClientRect().width,height:n.getBoundingClientRect().height}));
   return {now:Date.now(),startupState,mathjaxVersion:window.MathJax?.version??null,
     input:getMaterialAnswerText(),path:mathInputState.path.slice(),active:document.activeElement?.id,side:mathInputState.activeSide,
     question:materialQuestion,notes:derivationNotebookEntries.length,answers:JSON.parse(JSON.stringify(examRuntime.answers)),
     runtime:{active:examRuntime.active,finished:examRuntime.finished,index:examRuntime.index,startedAt:examRuntime.startedAt,deadline:examRuntime.deadline,rowDeadline:examRuntime.rowDeadline,correctCount:examRuntime.correctCount,incorrectCount:examRuntime.incorrectCount,rowTimeoutCount:examRuntime.rowTimeoutCount},
     timers:{overall:document.getElementById('examElapsedDisplay').textContent,row:document.getElementById('rowTimerDisplay').textContent,lp:document.getElementById('examLP').getAttribute('aria-label'),tp:document.getElementById('examTP').getAttribute('aria-label')},
     raw:localStorage.getItem('mathlab_test_112102'),container:c?{width:r.width,height:r.height,visibility:getComputedStyle(c).visibility,display:getComputedStyle(c).display,glyphs}:null,
     texErrors:errors.map(({element,...e})=>e)};
 };
})();
`;
let context,p,releaseGate;const gate=new Promise(resolve=>releaseGate=resolve);
let timeout,phase='setup';
const release=()=>{if(report.delay.released)return;report.delay.released=true;report.delay.releasedAt=Date.now();releaseGate();};
try{
 context=await browser.newContext({viewport:tablet?{width:960,height:640}:{width:1200,height:800},hasTouch:tablet,isMobile:tablet,deviceScaleFactor:1});
 p=await context.newPage();p.setDefaultTimeout(12000);
 p.on('pageerror',e=>report.pageErrors.push(String(e.stack||e)));
 p.on('console',m=>{if(m.type()==='error')report.consoleErrors.push(m.text());});
 await context.addInitScript(()=>localStorage.setItem('mathlab_number','9999'));
 await p.route('**/mathlab/mathlab.html?*',async route=>{
   const response=await route.fetch(),html=await response.text(),marker='})().catch(error=>{',i=html.lastIndexOf(marker);
   report.servedSHA256=hash(html);assert.equal(html,source);assert.ok(i>0&&html.indexOf(marker)===i);
   await route.fulfill({response,body:html.slice(0,i)+bridge+html.slice(i)});
 });
 await p.route(/\/input\/tex\/extensions\/color\.js(?:\?.*)?$/,async route=>{
   report.delay.requested=true;report.delay.requestedAt=Date.now();report.delay.url=route.request().url();
   try{
     const response=await route.fetch(),body=await response.body();report.delay.httpStatus=response.status();report.delay.responseSHA256=hash(body);report.delay.responseBytes=body.length;
     // Real response, intentionally withheld; no replacement code or fake parser.
     await gate;await route.fulfill({response,body});report.delay.fulfilled=true;report.delay.fulfilledAt=Date.now();
   }catch(e){report.delay.error=String(e);}
 });
 const snap=()=>p.evaluate(()=>window.__startupRaceSnapshot());
 const mark=async label=>{const s=await snap();report.checks.push({label,at:Date.now(),...s});return s;};
 const click=l=>tablet?l.tap():l.click();
 // Safety release prevents a hung test from stranding route handlers. It is NOT a pass:
 // the before-release assertions below fail if this fires before exam input.
 timeout=setTimeout(()=>{report.delay.safetyRelease=true;release();},20000);
 phase='navigation';
 await p.goto(base+'/mathlab/mathlab.html?material=112102',{waitUntil:'commit'});
 await p.waitForFunction(()=>typeof window.__startupRaceSnapshot==='function'&&!document.getElementById('stage').inert,{}, {timeout:15000});
 const initial=await mark('app available before color response released');
 assert.equal(report.delay.released,false);assert.notEqual(initial.startupState,'resolved');
 phase='exam-entry';
 await click(p.locator('[data-menu="検定に挑戦"]'));
 const entry=await mark('exam entry');
 assert.equal(entry.runtime.active,false);assert.equal(entry.input,'');assert.equal(entry.timers.overall,'5:00');assert.equal(entry.timers.row,'30.0');
 phase='exam-start-before-color';
 await p.keyboard.press('Enter');
 await p.waitForFunction(()=>window.__startupRaceSnapshot().runtime.active);
 const started=await mark('exam started while startup incomplete');
 assert.equal(report.delay.released,false);assert.notEqual(started.startupState,'resolved');assert.equal(started.active,'answerEditor');assert.equal(started.runtime.index,0);
 assert.ok(started.runtime.startedAt>0);assert.equal(started.runtime.deadline-started.runtime.startedAt,300000);assert.ok(started.runtime.rowDeadline>=started.runtime.startedAt+30000&&started.runtime.rowDeadline<=started.now+30000&&started.runtime.rowDeadline>started.now);
 assert.equal(started.timers.lp,'LP 残り5');assert.equal(started.timers.tp,'TP 残り2');
 phase='rapid-input-before-color';
 for(const k of ['1','2','+','3'])await p.keyboard.press(k);
 const before=await mark('rapid keys before startup');
 assert.equal(before.input,'12+3');assert.deepEqual(before.path,[4]);assert.equal(before.active,'answerEditor');
 assert.equal(before.startupState==='resolved',false);assert.equal(report.delay.released,false);
 assert.deepEqual(before.runtime,started.runtime);assert.deepEqual(before.answers,started.answers);assert.equal(before.raw,started.raw);assert.equal(before.notes,started.notes);
 // The request itself is required to have occurred, but we only wait for that
 // AFTER proving exam startup and real keyboard input do not wait for color.
 const until=Date.now()+3000;
 while(!report.delay.requested&&Date.now()<until)await new Promise(r=>setTimeout(r,25));
 assert.equal(report.delay.requested,true,'actual color.js request observed');
 assert.equal(report.delay.released,false);clearTimeout(timeout);release();
 phase='startup-completion-and-visible-math';
 await p.waitForFunction(()=>{const s=window.__startupRaceSnapshot();return s.startupState==='resolved'&&s.container?.width>0&&s.container?.height>0&&s.container.glyphs.length>=5;},{},{timeout:15000});
 const after=await mark('startup complete: existing input rendered');
 assert.equal(report.delay.fulfilled,true);assert.equal(report.delay.httpStatus,200);assert.ok(report.delay.responseBytes>0);assert.equal(after.input,'12+3');assert.deepEqual(after.path,[4]);assert.equal(after.active,'answerEditor');
 assert.deepEqual(after.runtime,started.runtime);assert.deepEqual(after.answers,started.answers);assert.equal(after.raw,started.raw);assert.equal(after.notes,started.notes);
 assert.equal(after.texErrors.length,0,'all observed TeX errors, including width zero');
 function assertGlyphs(snapshot,expected){
   const c=snapshot.container;assert.ok(c&&c.width>0&&c.height>0);assert.notEqual(c.visibility,'hidden');
   const keys=c.glyphs.map(g=>g.className?.match(/(?:^|\s)mjx-c([0-9A-Fa-f]+)(?:\s|$)/)?.[1]?.toUpperCase());
   const cursor=c.glyphs.find((g,i)=>['7C','2223','2758'].includes(keys[i]));
   assert.ok(cursor,'rendered cursor glyph');assert.match(cursor.color,/^rgb\(37,\s*99,\s*235\)$/,'cursor remains exact #2563eb');
   assert.ok(cursor.height>0&&cursor.width>0,'cursor has visible geometry');
   assert.deepEqual(keys.filter(x=>!['7C','2223','2758'].includes(x)),[...expected].map(x=>x.codePointAt(0).toString(16).toUpperCase()),'visible formula reflects latest real keys');
 }
 assertGlyphs(after,'12+3');
 phase='rapid-input-after-color';
 for(const k of ['4','ArrowLeft','Backspace','ArrowRight'])await p.keyboard.press(k);
 await p.waitForFunction(()=>{const s=window.__startupRaceSnapshot();const keys=s.container?.glyphs.map(g=>g.className).join(' ')??'';return s.input==='12+4'&&s.container?.width>0&&/mjx-c34(?:\s|$)/.test(keys)&&!/mjx-c33(?:\s|$)/.test(keys);},{},{timeout:10000});
 const final=await mark('rapid keys and cursor/delete after startup');
 assert.equal(final.input,'12+4');assert.deepEqual(final.path,[4]);assert.equal(final.active,'answerEditor');assertGlyphs(final,'12+4');
 assert.deepEqual(final.runtime,started.runtime);assert.deepEqual(final.answers,started.answers);assert.equal(final.raw,started.raw);assert.equal(final.notes,started.notes);assert.equal(final.texErrors.length,0);
 assert.equal(final.timers.lp,started.timers.lp);assert.equal(final.timers.tp,started.timers.tp);
 assert.equal(final.runtime.deadline,started.runtime.deadline);assert.equal(final.runtime.rowDeadline,started.runtime.rowDeadline);
 // The timers run in real time: they must not restart, pause, or falsely finish.
 const seconds=s=>{const [m,n]=s.split(':').map(Number);return m*60+n;};
 assert.ok(seconds(final.timers.overall)<=seconds(started.timers.overall));assert.ok(Number(final.timers.row)<=Number(started.timers.row));
 assert.deepEqual(report.pageErrors,[]);
 await p.screenshot({path:path.join(output,'mathjax-startup-race-'+engine+'-'+device+'.png')});
 report.status='PASS';
}catch(e){
 report.status='FAIL';report.failedPhase=phase;report.error=String(e.stack||e);
 if(p){try{report.lastSnapshot=await p.evaluate(()=>window.__startupRaceSnapshot?.());}catch{}await p.screenshot({path:path.join(output,'mathjax-startup-race-'+engine+'-'+device+'-FAIL.png')}).catch(()=>{});}
}finally{
 clearTimeout(timeout);release();
 await context?.close();await browser.close();
 fs.writeFileSync(path.join(output,'mathjax-startup-race-results.json'),JSON.stringify(report,null,2));
 console.log('STARTUP RACE',engine,device,report.status,report.failedPhase??'',report.error??'');
 if(report.status!=='PASS')process.exitCode=1;
}
