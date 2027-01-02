'use strict';
const legacy204=require('../../tests/fixtures/legacy-112204.cjs');
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const base=path.resolve(__dirname,'..');
const workerText=fs.readFileSync(path.join(base,'mathlab_generation_worker.js'),'utf8');
const engineText=fs.readFileSync(path.join(base,'mathlab_engine.js'),'utf8');
const goodMaterial = `
const metadata={materialId:'112101',materialName:'test fixture',generationVersion:1,problemSetId:'isolated',
 learningStageEnd:2,learningClearRate:0.8,prerequisiteMaterials:[],allowedInputKeys:[],
 supportsExam:true,supportsStageNavigation:true,examConfig:{phases:['early','late'],questionCount:10,rowTimeSeconds:20,
 totalTimeSeconds:300,lpLimit:5,tpLimit:3,rowTimeoutMode:'cumulative',
 transitions:[{phase:'late',completedStage:2,cumulativeStars:200}]}};
function generate(r){ return {material:r.material,mode:r.mode,phase:r.phase,seed:r.seed,generationVersion:metadata.generationVersion,
 problemSetId:metadata.problemSetId,questions:Array.from({length:r.count},(_,i)=>({number:i+1,id:'0',terms:[[1,1],[2,1]],ops:['+'],attrs:{},answer:[3,1]})),plan:{}}; }
function validate(r,s){ return {ok:true,errors:[]}; }
globalThis.MathLabMaterial={metadata,generate,validate};
`;
function harness(material=goodMaterial, {badEngine=false,actual=false,prior204=false,badContract204=false}={}){
 let closed=0;const messages=[],imports=[];
 const ctx=vm.createContext({performance:require('node:perf_hooks').performance,
  postMessage(m){messages.push(JSON.parse(JSON.stringify(m)));},
  close(){closed++;},
  importScripts(file){
   imports.push(file);
   if(file==='mathlab_linear.js?v=6.72-122201-approved-20270102'){vm.runInContext(fs.readFileSync(path.join(base,'mathlab_linear.js'),'utf8'),ctx,{filename:file});return;}
   if(file==='mathlab_engine.js?v=6.72-122201-approved-20270102'){
    if(badEngine)throw Error('no engine');
    vm.runInContext(engineText,ctx,{filename:file});return;
   }
   if(!/^\d{6}_mathlab\.js\?v=6\.72-122201-approved-20270102$/.test(file))throw Error('bad import path');file=file.split('?')[0];
   if(actual){vm.runInContext(prior204&&file==='112204_mathlab.js'?legacy204.source:fs.readFileSync(path.join(base,file),'utf8'),ctx,{filename:file});if(badContract204&&file==='112204_mathlab.js')vm.runInContext('globalThis.MathLabMaterial={...MathLabMaterial,validate:undefined}',ctx);return;}
   if(file!=='112101_mathlab.js')throw Error('not found');
   if(material===null)throw Error('network fail');
   vm.runInContext(material,ctx,{filename:file});
  }
 });
 vm.runInContext(workerText,ctx,{filename:'mathlab_generation_worker.js'});
 const handler=ctx.onmessage;
 function post(message){ctx.payloadJSON=JSON.stringify(message);return handler(vm.runInContext('({data:JSON.parse(payloadJSON)})',ctx));}
 return {messages,imports,ctx,post,closed:()=>closed};
}
const request=(over={})=>({material:'112101',mode:'exam',phase:'early',seed:'0123456789abcdef0123456789abcdef',count:10,previous:[],...over});
const msg=(r=request(),token=1)=>({type:'generate',token,request:r});
const failure=(h,code,token=1)=>assert.deepEqual(h.messages,[{type:'result',token,result:{ok:false,code}}]);
test('isolated fixture executes real common engine; response exactly correlated then closes',async()=>{
 const h=harness();await h.post(msg(request(),9));
 assert.equal(h.messages.length,1);assert.equal(h.messages[0].token,9);
 assert.deepEqual(Object.keys(h.messages[0]).sort(),['result','token','type']);
 assert.equal(h.messages[0].result.ok,true);
 assert.equal(h.messages[0].result.set.questions.length,10);
 assert.deepEqual(h.imports,['mathlab_linear.js?v=6.72-122201-approved-20270102','mathlab_engine.js?v=6.72-122201-approved-20270102','112101_mathlab.js?v=6.72-122201-approved-20270102']);assert.equal(h.closed(),1);
});
test('no second request/result/import, even while async generation pending',async()=>{
 const source=goodMaterial.replace('globalThis.MathLabMaterial={metadata,generate,validate};','globalThis.MathLabMaterial={metadata,generate:async r=>{await Promise.resolve();return generate(r);},validate};');
 const h=harness(source);await Promise.all([h.post(msg()),h.post(msg(request(),2))]);
 assert.equal(h.messages.length,1);assert.equal(h.messages[0].token,1);assert.equal(h.closed(),1);
 assert.deepEqual(h.imports,['mathlab_linear.js?v=6.72-122201-approved-20270102','mathlab_engine.js?v=6.72-122201-approved-20270102','112101_mathlab.js?v=6.72-122201-approved-20270102']);
});
test('path traversal, slash, query, non-six-digit material never imports',async()=>{
 for(const material of ['../112101','112101/','112101?x','x112101','１２１２０１','11210',112101]){
  const h=harness();await h.post(msg(request({material})));
  failure(h,'INVALID_MATERIAL');assert.deepEqual(h.imports,['mathlab_linear.js?v=6.72-122201-approved-20270102','mathlab_engine.js?v=6.72-122201-approved-20270102']);
 }
});
test('strict envelope and request reject extraneous person/record/fixture parameters',async()=>{
 for(const message of [{...msg(),memberId:'9999'},msg(request({memberInfo:{name:'x'}})),msg(request({optimize:true})),{type:'probe',token:1,request:request()}]){
  const h=harness();await h.post(message);failure(h,'INVALID_REQUEST');assert.deepEqual(h.imports,['mathlab_linear.js?v=6.72-122201-approved-20270102','mathlab_engine.js?v=6.72-122201-approved-20270102']);
 }
});
test('invalid token never reflected in response',async()=>{
 for(const token of [0,-1,1.5,'1',{},null]){
  const h=harness();await h.post(msg(request(),token));assert.deepEqual(h.messages,[]);assert.equal(h.closed(),1);assert.deepEqual(h.imports,['mathlab_linear.js?v=6.72-122201-approved-20270102','mathlab_engine.js?v=6.72-122201-approved-20270102']);
 }
});
test('mode, phase, seed/count and previous count validation before import',async()=>{
 for(const [r,code] of [[request({mode:'practice'}),'INVALID_MODE'],[request({phase:2}),'INVALID_PHASE'],[request({seed:''}),'INVALID_SETTINGS'],[request({count:0}),'INVALID_COUNT'],[request({previous:[{}]}),'INVALID_REQUEST']]){
  const h=harness();await h.post(msg(r));failure(h,code);assert.deepEqual(h.imports,['mathlab_linear.js?v=6.72-122201-approved-20270102','mathlab_engine.js?v=6.72-122201-approved-20270102']);
 }
});
test('previous must be raw mathematical Question data only',async()=>{
 const rows=Array.from({length:10},(_,i)=>({number:i+1,id:'0',terms:[[1,1],[2,1]],ops:['+'],attrs:{},answer:[3,1]}));
 const h=harness();await h.post(msg(request({previous:rows})));assert.equal(h.messages[0].result.ok,true);
 const bad=harness();rows[0].answers=[{input:'3'}];await bad.post(msg(request({previous:rows})));failure(bad,'INVALID_REQUEST');
 const math=harness();delete rows[0].answers;rows[0].answer=[4,1];await math.post(msg(request({previous:rows})));failure(math,'INVALID_REQUEST');
});
test('engine import and material import failures correlated, no throw detail',async()=>{
 for(const h of [harness(null),harness(goodMaterial,{badEngine:true})]){
  await h.post(msg());failure(h,'WORKER_FAILED');assert.equal(h.closed(),1);
 }
});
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

