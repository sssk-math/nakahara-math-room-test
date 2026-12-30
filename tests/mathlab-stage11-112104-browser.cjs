#!/usr/bin/env node
'use strict';
const legacy204=require('./fixtures/legacy-112204.cjs');
/* Independent actual product HTML + actual Worker/controller/policy/runtime +
 * IDB/LocalStorage integration using only synthetic disposable fixtures.
 * No product code or real learner data is selected or modified by the suite. */
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http'),{createHash}=require('node:crypto'),{chromium}=require('playwright');
const root=path.resolve(__dirname,'../mathlab'),schema=require(path.join(root,'mathlab_storage_schema.js'));
const argv=process.argv.slice(2),arg=(n,d)=>{const i=argv.indexOf(n);return i<0?d:argv[i+1]};
const exe=arg('--executable',process.env.CHROMIUM_PATH||process.env.MATHLAB_CHROMIUM_EXECUTABLE),output=arg('--json',null);
let mathJaxDir;try{mathJaxDir=path.dirname(require.resolve('mathjax/es5/tex-chtml.js'))}catch{mathJaxDir=path.resolve(__dirname,'../../../mathlab-stage106/browser-ci/package/es5')}
const hash=b=>createHash('sha256').update(b).digest('hex');
const files=Object.fromEntries(fs.readdirSync(root).filter(n=>n==='index.html'||/^mathlab.*\.(js|html|css)$/.test(n)||/^112\d{3}_mathlab\.js$/.test(n)).map(n=>[n,fs.readFileSync(path.join(root,n))]));
const assetFiles=[];function assetWalk(dir){for(const x of fs.readdirSync(dir,{withFileTypes:true})){const f=path.join(dir,x.name);if(x.isDirectory())assetWalk(f);else if(/\.(png|svg)$/.test(x.name))assetFiles.push([path.relative(root,f),fs.readFileSync(f)])}}assetWalk(path.join(root,'images/badges'));
const report={scope:'Actual product 112104 material, common HTML/index, native Worker/IndexedDB/LocalStorage and MathJax 3.2.2. Only isolated synthetic learner records and controlled faults; no synthetic material adapter.',artifacts:Object.fromEntries([...Object.entries(files),['mathlab-stage11-112104-browser.cjs',fs.readFileSync(__filename)],...assetFiles].map(([n,b])=>[n,hash(b)])),browser:null,cases:[],fatal:null};
const allowed=new Set(['fast','slowgen','timeoutgen','valFail','legacy','oldView','resetNever','resetSlow','resetBeyondExamLimit','resetThrown','resetValidatorReject','resetValidatorThrow','genFail','badMath','badCount','badId','badDuplicate','nestedOnly','nestedInvalid','nestedS0']);
const server=http.createServer((req,res)=>{
 const url=new URL(req.url,'http://localhost'),m=url.pathname.match(/^\/fx\/([A-Za-z0-9]+)\/(.+)$/);if(!m||!allowed.has(m[1]))return res.writeHead(404).end();
 const [_,scenario,file]=m;if(file==='blank.html'){res.setHeader('content-type','text/html');return res.end('<!doctype html><title>isolated external writer</title>')}const material=file.match(/^(112\d{3})_mathlab\.js$/);
 if(scenario==='legacy'&&file==='112204_mathlab.js'){res.setHeader('content-type','text/javascript');return res.end(legacy204.bytes);}
 if(file==='mathlab.html'){const marker="\naccessStage.inert=false;accessStage.style.visibility='visible';\n",raw=files[file].toString();if(raw.split(marker).length!==2)return res.writeHead(500).end('unique read-only model hook point not found');res.setHeader('content-type','text/html');return res.end(raw.replace(marker,"Object.defineProperty(window,'__stage72ReadForcedTex',{value:()=>mathListToTex(reviewExpressionMathList(practiceJudgment.snapshot().forcedModel.input)),writable:false,configurable:false});\n"+marker));}
 if(Object.hasOwn(files,file)){res.setHeader('content-type',file.endsWith('.html')?'text/html':file.endsWith('.css')?'text/css':'text/javascript');return res.end(files[file])}
 const p=path.resolve(root,file);if(!p.startsWith(root+path.sep))return res.writeHead(403).end();
 fs.readFile(p,(e,b)=>{if(e)return res.writeHead(404).end();res.setHeader('content-type',file.endsWith('.html')?'text/html':file.endsWith('.css')?'text/css':file.endsWith('.js')?'text/javascript':file.endsWith('.png')?'image/png':file.endsWith('.svg')?'image/svg+xml':'application/octet-stream');res.end(b)})
});
const examKey=id=>'mathlab_test_'+id,fixtureTime='2026-12-27T00:00:00Z';
const vm=require('node:vm');const sandbox=vm.createContext({console,structuredClone,crypto:require('node:crypto').webcrypto,performance,setTimeout,clearTimeout});sandbox.window=sandbox;
vm.runInContext(files['mathlab_engine.js'].toString(),sandbox);vm.runInContext(files['112104_mathlab.js'].toString(),sandbox);
let generatedRounds={},preRounds={},pre2Rounds={},pre3Rounds={};
const preSandbox=vm.createContext({console,structuredClone,crypto:require('node:crypto').webcrypto,performance,setTimeout,clearTimeout});preSandbox.window=preSandbox;vm.runInContext(files['mathlab_engine.js'].toString(),preSandbox);vm.runInContext(files['112101_mathlab.js'].toString(),preSandbox);
const pre2Sandbox=vm.createContext({console,structuredClone,crypto:require('node:crypto').webcrypto,performance,setTimeout,clearTimeout});pre2Sandbox.window=pre2Sandbox;vm.runInContext(files['mathlab_engine.js'].toString(),pre2Sandbox);vm.runInContext(files['112102_mathlab.js'].toString(),pre2Sandbox);
const pre3Sandbox=vm.createContext({console,structuredClone,crypto:require('node:crypto').webcrypto,performance,setTimeout,clearTimeout});pre3Sandbox.window=pre3Sandbox;vm.runInContext(files['mathlab_engine.js'].toString(),pre3Sandbox);vm.runInContext(files['112103_mathlab.js'].toString(),pre3Sandbox);
async function prepareRounds(){
 assert.equal(sandbox.MathLabMaterial.metadata.materialId,'112104');assert.equal(sandbox.MathLabMaterial.metadata.learningStageEnd,2);
 vm.runInContext('globalThis.fixturePrevious=[]',sandbox);for(let stage=1;stage<=5;stage++){const start=Date.now();const x=await vm.runInContext('MathLABEngine.execute({material:MathLabMaterial.metadata.materialId,mode:"practice",phase:'+stage+',seed:MathLABEngine.practiceSeed(MathLabMaterial.metadata,'+stage+'),count:100,previous:fixturePrevious.slice()},MathLabMaterial)',sandbox);assert.equal(x.ok,true,JSON.stringify(x));generatedRounds[stage]=JSON.parse(JSON.stringify(x.set));vm.runInContext('fixturePrevious.push(...'+JSON.stringify(generatedRounds[stage].questions)+')',sandbox);console.log('REFERENCE stage',stage,Date.now()-start,'ms');}
 for(let stage=1;stage<=2;stage++){const x=await vm.runInContext('MathLABEngine.generateRound({roundNumber:'+stage+'},MathLabMaterial)',preSandbox);assert.equal(x.ok,true);preRounds[stage]=JSON.parse(JSON.stringify(x.set));}
 const t=await vm.runInContext('MathLABEngine.generateRound({roundNumber:1},MathLabMaterial)',pre2Sandbox);assert.equal(t.ok,true);pre2Rounds[1]=JSON.parse(JSON.stringify(t.set));
 const z=await vm.runInContext('MathLABEngine.generateRound({roundNumber:1},MathLabMaterial)',pre3Sandbox);assert.equal(z.ok,true);pre3Rounds[1]=JSON.parse(JSON.stringify(z.set));
}
function record(id,{round=1,stars=80,clear=100,notice={},streak=false,priorCompleted=true}={}){
 const s=(id==='112101'?preRounds:id==='112102'?pre2Rounds:id==='112103'?pre3Rounds:generatedRounds)[round],r=schema.newRecord({materialId:id}),q=s.questions;
 const order=q.map(x=>'q'+String(x.number).padStart(3,'0')),progress=Object.fromEntries(order.slice(0,clear).map((k,i)=>[k,{hasFirstAttemptMistake:i>=stars,isCleared:true,latestClearNoMiss:i<stars}]));
 r.round.currentRound={roundNumber:round,questions:Object.fromEntries(q.map((x,i)=>[order[i],x])),questionOrder:order,progress,currentQuestionIndex:0,noMissClearCount:stars,clearCount:clear-stars,generationVersion:s.generationVersion,problemSetId:s.problemSetId,seed:s.seed,plan:s.plan};
 for(let s=1;s<round;s++)if(priorCompleted)r.round.roundRecords.push({roundNumber:s,noMissClearCount:100,clearCount:0,completedAt:fixtureTime});
 if(stars===100&&clear===100)r.round.currentRound.completedAt=fixtureTime;
 r.practice.problems=Object.fromEntries(order.slice(0,clear).map((k,i)=>[round+':'+k,{status:i<stars?'noMissClear':'clear'}]));
 r.practice.totalCorrect=(round-1)*100+clear;r.practice.totalIncorrect=clear-stars;
 Object.assign(r.examPhaseNotice,notice);
 if(streak){Object.assign(r.exam.phases.early,{examCount:2,clearCount:1,noMistakeClearCount:0,totalCorrect:8,lastExamAt:fixtureTime,currentConsecutiveCorrectCount:3,consecutiveCorrectRecord:7});Object.assign(r.exam.summary,{currentConsecutiveCorrectCount:3,consecutiveCorrectRecord:7})}
 return JSON.stringify(r)
}
function check112201Early(questions,A){
 A.equal(questions.length,10);const counts={PN:0,NP:0,NN:0},keys=new Set,answers=new Set;
 for(const [i,q] of questions.entries()){
  A.equal(q.number,i+1);A.equal(q.terms.length,2);A.deepEqual(q.ops,['*']);
  A.ok(q.terms.every(t=>Array.isArray(t)&&t.length===2&&t[1]===1&&Number.isSafeInteger(t[0])&&Math.abs(t[0])>=2&&Math.abs(t[0])<=9));
  const [a,b]=q.terms.map(t=>t[0]);A.ok(a<0||b<0);const ans=a*b;A.ok(Math.abs(ans)<=81&&ans!==0);A.deepEqual(q.answer,[ans,1]);A.equal(q.id,String(Number(a<0)+Number(b<0)));
  const k=[Math.abs(a),Math.abs(b)].sort((x,y)=>x-y).join(',');A.ok(!keys.has(k));keys.add(k);A.ok(!answers.has(Math.abs(ans)));answers.add(Math.abs(ans));
  counts[a<0?(b<0?'NN':'NP'):'PN']++;
 }
 A.deepEqual(counts,{PN:3,NP:3,NN:4});
}

