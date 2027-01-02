'use strict';
const legacy204=require('../../tests/fixtures/legacy-112204.cjs');
// Synthetic adapter only: common contracts, never a proof of a real curriculum generator.
const test=require('node:test'),A=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const E=require('../mathlab_engine.js'),C=require('../mathlab_generation_control.js'),J=require('../mathlab_judgment.js'),R=require('../mathlab_exam_runtime.js'),S=require('../mathlab_storage_schema.js'),Records=require('../mathlab_records.js');
global.MathLABEngine=E;global.window=global;require('../mathlab_access.js');require('../mathlab_badges.js');
const base=path.resolve(__dirname,'..'),source=f=>fs.readFileSync(path.join(base,f),'utf8');
const layout={'112101':[10,20,2,[],2],'112102':[10,20,1,['112101'],2],'112103':[8,30,1,['112101','112102'],3],'112104':[6,45,2,['112103'],2],'112201':[10,20,1,['112103'],2],'112202':[8,30,2,['112201'],3],'112203':[6,45,1,['112201','112202'],2],'112204':[6,45,1,['112203'],2]};
function metadata(id){const [questionCount,rowTimeSeconds,learningStageEnd,prerequisiteMaterials,late]=layout[id],middle=id==='112202';return {materialId:id,materialName:'合成試験',generationVersion:17,problemSetId:'fixture-'+id,learningStageEnd,learningClearRate:.8,prerequisiteMaterials,allowedInputKeys:[],supportsExam:true,supportsStageNavigation:true,examConfig:{phases:middle?['early','middle','late']:['early','late'],questionCount,rowTimeSeconds,totalTimeSeconds:300,lpLimit:5,tpLimit:3,rowTimeoutMode:'cumulative',transitions:[...(middle?[{phase:'middle',completedStage:1,cumulativeStars:100}]:[]),{phase:'late',completedStage:late,cumulativeStars:late*100}]}}}
function adapter(m,kind='ok'){
 return {metadata:m,
 generate(r){const offset=r.mode==='practice'?(r.phase-1)*100:0;return {material:r.material,mode:r.mode,phase:r.phase,seed:r.seed,generationVersion:m.generationVersion,problemSetId:m.problemSetId,plan:{},questions:Array.from({length:r.count},(_,i)=>({number:offset+i+1,id:'0',terms:[[offset+i+1,1],[2,1]],ops:['+'],answer:[offset+i+3+(kind==='math'?1:0),1],attrs:{}}))}},
 validate(r,s){return {ok:kind!=='invalid'&&s.questions.every((q,i)=>q.answer[0]===q.terms[0][0]+2&&q.number===1+i+(r.mode==='practice'?(r.phase-1)*100:0)),errors:kind==='invalid'?[{code:'SYNTHETIC_FIXED'}]:[]}},
 getQuestionIdentity(q,c){return c.mode+':'+c.phase+':'+q.terms.map(a=>a.join('/')).join('+')},
 getQuestionLabel(q){return q.terms[0][0]+'+2'},getInitialStage(){return 0},getForcedStage(){return 1},getIncorrectStage(){return 1},
 getNormalHint(){return 'add'},getForcedHint(){return 'add'},getOperationHint(){return null},getForcedModel(){if(kind==='model')return '';return 'step'},
 judgeInput(ctx){if(ctx.input==='pending')return {result:'pending',stage:null};if(ctx.input==='step')return {result:'intermediate',stage:1};if(ctx.input===String(ctx.question.answer[0]))return {result:'correct',stage:2};return {result:'incorrect',stage:null}}
 };
}
// Actual worker and engine sources execute in a separate VM realm; only transport/clock simulated.
function transport(m,{kind='ok',actual=false,held=false,mutate=null,prior204=false,badContract204=false}={}){
 let clock=0,seq=0,timers=new Map(),instances=[],received=0;
 const old={Worker:global.Worker,performance:global.performance,setTimeout:global.setTimeout,clearTimeout:global.clearTimeout};
 global.performance={now:()=>clock};global.setTimeout=(fn,ms)=>{const n=++seq;timers.set(n,{fn,at:clock+ms});return n};global.clearTimeout=id=>timers.delete(id);
 global.Worker=class{
  constructor(){instances.push(this);this.terminated=0;}
  postMessage(msg){const w=this;const ctx=vm.createContext({performance:old.performance,postMessage(value){received++;const plain=JSON.parse(JSON.stringify(value));if(mutate)mutate(plain);w.reply=()=>w.onmessage?.({data:plain});if(!held)w.reply()},close(){},importScripts(file){if(file==='mathlab_linear.js?v=6.72-122201-approved-20270102'||file==='mathlab_engine.js?v=6.72-122201-approved-20270102'||/^\d{6}_mathlab\.js\?v=6\.72-122201-approved-20270102$/.test(file)){file=file.split('?')[0]}else throw Error('unexpected import path '+file);if(file==='mathlab_engine.js'||file==='mathlab_linear.js'||actual){vm.runInContext(prior204&&file==='112204_mathlab.js'?legacy204.source:source(file),ctx);if(badContract204&&file==='112204_mathlab.js')vm.runInContext('globalThis.MathLabMaterial={...MathLabMaterial,validate:undefined}',ctx);}else vm.runInContext('globalThis.MathLabMaterial=('+adapter.toString()+')('+JSON.stringify(m)+','+JSON.stringify(kind)+')',ctx)}});
   vm.runInContext(source('mathlab_generation_worker.js'),ctx);ctx.inbox=JSON.stringify({data:msg});this.job=ctx.onmessage(vm.runInContext('JSON.parse(inbox)',ctx))}
  terminate(){this.terminated++}
 };
 return {instances,received:()=>received,tick(t){clock=t;for(const [i,v] of [...timers])if(v.at<=t&&timers.has(i)){timers.delete(i);v.fn()}},restore(){Object.assign(global,old)}};
}
const epoch='1'.repeat(32),ee='2'.repeat(32),date='2026-12-28T00:00:00Z';
async function generation(m,phase,options={}){const t=transport(m,options);try{return await C.create().start(C.examRequest(m,phase),m,()=>true)}finally{t.restore()}}
function runtime(m,phase){const r=R.create({now:()=>0}), b=r.begin({phase,examConfig:m.examConfig,streaks:{phase:{current:0,max:0},material:{current:0,max:0}}});A.equal(b.ok,true);const token=b.state.token;A.equal(r.generationSucceeded(token).ok,true);A.equal(r.firstRendered(token,1000).ok,true);return {r,token};}
function applyInput(r,token,j,at,input){const rowEpoch=r.snapshot().rowEpoch,p=j.begin(input,token);A.equal(p.ok,true);const f=j.finish(p,{saved:true,token});A.equal(f.ok,true);return r.judge({token,rowEpoch,at,input,verdict:f.judged})}
for(const id of Object.keys(layout))for(const phase of metadata(id).examConfig.phases)test(id+' '+phase+' generation→judgment→runtime→formal record',async()=>{
 const m=metadata(id),a=adapter(m),g=await generation(m,phase);A.equal(g.ok,true);A.equal(g.set.questions.length,m.examConfig.questionCount);
 const {r,token}=runtime(m,phase);let at=1000;
 for(const q of g.set.questions){const j=J.create({adapter:a,question:q,mode:'exam',phase,roundNumber:null,token});
  if(q.number===1){let before=r.snapshot();A.equal(applyInput(r,token,j,++at,'').event,'ignored');A.equal(applyInput(r,token,j,++at,'pending').event,'pending');A.equal(r.snapshot().lp,before.lp);A.equal(r.snapshot().tp,before.tp);A.equal(applyInput(r,token,j,++at,'step').event,'intermediate');}
  const v=applyInput(r,token,j,++at,String(q.answer[0]));A.equal(v.event,q.number===g.set.questions.length?'finished':'correct');
 }
 const identities=g.set.questions.map(q=>E.getQuestionIdentity(a,q,{mode:'exam',phase}));const o=R.freezeFormalOutcome({terminal:r.snapshot().terminal,verifiedSet:g.set,examId:'a'.repeat(32),examDate:date,configVersion:'synthetic',questionIdentities:identities});
 A.equal(o.perfect,true);const raw=JSON.stringify(S.newRecord({materialId:id,practiceEpoch:epoch,examEpoch:ee})),saved=Records.prepareExamResult(raw,{materialId:id,resetEpoch:ee,result:o});
 A.equal(JSON.parse(saved.raw).exam.phases[phase].examCount,1);A.equal(saved.detail.correctCount,m.examConfig.questionCount);A.equal(R.reviewQuestions(saved.detail).length,m.examConfig.questionCount);A.equal(r.completeEnd(token).ok,true);A.equal(r.completeEnd(token).ok,false);
 const repeat=Records.prepareExamResult(saved.raw,{materialId:id,resetEpoch:ee,result:o});A.equal(repeat.skip,true);A.equal(repeat.raw,saved.raw);
});
for(const id of Object.keys(layout))test(id+' deterministic practice S1→S5 via real engine; identity context and model',async()=>{
 const a=adapter(metadata(id));const one=await E.generateRound({roundNumber:5},a),two=await E.generateRound({roundNumber:5},a);A.equal(one.ok,true);A.deepEqual(one,two);A.equal(one.set.questions[0].number,401);A.equal(E.isCompatibleRound(one.set,a.metadata),true);
 const q=one.set.questions[0],j=J.create({adapter:a,question:q,mode:'practice',roundNumber:5,phase:null,token:1});
 A.throws(()=>E.getQuestionIdentity(a,q),TypeError);A.throws(()=>E.getQuestionIdentity(a,q,{mode:'practice',phase:null}),TypeError);A.equal(typeof E.getQuestionIdentity(a,q,{mode:'practice',phase:5}),'string');
 for(let i=0;i<4;i++){const p=j.begin('wrong'+i,1),f=j.finish(p,{saved:true,token:1});A.equal(f.result,'incorrect');if(i===1)A.deepEqual(f.model,{input:'step',stage:1,model:true});else A.equal(f.model,null);if(i>=1)A.deepEqual(f.state.forcedModel,{input:'step',stage:1,model:true});}
 A.equal(j.snapshot().acceptedSteps.length,0);A.equal(j.snapshot().answerHistory.length,4);A.equal(j.snapshot().locked,false);
});
for(const kind of ['math','invalid'])test('invalid generated '+kind+' rejected before runtime',async()=>{const m=metadata('112104'),g=await generation(m,'early',{kind});A.deepEqual(g,{ok:false,code:'VALIDATION_FAILURE'});});
test('W01 actual Worker valid but 3000ms receipt invalid, no adoption',async()=>{
 const m=metadata('112104'),t=transport(m,{held:true});try{const c=C.create(),p=c.start(C.examRequest(m,'early'),m,()=>true);await t.instances[0].job;A.equal(t.received(),1);t.tick(3000);t.instances[0].reply();A.deepEqual(await p,{ok:false,code:'TIMEOUT'});A.equal(c.busy(),false);A.equal(t.instances[0].terminated,1);}finally{t.restore()}
});
test('Worker wrong generationVersion forged response rejects',async()=>{const m=metadata('112104');A.equal((await generation(m,'early',{mutate:x=>x.result.set.generationVersion++})).code,'VALIDATION_FAILURE')});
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