test('actual eight connected formal materials succeed; previous 112204 adapter and invalid contract fail safely; no mock adoption',async()=>{
 for(const [material,count] of [['112101',10],['112102',10],['112103',8],['112104',6],['112201',10],['112202',8],['112203',6],['112204',6]]){
  const h=harness(null,{actual:true}),r=request({material,count});await h.post(msg(r));
  assert.equal(h.messages.length,1);assert.equal(h.messages[0].token,1);assert.equal(h.closed(),1);
  assert.deepEqual(h.imports,['mathlab_linear.js?v=6.72-122201-approved-20270102','mathlab_engine.js?v=6.72-122201-approved-20270102',material+'_mathlab.js?v=6.72-122201-approved-20270102']);
  const result=h.messages[0].result;
  if(material==='112204'){
   for(const options of [{actual:true,prior204:true},{actual:true,badContract204:true}]){
    const neg=harness(null,options);await neg.post(msg(r));assert.equal(neg.messages.length,1);assert.equal(neg.messages[0].token,1);assert.equal(neg.closed(),1);
    assert.deepEqual(neg.imports,['mathlab_linear.js?v=6.72-122201-approved-20270102','mathlab_engine.js?v=6.72-122201-approved-20270102','112204_mathlab.js?v=6.72-122201-approved-20270102']);assert.equal(neg.messages[0].result.ok,false);assert.ok(['WORKER_FAILED','INVALID_SETTINGS'].includes(neg.messages[0].result.code));
   }
  }
  // Formal 112101/112102/112103/112104 use actual product Worker/engine/material scripts (VM
  // transport only). Re-check independently with exact addition/subtraction, and call
  // the material's independent validator again in its own realm.
  assert.equal(result.ok,true,JSON.stringify(result));assert.equal(result.set.questions.length,count);
  assert.equal(result.set.material,material);assert.equal(result.set.mode,'exam');assert.equal(result.set.phase,'early');assert.equal(result.set.seed,r.seed);
  if(material==='112204'){
   check112204Early(result.set.questions,assert);
   h.ctx.verifyArgs=JSON.stringify([r,result.set]);assert.equal(vm.runInContext('MathLabMaterial.validate(...JSON.parse(verifyArgs)).ok',h.ctx),true);continue;
  }
  if(material==='112203'){
   check112203Early(result.set.questions,assert);
   h.ctx.verifyArgs=JSON.stringify([r,result.set]);assert.equal(vm.runInContext('MathLabMaterial.validate(...JSON.parse(verifyArgs)).ok',h.ctx),true);continue;
  }
  if(material==='112202'){
   check112202Early(result.set.questions,assert);
   h.ctx.verifyArgs=JSON.stringify([r,result.set]);assert.equal(vm.runInContext('MathLabMaterial.validate(...JSON.parse(verifyArgs)).ok',h.ctx),true);continue;
  }
  if(material==='112201'){
   check112201Early(result.set.questions,assert);
   h.ctx.verifyArgs=JSON.stringify([r,result.set]);assert.equal(vm.runInContext('MathLabMaterial.validate(...JSON.parse(verifyArgs)).ok',h.ctx),true);continue;
  }
  if(material==='112104'){
   check112104Early(result.set.questions,assert);
   h.ctx.verifyArgs=JSON.stringify([r,result.set]);assert.equal(vm.runInContext('MathLabMaterial.validate(...JSON.parse(verifyArgs)).ok',h.ctx),true);continue;
  }
  for(const [i,q] of result.set.questions.entries()){
   assert.equal(q.number,i+1);
   assert.ok(q.terms.every(t=>t.length===2&&t[1]===1&&Number.isSafeInteger(t[0])&&Math.abs(t[0])>=1&&Math.abs(t[0])<=9));
   if(material==='112103'){
    assert.ok([3,4].includes(q.terms.length));assert.equal(q.ops.length,q.terms.length-1);assert.ok(q.ops.every(o=>o==='+'||o==='-'));
    const terms=q.terms.map(t=>t[0]),clean=terms.map((v,j)=>j&&q.ops[j-1]==='-'?-v:v);
    assert.deepEqual(q.answer,[clean.reduce((a,b)=>a+b,0),1]);
    const fam=q.ops.every(o=>o==='+')?0:q.ops.every(o=>o==='-')?1:2;assert.equal(q.id,String((terms.length-3)*3+fam));
   }else{
    assert.deepEqual(q.ops,[material==='112101'?'+':'-']);assert.equal(q.terms.length,2);
    assert.deepEqual(q.answer,[q.terms[0][0]+(material==='112101'?q.terms[1][0]:-q.terms[1][0]),1]);
   }
  }
  h.ctx.verifyArgs=JSON.stringify([r,result.set]);assert.equal(vm.runInContext('MathLabMaterial.validate(...JSON.parse(verifyArgs)).ok',h.ctx),true);
 }
});
test('legacy registered object, material mismatch and incorrect metadata count fail',async()=>{
 const h=harness('globalThis.MathLabMaterial={generateExam(){return []}}');await h.post(msg());failure(h,'INVALID_SETTINGS');
 const other=harness(goodMaterial.replace("materialId:'112101'","materialId:'112102'"));await other.post(msg());failure(other,'INVALID_MATERIAL');
 const count=harness();await count.post(msg(request({count:8})));failure(count,'INVALID_COUNT');
});
test('real engine rejects wrong mathematics, independent validator refusal, generator exception',async()=>{
 const mathematical=harness(goodMaterial.replace("answer:[3,1]","answer:[4,1]"));await mathematical.post(msg());failure(mathematical,'VALIDATION_FAILURE');
 const invalid=harness(goodMaterial.replace("return {ok:true,errors:[]};","return {ok:false,errors:[{code:'FIXTURE_WRONG'}]};"));await invalid.post(msg());failure(invalid,'VALIDATION_FAILURE');
 const thrower=harness(goodMaterial.replace("function generate(r){ return","function generate(r){ throw Error('secret'); return"));await thrower.post(msg());failure(thrower,'GENERATOR_FAILURE');
});
test('messageerror cannot yield uncorrelated result',()=>{
 const h=harness();h.ctx.onmessageerror({data:null});assert.deepEqual(h.messages,[]);assert.equal(h.closed(),1);
});
