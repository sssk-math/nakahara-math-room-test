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
const report={scope:'Actual product 112103 material, common HTML/index, native Worker/IndexedDB/LocalStorage and MathJax 3.2.2. Only isolated synthetic learner records and controlled faults; no synthetic material adapter.',artifacts:Object.fromEntries([...Object.entries(files),['mathlab-stage11-112103-browser.cjs',fs.readFileSync(__filename)],...assetFiles].map(([n,b])=>[n,hash(b)])),browser:null,cases:[],fatal:null};
const allowed=new Set(['fast','slowgen','timeoutgen','valFail','legacy','oldView','resetNever','resetSlow','resetBeyondExamLimit','resetThrown','resetValidatorReject','resetValidatorThrow','genFail','badMath','badCount','badId','badDuplicate','nestedOnly','nestedInvalid','nestedS0']);
const server=http.createServer((req,res)=>{
 const url=new URL(req.url,'http://localhost'),m=url.pathname.match(/^\/fx\/([A-Za-z0-9]+)\/(.+)$/);if(!m||!allowed.has(m[1]))return res.writeHead(404).end();
 const [_,scenario,file]=m;if(file==='blank.html'){res.setHeader('content-type','text/html');return res.end('<!doctype html><title>isolated external writer</title>')}const material=file.match(/^(112\d{3})_mathlab\.js$/);
 if(scenario==='legacy'&&file==='112204_mathlab.js'){res.setHeader('content-type','text/javascript');return res.end(legacy204.bytes);}
 if(Object.hasOwn(files,file)){res.setHeader('content-type',file.endsWith('.html')?'text/html':file.endsWith('.css')?'text/css':'text/javascript');return res.end(files[file])}
 const p=path.resolve(root,file);if(!p.startsWith(root+path.sep))return res.writeHead(403).end();
 fs.readFile(p,(e,b)=>{if(e)return res.writeHead(404).end();res.setHeader('content-type',file.endsWith('.html')?'text/html':file.endsWith('.css')?'text/css':file.endsWith('.js')?'text/javascript':file.endsWith('.png')?'image/png':file.endsWith('.svg')?'image/svg+xml':'application/octet-stream');res.end(b)})
});
const examKey=id=>'mathlab_test_'+id,fixtureTime='2026-12-27T00:00:00Z';
const vm=require('node:vm');const sandbox=vm.createContext({console,structuredClone,crypto:require('node:crypto').webcrypto,performance,setTimeout,clearTimeout});sandbox.window=sandbox;
vm.runInContext(files['mathlab_engine.js'].toString(),sandbox);vm.runInContext(files['112103_mathlab.js'].toString(),sandbox);
let generatedRounds={},preRounds={},pre2Rounds={};
const preSandbox=vm.createContext({console,structuredClone,crypto:require('node:crypto').webcrypto,performance,setTimeout,clearTimeout});preSandbox.window=preSandbox;vm.runInContext(files['mathlab_engine.js'].toString(),preSandbox);vm.runInContext(files['112101_mathlab.js'].toString(),preSandbox);
const pre2Sandbox=vm.createContext({console,structuredClone,crypto:require('node:crypto').webcrypto,performance,setTimeout,clearTimeout});pre2Sandbox.window=pre2Sandbox;vm.runInContext(files['mathlab_engine.js'].toString(),pre2Sandbox);vm.runInContext(files['112102_mathlab.js'].toString(),pre2Sandbox);
async function prepareRounds(){
 assert.equal(sandbox.MathLabMaterial.metadata.materialId,'112103');assert.equal(sandbox.MathLabMaterial.metadata.learningStageEnd,1);
 for(let stage=1;stage<=5;stage++){const x=await vm.runInContext('MathLABEngine.generateRound({roundNumber:'+stage+'},MathLabMaterial)',sandbox);assert.equal(x.ok,true,JSON.stringify(x));generatedRounds[stage]=JSON.parse(JSON.stringify(x.set));}
 for(let stage=1;stage<=2;stage++){const x=await vm.runInContext('MathLABEngine.generateRound({roundNumber:'+stage+'},MathLabMaterial)',preSandbox);assert.equal(x.ok,true);preRounds[stage]=JSON.parse(JSON.stringify(x.set));}
 const t=await vm.runInContext('MathLABEngine.generateRound({roundNumber:1},MathLabMaterial)',pre2Sandbox);assert.equal(t.ok,true);pre2Rounds[1]=JSON.parse(JSON.stringify(t.set));
}
function record(id,{round=1,stars=80,clear=100,notice={},streak=false,priorCompleted=true}={}){
 const s=(id==='112101'?preRounds:id==='112102'?pre2Rounds:generatedRounds)[round],r=schema.newRecord({materialId:id}),q=s.questions;
 const order=q.map(x=>'q'+String(x.number).padStart(3,'0')),progress=Object.fromEntries(order.slice(0,clear).map((k,i)=>[k,{hasFirstAttemptMistake:i>=stars,isCleared:true,latestClearNoMiss:i<stars}]));
 r.round.currentRound={roundNumber:round,questions:Object.fromEntries(q.map((x,i)=>[order[i],x])),questionOrder:order,progress,currentQuestionIndex:0,noMissClearCount:stars,clearCount:clear-stars,generationVersion:s.generationVersion,problemSetId:s.problemSetId,seed:s.seed,plan:s.plan};
 for(let s=1;s<round;s++)if(priorCompleted)r.round.roundRecords.push({roundNumber:s,noMissClearCount:100,clearCount:0,completedAt:fixtureTime});
 if(stars===100&&clear===100)r.round.currentRound.completedAt=fixtureTime;
 r.practice.problems=Object.fromEntries(order.slice(0,clear).map((k,i)=>[round+':'+k,{status:i<stars?'noMissClear':'clear'}]));
 r.practice.totalCorrect=(round-1)*100+clear;r.practice.totalIncorrect=clear-stars;
 Object.assign(r.examPhaseNotice,notice);
 if(streak){Object.assign(r.exam.phases.early,{examCount:2,clearCount:1,noMistakeClearCount:0,totalCorrect:10,lastExamAt:fixtureTime,currentConsecutiveCorrectCount:3,consecutiveCorrectRecord:7});Object.assign(r.exam.summary,{currentConsecutiveCorrectCount:3,consecutiveCorrectRecord:7})}
 return JSON.stringify(r)
}
function check112104Early(questions,A){
 const gcd=(a,b)=>b?gcd(b,a%b):Math.abs(a),keys=new Set,answers=new Set;
 let plus=0,ff=0,integers=0,T=0,K=0,positive=0,negative=0;
 const den={A:0,B:0,C:0,D:0},R=[0,0,0,0],patterns=[];
 A.equal(questions.length,6);
 for(const [i,q] of questions.entries()){
  A.equal(q.number,i+1);A.equal(q.terms.length,2);A.equal(q.ops.length,1);const op=q.ops[0];A.ok(op==='+'||op==='-');plus+=Number(op==='+');
  const [[a,b],[c,d]]=q.terms;
  A.ok(q.terms.every(([n,m])=>Number.isSafeInteger(n)&&Number.isSafeInteger(m)&&n!==0&&m>=1&&m<=9&&Math.abs(n)<=(m===1?5:9)&&gcd(n,m)===1));
  A.notEqual(Math.abs(a)*d,Math.abs(c)*b);
  const shape=b===1?'IF':d===1?'FI':'FF';A.ok(b!==1||d!==1);A.equal(q.id,String(({FF:0,IF:2,FI:4}[shape])+(op==='-'?1:0)));
  if(shape==='FF')ff++;else integers++;
  const k=q.terms.filter(([n,m])=>m>1&&Math.abs(n)>m).length;A.ok(k<=1);K+=k;T+=q.terms.filter(([n,m])=>m>1&&Math.abs(n)<m).length;
  const L=b*d/gcd(b,d),u=a*(L/b),v=c*(L/d)*(op==='-'?-1:1),n=u+v,g=gcd(n,L);
  A.ok(L<=24&&Math.abs(u)<=99&&Math.abs(v)<=99&&Math.abs(n)<=99);
  A.deepEqual(q.answer,[n/g,L/g]);A.ok(Math.abs(n/g)<=99&&L/g<=99);
  const r=n===0?3:n%L===0?2:g>1?1:0;R[r]++;positive+=Number(n>0);negative+=Number(n<0);
  if(shape==='FF'){
   const cl=b===d?'A':(b%d===0||d%b===0)?'B':gcd(b,d)===1?'C':'D';den[cl]++;
   A.equal(r,cl==='A'?2:cl==='B'?1:0);
  }else A.equal(r,0);
  const v2=c*(op==='-'?-1:1),key=[[a,b],[v2,d]].map(x=>x.join('/')).sort().join(','),rev=[[-a,b],[-v2,d]].map(x=>x.join('/')).sort().join(','),canonical=key<rev?key:rev;
  A.ok(!keys.has(canonical));keys.add(canonical);const answerKey=Math.abs(n/g)+'/'+(L/g);A.ok(!answers.has(answerKey));answers.add(answerKey);
  const pattern=op==='+'?(a>0?(c>0?'P1':'M1'):(c>0?'M2':'M3')):(a>0?(c>0?(n>0?'P2':'M4'):'M5'):(c>0?'M6':'M7'));patterns.push(pattern);
 }
 A.equal(plus,3);A.equal(ff,5);A.equal(integers,1);A.equal(T,8);A.equal(K,3);A.deepEqual(R,[4,1,1,0]);A.equal(positive,4);A.equal(negative,2);
 A.equal(den.A,1);A.equal(den.B,1);A.equal(den.C+den.D,3);A.ok(den.C>=1&&den.D>=1);
 A.deepEqual(patterns.slice(0,2).sort(),['P1','P2']);A.equal(patterns.filter(x=>x==='M3').length,1);A.equal(patterns.filter(x=>x==='M1'||x==='M2').length,1);
 A.ok(patterns.slice(2).some(x=>x==='M5'||x==='M7'));A.equal(new Set(patterns).size,6);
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
async function withContext(browser,fn){let c=await browser.newContext({viewport:{width:960,height:640}});try{return await fn(c)}catch(e){const diagnostics=[];for(const p of c.pages())try{diagnostics.push(await p.evaluate(()=>({url:location.href,view:document.querySelector('#stage')?.dataset.view,exam:document.querySelector('#practiceScreen')?.dataset.examState,reset:{overlay:document.querySelector('#resetOverlay')?.className,confirm:document.querySelector('#resetConfirmOverlay')?.className,status:document.querySelector('#resetStatus')?.textContent,progress:document.querySelector('#resetConfirmProgress')?.textContent},dialogs:[...document.querySelectorAll('dialog[open]')].map(d=>({id:d.id,text:d.textContent})),raw:Object.fromEntries(Object.keys(localStorage).filter(k=>k.startsWith('mathlab_test_')).map(k=>{try{let r=JSON.parse(localStorage.getItem(k));return [k,{history:r.exam?.history,phases:r.exam?.phases,summary:r.exam?.summary,practice:r.practice?.totalCorrect}]}catch{return[k,'sentinel']}})),judgments:window.stage105Audit?.judgments?.slice(-5),writes:window.stage105Audit?.writeCalls,events:window.stage105Audit?.states?.slice(-5)})))}catch(err){diagnostics.push(String(err))}for(let i=0;i<diagnostics.length;i++)if(diagnostics[i]&&typeof diagnostics[i]==='object')diagnostics[i].console=c.pages()[i]?.__console?.slice(-15);e.diagnostics=diagnostics;console.error('DIAGNOSTICS',JSON.stringify(diagnostics));throw e}finally{await c.close()}}
async function setup(c,base,{id='112103',member='1111',raw=record(id),scenario='fast',faultNotice=false,controlled=false,failImages=false,wallTime=null,mathJax=false,idbFault=null,preRaw=record('112101',{round:2,stars:80,clear:100}),pre2Raw=record('112102',{round:1,stars:80,clear:100})}={}){
 const p=await c.newPage();p.setDefaultTimeout(10000);p.__console=[];p.on('console',msg=>{if(['error','warning'].includes(msg.type()))p.__console.push(msg.text())});p.on('pageerror',err=>p.__console.push(err.stack||String(err)));
 await c.route('**/*',r=>{const url=r.request().url();if(url.startsWith(base)){if(failImages&&url.includes('/images/badges/'))return r.abort();return r.continue()}const prefix='https://cdn.jsdelivr.net/npm/mathjax@3/es5/';if(mathJax&&url.startsWith(prefix)){const f=path.resolve(mathJaxDir,url.slice(prefix.length).split('?')[0]);return fs.existsSync(f)?r.fulfill({path:f,headers:{'access-control-allow-origin':'*','content-type':f.endsWith('.js')?'application/javascript':f.endsWith('.woff')?'font/woff':'application/octet-stream'}}):r.abort()}return r.abort()});
 await p.addInitScript(({id,member,raw,faultNotice,controlled,wallTime,idbFault,preRaw,pre2Raw})=>{
   let key='mathlab_test_'+id;
   if(!sessionStorage.getItem('stage105-fixture')){localStorage.setItem('mathlab_number',member);localStorage.setItem('mathlab_nickname','isolated fixture');localStorage.setItem('mathlab_handedness','right');localStorage.setItem('mathlab_other_setting','untouched');if(raw!==null)localStorage.setItem(key,raw);if(id!=='112101'&&preRaw!==null)localStorage.setItem('mathlab_test_112101',preRaw);if(id!=='112102'&&pre2Raw!==null)localStorage.setItem('mathlab_test_112102',pre2Raw);localStorage.setItem('mathlab_test_'+(id==='112204'?'112203':'112204'),'synthetic other');localStorage.setItem('mathlab_'+id,'production sentinel');sessionStorage.setItem('stage105-fixture','1')}
   const NativeDate=Date;window.__wallOffset=0;if(wallTime!==null)window.Date=class extends NativeDate{constructor(...a){super(...(a.length?a:[wallTime+window.__wallOffset]))}static now(){return wallTime+window.__wallOffset}};
   if(idbFault==='unavailable')Object.defineProperty(window,'indexedDB',{configurable:true,value:undefined});
   else if(idbFault==='open') {const open=IDBFactory.prototype.open;IDBFactory.prototype.open=function(name,...args){if(name==='mathlab-write-guard')throw new DOMException('injected open failure','InvalidStateError');return open.call(this,name,...args)}}
   else if(idbFault==='blocked'){const open=IDBFactory.prototype.open;IDBFactory.prototype.open=function(name,...args){if(name==='mathlab-write-guard'){const req={};queueMicrotask(()=>req.onblocked?.(new Event('blocked')));return req}return open.call(this,name,...args)}}
   const nativeNow=performance.now.bind(performance);window.__clockOffset=0;
   // Fix the observation instant for the initial display; keep the exact
   // initial value assertion and independently advance 100ms below.
   const frozenStart=nativeNow();
   if(controlled)Object.defineProperty(performance,'now',{configurable:true,value:()=> (controlled==='frozen'?frozenStart:nativeNow())+window.__clockOffset});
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
 },{id,member,raw,faultNotice,controlled,wallTime,idbFault,preRaw,pre2Raw});
 await p.goto(base+'/fx/'+scenario+'/mathlab.html?material='+id,{waitUntil:'domcontentloaded'});
 await p.waitForFunction(()=>document.querySelector('#stage')?.style.visibility==='visible',null,{timeout:15000});
 return p
}
const waitState=(p,s)=>p.waitForFunction(s=>document.querySelector('#practiceScreen')?.dataset.examState===s,s,{timeout:12000});
const menu=p=>p.locator('[data-menu="検定に挑戦"]').click();
const begin=p=>p.locator('#judgeDerivationButton').click();
const back=p=>p.locator('#backControlButton').click();
const read=(p,id='112103')=>p.evaluate(k=>localStorage.getItem(k),examKey(id));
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
const MATERIAL='112103',view=(p,s)=>p.waitForFunction(s=>document.querySelector('#stage').dataset.view===s,s),obj=async(p)=>JSON.parse(await read(p)),allRaw=p=>p.evaluate(()=>Object.fromEntries(Object.keys(localStorage).sort().map(k=>[k,localStorage.getItem(k)])));
const waitRaw=(p,condition)=>p.waitForFunction(({k,condition})=>{try{return Function('r','return '+condition)(JSON.parse(localStorage.getItem(k)))}catch{return false}},{k:examKey(MATERIAL),condition});
const reopen=async p=>{await p.reload({waitUntil:'domcontentloaded'});await p.waitForFunction(()=>document.querySelector('#stage').style.visibility==='visible')};
const openList=async p=>{await p.locator('[data-menu="問題演習"]').click();await view(p,'selection')};
const select=async(p,n)=>{await p.locator('#selectionGrid button').nth(n-1).click();await view(p,'practice')};
const toList=async p=>{await back(p);await view(p,'selection')};
const normalized=q=>q.terms.map((t,i)=>t[0]*(i&&q.ops[i-1]==='-'?-1:1));
const exact=q=>normalized(q).reduce((a,b)=>a+b,0);
const plus=n=>n>0?'P':n<0?'N':'Z';
const expression=ns=>ns.map((n,i)=>i&&n>=0?'+'+n:String(n)).join('');
const sorted=ns=>ns.filter(x=>x>0).concat(ns.filter(x=>x<0));
const mixed=ns=>ns.some(n=>n>0)&&ns.some(n=>n<0);
const steps=q=>{const ns=normalized(q),out=[];if(q.attrs.brackets.length)out.push({stage:1,value:expression(ns)});if(mixed(ns)){let ss=sorted(ns);if(expression(ns)!==expression(ss))out.push({stage:2,value:expression(ss)});let P=ns.filter(x=>x>0).reduce((a,b)=>a+b,0),N=-ns.filter(x=>x<0).reduce((a,b)=>a+b,0);out.push({stage:3,value:P+'-'+N})}return out};
const key=q=>normalized(q).sort((a,b)=>a-b).join(',');
const displayKey=q=>JSON.stringify([q.terms,q.ops,q.attrs.brackets]);
const validNeg=(len,phase,neg)=>len===3?neg>=1&&neg<=2:len===4?neg>=(phase==='early'?1:2)&&neg<=3:neg>=2&&neg<=4;
const checkQuestion=(q,phase,mode)=>{const ns=normalized(q),raw=q.terms.map(x=>x[0]),n=exact(q),len=raw.length;assert.ok([3,4,5].includes(len));assert.deepEqual(q.terms.map(t=>t[1]),Array(len).fill(1));assert.ok(raw.every(x=>Number.isInteger(x)&&x!==0&&Math.abs(x)<=(mode==='exam'?(phase==='early'?9:20):(phase<=3?9:20))));assert.equal(q.id,String((len-3)*3+(q.ops.every(x=>x==='+')?0:q.ops.every(x=>x==='-')?1:2)));assert.equal(q.ops.length,len-1);assert.ok(q.ops.every(x=>x==='+'||x==='-'));assert.deepEqual(q.answer,[n,1]);assert.equal(new Set(q.attrs.brackets).size,q.attrs.brackets.length);if(mode==='practice'){assert.equal(new Set(raw.map(Math.abs)).size,len);assert.ok(mixed(ns));assert.ok(!q.attrs.brackets.includes(0));assert.deepEqual(q.attrs.brackets,raw.flatMap((a,i)=>i&&a<0?[i]:[]));const b=q.attrs.brackets,brOps=b.map(i=>q.ops[i-1]);if(b.length===1)assert.equal(brOps[0],'-');if(b.length===2)assert.deepEqual(brOps.sort(),['+','-']);if(b.length>=3)assert.ok(brOps.includes('+')&&brOps.includes('-'));}else{assert.deepEqual(q.attrs.brackets,raw.flatMap((a,i)=>a<0?[i]:[]));assert.ok(mixed(raw));let neg=raw.filter(x=>x<0).length;assert.ok(validNeg(len,phase,neg));assert.ok(raw.filter(x=>Math.abs(x)>=10).length<=(phase==='early'?0:1));if(len===5)assert.ok(ns.filter(x=>x>0).length===2||ns.filter(x=>x>0).length===3);assert.ok(Math.abs(n)<=99);assert.ok(ns.filter(x=>x>0).reduce((a,b)=>a+b,0)<=99);assert.ok(-ns.filter(x=>x<0).reduce((a,b)=>a+b,0)<=99)}};
const groups=[[3,0],[3,1],[3,2],[4,0],[4,1],[4,2],[4,3],[5,0],[5,1],[5,2],[5,3],[5,4]];
const quotas=[[20,20,20,10,10,15,5,0,0,0,0,0],[10,15,15,10,15,20,5,2,2,3,2,1],[8,11,11,8,12,15,5,5,7,10,5,3],[5,7,8,6,9,11,4,8,12,16,9,5],[2,4,4,4,6,7,3,10,17,23,13,7]];
const group=q=>groups.findIndex(g=>g[0]===q.terms.length&&g[1]===q.attrs.brackets.length);
function checkPractice(qs,stage){assert.equal(qs.length,100);for(let j=0;j<100;j++){checkQuestion(qs[j],stage,'practice');assert.equal(qs[j].number,(stage-1)*100+j+1)}assert.deepEqual(groups.map((_,i)=>qs.filter(q=>group(q)===i).length),quotas[stage-1]);if(stage===1){const check=(a,b,x)=>assert.deepEqual(qs.slice(a,b).map(group),Array(b-a).fill(x));check(0,10,0);check(10,20,1);check(20,30,2);assert.deepEqual([0,1,2].map(g=>qs.slice(30,60).filter(q=>group(q)===g).length),[10,10,10]);check(60,65,3);check(65,70,4);check(70,80,5);check(80,85,6);assert.deepEqual([3,4,5].map(g=>qs.slice(85).filter(q=>group(q)===g).length),[5,5,5]);assert.equal(new Set(qs.map(displayKey)).size,100);for(let j=1;j<100;j++)assert.notEqual(exact(qs[j]),exact(qs[j-1]));for(const [len,counts] of [[3,[29,29,2]],[4,[19,19,2]]])assert.deepEqual(['P','N','Z'].map(k=>qs.filter(q=>q.terms.length===len&&plus(exact(q))===k).length),counts);
 const bounds=[[1,5],[6,10],[11,15],[16,23]],targets={3:[10,10,8,1],4:[5,5,4,5]};for(const len of [3,4])for(const sign of [1,-1])assert.deepEqual(bounds.map(([lo,hi])=>qs.filter(q=>q.terms.length===len&&Math.sign(exact(q))===sign&&Math.abs(exact(q))>=lo&&Math.abs(exact(q))<=hi).length),targets[len]);
 for(let k=1;k<=23;k++){const a=qs.filter(q=>exact(q)===k).length,b=qs.filter(q=>exact(q)===-k).length;assert.ok(Math.abs(a-b)<=1);for(const count of [a,b])assert.ok(count>=(k<=15?2:0)&&count<=(k<=10?4:k<=15?3:2))}}
 else if(stage===2){assert.ok(qs.slice(0,40).every(q=>q.terms.length===3));assert.ok(qs.slice(40,90).every(q=>q.terms.length===4));assert.ok(qs.slice(90).every(q=>q.terms.length===5))}else{let n=[70,50,30][stage-3];assert.ok(qs.slice(0,n).every(q=>q.terms.length<=4));assert.ok(qs.slice(n).every(q=>q.terms.length===5))}};
function checkExam(qs,phase){assert.deepEqual([1,2,3,4].map(x=>validNeg(4,'late',x)),[false,true,true,false]);assert.equal(qs.length,8);let keys=new Set,answers=new Set,ids=Array(9).fill(0);for(let i=0;i<8;i++){let q=qs[i];checkQuestion(q,phase,'exam');assert.equal(q.number,i+1);assert.ok(!keys.has(key(q)));keys.add(key(q));assert.ok(!answers.has(Math.abs(exact(q))));answers.add(Math.abs(exact(q)));ids[+q.id]++}assert.deepEqual(ids,phase==='early'?[2,2,2,0,1,1,0,0,0]:[1,1,2,0,1,2,0,0,1]);assert.deepEqual([qs.filter(q=>exact(q)>0).length,qs.filter(q=>exact(q)<0).length].sort(),[3,4]);assert.equal(qs.filter(q=>exact(q)===0).length,1);assert.equal(qs.filter(q=>!mixed(normalized(q))).length,phase==='early'?1:0);const d=qs.filter(q=>q.terms.some(a=>Math.abs(a[0])>=10)).length;assert.ok(phase==='early'?d===0:d===3||d===4);assert.equal(qs.reduce((n,q)=>n+q.terms.length,0),phase==='early'?26:29);return {ids,keys:[...keys],twoDigit:d}};
const input=async(p,v)=>{await p.locator('#answerEditor').focus();for(let i=0;i<24;i++)await p.keyboard.press('Backspace');for(const k of String(v))await p.keyboard.press(k);let s=(await p.locator('#answerEditor').textContent()).replace(/^\\\(/,'').replace(/\\\)$/,'').replace(/\\color\{[^}]*\}\{\\vert\}/g,'').replace(/\s/g,'').replace(/−/g,'-').replace(/\\left|\\right/g,'');assert.equal(s,String(v))};
const submit=async(p,v)=>{await input(p,v);await judge(p)};
const result=p=>p.locator('#examResultDialog'),award=p=>p.locator('#examBadgeAwardDialog'),pAward=p=>p.locator('#badgeAwardDialog'),fail=p=>p.locator('#examResultSaveFailureDialog');
const waitResult=async p=>{await result(p).waitFor({state:'visible'});await waitState(p,'finished')};
const exitResult=async p=>{await result(p).getByRole('button',{name:'終了する',exact:true}).click();await view(p,'start')};
const startRecords=async p=>{await p.locator('[data-menu="学習記録"]').click();await view(p,'records')};
const actualExam=async p=>{const a=await getAudit(p),x=a.responses.filter(r=>r.result?.ok).at(-1);assert.ok(x,'native worker response');return x.result.set};
const clear=async(p,qs,phase)=>{for(let i=0;i<qs.length;i++){let label=await p.locator('#practiceScreen .question-label').innerText();if(phase==='early')for(const x of steps(qs[i]))await submit(p,x.value);await submit(p,exact(qs[i]));if(i<qs.length-1)await p.waitForFunction(l=>document.querySelector('#practiceScreen .question-label').textContent!==l,label)}};
const crossing=(phase='early',round=1,stars=80)=>{const r=JSON.parse(record(MATERIAL,{round,stars,clear:100,notice:phase==='late'?{late:true}:{}}));Object.assign(r.exam.phases[phase],{examCount:9,clearCount:9,noMistakeClearCount:9,totalCorrect:72,bestTime:123456,lastExamAt:fixtureTime});r.exam.lastUpdated=fixtureTime;return JSON.stringify(r)};
const openReset=async p=>{await p.locator('#versionLabel').click();await p.locator('#appInfoCreator').click();await p.locator('#resetOverlay').waitFor({state:'visible'})};
const reset=async(p,scope)=>{await p.locator('[data-reset-scope="'+scope+'"]').click();await p.locator('#resetConfirmOverlay').waitFor({state:'visible'});assert.match(await p.locator('#resetConfirmTarget').innerText(),/112103/);await p.locator('#resetExecute').click();await p.waitForFunction(()=>/初期化しました/.test(document.querySelector('#resetStatus')?.textContent));await p.locator('#resetConfirmOverlay').waitFor({state:'hidden'})};
(async()=>{let browser;try{
 await prepareRounds();await new Promise((r,j)=>server.listen(0,'127.0.0.1',r).once('error',j));const base='http://127.0.0.1:'+server.address().port;
 browser=await chromium.launch({headless:true,args:['--no-sandbox'],...(exe?{executablePath:exe}:{})});report.browser=browser.version();
 await test('B01 actual S1 fresh generation for two learners, deterministic order and reload','actual formal product',async()=>{
  let snapshots=[];for(const member of ['1111','1112'])await withContext(browser,async c=>{const p=await setup(c,base,{raw:null,member});await openList(p);await waitRaw(p,'r.round.currentRound.questionOrder.length===100');const r=(await obj(p)).round.currentRound,qs=r.questionOrder.map(k=>r.questions[k]);checkPractice(qs,1);assert.deepEqual(qs,generatedRounds[1].questions);const b=await read(p);await reopen(p);await openList(p);assert.equal(await read(p),b);snapshots.push({seed:r.seed,questions:qs})});assert.deepEqual(...snapshots);return {same:100,seed:snapshots[0].seed}
 });
 await test('B02 formal multi-stage forced first target0 → two wrong at target → one normal model → manual steps → ☆ → clean direct ★','actual formal product',()=>withContext(browser,async c=>{
 const q=generatedRounds[1].questions.find(x=>x.attrs.brackets.length>=1&&steps(x).length>=2),p=await setup(c,base,{raw:record(MATERIAL,{clear:q.number-1,stars:q.number-1})});await openList(p);await select(p,q.number);const b=await read(p);await judge(p);assert.equal(await read(p),b);assert.match(await p.locator('#derivationHintBody').innerText(),/かっこをはずそう/);const wrong=exact(q)+1;for(let i=1;i<=4;i++){await submit(p,wrong+i-1);await waitRaw(p,'r.practice.totalIncorrect==='+i);if(i===1){const raw=await read(p);await judge(p);assert.equal(await read(p),raw);}if(i===2){assert.equal(await p.locator('#derivationNotebook .note-row[data-model="true"]').count(),0);assert.match(await p.locator('#derivationHintFormula').textContent(),/入力したら判定しよう/);assert.equal(await p.locator('#derivationHintHeading').innerText(),'途中式を使って考えよう');}}const mod=p.locator('#derivationHintFormula').locator('span').first();assert.equal(await p.locator('#derivationNotebook .note-row[data-model="true"]').count(),0);assert.match(await p.locator('#derivationHintFormula').textContent(),/入力したら判定しよう/);assert.equal(await p.locator('#derivationHintHeading').innerText(),'途中式を使って考えよう');assert.equal((await obj(p)).practice.totalCorrect,q.number-1);for(const x of steps(q))await submit(p,x.value);await submit(p,exact(q));await waitRaw(p,'r.practice.totalCorrect==='+q.number);let a=await obj(p),k='q'+String(q.number).padStart(3,'0');assert.equal(a.round.currentRound.progress[k].latestClearNoMiss,false);await toList(p);await select(p,q.number);await p.locator('#judgeDerivationButton').filter({hasText:'再挑戦'}).click();await p.waitForFunction(()=>document.querySelector('#judgeDerivationButton').textContent==='判定');await submit(p,exact(q));await waitRaw(p,'r.round.currentRound.progress.'+k+'.latestClearNoMiss===true');a=await obj(p);assert.equal(a.round.currentRound.progress[k].hasFirstAttemptMistake,true);assert.equal(a.round.currentRound.clearCount,1);assert.equal(a.round.currentRound.noMissClearCount,q.number-1);await toList(p);let stable=await read(p);await select(p,q.number);assert.equal(await p.locator('#judgeDerivationButton').isDisabled(),true);await toList(p);assert.equal(await read(p),stable);return {q,expectedSteps:steps(q)}
 }));
 await test('B03 S1 zero-specific hint, +0/-0/00 rejected, exact zero and direct final in exercise','actual formal product, unlocked snapshots',async()=>{
 const z=generatedRounds[1].questions.find(q=>exact(q)===0),q=generatedRounds[1].questions.find(q=>exact(q)>0);
 await withContext(browser,async c=>{const p=await setup(c,base,{raw:record(MATERIAL,{clear:z.number-1,stars:z.number-1})});await openList(p);await select(p,z.number);for(const [i,v] of ['+0','-0','00'].entries()){await submit(p,v);await waitRaw(p,'r.practice.totalIncorrect==='+(i+1))}for(const x of steps(z))await submit(p,x.value);assert.match(await p.locator('#derivationHintBody').innerText(),/正の項の和と、負の項の絶対値の和を比べてみよう。/);await submit(p,'0');await waitRaw(p,'r.practice.totalCorrect==='+z.number)});
 await withContext(browser,async c=>{const p=await setup(c,base,{raw:record(MATERIAL,{clear:q.number-1,stars:q.number-1})});await openList(p);await select(p,q.number);await submit(p,'+'+exact(q));await waitRaw(p,'r.practice.totalIncorrect===1');await submit(p,exact(q));await waitRaw(p,'r.practice.totalCorrect==='+q.number)});return {zero:z.number,positive:q.number}
 });
 await test('B04 actual 100th star S1 completion award → S2 generation, then S3 completion → S4 late notice; prerequisite raw untouched','actual formal product',async()=>{
 await withContext(browser,async c=>{const p=await setup(c,base,{raw:record(MATERIAL,{round:1,clear:99,stars:99})});const pre=await read(p,'112101'),pre2=await read(p,'112102');await openList(p);await select(p,100);await submit(p,exact(generatedRounds[1].questions[99]));await pAward(p).waitFor({state:'visible'});let a=await obj(p);assert.equal(a.badges.learning.starCount,100);assert.ok(a.round.currentRound.completedAt);assert.equal(await pAward(p).getAttribute('data-combined-stage'),'1');await p.locator('#badgeAwardNextStage').click();await waitRaw(p,'r.round.currentRound.roundNumber===2');a=await obj(p);assert.deepEqual(a.round.currentRound.questionOrder.map(k=>a.round.currentRound.questions[k]),generatedRounds[2].questions);assert.equal(await read(p,'112101'),pre);assert.equal(await read(p,'112102'),pre2)});
 await withContext(browser,async c=>{const r=JSON.parse(record(MATERIAL,{round:3,clear:99,stars:99}));r.badges.learning={earnedAt:fixtureTime,starCount:100};const p=await setup(c,base,{raw:JSON.stringify(r)});const pre=await read(p,'112101'),pre2=await read(p,'112102');await openList(p);await select(p,100);await submit(p,exact(generatedRounds[3].questions[99]));await waitRaw(p,'r.round.currentRound.noMissClearCount===100');await pAward(p).waitFor({state:'visible'});assert.equal(await pAward(p).getAttribute('data-combined-stage'),'3');assert.equal(await pAward(p).getAttribute('data-badge'),'proficiency');assert.equal((await obj(p)).badges.proficiency.starCount,300);await p.locator('#badgeAwardNextStage').click();await waitRaw(p,'r.round.currentRound.roundNumber===4');let a=await obj(p);assert.deepEqual(a.round.currentRound.questionOrder.map(k=>a.round.currentRound.questions[k]),generatedRounds[4].questions);await reopen(p);await active(p,{notice:true});const s=await actualExam(p);checkExam(s.questions,'late');assert.equal((await obj(p)).examPhaseNotice.late,true);await abortConfirm(p,true);assert.equal(await read(p,'112101'),pre);assert.equal(await read(p,'112102'),pre2)});return {stage:4,learningAward:100,phase:'late'}
 });
 for(const phase of ['early','late'])await test('B05 '+phase+' native Worker generation → exact mathematical clear → single formal save/3 series award → review/recent','actual formal product',()=>withContext(browser,async c=>{
  const p=await setup(c,base,{raw:crossing(phase,phase==='early'?1:3,phase==='early'?80:100),controlled:'frozen'});await active(p);const s=await actualExam(p),stats=checkExam(s.questions,phase);assert.equal(s.phase,phase);expectPoint(await displays(p),5,3);assert.equal((await displays(p)).total,'5:00');assert.equal((await displays(p)).row,'30.0');await setOffset(p,100);await p.waitForFunction(()=>document.querySelector('#rowTimerDisplay').textContent==='29.9');expectPoint(await displays(p),5,3);assert.equal((await displays(p)).total,'5:00');const before=await obj(p),pre=await read(p,'112101'),pre2=await read(p,'112102');await clear(p,s.questions,phase);await award(p).waitFor({state:'visible'});const a=await obj(p),h=a.exam.history;assert.equal(h.seed,s.seed);assert.equal(h.result,'clear');assert.equal(h.correctCount,8);assert.equal(h.noMistakeQuestionCount,8);assert.deepEqual(h.questions.map(x=>x.question),s.questions);assert.equal(a.exam.phases[phase].examCount,10);assert.equal(a.exam.phases[phase].noMistakeClearCount,10);for(const k of ['attempt','clear','perfect'])assert.match(a.examBadges[k][0],/^\d{4}-\d{2}-\d{2}$/);assert.deepEqual(a.practice,before.practice);assert.deepEqual(a.round,before.round);assert.equal((await getAudit(p)).writeCalls.filter(x=>x.formal&&x.done).length,1);await p.keyboard.press('Enter');await waitResult(p);let saved=await read(p);await result(p).getByRole('button',{name:'結果を見る',exact:true}).click();await p.locator('#practiceScreen[data-review-mode="true"]').waitFor({state:'visible'});await p.keyboard.press('ArrowRight');assert.match(await p.locator('.question-label').last().innerText(),/第 2 問/);await p.keyboard.press('Backspace');await waitResult(p);await exitResult(p);await startRecords(p);assert.equal(await p.locator('#recordAttempts').innerText(),'10回');await p.locator('#recordLatestResult').click();await p.locator('#practiceScreen[data-review-mode="true"]').waitFor({state:'visible'});await p.keyboard.press('Backspace');await view(p,'records');assert.equal(await read(p),saved);assert.equal(await read(p,'112101'),pre);assert.equal(await read(p,'112102'),pre2);return {seed:s.seed,...stats}
 }));
 await test('B06 early skip correct pending without LP loss, required stages, TP3 then LP5, later seed differs','actual formal product, controlled monotonic clock',()=>withContext(browser,async c=>{
 const p=await setup(c,base,{raw:record(MATERIAL),controlled:true});await active(p);let s=await actualExam(p),q=s.questions[0],ss=steps(q);assert.ok(ss.length>0);let before=await read(p);await submit(p,exact(q));expectPoint(await displays(p),5,3);assert.equal(await read(p),before);assert.match(await p.locator('#practiceScreen .question-label').innerText(),/第 1 問/);for(const x of ss)await submit(p,x.value);await submit(p,exact(q));await p.waitForFunction(()=>document.querySelector('#practiceScreen .question-label').textContent.includes('第 2 問'));for(let i=2;i>=0;i--){await setOffset(p,30001);await p.waitForFunction(i=>document.querySelector('#examTP').getAttribute('aria-label')==='TP 残り'+i,i)}await waitResult(p);let h=(await obj(p)).exam.history;assert.equal(h.result,'rowTimeoutLimit');assert.equal(h.correctCount,1);assert.equal(h.rowTimeoutCount,3);assert.deepEqual(h.questions[0].answers.map(x=>x.result),['pending',...ss.map(()=> 'intermediate'),'correct']);assert.equal(await p.locator('#derivationNotebook .note-row[data-model="true"]').count(),0);await exitResult(p);await active(p);let next=await actualExam(p);assert.notEqual(s.seed,next.seed);const wrong=exact(next.questions[0])+1;for(let i=4;i>=0;i--){await submit(p,wrong+4-i);if(i===4){await judge(p);expectPoint(await displays(p),4,3);}if(i)await p.waitForFunction(i=>document.querySelector('#examLP').getAttribute('aria-label')==='LP 残り'+i,i)}await waitResult(p);h=(await obj(p)).exam.history;assert.equal(h.result,'mistakeLimit');assert.equal(h.incorrectCount,5);assert.equal(await p.locator('#derivationNotebook .note-row[data-model="true"]').count(),0);return {seeds:[s.seed,next.seed],steps:ss,outcome:h.result}
 }));
 await test('B07 teacher actual Worker S1 reset → exact regenerated questions, then exam reset only; old raw and other keys protected','actual formal product',()=>withContext(browser,async c=>{
  const p=await setup(c,base,{member:'9999',raw:crossing('early',2,99)});const b=await obj(p),others=await allRaw(p);await openReset(p);await reset(p,'practice');const a=await obj(p);assert.notEqual(a.practice.resetEpoch,b.practice.resetEpoch);assert.deepEqual(a.exam,b.exam);assert.deepEqual(a.examBadges,b.examBadges);assert.equal(a.practice.totalCorrect,0);assert.equal(a.round.currentRound.roundNumber,1);assert.deepEqual(a.round.currentRound.questionOrder.map(k=>a.round.currentRound.questions[k]),generatedRounds[1].questions);const worker=await actualExam(p);assert.equal(worker.mode,'practice');assert.equal(worker.phase,1);assert.deepEqual(worker.questions,generatedRounds[1].questions);await reset(p,'exam');const z=await obj(p);assert.notEqual(z.exam.resetEpoch,a.exam.resetEpoch);assert.deepEqual(z.practice,a.practice);assert.deepEqual(z.round,a.round);assert.equal(z.exam.history,null);assert.equal(z.exam.phases.early.examCount,0);assert.deepEqual(z.examBadges,{attempt:[null,null,null],clear:[null,null,null],perfect:[null,null,null]});let after=await allRaw(p);delete others[examKey(MATERIAL)];delete after[examKey(MATERIAL)];assert.deepEqual(after,others);assert.equal((await getAudit(p)).writeCalls.filter(x=>x.reset&&x.done).length,2);return {practiceEpoch:z.practice.resetEpoch,examEpoch:z.exam.resetEpoch}
 }));
 await test('B08 previous schema/mismatched generation raw remains protected without automatic reset','actual formal product',()=>withContext(browser,async c=>{
  let r=JSON.parse(record(MATERIAL));r.round.currentRound.generationVersion=Math.max(0,r.round.currentRound.generationVersion-1);const raw=JSON.stringify(r),p=await setup(c,base,{raw,member:'9999'});const b=await read(p);if(await p.locator('#learningSaveFailureDialog').isVisible())await p.locator('#learningSaveFailureDialog').getByRole('button',{name:'閉じる'}).click();await p.locator('[data-menu="問題演習"]').click();await p.locator('#learningSaveFailureDialog').waitFor({state:'visible'});assert.equal(await read(p),b);assert.equal((await getAudit(p)).writeCalls.filter(x=>x.done).length,0);return 'previous generated record protected'
 }));
 for(const id of ['112104','112201','112202','112203','112204'])await test('B09 '+id+(id==='112204'?' formal product Worker success; previous 112204 refusal preserved':' newly connected actual formal product Worker success'),'actual product (not synthetic adapter)',()=>withContext(browser,async c=>{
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

  if(id==='112104'){
   const beforeAll=await allRaw(p);await active(p,{teacherPhase:'early'});const set=await actualExam(p),a=await getAudit(p);
   assert.equal(a.created,1);assert.equal(a.requests.length,1);assert.equal(a.responses.length,1);assert.equal(set.material,id);assert.equal(set.mode,'exam');assert.equal(set.phase,'early');assert.equal(set.questions.length,6);
   assert.equal(await p.evaluate(({r,s})=>MathLabMaterial.validate(r,s).ok,{r:a.requests[0].request,s:set}),true);
   check112104Early(set.questions,assert);
   expectPoint(await displays(p),5,3);assert.equal(await read(p,id),b);assert.deepEqual(await allRaw(p),beforeAll);assert.equal(a.writeCalls.filter(x=>x.formal&&x.done).length,0);return {id,formalConnected:true,questions:6,seed:set.seed};
  }
await menu(p);await p.locator('#learningSaveFailureDialog').waitFor({state:'visible'});assert.notEqual(await p.locator('#practiceScreen').getAttribute('data-exam-state'),'active');assert.equal((await getAudit(p)).created,0);assert.equal(await read(p,id),b);return id
 }));
 for(const viewport of [{width:960,height:640},{width:1024,height:768}])await test('B10 actual 112103 MathJax '+viewport.width+' geometry/touch/physical keyboard','actual MathJax3.2.2, product material',async()=>{
  const c=await browser.newContext({viewport,hasTouch:true});try{const p=await setup(c,base,{raw:record(MATERIAL,{clear:0,stars:0}),mathJax:true});await p.locator('[data-menu="問題演習"]').tap();await view(p,'selection');await p.locator('#selectionGrid button').first().tap();await view(p,'practice');await p.waitForFunction(()=>window.MathJax?.version==='3.2.2'&&document.querySelector('#practiceScreen .question-formula mjx-container'));await p.evaluate(()=>document.fonts.ready);let q=generatedRounds[1].questions[0];for(const k of String(exact(q)))await p.locator('[data-math-key='+JSON.stringify(k)+']').first().tap();await p.locator('#judgeDerivationButton').tap();await waitRaw(p,'r.practice.totalCorrect===1');const geo=await p.evaluate(()=>{const R=e=>e.getBoundingClientRect(),s=R(document.querySelector('#stage')),q=R(document.querySelector('.question-formula mjx-container'));return {mathJax:MathJax.version,formula:q.width>0&&q.height>0&&q.left>=s.left-.5&&q.right<=s.right+.5,keys:[...document.querySelectorAll('.key mjx-container')].length}});assert.ok(geo.formula&&geo.keys>0);return geo}finally{await c.close()}
 });
 for(const fault of ['quota','readback'])await test('B11 '+fault+' actual formal result and acquired badge held until confirmation','native injected LS faults with formal 112103 Worker',()=>withContext(browser,async c=>{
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
  const p=await setup(c,base,{raw:null});const actual=await p.evaluate(async()=>{let out=[];for(let roundNumber=1;roundNumber<=5;roundNumber++){let r=await MathLABEngine.generateRound({roundNumber},MathLabMaterial);if(!r.ok)throw Error(r.code);out.push(r.set)}return out});assert.equal(actual.length,5);for(let i=0;i<5;i++){assert.deepEqual(actual[i],generatedRounds[i+1]);checkPractice(actual[i].questions,i+1)}return {stages:5,questions:500}
 }));
 for(const cfg of [
 {label:'112101 missing',pre:null,open:false},
 {label:'112102 missing',pre2:null,open:false},
 {label:'112101 S1 only 100 stars',pre:()=>record('112101',{round:1,stars:100,clear:100}),open:false},
 {label:'112101 S2 99 clears',pre:()=>record('112101',{round:2,stars:80,clear:99}),open:false},
 {label:'112101 S2 79 stars',pre:()=>record('112101',{round:2,stars:79,clear:100}),open:false},
 {label:'112101 S1 formal proof absent',pre:()=>record('112101',{round:2,stars:80,clear:100,priorCompleted:false}),open:false},
 {label:'112102 S1 99 clears',pre2:()=>record('112102',{round:1,stars:80,clear:99}),open:false},
 {label:'112102 S1 79 stars',pre2:()=>record('112102',{round:1,stars:79,clear:100}),open:false},
 {label:'both prerequisites 100 clears 80 stars incl S1 proof',open:true}
 ])await test('B15 actual prerequisites '+cfg.label+' → 112103 platform/direct entry','formal 112101/112102/112103 native platform; no synthetic adapter',()=>withContext(browser,async c=>{
   const pre=cfg.pre===null?null:cfg.pre?cfg.pre():record('112101',{round:2,stars:80,clear:100}),pre2=cfg.pre2===null?null:cfg.pre2?cfg.pre2():record('112102',{round:1,stars:80,clear:100}),p=await setup(c,base,{id:'112101',raw:pre,pre2Raw:pre2,member:'1111'});await p.goto(base+'/fx/fast/index.html');await p.waitForFunction(()=>document.querySelector('main')?.style.visibility==='visible');if(pre===null){await p.evaluate(()=>localStorage.removeItem('mathlab_test_112101'));await p.reload();await p.waitForFunction(()=>document.querySelector('main')?.style.visibility==='visible')}const before=await read(p,'112101'),before2=await read(p,'112102');await p.locator('#gradeView [data-grade="1"]').click();await p.locator('#unitView [data-unit="112"]').click();const room=p.locator('#materialView .room').filter({hasText:'112103'});if(cfg.open){assert.match(await room.innerText(),/入室/);assert.ok(await room.getAttribute('href'));await room.click();await p.waitForURL(/material=112103/);await p.waitForFunction(()=>document.querySelector('#stage').style.visibility==='visible');assert.ok(await p.locator('[data-menu="問題演習"]').isVisible())}else{assert.equal(await room.getAttribute('href'),null);assert.match(await room.innerText(),/施錠中|確認できません/);await room.click();await p.locator('#accessDialog').waitFor({state:'visible'});await p.locator('#accessClose').click();await p.goto(base+'/fx/fast/mathlab.html?material=112103');await p.locator('#directAccess').waitFor({state:'visible'});assert.equal(await p.locator('#stage').evaluate(e=>e.inert),true)}
   assert.equal(await read(p,'112101'),before);assert.equal(await read(p,'112102'),before2);if(cfg.open){let a=JSON.parse(await read(p,'112103'));assert.equal(a.practice.totalCorrect,0);assert.deepEqual(a.round.currentRound.progress,{});assert.equal(a.round.currentRound.roundNumber,1);assert.deepEqual(a.round.currentRound.questionOrder.map(k=>a.round.currentRound.questions[k]),generatedRounds[1].questions)}else assert.equal(await read(p,'112103'),null);return {allowed:cfg.open}
 }));
 await test('B16 teacher9999 bypass then member identity change, direct/re-entry prerequisite denial','formal product native membership/IDB',()=>withContext(browser,async c=>{
   const p=await setup(c,base,{raw:record(MATERIAL,{clear:0,stars:0}),member:'9999',preRaw:null,pre2Raw:null});await openList(p);await select(p,1);await input(p,exact(generatedRounds[1].questions[0]));const b=await read(p),peer=await c.newPage();await peer.goto(base+'/fx/fast/blank.html');await peer.evaluate(()=>localStorage.setItem('mathlab_number','1111'));await p.waitForTimeout(100);await judge(p);await p.locator('#learningSaveFailureDialog').waitFor({state:'visible'});assert.equal(await read(p),b);await p.reload();await p.locator('#directAccess').waitFor({state:'visible'});assert.equal(await p.locator('#stage').evaluate(e=>e.inert),true);assert.equal(await read(p),b);return 'teacher exception rechecked'
 }));
 await test('B17 all three meaningful stages: incorrect partially opened/signs, correct stage1 then reverse/duplicate rejection, stage2/3, standard final','formal 112103 UI and independent stage expressions',()=>withContext(browser,async c=>{
 const q=generatedRounds[1].questions.find(x=>steps(x).length===3),ss=steps(q);assert.ok(q);const p=await setup(c,base,{raw:record(MATERIAL,{clear:q.number-1,stars:q.number-1})});await openList(p);await select(p,q.number);const n=exact(q);await submit(p,ss[0].value+'+0');await waitRaw(p,'r.practice.totalIncorrect===1');await submit(p,ss[0].value);await p.waitForFunction(()=>document.querySelector('#derivationNotebook .note-row.is-correct'));await submit(p,ss[0].value);await waitRaw(p,'r.practice.totalIncorrect===2');await submit(p,ss[1].value);await submit(p,ss[2].value);await submit(p,n);await waitRaw(p,'r.practice.totalCorrect==='+q.number);return {q,stages:ss}
 }));
 await test('B18 no bracket or already positive-first stage is skipped; math-equivalent partial aggregation invalid; direct final allowed','formal 112103 UI',()=>withContext(browser,async c=>{
 const q=generatedRounds[1].questions.find(x=>x.attrs.brackets.length===0&&steps(x).length===1);assert.ok(q);const p=await setup(c,base,{raw:record(MATERIAL,{clear:q.number-1,stars:q.number-1})});await openList(p);await select(p,q.number);await submit(p,expression(normalized(q)));await waitRaw(p,'r.practice.totalIncorrect===1');assert.equal(await p.locator('#derivationNotebook .note-row.is-correct').count(),0);await submit(p,exact(q));await waitRaw(p,'r.practice.totalCorrect==='+q.number);return {q,steps:steps(q)}
 }));
 for(const id of ['112101','112102'])await test('B19 actual '+id+' existing material ordinary path after 112103 connection','formal previous product material, independent integer answer',()=>withContext(browser,async c=>{
  const p=await setup(c,base,{id,raw:record(id,{round:1,stars:0,clear:0})});await openList(p);await select(p,1);let q=(id==='112101'?preRounds:pre2Rounds)[1].questions[0],n=q.terms[0][0]+(id==='112101'?1:-1)*q.terms[1][0];assert.deepEqual(q.answer,[n,1]);await submit(p,id==='112101'?'+'+n:n);await p.waitForFunction(k=>JSON.parse(localStorage.getItem(k)).practice.totalCorrect===1,examKey(id));assert.equal((await read(p,'112103')),null);return {answer:n,generationVersion:q.generationVersion}
 }));
 await test('B20 200 cumulative stars still early exam; S3 full proof/300 required for late','native actual Worker and phase policy',()=>withContext(browser,async c=>{
  const p=await setup(c,base,{raw:record(MATERIAL,{round:3,clear:0,stars:0}),controlled:true});await active(p);let s=await actualExam(p);assert.equal(s.phase,'early');checkExam(s.questions,'early');await abortConfirm(p,true);assert.equal((await obj(p)).examPhaseNotice.late,false);return {phase:s.phase,cumulativeStars:200}
 }));
 for(const viewport of [{width:960,height:640},{width:1024,height:768}])await test('B21 actual 5-term four-bracket MathJax '+viewport.width+' notebook/input geometry and final manual answer','real MathJax3.2.2, actual formal long arithmetic',async()=>{
 const c=await browser.newContext({viewport,hasTouch:true});try{
 const q=generatedRounds[5].questions.find(x=>x.terms.length===5&&x.attrs.brackets.length===4&&x.terms.some(t=>Math.abs(t[0])>=10));assert.ok(q);const p=await setup(c,base,{raw:record(MATERIAL,{round:5,clear:q.number-401,stars:q.number-401}),mathJax:true});await p.locator('[data-menu="問題演習"]').tap();await view(p,'selection');await p.locator('#selectionGrid button').nth(q.number-401).tap();await view(p,'practice');await p.waitForFunction(()=>window.MathJax?.version==='3.2.2'&&document.querySelector('#practiceScreen .question-formula mjx-container'));await p.evaluate(()=>document.fonts.ready);let first=steps(q)[0];assert.equal(first.stage,1);await p.locator('#answerEditor').focus();for(const k of first.value)await p.keyboard.press(k);await p.locator('#judgeDerivationButton').tap();await p.locator('#derivationNotebook .note-row.is-correct').waitFor({state:'visible'});// Wait for the actual MathJax right expression AND equals and the product's
 // post-typeset notebook fit pass. This is an independent completion marker,
 // not a wait for passing geometry. A persistent overflow must still fail.
 await p.waitForFunction(()=>{
   const f=document.querySelector('#practiceScreen .question-formula'),r=document.querySelector('#derivationNotebook .note-row.is-correct');
   const eq=r?.querySelector('.note-equals mjx-container'),rhs=r?.querySelector('.note-right mjx-container');
   return !!(f&&getComputedStyle(f).visibility==='visible'&&f.querySelector('mjx-container mjx-math')&&
     eq?.querySelector('mjx-math')&&rhs?.querySelector('mjx-math')&&
     eq.style.display==='inline-block'&&rhs.style.display==='inline-block'&&
     eq.style.fontSize==='20px'&&rhs.style.fontSize==='20px');
 },null,{timeout:15000});
 const geometry=await p.evaluate(async()=>{
   await document.fonts.ready;
   const R=e=>{const r=e.getBoundingClientRect();return {left:r.left,right:r.right,top:r.top,bottom:r.bottom,w:r.width,h:r.height}};
   const within=(a,b)=>a.left>=b.left-.75&&a.right<=b.right+.75&&a.top>=b.top-.75&&a.bottom<=b.bottom+.75;
   const ink=e=>{const rs=[e,...e.querySelectorAll('mjx-math,mjx-c,mjx-mo,mjx-mn,mjx-mfrac,mjx-stretchy-v')].map(R).filter(r=>r.w>0&&r.h>0),left=Math.min(...rs.map(r=>r.left)),right=Math.max(...rs.map(r=>r.right)),top=Math.min(...rs.map(r=>r.top)),bottom=Math.max(...rs.map(r=>r.bottom));return {left,right,top,bottom,w:right-left,h:bottom-top}};
   const capture=()=>{const f=document.querySelector('#practiceScreen .question-formula'),qr=f.querySelector('mjx-container'),row=document.querySelector('#derivationNotebook .note-row.is-correct'),eq=row.querySelector('.note-equals mjx-container'),rhs=row.querySelector('.note-right mjx-container');return {stage:R(document.querySelector('#stage')),box:R(f.closest('.question-formula-box')),q:R(qr),qInk:ink(qr),row:R(row),eq:R(eq),eqInk:ink(eq),math:R(rhs),mathInk:ink(rhs),rightBox:R(row.querySelector('.note-right')),eqTransform:eq.style.transform,rhsTransform:rhs.style.transform,fontStatus:document.fonts.status,formulaVisibility:getComputedStyle(f).visibility,glyphCount:rhs.querySelectorAll('mjx-c').length}};
   const frames=[];for(let i=0;i<5;i++){await new Promise(resolve=>requestAnimationFrame(resolve));frames.push(capture())}
   const last=frames.at(-1),prev=frames.at(-2);
   const stable=['stage','box','q','qInk','row','eq','eqInk','math','mathInk','rightBox'].every(k=>['left','right','top','bottom'].every(a=>Math.abs(last[k][a]-prev[k][a])<=.25));
   return {version:MathJax.version,stable,formula:within(last.q,last.stage)&&within(last.qInk,last.stage)&&within(last.qInk,last.box),notebook:within(last.eq,last.row)&&within(last.eqInk,last.row)&&within(last.math,last.row)&&within(last.mathInk,last.row)&&within(last.mathInk,last.rightBox),...last,frames};
 });
 console.log('B21 actual stable geometry',viewport.width,JSON.stringify(geometry));
 assert.ok(geometry.stable,'MathJax geometry did not stabilize after fit completion');
 assert.ok(geometry.glyphCount>4,'actual right-hand five-term expression did not render');
 assert.ok(geometry.formula&&geometry.notebook,JSON.stringify(geometry));
 await p.locator('#answerEditor').focus();for(let k=0;k<24;k++)await p.keyboard.press('Backspace');for(const k of String(exact(q)))await p.keyboard.press(k);await p.locator('#judgeDerivationButton').tap();await waitRaw(p,'r.practice.totalCorrect==='+q.number);return geometry
 }finally{await c.close()}
 });
 }catch(e){report.fatal=e.stack||String(e);console.error('FATAL',report.fatal)}
 finally{if(browser)await browser.close().catch(()=>{});if(server.listening)await new Promise(r=>server.close(r));report.passed=report.cases.filter(x=>x.pass).length;report.total=report.cases.length;if(output){fs.mkdirSync(path.dirname(path.resolve(output)),{recursive:true});fs.writeFileSync(output,JSON.stringify(report,null,2)+'\n')}console.log(JSON.stringify({browser:report.browser,passed:report.passed,total:report.total,fatal:report.fatal},null,2));if(report.fatal||report.passed!==report.total)process.exitCode=1}
})();
