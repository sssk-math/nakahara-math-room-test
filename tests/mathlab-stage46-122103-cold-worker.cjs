'use strict';
// Formal 122103 T06 native Worker cold performance: each phase 1000/engine, each time fresh Worker.
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),{chromium,webkit}=require('playwright'),A=require('node:assert/strict'),crypto=require('node:crypto'),os=require('node:os');
const root=path.resolve(__dirname,'../mathlab'),out=path.resolve(process.env.STAGE46_WORKER_OUTPUT||'evidence/stage46-122103-worker');
const E=require(root+'/mathlab_engine.js');global.MathLABEngine=E;
const M=require(root+'/122103_mathlab.js'),meta=M.metadata,N=200,engine=process.argv[2]||'chromium';A(['chromium','webkit'].includes(engine));
const groups=[['early',8,30],['middle',6,45],['late',6,60]].filter(x=>!process.argv[3]||x[0]===process.argv[3]);A(groups.length);
fs.mkdirSync(out,{recursive:true});const hash=x=>crypto.createHash('sha256').update(x).digest('hex');
const gcd=(a,b)=>{a=a<0n?-a:a;b=b<0n?-b:b;while(b){[a,b]=[b,a%b]}return a};
const rat=(a,b=1n)=>{A.notEqual(b,0n);if(b<0n){a=-a;b=-b}const g=gcd(a,b);return [a/g,b/g]};
const add=(a,b)=>rat(a[0]*b[1]+b[0]*a[1],a[1]*b[1]),neg=a=>[-a[0],a[1]],mul=(a,b)=>rat(a[0]*b[0],a[1]*b[1]),div=(a,b)=>rat(a[0]*b[1],a[1]*b[0]);
const zero=[0n,1n],one=[1n,1n],abs=n=>n<0n?-n:n,ser=a=>a.map(Number);
function evaluate(n,v){
 if(n.kind==='integer')return [zero,rat(BigInt(n.digits))];if(n.kind==='variable'){A.equal(n.name,v);return [one,zero]}
 if(n.kind==='group')return evaluate(n.child,v);
 if(n.kind==='unary'){const a=evaluate(n.child,v);return n.op==='-'?a.map(neg):a}
 const l=evaluate(n.kind==='fraction'?n.numerator:n.left,v),r=evaluate(n.kind==='fraction'?n.denominator:n.right,v),o=n.kind==='fraction'?'/':n.op;
 if(o==='+')return [add(l[0],r[0]),add(l[1],r[1])];if(o==='-')return [add(l[0],neg(r[0])),add(l[1],neg(r[1]))];
 if(o==='*'){A.ok(l[0][0]===0n||r[0][0]===0n);return [add(mul(l[0],r[1]),mul(l[1],r[0])),mul(l[1],r[1])]}
 A.equal(o,'/');A.equal(r[0][0],0n);return [div(l[0],r[1]),div(l[1],r[1])]
}
// Independently preserve mathematical grouping boundaries, raw inner signs,
// outer signs, and source order. A scalar negative inside a group is not a
// negative outer group. A group contains both M and N and has no nesting.
function split(n,sign=1,out=[]){if(n.kind==='binary'&&['+','-'].includes(n.op)){split(n.left,sign,out);split(n.right,sign*(n.op==='-'?-1:1),out)}else if(n.kind==='unary'&&n.child.kind==='group'){A.equal(n.op,'-');out.push({node:n.child,sign:-sign})}else out.push({node:n,sign});return out}
const dist=(xs,k)=>Array.from({length:k},(_,i)=>xs.filter(x=>x===i+1).length);
const signRat=(v,s)=>s===-1?neg(v):v;
function independent(set,phase,count){
 const rows=[],keys=new Set(),limit=phase==='early'?[9,20,99]:phase==='middle'?[9,25,99]:[15,40,149];
 for(const [i,q] of set.questions.entries()){
  A.equal(q.number,i+1);A.equal(q.type,'linear');A.equal(q.variable,'x');
  const outer=split(q.expression);let groups=0;const values=[],descriptors=[];
  for(const o of outer){
   const grouped=o.node.kind==='group';if(grouped)groups++;
   const inside=grouped?split(o.node.child):[{node:o.node,sign:1}];if(grouped)A.ok(inside.length>=2&&inside.length<=3);const kinds=[];
   const block=[];
   for(const t of inside){const [m,n]=evaluate(t.node,'x');A.ok((m[0]!==0n)!==(n[0]!==0n));const kind=m[0]!==0n?'M':'N',v=m[0]!==0n?m:n;A.ok(v[0]!==0n);
    const raw=signRat(v,t.sign),eff=signRat(raw,o.sign);kinds.push(kind);values.push({kind,raw,eff});block.push({kind,eff});
    if(raw[1]===1n)A.ok(abs(raw[0])<=BigInt(limit[0]));else A.ok(abs(raw[0])<=9n&&raw[1]>=2n&&raw[1]<=6n);
   }
   if(grouped)A.ok(kinds.includes('M')&&kinds.includes('N'));descriptors.push({grouped,block});
  }
  const first=outer[0],second=outer[1],g0=first.node.kind==='group',g1=second?.node.kind==='group';let id;
  if(outer.length===2&&groups===1){if(g0)id=first.sign<0?(second.sign<0?5:4):(second.sign<0?1:0);else id=second.sign<0?3:2}
  else if(outer.length===2&&groups===2)id=6+(first.sign<0?2:0)+(second.sign<0?1:0);
  else id=groups===1?10:groups===2?11:12;
  A.equal(String(id),q.id);A.ok(groups>=1&&groups<=3&&values.length>=3&&values.length<=6);
  const fr=values.filter(t=>t.raw[1]>1n);A.ok(fr.length<=2);
  if(fr.length){A.ok(fr.some(t=>values.filter(x=>x.kind===t.kind).length>=2));A.equal(groups,2);A.equal(values.length,4);}
  const sums=[];for(const k of ['M','N']){const vs=values.filter(t=>t.kind===k).map(t=>t.eff),l=vs.reduce((a,t)=>a*t[1]/gcd(a,t[1]),1n);A.ok(l<=12n);const ns=vs.map(t=>t[0]*(l/t[1]));A.ok(ns.every(n=>abs(n)<=BigInt(limit[2]))&&abs(ns.reduce((a,n)=>a+n,0n))<=BigInt(limit[2]));const a=vs.reduce(add,zero);if(a[1]===1n)A.ok(abs(a[0])<=BigInt(limit[1]));else A.ok(abs(a[0])<=60n&&a[1]<=12n&&abs(a[0])<=10n*a[1]);sums.push(a)}
  A.deepEqual(evaluate(q.expression,q.variable).map(ser),sums.map(ser));A.deepEqual(q.answer,{variable:'x',coefficient:ser(sums[0]),constant:ser(sums[1])});
  const keyFor=s=>JSON.stringify(descriptors.map(({grouped,block})=>JSON.stringify([grouped,block.map(({kind,eff})=>JSON.stringify([kind,...ser(signRat(eff,s))])).sort()])).sort());const key=[keyFor(1),keyFor(-1)].sort()[0];A.ok(!keys.has(key));keys.add(key);
  rows.push({id,groups,size:values.length,frac:fr.length,key});
 }
 A.equal(rows.length,count);const gs=rows.map(x=>x.groups);A.deepEqual(gs,gs.slice().sort((a,b)=>a-b));A.deepEqual(dist(gs,3),phase==='early'?[4,4,0]:phase==='middle'?[2,4,0]:[1,4,1]);A.deepEqual(dist(rows.map(x=>x.size-2),4),phase==='early'?[3,5,0,0]:phase==='middle'?[2,3,1,0]:[1,3,1,1]);A.equal(rows.filter(x=>x.frac>0).length,phase==='early'?0:1);
 const grp=id=>id<=2?1:id<=5?2:id===10?3:id===6?4:id<=9?5:id===11?6:7;
 A.deepEqual(dist(rows.map(x=>grp(x.id)),7),phase==='early'?[1,2,1,1,3,0,0]:phase==='middle'?[0,2,0,1,2,1,0]:[0,1,0,0,3,1,1]);
 return {questions:rows.length,ids:rows.map(x=>x.id),keys:[...keys]};
}
const mime='application/javascript';
// Separate diagnostic route only. No candidate prebuilding or cached exam
// questions. Static finite FRACS list is part of module load. Timing of
// template/candidate is nested in select and must not be added a second time.
function diagnosticSource(source){
 let text=source;
 for(const name of ['examPlan','template','candidate','select','layout']){
  const pattern=new RegExp('function '+name+'\\s*\\(','g');A.equal([...text.matchAll(pattern)].length,1,'diagnostic function '+name);
  text=text.replace(pattern,'function '+name+'(...args){return globalThis.__stage46Measure("'+name+'",__stage46_original_'+name+',args)}\nfunction __stage46_original_'+name+'(');
 }
 return 'globalThis.__stage46Profile={};globalThis.__stage46Measure=function(n,f,a){const t=performance.now();try{return f(...a)}finally{const z=globalThis.__stage46Profile[n]??={ms:0,calls:0};z.ms+=performance.now()-t;z.calls++}};\n'+text;
}
const serve=http.createServer((req,res)=>{const url=new URL(req.url,'http://localhost').pathname,parts=url.split('/'),scene=parts[1],file=parts[2];
 const scripts='<script src="mathlab_linear.js"></script><script src="mathlab_engine.js"></script><script src="mathlab_generation_control.js"></script>';
 if(file==='check.html'){res.setHeader('Content-Type','text/html');return res.end('<!doctype html><meta charset="utf-8">'+scripts)}
 const f=path.join(root,file||'');if(!f.startsWith(root+'/')||!fs.existsSync(f)||!fs.statSync(f).isFile())return res.writeHead(404).end();res.setHeader('Content-Type',mime);res.setHeader('Cache-Control','no-store');
 const b=fs.readFileSync(f);if(file==='122103_mathlab.js'&&['slow','timeout','timed'].includes(scene)){
  if(scene==='slow'||scene==='timeout')return res.end(b.toString()+'\n{const a=globalThis.MathLabMaterial;globalThis.MathLabMaterial=Object.freeze({...a,generate:async function(r){await new Promise(resolve=>setTimeout(resolve,'+(scene==='slow'?450:3100)+'));return a.generate(r)}});}')
  // Secondary diagnostic only, never counted in cold acceptance. Same actual adapter, observation wrapper.
  return res.end(diagnosticSource(b.toString())+'\n{const a=globalThis.MathLabMaterial;globalThis.MathLabMaterial=Object.freeze({...a,generate:async function(r){const start=performance.now();globalThis.__stage46Profile={};try{return await a.generate(r)}finally{console.log("__STAGE46_GENERATE__"+(performance.now()-start));console.log("__STAGE46_PROFILE__"+JSON.stringify(globalThis.__stage46Profile))}},validate:async function(r,s){const start=performance.now();try{return await a.validate(r,s)}finally{console.log("__STAGE46_VALIDATE__"+(performance.now()-start))}}});}')
 }
 res.end(b)
});
(async()=>{await new Promise(r=>serve.listen(0,'127.0.0.1',r));let b;try{
 const Artifacts=Object.fromEntries(['mathlab_engine.js','mathlab_linear.js','mathlab_generation_control.js','mathlab_generation_worker.js','122103_mathlab.js'].map(f=>[f,hash(fs.readFileSync(path.join(root,f)))]));Artifacts.suite=hash(fs.readFileSync(__filename));
 b=await (engine==='chromium'?chromium:webkit).launch({headless:true,...(engine==='chromium'?{args:['--no-sandbox']}:{}),...(engine==='chromium'&&process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{})});
 const base='http://127.0.0.1:'+serve.address().port,summaries=[];
 for(const [phase,count,seconds] of groups){const rows=[];let previous=[],previousKeys=[],p,c;const file=path.join(out,engine+'-'+phase+'.ndjson');fs.writeFileSync(file,'');
 try{for(let i=0;i<N;i++){
  if(i%20===0){if(c)await c.close();c=await b.newContext();p=await c.newPage();await p.goto(base+'/formal/check.html')}
  const seed=hash('MathLAB-stage46-122103-native-v1|'+phase+'|'+i).slice(0,32),req={material:'122103',mode:'exam',phase,count,seed,previous};
  const row=await p.evaluate(async({req,meta})=>{const cfg=MathLABEngine.resolveExamConfig(meta,req.phase);let prepare=0,prepAt=null;const controller=MathLABGenerationControl.create({onPreparing:()=>{prepare++;prepAt=performance.now()}});const start=performance.now();const result=await controller.start(req,meta,()=>true);return {result,ms:performance.now()-start,prepare,prepareElapsed:prepAt===null?null:prepAt-start,cfg}},{req,meta});
  row.i=i;row.seed=seed;row.previousCount=previous.length;row.freshContext=i%20===0;
  // Replay separate from browser wall clock; instrumentation does not affect the native timing.
  const d={};const observed={...M,generate:async r=>{const s=performance.now();try{return await M.generate(r)}finally{d.generateMs=performance.now()-s}},validate:async (r,s)=>{const t=performance.now();try{return await M.validate(r,s)}finally{d.validateMs=performance.now()-t}}};
  const r0=performance.now(),replay=await E.execute(req,observed),replayMs=performance.now()-r0;row.replayEqual=JSON.stringify(replay)===JSON.stringify(row.result);row.nodeReplay={...d,totalMs:replayMs,otherMs:replayMs-(d.generateMs||0)-(d.validateMs||0)};
  try{A.equal(row.cfg.questionCount,count);A.equal(row.cfg.rowTimeSeconds,seconds);A.ok(row.result.ok);row.independent=independent(row.result.set,phase,count);row.recentOverlap=row.independent.keys.filter(k=>previousKeys.includes(k)).length;previousKeys=row.independent.keys}catch(e){row.independentError=e.stack||String(e)}
  row.pass=row.result.ok===true&&row.ms<3000&&row.replayEqual===true&&!row.independentError;
  rows.push(row);fs.appendFileSync(file,JSON.stringify(row)+'\n');if(row.result.ok)previous=row.result.set.questions;
 }}catch(e){fs.appendFileSync(file,JSON.stringify({error:e.stack||String(e)})+'\n')}finally{if(c)await c.close()}
 const times=rows.map(r=>r.ms).sort((a,b)=>a-b),q=p=>times[Math.max(0,Math.ceil(times.length*p)-1)],s={phase,count,seconds,engine,expected:N,observed:rows.length,failed:rows.filter(r=>!r.pass).length,overDeadline:rows.filter(r=>r.ms>=3000).length,first:rows[0]?.ms,firstContextRows:rows.filter(r=>r.freshContext).map(r=>({i:r.i,ms:r.ms})),mean:times.reduce((a,b)=>a+b,0)/times.length,median:q(.5),p95:q(.95),p99:q(.99),max:times.at(-1),browser:b.version(),node:process.version,os:os.platform()+' '+os.release(),cpu:os.cpus()[0]?.model,Artifacts};
 summaries.push(s);console.log(JSON.stringify(s));fs.writeFileSync(path.join(out,engine+'-summary.json'),JSON.stringify(summaries,null,2)+'\n');if(s.observed!==N||s.failed||s.overDeadline)process.exitCode=1;
 // Secondary native Worker diagnosis on separate fresh context; never counted as acceptance timings.
 const secondary=[];
 for(const scene of ['timed','slow','timeout']){const ctx=await b.newContext(),page=await ctx.newPage(),events=[];page.on('console',m=>{if(m.text().startsWith('__STAGE46_'))events.push(m.text())});
 try{await page.goto(base+'/'+scene+'/check.html');const req={material:'122103',mode:'exam',phase,count,seed:hash('MathLAB-stage46-diagnostic|'+phase).slice(0,32),previous:[]};
  const row=await page.evaluate(async({req,meta})=>{let prep=[];const start=performance.now(),ctl=MathLABGenerationControl.create({onPreparing:()=>prep.push(performance.now()-start)});const result=await ctl.start(req,meta,()=>true);return {result:{ok:result.ok,code:result.code},ms:performance.now()-start,prep}}, {req,meta});
  await page.waitForTimeout(100);row.scene=scene;row.events=events;row.pass=scene==='timeout'?row.result.ok===false&&row.result.code==='TIMEOUT'&&row.prep.length===1&&row.prep[0]>=290&&row.ms>=2990:row.result.ok===true&&row.ms<3000&&(scene!=='slow'||row.prep.length===1&&row.prep[0]>=290);
  if(scene==='timed'){const a=events.find(x=>x.startsWith('__STAGE46_GENERATE__')),v=events.find(x=>x.startsWith('__STAGE46_VALIDATE__'));if(a&&v){row.generateMs=Number(a.slice('__STAGE46_GENERATE__'.length));row.validateMs=Number(v.slice('__STAGE46_VALIDATE__'.length));row.otherWorkerAndCommunicationMs=row.ms-row.generateMs-row.validateMs;const profile=events.find(x=>x.startsWith('__STAGE46_PROFILE__'));if(profile){const z=JSON.parse(profile.slice('__STAGE46_PROFILE__'.length));row.profile=z;row.planMs=z.examPlan?.ms||0;row.candidatePreparationMeasuredMs=z.template?.ms||0;row.candidateConstructionMs=z.candidate?.ms||0;row.selectInclusiveMs=z.select?.ms||0;row.selectExclusiveOfCandidatesAndTemplatesMs=row.selectInclusiveMs-row.candidatePreparationMeasuredMs-row.candidateConstructionMs;row.layoutMs=z.layout?.ms||0;row.otherGenerationMs=row.generateMs-row.planMs-row.selectInclusiveMs-row.layoutMs}else row.profileUnobserved=true}else row.breakdownUnobserved=true}
  secondary.push(row);if(!row.pass)process.exitCode=1
 }finally{await ctx.close()}}
 fs.writeFileSync(path.join(out,engine+'-'+phase+'-diagnostics.json'),JSON.stringify(secondary,null,2)+'\n');
 }
}finally{if(b)await b.close();serve.close()}})().catch(e=>{console.error(e);process.exitCode=1;serve.close()});