function check112202Early(questions,A){
 const gcd=(a,b)=>b?gcd(b,a%b):Math.abs(a),counts={PN:0,NP:0,NN:0},dkeys=new Set,mkeys=new Set,answers=new Set;
 let integers=0,positiveInteger=0,fractions=0,reduced=0,nonReduced=0,minusOne=0;
 A.equal(questions.length,8);
 for(const [i,q] of questions.entries()){
  A.equal(q.number,i+1);A.equal(q.terms.length,2);A.deepEqual(q.ops,['/']);
  A.ok(q.terms.every(t=>Array.isArray(t)&&t.length===2&&t[1]===1&&Number.isSafeInteger(t[0])&&t[0]!==0));
  const [a,b]=q.terms.map(t=>t[0]);A.notEqual(b,1);A.ok(a<0||b<0);minusOne+=Number(b===-1);
  const g=gcd(a,b),n=a*Math.sign(b)/g,d=Math.abs(b)/g;A.deepEqual(q.answer,[n,d]);A.equal(q.id,d===1?'0':'1');
  if(d===1){integers++;positiveInteger+=Number(n>0);A.ok(Math.abs(a)<=81&&Math.abs(b)<=9&&Math.abs(n)<=9);}
  else{fractions++;A.ok(Math.abs(a)<=18&&Math.abs(b)<=18&&Math.abs(n)<=18&&d<=18);if(g===1)nonReduced++;else reduced++;}
  A.ok(Math.abs(a)<=81&&Math.abs(b)<=81);
  counts[a>0?'PN':b>0?'NP':'NN']++;
  const dk=[Math.abs(a),Math.abs(b)].sort((x,y)=>x-y).join(','),mk=[Math.abs(a)+'/1','1/'+Math.abs(b)].sort().join(',');
  A.ok(!dkeys.has(dk));dkeys.add(dk);A.ok(!mkeys.has(mk));mkeys.add(mk);const ak=Math.abs(n)+'/'+d;A.ok(!answers.has(ak));answers.add(ak);
 }
 A.equal(integers,4);A.equal(fractions,4);A.ok([1,2].includes(positiveInteger));A.equal(counts.NN,3);A.deepEqual([counts.PN,counts.NP].sort(),[2,3]);
 A.equal(nonReduced,1);A.equal(reduced,3);A.ok(minusOne<=1);
}

function check112203Early(questions,A){
 // Independent strict integer oracle from formal 112203 §2,4,5 (not generator metadata).
 const ids={'*/':0,'/*':1,'//':2,'**/':3,'*/*':4,'/**':5,'*//':6,'/*/':7,'//*':8,'///':9};
 const gcd=(a,b)=>b?gcd(b,a%b):a,prod=xs=>xs.reduce((n,x)=>n*x,1),cnt=(xs,p)=>xs.filter(p).length,asc=(a,b)=>a-b;
 const subset=(a,b)=>{const bag=b.slice();for(const v of a){const j=bag.indexOf(v);if(j<0)return false;bag.splice(j,1);}return true;};
 A.equal(questions.length,6);const rows=[];
 for(const [i,q] of questions.entries()){
  const terms=q.terms,ops=q.ops,size=i===5?4:3;A.equal(q.number,i+1);A.equal(terms.length,size);A.equal(ops.length,size-1);
  A.ok(terms.every(t=>Array.isArray(t)&&t.length===2&&t[1]===1&&Number.isSafeInteger(t[0])&&Math.abs(t[0])>=2&&Math.abs(t[0])<=(size===3?9:6)));
  const id=ids[ops.join('')];A.ok(Number.isInteger(id));A.equal(q.id,String(id));A.ok(i<5?id<=2:id>=3&&id<=8);
  const values=terms.map(t=>t[0]),abs=values.map(Math.abs),neg=cnt(values,v=>v<0),N=[abs[0]],D=[];
  for(let j=0;j<ops.length;j++)(ops[j]==='/'?D:N).push(abs[j+1]);
  N.sort(asc);D.sort(asc);const num=prod(N),den=prod(D),g=gcd(num,den),ansN=num/g,ansD=den/g,sgn=neg%2?-1:1;
  A.ok(neg>=1);A.ok(num<=(size===3?81:180)&&den<=(size===3?81:180));A.ok(ansN<=81&&ansD<=81);
  A.deepEqual(q.answer,[sgn*ansN,ansD]);A.ok([...new Set(abs)].every(x=>cnt(abs,v=>v===x)<=2));
  let direct=0,ds=D.slice();for(const n of N){const j=ds.indexOf(n);if(j>=0){direct++;ds.splice(j,1);}}A.ok(direct<=1);
  for(const r of rows){
   A.ok(ansN!==r.ansN||ansD!==r.ansD);A.ok(ansN!==r.ansD||ansD!==r.ansN);
   const sameN=JSON.stringify(N)===JSON.stringify(r.N),sameD=JSON.stringify(D)===JSON.stringify(r.D);
   A.ok(!(sameN&&sameD),'absolute mathematical key collision');
   if(size!==r.size)A.ok(!(subset(r.N,N)&&subset(r.D,D)),'three-number subset collision');
  }
  rows.push({size,id,neg,N,D,ansN,ansD,sgn,reduced:g>1});
 }
 const three=rows.slice(0,5),four=rows[5];
 A.deepEqual([0,1,2].map(id=>cnt(three,r=>r.id===id)).sort(asc),[1,2,2]);
 A.equal(cnt(three,r=>r.ansD===1),3);A.equal(four.ansD,1);A.ok([2,4].includes(four.neg));
 A.equal(cnt(three,r=>r.neg===2),2);A.deepEqual([cnt(three,r=>r.neg===1),cnt(three,r=>r.neg===3)].sort(asc),[1,2]);
 A.deepEqual([cnt(rows,r=>r.ansD===1&&r.sgn===1),cnt(rows,r=>r.ansD===1&&r.sgn===-1),cnt(rows,r=>r.ansD!==1&&r.sgn===1),cnt(rows,r=>r.ansD!==1&&r.sgn===-1)],[2,2,1,1]);
 A.equal(cnt(rows,r=>r.ansD===1&&r.reduced),4);A.equal(cnt(rows,r=>r.ansD!==1&&r.reduced),1);A.equal(cnt(rows,r=>r.ansD!==1&&!r.reduced),1);A.ok(cnt(rows,r=>r.ansN===1&&r.ansD===1)<=1);
}

function check112204Early(questions,A){
 // Independent integer arithmetic and exact source-side classification: formal §2/4/5.
 const ids=new Map([['*,1,0',0],['*,2,0',1],['/,0,1',2],['/,1,0',3],['/,1,1',4],
 ['**,1,0',5],['**,2,0',6],['**,3,0',7],['*/,0,1',8],['*/,1,0',9],['*/,1,1',10],['*/,2,0',11],['*/,2,1',12],
 ['/*,0,1',13],['/*,1,0',14],['/*,1,1',15],['/*,2,0',16],['/*,2,1',17],
 ['//,0,1',18],['//,0,2',19],['//,1,0',20],['//,1,1',21],['//,1,2',22]]);
 const gcd=(a,b)=>b?gcd(b,a%b):Math.abs(a),mul=xs=>xs.reduce((a,b)=>a*b,1),cnt=(xs,f)=>xs.filter(f).length,asc=(a,b)=>a-b;
 A.equal(questions.length,6);const rows=[],keys=new Set();
 for(const [i,q] of questions.entries()){
  const size=i<3?2:3,ts=q.terms,o=q.ops;A.equal(q.number,i+1);A.equal(ts.length,size);A.equal(o.length,size-1);A.ok(o.every(v=>v==='*'||v==='/'));
  A.ok(ts.every(t=>Array.isArray(t)&&t.length===2&&t.every(Number.isSafeInteger)&&t[0]!==0&&t[1]>0&&Math.abs(t[0])<=20&&t[1]<=20&&gcd(Math.abs(t[0]),t[1])===1));
  A.ok(ts.every(([n,d],j)=>d!==1||Math.abs(n)!==1||j===0&&o[0]==='/'));
  const M=[ts[0]],D=[];for(let j=0;j<o.length;j++)(o[j]==='/'?D:M).push(ts[j+1]);
  const mf=cnt(M,v=>v[1]>1),df=cnt(D,v=>v[1]>1),keyName=o.join('')+','+mf+','+df;
  A.ok(mf+df>=1);A.ok(ids.has(keyName));A.equal(q.id,String(ids.get(keyName)));
  const N=mul(M.map(t=>Math.abs(t[0])))*mul(D.map(t=>t[1])),B=mul(M.map(t=>t[1]))*mul(D.map(t=>Math.abs(t[0]))),g=gcd(N,B),n=N/g,d=B/g;
  const negative=cnt(ts,t=>t[0]<0),sign=negative%2?-1:1;
  A.ok(negative>=1&&n<=99&&d<=99);A.deepEqual(q.answer,[sign*n,d]);
  const sort=xs=>xs.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1]),k=JSON.stringify([sort(M),sort(D)]);
  A.ok(!keys.has(k));keys.add(k);
  rows.push({size,ops:o.join(''),negative,sign,f:mf+df,t:cnt(ts,([a,b])=>b>1&&Math.abs(a)<b),k:cnt(ts,([a,b])=>b>1&&Math.abs(a)>b),reduction:g>1,answer:d===1?'I':n<d?'T':'K'});
 }
 const two=rows.slice(0,3),three=rows.slice(3);
 A.equal(cnt(two,r=>r.ops==='*'),1);A.equal(cnt(two,r=>r.ops==='/'),2);A.equal(cnt(three,r=>r.ops==='*/'),1);A.equal(cnt(three,r=>r.ops==='/*'),1);A.equal(cnt(three,r=>r.ops==='**'||r.ops==='//'),1);
 A.deepEqual(two.map(r=>r.f).sort(asc),[1,1,2]);A.deepEqual(three.map(r=>r.f).sort(asc),[2,2,3]);
 const neg2=two.map(r=>r.negative).sort(asc),neg3=three.map(r=>r.negative).sort(asc);
 A.ok(JSON.stringify([neg2,neg3])===JSON.stringify([[1,1,2],[2,2,3]])||JSON.stringify([neg2,neg3])===JSON.stringify([[1,2,2],[1,2,3]]));
 A.equal(rows.reduce((n,r)=>n+r.negative,0),11);A.equal(rows.reduce((n,r)=>n+r.f,0),11);
 A.deepEqual([rows.reduce((n,r)=>n+r.t,0),rows.reduce((n,r)=>n+r.k,0)].sort(asc),[5,6]);
 A.equal(cnt(rows,r=>!r.reduction),2);A.ok(three.every(r=>r.reduction));
 for(const kind of ['I','T','K'])for(const sign of [-1,1])A.equal(cnt(rows,r=>r.answer===kind&&r.sign===sign),1);
}

