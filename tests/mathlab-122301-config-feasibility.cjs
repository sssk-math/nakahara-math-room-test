#!/usr/bin/env node
'use strict';
/* Browser integration with actual common HTML, storage, judgment, Worker, and
 * synthetic 122301 route only; no new production material file or registration. */
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),assert=require('node:assert/strict'),crypto=require('node:crypto'),pw=require('playwright');
const root=path.resolve(__dirname,'../mathlab'),fixture=fs.readFileSync(path.join(__dirname,'fixtures/mathlab-122301-config-feasibility-material.js'),'utf8');
const cli=process.argv.slice(2),arg=(n,d)=>cli.includes(n)?cli[cli.indexOf(n)+1]:d,engine=arg('--browser','chromium'),output=arg('--json',null),exe=arg('--executable',undefined);
const report={scope:'Actual common HTML/MathJax/Worker/Storage on localhost; test-only HTTP response modifies pending synthetic fixture access, not production catalog; real records and physical PC/iPad untouched',cases:[],engine,artifacts:{},fatal:null};
for(const n of fs.readdirSync(root))if(/^mathlab.*\.(js|html|css)$/.test(n)||n==='index.html')report.artifacts[n]=crypto.createHash('sha256').update(fs.readFileSync(path.join(root,n))).digest('hex');
report.artifacts.fixture=crypto.createHash('sha256').update(fixture).digest('hex');report.artifacts.suite=crypto.createHash('sha256').update(fs.readFileSync(__filename)).digest('hex');
let mathJaxDir;try{mathJaxDir=path.dirname(require.resolve('mathjax/es5/tex-chtml.js'))}catch{}
const MIMES={'.html':'text/html','.js':'application/javascript','.css':'text/css','.png':'image/png','.svg':'image/svg+xml','.woff':'font/woff'};
const server=http.createServer((req,res)=>{
 const url=new URL(req.url,'http://localhost'),m=url.pathname.match(/^\/fx\/([^/]+)\/(.+)$/);if(!m)return res.writeHead(404).end();
 const [,scene,name]=m;
 if(name==='blank.html'){res.setHeader('content-type','text/html');return res.end('<!doctype html><title>isolated peer</title>')}
 if(name==='122301_mathlab.js'){res.setHeader('content-type','application/javascript');return res.end('globalThis.__fixtureId="122301";globalThis.__fixtureScenario='+JSON.stringify(scene)+';'+fixture)}
 const file=path.resolve(root,name);if(!file.startsWith(root+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile())return res.writeHead(404).end();
 res.setHeader('content-type',MIMES[path.extname(file)]||'application/octet-stream');
 const raw=fs.readFileSync(file);
 if(name==='mathlab_engine.js'||name==='mathlab_access.js'){
  return res.end(patch(name,raw.toString()));
 }
 if(name==='mathlab_materials.js'&&scene!=='closed'){
  const s=raw.toString(),needle=/"id": "122301",\s*"formalName": "四則計算（総合）",\s*"buttonName": "四則計算（総合）",\s*"order": 10,\s*"status": "pending"/;
  if(!needle.test(s))return res.writeHead(500).end('synthetic catalog fixture expected old pending entry');
  return res.end(s.replace(needle,x=>x.replace('"pending"','"open"')));
 }
 if(name==='mathlab.html'){
 const h=patch(name,raw.toString()),needle='function getMaterialAnswerText()';
 if(!h.includes(needle))return res.writeHead(500).end('missing read-only probe target');
 return res.end(h.replace(needle,'window.__displayProbe=()=>({text:getMaterialAnswerText(),count:countMathNodes(mathInputSides.right.root),path:mathInputState.path,raw:mathInputSides.right.root,max:maxInputNodes()});'+needle));
 }
 return res.end(raw);
});

// The following are test-only HTTP response transformations; no repo product is changed.
// The same generic metadata validation would apply to all IDs; 64 is provisional.
const patches={};
function once(src,a,b){if(src.split(a).length!==2)throw Error('unexpected patch target '+a);return src.replace(a,b)}
function patch(name,source){
 let s=source;
 if(name==='mathlab_engine.js'){
   s=once(s,'!validPrerequisiteStages(m)||','!validPrerequisiteStages(m)||\n    (Object.hasOwn(m,"maxInputNodes")&&(!Number.isInteger(m.maxInputNodes)||m.maxInputNodes<35||m.maxInputNodes>64))||\n    (Object.hasOwn(m,"prerequisiteStarThreshold")&&(!Object.hasOwn(m,"prerequisiteStages")||!Number.isInteger(m.prerequisiteStarThreshold)||m.prerequisiteStarThreshold<1||m.prerequisiteStarThreshold>100))||');
   s=once(s,'m.learningClearRate!==expected.learningClearRate||','m.learningClearRate!==expected.learningClearRate||(m.maxInputNodes??35)!==(expected.maxInputNodes??35)||(m.prerequisiteStarThreshold??80)!==(expected.prerequisiteStarThreshold??80)||');
 }
 if(name==='mathlab_access.js'){
   s=once(s,'const projection=Object.freeze','if(own(m,"prerequisiteStarThreshold")&&(!own(m,"prerequisiteStages")||!Number.isInteger(m.prerequisiteStarThreshold)||m.prerequisiteStarThreshold<1||m.prerequisiteStarThreshold>100))throw Error("invalid provisional threshold");\n const projection=Object.freeze');
   s=once(s,'prerequisiteMaterials:Object.freeze([...m.prerequisiteMaterials]),','prerequisiteMaterials:Object.freeze([...m.prerequisiteMaterials]),...(own(m,"prerequisiteStarThreshold")?{prerequisiteStarThreshold:m.prerequisiteStarThreshold}:{}),');
   s=once(s,'Math.ceil(N*config.learningClearRate):80','Math.ceil(N*config.learningClearRate):(target.prerequisiteStarThreshold??80)');
 }
 if(name==='mathlab.html'){
   s=once(s,'const MAX_ANSWER_LENGTH=35;','function maxInputNodes(){const v=materialConfig?.maxInputNodes;return Number.isInteger(v)&&v>=35&&v<=64?v:35;}');
   s=s.replaceAll('MAX_ANSWER_LENGTH','maxInputNodes()');
 }
 patches[name]={original:crypto.createHash('sha256').update(source).digest('hex'),patched:crypto.createHash('sha256').update(s).digest('hex')};
 return s;
}
let browser,base;
async function tc(name,fn){let start=Date.now();try{const observed=await fn();report.cases.push({name,pass:true,ms:Date.now()-start,observed});console.log('PASS',name)}catch(e){report.cases.push({name,pass:false,ms:Date.now()-start,error:e.stack||String(e),diagnostics:e.diagnostics});console.error('FAIL',name,e.message)}}
const read=p=>p.evaluate(()=>localStorage.getItem('mathlab_test_122301'));
const waitState=(p,s)=>p.waitForFunction(s=>document.querySelector('#practiceScreen').dataset.examState===s,s,{timeout:15000});
const waitView=(p,s)=>p.waitForFunction(s=>document.querySelector('#stage').dataset.view===s,s,{timeout:15000});
async function isolated(scene,fn){
 const c=await browser.newContext({viewport:{width:1024,height:768},hasTouch:true});let p;
 try{
 await c.route('**/*',r=>{const u=r.request().url();if(u.startsWith(base))return r.continue();let prefix='https://cdn.jsdelivr.net/npm/mathjax@3/es5/';if(mathJaxDir&&u.startsWith(prefix)){const local=path.resolve(mathJaxDir,u.slice(prefix.length).split('?')[0]);if(local.startsWith(mathJaxDir+path.sep)&&fs.existsSync(local))return r.fulfill({path:local,headers:{'access-control-allow-origin':'*','content-type':MIMES[path.extname(local)]||'application/octet-stream'}})}return r.abort()});
 p=await c.newPage();p.setDefaultTimeout(15000);const diagnostics=[];p.on('pageerror',e=>diagnostics.push(e.stack||String(e)));
 await p.addInitScript(()=>{
 if(!sessionStorage.getItem('linear-fixture-init')){localStorage.setItem('mathlab_number','9999');localStorage.setItem('mathlab_nickname','synthetic isolated teacher');localStorage.setItem('mathlab_handedness','right');localStorage.setItem('mathlab_test_112101','SYNTHETIC_SENTINEL_DO_NOT_CHANGE');localStorage.setItem('mathlab_other_setting','SYNTHETIC_SETTING');sessionStorage.setItem('linear-fixture-init','1')}
 const Native=Worker;window.requests=[];window.responses=[];window.nativeErrors=[];window.Worker=class extends Native{postMessage(m,...a){requests.push(structuredClone(m));return super.postMessage(m,...a)}constructor(...a){super(...a);this.addEventListener('message',e=>responses.push(e.data));this.addEventListener('error',e=>nativeErrors.push(String(e.message)))}};
 });
 await p.goto(base+'/fx/'+scene+'/mathlab.html?material=122301',{waitUntil:'domcontentloaded'});
 if(scene!=='closed'){await p.waitForFunction(()=>document.querySelector('#stage')?.style.visibility==='visible',null,{timeout:20000});assert.equal(await p.evaluate(()=>MathLabMaterial.metadata.questionType),'linear')}
 return await fn(p,c,diagnostics);
 }catch(e){try{e.diagnostics=await p.evaluate(()=>({url:location.href,view:document.querySelector('#stage')?.dataset.view,exam:document.querySelector('#practiceScreen')?.dataset.examState,body:document.querySelector('#derivationHintBody')?.innerText,heading:document.querySelector('#derivationHintHeading')?.innerText,dialogs:[...document.querySelectorAll('dialog[open]')].map(d=>({id:d.id,text:d.innerText})),requests:window.requests,responses:window.responses?.map(r=>({token:r.token,ok:r.result?.ok,code:r.result?.code})),errors:window.nativeErrors}))}catch{}throw e}
 finally{await c.close()}
}

const L=require(path.join(root,'mathlab_linear.js'));
function keyPlan(nodes){const out=[];for(const n of nodes){if(n.type==='char')out.push(n.value==='×'?'*':n.value);else if(n.type==='frac'){out.push(...n.den.map(x=>x.value),'frac',...n.num.map(x=>x.value==='×'?'*':x.value),'right')}else throw Error('node')}return out}
const data=[
 ['three38','(108x+162)/(216)-(108x+144)/(216)+(120x+120)/(216)',true],
 ['three38','(108x+162-108x-144+120x+120)/(216)',true],
 ['three38','(5)/(9)x+(23)/(36)',true],
 ['three38','(20x+23)/(36)',true],
 ['three41','(-108x-108)/(486)+(-108x-162)/(486)-(-162x-243)/(486)',true],
 ['three41','-(108x+108)/(486)-(108x+162)/(486)+(162x+243)/(486)',true],
 ['three41','(-108x-108-108x-162+162x+243)/(486)',true],
 ['three41','-(1)/(9)x-(1)/(18)',true],
 ['three41','(-2x-1)/(18)',true],
 ['five','9×2x-8×3x+4x-3x+5',true],
 ['default-three41','(-108x-108)/(486)+(-108x-162)/(486)-(-162x-243)/(486)',false],
 ['three38','1'.repeat(65),false],
 ['default-three38','1'.repeat(36),false],
 ['three38','1'.repeat(64),true],
 ['default-three38','1'.repeat(35),true],
 ['three41','(-108x-108)/(486)+(-108x-162)/(486)-(-162x-243)/(486)',true,'touch']
];
function canon(nodes){return nodes.map(n=>n.type==='char'?n.value:'('+canon(n.num)+')/('+canon(n.den)+')').join('')}
function size(nodes){return nodes.reduce((n,q)=>n+1+(q.type==='frac'?size(q.num)+size(q.den):0),0)}
async function bounds(p){return p.evaluate(()=>{const r=e=>{if(!e)return null;const b=e.getBoundingClientRect();return {width:b.width,height:b.height,x:b.x,y:b.y,right:b.right,bottom:b.bottom,font:getComputedStyle(e).fontSize,scrollWidth:e.scrollWidth,clientWidth:e.clientWidth}};const inEl=document.querySelector('#answerEditor mjx-container'),boxes=[inEl,...inEl.querySelectorAll('mjx-math,mjx-mfrac,mjx-c,mjx-mo')].map(r).filter(v=>v.width&&v.height),extent={left:Math.min(...boxes.map(b=>b.x)),right:Math.max(...boxes.map(b=>b.right)),top:Math.min(...boxes.map(b=>b.y)),bottom:Math.max(...boxes.map(b=>b.bottom))};return {version:MathJax.version,question:r(document.querySelector('#practiceScreen .question-formula mjx-container')),questionBox:r(document.querySelector('#practiceScreen .question-formula-box')),input:r(inEl),inputBox:r(document.querySelector('#answerEditor')),extent}})}
(async()=>{
 try{
 await new Promise((r,j)=>server.listen(0,'127.0.0.1',r).once('error',j));base='http://127.0.0.1:'+server.address().port;
 browser=await pw[engine].launch({headless:true,...(engine==='chromium'?{args:['--no-sandbox']}:{}),...(exe?{executablePath:exe}:{})});report.browserVersion=browser.version();
 
 await tc('generic prerequisite threshold and old/default 14-material equivalence',()=>isolated('three38',async(p,c,errors)=>{
  const numeric=['112101','112102','112103','112104','112201','112202','112203','112204'],linear=['122101','122102','122103'];
  const defs=Object.fromEntries([...numeric,...linear].map(id=>[id,require(path.join(root,id+'_mathlab.js')).metadata]));
  const plan={'122201':{'122101':[1,2],'112204':[1]},'122202':{'122201':[1]},'122203':{'122202':[1],'122102':[1,2],'122103':[1]}};
  const template=defs['122103'];
  for(const [id,map] of Object.entries(plan))defs[id]={...template,materialId:id,materialName:'synthetic '+id,problemSetId:'synthetic-'+id,learningStageEnd:id==='122203'?2:1,prerequisiteMaterials:Object.keys(map),prerequisiteStages:map};
  const rawAccess=fs.readFileSync(path.join(root,'mathlab_access.js'),'utf8');
  const result=await p.evaluate(async ({defs,rawAccess})=>{
    const newAccess=window.MathLabAccess;new Function(rawAccess)();const oldAccess=window.MathLabAccess;window.MathLabAccess=newAccess;
    const t='122301',P={'122101':[1,2],'122102':[1,2],'122103':[1],'122201':[1],'122202':[1],'122203':[1,2]};
    const metadata={...MathLabMaterial.metadata,prerequisiteMaterials:Object.keys(P),prerequisiteStages:P,prerequisiteStarThreshold:100,maxInputNodes:64};
    defs[t]=metadata;
    const record=(stage,stars,clears=100)=>{const ids=Array.from({length:100},(_,i)=>''+(i+1));return {schemaVersion:2,round:{roundRecords:Array.from({length:stage-1},(_,i)=>({roundNumber:i+1,noMissClearCount:80,clearCount:20,completedAt:'2026-12-30T00:00:00Z'})),currentRound:{roundNumber:stage,questionOrder:ids,questions:Object.fromEntries(ids.map(x=>[x,{}])),progress:Object.fromEntries(ids.slice(0,clears).map((x,i)=>[x,{isCleared:true,hasFirstAttemptMistake:i>=stars,latestClearNoMiss:i<stars}]))}}}};
    const storage=(map,member='1101')=>({getItem:k=>k==='mathlab_number'?member:map[k.replace('mathlab_test_','')]===undefined?null:JSON.stringify(map[k.replace('mathlab_test_','')])});
    const load=async id=>({metadata:defs[id]});
    const all=Object.fromEntries(Object.entries(P).map(([id,st])=>[id,record(Math.max(...st),100)]));
    const cases=[];const add=(name,passed,observed)=>{cases.push({name,passed,observed});if(!passed)throw Error(name+' '+JSON.stringify(observed))};
    for(const count of [79,80,99,100]){
      const x={...all,'122201':record(1,count)},n=await newAccess.evaluate(t,{storage:storage(x),loader:load}),o=await oldAccess.evaluate(t,{storage:storage(x),loader:load});
      add('threshold '+count,n.allowed===(count===100)&&o.allowed===(count>=80)&&n.prerequisites.every(p=>p.stages.every(s=>s.requiredStarCount===100)),{n,o});
    }
    for(const [id,st] of Object.entries(P))for(const stage of st){const x={...all,[id]:record(stage,99)},n=await newAccess.evaluate(t,{storage:storage(x),loader:load});add('AND '+id+' S'+stage,!n.allowed&&n.reason==='locked',n)}
    let x={...all,'122201':record(1,99,99)};let n=await newAccess.evaluate(t,{storage:storage(x),loader:load});add('99 clears',!n.allowed,n);
    x={...all,'122101':record(2,100)};x['122101'].round.roundRecords=[];n=await newAccess.evaluate(t,{storage:storage(x),loader:load});add('missing formal past proof',!n.allowed&&n.reason==='error',n);
    for(const id of Object.keys(defs).filter(id=>id!==t)){
      const m=defs[id],base=Object.fromEntries(m.prerequisiteMaterials.map(p=>[p,record(5,100)]));
      for(const c of [79,80,99,100]){
       const x={...base};for(const q of m.prerequisiteMaterials){const stages=m.prerequisiteStages?.[q]??Array.from({length:defs[q].learningStageEnd},(_,i)=>i+1);if(stages.length)x[q]=record(Math.max(...stages),c)}
       const a=await oldAccess.evaluate(id,{storage:storage(x),loader:load}),b=await newAccess.evaluate(id,{storage:storage(x),loader:load});add('old/default '+id+' '+c,JSON.stringify(a)===JSON.stringify(b),{old:a,new:b});
      }
    }
    const E=MathLABEngine;for(const v of [34,65,0,3.5,'64',null])add('invalid nodes '+String(v),!E.metadataValid({...metadata,maxInputNodes:v}),v);
    for(const v of [0,101,99.5,'100',null])add('invalid threshold '+String(v),!E.metadataValid({...metadata,prerequisiteStarThreshold:v}),v);
    add('metadata expectation mismatch',!E.metadataMatchesExpected(metadata,{...metadata,maxInputNodes:35})&&!E.metadataMatchesExpected(metadata,{...metadata,prerequisiteStarThreshold:80}),null);
    add('default metadata old scalar',E.metadataValid(templateFor(defs))===true,null);
    function templateFor(d){return d['122103']}
    return cases;
  },{defs,rawAccess});
  assert.equal(errors.length,0,errors.join('\n'));return {count:result.length,result,scope:'8 old numeric actual metadata, 3 implemented linear actual metadata, 3 not-yet-present linear synthetic metadata from formal specs; no real records. Historical completed stages use existing proof projection.'};
 }));
 for(const [i,[scene,text,complete,method]] of data.entries())await tc(scene+' '+text,()=>isolated(scene,async(p,c,errors)=>{
 await p.locator('[data-menu="問題演習"]').click();
 await p.locator('#selectionGrid [data-index="0"]').click();
 await p.waitForFunction(()=>MathJax?.version==='3.2.2'&&document.querySelector('#practiceScreen .question-formula mjx-container'));
 await p.locator('#answerEditor').click();
 const nodes=/^1+$/.test(text)?Array.from(text,value=>({type:'char',value})):L.toMathList(L.parseInput(text,'x')),expected=canon(nodes),events=[];
 for(const k of keyPlan(nodes)){if(method==='touch')await p.locator('[data-math-key='+JSON.stringify(k)+']').first().tap();else await p.keyboard.press(k==='frac'?'/':k==='right'?'ArrowRight':k);events.push({key:k,...await p.evaluate(()=>__displayProbe())})}
 await p.waitForTimeout(200);const actual=await p.evaluate(()=>__displayProbe()),dimensions=await bounds(p);
 if(output)await p.screenshot({path:path.join(path.dirname(output),engine+'-'+i+'.png')});
 assert.equal(actual.text,canon(actual.raw));assert.equal(actual.text===expected,complete);
 assert.equal(actual.max,scene.startsWith('default')?35:64);assert.equal(actual.count,complete?size(nodes):actual.max);assert.equal(dimensions.version,'3.2.2');assert.equal(errors.length,0,errors.join('\n'));
 assert.equal(await p.evaluate(()=>localStorage.getItem('mathlab_test_112101')),'SYNTHETIC_SENTINEL_DO_NOT_CHANGE');
 const f=parseFloat(dimensions.input.font),w=dimensions.inputBox;assert.ok(f>=18&&f<=24);const fitting=dimensions.extent.left>=w.x-1&&dimensions.extent.right<=w.right+1;
 return {expected,expectedNodes:size(nodes),actual,complete,method:method??'keyboard',events,dimensions,fitting,scope:'test-only generic limit; observed clipping is not a pass condition for hostile oversized input'};
 }));
 }catch(e){report.fatal=e.stack||String(e);console.error('FATAL',report.fatal)}
 finally{if(browser)await browser.close();if(server.listening)await new Promise(r=>server.close(r));report.patches=patches;report.total=report.cases.length;report.passed=report.cases.filter(c=>c.pass).length;if(output){fs.mkdirSync(path.dirname(output),{recursive:true});fs.writeFileSync(output,JSON.stringify(report,null,2)+'\n')}console.log(JSON.stringify({engine,browser:report.browserVersion,total:report.total,passed:report.passed,fatal:report.fatal}));if(report.fatal||!report.total||report.passed!==report.total)process.exitCode=1}
})();
