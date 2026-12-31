'use strict';
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),crypto=require('node:crypto'),assert=require('node:assert/strict'),pw=require('playwright');
const [repo,engine,phase,out]=process.argv.slice(2);
const root=path.resolve(repo,'mathlab'),dest=path.resolve(out);
fs.mkdirSync(dest,{recursive:true});
const E=require(root+'/mathlab_engine.js'),M=require(root+'/122101_mathlab.js'),meta=M.metadata;
const count=phase==='practice'?100:E.resolveExamConfig(meta,phase).questionCount,N=phase==='practice'?150:200;
const hash=x=>crypto.createHash('sha256').update(x).digest('hex');
const server=http.createServer((req,res)=>{
 const u=new URL(req.url,'http://localhost').pathname;
 if(u==='/check.html'){res.writeHead(200,{'Content-Type':'text/html','Cache-Control':'no-store'});return res.end('<!doctype html><script src="mathlab_linear.js"></script><script src="mathlab_engine.js"></script><script src="mathlab_generation_control.js"></script>');}
 const f=path.join(root,u);if(!f.startsWith(root+'/')||!fs.existsSync(f)||!fs.statSync(f).isFile())return res.writeHead(404).end();
 res.writeHead(200,{'Content-Type':'application/javascript','Cache-Control':'no-store'});res.end(fs.readFileSync(f));
});
(async()=>{
 const rows=[],artifacts=Object.fromEntries(['mathlab_engine.js','mathlab_linear.js','mathlab_generation_control.js','mathlab_generation_worker.js','122101_mathlab.js'].map(f=>[f,hash(fs.readFileSync(root+'/'+f))]));
 let b,c,previous=[];
 try{
  await new Promise(r=>server.listen(0,'127.0.0.1',r));
  b=await pw[engine].launch({headless:true,...(engine==='chromium'?{args:['--no-sandbox']}:{} )});
  const url='http://127.0.0.1:'+server.address().port+'/check.html';
  let p;
  for(let i=0;i<N;i++){
   if(i%100===0){if(c)await c.close();c=await b.newContext();p=await c.newPage();await p.goto(url)}
   const stage=i%5+1; if(phase==='practice'&&stage===1)previous=[];
   const r={material:'122101',mode:phase==='practice'?'practice':'exam',phase:phase==='practice'?stage:phase,count,seed:phase==='practice'?E.practiceSeed(meta,stage):hash('stage7resume122101|'+phase+'|'+i).slice(0,32),previous:previous.slice()};
   const row=await p.evaluate(async({r,meta})=>{const controller=MathLABGenerationControl.create({});const t=performance.now();const result=await controller.start(r,meta,()=>true);return {result,ms:performance.now()-t}},{r,meta});
   const replay=await E.execute(r,M);
   const ok=row.result.ok&&row.result.set.questions.length===count&&row.ms<3000&&JSON.stringify(replay)===JSON.stringify(row.result)&&row.result.set.questions.every(E.exact);
   const entry={i,request:r,...row,replayEqual:JSON.stringify(replay)===JSON.stringify(row.result),ok};
   rows.push(entry);fs.appendFileSync(dest+'/rows.ndjson',JSON.stringify(entry)+'\n');
   if(row.result.ok)previous=phase==='practice'?[...previous,...row.result.set.questions]:row.result.set.questions;
   if(i%25===0)console.log(engine,phase,i,row.ms,ok);
  }
 }catch(err){fs.writeFileSync(dest+'/error.txt',String(err.stack||err));console.error(err)}
 finally{
  const a=rows.map(x=>x.ms).sort((a,b)=>a-b),q=p=>a[Math.max(0,Math.ceil(a.length*p)-1)];
  const s={engine,phase,planned:N,observed:rows.length,questions:rows.filter(x=>x.result.ok).reduce((n,x)=>n+x.result.set.questions.length,0),failed:rows.filter(x=>!x.ok).length,overDeadline:rows.filter(x=>x.ms>=3000).length,mean:a.reduce((x,y)=>x+y,0)/a.length,median:q(.5),p95:q(.95),p99:q(.99),max:a.at(-1),browser:b?.version(),artifacts};
  fs.writeFileSync(dest+'/summary.json',JSON.stringify(s,null,2));console.log(s);
  if(c)await c.close();if(b)await b.close();server.close();if(s.observed!==N||s.failed)process.exitCode=1;
 }
})();
