'use strict';
// Formal 122102 T06 native Worker cold performance: each phase 1000/engine, each time fresh Worker.
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),{chromium,webkit}=require('playwright'),A=require('node:assert/strict'),crypto=require('node:crypto'),os=require('node:os');
const root=path.resolve(__dirname,'../mathlab'),out=path.resolve(process.env.STAGE45_WORKER_OUTPUT||'evidence/stage45-122102-worker');
const E=require(root+'/mathlab_engine.js');global.MathLABEngine=E;
const M=require(root+'/122102_mathlab.js'),meta=M.metadata,N=1000,engine=process.argv[2]||'chromium';A(['chromium','webkit'].includes(engine));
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
function flatten(n,ops,terms,op=null){if(n.kind==='binary'&&['+','-'].includes(n.op)){flatten(n.left,ops,terms,op);flatten(n.right,ops,terms,n.op)}else{if(op)ops.push(op);terms.push(n)}}
function independent(set,phase,count){
 const all=[],keys=new Set();let totalProper=0,totalImproper=0;
 const limit=phase==='late'?[16,15,12,48,99]:[9,9,9,36,99];
 for(const [i,q] of set.questions.entries()){
  A.equal(q.number,i+1);A.equal(q.type,'linear');A.equal(q.variable,'x');const terms=[],ops=[];flatten(q.expression,ops,terms);
  const coefficients=terms.map(t=>evaluate(t,'x'));A.ok(coefficients.every(([m,n])=>(m[0]!==0n)!==(n[0]!==0n)));
  const shape=coefficients.map(([m])=>m[0]!==0n?'M':'N').join(''),raw=coefficients.map(([m,n])=>m[0]!==0n?m:n),eff=raw.map((a,j)=>j&&ops[j-1]==='-'?neg(a):a);
  const size=raw.length,fracCount=raw.filter(x=>x[1]>1n).length;A.ok(fracCount>=1);
  let id;if(size===2){A.equal(shape,'MM');id=(ops[0]==='-'?4:0)+(raw[0][0]<0n?2:0)+(raw[1][0]<0n?1:0)}else id={MMM:8,MNM:9,NMN:10,MMMM:11,MNMN:12,MNNM:12,NMMN:12,NMNM:12}[shape];
  A.equal(String(id),q.id);let classifications=[],fracGroups=0;
  for(const [n,d] of raw){A.ok(n!==0n);if(d===1n)A.ok(abs(n)<=BigInt(limit[0]));else {A.ok(abs(n)<=BigInt(limit[1])&&d<=BigInt(limit[2]));if(abs(n)<d)totalProper++;else totalImproper++}}
  for(const kind of ['M','N']){
   const values=eff.filter((_,j)=>shape[j]===kind),ds=values.filter(x=>x[1]>1n).map(x=>x[1]);if(values.length<2||!ds.length)continue;
   fracGroups++;
   if(ds.length<values.length)classifications.push(2);
   if(ds.length>1){const max=ds.reduce((a,b)=>a>b?a:b),unique=[...new Set(ds)];
    if(unique.length===1)classifications.push(1);else if(unique.every(d=>max%d===0n))classifications.push(3);else if(unique.every((d,i)=>unique.slice(i+1).every(e=>gcd(d,e)===1n)))classifications.push(4);else classifications.push(5);
   }
   const lcm=values.reduce((a,x)=>a*x[1]/gcd(a,x[1]),1n),scaled=values.map(([n,d])=>n*(lcm/d));A.ok(lcm<=BigInt(limit[3]));A.ok(scaled.every(n=>abs(n)<=BigInt(limit[4]))&&abs(scaled.reduce((a,n)=>a+n,0n))<=BigInt(limit[4]));
  }
  A.ok(fracGroups>=1&&classifications.length);const cls=Math.max(...classifications);
  const [a,b]=evaluate(q.expression,q.variable);for(const [n,d] of [a,b]){A.ok(abs(n)<=99n&&d<=99n);if(d>1n)A.ok(abs(n)<=20n*d)}
  A.deepEqual(q.answer,{variable:'x',coefficient:ser(a),constant:ser(b)});
  const descriptors=raw.map((t,j)=>[shape[j],ser(t),ser(eff[j])]);const key=JSON.stringify(descriptors.map(d=>JSON.stringify(d)).sort());A.ok(!keys.has(key));keys.add(key);
  const sign=eff.every(x=>x[0]>0n)?'positive':eff.every(x=>x[0]<0n)?'negative':'mixed';
  all.push({size,fracCount,id,shape,fracGroups,cls,sign,unit:abs(a[0])===a[1],zero:a[0]===0n&&b[0]===0n,mGone:shape.includes('M')&&shape.includes('N')&&a[0]===0n&&b[0]!==0n,nGone:shape.includes('M')&&shape.includes('N')&&b[0]===0n&&a[0]!==0n});
 }
 A.equal(all.length,count);const ids=all.map(x=>x.id).sort((a,b)=>a-b),sizes=all.map(x=>x.size);
 if(phase==='early'){A.deepEqual(sizes,[2,2,2,2,2,2,3,3]);A.ok(ids[0]>=1&&ids[1]<=3&&ids[0]<ids[1]);A.deepEqual(ids.slice(2),[4,5,6,7,8,8])}
 if(phase==='middle'){A.deepEqual(sizes,[3,3,3,4,4,4]);A.deepEqual(ids,[8,9,10,12,12,12])}
 if(phase==='late'){A.deepEqual(sizes,[3,3,4,4,4,4]);A.deepEqual(ids,[9,10,11,12,12,12])}
 const cls=Array.from({length:5},(_,i)=>all.filter(x=>x.cls===i+1).length);A.deepEqual(cls,phase==='early'?[1,2,2,2,1]:phase==='middle'?[1,1,1,2,1]:[0,1,1,2,2]);
 const sizesFraction=all.map(r=>r.size+'-'+r.fracCount).sort();A.deepEqual(sizesFraction,phase==='early'?['2-1','2-1','2-2','2-2','2-2','2-2','3-2','3-3']:phase==='middle'?['3-2','3-2','3-3','4-2','4-3','4-4']:['3-2','3-3','4-2','4-3','4-4','4-4']);
 A.deepEqual([totalProper,totalImproper],phase==='early'?[10,5]:phase==='middle'?[9,7]:[9,9]);
 const longer=all.filter(r=>r.size>=3);A.equal(longer.filter(r=>r.sign==='positive').length,0);A.equal(longer.filter(r=>r.sign==='negative').length,phase==='middle'?1:0);
 A.equal(all.filter(r=>r.unit).length,1);A.ok(all.filter(r=>r.zero).length<=1);
 if(phase!=='early'){A.equal(all.filter(r=>r.mGone).length,1);A.equal(all.filter(r=>r.nGone).length,1);const t=all.filter(r=>r.id===12);A.equal(t.filter(r=>r.shape==='MNMN').length,1);A.equal(t.filter(r=>r.shape==='NMNM').length,1);A.equal(t.filter(r=>r.shape==='MNNM'||r.shape==='NMMN').length,1);A.equal(t.filter(r=>r.fracGroups===1).length,1);A.equal(t.filter(r=>r.fracGroups===2).length,2)}
 return {questions:all.length,classes:cls,proper:totalProper,improper:totalImproper,earlyDraw:phase==='early'?ids.slice(0,2):null,middlePlacement:phase!=='early'?all.find(r=>r.id===12&&(r.shape==='MNNM'||r.shape==='NMMN')).shape:null}
}
const mime='application/javascript';
function diagnosticSource(source){
 // Only diagnostic /timed/ route. No mutation of formal Worker files or primary tests.
 let text=source;
 for(const name of ['createSampler','skeleton','profiles','select']){
  const pattern=new RegExp('function '+name+'\\s*\\(','g'),seen=[...text.matchAll(pattern)];
  A.equal(seen.length,1,'diagnostic function '+name+' ambiguous');text=text.replace(pattern,'function '+name+'(...args){return globalThis.__stage45Measure("'+name+'",__stage45_original_'+name+',args)}\nfunction __stage45_original_'+name+'(')
 }
 return 'globalThis.__stage45Profile={};globalThis.__stage45Measure=function(n,f,a){const t=performance.now();try{return f(...a)}finally{const z=globalThis.__stage45Profile[n]??={ms:0,calls:0};z.ms+=performance.now()-t;z.calls++}};\n'+text;
}
const serve=http.createServer((req,res)=>{const url=new URL(req.url,'http://localhost').pathname,parts=url.split('/'),scene=parts[1],file=parts[2];
 const scripts='<script src="mathlab_linear.js"></script><script src="mathlab_engine.js"></script><script src="mathlab_generation_control.js"></script>';
 if(file==='check.html'){res.setHeader('Content-Type','text/html');return res.end('<!doctype html><meta charset="utf-8">'+scripts)}
 const f=path.join(root,file||'');if(!f.startsWith(root+'/')||!fs.existsSync(f)||!fs.statSync(f).isFile())return res.writeHead(404).end();res.setHeader('Content-Type',mime);res.setHeader('Cache-Control','no-store');
 const b=fs.readFileSync(f);if(file==='122102_mathlab.js'&&['slow','timeout','timed'].includes(scene)){
  if(scene==='slow'||scene==='timeout')return res.end(b.toString()+'\n{const a=globalThis.MathLabMaterial;globalThis.MathLabMaterial=Object.freeze({...a,generate:async function(r){await new Promise(resolve=>setTimeout(resolve,'+(scene==='slow'?450:3100)+'));return a.generate(r)}});}')
  // Secondary diagnostic only, never counted in cold acceptance. Same actual adapter, observation wrapper.
  return res.end(diagnosticSource(b.toString())+'\n{const a=globalThis.MathLabMaterial;globalThis.MathLabMaterial=Object.freeze({...a,generate:async function(r){const start=performance.now();globalThis.__stage45Profile={};try{return await a.generate(r)}finally{console.log("__STAGE45_GENERATE__"+(performance.now()-start));console.log("__STAGE45_PROFILE__"+JSON.stringify(globalThis.__stage45Profile))}},validate:async function(r,s){const start=performance.now();try{return await a.validate(r,s)}finally{console.log("__STAGE45_VALIDATE__"+(performance.now()-start))}}});}')
 }
 res.end(b)
});
(async()=>{await new Promise(r=>serve.listen(0,'127.0.0.1',r));let b;try{
 const Artifacts=Object.fromEntries(['mathlab_engine.js','mathlab_linear.js','mathlab_generation_control.js','mathlab_generation_worker.js','122102_mathlab.js'].map(f=>[f,hash(fs.readFileSync(path.join(root,f)))]));Artifacts.suite=hash(fs.readFileSync(__filename));
 b=await (engine==='chromium'?chromium:webkit).launch({headless:true,...(engine==='chromium'?{args:['--no-sandbox']}:{}),...(engine==='chromium'&&process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{})});
 const base='http://127.0.0.1:'+serve.address().port,summaries=[];
 for(const [phase,count,seconds] of groups){const rows=[];let previous=[],p,c;const file=path.join(out,engine+'-'+phase+'.ndjson');fs.writeFileSync(file,'');
 try{for(let i=0;i<N;i++){
  if(i%100===0){if(c)await c.close();c=await b.newContext();p=await c.newPage();await p.goto(base+'/formal/check.html')}
  const seed=hash('MathLAB-stage45-122102-native-v1|'+phase+'|'+i).slice(0,32),req={material:'122102',mode:'exam',phase,count,seed,previous};
  const row=await p.evaluate(async({req,meta})=>{const cfg=MathLABEngine.resolveExamConfig(meta,req.phase);let prepare=0,prepAt=null;const controller=MathLABGenerationControl.create({onPreparing:()=>{prepare++;prepAt=performance.now()}});const start=performance.now();const result=await controller.start(req,meta,()=>true);return {result,ms:performance.now()-start,prepare,prepareElapsed:prepAt===null?null:prepAt-start,cfg}},{req,meta});
  row.i=i;row.seed=seed;row.previousCount=previous.length;row.freshContext=i%100===0;
  // Replay separate from browser wall clock; instrumentation does not affect the native timing.
  const d={};const observed={...M,generate:async r=>{const s=performance.now();try{return await M.generate(r)}finally{d.generateMs=performance.now()-s}},validate:async (r,s)=>{const t=performance.now();try{return await M.validate(r,s)}finally{d.validateMs=performance.now()-t}}};
  const r0=performance.now(),replay=await E.execute(req,observed),replayMs=performance.now()-r0;row.replayEqual=JSON.stringify(replay)===JSON.stringify(row.result);row.nodeReplay={...d,totalMs:replayMs,otherMs:replayMs-(d.generateMs||0)-(d.validateMs||0)};
  try{A.equal(row.cfg.questionCount,count);A.equal(row.cfg.rowTimeSeconds,seconds);A.ok(row.result.ok);row.independent=independent(row.result.set,phase,count)}catch(e){row.independentError=e.stack||String(e)}
  row.pass=row.result.ok===true&&row.ms<3000&&row.replayEqual===true&&!row.independentError;
  rows.push(row);fs.appendFileSync(file,JSON.stringify(row)+'\n');if(row.result.ok)previous=row.result.set.questions;
 }}catch(e){fs.appendFileSync(file,JSON.stringify({error:e.stack||String(e)})+'\n')}finally{if(c)await c.close()}
 const times=rows.map(r=>r.ms).sort((a,b)=>a-b),q=p=>times[Math.max(0,Math.ceil(times.length*p)-1)],s={phase,count,seconds,engine,expected:N,observed:rows.length,failed:rows.filter(r=>!r.pass).length,overDeadline:rows.filter(r=>r.ms>=3000).length,first:rows[0]?.ms,firstContextRows:rows.filter(r=>r.freshContext).map(r=>({i:r.i,ms:r.ms})),mean:times.reduce((a,b)=>a+b,0)/times.length,median:q(.5),p95:q(.95),p99:q(.99),max:times.at(-1),browser:b.version(),node:process.version,os:os.platform()+' '+os.release(),cpu:os.cpus()[0]?.model,Artifacts};
 summaries.push(s);console.log(JSON.stringify(s));fs.writeFileSync(path.join(out,engine+'-summary.json'),JSON.stringify(summaries,null,2)+'\n');if(s.observed!==N||s.failed||s.overDeadline)process.exitCode=1;
 // Secondary native Worker diagnosis on separate fresh context; never counted as acceptance timings.
 const secondary=[];
 for(const scene of ['timed','slow','timeout']){const ctx=await b.newContext(),page=await ctx.newPage(),events=[];page.on('console',m=>{if(m.text().startsWith('__STAGE45_'))events.push(m.text())});
 try{await page.goto(base+'/'+scene+'/check.html');const req={material:'122102',mode:'exam',phase,count,seed:hash('MathLAB-stage45-diagnostic|'+phase).slice(0,32),previous:[]};
  const row=await page.evaluate(async({req,meta})=>{let prep=[];const start=performance.now(),ctl=MathLABGenerationControl.create({onPreparing:()=>prep.push(performance.now()-start)});const result=await ctl.start(req,meta,()=>true);return {result:{ok:result.ok,code:result.code},ms:performance.now()-start,prep}}, {req,meta});
  await page.waitForTimeout(100);row.scene=scene;row.events=events;row.pass=scene==='timeout'?row.result.ok===false&&row.result.code==='TIMEOUT'&&row.prep.length===1&&row.prep[0]>=290&&row.ms>=2990:row.result.ok===true&&row.ms<3000&&(scene!=='slow'||row.prep.length===1&&row.prep[0]>=290);
  if(scene==='timed'){const a=events.find(x=>x.startsWith('__STAGE45_GENERATE__')),v=events.find(x=>x.startsWith('__STAGE45_VALIDATE__'));if(a&&v){row.generateMs=Number(a.slice('__STAGE45_GENERATE__'.length));row.validateMs=Number(v.slice('__STAGE45_VALIDATE__'.length));row.otherWorkerAndCommunicationMs=row.ms-row.generateMs-row.validateMs;const profile=events.find(x=>x.startsWith('__STAGE45_PROFILE__'));if(profile){const z=JSON.parse(profile.slice('__STAGE45_PROFILE__'.length));row.profile=z;row.candidatePreparationMeasuredMs=(z.createSampler?.ms||0)+(z.profiles?.ms||0);row.skeletonInclusiveNotAdditionalMs=z.skeleton?.ms||0;row.selectExclusiveOfProfilesMs=(z.select?.ms||0)-(z.profiles?.ms||0);row.otherGenerationMs=row.generateMs-(z.createSampler?.ms||0)-(z.select?.ms||0)}else row.profileUnobserved=true}else row.breakdownUnobserved=true}
  secondary.push(row);if(!row.pass)process.exitCode=1
 }finally{await ctx.close()}}
 fs.writeFileSync(path.join(out,engine+'-'+phase+'-diagnostics.json'),JSON.stringify(secondary,null,2)+'\n');
 }
}finally{if(b)await b.close();serve.close()}})().catch(e=>{console.error(e);process.exitCode=1;serve.close()});
