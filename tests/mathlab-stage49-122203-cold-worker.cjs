'use strict';
// Formal 122203 T06 native Worker cold performance: each phase 200/engine, each time fresh Worker.
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),{chromium,webkit}=require('playwright'),A=require('node:assert/strict'),crypto=require('node:crypto'),os=require('node:os');
const root=path.resolve(__dirname,'../mathlab'),out=path.resolve(process.env.STAGE49_WORKER_OUTPUT||'evidence/stage49-122203-worker');
const E=require(root+'/mathlab_engine.js');global.MathLABEngine=E;
const M=require(root+'/122203_mathlab.js'),meta=M.metadata,N=200,engine=process.argv[2]||'chromium';A(['chromium','webkit'].includes(engine));
const groups=[['early',6,30],['late',5,45]].filter(x=>!process.argv[3]||x[0]===process.argv[3]);A(groups.length);
fs.mkdirSync(out,{recursive:true});const hash=x=>crypto.createHash('sha256').update(x).digest('hex');
const oracle=require('./mathlab-stage49-122203-native-oracle.cjs');
const independent=oracle.checkExam;
const mime='application/javascript';
// Separate diagnostic route only. No candidate prebuilding or cached exam
// questions. Static finite FRACS list is part of module load. Timing of
// template/candidate is nested in select and must not be added a second time.
function diagnosticSource(source){
 let text=source;
 for(const name of ['prepareCandidates','selectExam','practiceCandidates','generate']){
  const pattern=new RegExp('function '+name+'\\s*\\(','g');A.equal([...text.matchAll(pattern)].length,1,'diagnostic function '+name);
  text=text.replace(pattern,'function '+name+'(...args){return globalThis.__stage49Measure("'+name+'",__stage49_original_'+name+',args)}\nfunction __stage49_original_'+name+'(');
 }
 return 'globalThis.__stage49Profile={};globalThis.__stage49Measure=function(n,f,a){const t=performance.now();try{return f(...a)}finally{const z=globalThis.__stage49Profile[n]??={ms:0,calls:0};z.ms+=performance.now()-t;z.calls++}};\n'+text;
}
const serve=http.createServer((req,res)=>{const url=new URL(req.url,'http://localhost').pathname,parts=url.split('/'),scene=parts[1],file=parts[2];
 const scripts='<script src="mathlab_linear.js"></script><script src="mathlab_engine.js"></script><script src="mathlab_generation_control.js"></script>';
 if(file==='check.html'){res.setHeader('Content-Type','text/html');return res.end('<!doctype html><meta charset="utf-8">'+scripts)}
 const f=path.join(root,file||'');if(!f.startsWith(root+'/')||!fs.existsSync(f)||!fs.statSync(f).isFile())return res.writeHead(404).end();res.setHeader('Content-Type',mime);res.setHeader('Cache-Control','no-store');
 const b=fs.readFileSync(f);if(file==='122203_mathlab.js'&&['slow','timeout','timed'].includes(scene)){
  if(scene==='slow'||scene==='timeout')return res.end(b.toString()+'\n{const a=globalThis.MathLabMaterial;globalThis.MathLabMaterial=Object.freeze({...a,generate:async function(r){await new Promise(resolve=>setTimeout(resolve,'+(scene==='slow'?450:3100)+'));return a.generate(r)}});}')
  // Secondary diagnostic only, never counted in cold acceptance. Same actual adapter, observation wrapper.
  return res.end(diagnosticSource(b.toString())+'\n{const a=globalThis.MathLabMaterial;globalThis.MathLabMaterial=Object.freeze({...a,generate:async function(r){const start=performance.now();globalThis.__stage49Profile={};try{return await a.generate(r)}finally{console.log("__STAGE49_GENERATE__"+(performance.now()-start));console.log("__STAGE49_PROFILE__"+JSON.stringify(globalThis.__stage49Profile))}},validate:async function(r,s){const start=performance.now();try{return await a.validate(r,s)}finally{console.log("__STAGE49_VALIDATE__"+(performance.now()-start))}}});}')
 }
 res.end(b)
});
(async()=>{await new Promise(r=>serve.listen(0,'127.0.0.1',r));let b;try{
 const Artifacts=Object.fromEntries(['mathlab_engine.js','mathlab_linear.js','mathlab_generation_control.js','mathlab_generation_worker.js','122203_mathlab.js'].map(f=>[f,hash(fs.readFileSync(path.join(root,f)))]));Artifacts.suite=hash(fs.readFileSync(__filename));Artifacts.oracle=hash(fs.readFileSync(require.resolve('./mathlab-stage49-122203-native-oracle.cjs')));
 b=await (engine==='chromium'?chromium:webkit).launch({headless:true,...(engine==='chromium'?{args:['--no-sandbox']}:{}),...(engine==='chromium'&&process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{})});
 const base='http://127.0.0.1:'+serve.address().port,summaries=[];
 for(const [phase,count,seconds] of groups){const rows=[];let previous=[],previousKeys=[],p,c;const file=path.join(out,engine+'-'+phase+'.ndjson');fs.writeFileSync(file,'');
 try{for(let i=0;i<N;i++){
  if(i%100===0){if(c)await c.close();c=await b.newContext();p=await c.newPage();await p.goto(base+'/formal/check.html')}
  const seed=hash('MathLAB-stage49-122203-native-v1|'+phase+'|'+i).slice(0,32),req={material:'122203',mode:'exam',phase,count,seed,previous};
  const row=await p.evaluate(async({req,meta})=>{const cfg=MathLABEngine.resolveExamConfig(meta,req.phase);let prepare=0,prepAt=null;const controller=MathLABGenerationControl.create({onPreparing:()=>{prepare++;prepAt=performance.now()}});const start=performance.now();const result=await controller.start(req,meta,()=>true);return {result,ms:performance.now()-start,prepare,prepareElapsed:prepAt===null?null:prepAt-start,cfg}},{req,meta});
  row.i=i;row.seed=seed;row.previousCount=previous.length;row.freshContext=i%100===0;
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
 for(const scene of ['timed','slow','timeout']){const ctx=await b.newContext(),page=await ctx.newPage(),events=[];page.on('console',m=>{if(m.text().startsWith('__STAGE49_'))events.push(m.text())});
 try{await page.goto(base+'/'+scene+'/check.html');const req={material:'122203',mode:'exam',phase,count,seed:hash('MathLAB-stage49-diagnostic|'+phase).slice(0,32),previous:[]};
  const row=await page.evaluate(async({req,meta})=>{let prep=[];const start=performance.now(),ctl=MathLABGenerationControl.create({onPreparing:()=>prep.push(performance.now()-start)});const result=await ctl.start(req,meta,()=>true);return {result:{ok:result.ok,code:result.code},ms:performance.now()-start,prep}}, {req,meta});
  await page.waitForTimeout(100);row.scene=scene;row.events=events;row.pass=scene==='timeout'?row.result.ok===false&&row.result.code==='TIMEOUT'&&row.prep.length===1&&row.prep[0]>=290&&row.ms>=2990:row.result.ok===true&&row.ms<3000&&(scene!=='slow'||row.prep.length===1&&row.prep[0]>=290);
  if(scene==='timed'){const a=events.find(x=>x.startsWith('__STAGE49_GENERATE__')),v=events.find(x=>x.startsWith('__STAGE49_VALIDATE__'));if(a&&v){row.generateMs=Number(a.slice('__STAGE49_GENERATE__'.length));row.validateMs=Number(v.slice('__STAGE49_VALIDATE__'.length));row.otherWorkerAndCommunicationMs=row.ms-row.generateMs-row.validateMs;const profile=events.find(x=>x.startsWith('__STAGE49_PROFILE__'));if(profile){const z=JSON.parse(profile.slice('__STAGE49_PROFILE__'.length));row.profile=z;row.candidatePreparationMeasuredMs=z.prepareCandidates?.ms||0;row.selectInclusiveMs=z.selectExam?.ms||0;row.selectExclusiveOfPreparationMs=null;row.otherGenerationMs=null;row.breakdownNote='Preparation and selection may be nested; do not subtract overlapping timings.'}else row.profileUnobserved=true}else row.breakdownUnobserved=true}
  secondary.push(row);if(!row.pass)process.exitCode=1
 }finally{await ctx.close()}}
 fs.writeFileSync(path.join(out,engine+'-'+phase+'-diagnostics.json'),JSON.stringify(secondary,null,2)+'\n');
 }
}finally{if(b)await b.close();serve.close()}})().catch(e=>{console.error(e);process.exitCode=1;serve.close()});
