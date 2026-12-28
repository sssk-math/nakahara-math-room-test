'use strict';
// Independent external oracle for formal 112203: no import of product
// implementation or validator. Exact factor-side and sequential rationals,
// mathematical multiset comparisons, seed-derived fixed draws and counters.
const A=require('node:assert/strict'),F=require('node:fs'),P=require('node:path'),C=require('node:crypto'),VM=require('node:vm'),OS=require('node:os'),{performance}=require('node:perf_hooks');
const ops3=['*/','/*','//'],ops4=['**/','*/*','/**','*//','/*/','//*','///'],opsAll=ops3.concat(ops4);
const quotas=[[46,47,7,0],[45,45,7,3],[35,45,10,10],[25,45,15,15],[20,40,20,20]],ranges=[[5,3],[5,3],[6,4],[7,5],[9,6]];
const abs=n=>n<0n?-n:n;function gcd(a,b){return b===0n?abs(a):gcd(b,a%b)}
function rat(a,b){A.notEqual(b,0n);let g=gcd(a,b)*(b<0n?-1n:1n);return [a/g,b/g]}
const Bsum=a=>a.reduce((x,y)=>x+y,0),product=a=>a.reduce((x,y)=>x*BigInt(y),1n),clone=structuredClone;
const freq=xs=>{const o={};for(const x of xs)o[x]=(o[x]||0)+1;return o},n=(o,k)=>o[k]||0,equalCounts=(x,y)=>Object.keys({...x,...y}).every(k=>n(x,k)===n(y,k)),sort=xs=>Array.from(xs).sort((i,j)=>i-j);
function math(q,{historical=false,number,mode='exam'}={}){
 if(number!==undefined)A.equal(q.number,number);
 A(Array.isArray(q.ops));A(Array.isArray(q.terms));const op=q.ops.join(''),id=opsAll.indexOf(op);
 A(id>=0&&q.terms.length===op.length+1&&q.ops.length===op.length);A(q.ops.every(x=>x==='*'||x==='/'));
 const terms=q.terms.map(p=>{A(Array.isArray(p)&&p.length===2&&Number.isSafeInteger(p[0])&&p[0]!==0&&p[1]===1);return p[0]});
 const numerator=terms.filter((_,i)=>i===0||q.ops[i-1]==='*'),denominator=terms.filter((_,i)=>i>0&&q.ops[i-1]==='/');
 let [an,ad]=[BigInt(terms[0]),1n];for(let j=1;j<terms.length;j++){const z=BigInt(terms[j]);[an,ad]=q.ops[j-1]==='*'?rat(an*z,ad):rat(an,ad*z)}
 const d=product(denominator),raw=[product(numerator)*(d<0n?-1n:1n),abs(d)];A.deepEqual(rat(...raw),[an,ad]);
 A([an,ad,...raw].every(v=>abs(v)<=BigInt(Number.MAX_SAFE_INTEGER)));
 A.deepEqual(q.answer,[Number(an),Number(ad)]);const neg=terms.filter(x=>x<0).length,two=terms.filter(x=>Math.abs(x)>=10).length;
 const nabs=sort(numerator.map(Math.abs)),dabs=sort(denominator.map(Math.abs)),N=freq(nabs),D=freq(dabs),direct=Bsum(Object.keys(N).map(k=>Math.min(N[k],n(D,k))));
 const I=ad===1n,kind=I?null:abs(an)===1n?'U':abs(an)<ad?'T':'K',c=I?'I':'F',reduced=gcd(...raw)>1n;
 const m=I?Number(abs(an)):Number(abs(an)>ad?abs(an):ad),band=(I?[5,10,20,Infinity]:[9,20,Infinity]).findIndex(t=>m<=t);
 if(!historical){A.equal(q.id,String(id));A.deepEqual(q.attrs,{raw:raw.map(Number),reduction_required:reduced,negative_count:neg,result_kind:c,fraction_kind:kind,answer_band:band,two_digit_count:two,direct_cancel_pairs:direct});}
 return {id,terms,op,an,ad,raw,c,I,kind,band,reduced,neg,two,direct,n:terms.length,sign:an<0n?-1:1,mask:terms.map(x=>x<0?'-':'+').join(''),key:JSON.stringify([nabs,dabs]),signed:JSON.stringify([sort(numerator),sort(denominator)]),N,D};
}
function overlap(x,y){
 if(x.key===y.key)return true;
 if(x.n===y.n)return false;
 let a=x.n<y.n?x:y,b=a===x?y:x;
 for(const field of ['N','D'])if(Object.entries(a[field]).some(([k,v])=>v>n(b[field],k)))return false;
 return true;
}
function absAnswerOrInverse(x,y){const a=abs(x.an),b=x.ad,c=abs(y.an),d=y.ad;return a*d===b*c||a*c===b*d;}
function stepRNG(seed,label){let h=2166136261;for(let i=0,z=seed+'|'+label;i<z.length;i++)h=Math.imul(h^z.charCodeAt(i),16777619);
 return ()=>{h=(h+0x6D2B79F5)|0;let t=Math.imul(h^(h>>>15),h|1);t^=t+Math.imul(t^(t>>>7),61|t);return ((t^(t>>>14))>>>0)/2**32};
}
const sample=(r,x)=>x[Math.floor(r()*x.length)];function shuf(r,x){let a=x.slice();for(let j=a.length-1;j>0;j--){let k=Math.floor(r()*(j+1));[a[j],a[k]]=[a[k],a[j]]}return a}
function planExpected(stage,seed){const r=stepRNG(seed,'practice-plan-'+stage),add=(o,t,k)=>Array.from({length:k},()=>[String(opsAll.indexOf(o)),t]);
 if(stage===1){const h=['I','F'].flatMap(t=>ops3.flatMap(o=>add(o,t,10))),extra=sample(r,ops3),g=shuf(r,['I','F'].flatMap(t=>ops3.flatMap(o=>add(o,t,t==='I'?(o===extra?6:5):(o===extra?5:6)))));return h.concat(g,ops4.flatMap(o=>add(o,'I',1)))}
 const out=[];for(let j=0;j<4;j++){const oo=j<2?ops3:ops4,q=quotas[stage-1][j],extras=shuf(r,oo).slice(0,q%oo.length);oo.forEach(o=>out.push(...add(o,j%2?'F':'I',Math.floor(q/oo.length)+(extras.includes(o)?1:0))))}return shuf(r,out);
}
function drawExpected(phase,seed){const r=stepRNG(seed,'draw');
 if(phase==='early'){let a=sample(r,ops3),b=sample(r,[1,2]),c=sample(r,[1,2]),d=sample(r,[2,4]),e=sample(r,ops4.slice((b-1)*3,b*3));return {single3:a,group4:b,neg1_3:c,neg4:d,ops4:[e]}}
 let a=sample(r,[1,3]),v=r(),b=v<0.5?1:v<0.75?2:3,c=sample(r,[1,2]),d=sample(r,[1,2]),e=sample(r,['U','T','K']),f=sample(r,ops4.slice(0,3)),g=sample(r,ops4.slice(3,6));return {negodd4:a,sign_plan:b,reduction_plan:c,twod3:d,frac3_target:e,ops4:[f,g,'///']};
}
const target={early:[[1,1,1,1],[1,1,0],[0,1,1]],late:[[1,0,1,1],[1,1,1],[1,1,1]]},
 signCases=[{'3I1':1,'3I-1':1,'3F-1':1,'4I1':1,'4F1':1,'4F-1':1},{'3I-1':2,'3F1':1,'4I1':1,'4F1':1,'4F-1':1},{'3I1':1,'3I-1':1,'3F-1':1,'4I-1':1,'4F1':2}];
