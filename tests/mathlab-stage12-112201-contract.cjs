'use strict';
const assert=require('node:assert/strict'),crypto=require('node:crypto');
const TABLE=[[2,0,0],[2,0,1],[2,0,2],[2,1,0],[2,1,1],[3,0,1],[3,0,2],[3,0,3],[3,1,0],[3,1,1],[3,1,2],[4,0,1],[4,0,2],[4,0,3],[4,0,4],[4,1,0],[4,1,1],[4,1,2],[4,1,3]];
const COUNTS=[[96,4,0,0,0,0],[60,0,29,1,10,0],[40,0,39,1,20,0],[30,0,40,0,29,1],[20,0,40,0,39,1]];
const HIGHS=[[9,0,0],[9,5,3],[9,6,4],[20,7,5],[20,9,6]];
const tally=xs=>xs.reduce((m,x)=>(m[x]=(m[x]||0)+1,m),Object.create(null));
const sum=xs=>xs.reduce((a,b)=>a+b,0),max=xs=>Math.max(0,...xs);
const signMask=v=>v.map(x=>x===0?'Z':x<0?'N':'P').join('');
const key=(v,exam)=>v.map(x=>exam?Math.abs(x):x).sort((a,b)=>a-b).join(',');
const cls=v=>TABLE.findIndex(t=>t[0]===v.length&&t[1]===Number(v.includes(0))&&t[2]===v.filter(x=>x<0).length);
function raw(q,number,mode,phase){
 assert.equal(q.number,number);assert([2,3,4].includes(q.terms.length));
 const v=q.terms.map(t=>{assert.equal(t.length,2);assert.equal(t[1],1);assert(Number.isSafeInteger(t[0]));return t[0]});
 assert.deepEqual(q.ops,Array(v.length-1).fill('*'));
 const a=v.reduce((s,x)=>s*BigInt(x),1n);assert(a>=BigInt(Number.MIN_SAFE_INTEGER)&&a<=BigInt(Number.MAX_SAFE_INTEGER));assert.deepEqual(q.answer,[Number(a),1]);
 const z=v.filter(x=>x===0).length,k=v.filter(x=>x<0).length,n=v.length,id=cls(v),d=q.attrs.display;
 assert(z<=1&&id>=0);assert.equal(q.id,String(id));assert.deepEqual(Object.keys(q.attrs),['display']);assert(['simple','explicit'].includes(d));
 if(mode==='practice'){
  assert(v.every(x=>Math.abs(x)<=HIGHS[phase-1][n-2]&&x!==1));
  assert(v.filter(x=>x===-1).length<=1);assert(!(z&&v.includes(-1)));
  if(phase>=4&&n===2&&!z)assert.equal(v.filter(x=>Math.abs(x)>=10).length,1);
 }else{
  const [hi,cap]=phase==='early'?[9,81]:[null,null,[20,180],[6,120],[5,120]][n];
  assert(v.every(x=>Math.abs(x)>=2&&Math.abs(x)<=hi));assert(Math.abs(Number(a))<=cap);
  assert(max(Object.values(tally(v.map(Math.abs))))<=2);assert.equal(d,'simple');
  if(n===2)assert(v.filter(x=>Math.abs(x)>=10).length<=1);
 }
 return {v,n,z,k,id,d,a:Number(a),mask:signMask(v),key:key(v,mode==='exam')};
}
function expectedDraw(seed){
 let h=2166136261;const str=[seed,'112201','late','plan'].join('|');for(const ch of str){h=Math.imul(h^ch.charCodeAt(0),16777619);}
 const draw=()=>{h=(h+0x6D2B79F5)|0;let t=Math.imul(h^(h>>>15),h|1);t^=t+Math.imul(t^(t>>>7),t|61);return (t^(t>>>14))>>>0;};
 const bit=()=>draw()>=2147483648?1:0;
 return {two_direction:bit(),three_one:1+bit(),four_odd:1+2*bit(),four_even:2+2*bit(),two_digit_slot:bit()};
}
function audit(request,set,metadata){
 assert.equal(set.material,'112201');assert.equal(set.material,request.material);assert.equal(set.mode,request.mode);assert.equal(set.phase,request.phase);assert.equal(set.seed,request.seed);assert.equal(set.generationVersion,metadata.generationVersion);assert.equal(set.problemSetId,metadata.problemSetId);
 const p=request.mode==='practice',s=request.phase,n=p?100:10;assert.equal(set.questions.length,n);assert.equal(request.count,n);
 const rows=set.questions.map((q,i)=>raw(q,(p?(s-1)*100:0)+i+1,request.mode,s)),metrics={},obs={},freq={};
 const history=request.previous.map(q=>key(q.terms.map(t=>t[0]),!p)),old=new Set(history),fresh=rows.map(r=>r.key);
 metrics.previous_overlap=fresh.filter(k=>old.has(k)).length;metrics.unique_keys=new Set(fresh).size;metrics.id_counts=tally(rows.map(r=>r.id));
 if(p){
  assert.deepEqual([2,3,4].flatMap(n=>[0,1].map(z=>rows.filter(r=>r.n===n&&r.z===z).length)),COUNTS[s-1]);
  assert(rows.filter(r=>r.v.includes(-1)).length<=5);assert.equal(set.plan.stage,s);assert.equal(set.plan.slots,100);
  if(s===1){
   const b=[['PP','explicit'],['NN',null],['PN','explicit'],['NP','explicit'],['PN','simple'],['NP','simple']];
   for(let i=0;i<6;i++)for(const r of rows.slice(i*5,i*5+5)){assert.equal(r.mask,b[i][0]);if(b[i][1])assert.equal(r.d,b[i][1]);}
   assert.deepEqual(rows.slice(30,34).map(r=>r.mask),['PZ','NZ','ZP','ZN']);assert(rows.slice(30,34).every(r=>r.d==='simple'));
   assert.deepEqual(['NN','PN','NP'].map(k=>rows.slice(34).filter(r=>r.mask===k).length),[22,22,22]);assert(rows.slice(34).every(r=>r.d==='simple'));
  }else{
   assert(rows.every(r=>r.d==='simple'));
   const divide=(arr,n)=>{assert.equal(sum(arr),n);assert(Math.max(...arr)-Math.min(...arr)<=1);};
   divide(['NN','PN','NP'].map(t=>rows.filter(r=>r.n===2&&!r.z&&r.mask===t).length),COUNTS[s-1][0]);
   const cnt=[1,2,3].map(k=>rows.filter(r=>r.n===3&&!r.z&&r.k===k).length),base=s===2?[12,12,5]:[15,15,9];
   assert.deepEqual(cnt.map((a,i)=>a-base[i]).sort((a,b)=>a-b),s<=3?[0,0,0]:[0,0,1]);
   divide([1,2,3,4].map(k=>rows.filter(r=>r.n===4&&!r.z&&r.k===k).length),COUNTS[s-1][4]);
  }
  freq.all=tally(rows.flatMap(r=>r.v.filter(x=>x!==0).map(Math.abs)));metrics.frequency_sumsq=sum(Object.values(freq.all).map(x=>x*x));metrics.history_reuse=0;
  for(const k of fresh){if(old.has(k))metrics.history_reuse++;old.add(k);}
  metrics.duplicate_signed=100-new Set(fresh).size;metrics.zeros=rows.filter(r=>r.z).length;metrics.minus1=rows.filter(r=>r.v.includes(-1)).length;
  const masks3={};for(const k of [1,2]){const masks=k===1?['NPP','PNP','PPN']:['NNP','NPN','PNN'];masks3[k]=masks.map(t=>rows.filter(r=>r.n===3&&!r.z&&r.mask===t).length);}
  metrics.three_positions=masks3;metrics.digit_direction=[0,1].map(i=>rows.filter(r=>r.n===2&&!r.z&&Math.abs(r.v[i])>=10).length);
  metrics.zero_positions=rows.filter(r=>r.z).map(r=>[r.n,r.v.indexOf(0),r.k]);
 }else{
  assert.equal(new Set(fresh).size,10);assert.equal(new Set(rows.map(r=>Math.abs(r.a))).size,10);
  const two=['PN','NP','NN'].map(t=>rows.filter(r=>r.n===2&&r.mask===t).length),pos=rows.filter(r=>r.a>0).length;
  if(s==='early'){assert(rows.every(r=>r.n===2));assert.deepEqual(two,[3,3,4]);assert.equal(pos,4);assert.deepEqual(set.plan,{});}
  else{
   assert.deepEqual(rows.map(r=>r.n),[2,2,3,3,3,3,3,3,4,4]);assert.equal(two[2],1);assert.equal(two[0]+two[1],1);assert.equal(pos,5);
   const th=[1,2,3].map(k=>rows.filter(r=>r.n===3&&r.k===k).length),fo=[1,2,3,4].map(k=>rows.filter(r=>r.n===4&&r.k===k).length);
   assert.equal(th[1],3);assert.deepEqual([th[0],th[2]].sort((a,b)=>a-b),[1,2]);assert.equal(fo[0]+fo[2],1);assert.equal(fo[1]+fo[3],1);
   const digit=rows.filter(r=>r.n===2&&r.v.some(x=>Math.abs(x)>=10));assert.equal(digit.length,1);
   const plan={two_direction:two[0]?0:1,three_one:th[0],four_odd:fo[0]?1:3,four_even:fo[1]?2:4,two_digit_slot:digit[0].a<0?0:1};
   assert.deepEqual(set.plan,plan);assert.deepEqual(plan,expectedDraw(request.seed));Object.assign(obs,{two_direction_PN:two[0],three_one_count1:Number(th[0]===1),four_odd1:fo[0],four_even2:fo[1],two_digit_PN_or_NP:Number(digit[0].a<0)});
  }
  const a=rows.map(r=>Math.abs(r.a)),bands=[[4,20],[21,40],[41,60],[61,99],[100,180]].map(([l,h])=>a.filter(x=>x>=l&&x<=h).length),target=s==='early'?[3,3,2,2,0]:[1,2,3,2,2];
  metrics.bands=bands;metrics.band_l1=sum(bands.map((x,i)=>Math.abs(x-target[i])));metrics.band_exact=Number(metrics.band_l1===0);
  metrics.sumsq=[2,3,4].map(n=>{const f=tally(rows.filter(r=>r.n===n).flatMap(r=>r.v.map(Math.abs)));freq[n]=f;return sum(Object.values(f).map(x=>x*x));});
  const [x,y,z]=metrics.sumsq;metrics.normalized=s==='early'?8*x/400-1:((19*x/16-1)+(5*y/324-1)+(4*z/64-1))/3;
 }
 return {metrics,observations:obs,frequency:freq};
}
const stage12Seed=(phase,i)=>require('node:crypto').createHash('sha256').update('MathLAB-stage12-v1|'+(process.env.STAGE12_SERIES||'base')+'|112201|'+phase+'|'+i).digest('hex').slice(0,32);
function examSeed(phase,i){return stage12Seed(phase,i);}
function candidates(){
 // Full ordered Cartesian first, then independent mathematical multiset quotient.
 const results={};
 for(const [phase,n,maxV,cap,digit] of [['early',2,9,81,0],['late',2,20,180,0],['late',2,20,180,1],['late',3,6,120,0],['late',4,5,120,0]]){
  const all=new Map();let visited=0,valid=0;const walk=v=>{if(v.length<n){for(let x=2;x<=maxV;x++)walk([...v,x]);return;}
   visited++;const p=v.reduce((a,b)=>a*b,1);if(p>cap||max(Object.values(tally(v)))>2||v.filter(x=>x>=10).length!==digit)return;valid++;all.set(key(v,true),p);
  };walk([]);results[[phase,n,digit].join('/')]= {visited,valid,keys:all.size,products:new Set(all.values()).size,values:[...all].sort()};
 }
 return results;
}
module.exports={audit,raw,cls,key,examSeed,candidates,TABLE,expectedDraw};
if(require.main===module){
 const fullMode=process.argv.includes('--json')||process.argv.includes('--full'),checks=[],test=fullMode?(name,fn)=>checks.push({name,fn}):require('node:test'),path=require('node:path'),fs=require('node:fs'),vm=require('node:vm'),{performance}=require('node:perf_hooks');
 const base=fs.existsSync(path.join(__dirname,'../mathlab/112201_mathlab.js'))?path.join(__dirname,'../mathlab'):path.join(__dirname,'../../source/mathlab');
 const E=require(path.join(base,'mathlab_engine.js')),A=require(path.join(base,'112201_mathlab.js')),m=A.metadata,copy=structuredClone;
 const fixtures={};let past=[];
 test('formal metadata and independent actual 500/500; deterministic replay',async()=>{
  assert.equal(m.materialId,'112201');assert.equal(m.materialName,'乗法');assert.deepEqual(m.prerequisiteMaterials,['112103']);assert.equal(m.learningStageEnd,1);assert.equal(m.examConfig.questionCount,10);assert.equal(m.examConfig.rowTimeSeconds,20);assert.equal(m.examConfig.totalTimeSeconds,300);assert.equal(m.examConfig.lpLimit,5);assert.equal(m.examConfig.tpLimit,3);assert.equal(m.examConfig.rowTimeoutMode,'cumulative');assert.deepEqual(m.examConfig.transitions,[{phase:'late',completedStage:2,cumulativeStars:200}]);
  for(let s=1;s<=5;s++){const request={material:'112201',mode:'practice',phase:s,seed:E.practiceSeed(m,s),count:100,previous:copy(past)},x=await E.execute(request,A),y=await E.execute(request,A);assert(x.ok,JSON.stringify(x));assert.deepEqual(x,y);audit(request,x.set,m);fixtures['S'+s]={request,set:x.set};past.push(...x.set.questions);}
  assert.equal(past.filter(q=>q.terms.some(t=>t[0]===0)).length,8);
 });
 test('formal two exam phases and independent same-phase history',async()=>{
  for(const phase of ['early','late']){let previous=[];for(let i=0;i<3;i++){const request={material:'112201',mode:'exam',phase,seed:examSeed(phase,i),count:10,previous},x=await E.execute(request,A);assert(x.ok,JSON.stringify(x));audit(request,x.set,m);if(i===0)fixtures[phase]={request,set:x.set};previous=x.set.questions;}}
 });
 test('all nineteen math ID assignments incl ordinary unissued zero patterns',()=>{
  assert.equal(TABLE.length,19);
  const source=fs.readFileSync(path.join(base,'112201_mathlab.js'),'utf8'),marker='return {generate,getQuestionLabel,getQuestionIdentity};';assert.equal(source.split(marker).length,2);
  const ctx=vm.createContext({MathLABEngine:E});vm.runInContext(source.replace(marker,'globalThis.__boundaryId=id;'+marker),ctx);
  TABLE.forEach(([n,z,k],i)=>{const factors=[...Array(k).fill(-2),...Array(z).fill(0),...Array(n-k-z).fill(2)];assert.equal(cls(factors),i);assert.equal(ctx.__boundaryId(factors),String(i));});
  for(const v of [[2,3,4],[2,3,4,5]])assert.equal(cls(v),-1);
 });
 test('full finite exam candidate inventory independent of generated samples',()=>{
  const c=candidates();for(const row of Object.values(c))assert(row.keys>=1&&row.products>=1);assert.equal(c['early/2/0'].keys,36);
  assert.equal(c['late/2/1'].keys,88);
  assert(c['late/3/0'].products>=6&&c['late/4/0'].products>=2);
 });
 for(const [name,fixture,mut] of [
  ['answer','early',d=>d.set.questions[0].answer=[99,1]],
  ['ID','early',d=>d.set.questions[0].id='18'],
  ['zero mode','early',d=>d.set.questions[0].terms[0][0]=0],
  ['operator','early',d=>d.set.questions[0].ops[0]='+'],
  ['number','early',d=>d.set.questions[0].number=99],
  ['attrs','late',d=>d.set.questions[0].attrs.extra=true],
  ['version','late',d=>d.set.generationVersion++],
  ['problemSetId','late',d=>d.set.problemSetId='other'],
  ['duplicate','early',d=>d.set.questions[1]={...copy(d.set.questions[0]),number:2}],
  ['late draw','late',d=>d.set.plan.two_digit_slot=1-d.set.plan.two_digit_slot],
  ['S1 order','S1',d=>{let q=d.set.questions;[q[0],q[5]]=[q[5],q[0]];q[0].number=1;q[5].number=6;}],
  ['S2 zero count','S2',d=>{let q=d.set.questions.find(x=>x.terms.some(t=>t[0]===0));q.terms=q.terms.map(t=>t[0]===0?[2,1]:t);q.answer=[q.terms.reduce((a,t)=>a*t[0],1),1];q.id=String(cls(q.terms.map(t=>t[0])));}],
 ])test('independent raw and formal validator refuse '+name,()=>{const d=copy(fixtures[fixture]);mut(d);assert.throws(()=>audit(d.request,d.set,m));assert.equal(A.validate(d.request,d.set).ok,false);});
 test('key multiplicity and sign context',()=>{assert.equal(key([-2,3],true),key([2,-3],true));assert.notEqual(key([-2,3],false),key([2,-3],false));assert.notEqual(key([2,3],true),key([2,2,3],true));});
 test('prior history is raw; old exam IDs do not reclassify historical rows',()=>{const d=copy(fixtures.late);d.request.previous=copy(d.set.questions);d.request.previous[0].id='999';d.request.previous[0].attrs={legacy:true};assert.equal(audit(d.request,d.set,m).metrics.previous_overlap,10);assert.equal(A.validate(d.request,d.set).ok,true);});
 test('practice efforts not mandatory: signed-key reuse and digit-direction imbalance observation',()=>{const d=copy(fixtures.S4);let count=0;for(const q of d.set.questions.filter(q=>q.terms.length===2)){if(Math.abs(q.terms[0][0])>=10)continue;const target=d.set.questions.find(t=>t!==q&&t.id===q.id&&t.terms.length===2&&signMask(t.terms.map(t=>t[0]))===signMask(q.terms.map(t=>t[0]))&&Math.abs(t.terms[0][0])>=10&&t.terms.every(t=>t[0]!==-1));if(!target||q.terms.some(t=>t[0]===-1))continue;q.terms=copy(target.terms);q.answer=copy(target.answer);count++;break;}assert(count>0);const r=audit(d.request,d.set,m);assert(r.metrics.duplicate_signed>0);assert.equal(A.validate(d.request,d.set).ok,true);});

 if(fullMode)(async()=>{
  const result={sourceSHA:crypto.createHash('sha256').update(fs.readFileSync(path.join(base,'112201_mathlab.js'))).digest('hex'),cases:[],practice:[],exam:{},bounds:candidates(),splitTiming:{},contrast:{},preregister:{seeds:'MathLAB-stage12-v1|base|112201|phase|i SHA256 128 bits',n:2000,p:.5,allowed:[889,1111],contrastFirst:200}};
  const t=async(name,fn)=>{try{await fn();result.cases.push({name,pass:true});}catch(e){result.cases.push({name,pass:false,error:String(e.stack||e)});process.exitCode=1;console.error('FAIL',name,e.message);}};
  for(const c of checks)await t(c.name,c.fn);
  // The first case actually executed 5x100 and exact replay through Engine.
  for(let s=1;s<=5;s++){const d=fixtures['S'+s];if(d)result.practice.push({stage:s,seed:d.request.seed,questions:d.set.questions,plan:d.set.plan,replayEqual:true,independent:audit(d.request,d.set,m)});}
  const timeStats=xs=>{const a=xs.slice().sort((a,b)=>a-b),p=q=>a[Math.max(0,Math.ceil(a.length*q)-1)];return {first:xs[0],mean:sum(xs)/xs.length,median:a.length%2?p(.5):(a[a.length/2-1]+a[a.length/2])/2,p95:p(.95),p99:p(.99),max:a.at(-1)};};
  const src=fs.readFileSync(path.join(base,'112201_mathlab.js'),'utf8'),needle='frequencyScore(freqs[n],v)';assert.equal(src.split(needle).length,2);
  const offCtx=vm.createContext({MathLABEngine:E,performance});
  vm.runInContext(src.replace(needle,'0'),offCtx);const OFF=offCtx.MathLabMaterial;result.contrast.sourceSHA=crypto.createHash('sha256').update(src.replace(needle,'0')).digest('hex');
  for(const phase of ['early','late']){
   const attempts=[],times=[],validation=[],comparison=[],obs={},freq=[0,0,0];let prev=[],successful=0,failed=0,invalid=0,deadline=0,bandExact=0,bandL1=0,normalized=0,previousOverlap=0,splitMatched=0,splitFailed=0;
   for(let i=0;i<2000;i++){
    const req={material:'112201',mode:'exam',phase,seed:examSeed(phase,i),count:10,previous:copy(prev)};
    let x,ind,error=null;const start=performance.now();
    try{x=await E.execute(req,A);if(!x.ok)throw Error(JSON.stringify(x));}catch(e){error=String(e.message||e);failed++;}
    const ms=performance.now()-start;times.push(ms);if(ms>=3000){deadline++;error=error||'deadline';}
    if(!error){try{ind=audit(req,x.set,m);}catch(e){invalid++;error=String(e.stack||e);}}
    const item={seed:req.seed,questions:x?.set?.questions,plan:x?.set?.plan,ms,ok:!error,error,independent:ind};
    attempts.push(item);
    if(!error){successful++;const z=ind.metrics;for(const [k,v] of Object.entries(ind.observations))obs[k]=(obs[k]||0)+v;z.sumsq.forEach((x,j)=>freq[j]+=x);bandExact+=z.band_exact;bandL1+=z.band_l1;normalized+=z.normalized;previousOverlap+=z.previous_overlap;
      // Split supplementary same-request replay; not part of basic count.
      const a=performance.now(),g=A.generate(copy(req)),b=performance.now(),v=A.validate(copy(req),g),c=performance.now();validation.push({generation:b-a,validation:c-b});if(v.ok&&JSON.stringify(g.questions)===JSON.stringify(x.set.questions)&&JSON.stringify(g.plan)===JSON.stringify(x.set.plan))splitMatched++;else splitFailed++;
      if(i<200){
       try{const off=JSON.parse(JSON.stringify(OFF.generate(copy(req)))),zOff=audit(req,off,m);assert.deepEqual(off.plan,x.set.plan);assert.equal(OFF.validate(req,off).ok,true);
        comparison.push({seed:req.seed,on:z,off:zOff.metrics,questions:off.questions,plan:off.plan,upperPriorityEqual:z.band_l1===zOff.metrics.band_l1&&z.previous_overlap===zOff.metrics.previous_overlap});
       }catch(e){comparison.push({seed:req.seed,error:String(e.stack||e)});}
      }
      prev=copy(x.set.questions);
    }
   }
   const probabilities=Object.fromEntries(Object.entries(obs).map(([k,v])=>[k,{count:v,n:2000,pass:v>=889&&v<=1111}]));
   result.exam[phase]={planned:2000,successful,failed,invalid,deadline,judgeFails:0,attempts,timing:timeStats(times),probabilities,bandExact,bandL1,frequency:freq.map(x=>x/Math.max(successful,1)),previousOverlap,normalized:normalized/Math.max(successful,1),comparison};
   result.splitTiming[phase]={generation:timeStats(validation.map(v=>v.generation)),validation:timeStats(validation.map(v=>v.validation)),matched:splitMatched,failed:splitFailed};
   await t(phase+' full independent 2000/2000 and 3s limit',()=>{assert.equal(successful,2000);assert.equal(failed+invalid+deadline,0);assert.equal(new Set(attempts.map(x=>JSON.stringify(x.questions))).size,2000);});
   await t(phase+' fixed random draw and probability',()=>{assert.equal(Object.keys(probabilities).length,phase==='early'?0:5);assert(Object.values(probabilities).every(v=>v.pass));});
   await t(phase+' same-request split replay',()=>{assert.equal(splitMatched,2000);assert.equal(splitFailed,0);});
   await t(phase+' frequency OFF controlled comparison',()=>{assert.equal(comparison.length,200);assert(comparison.every(c=>!c.error));});
   const equal=comparison.filter(x=>x.upperPriorityEqual);
   result.contrast[phase]={total:comparison.length,successful:comparison.filter(x=>!x.error).length,upperPriorityEqual:equal.length,meanNormalizedOn:equal.length?sum(equal.map(x=>x.on.normalized))/equal.length:null,meanNormalizedOff:equal.length?sum(equal.map(x=>x.off.normalized))/equal.length:null,improved:equal.filter(x=>x.on.normalized<x.off.normalized).length,equal:equal.filter(x=>x.on.normalized===x.off.normalized).length,worse:equal.filter(x=>x.on.normalized>x.off.normalized).length};
  }
  const out={...result,total:result.cases.length,pass:result.cases.filter(c=>c.pass).length,fail:result.cases.filter(c=>!c.pass).length};
  const i=process.argv.indexOf('--json');if(i>=0)fs.writeFileSync(process.argv[i+1],JSON.stringify(out,null,2)+'\n');
  console.log(JSON.stringify({sourceSHA:out.sourceSHA,total:out.total,pass:out.pass,fail:out.fail,practice:out.practice.length,exam:Object.fromEntries(Object.entries(out.exam).map(([k,v])=>[k,{planned:v.planned,successful:v.successful,failed:v.failed,invalid:v.invalid,deadline:v.deadline,timing:v.timing,probabilities:v.probabilities,comparison:v.comparison.length}])),contrast:out.contrast}));
 })().catch(e=>{console.error(e);process.exitCode=1});
}