async function test(name,kind,fn){if(arg('--only',null)&&!name.includes(arg('--only',null)))return;let t=Date.now();try{let observed=await fn();report.cases.push({name,kind,pass:true,ms:Date.now()-t,observed});console.log('PASS',name)}catch(e){report.cases.push({name,kind,pass:false,ms:Date.now()-t,error:e.stack||String(e),diagnostics:e.diagnostics});console.error('FAIL',name,e.message)}}
async function withContext(browser,fn){let c=await browser.newContext({viewport:{width:960,height:640}});try{return await fn(c)}catch(e){const diagnostics=[];for(const p of c.pages())try{diagnostics.push(await p.evaluate(()=>({url:location.href,view:document.querySelector('#stage')?.dataset.view,label:document.querySelector('#practiceScreen .question-label')?.textContent,heading:document.querySelector('#derivationHintHeading')?.textContent,hint:document.querySelector('#derivationHintBody')?.textContent,answer:document.querySelector('#answerEditor')?.textContent,note:document.querySelector('#derivationNotebook')?.textContent,response:window.stage105Audit?.responses?.at(-1),points:{lp:document.querySelector('#examLP')?.getAttribute('aria-label'),tp:document.querySelector('#examTP')?.getAttribute('aria-label'),row:document.querySelector('#rowTimerDisplay')?.textContent,total:document.querySelector('#examElapsedDisplay')?.textContent},exam:document.querySelector('#practiceScreen')?.dataset.examState,reset:{overlay:document.querySelector('#resetOverlay')?.className,confirm:document.querySelector('#resetConfirmOverlay')?.className,status:document.querySelector('#resetStatus')?.textContent,progress:document.querySelector('#resetConfirmProgress')?.textContent},dialogs:[...document.querySelectorAll('dialog[open]')].map(d=>({id:d.id,text:d.textContent})),raw:Object.fromEntries(Object.keys(localStorage).filter(k=>k.startsWith('mathlab_test_')).map(k=>{try{let r=JSON.parse(localStorage.getItem(k));return [k,{history:r.exam?.history,phases:r.exam?.phases,summary:r.exam?.summary,practice:r.practice?.totalCorrect}]}catch{return[k,'sentinel']}})),judgments:window.stage105Audit?.judgments?.slice(-5),writes:window.stage105Audit?.writeCalls,events:window.stage105Audit?.states?.slice(-5)})))}catch(err){diagnostics.push(String(err))}for(let i=0;i<diagnostics.length;i++)if(diagnostics[i]&&typeof diagnostics[i]==='object')diagnostics[i].console=c.pages()[i]?.__console?.slice(-15);e.diagnostics=diagnostics;console.error('DIAGNOSTICS',JSON.stringify(diagnostics));throw e}finally{await c.close()}}
async function setup(c,base,{id='112104',member='1111',raw=record(id),scenario='fast',faultNotice=false,controlled=false,failImages=false,wallTime=null,mathJax=false,idbFault=null,preRaw=record('112101',{round:2,stars:80,clear:100}),pre2Raw=record('112102',{round:1,stars:80,clear:100}),pre3Raw=record('112103',{round:1,stars:80,clear:100})}={}){
 const p=await c.newPage();p.setDefaultTimeout(10000);p.__console=[];p.on('console',msg=>{if(['error','warning'].includes(msg.type()))p.__console.push(msg.text())});p.on('pageerror',err=>p.__console.push(err.stack||String(err)));
 await c.route('**/*',r=>{const url=r.request().url();if(url.startsWith(base)){if(failImages&&url.includes('/images/badges/'))return r.abort();return r.continue()}const prefix='https://cdn.jsdelivr.net/npm/mathjax@3/es5/';if(mathJax&&url.startsWith(prefix)){const f=path.resolve(mathJaxDir,url.slice(prefix.length).split('?')[0]);return fs.existsSync(f)?r.fulfill({path:f,headers:{'access-control-allow-origin':'*','content-type':f.endsWith('.js')?'application/javascript':f.endsWith('.woff')?'font/woff':'application/octet-stream'}}):r.abort()}return r.abort()});
 await p.addInitScript(({id,member,raw,faultNotice,controlled,wallTime,idbFault,preRaw,pre2Raw,pre3Raw})=>{
   let key='mathlab_test_'+id;
   if(!sessionStorage.getItem('stage105-fixture')){localStorage.setItem('mathlab_number',member);localStorage.setItem('mathlab_nickname','isolated fixture');localStorage.setItem('mathlab_handedness','right');localStorage.setItem('mathlab_other_setting','untouched');if(raw!==null)localStorage.setItem(key,raw);if(id!=='112101'&&preRaw!==null)localStorage.setItem('mathlab_test_112101',preRaw);if(id!=='112102'&&pre2Raw!==null)localStorage.setItem('mathlab_test_112102',pre2Raw);if(id!=='112103'&&pre3Raw!==null)localStorage.setItem('mathlab_test_112103',pre3Raw);localStorage.setItem('mathlab_test_'+(id==='112204'?'112203':'112204'),'synthetic other');localStorage.setItem('mathlab_'+id,'production sentinel');sessionStorage.setItem('stage105-fixture','1')}
   const NativeDate=Date;window.__wallOffset=0;if(wallTime!==null)window.Date=class extends NativeDate{constructor(...a){super(...(a.length?a:[wallTime+window.__wallOffset]))}static now(){return wallTime+window.__wallOffset}};
   if(idbFault==='unavailable')Object.defineProperty(window,'indexedDB',{configurable:true,value:undefined});
   else if(idbFault==='open') {const open=IDBFactory.prototype.open;IDBFactory.prototype.open=function(name,...args){if(name==='mathlab-write-guard')throw new DOMException('injected open failure','InvalidStateError');return open.call(this,name,...args)}}
   else if(idbFault==='blocked'){const open=IDBFactory.prototype.open;IDBFactory.prototype.open=function(name,...args){if(name==='mathlab-write-guard'){const req={};queueMicrotask(()=>req.onblocked?.(new Event('blocked')));return req}return open.call(this,name,...args)}}
   const nativeNow=performance.now.bind(performance);window.__clockOffset=0;
   if(controlled)Object.defineProperty(performance,'now',{configurable:true,value:()=>nativeNow()+window.__clockOffset});
   window.stage105Audit={created:0,terminated:0,requests:[],responses:[],states:[],noticesFailed:0,writeCalls:[],resetStatus:[]};
   window.stage109ResetFault=null;window.stage109TxFault=false;window.stage109WorkerFault=false;
   if(typeof IDBDatabase!=='undefined'){const tx=IDBDatabase.prototype.transaction;IDBDatabase.prototype.transaction=function(...a){if(this.name==='mathlab-write-guard'&&window.stage109TxFault){window.stage109TxFault=false;throw new DOMException('injected transaction failure','InvalidStateError')}const t=tx.apply(this,a);if(this.name==='mathlab-write-guard')window.stage109LastTx=t;return t}}
   if(faultNotice){
      const set=Storage.prototype.setItem;
      Storage.prototype.setItem=function(k,v){if(k===key){try{const a=JSON.parse(this.getItem(k)),b=JSON.parse(v);if(a?.examPhaseNotice&&b?.examPhaseNotice&&Object.keys(b.examPhaseNotice).some(x=>b.examPhaseNotice[x]&&!a.examPhaseNotice[x])){stage105Audit.noticesFailed++;throw new DOMException('injected notice save fault','QuotaExceededError')}}catch(e){if(e.name==='QuotaExceededError')throw e}}return set.apply(this,arguments)}
   }
   const nativeSet=Storage.prototype.setItem,nativeGet=Storage.prototype.getItem;
   window.stage107Fault=null;window.stage108PracticeFault=false;let injectedReadback=false;
   Storage.prototype.setItem=function(k,v){
     const tracked=k===key,prev=tracked?nativeGet.call(this,k):null;
     let formal=false,reset=null;if(tracked)try{formal=JSON.parse(v).exam?.history?.examId!==JSON.parse(prev).exam?.history?.examId&&!!JSON.parse(v).exam?.history?.examId}catch{}
     if(tracked)try{const x=JSON.parse(prev),y=JSON.parse(v);reset=x?.practice?.resetEpoch!==y?.practice?.resetEpoch?'practice':x?.exam?.resetEpoch!==y?.exam?.resetEpoch?'exam':null}catch{}
     if(tracked)stage105Audit.writeCalls.push({key:k,formal,reset,kind:window.stage109ResetFault??window.stage107Fault,attempt:true});
     if(reset&&window.stage109ResetFault==='quota'){window.stage109ResetFault=null;throw new DOMException('injected reset quota','QuotaExceededError')}
     if(tracked&&!formal&&window.stage108PracticeFault){window.stage108PracticeFault=false;throw new DOMException('Injected practice award quota','QuotaExceededError')}
     if(formal&&window.stage107Fault==='quota'){window.stage107Fault=null;throw new DOMException('Injected test-only formal save quota','QuotaExceededError')}
     const out=nativeSet.apply(this,arguments);
     if(formal&&window.stage107Fault==='readback'){window.stage107Fault=null;injectedReadback=true;}
     if(reset&&window.stage109ResetFault==='readback'){window.stage109ResetFault=null;injectedReadback=true}
     if(reset&&window.stage109ResetFault==='abortAfter'){window.stage109ResetFault=null;window.stage109LastTx?.abort()}
     if(tracked)stage105Audit.writeCalls.push({key:k,formal,reset,done:true});
     return out;
   };
   Storage.prototype.getItem=function(k){if(k===key&&injectedReadback){injectedReadback=false;return 'injected readback mismatch';}return nativeGet.apply(this,arguments)};
   const Native=window.Worker;
   window.Worker=class extends Native{constructor(...a){if(window.stage109WorkerFault)throw new Error('injected Worker constructor failure');super(...a);window.stage109Worker=this;stage105Audit.created++;this.addEventListener('message',e=>stage105Audit.responses.push(e.data))}terminate(){stage105Audit.terminated++;return super.terminate()}postMessage(m,...a){stage105Audit.requests.push(structuredClone(m));return super.postMessage(m,...a)}};
   window.addEventListener('DOMContentLoaded',()=>{const status=document.querySelector('#resetStatus');if(status)new MutationObserver(()=>{let saved;try{let r=JSON.parse(localStorage.getItem(key));saved={practice:r?.practice?.resetEpoch,exam:r?.exam?.resetEpoch}}catch{}stage105Audit.resetStatus.push({text:status.textContent,epochs:saved,writes:stage105Audit.writeCalls.filter(x=>x.reset&&x.done).length})}).observe(status,{childList:true,characterData:true,subtree:true});const screen=document.querySelector('#practiceScreen');if(screen)new MutationObserver(rs=>{for(const r of rs)stage105Audit.states.push({attribute:r.attributeName,previous:r.oldValue,current:screen.getAttribute(r.attributeName),time:performance.now(),total:document.querySelector('#examElapsedDisplay').textContent,row:document.querySelector('#rowTimerDisplay').textContent,lp:document.querySelector('#examLP').getAttribute('aria-label'),tp:document.querySelector('#examTP').getAttribute('aria-label')})}).observe(screen,{attributes:true,attributeOldValue:true,attributeFilter:['data-exam-state','data-generation-state']})});
 },{id,member,raw,faultNotice,controlled,wallTime,idbFault,preRaw,pre2Raw,pre3Raw});
 await p.goto(base+'/fx/'+scenario+'/mathlab.html?material='+id,{waitUntil:'domcontentloaded'});
 await p.waitForFunction(()=>document.querySelector('#stage')?.style.visibility==='visible',null,{timeout:15000});
 return p
}
const waitState=(p,s)=>p.waitForFunction(s=>document.querySelector('#practiceScreen')?.dataset.examState===s,s,{timeout:12000});
const menu=p=>p.locator('[data-menu="検定に挑戦"]').click();
const begin=p=>p.locator('#judgeDerivationButton').click();
const back=p=>p.locator('#backControlButton').click();
const read=(p,id='112104')=>p.evaluate(k=>localStorage.getItem(k),examKey(id));
const getAudit=p=>p.evaluate(()=>structuredClone(stage105Audit));
const displays=async p=>({total:await p.locator('#examElapsedDisplay').innerText(),row:await p.locator('#rowTimerDisplay').innerText(),lp:await p.locator('#examLP').getAttribute('aria-label'),tp:await p.locator('#examTP').getAttribute('aria-label'),input:await p.locator('#answerInput').innerText(),label:await p.locator('#practiceScreen .question-label').innerText()});
const setOffset=(p,delta)=>p.evaluate(d=>{window.__clockOffset+=d},delta);
async function enter(p,{teacherPhase=null,notice=false}={}){
 await menu(p);
 if(teacherPhase){await p.locator('#examTeacherPhaseDialog [data-exam-phase='+JSON.stringify(teacherPhase)+']').click()}
 if(notice){await p.locator('#examPhaseNoticeOK').click();await p.locator('#examPhaseNoticeDialog').waitFor({state:'hidden'})}
 await waitState(p,'entry')
}
async function active(p,opts={}){await enter(p,opts);await begin(p);await waitState(p,'active')}
async function typeAnswer(p,value){for(const k of String(value))await p.locator('[data-math-key='+JSON.stringify(k)+']').first().click()}
const judge=p=>p.locator('#judgeDerivationButton').click();
async function abortConfirm(p,yes=true){await back(p);await p.locator('#examAbortDialog').waitFor({state:'visible'});await p.locator(yes?'#examAbortConfirm':'#examAbortCancel').click();await waitState(p,yes?'entry':'active')}
const expectPoint=(d,lp,tp)=>{assert.equal(d.lp,'LP 残り'+lp);assert.equal(d.tp,'TP 残り'+tp)};
// 10-7 formal result contract; replaces only the four 10-5 temporary non-saving assertions.
const MATERIAL='112104',view=(p,s)=>p.waitForFunction(s=>document.querySelector('#stage').dataset.view===s,s),obj=async(p)=>JSON.parse(await read(p)),allRaw=p=>p.evaluate(()=>Object.fromEntries(Object.keys(localStorage).sort().map(k=>[k,localStorage.getItem(k)])));
const waitRaw=(p,condition)=>p.waitForFunction(({k,condition})=>{try{return Function('r','return '+condition)(JSON.parse(localStorage.getItem(k)))}catch{return false}},{k:examKey(MATERIAL),condition});
const reopen=async p=>{await p.reload({waitUntil:'domcontentloaded'});await p.waitForFunction(()=>document.querySelector('#stage').style.visibility==='visible')};
const openList=async p=>{await p.locator('[data-menu="問題演習"]').click();await view(p,'selection')};
const select=async(p,n)=>{await p.locator('#selectionGrid button').nth(n-1).click();await view(p,'practice')};
const toList=async p=>{await back(p);await view(p,'selection')};
const gcd=(a,b)=>{a=Math.abs(a);b=Math.abs(b);while(b)[a,b]=[b,a%b];return a};
const lcm=(a,b)=>a/gcd(a,b)*b;
const normalized=q=>q.terms.map(([n,d],i)=>[n*(i&&q.ops[i-1]==='-'?-1:1),d]);
const denom=q=>q.terms.map(x=>x[1]).reduce(lcm,1);
const sumNum=(q,D=denom(q))=>normalized(q).reduce((v,[n,d])=>v+n*D/d,0);
const exact=q=>{const D=denom(q),n=sumNum(q,D),g=gcd(n,D);return [n/g,D/g]};
const keyTerms=ts=>ts.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1]).map(t=>t.join('/'));
const key=q=>keyTerms(normalized(q)).join(',');
const abKey=q=>exact(q).map((v,i)=>i?v:Math.abs(v)).join('/');
const shape=q=>q.terms.map(t=>t[1]===1?'I':'F').join('');
const shapes=['FF','IF','FI','FFF','IFF','FIF','FFI','IIF','IFI','FII'];
const DClass=q=>{let ds=q.terms.map(x=>x[1]).filter(d=>d!==1).sort((a,b)=>a-b),u=[...new Set(ds)],L=ds.reduce(lcm,1);if(ds.length===1)return '_';if(ds.length===2)return ds[0]===ds[1]?'A':ds[1]%ds[0]===0?'B':gcd(...ds)===1?'C':'D';return u.length===1?'E':L===ds[2]?'F':u.length===2?'G':gcd(ds[0],ds[1])===1&&gcd(ds[0],ds[2])===1&&gcd(ds[1],ds[2])===1?'H':'I'};
const TK=q=>q.terms.filter(t=>t[1]>1).map(([n,d])=>Math.abs(n)<d?'T':'K').join('');
const R=q=>{let D=denom(q),N=sumNum(q);return N===0?'R3':N%D===0?'R2':gcd(N,D)>1?'R1':'R0'};
const learning=q=>q.number<=100||q.number>=181&&q.number<=200;
const needs=q=>q.terms.some(x=>x[1]!==q.terms[0][1]);
const wrong=q=>String(Math.trunc(exact(q)[0]/exact(q)[1])+1);
const converted=(q,D=denom(q))=>({terms:normalized(q).map(([n,d])=>[n*D/d,D])});
const prevRaw=async p=>Promise.all(['112101','112102','112103'].map(id=>read(p,id)));
function checkQuestion(q,phase,mode){const shapeId=shapes.indexOf(shape(q)),n=q.terms.length;assert.ok(shapeId>=0);const expectedId=n===2?shapeId*2+(q.ops[0]==='-'?1:0):6+(shapeId-3)*4+(q.ops[0]==='-'?2:0)+(q.ops[1]==='-'?1:0);assert.equal(q.id,String(expectedId));assert.deepEqual(q.answer,exact(q));assert.equal(q.ops.length,n-1);assert.ok(q.ops.every(x=>x==='+'||x==='-'));for(const [a,d] of q.terms){assert.ok(Number.isSafeInteger(a)&&a!==0&&Number.isSafeInteger(d)&&d>=1);assert.equal(gcd(a,d),1);const i=mode==='exam'?(phase==='early'||n===3?5:9):phase<=2?5:9,nu=mode==='exam'?(phase==='late'&&n===2?15:9):[9,9,12,15,15][phase-1],de=mode==='exam'?(phase==='late'&&n===2?12:9):[9,9,10,12,12][phase-1];assert.ok(mode==='practice'&&q.number<=13?d>=2&&d<=12&&a>0&&a<3*d:d===1?Math.abs(a)<=i:Math.abs(a)<=nu&&d<=de)}const L=denom(q);assert.ok(L<=(mode==='exam'?(phase==='early'?24:n===2||DClass(q)==='H'?60:36):[24,36,48,60,60][phase-1]));assert.ok(Math.abs(sumNum(q))<=99);assert.ok(normalized(q).every(([a,d])=>Math.abs(a*L/d)<=99));if(mode==='exam'){assert.equal(new Set(q.terms.map(([a,d])=>Math.abs(a)+'/'+d)).size,n);assert.ok(Math.abs(q.answer[0])<=99&&q.answer[1]<=99);if(n===3){let ns=normalized(q).map(([a,d])=>a*L/d);assert.ok(ns.filter(a=>a>0).reduce((a,b)=>a+b,0)<=99&&-ns.filter(a=>a<0).reduce((a,b)=>a+b,0)<=99)}}};
const tabShapes=[[80,10,10,0,0,0,0,0,0,0],[64,8,8,8,3,3,3,1,1,1],[56,7,7,12,4,4,4,2,2,2],[48,6,6,16,6,6,6,2,2,2],[40,5,5,20,7,7,7,3,3,3]];
const tabD=[[20,20,20,20,0,0,0,0,0,20],[12,18,23,20,1,2,2,1,2,19],[8,14,24,22,1,3,3,2,3,20],[7,13,24,22,2,4,3,3,4,18],[6,11,22,22,2,4,4,5,5,19]];
const tabTK=[[12,8,48,12,12,8,0,0,0,0,0,0,0,0],[12,7,40,12,12,9,3,1,1,1,1,0,1,0],[12,8,36,11,11,10,2,2,2,1,2,1,1,1],[10,8,30,12,12,12,2,2,2,2,2,2,2,2],[9,10,25,12,12,12,2,3,3,3,3,2,2,2]];
const tabR=[[84,8,6,2],[78,14,6,2],[74,20,4,2],[70,24,4,2],[66,28,4,2]];
const count=(qs,keys,fn)=>keys.map(k=>qs.filter(q=>fn(q)===k).length);
function checkPractice(qs,stage){assert.equal(qs.length,100);for(let j=0;j<100;j++){checkQuestion(qs[j],stage,'practice');assert.equal(qs[j].number,(stage-1)*100+j+1);assert.equal(qs[j].attrs.learning,learning(qs[j]))}assert.equal(new Set(qs.map(key)).size,100);assert.deepEqual(count(qs,shapes,shape),tabShapes[stage-1]);assert.deepEqual(count(qs,['A','B','C','D','E','F','G','H','I','_'],DClass),tabD[stage-1]);assert.deepEqual(count(qs,['T','K','TT','TK','KT','KK','TTT','TTK','TKT','TKK','KTT','KTK','KKT','KKK'],TK),tabTK[stage-1]);assert.deepEqual(count(qs,['R0','R1','R2','R3'],R),tabR[stage-1]);let t=qs.filter(q=>q.answer[1]>1&&Math.abs(q.answer[0])<q.answer[1]).length;assert.equal(t,[58,50,48,46,44][stage-1]);if(stage===1){let pos=0;for(const [n,cls,sh,a] of [[13,'A','FF',7],[13,'B','FF',6],[13,'C','FF',7],[13,'D','FF',6],[7,'_','IF',4],[7,'_','FI',3],[7,'A','FF',3],[7,'B','FF',3],[7,'C','FF',3],[7,'D','FF',3],[3,'_','IF',1],[3,'_','FI',1]]){let b=qs.slice(pos,pos+n);assert.ok(b.every(q=>DClass(q)===cls&&shape(q)===sh));assert.equal(b.filter(q=>q.ops[0]==='+').length,a);pos+=n}}if(stage===2){assert.ok(qs.slice(0,80).every(q=>q.terms.length===2));assert.deepEqual(qs.slice(80).map(shape),['FFF','IFF','FIF','FFI','IIF','IFI','FII'].flatMap((k,i)=>Array([8,3,3,3,1,1,1][i]).fill(k)))}if(stage===3)assert.deepEqual(count(qs.slice(0,50),shapes.slice(0,3),shape),[40,5,5]);if(stage===4)assert.deepEqual(count(qs.slice(0,30),shapes.slice(0,3),shape),[24,3,3])};
const subset=(a,b)=>{let bc=b.slice();for(const x of a){let i=bc.indexOf(x);if(i<0)return false;bc.splice(i,1)}return true};
function checkExam(qs,phase){assert.equal(qs.length,6);for(let i=0;i<6;i++){checkQuestion(qs[i],phase,'exam');assert.equal(qs[i].number,i+1)}assert.equal(new Set(qs.map(abKey)).size,6);let c=qs.map(q=>keyTerms(normalized(q))),rev=qs.map(q=>keyTerms(normalized(q).map(([n,d])=>[-n,d])));for(let i=0;i<6;i++)for(let j=i+1;j<6;j++){assert.ok(!subset(c[i],c[j])&&!subset(rev[i],c[j])&&!subset(c[j],c[i])&&!subset(rev[j],c[i]))}
 let two=qs.filter(q=>q.terms.length===2),three=qs.filter(q=>q.terms.length===3),f=qs.flatMap(q=>q.terms.filter(t=>t[1]>1)),tk=f.filter(([n,d])=>Math.abs(n)>=d).length,rs=count(qs,['R0','R1','R2','R3'],R);if(phase==='early'){assert.equal(two.length,6);assert.equal(f.length,11);assert.equal(tk,3);assert.deepEqual(rs,[4,1,1,0]);assert.deepEqual(count(qs,['FF'],shape),[5]);assert.equal(qs.filter(q=>q.answer[0]>0).length,4);assert.equal(qs.filter(q=>q.ops[0]==='+').length,3);for(const q of qs)assert.equal(R(q),DClass(q)==='A'?'R2':DClass(q)==='B'?'R1':'R0')}else{assert.equal(two.length,3);assert.equal(three.length,3);assert.ok(qs.slice(0,3).every(q=>q.terms.length===2));assert.ok(f.length===11||f.length===12);assert.equal(tk,5);assert.ok([[3,2,1,0],[3,2,0,1],[4,2,0,0]].some(x=>JSON.stringify(x)===JSON.stringify(rs)));assert.equal(new Set(three.map(shape)).size,3);assert.equal(three.filter(q=>shape(q)==='FFF').length,1);let fq=three.find(q=>shape(q)==='FFF');assert.notEqual(DClass(fq),'E');assert.equal(DClass(fq)==='F',R(fq)==='R2'||R(fq)==='R3');assert.deepEqual(three.map(q=>q.ops.join('')).sort(),['+-','-+','--']);assert.deepEqual(three.map(q=>q.terms.filter(t=>t[0]<0).length).sort(),[1,2,3]);assert.deepEqual(three.map(q=>normalized(q).filter(t=>t[0]>0).length).sort(),[1,2,2]);let digit=two.filter(q=>q.terms.some(([n,d])=>Math.abs(n)>=10||d>=10)).length;assert.ok(digit===1||digit===2);assert.ok(two.every(q=>q.terms.flatMap(([n,d])=>[Math.abs(n),d]).filter(x=>x>=10).length<=2))}
 return {phase,rs,keys:c,answers:qs.map(abKey)}};