const uniform=a=>Object.fromEntries(a.map(x=>[x,1/a.length]));
const probability={early:{single3:uniform(ops3),group4:uniform([1,2]),neg1_3:uniform([1,2]),neg4:uniform([2,4]),ops4:uniform(ops4.slice(0,6))},late:{negodd4:uniform([1,3]),sign_plan:{1:.5,2:.25,3:.25},reduction_plan:uniform([1,2]),twod3:uniform([1,2]),frac3_target_draw:uniform(['U','T','K']),ops4_group1:uniform(ops4.slice(0,3)),ops4_group2:uniform(ops4.slice(3,6))}};
function validatePractice(stage,rs,plan,req,previous){
 const actual=rs.map(z=>[String(z.id),z.c]);A.deepEqual(plan,{stage,slots:actual});A.deepEqual(actual,planExpected(stage,req.seed));
 const label=z=>z.n+z.c;A(equalCounts(freq(rs.map(label)),Object.fromEntries(['3I','3F','4I','4F'].map((k,i)=>[k,quotas[stage-1][i]]))));
 const keys=new Set();let minus=0;
 for(const z of rs){const ns=z.terms,lim=ranges[stage-1][z.n-3];A(!ns.includes(0)&&!ns.includes(1));A(ns.filter(x=>x===-1).length<=1);minus+=Number(ns.includes(-1));
  for(let i=1;i<z.n;i++){A(Math.abs(ns[i])<=lim);if(z.op[i-1]==='/')A(Math.abs(ns[i])<=9)}
  if(Math.abs(ns[0])>lim){A(z.I&&Math.abs(ns[0])<=81);for(let leading=1;leading<=lim;leading++){if(leading===1&&ns.slice(1).includes(-1))continue;let val=[BigInt(leading),1n];for(let j=1;j<ns.length;j++)val=rat(val[0]*(z.op[j-1]==='*'?BigInt(ns[j]):1n),val[1]*(z.op[j-1]==='/'?BigInt(ns[j]):1n));A.notEqual(val[1],1n,'leading expansion when a basic integer candidate exists')}}
  A(!keys.has(z.signed),'practice duplicate');keys.add(z.signed);
 }A(minus<=5);
 if(stage===1){for(const t of [0,1])for(let i=0;i<3;i++)A(rs.slice(t*30+i*10,t*30+i*10+10).every(z=>z.id===i&&z.c===(t?'F':'I')));let tail=rs.slice(60,93);for(let i=0;i<3;i++){let g=tail.filter(z=>z.id===i);A.equal(g.length,11);A([5,6].includes(g.filter(z=>z.I).length))}A.equal(tail.filter(z=>z.I).length,16);A.deepEqual(rs.slice(93).map(z=>z.id),[3,4,5,6,7,8,9]);A(rs.slice(93).every(z=>z.I))}
 else for(let arity=3;arity<=4;arity++)for(const k of ['I','F']){const v=arity===3?ops3:ops4,c=freq(rs.filter(z=>z.n===arity&&z.c===k).map(z=>z.op));A(Math.max(...v.map(o=>n(c,o)))-Math.min(...v.map(o=>n(c,o)))<=1);}
 const old=new Set(previous.map(z=>z.signed)),frequency=freq(rs.flatMap(z=>z.terms.map(Math.abs))),position=freq(rs.flatMap(z=>z.terms.map((x,j)=>z.n+':'+j+':'+(x<0)))),negative=freq(rs.map(z=>z.n+':'+z.neg)),squares=o=>Bsum(Object.values(o).map(x=>x*x));
 return {reused:rs.filter(z=>old.has(z.signed)).length,frequency,frequencyScore:squares(frequency),signedPosition:squares(position),negativeCount:squares(negative),allPos:rs.filter(z=>z.neg===0).length,minusOne:minus}
}
function validateExam(phase,rs,plan,req,prior){
 const early=phase==='early',r3=rs.filter(x=>x.n===3),r4=rs.filter(x=>x.n===4);
 A.deepEqual(rs.map(x=>x.n),early?[3,3,3,3,3,4]:[3,3,3,4,4,4]);
 for(const z of rs){const m=early?(z.n===3?9:6):(z.n===3?20:9),rawCap=BigInt(early&&z.n===3?81:180),finalCap=BigInt(early?81:99);
  A(z.terms.every(x=>Math.abs(x)>=2&&Math.abs(x)<=m));A(abs(z.raw[0])<=rawCap&&z.raw[1]<=rawCap&&abs(z.an)<=finalCap&&z.ad<=finalCap);A(z.neg>0);A(z.direct<=1);A(Object.values(freq(z.terms.map(Math.abs))).every(x=>x<=2));A(z.two<=(early||z.n===4?0:1));A(!z.I||z.reduced);if(z.op==='///')A(!early&&abs(z.an)<z.ad);
 }
 A(equalCounts(freq(rs.map(x=>x.n+x.c)),early?{'3I':3,'3F':2,'4I':1}:{'3I':2,'3F':1,'4I':1,'4F':2}));
 const h=freq(r3.map(x=>x.op)),g=freq(r4.map(x=>x.op.split('').filter(x=>x==='/').length)),neg3=freq(r3.map(x=>x.neg)),neg4=freq(r4.map(x=>x.neg));
 A.deepEqual(sort(ops3.map(o=>n(h,o))),early?[1,2,2]:[1,1,1]);
 A(early?(n(g,1)+n(g,2)===1):equalCounts(g,{1:1,2:1,3:1}));
 A(early?(equalCounts(neg3,{1:1,2:2,3:2})||equalCounts(neg3,{1:2,2:2,3:1})):equalCounts(neg3,{1:1,2:1,3:1}));
 A(early?(equalCounts(neg4,{2:1})||equalCounts(neg4,{4:1})):(equalCounts(neg4,{1:1,2:1,4:1})||equalCounts(neg4,{2:1,3:1,4:1})));
 A(equalCounts(freq(rs.map(x=>x.sign)),{1:3,'-1':3}));
 const sp=signCases.findIndex(c=>equalCounts(c,freq(rs.map(z=>z.n+z.c+z.sign))))+1;A(early?equalCounts(freq(rs.map(x=>x.c+x.sign)),{I1:2,'I-1':2,F1:1,'F-1':1}):sp>0);
 A(equalCounts(freq(rs.map(z=>z.c+Number(z.reduced))),early?{I1:4,F1:1,F0:1}:{I1:3,F1:2,F0:1}));A(rs.filter(z=>abs(z.an)===z.ad).length<=1);
 for(let i=0;i<6;i++)for(let j=i+1;j<6;j++){A(!overlap(rs[i],rs[j]),'within set overlap');A(!absAnswerOrInverse(rs[i],rs[j]),'within set answer abs/inverse');}
 const d=drawExpected(phase,req.seed),t3=Bsum(r3.map(z=>z.two)),lateF=r3.find(z=>!z.I),observed=early?{single3:ops3.find(o=>n(h,o)===1),group4:Number(Object.keys(g)[0]),neg1_3:n(neg3,1),neg4:r4[0].neg,ops4:[r4[0].op]}:
 {negodd4:r4.find(z=>z.neg%2).neg,sign_plan:sp,reduction_plan:lateF.reduced?2:1,twod3:t3,frac3_target:d.frac3_target,ops4:r4.map(z=>z.op).sort((a,b)=>a.split('').filter(s=>s==='/').length-b.split('').filter(s=>s==='/').length)};
 A.deepEqual(observed,d);if(early)A.equal(t3,0);else{A([1,2].includes(t3));A.equal(r4.filter(z=>!z.I&&z.reduced).length,d.reduction_plan===1?2:1);}
 const ints=freq(rs.filter(z=>z.I).map(z=>z.band)),fs=freq(rs.filter(z=>!z.I).map(z=>z.band)),ks=freq(rs.filter(z=>!z.I).map(z=>z.kind)),actual=[[0,1,2,3].map(k=>n(ints,k)),[0,1,2].map(k=>n(fs,k)),['U','T','K'].map(k=>n(ks,k))];
 const axes=actual.map((a,i)=>Bsum(a.map((v,j)=>Math.abs(v-target[phase][i][j])))/2),global=Bsum(axes),local=early?0:Number(lateF.kind!==d.frac3_target);
 A.deepEqual(plan,{...d,goal:{total:global+local,integer_band:actual[0],fraction_band:actual[1],fraction_kind:actual[2],frac3_actual_target:early?'':lateF.kind}});
 const f=freq(rs.flatMap(z=>z.terms.map(Math.abs))),groups=[Object.entries(f).filter(([k])=>+k<10),Object.entries(f).filter(([k])=>+k>=10)],raw=groups.map(g=>Bsum(g.map(([,v])=>v*v))),nums=groups.map(g=>Bsum(g.map(([,v])=>v)));
 A.equal(Bsum(nums),early?19:21);const normalized=nums.map((N,i)=>N?[8,11][i]*raw[i]/(N*N)-1:0),fscore=early?raw[0]:Bsum(normalized)/2;
 const masks=rs.filter(z=>z.neg!==z.n).map(z=>z.n+z.mask),H=rs.filter(z=>prior.some(y=>overlap(z,y))).length;
 const observation=early?{...d,ops4:d.ops4[0]}:{negodd4:d.negodd4,sign_plan:d.sign_plan,reduction_plan:d.reduction_plan,twod3:d.twod3,frac3_target_draw:d.frac3_target,frac3_actual:lateF.kind,ops4_group1:d.ops4[0],ops4_group2:d.ops4[1]};
 return {obs:observation,metrics:{targetGlobal:global,targetLocal:local,targetAxes:axes,targetCounts:actual,localUConflict:Number(!early&&d.frac3_target==='U'&&d.reduction_plan===1),frequency:f,frequencyScore:fscore,rawFrequency:raw,normalizedFrequency:normalized,groupTotals:nums,previousOverlap:H,avoidableNegativeMaskRepeats:masks.length-new Set(masks).size,allNegative:rs.filter(z=>z.neg===z.n).length},ids:[...new Set(rs.map(z=>z.id))]};
}
function audit(req,set,m){
 A.equal(set.material,'112203');A.equal(set.material,req.material);A.equal(set.mode,req.mode);A.equal(set.phase,req.phase);A.equal(set.seed,req.seed);A.equal(set.generationVersion,m.generationVersion);A.equal(set.problemSetId,m.problemSetId);
 const practice=req.mode==='practice',n=practice?100:6;A.equal(set.questions.length,n);A.equal(req.count,n);
 const rs=set.questions.map((q,i)=>math(q,{number:(practice?(req.phase-1)*100:0)+i+1})),prior=req.previous.map((q,i)=>math(q,{historical:!practice,number:i+1}));
 return practice?{obs:{},metrics:validatePractice(req.phase,rs,set.plan,req,prior),ids:[...new Set(rs.map(x=>x.id))]}:validateExam(req.phase,rs,set.plan,req,prior);
}
const hash=x=>C.createHash('sha256').update(x).digest('hex'),seed=(p,i)=>hash('MathLAB-stage12-v1|base|112203|'+p+'|'+i).slice(0,32);
function stat(xs){if(!xs.length)return null;let a=xs.slice().sort((x,y)=>x-y),q=p=>a[Math.ceil(p*a.length)-1];return {first:xs[0],mean:Bsum(xs)/a.length,median:a.length%2?q(.5):(a[a.length/2-1]+a[a.length/2])/2,p95:q(.95),p99:q(.99),max:a.at(-1)}}
module.exports={math,audit,overlap,absAnswerOrInverse,drawExpected,planExpected,probability,seed,stat};

