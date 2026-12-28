'use strict';
const fs=require('fs'),path=require('path'),http=require('http'),{chromium}=require('playwright'),A=require('assert/strict'),crypto=require('crypto');
const root=path.resolve(__dirname,'../mathlab'),out=path.resolve(process.env.STAGE12_WORKER_OUTPUT||'evidence/worker');
fs.mkdirSync(out,{recursive:true});const materials={112101:[10,['early','late']],112102:[10,['early','late']],112103:[8,['early','late']],112104:[6,['early','late']],112201:[10,['early','late']],112202:[8,['early','middle','late']],112203:[6,['early','late']],112204:[6,['early','late']]};
const seeds=[];for(const [material,[count,phases]] of Object.entries(materials))for(const series of ['base',...(['112104','112204'].includes(material)?['focus']:[])])for(const phase of phases)for(let index=0;index<2000;index++)seeds.push({material,series,phase,index,count,seed:crypto.createHash('sha256').update(`MathLAB-stage12-v1|${series}|${material}|${phase}|${index}`).digest('hex').slice(0,32)});
A.equal(seeds.length,42000);A.equal(new Set(seeds.map(r=>r.seed)).size,42000);
const E=require(root+'/mathlab_engine.js');global.MathLABEngine=E;
const server=http.createServer((req,res)=>{const p=new URL(req.url,'http://localhost').pathname;if(p==='/check.html'){res.writeHead(200,{'Content-Type':'text/html'});return res.end('<!DOCTYPE html><meta charset=utf-8><script src="mathlab_engine.js"></script><script src="mathlab_generation_control.js"></script>');}
 const file=path.join(root,p);if(!file.startsWith(root+'/')||!fs.existsSync(file)){res.writeHead(404);return res.end();}res.writeHead(200,{'Content-Type':'application/javascript','Cache-Control':'no-store'});fs.createReadStream(file).pipe(res);});
(async()=>{await new Promise(r=>server.listen(0,'127.0.0.1',r));const browser=await chromium.launch({headless:true,...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),args:['--no-sandbox']});const base='http://127.0.0.1:'+server.address().port;const groups={};for(const r of seeds)(groups[[r.series,r.material,r.phase].join('-')]??=[]).push(r);
 const selection=process.argv.slice(2); const keys=Object.keys(groups).filter(k=>!selection.length||selection.some(p=>k.startsWith(p)));console.log('groups',keys,browser.version());
 // Each group runs in its own fresh isolated browser context, no existing real storage.
 let cursor=0; const worker=async()=>{for(;;){const k=keys[cursor++];if(!k)return; const g=groups[k],m=String(g[0].material),M=require(path.join(root,m+'_mathlab.js')),meta=M.metadata;
 const context=await browser.newContext();const page=await context.newPage();await page.goto(base+'/check.html');
 const file=path.join(out,k+'.ndjson');fs.writeFileSync(file,'');let prev=[],fail=0,times=[];
 try{for(let x=0;x<g.length;x+=25){const rows=await page.evaluate(async({g,meta,prev})=>{
 const rows=[];const gctl=MathLABGenerationControl.create({onPreparing:()=>{prepare++}});let prepare=0;
 for(const x of g){prepare=0;const request={material:String(x.material),mode:'exam',phase:x.phase,count:x.count,seed:x.seed,previous:prev};
 const start=performance.now();const result=await gctl.start(request,meta,()=>true);const ms=performance.now()-start;
 const row={i:x.index,seed:x.seed,ms,prepare,succeeded:result.ok===true,result};rows.push(row);
 if(result.ok)prev=result.set.questions;
 }
 return rows;
 },{g:g.slice(x,x+25),meta,prev});
 for(const row of rows){times.push(row.ms);if(!row.succeeded||row.ms>=3000)fail++;if(row.succeeded){
 const request={material:m,mode:'exam',phase:g[0].phase,count:g[0].count,seed:row.seed,previous:prev};
 const replay=await E.execute(request,M);row.replayEqual=JSON.stringify(replay)===JSON.stringify(row.result);
 if(!row.replayEqual)fail++;prev=row.result.set.questions;
 }fs.appendFileSync(file,JSON.stringify(row)+'\n');}
 if((x+25)%250===0)console.log(k,x+25,'failed',fail,'max',Math.max(...times));
 }
 }catch(e){fs.appendFileSync(file,JSON.stringify({error:String(e.stack||e)})+'\n');fail++;}finally{await context.close();}
 const v=[...times].sort((a,b)=>a-b),q=p=>v[Math.max(0,Math.ceil(v.length*p)-1)];fs.writeFileSync(path.join(out,k+'.summary.json'),JSON.stringify({group:k,planned:g.length,completed:times.length,failed:fail,first:times[0],mean:times.reduce((a,b)=>a+b,0)/times.length,median:q(.5),p95:q(.95),p99:q(.99),max:v.at(-1)},null,2));console.log('DONE',k,fail);if(times.length!==g.length||fail)process.exitCode=1;
 }};
 await Promise.all(Array.from({length:Number(process.env.WORKER_CONCURRENCY||1)},worker));await browser.close();server.close();})().catch(e=>{console.error(e);server.close();process.exit(1)});
