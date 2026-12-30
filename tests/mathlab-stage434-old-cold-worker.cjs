'use strict';
// Additive Stage434 cold performance check. Original stage12 worker suite is retained.
// Each attempt goes through product generation-control/start and a new Worker.
// 200 base requests per old phase, each engine; exact same-request replay outside wall clock.
// Do not run alongside other verification when making performance claims.
const fs=require('node:fs'),path=require('node:path'),http=require('node:http'),{chromium,webkit}=require('playwright'),A=require('node:assert/strict'),crypto=require('node:crypto'),os=require('node:os');
const root=path.resolve(__dirname,'../mathlab'),out=path.resolve(process.env.STAGE434_WORKER_OUTPUT||'evidence/stage434-cold-worker');
const list={112101:[10,['early','late']],112102:[10,['early','late']],112103:[8,['early','late']],112104:[6,['early','late']],112201:[10,['early','late']],112202:[8,['early','middle','late']],112203:[6,['early','late']],112204:[6,['early','late']]};
const E=require(root+'/mathlab_engine.js');global.MathLABEngine=E;const N=200;
const select=process.argv.slice(3),engine=process.argv[2]||'chromium';A(['chromium','webkit'].includes(engine));
const groups=Object.entries(list).flatMap(([m,[count,ph]])=>ph.map(phase=>({m,count,phase,key:m+'-'+phase}))).filter(g=>!select.length||select.includes(g.key));
A(groups.length>0);
fs.mkdirSync(out,{recursive:true});const hash=x=>crypto.createHash('sha256').update(x).digest('hex');
let srv=http.createServer((req,res)=>{let url=new URL(req.url,'http://localhost').pathname;if(url==='/check.html'){res.writeHead(200,{'Content-Type':'text/html','Cache-Control':'no-store'});return res.end('<!DOCTYPE html><meta charset="utf-8"><script src="mathlab_engine.js"></script><script src="mathlab_generation_control.js"></script>');}let file=path.join(root,url);if(!file.startsWith(root+'/')||!fs.existsSync(file)){res.writeHead(404);return res.end();}res.writeHead(200,{'Content-Type':'application/javascript','Cache-Control':'no-store'});fs.createReadStream(file).pipe(res);});
(async()=>{await new Promise(r=>srv.listen(0,'127.0.0.1',r));let b;try{
 let launcher=engine==='chromium'?chromium:webkit;
 b=await launcher.launch({headless:true,...(engine==='chromium'&&process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']}:{} )});
 let summary=[];
 for(const g of groups){let M=require(root+'/'+g.m+'_mathlab.js'),meta=M.metadata,previous=[],rows=[],file=path.join(out,engine+'-'+g.key+'.ndjson');fs.writeFileSync(file,'');
 const ctx=await b.newContext(),page=await ctx.newPage();await page.goto('http://127.0.0.1:'+srv.address().port+'/check.html');
 try{for(let i=0;i<N;i++){const request={material:g.m,mode:'exam',phase:g.phase,count:g.count,seed:hash('MathLAB-stage12-v1|base|'+g.m+'|'+g.phase+'|'+i).slice(0,32),previous};
 const row=await page.evaluate(async({request,meta})=>{
  let preparing=0;
  const control=MathLABGenerationControl.create({onPreparing:()=>preparing++});
  const start=performance.now(),result=await control.start(request,meta,()=>true),ms=performance.now()-start;
  return {ms,result,preparing};
 },{request,meta});
 const t0=performance.now(),replay=await E.execute(request,M),replayMs=performance.now()-t0;row.i=i;row.seed=request.seed;row.replayMs=replayMs;row.replayEqual=JSON.stringify(replay)===JSON.stringify(row.result);row.pass=row.result.ok===true&&row.ms<3000&&row.replayEqual===true;
 if(row.result.ok)previous=row.result.set.questions;
 fs.appendFileSync(file,JSON.stringify(row)+'\n');rows.push(row);
 }}catch(e){fs.appendFileSync(file,JSON.stringify({error:String(e.stack||e)})+'\n');}finally{await ctx.close();}
 const a=rows.map(x=>x.ms).sort((x,y)=>x-y),q=p=>a[Math.max(0,Math.ceil(p*a.length)-1)],r={engine,group:g.key,expected:N,observed:rows.length,failed:rows.filter(x=>!x.pass).length,first:rows[0]?.ms,mean:a.length?a.reduce((x,y)=>x+y,0)/a.length:null,median:q(.5),p95:q(.95),p99:q(.99),max:a.at(-1),browser:b.version(),node:process.version,os:os.platform()+' '+os.release(),cpu:os.cpus()[0]?.model};
 summary.push(r);console.log(JSON.stringify(r));fs.writeFileSync(path.join(out,engine+'-summary.json'),JSON.stringify(summary,null,2)+'\n');if(r.observed!==N||r.failed)process.exitCode=1;
 }
 }finally{if(b)await b.close();srv.close();}
})().catch(e=>{console.error(e);process.exitCode=1;srv.close();});