for(const id of Object.keys(layout))test(id+' connected formal material actual Worker success and independent check',async()=>{
 if(id==='112204'){
  const actual=require('../112204_mathlab.js'),m=actual.metadata;
  A.equal(E.metadataValid(m),true);A.equal(m.materialId,id);A.equal(m.learningStageEnd,1);A.deepEqual(m.prerequisiteMaterials,['112203']);
  A.deepEqual(m.examConfig.phases,['early','late']);A.equal(m.examConfig.questionCount,6);A.equal(m.examConfig.rowTimeSeconds,45);A.equal(m.examConfig.tpLimit,3);
  A.deepEqual(m.examConfig.transitions,[{phase:'late',completedStage:2,cumulativeStars:200}]);
  for(const opt of [{actual:true,prior204:true},{actual:true,badContract204:true}]){
   const negative=await generation(m,'early',opt);A.equal(negative.ok,false);A.ok(['WORKER_FAILED','INVALID_SETTINGS'].includes(negative.code));
  }
  const g=await generation(m,'early',{actual:true});A.equal(g.ok,true,JSON.stringify(g));A.equal(g.set.questions.length,6);A.equal(g.set.generationVersion,m.generationVersion);A.equal(g.set.problemSetId,m.problemSetId);
  const req={material:id,mode:'exam',phase:'early',seed:g.set.seed,count:6,previous:[]};A.equal(actual.validate(req,g.set).ok,true);check112204Early(g.set.questions,A);for(const q of g.set.questions)A.equal(E.exact(q),true);return;
 }
 if(id==='112203'){
  const actual=require('../112203_mathlab.js'),m=actual.metadata;
  A.equal(E.metadataValid(m),true);A.equal(m.materialId,id);A.equal(m.learningStageEnd,1);A.deepEqual(m.prerequisiteMaterials,['112201','112202']);
  A.deepEqual(m.examConfig.phases,['early','late']);A.equal(m.examConfig.questionCount,6);A.equal(m.examConfig.rowTimeSeconds,45);A.equal(m.examConfig.tpLimit,3);
  A.deepEqual(m.examConfig.transitions,[{phase:'late',completedStage:2,cumulativeStars:200}]);
  const g=await generation(m,'early',{actual:true});A.equal(g.ok,true,JSON.stringify(g));A.equal(g.set.questions.length,6);A.equal(g.set.generationVersion,m.generationVersion);A.equal(g.set.problemSetId,m.problemSetId);
  const request={material:id,mode:'exam',phase:'early',seed:g.set.seed,count:6,previous:[]};A.equal(actual.validate(request,g.set).ok,true);
  check112203Early(g.set.questions,A);for(const q of g.set.questions)A.equal(E.exact(q),true);return;
 }
 if(id==='112202'){
  const actual=require('../112202_mathlab.js'),m=actual.metadata;
  A.equal(E.metadataValid(m),true);A.equal(m.materialId,id);A.equal(m.learningStageEnd,2);A.deepEqual(m.prerequisiteMaterials,['112201']);
  A.deepEqual(m.examConfig.phases,['early','middle','late']);A.equal(m.examConfig.questionCount,8);A.equal(m.examConfig.rowTimeSeconds,30);A.equal(m.examConfig.tpLimit,3);
  A.deepEqual(m.examConfig.transitions,[{phase:'middle',completedStage:1,cumulativeStars:100},{phase:'late',completedStage:3,cumulativeStars:300}]);
  const g=await generation(m,'early',{actual:true});A.equal(g.ok,true,JSON.stringify(g));A.equal(g.set.questions.length,8);A.equal(g.set.generationVersion,m.generationVersion);A.equal(g.set.problemSetId,m.problemSetId);
  const request={material:id,mode:'exam',phase:'early',seed:g.set.seed,count:8,previous:[]};A.equal(actual.validate(request,g.set).ok,true);
  check112202Early(g.set.questions,A);for(const q of g.set.questions)A.equal(E.exact(q),true);return;
 }
 if(id==='112201'){
  const actual=require('../112201_mathlab.js'),m=actual.metadata;
  A.equal(E.metadataValid(m),true);A.equal(m.materialId,id);A.equal(m.learningStageEnd,1);A.deepEqual(m.prerequisiteMaterials,['112103']);
  A.deepEqual(m.examConfig.phases,['early','late']);A.equal(m.examConfig.questionCount,10);A.equal(m.examConfig.rowTimeSeconds,20);A.equal(m.examConfig.tpLimit,3);
  const g=await generation(m,'early',{actual:true});A.equal(g.ok,true,JSON.stringify(g));A.equal(g.set.questions.length,10);A.equal(g.set.generationVersion,m.generationVersion);A.equal(g.set.problemSetId,m.problemSetId);
  const request={material:id,mode:'exam',phase:'early',seed:g.set.seed,count:10,previous:[]};A.equal(actual.validate(request,g.set).ok,true);
  check112201Early(g.set.questions,A);for(const q of g.set.questions)A.equal(E.exact(q),true);return;
 }
 if(id==='112104'){
  const actual=require('../112104_mathlab.js'),m=actual.metadata;
  A.equal(E.metadataValid(m),true);A.equal(m.materialId,id);A.equal(m.learningStageEnd,2);A.deepEqual(m.prerequisiteMaterials,['112103']);
  A.deepEqual(m.examConfig.phases,['early','late']);A.equal(m.examConfig.questionCount,6);A.equal(m.examConfig.rowTimeSeconds,45);A.equal(m.examConfig.tpLimit,3);
  const g=await generation(m,'early',{actual:true});A.equal(g.ok,true,JSON.stringify(g));A.equal(g.set.questions.length,6);A.equal(g.set.generationVersion,m.generationVersion);A.equal(g.set.problemSetId,m.problemSetId);
  const request={material:id,mode:'exam',phase:'early',seed:g.set.seed,count:6,previous:[]};A.equal(actual.validate(request,g.set).ok,true);
  check112104Early(g.set.questions,A);for(const q of g.set.questions)A.equal(E.exact(q),true);return;
 }
 if(id==='112103'){
  // Formal 112103: actual Worker with the actual material metadata; verify
  // the exact educational fixed early set independently from its validator.
  const actual=require('../112103_mathlab.js'),m=actual.metadata;
  A.equal(E.metadataValid(m),true);A.equal(m.materialId,id);A.equal(m.learningStageEnd,1);A.deepEqual(m.prerequisiteMaterials,['112101','112102']);
  A.deepEqual(m.examConfig.phases,['early','late']);A.equal(m.examConfig.questionCount,8);A.equal(m.examConfig.rowTimeSeconds,30);A.equal(m.examConfig.tpLimit,3);
  const g=await generation(m,'early',{actual:true});A.equal(g.ok,true,JSON.stringify(g));A.equal(g.set.questions.length,8);A.equal(g.set.generationVersion,m.generationVersion);A.equal(g.set.problemSetId,m.problemSetId);
  const request={material:id,mode:'exam',phase:'early',seed:g.set.seed,count:8,previous:[]};A.equal(actual.validate(request,g.set).ok,true);
  const counts=Array(9).fill(0),keys=new Set,answers=new Set,sign=[0,0,0];let sameSign=0,totalTerms=0;
  for(const [i,q] of g.set.questions.entries()){
   A.equal(q.number,i+1);A.ok([3,4].includes(q.terms.length));A.equal(q.ops.length,q.terms.length-1);A.ok(q.ops.every(o=>['+','-'].includes(o)));
   A.ok(q.terms.every(t=>t.length===2&&t[1]===1&&Number.isInteger(t[0])&&Math.abs(t[0])>=1&&Math.abs(t[0])<=9));
   const terms=q.terms.map(t=>t[0]),clean=terms.map((v,j)=>j&&q.ops[j-1]==='-'?-v:v),answer=clean.reduce((a,b)=>a+b,0),n=terms.length;
   const fam=q.ops.every(o=>o==='+')?0:q.ops.every(o=>o==='-')?1:2,expectedId=(n-3)*3+fam;
   A.equal(q.id,String(expectedId));A.deepEqual(q.answer,[answer,1]);A.equal(E.exact(q),true);A.deepEqual(q.attrs.brackets,terms.flatMap((v,j)=>v<0?[j]:[]));
   const neg=terms.filter(v=>v<0).length;A.ok(neg>=1&&neg<n);A.ok(Math.abs(answer)<=99);A.ok(clean.filter(v=>v>0).reduce((a,b)=>a+b,0)<=99);A.ok(Math.abs(clean.filter(v=>v<0).reduce((a,b)=>a+b,0))<=99);
   const key=[...clean].sort((a,b)=>a-b).join(',');A.ok(!keys.has(key));keys.add(key);A.ok(!answers.has(Math.abs(answer)));answers.add(Math.abs(answer));
   counts[expectedId]++;sign[Math.sign(answer)+1]++;sameSign+=Number(clean.every(v=>v>0)||clean.every(v=>v<0));totalTerms+=n;
  }
  A.deepEqual(counts,[2,2,2,0,1,1,0,0,0]);A.equal(totalTerms,26);A.equal(sameSign,1);A.equal(sign[1],1);A.deepEqual([sign[0],sign[2]].sort(),[3,4]);return;
 }
 // Formerly unconnected 112101/112102 are now formal adapters. Preserve actual
 // worker execution in the same separate VM; transport/clock remain simulated.
 const actual=require('../'+id+'_mathlab.js'),m=actual.metadata,addition=id==='112101';
 A.equal(E.metadataValid(m),true);A.equal(m.materialId,id);A.equal(m.learningStageEnd,addition?2:1);A.deepEqual(m.prerequisiteMaterials,addition?[]:['112101']);A.deepEqual(m.examConfig.phases,['early','late']);A.equal(m.examConfig.questionCount,10);A.equal(m.examConfig.rowTimeSeconds,20);A.equal(m.examConfig.tpLimit,3);
 const g=await generation(m,'early',{actual:true});A.equal(g.ok,true,JSON.stringify(g));A.equal(g.set.questions.length,10);A.equal(g.set.generationVersion,m.generationVersion);A.equal(g.set.problemSetId,m.problemSetId);
 const request={material:id,mode:'exam',phase:'early',seed:g.set.seed,count:10,previous:[]};A.equal(actual.validate(request,g.set).ok,true);
 const counts={},keys=new Set,answers=new Map;let previousAnswer=null,previousId=null,run=0;
 for(const [i,q] of g.set.questions.entries()){
  A.equal(q.number,i+1);A.equal(q.terms.length,2);A.deepEqual(q.ops,[addition?'+':'-']);A.ok(q.terms.every(t=>t.length===2&&t[1]===1&&Number.isInteger(t[0])&&Math.abs(t[0])>=1&&Math.abs(t[0])<=9));
  const [a,b]=q.terms.map(t=>t[0]),answer=addition?a+b:a-b;A.deepEqual(q.answer,[answer,1]);A.ok(E.exact(q));const expectedId=String((a<0?2:0)+(b<0?1:0));A.equal(q.id,expectedId);A.equal(q.attrs.display,'basic');A.equal(q.attrs.answer_sign,answer>0?'P':answer<0?'N':'Z');
  const k=[a,b].sort((x,y)=>x-y).join(',');A.ok(!keys.has(k));keys.add(k);
  const occurrences=(answers.get(answer)??0)+1;A.ok(occurrences<=2);answers.set(answer,occurrences);A.notEqual(previousAnswer,answer);previousAnswer=answer;
  run=previousId===expectedId?run+1:1;A.ok(run<=2);previousId=expectedId;
  const group=addition?(expectedId==='0'||expectedId==='3'?expectedId:answer===0?'zero':expectedId+':'+Math.sign(answer)):(answer===0?'zero':expectedId==='1'||expectedId==='2'?expectedId:expectedId+':'+Math.sign(answer));counts[group]=(counts[group]??0)+1;
 }
 if(addition){
  A.equal(counts['0'],1);A.equal(counts['3'],1);A.equal(counts.zero,1);A.deepEqual(['1:1','1:-1','2:1','2:-1'].map(k=>counts[k]).sort(),[1,2,2,2]);
 }else{
  A.equal(counts['0:1'],1);A.equal(counts['0:-1'],1);A.equal(counts['1'],2);A.equal(counts['2'],2);A.equal(counts.zero,1);A.deepEqual(['3:1','3:-1'].map(k=>counts[k]).sort(),[1,2]);
 }
});
test('J05 model blank safe, practice error still actual but no model or auto input',async()=>{const a=adapter(metadata('112104'),'model'),g=await E.generateRound({roundNumber:1},a),j=J.create({adapter:a,question:g.set.questions[0],phase:null,roundNumber:1,mode:'practice',token:1});for(let i=0;i<4;i++){const x=j.finish(j.begin('bad'+i,1),{saved:true,token:1});if(i>=1){A.equal(x.model,null);A.equal(x.state.forcedModel,null);if(i===1)A.equal(typeof x.supportError,'string')}}A.equal(j.snapshot().answerHistory.length,4);A.deepEqual(j.snapshot().acceptedSteps,[])});
test('old row epoch and canceled judgment have no effect; timeUp outranks late answer',async()=>{const m=metadata('112104'),a=adapter(m),g=await generation(m,'early'),{r,token}=runtime(m,'early'),q=g.set.questions[0],j=J.create({adapter:a,question:q,mode:'exam',phase:'early',roundNumber:null,token}),epoch=r.snapshot().rowEpoch;applyInput(r,token,j,2000,'step');const before=r.snapshot();A.equal(r.judge({token,rowEpoch:epoch,at:2500,verdict:'correct',input:'3'}).ok,false);A.deepEqual(r.snapshot(),before);const p=j.begin('3',token);j.cancel();A.equal(j.finish(p,{saved:true,token}).ok,false);A.equal(r.tick({token,rowEpoch:r.snapshot().rowEpoch,at:301000,pendingInput:'3'}).event,'finished');A.equal(r.snapshot().terminal.reason,'timeUp');A.equal(r.snapshot().terminal.correctCount,0);});
for(const id of Object.keys(layout))test(id+' manual practice reset Worker canonical S1 equals deterministic common engine',async()=>{
 const m=metadata(id),t=transport(m);try{const request=C.practiceResetRequest(m),w=await C.create().start(request,m,()=>true),e=await E.generateRound({roundNumber:1},adapter(m));A.deepEqual(w,e);A.equal(w.set.questions.length,100);A.ok(Object.isFrozen(w.set));}finally{t.restore()}
});
test('generation failure/wrong current target never starts timers or formal result',async()=>{
 const m=metadata('112104'),t=transport(m,{held:true}),r=R.create({now:()=>0});try{const b=r.begin({phase:'early',examConfig:m.examConfig,streaks:{phase:{current:0,max:0},material:{current:0,max:0}}}),token=b.state.token;let current=true;const p=C.create().start(C.examRequest(m,'early'),m,()=>current);await t.instances[0].job;current=false;t.instances[0].reply();const bad=await p;A.equal(bad.code,'STALE_RESPONSE');A.equal(r.generationFailed(token,bad.code).ok,true);A.equal(r.firstRendered(token,1000).ok,false);A.equal(r.snapshot().state,'stopped');A.equal(r.snapshot().terminal,null);}finally{t.restore()}
});
test('J06 every official ID string passed through exact structural math contract (not ID educational classification)',()=>{
 let n=0;for(const [id,v] of Object.entries(S.MATERIALS)){const a=adapter(metadata(id));for(let i=0;i<v.idCount;i++){const q={number:1,id:String(i),terms:[[1,1],[2,1]],ops:['+'],attrs:{},answer:[3,1]};A.ok(E.question(q));A.ok(E.exact(q));A.equal(typeof E.getQuestionIdentity(a,q,{mode:'practice',phase:1}),'string');n++;}}A.equal(n,169)
});
