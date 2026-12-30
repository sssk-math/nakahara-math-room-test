'use strict';
// Formal 122301 native cold Worker: every controller.start creates a Worker;
// no prepared exam problems or cross-request cache. Timing is actual wall
// clock with replay and independent Fraction oracle outside the timed region.
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),{chromium,webkit}=require('playwright'),A=require('node:assert/strict'),crypto=require('node:crypto'),os=require('node:os');
const root=path.resolve(__dirname,'../mathlab'),out=path.resolve(process.env.STAGE301_WORKER_OUTPUT||'evidence/stage301-native-worker');
const E=require(root+'/mathlab_engine.js'),M=require(root+'/122301_mathlab.js'),meta=M.metadata,engine=process.argv[2],phase=process.argv[3],N=200;
A(['chromium','webkit'].includes(engine));A(['early','late'].includes(phase));fs.mkdirSync(out,{recursive:true});
const hash=x=>crypto.createHash('sha256').update(x).digest('hex');
const files=['mathlab_engine.js','mathlab_linear.js','mathlab_generation_control.js','mathlab_generation_worker.js','122301_mathlab.js',...meta.judgmentSourceMaterials.map(id=>id+'_mathlab.js')];
const artifacts=Object.fromEntries(files.map(f=>[f,hash(fs.readFileSync(path.join(root,f)))]));artifacts.suite=hash(fs.readFileSync(__filename));
const server=http.createServer((req,res)=>{const f=new URL(req.url,'http://localhost').pathname.slice(1);
 if(f==='check.html'){res.setHeader('Content-Type','text/html');return res.end('<!doctype html><meta charset="utf-8"><script src="mathlab_linear.js"></script><script src="mathlab_engine.js"></script><script src="mathlab_generation_control.js"></script>')}
 const file=path.join(root,f);if(!file.startsWith(root+'/')||!fs.existsSync(file)||!fs.statSync(file).isFile())return res.writeHead(404).end();
 res.setHeader('Content-Type','application/javascript');res.setHeader('Cache-Control','no-store');res.end(fs.readFileSync(file));
});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));let browser;const rows=[];let ctx,page,previous=[];const raw=path.join(out,'native-'+engine+'-'+phase+'.jsonl');fs.writeFileSync(raw,'');
 try{
 const canonical=[];for(let stage=1;stage<=5;stage++){const r={material:'122301',mode:'practice',phase:stage,count:100,seed:E.practiceSeed(meta,stage),previous:canonical.slice()};const x=await E.execute(r,M);A.equal(x.ok,true);canonical.push(...x.set.questions);}A.equal(canonical.length,500);fs.writeFileSync(path.join(out,'canonical-500.json'),JSON.stringify(canonical));
 browser=await (engine==='chromium'?chromium:webkit).launch({headless:true,...(engine==='chromium'?{args:['--no-sandbox']}: {})});
 const url='http://127.0.0.1:'+server.address().port+'/check.html';
 for(let i=0;i<N;i++){
  if(i%50===0){if(ctx)await ctx.close();ctx=await browser.newContext();page=await ctx.newPage();await page.goto(url);}
  const seed=hash('MathLAB-stage301-native-v1|'+phase+'|'+i).slice(0,32),request={material:'122301',mode:'exam',phase,count:8,seed,previous:previous.slice()};
  const timing=await page.evaluate(async({request,meta})=>{let preparing=0;const cfg=MathLABEngine.resolveExamConfig(meta,request.phase);const controller=MathLABGenerationControl.create({onPreparing:()=>preparing++});const start=performance.now();const result=await controller.start(request,meta,()=>true);return {result,elapsedMs:performance.now()-start,preparing,cfg}}, {request,meta});
  const replay=await E.execute(request,M),result=timing.result;
  const labels=result.ok?result.set.questions.map(q=>E.getQuestionLabel(M,q)):[],identities=result.ok?result.set.questions.map(q=>E.getQuestionIdentity(M,q,{mode:'exam',phase})):[];
  const row={tag:{mode:'exam',phase,series:i},request,result,labels,identities,elapsedMs:timing.elapsedMs,firstContext:i%50===0,preparing:timing.preparing,config:timing.cfg,replayEqual:JSON.stringify(result)===JSON.stringify(replay)};
  row.pass=result.ok===true&&row.elapsedMs<3000&&row.replayEqual&&timing.cfg.questionCount===8&&timing.cfg.rowTimeSeconds===45;
  rows.push(row);fs.appendFileSync(raw,JSON.stringify(row)+'\n');if(result.ok)previous=result.set.questions;
 }
 }catch(e){console.error(e);process.exitCode=1;fs.writeFileSync(path.join(out,'fatal.json'),JSON.stringify({error:String(e.stack||e)}))}
 finally{if(ctx)await ctx.close();if(browser)await browser.close();server.close()}
 const times=rows.map(r=>r.elapsedMs).sort((a,b)=>a-b),q=p=>times[Math.max(0,Math.ceil(times.length*p)-1)],summary={engine,phase,expected:N,observed:rows.length,passed:rows.filter(r=>r.pass).length,failed:rows.filter(r=>!r.pass).length,overDeadline:rows.filter(r=>r.elapsedMs>=3000).length,max:times.at(-1),mean:times.reduce((a,b)=>a+b,0)/times.length,median:q(.5),p95:q(.95),p99:q(.99),artifacts,rawSHA256:hash(fs.readFileSync(raw)),cpu:os.cpus()[0]?.model};
 fs.writeFileSync(path.join(out,'summary.json'),JSON.stringify(summary,null,2));console.log(JSON.stringify(summary));if(summary.observed!==N||summary.failed!==0||summary.overDeadline!==0)process.exitCode=1;
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