if(require.main===module)(async()=>{
 const argv=process.argv, arg=(k,d)=>{const i=argv.indexOf('--'+k);return i<0?d:argv[i+1]},base=P.resolve(arg('material-dir',F.existsSync(P.join(__dirname,'../mathlab/112203_mathlab.js'))?P.join(__dirname,'../mathlab'):P.join(__dirname,'../../source/mathlab'))),
 fixture=P.resolve(arg('fixture',F.existsSync(P.join(__dirname,'fixtures/112203-seeds-B-manifest.json'))?P.join(__dirname,'fixtures/112203-seeds-B-manifest.json'):P.join(__dirname,'seeds-B-manifest.json'))),phase=arg('phase','all'),series=arg('series','A'),out=P.resolve(arg('output','./112203-contract-results'));
 A(['all','practice','early','late'].includes(phase));A(['A','B'].includes(series));F.mkdirSync(out,{recursive:true});
 const E=require(P.join(base,'mathlab_engine.js')),M=require(P.join(base,'112203_mathlab.js')),meta=M.metadata,source=F.readFileSync(P.join(base,'112203_mathlab.js'),'utf8'),section=source.slice(source.indexOf('const generatorAPI'),source.indexOf('// ---- 5.')),
 summary={sourceSHA:hash(source),generationValidationSHA:hash(section),env:{node:process.version,cpu:OS.cpus()[0]?.model,cpus:OS.cpus().length},series,phase,cases:[],practice:null,exam:{}};
 A.equal(meta.materialId,'112203');A.equal(meta.materialName,'乗法・除法');A.deepEqual(meta.prerequisiteMaterials,['112201','112202']);A.equal(meta.learningStageEnd,1);A.equal(meta.examConfig.questionCount,6);A.equal(meta.examConfig.rowTimeSeconds,45);A.equal(meta.examConfig.totalTimeSeconds,300);A.equal(meta.examConfig.lpLimit,5);A.equal(meta.examConfig.tpLimit,3);A.equal(meta.examConfig.rowTimeoutMode,'cumulative');A.deepEqual(meta.examConfig.phases,['early','late']);A.deepEqual(meta.examConfig.transitions,[{phase:'late',completedStage:2,cumulativeStars:200}]);
 const checks=[];function check(name,fn){try{fn();checks.push({name,pass:true});}catch(e){checks.push({name,pass:false,error:String(e.stack||e)});process.exitCode=1;}}
 const manifest=series==='B'?JSON.parse(F.readFileSync(fixture)):null;
 function seeds(p){if(series==='A')return Array.from({length:2000},(_,i)=>seed(p,i));A.equal(manifest.countPerPhase,600);const ss=Array.from({length:manifest.countPerPhase},(_,i)=>hash('stage11-112203-independent-B|'+manifest.salt+'|'+p+'|'+i).slice(0,32));A.equal(hash(ss.join('')),manifest.seedListSHA256[p]);return ss;}
 const vmJSON=x=>JSON.parse(JSON.stringify(x)),marker="rows=improve(phase,rows,res.template,rng(seed,'frequency'),di,prev,true);";
 let OFF=null;if(series==='A'&&phase!=='practice'){
  A.equal(source.split(marker).length,2,'frequency-only removal marker');const isolated=source.replace(marker,'/* isolated frequency-OFF: full layout and history unchanged */'),ctx=VM.createContext({MathLABEngine:E,performance});VM.runInContext(isolated,ctx);OFF=ctx.MathLabMaterial;summary.offSHA=hash(isolated);
 }
 const write=(f,row)=>F.appendFileSync(f,JSON.stringify(row)+'\n');
 async function run(req,i){
  const t=performance.now();let g;const row={i,seed:req.seed,previous:req.previous,ok:false,error:null};try{
   g=await E.execute(clone(req),M);row.ms=performance.now()-t;if(!g.ok)throw Error('GENERATION '+JSON.stringify(g));
   row.questions=g.set.questions;row.plan=g.set.plan;row.fullSetSHA=hash(JSON.stringify(g.set));const a=performance.now();row.independent=audit(req,g.set,meta);row.auditMs=performance.now()-a;
   const t1=performance.now(),again=M.generate(clone(req)),t2=performance.now(),v=M.validate(clone(req),again),t3=performance.now();row.generationReplayMs=t2-t1;row.validatorReplayMs=t3-t2;row.replayMs=t3-t1;
   A(v.ok,JSON.stringify(v));A.deepEqual(again,g.set);row.replayEqual=true;row.replaySHA=hash(JSON.stringify(again));
   if(req.mode==='exam'){
    const met=row.independent.metrics;A.equal(v.metrics.previous_overlap,met.previousOverlap);A.equal(v.metrics.global_deviation,met.targetGlobal);A.equal(v.metrics.local_deviation,met.targetLocal);A(Math.abs(v.metrics.frequency_score-met.frequencyScore)<1e-10);
    A(row.ms<3000&&row.replayMs<3000,'deadline>=3000');
   }
   row.ok=true;
  }catch(e){row.error=String(e.stack||e);row.ms??=performance.now()-t;row.replayEqual??=false;}
  return row;
 }
 if(phase==='all'||phase==='practice'){
  const f=P.join(out,'112203-practice.ndjson');F.writeFileSync(f,'');let previous=[],rows=[];
  for(let s=1;s<=5;s++){let req={material:'112203',mode:'practice',phase:s,seed:E.practiceSeed(meta,s),count:100,previous:clone(previous)},row=await run(req,s);rows.push(row);if(row.ok)previous.push(...row.questions);write(f,row);console.log('practice',s,row.ok,row.error||'');}
  check('practice 500 fixed allocation + exact replay all',()=>{A.equal(rows.filter(r=>r.ok).length,5);A.equal(rows.filter(r=>r.replayEqual).length,5)});check('all10 ID exercise',()=>A.deepEqual(sort([...new Set(rows.flatMap(x=>x.independent?.ids||[]))]),[0,1,2,3,4,5,6,7,8,9]));
  summary.practice={stages:rows.length,successful:rows.filter(r=>r.ok).length,questions:100*rows.filter(r=>r.ok).length,replay:100*rows.filter(r=>r.replayEqual).length,formalIDs:sort([...new Set(rows.flatMap(x=>x.independent?.ids||[]))]),metrics:rows.map(x=>({stage:x.i,ms:x.ms,...x.independent?.metrics})),failures:rows.filter(x=>!x.ok).map(x=>({stage:x.i,error:x.error}))};
 }
 for(const p of ['early','late'])if(phase==='all'||phase===p){
  const ss=seeds(p),file=P.join(out,'112203-'+series+'-'+p+'.ndjson'),con=P.join(out,'112203-'+series+'-'+p+'-contrast.ndjson');F.writeFileSync(file,'');if(OFF)F.writeFileSync(con,'');
  let previous=[],rows=[],comparisons=[],observed={};for(let i=0;i<ss.length;i++){
   const req={material:'112203',mode:'exam',phase:p,seed:ss[i],count:6,previous:clone(previous)},row=await run(req,i);rows.push(row);write(file,row);
   if(row.ok){for(const [k,v] of Object.entries(row.independent.obs)){observed[k]??={};observed[k][v]=(observed[k][v]||0)+1;}
    if(OFF&&i<200){
     const q={i,seed:req.seed,previous:req.previous,plan:row.plan,on:row.independent.metrics};try{
      const off=vmJSON(OFF.generate(clone(req))),ind=audit(req,off,meta);A.deepEqual(off.plan,row.plan);const accepted=OFF.validate(clone(req),off);A(accepted.ok,JSON.stringify(accepted));q.off=ind.metrics;q.offQuestions=off.questions;q.upperEqual=ind.metrics.targetGlobal===q.on.targetGlobal&&ind.metrics.targetLocal===q.on.targetLocal&&ind.metrics.previousOverlap===q.on.previousOverlap;
     }catch(e){q.error=String(e.stack||e);}comparisons.push(q);write(con,q);
    }
    previous=clone(row.questions);
   }
   if((i+1)%250===0)console.log(series,p,i+1,'pass',rows.filter(x=>x.ok).length,'overlap',rows.filter(x=>x.independent?.metrics.previousOverlap>0).length,'L global fail',rows.filter(x=>x.independent?.metrics.targetGlobal>0).length);
  }
  const probs={};for(const [k,dist] of Object.entries(probability[p]))for(const [v,pr] of Object.entries(dist)){const actual=observed[k]?.[v]||0,tol=5*Math.sqrt(ss.length*pr*(1-pr));probs[k+'='+v]={actual,n:ss.length,p:pr,low:Math.ceil(ss.length*pr-tol),high:Math.floor(ss.length*pr+tol),pass:Math.abs(actual-ss.length*pr)<=tol}}
  const ok=rows.filter(x=>x.ok),mets=ok.map(x=>x.independent.metrics),mm=(key)=>Bsum(mets.map(m=>m[key]||0)),targs=Object.fromEntries(Object.keys(probability[p]).map(k=>[k,observed[k]||{}]));
  const contrast={count:comparisons.length,pass:comparisons.filter(c=>!c.error).length,upperEqual:comparisons.filter(c=>c.upperEqual).length,improved:comparisons.filter(c=>c.off&&c.on.frequencyScore<c.off.frequencyScore-1e-10).length,equal:comparisons.filter(c=>c.off&&Math.abs(c.on.frequencyScore-c.off.frequencyScore)<=1e-10).length,worse:comparisons.filter(c=>c.off&&c.on.frequencyScore>c.off.frequencyScore+1e-10).length};
  summary.exam[p]={planned:ss.length,successful:ok.length,failed:rows.length-ok.length,replay:rows.filter(x=>x.replayEqual).length,deadline:rows.filter(x=>x.ms>=3000||x.replayMs>=3000).length,probabilities:probs,drawCounts:targs,localActual:observed.frac3_actual||{},targetGlobalExact:mets.filter(m=>m.targetGlobal===0).length,targetGlobalDeviation:mm('targetGlobal'),targetLocalExact:mets.filter(m=>m.targetLocal===0).length,targetLocalDeviation:mm('targetLocal'),localUConflict:mm('localUConflict'),overlapSets:mets.filter(m=>m.previousOverlap>0).length,overlapQuestions:mm('previousOverlap'),avoidableNegativeMaskRepeats:mm('avoidableNegativeMaskRepeats'),allNegative:mm('allNegative'),frequencyMean:mets.length?mm('frequencyScore')/mets.length:null,timing:stat(rows.map(x=>x.ms).filter(Number.isFinite)),generationReplay:stat(rows.map(x=>x.generationReplayMs).filter(Number.isFinite)),validatorReplay:stat(rows.map(x=>x.validatorReplayMs).filter(Number.isFinite)),replayTiming:stat(rows.map(x=>x.replayMs).filter(Number.isFinite)),externalTiming:stat(rows.map(x=>x.auditMs).filter(Number.isFinite)),formalIDs:sort([...new Set(ok.flatMap(x=>x.independent.ids))]),contrast,failedCases:rows.filter(x=>!x.ok).map(x=>({i:x.i,seed:x.seed,error:x.error})),overlapCases:ok.filter(x=>x.independent.metrics.previousOverlap).map(x=>({i:x.i,seed:x.seed,H:x.independent.metrics.previousOverlap}))};
  check(p+' all '+ss.length+' formal+mathematics+deadline+replay',()=>{A.equal(ok.length,ss.length);A.equal(summary.exam[p].deadline,0);A.equal(summary.exam[p].replay,ss.length)});check(p+' probability every preregistered axis',()=>A(Object.values(probs).every(x=>x.pass),JSON.stringify(probs)));
  if(OFF)check(p+' 200 same-request no-frequency controls',()=>{A.equal(contrast.count,200);A.equal(contrast.pass,200)});
  console.log(JSON.stringify({...summary.exam[p],failedCases:summary.exam[p].failedCases.slice(0,3),overlapCases:summary.exam[p].overlapCases.slice(0,3)}));
 }
 summary.cases=checks;summary.total=checks.length;summary.pass=checks.filter(x=>x.pass).length;summary.fail=checks.length-summary.pass;
 const name=phase==='practice'?'112203-practice-summary.json':'112203-'+series+'-'+phase+'-summary.json';F.writeFileSync(P.join(out,name),JSON.stringify(summary,null,2)+'\n');console.log(JSON.stringify({sourceSHA:summary.sourceSHA,generationValidationSHA:summary.generationValidationSHA,total:summary.total,pass:summary.pass,fail:summary.fail}));
})().catch(e=>{console.error(e);process.exitCode=1});
