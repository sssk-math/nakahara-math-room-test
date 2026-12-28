'use strict';
const test=require('node:test'),A=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),crypto=require('node:crypto'),{performance}=require('node:perf_hooks');
const base=fs.existsSync(path.join(__dirname,'../112204_mathlab.js'))?path.resolve(__dirname,'..'):path.resolve(__dirname,'../../source/mathlab');
const E=require(base+'/mathlab_engine.js'),M=require(base+'/112204_mathlab.js'),src=fs.readFileSync(base+'/112204_mathlab.js','utf8'),meta=M.metadata,plain=x=>JSON.parse(JSON.stringify(x)),sha=x=>crypto.createHash('sha256').update(x).digest('hex');
const marker='return {generate,getQuestionLabel,getQuestionIdentity};';
function isolated(change=x=>x){
 let body=change(src);A.equal(body.split(marker).length,2);
 body=body.replace(marker,'globalThis.__generationProbe={C,E,N,P,OPS,IDS,pid,pack,exactAllPlans,examSpec,stage12Spec,stage345Spec,exerciseSpecs};'+marker);
 const ctx=vm.createContext({MathLABEngine:E,performance});vm.runInContext(body,ctx);
 return {M:ctx.MathLabMaterial,p:ctx.__generationProbe,ctx,sha:sha(body)};
}
const OPS=['M','D','MM','MD','DM','DD','MMM','MMD','MDM','DMM','MDD','DMD','DDM','DDD'];
const gcd=(a,b)=>{if(a<0n)a=-a;if(b<0n)b=-b;while(b)[a,b]=[b,a%b];return a},abs=x=>x<0n?-x:x;
function key(op,terms){const m=[],d=[];terms.forEach((v,i)=>(i&&op[i-1]==='D'?d:m).push(v.slice()));const cmp=(a,b)=>a[0]-b[0]||a[1]-b[1];return JSON.stringify([m.sort(cmp),d.sort(cmp)]);}
function rational(op,terms){let a=1n,b=1n;for(let i=0;i<terms.length;i++){const [n,d]=terms[i].map(BigInt);if(i&&op[i-1]==='D'){a*=d;b*=n}else{a*=n;b*=d}}if(b<0n){a=-a;b=-b}const g=gcd(a,b),an=a/g,ad=b/g;return {answer:[Number(an),Number(ad)],red:Number(g>1n),kind:ad===1n?0:abs(an)<ad?1:2};}
const req=(mode,phase,seed,previous=[])=>({material:'112204',mode,phase,count:mode==='practice'?100:6,seed,previous:plain(previous)});
const allIDs=[];for(const o of OPS){const mul=1+[...o].filter(x=>x==='M').length,div=[...o].filter(x=>x==='D').length;for(let n=0;n<=mul;n++)for(let d=0;d<=div;d++)if(n||d)allIDs.push([o,n,d]);}
function auditQuestion(q,index,mode,phase){
 const o=q.ops.map(x=>x==='*'?'M':'D').join(''),m=rational(o,q.terms);A.deepEqual(q.answer,m.answer);const kinds=q.terms.map(([n,d])=>d===1?'I':Math.abs(n)<d?'T':'K').join(''),signs=q.terms.map(([n])=>n<0?'-':'+').join('');
 A.equal(q.attrs.types,kinds);A.equal(q.attrs.signs,signs);A.equal(+q.attrs.reduction,m.red);A.equal(q.attrs.answer_kind,'ITK'[m.kind]);A(Number.isInteger(q.attrs.block)&&q.attrs.block>=1&&q.attrs.block<=5);A.equal(q.number,mode==='practice'?(phase-1)*100+index+1:index+1);
 let fm=0,fd=0;for(let i=0;i<q.terms.length;i++)if(q.terms[i][1]>1){if(i&&o[i-1]==='D')fd++;else fm++;}
 A.equal(q.id,String(allIDs.findIndex(x=>x[0]===o&&x[1]===fm&&x[2]===fd)));A.equal(M.getQuestionIdentity(q,{mode}),key(o,q.terms));return {key:key(o,q.terms),m};
}
test('formal metadata and generation version/contract',()=>{
 A.equal(meta.materialId,'112204');A.equal(meta.generationVersion,3);A.equal(meta.problemSetId,'112204-main');A.equal(meta.learningStageEnd,1);A.deepEqual(meta.prerequisiteMaterials,['112203']);A.deepEqual(meta.examConfig.phases,['early','late']);A.equal(meta.examConfig.questionCount,6);A.equal(meta.examConfig.rowTimeSeconds,45);A.equal(meta.examConfig.totalTimeSeconds,300);A.equal(meta.examConfig.lpLimit,5);A.equal(meta.examConfig.tpLimit,3);A.equal(meta.examConfig.rowTimeoutMode,'cumulative');A.deepEqual(meta.examConfig.transitions,[{phase:'late',completedStage:2,cumulativeStars:200}]);A(Object.isFrozen(meta));A(!('generateRound' in M));A(!('generateExam' in M));
});
test('79 distinct mathematical IDs and independent canonical witnesses',()=>{
 const {p}=isolated();A.equal(allIDs.length,79);A.equal(p.IDS.length,79);const counts=[0,0,0];
 allIDs.forEach(([op,fm,fd],i)=>{
  const idx=OPS.indexOf(op);let m=fm,d=fd;
  const terms=Array.from({length:op.length+1},(_,j)=>j&&op[j-1]==='D'?(d-->0?[1,2]:[2,1]):(m-->0?[1,2]:[2,1]));
  const q=p.C.candidate(idx,terms,9);A(q);const packed=plain(p.pack(q,{block:1},1));A.equal(packed.id,String(i));auditQuestion(packed,0,'exam','early');counts[op.length-1]++;
 });A.deepEqual(counts,[5,18,56]);console.log('classification',JSON.stringify({count:79,counts}));
});
test('formal practice 500 and same-seed replay 500, fresh mathematical keys through engine',async()=>{
 let previous=[],seen=new Set;for(let phase=1;phase<=5;phase++){
  const r=req('practice',phase,E.practiceSeed(meta,phase),previous),g=await E.execute(r,M);A(g.ok,JSON.stringify(g));const replay=await E.execute(r,M);A(replay.ok);A.deepEqual(replay.set,g.set);A.equal(g.set.plan.candidate_layer,0);A.equal(g.set.questions.length,100);
  const keys=g.set.questions.map((q,i)=>auditQuestion(q,i,'practice',phase).key);A.equal(new Set(keys).size,100);A(keys.every(k=>!seen.has(k)));keys.forEach(k=>seen.add(k));previous.push(...g.set.questions);
 }
 A.equal(seen.size,500);
});
function draw(phase,seed){
 const r=E.rngFor(seed+':112204:exam:plan-v8'),pick=a=>a[Math.floor(r()*a.length)],ops=['M','D','D',pick(['MM','DD'])];
 if(phase==='early')ops.push('MD','DM');else ops.push(pick(['MD','DM']),pick(['MMD','MDM','DMM','MDD','DMD','DDM']));
 ops.sort((a,b)=>OPS.indexOf(a)-OPS.indexOf(b));const dist=1+Math.floor(r()*(phase==='early'?2:4)),tc=phase==='early'?pick([5,6]):pick([6]);return {ops,negative_distribution:dist,true_count:tc};
}
test('all normal exam draw combinations 8/96 witnessed, fixed draw + layer0 + replay',async()=>{
 for(const phase of ['early','late']){
  const needed=phase==='early'?8:96,seen=new Map;
  for(let i=0;seen.size<needed&&i<10000;i++){const seed=sha('112204-complete-draw-v1|'+phase+'|'+i).slice(0,32),plan=draw(phase,seed);if(!seen.has(JSON.stringify(plan)))seen.set(JSON.stringify(plan),{seed,plan});}
  A.equal(seen.size,needed);let max=0,previous=[];
  for(const {seed,plan}of seen.values()){
   const r=req('exam',phase,seed,previous),t=performance.now(),g=await E.execute(r,M),ms=performance.now()-t;A(g.ok,JSON.stringify({phase,seed,g}));A(ms<3000,ms);max=Math.max(max,ms);A.deepEqual(g.set.plan,{...plan,candidate_layer:0});
   const kk=g.set.questions.map((q,i)=>auditQuestion(q,i,'exam',phase).key),old=new Set(previous.map(q=>M.getQuestionIdentity(q,{mode:'exam'})));A.equal(new Set(kk).size,6);A(kk.every(k=>!old.has(k)));
   const replay=await E.execute(r,M);A(replay.ok);A.deepEqual(replay.set,g.set);previous=g.set.questions;
  }
  console.log('complete-draw',JSON.stringify({phase,combinations:seen.size,maxMs:max,fixtures:[...seen.values()]}));
 }
});
test('mathematical key is signed ordered-side multiset, not answer or expression string',()=>{
 const q=(terms,op)=>({terms,ops:[...op].map(x=>x==='M'?'*':'/')});
 const a=q([[2,3],[-4,1],[5,7]],'MD'),b=q([[-4,1],[5,7],[2,3]],'DM'),c=q([[-2,3],[4,1],[5,7]],'MD');
 for(const mode of ['practice','exam']){A.equal(M.getQuestionIdentity(a,{mode}),M.getQuestionIdentity(b,{mode}));A.notEqual(M.getQuestionIdentity(a,{mode}),M.getQuestionIdentity(c,{mode}));}
 A.equal(M.getQuestionLabel(a),'\\frac{2}{3}\\times (-4)\\div \\frac{5}{7}');
});
function operandPool(type,L){const out=[];for(let n=1;n<=L;n++)for(let d=1;d<=L;d++)if(gcd(BigInt(n),BigInt(d))===1n&&(type==='I'?d===1:d>1&&(type==='T'?n<d:n>d)))out.push([n,d]);return out;}
function product(arrays,f){if(arrays.some(x=>!x.length))return 0;let indices=arrays.map(()=>0),n=0;while(true){f(indices.map((j,i)=>arrays[i][j]));n++;let k=indices.length-1;while(k>=0&&++indices[k]>=arrays[k].length){indices[k]=0;k--}if(k<0)break}return n;}
function domain(slot,L,base,prior){
 const rows=[];
 for(const opt of slot.options){
  const {op,types,signs,reduction}=opt;
  if(!/[TK]/.test(types))continue;
  product([...types].map(t=>operandPool(t,L)),terms0=>{
   const terms=terms0.map(([n,d],i)=>[signs[i]==='-'?-n:n,d]);if(terms.some(([n,d],i)=>d===1&&Math.abs(n)===1&&!(i===0&&op[0]==='D')))return;
   const m=rational(op,terms),[an,ad]=m.answer;if(Math.abs(an)>99||ad>99||[0,1].includes(reduction)&&m.red!==reduction)return;
   const k=key(op,terms);rows.push({...m,key:k,op,terms,pos:Number(an>0),block:slot.block,used:prior.has(k),expanded:terms.some(([n,d])=>Math.abs(n)>base||d>base),t:types.split('T').length-1,i:types.split('I').length-1});
  });
 }
 return rows;
}
function oracle(r){
 let visited=0;const tiers=r.tiers||(r.stage===1?[0,2]:[0,1,2]),prior=new Set(r.prior||[]);
 for(const tier of tiers){
  const d=r.slots.map(s=>domain(s,tier<2?r.base:r.ext,r.base,prior).filter(q=>tier===2||!q.expanded&&(tier===1||!q.used)));let witness=null;
  product(d,items=>{
   visited++;if(new Set(items.map(q=>q.key)).size!==items.length)return;
   const perBlock=r.quotas.length===1?[items]:r.quotas.map((_,i)=>items.filter(x=>x.block===i+1));
   if(!perBlock.every((q,i)=>r.quotas[i][0].every((n,k)=>q.filter(x=>x.kind===k).length===n)&&q.reduce((s,x)=>s+x.red,0)===r.quotas[i][1]))return;
   if(r.positiveQuota&&!r.positiveQuota.every((n,k)=>items.filter(x=>x.kind===k&&x.pos).length===n))return;
   if(r.totalT!==undefined&&items.reduce((s,x)=>s+x.t,0)!==r.totalT)return;
   if(r.totalI!==undefined&&items.reduce((s,x)=>s+x.i,0)!==r.totalI)return;
   if(!witness)witness=items;
  });
  if(witness)return {status:'success',tier,visited,witness};
 }
 return {status:'exhausted',visited};
}
function finite(p,r){
 const slots=r.slots.map(s=>({block:s.block,options:s.options.map(x=>({id:OPS.indexOf(x.op),types:x.types,signs:x.signs,red:x.reduction??null}))})),spec={slots,rules:[],quotas:r.quotas,positiveQuota:r.positiveQuota,totalT:r.totalT,totalI:r.totalI};
 return plain(p.exactAllPlans(()=>[spec],{base:r.base,ext:r.ext,prior:new Set(r.prior||[]),seed:r.seed||'finite-test',optimize:true,deadline:performance.now()+(r.deadlineMs??2000),maxNodes:r.maxNodes??250000,stage:r.stage??null,tiers:r.tiers||(r.stage===1?[0,2]:[0,1,2])}));
}
const slot=(...options)=>({block:1,options:options.map(([op,types,signs,reduction=null])=>({op,types,signs,reduction}))});
test('exact all-placement solver agrees with independent complete finite Cartesian oracle; shared upper tier proof',()=>{
 const {p}=isolated(),one=slot(['M','TT','++',0]),k=key('M',[[1,2],[1,2]]);
 const rows=[
 ['enough',{slots:[one],quotas:[[[0,1,0],0]]}],
 ['prior-exhausted-to-reuse',{slots:[one],quotas:[[[0,1,0],0]],prior:[k]}],
 ['prior-exhausted-S1-no-reuse',{slots:[one],quotas:[[[0,1,0],0]],prior:[k],stage:1}],
 ['empty-to-expand',{slots:[slot(['M','TT','++',1])],quotas:[[[0,1,0],1]]}],
 ['empty-no-expansion',{slots:[slot(['M','TT','++',1])],quotas:[[[0,1,0],1]],tiers:[0]}],
 ['global-identity-conflict',{slots:[one,one],quotas:[[[0,2,0],0]]}],
 ['global-quota-conflict',{slots:[one,slot(['D','TT','++',1])],quotas:[[[0,2,0],1]]}],
 ['second-placement-witness',{slots:[slot(['M','TT','++',0],['D','TT','++',1])],quotas:[[[1,0,0],1]]}],
 ['positive-quota',{slots:[slot(['M','TT','++',0],['M','TT','-+',0])],quotas:[[[0,1,0],0]],positiveQuota:[0,0,0]}],
 ['zero-tiers',{slots:[one],quotas:[[[0,1,0],0]],prior:[k],tiers:[0]}]];
 let x=0x2026abcd;const random=n=>{x^=x<<13;x^=x>>>17;x^=x<<5;return (x>>>0)%n;},opts=[['M','TT','++',null],['D','TT','-+',null],['M','TI','+-',null],['D','IT','++',null],['M','TK','--',null],['M','KT','++',1],['D','TK','-+',0],['D','TT','++',1]];
 for(let i=0;i<300;i++){const n=1+random(3),slots=Array.from({length:n},()=>slot(...Array.from({length:1+random(2)},()=>opts[random(opts.length)]))),kinds=[0,0,0];for(let j=0;j<n;j++)kinds[random(3)]++;rows.push(['random-'+i,{slots,quotas:[[kinds,random(n+1)]],prior:random(3)===0?[k]:[],...(random(3)===0?{tiers:[0]}:{})}]);}
 let count=0,visited=0;const cases=[];
 for(const [name,props]of rows){
  const r={base:2,ext:3,prior:[],seed:'finite-independent-'+name,...props},ex=oracle(r),got=finite(p,r);A.equal(got.status,ex.status,name);A.equal(got.tier,ex.tier,name);if(got.status==='success'){A.equal(got.questions.length,r.slots.length);A.equal(new Set(got.questions.map(q=>q[4])).size,qLength(got));}
  const tiers=r.tiers||(r.stage===1?[0,2]:[0,1,2]),proof=got.diagnostics.filter(x=>x.status==='exhausted').map(x=>x.tier);A.deepEqual(proof,got.status==='success'?tiers.slice(0,tiers.indexOf(got.tier)):tiers);
  count++;visited+=ex.visited;cases.push({name,status:got.status,tier:got.tier,visited:ex.visited,proof});
 }
 function qLength(g){return g.questions.length;}
 A.equal(count,310);
 for(const props of [{maxNodes:0},{deadlineMs:-1}]){const got=finite(p,{base:2,ext:3,slots:[one],quotas:[[[0,1,0],0]],...props});A.equal(got.status,'search_limit');A(!got.diagnostics.some(x=>x.status==='exhausted'));}
 console.log('finite-oracle',JSON.stringify({total:312,complete:310,searchLimit:2,visited,cases}));
});
test('actual base9 operand scope: reserve all keys except one, then exhaust complete layer before reuse',()=>{
 const {p}=isolated(),s=slot(['M','TT','++',0]),full=domain(s,9,9,new Set),keys=[...new Set(full.filter(q=>q.kind===1).map(q=>q.key))];A(keys.length>1);
 const r={base:9,ext:20,slots:[s],quotas:[[[0,1,0],0]],prior:keys.slice(1)},last=finite(p,r);A.equal(last.status,'success');A.equal(last.tier,0);A.equal(last.questions[0][4],keys[0]);
 const exhausted=finite(p,{...r,prior:keys,tiers:[0]});A.equal(exhausted.status,'exhausted');A.equal(exhausted.diagnostics[0].scope,'all_allowed_placements');
 const reuse=finite(p,{...r,prior:keys});A.equal(reuse.status,'success');A.equal(reuse.tier,1);A.equal(reuse.diagnostics[0].status,'exhausted');
 console.log('actual-row-base9',JSON.stringify({completeKeyCount:keys.length,lastRemaining:1,priorExhaustedStatus:exhausted.status,nextTier:reuse.tier,scope:'single structural slot, artificially excluded complete domain; NOT entire real material placement exhaustion'}));
});
test('malformed history rejected; deterministic practice seed enforced',()=>{
 const r=req('practice',1,E.practiceSeed(meta,1));A.deepEqual(M.generate({...r,seed:'wrong'}),{ok:false,code:'INVALID_SETTINGS'});
 const bad=Array.from({length:6},(_,i)=>({number:i+1,terms:[[0,1],[1,2]],ops:['*']})),r2=req('exam','early','bad-history',bad);A.deepEqual(M.generate(r2),{ok:false,code:'INVALID_REQUEST'});
});