const typeChars=async(p,s)=>{for(const k of String(s))await p.keyboard.press(k)};
async function putPair(p,n,d,first=true,force=false){if(n<0)await p.keyboard.press('-');else if(!first)await p.keyboard.press('+');if(d===1&&!force){await typeChars(p,Math.abs(n));return}await typeChars(p,d);await p.locator('[data-math-key="frac"]').click();await typeChars(p,Math.abs(n));await p.keyboard.press('ArrowRight')}
const input=async(p,v)=>{if(await p.locator('#backControlButton').innerText()==='全消去')await p.locator('#backControlButton').click();await p.locator('#answerEditor').focus();if(typeof v==='string'||typeof v==='number')await typeChars(p,v);else if(Array.isArray(v))await putPair(p,...v);else if(v.terms){for(let i=0;i<v.terms.length;i++)await putPair(p,...v.terms[i],i===0,true)}else if(v.fraction){await putPair(p,...v.fraction,true,true)}else if(v.numexpr){await typeChars(p,v.den);await p.locator('[data-math-key="frac"]').click();await typeChars(p,v.numexpr);await p.keyboard.press('ArrowRight')}else throw Error('unsupported input fixture');};
const submit=async(p,v)=>{await input(p,v);await judge(p)};
const result=p=>p.locator('#examResultDialog'),award=p=>p.locator('#examBadgeAwardDialog'),pAward=p=>p.locator('#badgeAwardDialog'),fail=p=>p.locator('#examResultSaveFailureDialog');
const waitResult=async p=>{await result(p).waitFor({state:'visible'});await waitState(p,'finished')};
const exitResult=async p=>{await result(p).getByRole('button',{name:'終了する',exact:true}).click();await view(p,'start')};
const startRecords=async p=>{await p.locator('[data-menu="学習記録"]').click();await view(p,'records')};
const actualExam=async p=>{const a=await getAudit(p),x=a.responses.filter(r=>r.result?.ok).at(-1);assert.ok(x,'native worker response');return x.result.set};
const clear=async(p,qs,phase)=>{for(let i=0;i<qs.length;i++){let label=await p.locator('#practiceScreen .question-label').innerText();if(phase==='early'&&needs(qs[i]))await submit(p,converted(qs[i]));await submit(p,exact(qs[i]));if(i<qs.length-1)await p.waitForFunction(l=>document.querySelector('#practiceScreen .question-label').textContent!==l,label)}};
const crossing=(phase='early',round=1,stars=80)=>{const r=JSON.parse(record(MATERIAL,{round,stars,clear:100,notice:phase==='late'?{late:true}:{}}));Object.assign(r.exam.phases[phase],{examCount:9,clearCount:9,noMistakeClearCount:9,totalCorrect:54,bestTime:123456,lastExamAt:fixtureTime});r.exam.lastUpdated=fixtureTime;return JSON.stringify(r)};
const openReset=async p=>{await p.locator('#versionLabel').click();await p.locator('#appInfoCreator').click();await p.locator('#resetOverlay').waitFor({state:'visible'})};
const reset=async(p,scope)=>{await p.locator('[data-reset-scope="'+scope+'"]').click();await p.locator('#resetConfirmOverlay').waitFor({state:'visible'});assert.match(await p.locator('#resetConfirmTarget').innerText(),/112104/);await p.locator('#resetExecute').click();await p.waitForFunction(()=>/初期化しました/.test(document.querySelector('#resetStatus')?.textContent));await p.locator('#resetConfirmOverlay').waitFor({state:'hidden'})};
(async()=>{let browser;try{
 await prepareRounds();await new Promise((r,j)=>server.listen(0,'127.0.0.1',r).once('error',j));const base='http://127.0.0.1:'+server.address().port;
 browser=await chromium.launch({headless:true,args:['--no-sandbox'],...(exe?{executablePath:exe}:{})});report.browser=browser.version();
 await test('B01 actual S1 fresh generation for two learners, deterministic order and reload','actual formal product',async()=>{
  let snapshots=[];for(const member of ['1111','1112'])await withContext(browser,async c=>{const p=await setup(c,base,{raw:null,member});await openList(p);await waitRaw(p,'r.round.currentRound.questionOrder.length===100');const r=(await obj(p)).round.currentRound,qs=r.questionOrder.map(k=>r.questions[k]);checkPractice(qs,1);assert.deepEqual(qs,generatedRounds[1].questions);const b=await read(p);await reopen(p);await openList(p);assert.equal(await read(p),b);snapshots.push({seed:r.seed,questions:qs})});assert.deepEqual(...snapshots);return {same:100,seed:snapshots[0].seed}
 });
 await test('B02 S1 required common denominator pending → excessive denominator pending → force target0 → 2 mistakes model → manually clear ☆ then ★','actual formal fractions via physical/keypad',()=>withContext(browser,async c=>{
 const q=generatedRounds[1].questions.find(x=>needs(x)&&x.answer[1]>1),p=await setup(c,base,{raw:record(MATERIAL,{clear:q.number-1,stars:q.number-1})});await openList(p);await select(p,q.number);let b=await read(p);await submit(p,exact(q));assert.equal(await read(p),b);assert.equal(await p.locator('#derivationNotebook .note-row').count(),0);let D=denom(q),prod=q.terms.reduce((a,t)=>a*t[1],1),excess=D*(Math.floor(prod/D)+1);await submit(p,converted(q,excess));assert.match(await p.locator('#derivationHintBody').innerText(),/もう少し小さい数で計算しよう。/);assert.equal(await read(p),b);assert.equal(await p.locator('#derivationNotebook .note-row').count(),0);
 for(let i=1;i<=4;i++){await submit(p,Number(wrong(q))+i-1);await waitRaw(p,'r.practice.totalIncorrect==='+i);if(i===1){const raw=await read(p);await judge(p);assert.equal(await read(p),raw);}if(i===2){assert.equal(await p.locator('#derivationNotebook .note-row[data-model="true"]').count(),0);assert.match(await p.locator('#derivationHintFormula').textContent(),/入力したら判定しよう/);assert.equal(await p.locator('#derivationHintHeading').innerText(),'途中式を使って考えよう');}}const mod=p.locator('#derivationHintFormula').locator('span').first();assert.equal(await p.locator('#derivationNotebook .note-row[data-model="true"]').count(),0);assert.match(await p.locator('#derivationHintFormula').textContent(),/入力したら判定しよう/);assert.equal(await p.locator('#derivationHintHeading').innerText(),'途中式を使って考えよう');await mod.locator('mjx-container').waitFor({state:'visible'});const modelText=await p.evaluate(()=>window.__stage72ReadForcedTex()),modelPairs=[...modelText.matchAll(/([+-]?)\\(?:d?frac)\{(-?\d+)\}\{(\d+)\}/g)].map(m=>[(m[1]==='-'?-1:1)*Number(m[2]),Number(m[3])]);assert.deepEqual(modelPairs,converted(q).terms);assert.equal((await obj(p)).practice.totalCorrect,q.number-1);await submit(p,converted(q));await p.waitForFunction(()=>document.querySelector('#derivationNotebook .note-row.is-correct:not([data-model="true"])'));await submit(p,exact(q));await waitRaw(p,'r.practice.totalCorrect==='+q.number);let a=await obj(p),k='q'+String(q.number).padStart(3,'0');assert.equal(a.round.currentRound.progress[k].latestClearNoMiss,false);await toList(p);await select(p,q.number);await p.locator('#judgeDerivationButton').filter({hasText:'再挑戦'}).click();await p.waitForFunction(()=>document.querySelector('#judgeDerivationButton').textContent==='判定');await submit(p,converted(q));await submit(p,exact(q));await waitRaw(p,'r.round.currentRound.progress.'+k+'.latestClearNoMiss===true');a=await obj(p);assert.equal(a.round.currentRound.progress[k].hasFirstAttemptMistake,true);assert.equal(a.round.currentRound.clearCount,1);assert.equal(a.round.currentRound.noMissClearCount,q.number-1);await toList(p);let stable=await read(p);await select(p,q.number);assert.ok(await p.locator('#judgeDerivationButton').isDisabled());await toList(p);assert.equal(await read(p),stable);return {q,common:converted(q)}
 }));
 await test('B03 S2 101–180 drill direct final vs 181–200 required common denominator','actual 120 learning/380 drill boundary',async()=>{
 const drill=generatedRounds[2].questions.slice(0,80).find(q=>needs(q)&&q.answer[1]>1),learn=generatedRounds[2].questions.slice(80).find(q=>needs(q)&&q.answer[1]>1);assert.ok(drill&&learn);for(const q of [drill,learn])await withContext(browser,async c=>{const p=await setup(c,base,{raw:record(MATERIAL,{round:2,clear:q.number-101,stars:q.number-101})});await openList(p);await select(p,q.number-100);const b=await read(p);await submit(p,exact(q));if(learning(q)){assert.equal(await read(p),b);assert.equal(await p.locator('#derivationNotebook .note-row').count(),0);await submit(p,converted(q));await submit(p,exact(q))}await waitRaw(p,'r.practice.totalCorrect==='+q.number)});return {drill:drill.number,learning:learn.number}
 });
 await test('B04 actual S2 200th star learning badge → S3 → late exam notice; all three prior raw untouched','actual formal product',()=>withContext(browser,async c=>{
 const p=await setup(c,base,{raw:record(MATERIAL,{round:2,clear:99,stars:99})});const pre=await prevRaw(p);await openList(p);await select(p,100);const q=generatedRounds[2].questions[99];if(needs(q))await submit(p,converted(q));await submit(p,exact(q));await pAward(p).waitFor({state:'visible'});let a=await obj(p);assert.equal(a.badges.learning.starCount,200);assert.ok(a.round.currentRound.completedAt);assert.equal(await pAward(p).getAttribute('data-combined-stage'),'2');await p.locator('#badgeAwardNextStage').click();await waitRaw(p,'r.round.currentRound.roundNumber===3');a=await obj(p);assert.deepEqual(a.round.currentRound.questionOrder.map(k=>a.round.currentRound.questions[k]),generatedRounds[3].questions);await reopen(p);await active(p,{notice:true});let s=await actualExam(p);checkExam(s.questions,'late');await abortConfirm(p,true);assert.equal((await obj(p)).examPhaseNotice.late,true);assert.deepEqual(await prevRaw(p),pre);return {stage:3,phase:'late'}
 }));
 for(const phase of ['early','late'])await test('B05 '+phase+' native Worker generation → exact mathematical clear → single formal save/3 series award → review/recent','actual formal product',()=>withContext(browser,async c=>{
  const p=await setup(c,base,{raw:crossing(phase,phase==='early'?1:2,phase==='early'?80:100),controlled:true});await active(p);const s=await actualExam(p),stats=checkExam(s.questions,phase);assert.equal(s.phase,phase);expectPoint(await displays(p),5,3);const startDisplay=(await getAudit(p)).states.find(x=>x.attribute==='data-exam-state'&&x.current==='initial-render');assert.ok(startDisplay);assert.equal(startDisplay.total,'5:00');assert.equal(startDisplay.row,'45.0');const nowDisplay=await displays(p);assert.ok(Number(nowDisplay.row)>0&&Number(nowDisplay.row)<=45);const before=await obj(p),pre=await prevRaw(p);await clear(p,s.questions,phase);await award(p).waitFor({state:'visible'});const a=await obj(p),h=a.exam.history;assert.equal(h.seed,s.seed);assert.equal(h.result,'clear');assert.equal(h.correctCount,6);assert.equal(h.noMistakeQuestionCount,6);assert.deepEqual(h.questions.map(x=>x.question),s.questions);assert.equal(a.exam.phases[phase].examCount,10);assert.equal(a.exam.phases[phase].noMistakeClearCount,10);for(const k of ['attempt','clear','perfect'])assert.match(a.examBadges[k][0],/^\d{4}-\d{2}-\d{2}$/);assert.deepEqual(a.practice,before.practice);assert.deepEqual(a.round,before.round);assert.equal((await getAudit(p)).writeCalls.filter(x=>x.formal&&x.done).length,1);await p.keyboard.press('Enter');await waitResult(p);let saved=await read(p);await result(p).getByRole('button',{name:'結果を見る',exact:true}).click();await p.locator('#practiceScreen[data-review-mode="true"]').waitFor({state:'visible'});await p.keyboard.press('ArrowRight');assert.match(await p.locator('.question-label').last().innerText(),/第 2 問/);await p.keyboard.press('Backspace');await waitResult(p);await exitResult(p);await startRecords(p);assert.equal(await p.locator('#recordAttempts').innerText(),'10回');await p.locator('#recordLatestResult').click();await p.locator('#practiceScreen[data-review-mode="true"]').waitFor({state:'visible'});await p.keyboard.press('Backspace');await view(p,'records');assert.equal(await read(p),saved);assert.deepEqual(await prevRaw(p),pre);return {seed:s.seed,...stats}
 }));
 await test('B06 early required denominator skip pending without LP/TP/history, then TP3/LP5, fresh seed','actual formal product controlled monotonic clock',()=>withContext(browser,async c=>{
 const p=await setup(c,base,{raw:record(MATERIAL),controlled:true});await active(p);let s=await actualExam(p),i=s.questions.findIndex(needs);assert.ok(i>=0);for(let j=0;j<i;j++){await submit(p,exact(s.questions[j]));await p.waitForFunction(n=>document.querySelector('#practiceScreen .question-label').textContent.includes('第 '+n+' 問'),j+2)}const q=s.questions[i],before=await read(p);await submit(p,exact(q));expectPoint(await displays(p),5,3);assert.equal(await read(p),before);assert.match(await p.locator('#derivationHintBody').innerText(),/途中式も検定内容になってるよ/);const pendingInput=await p.locator('#answerEditor').textContent();assert.match(pendingInput,/\dfrac|[0-9]/);await p.locator('#backControlButton').click();await waitState(p,'active');expectPoint(await displays(p),5,3);assert.equal(await read(p),before);const emptyInput=await p.locator('#answerEditor').textContent();assert.notEqual(emptyInput,pendingInput);assert.doesNotMatch(emptyInput.replace(/\\color\{[^}]*\}\{\\vert\}/g,''),/[0-9]/);console.log('B06 pending cleared',JSON.stringify({q,pendingInput,emptyInput}));await submit(p,converted(q));console.log('B06 converted',JSON.stringify({heading:await p.locator('#derivationHintHeading').innerText(),input:await p.locator('#answerEditor').textContent(),points:await displays(p)}));await submit(p,exact(q));await p.waitForFunction(n=>document.querySelector('#practiceScreen .question-label').textContent.includes('第 '+n+' 問'),i+2);for(let j=2;j>=0;j--){await setOffset(p,45001);await p.waitForFunction(j=>document.querySelector('#examTP').getAttribute('aria-label')==='TP 残り'+j,j)}await waitResult(p);let h=(await obj(p)).exam.history;assert.equal(h.result,'rowTimeoutLimit');assert.equal(h.correctCount,i+1);assert.equal(h.rowTimeoutCount,3);assert.deepEqual(h.questions[i].answers.map(x=>x.result),['pending','intermediate','correct']);assert.equal(await p.locator('#derivationNotebook .note-row[data-model="true"]').count(),0);await exitResult(p);await active(p);let next=await actualExam(p);assert.notEqual(s.seed,next.seed);for(let j=4;j>=0;j--){await submit(p,Number(wrong(next.questions[0]))+4-j);if(j===4){await judge(p);expectPoint(await displays(p),4,3);}if(j)await p.waitForFunction(j=>document.querySelector('#examLP').getAttribute('aria-label')==='LP 残り'+j,j)}await waitResult(p);h=(await obj(p)).exam.history;assert.equal(h.result,'mistakeLimit');assert.equal(h.incorrectCount,5);assert.equal(await p.locator('#derivationNotebook .note-row[data-model="true"]').count(),0);return {seeds:[s.seed,next.seed],outcome:h.result}
 }));
 await test('REVISION old authentic v2 exercise fixture protected, manual practice-only Worker reset preserves exam and other keys','isolated actual product and old generated mathematical record',()=>withContext(browser,async c=>{
  const r=JSON.parse(crossing('early',1,80)),old=require('./fixtures/112104-v2-practice.json'),order=r.round.currentRound.questionOrder;
  r.round.currentRound.questions=Object.fromEntries(old.map((q,i)=>[order[i],q]));r.round.currentRound.generationVersion=2;r.round.currentRound.seed='mathlab:112104:2:1:practice';
  const raw=JSON.stringify(r),p=await setup(c,base,{raw,member:'9999'}),others=await allRaw(p);
  if(await p.locator('#learningSaveFailureDialog').isVisible())await p.locator('#learningSaveFailureDialog').getByRole('button',{name:'閉じる'}).click();
  await p.locator('[data-menu="問題演習"]').click();await p.locator('#learningSaveFailureDialog').waitFor({state:'visible'});
  assert.equal(await read(p),raw);await p.locator('#learningSaveFailureDialog').getByRole('button',{name:'閉じる'}).click();
  await openReset(p);await reset(p,'practice');const a=await obj(p),after=await allRaw(p);
  assert.equal(a.round.currentRound.generationVersion,5);assert.notEqual(a.practice.resetEpoch,r.practice.resetEpoch);
  assert.deepEqual(a.exam,r.exam);assert.deepEqual(a.examBadges,r.examBadges);assert.deepEqual(a.round.currentRound.questionOrder.map(k=>a.round.currentRound.questions[k]),generatedRounds[1].questions);
  delete others[examKey(MATERIAL)];delete after[examKey(MATERIAL)];assert.deepEqual(after,others);
  const saved=await read(p);await reopen(p);assert.equal(await read(p),saved);return {generationVersion:a.round.currentRound.generationVersion};
 }));
 await test('REVISION old authentic v3 exercise fixture protected, manual practice-only Worker reset preserves exam and other keys','isolated actual product and old generated mathematical record',()=>withContext(browser,async c=>{
  const r=JSON.parse(crossing('early',1,80)),old=require('./fixtures/112104-v3-practice.json'),order=r.round.currentRound.questionOrder;
  r.round.currentRound.questions=Object.fromEntries(old.map((q,i)=>[order[i],q]));r.round.currentRound.generationVersion=3;r.round.currentRound.seed='mathlab:112104:3:1:practice';
  const raw=JSON.stringify(r),p=await setup(c,base,{raw,member:'9999'}),others=await allRaw(p);
  if(await p.locator('#learningSaveFailureDialog').isVisible())await p.locator('#learningSaveFailureDialog').getByRole('button',{name:'閉じる'}).click();
  await p.locator('[data-menu="問題演習"]').click();await p.locator('#learningSaveFailureDialog').waitFor({state:'visible'});
  assert.equal(await read(p),raw);await p.locator('#learningSaveFailureDialog').getByRole('button',{name:'閉じる'}).click();
  await openReset(p);await reset(p,'practice');const a=await obj(p),after=await allRaw(p);
  assert.equal(a.round.currentRound.generationVersion,5);assert.notEqual(a.practice.resetEpoch,r.practice.resetEpoch);
  assert.deepEqual(a.exam,r.exam);assert.deepEqual(a.examBadges,r.examBadges);assert.deepEqual(a.round.currentRound.questionOrder.map(k=>a.round.currentRound.questions[k]),generatedRounds[1].questions);
  delete others[examKey(MATERIAL)];delete after[examKey(MATERIAL)];assert.deepEqual(after,others);
  const saved=await read(p);await reopen(p);assert.equal(await read(p),saved);return {generationVersion:a.round.currentRound.generationVersion};
 }));
 await test('REVISION old authentic v4 exercise fixture protected, manual practice-only Worker reset preserves exam and other keys','isolated actual product and old generated mathematical record',()=>withContext(browser,async c=>{
  const r=JSON.parse(crossing('early',1,80)),old=require('./fixtures/112104-v4-practice.json'),order=r.round.currentRound.questionOrder;
  r.round.currentRound.questions=Object.fromEntries(old.map((q,i)=>[order[i],q]));r.round.currentRound.generationVersion=4;r.round.currentRound.seed='mathlab:112104:4:1:practice';
  const raw=JSON.stringify(r),p=await setup(c,base,{raw,member:'9999'}),others=await allRaw(p);
  if(await p.locator('#learningSaveFailureDialog').isVisible())await p.locator('#learningSaveFailureDialog').getByRole('button',{name:'閉じる'}).click();
  await p.locator('[data-menu="問題演習"]').click();await p.locator('#learningSaveFailureDialog').waitFor({state:'visible'});
  assert.equal(await read(p),raw);await p.locator('#learningSaveFailureDialog').getByRole('button',{name:'閉じる'}).click();
  await openReset(p);await reset(p,'practice');const a=await obj(p),after=await allRaw(p);
  assert.equal(a.round.currentRound.generationVersion,5);assert.notEqual(a.practice.resetEpoch,r.practice.resetEpoch);
  assert.deepEqual(a.exam,r.exam);assert.deepEqual(a.examBadges,r.examBadges);assert.deepEqual(a.round.currentRound.questionOrder.map(k=>a.round.currentRound.questions[k]),generatedRounds[1].questions);
  delete others[examKey(MATERIAL)];delete after[examKey(MATERIAL)];assert.deepEqual(after,others);
  const saved=await read(p);await reopen(p);assert.equal(await read(p),saved);return {generationVersion:a.round.currentRound.generationVersion};
 }));
 await test('B07 teacher actual Worker S1 reset → exact regenerated questions, then exam reset only; old raw and other keys protected','actual formal product',()=>withContext(browser,async c=>{
  const p=await setup(c,base,{member:'9999',raw:crossing('early',2,99)});const b=await obj(p),others=await allRaw(p);await openReset(p);await reset(p,'practice');const a=await obj(p);assert.notEqual(a.practice.resetEpoch,b.practice.resetEpoch);assert.deepEqual(a.exam,b.exam);assert.deepEqual(a.examBadges,b.examBadges);assert.equal(a.practice.totalCorrect,0);assert.equal(a.round.currentRound.roundNumber,1);assert.deepEqual(a.round.currentRound.questionOrder.map(k=>a.round.currentRound.questions[k]),generatedRounds[1].questions);const worker=await actualExam(p);assert.equal(worker.mode,'practice');assert.equal(worker.phase,1);assert.deepEqual(worker.questions,generatedRounds[1].questions);await reset(p,'exam');const z=await obj(p);assert.notEqual(z.exam.resetEpoch,a.exam.resetEpoch);assert.deepEqual(z.practice,a.practice);assert.deepEqual(z.round,a.round);assert.equal(z.exam.history,null);assert.equal(z.exam.phases.early.examCount,0);assert.deepEqual(z.examBadges,{attempt:[null,null,null],clear:[null,null,null],perfect:[null,null,null]});let after=await allRaw(p);delete others[examKey(MATERIAL)];delete after[examKey(MATERIAL)];assert.deepEqual(after,others);assert.equal((await getAudit(p)).writeCalls.filter(x=>x.reset&&x.done).length,2);return {practiceEpoch:z.practice.resetEpoch,examEpoch:z.exam.resetEpoch}
 }));
 await test('B08 previous schema/mismatched generation raw remains protected without automatic reset','actual formal product',()=>withContext(browser,async c=>{
  let r=JSON.parse(record(MATERIAL));r.round.currentRound.generationVersion=Math.max(0,r.round.currentRound.generationVersion-1);const raw=JSON.stringify(r),p=await setup(c,base,{raw,member:'9999'});const b=await read(p);if(await p.locator('#learningSaveFailureDialog').isVisible())await p.locator('#learningSaveFailureDialog').getByRole('button',{name:'閉じる'}).click();await p.locator('[data-menu="問題演習"]').click();await p.locator('#learningSaveFailureDialog').waitFor({state:'visible'});assert.equal(await read(p),b);assert.equal((await getAudit(p)).writeCalls.filter(x=>x.done).length,0);return 'previous generated record protected'
 }));
 for(const id of ['112201','112202','112203','112204'])await test('B09 '+id+(id==='112204'?' formal product Worker success; previous 112204 refusal preserved':' newly connected actual formal product Worker success'),'actual product (not synthetic adapter)',()=>withContext(browser,async c=>{
  if(id==='112204'){
   await withContext(browser,async oldContext=>{
    const lp=await setup(oldContext,base,{id,member:'9999',raw:null,scenario:'legacy'}),oldRaw=await read(lp,id),oldAll=await allRaw(lp);
    assert.equal(await lp.evaluate(()=>MathLabMaterial.materialId==='112204'&&typeof MathLabMaterial.generateRound==='function'&&typeof MathLabMaterial.generateExam==='function'&&typeof MathLabMaterial.generate!=='function'),true);
    await menu(lp);await lp.locator('#learningSaveFailureDialog').waitFor({state:'visible'});assert.notEqual(await lp.locator('#practiceScreen').getAttribute('data-exam-state'),'active');
    assert.equal((await getAudit(lp)).created,0);assert.equal(await read(lp,id),oldRaw);assert.deepEqual(await allRaw(lp),oldAll);
   });
  }
  const p=await setup(c,base,{id,member:'9999',raw:null});const b=await read(p,id);
  if(id==='112204'){
   const beforeAll=await allRaw(p);await active(p,{teacherPhase:'early'});const set=await actualExam(p),a=await getAudit(p);
   assert.equal(a.created,1);assert.equal(a.requests.length,1);assert.equal(a.responses.length,1);assert.equal(set.material,id);assert.equal(set.mode,'exam');assert.equal(set.phase,'early');assert.equal(set.questions.length,6);
   assert.equal(await p.evaluate(({r,s})=>MathLabMaterial.validate(r,s).ok,{r:a.requests[0].request,s:set}),true);check112204Early(set.questions,assert);
   expectPoint(await displays(p),5,3);assert.equal(await read(p,id),b);assert.deepEqual(await allRaw(p),beforeAll);assert.equal(a.writeCalls.filter(x=>x.formal&&x.done).length,0);return {id,formalConnected:true,previousAdapterSafeRefusal:true,questions:6,seed:set.seed};
  }
  if(id==='112203'){
   const beforeAll=await allRaw(p);await active(p,{teacherPhase:'early'});const set=await actualExam(p),a=await getAudit(p);
   assert.equal(a.created,1);assert.equal(a.requests.length,1);assert.equal(a.responses.length,1);assert.equal(set.material,id);assert.equal(set.mode,'exam');assert.equal(set.phase,'early');assert.equal(set.questions.length,6);
   assert.equal(await p.evaluate(({r,s})=>MathLabMaterial.validate(r,s).ok,{r:a.requests[0].request,s:set}),true);
   check112203Early(set.questions,assert);
   expectPoint(await displays(p),5,3);assert.equal(await read(p,id),b);assert.deepEqual(await allRaw(p),beforeAll);assert.equal(a.writeCalls.filter(x=>x.formal&&x.done).length,0);return {id,formalConnected:true,questions:6,seed:set.seed};
  }

  if(id==='112202'){
   const beforeAll=await allRaw(p);await active(p,{teacherPhase:'early'});const set=await actualExam(p),a=await getAudit(p);
   assert.equal(a.created,1);assert.equal(a.requests.length,1);assert.equal(a.responses.length,1);assert.equal(set.material,id);assert.equal(set.mode,'exam');assert.equal(set.phase,'early');assert.equal(set.questions.length,8);
   assert.equal(await p.evaluate(({r,s})=>MathLabMaterial.validate(r,s).ok,{r:a.requests[0].request,s:set}),true);
   check112202Early(set.questions,assert);
   expectPoint(await displays(p),5,3);assert.equal(await read(p,id),b);assert.deepEqual(await allRaw(p),beforeAll);assert.equal(a.writeCalls.filter(x=>x.formal&&x.done).length,0);return {id,formalConnected:true,questions:8,seed:set.seed};
  }

  if(id==='112201'){
   const beforeAll=await allRaw(p);await active(p,{teacherPhase:'early'});const set=await actualExam(p),a=await getAudit(p);
   assert.equal(a.created,1);assert.equal(a.requests.length,1);assert.equal(a.responses.length,1);assert.equal(set.material,id);assert.equal(set.mode,'exam');assert.equal(set.phase,'early');assert.equal(set.questions.length,10);
   assert.equal(await p.evaluate(({r,s})=>MathLabMaterial.validate(r,s).ok,{r:a.requests[0].request,s:set}),true);
   check112201Early(set.questions,assert);
   expectPoint(await displays(p),5,3);assert.equal(await read(p,id),b);assert.deepEqual(await allRaw(p),beforeAll);assert.equal(a.writeCalls.filter(x=>x.formal&&x.done).length,0);return {id,formalConnected:true,questions:10,seed:set.seed};
  }
await menu(p);await p.locator('#learningSaveFailureDialog').waitFor({state:'visible'});assert.notEqual(await p.locator('#practiceScreen').getAttribute('data-exam-state'),'active');assert.equal((await getAudit(p)).created,0);assert.equal(await read(p,id),b);return id
 }));
 for(const viewport of [{width:960,height:640},{width:1024,height:768}])await test('B10 actual 112104 MathJax '+viewport.width+' geometry/touch/physical keyboard','actual MathJax3.2.2, product material',async()=>{
  const c=await browser.newContext({viewport,hasTouch:true});try{const p=await setup(c,base,{raw:record(MATERIAL,{clear:0,stars:0}),mathJax:true});await p.locator('[data-menu="問題演習"]').tap();await view(p,'selection');await p.locator('#selectionGrid button').first().tap();await view(p,'practice');await p.waitForFunction(()=>window.MathJax?.version==='3.2.2'&&document.querySelector('#practiceScreen .question-formula mjx-container'));await p.evaluate(()=>document.fonts.ready);let q=generatedRounds[1].questions[0];await input(p,exact(q));await p.locator('#judgeDerivationButton').tap();await waitRaw(p,'r.practice.totalCorrect===1');const geo=await p.evaluate(()=>{const R=e=>e.getBoundingClientRect(),s=R(document.querySelector('#stage')),q=R(document.querySelector('.question-formula mjx-container'));return {mathJax:MathJax.version,formula:q.width>0&&q.height>0&&q.left>=s.left-.5&&q.right<=s.right+.5,keys:[...document.querySelectorAll('.key mjx-container')].length}});assert.ok(geo.formula&&geo.keys>0);return geo}finally{await c.close()}
 });
 for(const fault of ['quota','readback'])await test('B11 '+fault+' actual formal result and acquired badge held until confirmation','native injected LS faults with formal 112104 Worker',()=>withContext(browser,async c=>{
  const p=await setup(c,base,{raw:crossing(),controlled:true});await active(p);const set=await actualExam(p);checkExam(set.questions,'early');const before=await read(p);await p.evaluate(f=>stage107Fault=f,fault);await setOffset(p,300001);await fail(p).waitFor({state:'visible'});assert.equal(await award(p).count(),0);assert.equal(await result(p).count(),0);const pending=await read(p);if(fault==='quota')assert.equal(pending,before);else assert.equal(JSON.parse(pending).exam.phases.early.examCount,10);await p.locator('#examResultSaveRetry').click();await award(p).waitFor({state:'visible'});let a=await obj(p);assert.equal(a.exam.history.result,'timeUp');assert.equal(a.exam.history.elapsedMs,300000);assert.equal(a.exam.phases.early.examCount,10);assert.equal(a.exam.phases.early.clearCount,9);assert.match(a.examBadges.attempt[0],/^\d{4}-\d{2}-\d{2}$/);assert.equal(a.examBadges.clear[0],null);assert.equal((await getAudit(p)).writeCalls.filter(x=>x.formal&&x.done).length,1);if(fault==='readback')assert.equal(await read(p),pending);await p.keyboard.press('Enter');await waitResult(p);const raw=await read(p);await reopen(p);assert.equal(await read(p),raw);assert.equal(await award(p).count(),0);return {result:a.exam.history.result,awards:a.examBadges}
 }));
 await test('B12 real Worker script delayed by network, explicit generation cancel, late reply not adopted; subsequent request succeeds','native actual Worker network delay',()=>withContext(browser,async c=>{
  const p=await setup(c,base,{raw:record(MATERIAL),controlled:true});let delayed=0;const pattern='**/mathlab_generation_worker.js*';await c.route(pattern,async r=>{delayed++;await new Promise(x=>setTimeout(x,600));await r.continue().catch(()=>{})});await enter(p);let b=await read(p);await begin(p);await waitState(p,'generating');await p.keyboard.press('Backspace');assert.equal(await p.locator('#practiceScreen').getAttribute('data-exam-state'),'generating');await back(p);await waitState(p,'entry');await p.waitForTimeout(700);assert.equal(await read(p),b);assert.equal((await getAudit(p)).terminated>=1,true);assert.equal(delayed>=1,true);await c.unroute(pattern);await begin(p);await waitState(p,'active');const s=await actualExam(p);checkExam(s.questions,'early');assert.equal(await read(p),b);await abortConfirm(p,true);return {delayed}
 }));
 await test('B13 pending actual perfect exam award cannot revive after independent actual teacher exam reset','native product contexts with test-only external raw replacement',async()=>{
 const r=crossing(),c1=await browser.newContext({viewport:{width:960,height:640}}),c2=await browser.newContext({viewport:{width:960,height:640}});try{
 const p=await setup(c1,base,{member:'9999',raw:r,controlled:true});await active(p,{teacherPhase:'early'});const prior=await read(p);await p.evaluate(()=>stage107Fault='quota');await setOffset(p,300001);await fail(p).waitFor({state:'visible'});assert.equal(await read(p),prior);
 const q=await setup(c2,base,{member:'9999',raw:prior});await openReset(q);await reset(q,'exam');const next=await read(q);assert.notEqual(JSON.parse(next).exam.resetEpoch,JSON.parse(prior).exam.resetEpoch);const peer=await c1.newPage();await peer.goto(base+'/fx/fast/blank.html');await peer.evaluate(({k,raw})=>localStorage.setItem(k,raw),{k:examKey(MATERIAL),raw:next});await p.locator('#examResultSaveRetry').click();await p.waitForTimeout(250);assert.equal(await read(p),next);assert.equal(await award(p).count(),0);assert.equal(await result(p).count(),0);return 'stale result/award rejected'
 }finally{await c1.close();await c2.close()}
 });
 await test('B14 actual all-stage deterministic 500 questions in browser engine and independent arithmetic','actual product browser engine; not large statistical generation',()=>withContext(browser,async c=>{
  const p=await setup(c,base,{raw:null});const actual=await p.evaluate(async()=>{let out=[];for(let roundNumber=1;roundNumber<=5;roundNumber++){let r=await MathLABEngine.generateRound({roundNumber},MathLabMaterial);if(!r.ok)throw Error(r.code);out.push(r.set)}return out});assert.equal(actual.length,5);for(let i=0;i<5;i++){assert.deepEqual(actual[i],generatedRounds[i+1]);checkPractice(actual[i].questions,i+1)}assert.equal(actual.flatMap(x=>x.questions).filter(learning).length,120);return {stages:5,questions:500,learning:120,drill:380}
 }));
 for(const cfg of [{label:'no prior record',raw:null,open:false},{label:'99 clears/80 stars',raw:()=>record('112103',{round:1,stars:80,clear:99}),open:false},{label:'100 clears/79 stars',raw:()=>record('112103',{round:1,stars:79,clear:100}),open:false},{label:'100 clears/80 stars',raw:()=>record('112103',{round:1,stars:80,clear:100}),open:true}])await test('B15 actual 112103 prerequisite '+cfg.label+' → 112104 platform/direct entry','formal products native platform',()=>withContext(browser,async c=>{
 const raw=cfg.raw===null?null:cfg.raw(),p=await setup(c,base,{id:'112103',raw});await p.goto(base+'/fx/fast/index.html');await p.waitForFunction(()=>document.querySelector('main')?.style.visibility==='visible');if(raw===null){await p.evaluate(()=>localStorage.removeItem('mathlab_test_112103'));await p.reload();await p.waitForFunction(()=>document.querySelector('main')?.style.visibility==='visible')}let prior=await prevRaw(p);await p.locator('#gradeView [data-grade="1"]').click();await p.locator('#unitView [data-unit="112"]').click();const room=p.locator('#materialView .room').filter({hasText:'112104'});if(cfg.open){assert.match(await room.innerText(),/入室/);assert.ok(await room.getAttribute('href'));await room.click();await p.waitForURL(/material=112104/);await p.waitForFunction(()=>document.querySelector('#stage').style.visibility==='visible');assert.ok(await p.locator('[data-menu="問題演習"]').isVisible());let a=await obj(p);assert.equal(a.practice.totalCorrect,0);assert.equal(a.round.currentRound.roundNumber,1);assert.deepEqual(a.round.currentRound.questionOrder.map(k=>a.round.currentRound.questions[k]),generatedRounds[1].questions)}else{assert.equal(await room.getAttribute('href'),null);assert.match(await room.innerText(),/施錠中|確認できません/);await room.click();await p.locator('#accessDialog').waitFor({state:'visible'});await p.locator('#accessClose').click();await p.goto(base+'/fx/fast/mathlab.html?material=112104');await p.locator('#directAccess').waitFor({state:'visible'});assert.equal(await p.locator('#stage').evaluate(e=>e.inert),true);assert.equal(await read(p),null)}assert.deepEqual(await prevRaw(p),prior);return {allowed:cfg.open}
 }));
 await test('B16 teacher9999 bypass then member identity change, direct/re-entry prerequisite denial','formal product native membership/IDB',()=>withContext(browser,async c=>{
   const p=await setup(c,base,{raw:record(MATERIAL,{clear:0,stars:0}),member:'9999',preRaw:null,pre2Raw:null,pre3Raw:null});await openList(p);await select(p,1);await input(p,exact(generatedRounds[1].questions[0]));const b=await read(p),peer=await c.newPage();await peer.goto(base+'/fx/fast/blank.html');await peer.evaluate(()=>localStorage.setItem('mathlab_number','1111'));await p.waitForTimeout(100);await judge(p);await p.locator('#learningSaveFailureDialog').waitFor({state:'visible'});assert.equal(await read(p),b);await p.reload();await p.locator('#directAccess').waitFor({state:'visible'});assert.equal(await p.locator('#stage').evaluate(e=>e.inert),true);assert.equal(await read(p),b);return 'teacher exception rechecked'
 }));
 await test('B17 exact integer reduction: denominator1 final rejected, then standard integer accepted','formal rational UI',()=>withContext(browser,async c=>{
 const q=generatedRounds[1].questions.find(x=>R(x)==='R2'&&needs(x))||generatedRounds[1].questions.find(x=>R(x)==='R2'),p=await setup(c,base,{raw:record(MATERIAL,{clear:q.number-1,stars:q.number-1})});await openList(p);await select(p,q.number);if(needs(q))await submit(p,converted(q));else await submit(p,{fraction:[sumNum(q),denom(q)]});await submit(p,{fraction:[exact(q)[0],1]});await waitRaw(p,'r.practice.totalIncorrect===1');await submit(p,exact(q));await waitRaw(p,'r.practice.totalCorrect==='+q.number);return {q,answer:exact(q)}
 }));
 await test('B18 fraction keypad/physical slash/vertical arrows/backspace/full clear no automatic grading, then exact result','formal product native input',()=>withContext(browser,async c=>{
 const q=generatedRounds[1].questions[0],p=await setup(c,base,{raw:record(MATERIAL,{clear:0,stars:0})});await openList(p);await select(p,1);let before=await read(p);await p.locator('[data-pad-switch="B"]').click();assert.ok(await p.locator('#keypadBPage').isVisible());await p.locator('[data-pad-switch="A"]').click();await p.locator('#answerEditor').focus();await p.keyboard.press('5');await p.keyboard.press('/');await p.keyboard.press('1');await p.keyboard.press('ArrowDown');await p.keyboard.press('ArrowUp');await p.keyboard.press('2');await p.keyboard.press('ArrowRight');await p.locator('#stepControlButton').click();assert.equal(await read(p),before);await p.locator('#backControlButton').click();assert.equal(await read(p),before);await submit(p,exact(q));if(needs(q)){await submit(p,converted(q));await submit(p,exact(q))}await waitRaw(p,'r.practice.totalCorrect===1');return {q}
 }));
 for(const id of ['112101','112102','112103'])await test('B19 actual '+id+' preserved earlier material ordinary path','actual preceding material',()=>withContext(browser,async c=>{
 const p=await setup(c,base,{id,raw:record(id,{round:1,stars:0,clear:0})});await openList(p);await select(p,1);const q=(id==='112101'?preRounds:id==='112102'?pre2Rounds:pre3Rounds)[1].questions[0],n=q.terms.reduce((a,t,i)=>a+t[0]*(i&&q.ops[i-1]==='-'?-1:1),0);assert.deepEqual(q.answer,[n,1]);await submit(p,id==='112101'?'+'+n:n);await p.waitForFunction(k=>JSON.parse(localStorage.getItem(k)).practice.totalCorrect===1,examKey(id));assert.equal(await read(p,'112104'),null);return {answer:n}
 }));
 await test('B20 100 cumulative stars still early exam; S2 full proof/200 required for late','native actual Worker and phase policy',()=>withContext(browser,async c=>{
  const p=await setup(c,base,{raw:record(MATERIAL,{round:2,clear:0,stars:0}),controlled:true});await active(p);let s=await actualExam(p);assert.equal(s.phase,'early');checkExam(s.questions,'early');await abortConfirm(p,true);assert.equal((await obj(p)).examPhaseNotice.late,false);return {phase:s.phase,cumulativeStars:100}
 }));
 for(const viewport of [{width:960,height:640},{width:1024,height:768}])await test('B21 actual 3-term 3-fraction MathJax '+viewport.width+' question/note/input geometry','real MathJax3.2.2, formal fractions auto sizing',async()=>{
 const c=await browser.newContext({viewport,hasTouch:true});try{
 const q=generatedRounds[2].questions.filter(x=>shape(x)==='FFF'&&needs(x)&&x.answer[1]>1).sort((a,b)=>Math.max(...converted(b).terms.map(t=>Math.abs(t[0])))-Math.max(...converted(a).terms.map(t=>Math.abs(t[0]))))[0];assert.ok(q);const p=await setup(c,base,{raw:record(MATERIAL,{round:2,clear:q.number-101,stars:q.number-101}),mathJax:true});await p.locator('[data-menu="問題演習"]').tap();await view(p,'selection');await p.locator('#selectionGrid button').nth(q.number-101).tap();await view(p,'practice');await p.waitForFunction(()=>window.MathJax?.version==='3.2.2'&&document.querySelector('#practiceScreen .question-formula mjx-container'));await p.evaluate(()=>document.fonts.ready);
 await input(p,converted(q));await p.waitForFunction(()=>document.querySelectorAll('#answerEditor mjx-mfrac').length===3);await p.evaluate(()=>document.fonts.ready);const before=await p.evaluate(()=>{const R=e=>e.getBoundingClientRect(),ed=document.querySelector('#answerEditor'),a=R(ed.closest('.input-side')),m=R(ed.querySelector('mjx-container'));return {w:m.width,h:m.height,fontSize:getComputedStyle(ed).fontSize,fractions:ed.querySelectorAll('mjx-mfrac').length,available:{w:a.width,h:a.height},inside:m.left>=a.left-.75&&m.right<=a.right+.75&&m.top>=a.top-.75&&m.bottom<=a.bottom+.75}});await p.locator('#judgeDerivationButton').tap();await p.locator('#derivationNotebook .note-row.is-correct').waitFor({state:'visible'});await p.waitForFunction(()=>document.querySelector('#derivationNotebook .note-row.is-correct .note-right mjx-container'));await p.evaluate(()=>document.fonts.ready);
 const geo=await p.evaluate(()=>{const R=e=>e.getBoundingClientRect(),within=(a,b)=>a.left>=b.left-.75&&a.right<=b.right+.75&&a.top>=b.top-.75&&a.bottom<=b.bottom+.75,stage=R(document.querySelector('#stage')),q=R(document.querySelector('.question-formula mjx-container')),row=R(document.querySelector('#derivationNotebook .note-row.is-correct')),math=R(document.querySelector('#derivationNotebook .note-row.is-correct .note-right mjx-container'));return {version:MathJax.version,formula:within(q,stage),notebook:within(math,row),q:{w:q.width,h:q.height},row:{w:row.width,h:row.height},math:{w:math.width,h:math.height}}});assert.ok(geo.formula&&geo.notebook&&before.inside);await input(p,exact(q));await p.locator('#judgeDerivationButton').tap();await waitRaw(p,'r.practice.totalCorrect==='+q.number);return {geometry:geo,input:before}
 }finally{await c.close()}
 });
 await test('B22 forced common denominator target released by valid simultaneous denominator/numerator-expression progress','actual formal 112104 and common forced-target contract',()=>withContext(browser,async c=>{
 const q=generatedRounds[1].questions.find(x=>needs(x)&&x.answer[1]>1&&x.terms.every(t=>t[0]>0)),p=await setup(c,base,{raw:record(MATERIAL,{clear:q.number-1,stars:q.number-1})});await openList(p);await select(p,q.number);for(let i=1;i<=2;i++){await submit(p,Number(wrong(q))+i-1);await waitRaw(p,'r.practice.totalIncorrect==='+i)}let D=denom(q),ns=normalized(q).map(([n,d])=>n*D/d),numexpr=ns.map((n,i)=>i&&n>=0?'+'+n:String(n)).join('');await submit(p,{numexpr,den:D});await p.waitForFunction(()=>document.querySelector('#derivationNotebook .note-row.is-correct:not([data-model="true"])'));await submit(p,exact(q));await waitRaw(p,'r.practice.totalCorrect==='+q.number);assert.equal((await obj(p)).practice.totalIncorrect,2);assert.equal(await p.locator('#derivationNotebook .note-row[data-model="true"]').count(),0);return {q,numexpr,D}
 }));
 }catch(e){report.fatal=e.stack||String(e);console.error('FATAL',report.fatal)}
 finally{if(browser)await browser.close().catch(()=>{});if(server.listening)await new Promise(r=>server.close(r));report.passed=report.cases.filter(x=>x.pass).length;report.total=report.cases.length;if(output){fs.mkdirSync(path.dirname(path.resolve(output)),{recursive:true});fs.writeFileSync(output,JSON.stringify(report,null,2)+'\n')}console.log(JSON.stringify({browser:report.browser,passed:report.passed,total:report.total,fatal:report.fatal},null,2));if(report.fatal||report.passed!==report.total)process.exitCode=1}
})();
