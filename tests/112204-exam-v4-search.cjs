/* Independent exhaustive Cartesian reference for fixed operand layouts.
   Only a VM copy exposes internals. No production file is modified. */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'..'),source=fs.readFileSync(path.join(root,'mathlab/112204_mathlab.js'),'utf8');
const artifact=process.env.MATHLAB_ARTIFACT_DIR||path.join(root,'../report/search');fs.mkdirSync(artifact,{recursive:true});
const code=source.replace('root.MathLab112204Generation=modules["generation-interface"].generationInterface;', 'root.MathLab112204Generation=modules["generation-interface"].generationInterface;root.__searchTest=modules;');
assert.notEqual(code,source);
const box={console,performance,crypto:crypto.webcrypto,Map,Set};box.window=box;box.globalThis=box;vm.createContext(box);vm.runInContext(code,box);
const common=box.__searchTest.common,numeric=box.__searchTest.numeric,exam=box.__searchTest.exam;
const clone=x=>JSON.parse(JSON.stringify(x)),tests=[],OPS=['M','D','MM','MD','DM','DD','MMM','MMD','MDM','DMM','MDD','DMD','DDM','DDD'];
const test=(name,fn)=>{const detail={};try{fn(detail);tests.push({name,pass:true,detail});console.log('PASS',name,JSON.stringify(detail));}catch(e){tests.push({name,pass:false,detail,error:String(e)});console.error('FAIL',name,String(e),JSON.stringify(detail));}};
const gcd=(a,b)=>{while(b)[a,b]=[b,a%b];return a};
const abs=Math.abs;
const cmp=(a,b)=>a[0]-b[0]||a[1]-b[1];
const expansion=(v,base)=>v.reduce((n,[a,b])=>n+Number(abs(a)>base)+Number(b>base),0);
const allPairs=Array.from({length:6},(_,i)=>[i%2,Math.floor(i/2)]);
function refEval(id,terms,max){
 const op=OPS[id];if(!op||terms.length!==op.length+1||terms.every(x=>x[1]===1))return null;
 let n=1,d=1;const m=[],v=[];
 for(let i=0;i<terms.length;i++){
  const [a,b]=terms[i],x=abs(a),isDiv=i>0&&op[i-1]==='D';
  if(!Number.isInteger(a)||!Number.isInteger(b)||!a||x>max||b<1||b>max||gcd(x,b)!==1||x===1&&b===1&&!(i===0&&op[0]==='D'))return null;
  n*=isDiv?b:x;d*=isDiv?x:b;(isDiv?v:m).push([a,b]);
 }
 const g=gcd(n,d),nn=n/g,dd=d/g,k=dd===1?0:nn<dd?1:2;if(nn>99||dd>99)return null;
 return [id,terms,Number(g>1),k,JSON.stringify([m.sort(cmp),v.sort(cmp)])];
}
function refDomain(type,sign,max){
 const out=[];for(let n=1;n<=max;n++)for(let d=1;d<=max;d++){
  const t=d===1?'I':n<d?'T':'K';
  if(t===type&&gcd(n,d)===1)out.push([sign==='-'?-n:n,d]);
 }return out;
}
function reference(r,base,max,pairs=allPairs){
 const ds=[...r.types].map((t,i)=>refDomain(t,r.signs[i],max));
 const groups=new Map(),want=new Set(pairs.map(x=>x.join(',')));let raw=0;
 function dfs(i,terms){
  if(i===ds.length){raw++;const q=refEval(r.id,terms,max);if(!q||!want.has(q.slice(2,4).join(',')))return;
   const e=expansion(terms,base);if(!groups.has(e))groups.set(e,new Map());groups.get(e).set(q[4],q);return;
  }
  for(const v of ds[i])dfs(i+1,[...terms,v]);
 }
 dfs(0,[]);
 return {groups,raw};
}
const api=box.MathLab112204Generation;
const caps={draws:300,base:600000,extended:2000000,total:5000000,layoutNodes:100000,current:1,multi:2,partial_layout:2,full_layout:2,regenerate:2,maxTrials:27};
function validate(rows,qs){
 assert.equal(rows.length,6);assert.equal(qs.length,6);
 const ids=new Set(),k=[0,0,0],p=[0,0,0],reds=[],ops=[],neg=[],f=[],tk={I:0,T:0,K:0};
 for(let i=0;i<6;i++){
  const q=qs[i],r=rows[i],terms=q[1],kind=q[3],signs=terms.map(([a])=>a<0?'-':'+').join(''),types=terms.map(([a,b])=>b===1?'I':abs(a)<b?'T':'K').join('');
  assert.equal(q[0],r.id);assert.equal(signs,r.signs);assert.equal(types,r.types);
  assert.equal(JSON.stringify(refEval(q[0],terms,20)),JSON.stringify(q));
  assert(!ids.has(q[4]));ids.add(q[4]);k[kind]++;
  const n=[...signs].filter(s=>s==='-').length;if(n%2===0)p[kind]++;
  ops.push(terms.length);neg.push(n);f.push([...types].filter(t=>t!=='I').length);reds.push(q[2]);
  for(const t of types)tk[t]++;
 }
 assert.deepEqual(k,[2,2,2]);assert.deepEqual(p,[1,1,1]);
 const phase=ops.includes(4)?'late':'early'; 
 const bounds=phase==='early'?[3,6]:[3,5,6];
 assert.deepEqual(ops,phase==='early'?[2,2,2,3,3,3]:[2,2,2,3,3,4]);
 assert.deepEqual(clone(qs.slice(0,3).map(q=>q[0]).sort()),[0,1,1]);
 const negBlocks=bounds.map((e,i)=>neg.slice(i?bounds[i-1]:0,e).sort());
 const allowed=phase==='early'?[[[1,1,2],[2,2,3]],[[1,2,2],[1,2,3]]]:[[[1,1,2],[1,2],[4]],[[1,1,2],[2,3],[2]],[[1,2,2],[1,2],[3]],[[1,2,2],[2,3],[1]]];
 assert(allowed.some(a=>JSON.stringify(a)===JSON.stringify(negBlocks)));
 assert.deepEqual(bounds.map((e,i)=>f.slice(i?bounds[i-1]:0,e).sort()),phase==='early'?[[1,1,2],[2,2,3]]:[[1,1,2],[2,3],[3]]);
 assert.equal(tk.I,4);assert.equal(tk.T+tk.K,phase==='early'?11:12);assert((phase==='early'?[5,6]:[6]).includes(tk.T));
 assert.deepEqual(reds.slice(0,3).sort(),[0,0,1]);assert.deepEqual(reds.slice(3),[1,1,1]);
 const ids3=qs.slice(3,phase==='early'?6:5).map(q=>q[0]);
 assert.equal(ids3.filter(id=>[2,5].includes(id)).length,1);
 if(phase==='early'){assert.equal(ids3.filter(id=>id===3).length,1);assert.equal(ids3.filter(id=>id===4).length,1);}
 else {assert.equal(ids3.filter(id=>[3,4].includes(id)).length,1);assert([7,8,9,10,11,12].includes(qs[5][0]));}
 return {k,p,reds,tk,unique:ids.size};
}
let phase='early'; function raw(seed=1,prior=[]){return exam.generateExam({seed,previousQuestionIds:prior,examPhase:phase});}
const keysFor=(r,pairs=allPairs,max=9)=>[...(reference(r,max,max,pairs).groups.get(0)||new Map()).keys()];
const fixedExcept=(result,indices)=>new Map(result.rows.flatMap((r,i)=>indices.includes(i)?[]:[[r.index,result.questions[i]]]));
for(phase of ['early','late']){
test(phase+' E01 contract caps and public six-question reproducibility',d=>{
 assert.deepEqual(clone(exam.EXAM_LIMITS),caps);
 const x=raw(1),a=api.generateExam({seed:1,examPhase:phase}),b=api.generateExam({seed:1,examPhase:phase});
 d.quota=validate(x.rows,x.questions);assert.equal(JSON.stringify(a),JSON.stringify(b));assert.equal(a.questionOrder.length,6);
 const keys=a.questionOrder.map(k=>a.questions[k].identity);
 assert.deepEqual(clone(keys),clone(x.questions.map(q=>q[4])));
 const z=raw(2,keys),c=api.generateExam({seed:2,previousQuestionIds:keys,examPhase:phase});
 d.nextQuota=validate(z.rows,z.questions);assert.deepEqual(clone(c.questionOrder.map(k=>c.questions[k].identity)),clone(z.questions.map(q=>q[4])));assert.equal(z.questions.filter(q=>keys.includes(q[4])).length,0);
 d.hashes=[a,c].map(v=>crypto.createHash('sha256').update(JSON.stringify(v)).digest('hex'));
});
test(phase+' E02 actual single-row exact exhaustion -> legal basic prior reuse with five fixed rows',d=>{
 const x=raw(1),i=x.rows.findIndex(r=>r.types.length===2),r=x.rows[i],q=x.questions[i],fixed=fixedExcept(x,[i]);assert.equal(fixed.size,5);
 const prior=new Set(keysFor(r,[[q[2],q[3]]]));assert(prior.size&&prior.has(q[4]));
 const ledger=new common.WorkBudget(caps.total);
 const fail=exam.exactExamCurrent(x.rows,prior,123,r.index,fixed,ledger,false,0);
 assert.equal(fail,null);const baseScans=ledger.examined;assert(baseScans>0);
 const result=exam.exactExamCurrent(x.rows,prior,123,r.index,fixed,ledger,false,2);
 assert(result);const qi=result.questions[i];assert(prior.has(qi[4]));assert(qi[1].every(([n,b])=>abs(n)<=9&&b<=9));
 assert(result.questions.every((q,j)=>j===i||JSON.stringify(q)===JSON.stringify(x.questions[j])));
 d.quota=validate(result.rows,result.questions);d.prior=prior.size;d.baseScans=baseScans;d.examined=ledger.examined;d.target=r;d.selected=qi;
});
test(phase+' E03 actual multi-row exact repair, four fixed and fresh exhaustion',d=>{
 const x=raw(1),i=0,j=1,r=x.rows[i],q=x.questions[i],fixed=fixedExcept(x,[i,j]);
 const prior=new Set(keysFor(r));assert(prior.size>0&&prior.has(q[4]));
 const res=exam.solveExamRepairContexts([{scope:'multi',attempt:1,rows:x.rows,fixed,eligible:true}],prior,73,{balance:false});
 d.status=res.status;d.trace=clone(res.trace);d.prior=prior.size;assert.equal(res.status,'success');assert(res.trace.some(t=>t.tier===0&&t.status==='exhausted'));assert(res.trace.some(t=>t.tier===1&&t.status==='success'));
 assert(res.result.questions.every((q,k)=>k===i||k===j||JSON.stringify(q)===JSON.stringify(x.questions[k])));
 assert(prior.has(res.result.questions[i][4]));d.quota=validate(res.result.rows,res.result.questions);
});
test(phase+' E04 six-row regenerate exact repair, zero fixed, legal previous-tier recovery',d=>{
 const x=raw(1),i=0,r=x.rows[i],prior=new Set(keysFor(r));assert(prior.size);
 const res=exam.solveExamRepairContexts([{scope:'regenerate',attempt:1,rows:x.rows,fixed:new Map(),eligible:true}],prior,456,{balance:false});
 d.status=res.status;d.trace=clone(res.trace);d.prior=prior.size;assert.equal(res.status,'success');assert(res.trace.some(t=>t.tier===0&&t.status==='exhausted'));assert(res.trace.some(t=>t.tier===1&&t.status==='success'));
 assert(prior.has(res.result.questions[i][4]));d.quota=validate(res.result.rows,res.result.questions);
});
test(phase+' E05 cap unresolved cannot promote; invalid scope and trial cap rejected',d=>{
 const x=raw(1),prior=new Set(keysFor(x.rows[0])),fixed=fixedExcept(x,[0,1]),context={scope:'multi',attempt:1,rows:x.rows,fixed,eligible:true};
 const ledger=new common.WorkBudget(1),res=exam.solveExamRepairContexts([context],prior,1,{balance:false,ledger});d.result=clone(res);
 assert.equal(res.status,'limit');assert.equal(res.result,null);assert(res.trace.every(t=>t.tier===0));assert.equal(res.trace[0].proof,'not-exhausted');
 assert.throws(()=>exam.generateExam({seed:1,maxAttempts:28}),/exam trial cap/);
 assert.throws(()=>exam.solveExamRepairContexts([{...context,attempt:3}],prior,1),/invalid exam repair scope slot/);
 const invalid=exam.solveExamRepairContexts([{...context,eligible:false}],prior,1);assert.equal(invalid.status,'unresolved');assert.equal(invalid.result,null);
});
test(phase+' E06 injected sampler shortage scope caps, no partial adoption',d=>{
 let err;try{exam.generateExam({seed:101,forceEmptyPools:true,examPhase:phase});}catch(e){err=e;}
 assert(err&&/exam generation failed/.test(err.message));const trace=JSON.parse(err.message.slice(err.message.indexOf('[')));d.trace=trace;
 assert.deepEqual(trace.map(x=>x.scope),['current','multi','multi','partial_layout','partial_layout','full_layout','full_layout','regenerate','regenerate']);assert(trace.every(t=>t.tier===0));
});
test(phase+' E07 exact 27-trial ceiling with a genuinely impossible residual quota',d=>{
 const x=raw(1),missing=0,fixed=fixedExcept(x,[missing]),used=new Set(x.questions.map(q=>q[4]));
 // All pinned operands are individually lawful and preserve red/row shape,
 // but change a pinned answer kind into another already fully occupied kind.
 // This makes the residual kind quota negative; no possible last question.
 let changed=null;
 for(let j=1;j<6&&!changed;j++){
  const r=x.rows[j],q=x.questions[j];
  const kinds=[0,1,2].filter(k=>k!==q[3]&&k!==x.questions[missing][3]);
  const domain=reference(r,9,9,kinds.map(k=>[q[2],k])).groups.get(0);
  const alt=domain&&[...domain.values()].find(q=>!used.has(q[4]));
  if(alt){fixed.set(r.index,alt);changed={row:r,original:q[4],replacement:alt};}
 }
 assert(changed);
 const contexts=Object.entries({current:1,multi:2,partial_layout:2,full_layout:2,regenerate:2}).flatMap(([scope,n])=>Array.from({length:n},(_,i)=>({scope,attempt:i+1,rows:x.rows,fixed,eligible:true})));
 const all=exam.solveExamRepairContexts(contexts,new Set(),1,{balance:false});d.trace=clone(all.trace);d.changed=changed;
 assert.equal(all.status,'exhausted');assert.equal(all.retries,27);assert.equal(all.result,null);
 assert.deepEqual([0,1,2].map(t=>all.trace.filter(x=>x.tier===t&&x.status==='exhausted').length),[9,9,9]);
 const limited=exam.solveExamRepairContexts(contexts,new Set(),1,{balance:false,maxAttempts:26});d.limited={status:limited.status,retries:limited.retries};
 assert.equal(limited.status,'trialLimit');assert.equal(limited.retries,26);assert.equal(limited.result,null);
});
}
const out={sourceSha256:crypto.createHash('sha256').update(source).digest('hex'),tests,pass:tests.filter(x=>x.pass).length,fail:tests.filter(x=>!x.pass).length};
fs.writeFileSync(path.join(artifact,'112204-exam-v4-search.json'),JSON.stringify(out,null,2));console.log('SUMMARY',out.pass,'PASS',out.fail,'FAIL');if(out.fail)process.exitCode=1;
