'use strict';
// Native formal 122101 Worker cold runs: 200 per phase per engine, distinct from basic generation.
const fs=require('fs'),path=require('path'),http=require('http'),{chromium,webkit}=require('playwright'),A=require('node:assert/strict'),crypto=require('node:crypto'),os=require('node:os');
const root=path.resolve(__dirname,'../mathlab'),out=path.resolve(process.env.STAGE44_WORKER_OUTPUT||'evidence/stage44-122101-worker');
const E=require(root+'/mathlab_engine.js');global.MathLABEngine=E;
const M=require(root+'/122101_mathlab.js'),meta=M.metadata,N=200,engine=process.argv[2]||'chromium';A(['chromium','webkit'].includes(engine));
const groups=[['early',10,20],['middle',8,30],['late',8,45]].filter(x=>!process.argv[3]||x[0]===process.argv[3]);A(groups.length);
fs.mkdirSync(out,{recursive:true});const hash=x=>crypto.createHash('sha256').update(x).digest('hex');
const independent=function(set,phase,count){
  // Original AST classification; no generator or common evaluator.
  const plus=(a,b)=>[a[0]+b[0],a[1]+b[1]],times=(a,b)=>{A.ok(a[0]===0n||b[0]===0n);return [a[0]*b[1]+a[1]*b[0],a[1]*b[1]]},neg=a=>[-a[0],-a[1]];
  function value(n,v){
    if(n.kind==='integer')return [0n,BigInt(n.digits)];
    if(n.kind==='variable'){A.equal(n.name,v);return [1n,0n]}
    if(n.kind==='group')return value(n.child,v);
    if(n.kind==='unary'){A.ok(['+','-'].includes(n.op));const x=value(n.child,v);return n.op==='-'?neg(x):x}
    A.equal(n.kind,'binary');const l=value(n.left,v),r=value(n.right,v);
    if(n.op==='+')return plus(l,r);if(n.op==='-')return plus(l,neg(r));A.equal(n.op,'*');return times(l,r)
  }
  function flatten(n,ops,terms,op=null){
    if(n.kind==='binary'&&['+','-'].includes(n.op)){flatten(n.left,ops,terms,op);flatten(n.right,ops,terms,n.op)}
    else {if(op)ops.push(op);terms.push(n)}
  }
  const keys=new Set(),rows=[];
  for(const [i,q] of set.questions.entries()){
    A.equal(q.number,i+1);A.equal(q.type,'linear');A.equal(q.variable,'x');
    const terms=[],ops=[];flatten(q.expression,ops,terms);const raw=terms.map(t=>value(t,q.variable));
    A.ok(raw.every(([m,n])=>(m!==0n)!==(n!==0n)));
    const seq=raw.map(([m])=>m===0n?'N':'M').join(''),nums=raw.map(([m,n])=>Number(m===0n?n:m)),eff=nums.map((n,j)=>n*(j&&ops[j-1]==='-'?-1:1));
    let id;if(raw.length===2){A.equal(seq,'MM');id=(ops[0]==='-'?4:0)+(nums[0]<0?2:0)+(nums[1]<0?1:0)}
    else id={MMM:8,MNM:9,NMN:10,MMMM:11,MNMN:12,MNNM:12,NMMN:12,NMNM:12}[seq];
    A.equal(String(id),q.id);A.ok(nums.every(n=>Math.abs(n)>=1&&Math.abs(n)<=(phase==='late'?16:9)));if(phase==='late')A.ok(nums.filter(n=>Math.abs(n)>=10).length<=1);
    const [m,n]=value(q.expression,q.variable).map(Number);A.ok(Math.abs(m)<=99&&Math.abs(n)<=99);A.deepEqual(q.answer,{variable:'x',coefficient:[m,1],constant:[n,1]});
    const key=JSON.stringify(raw.map((t,j)=>[seq[j],nums[j],eff[j]]).map(JSON.stringify).sort());A.ok(!keys.has(key),'duplicate independent conservative key');keys.add(key);
    rows.push({id,seq,sign:eff.every(x=>x>0)?'positive':eff.every(x=>x<0)?'negative':'mixed',unit:Math.abs(m)===1,zero:m===0&&n===0,mGone:seq.includes('M')&&seq.includes('N')&&m===0&&n!==0,nGone:seq.includes('M')&&seq.includes('N')&&n===0&&m!==0,size:seq.length});
  }
  A.equal(rows.length,count);A.deepEqual(rows.map(r=>r.size),phase==='early'?[2,2,2,2,2,2,2,3,3,3]:phase==='middle'?[3,3,3,3,4,4,4,4]:[2,3,3,4,4,4,4,4]);
  const ids=rows.map(r=>r.id).sort((a,b)=>a-b);A.deepEqual(ids,phase==='early'?[1,2,3,4,5,6,7,8,8,8]:phase==='middle'?[9,9,10,10,12,12,12,12]:[ids[0],9,10,11,12,12,12,12]);if(phase==='late')A.ok(ids[0]>=4&&ids[0]<=7);
  const more=rows.filter(r=>r.size>2);A.equal(more.filter(r=>r.sign==='positive').length,0);A.equal(more.filter(r=>r.sign==='negative').length,phase==='middle'?1:0);
  A.equal(rows.filter(r=>r.unit).length,1);A.ok(rows.filter(r=>r.zero).length<=1);
  if(phase!=='early'){A.equal(rows.filter(r=>r.mGone).length,1);A.equal(rows.filter(r=>r.nGone).length,1);A.deepEqual(rows.filter(r=>r.id===12).map(r=>r.seq).sort(),['MNMN','MNNM','NMMN','NMNM'].sort())}
  return {questions:rows.length,lateID:phase==='late'?ids[0]:null}
};
const serve=http.createServer((req,res)=>{const url=new URL(req.url,'http://localhost').pathname;if(url==='/check.html'){res.setHeader('Content-Type','text/html');return res.end('<!doctype html><meta charset="utf-8"><script src="mathlab_linear.js"></script><script src="mathlab_engine.js"></script><script src="mathlab_generation_control.js"></script>')}const f=path.join(root,url);if(!f.startsWith(root+'/')||!fs.existsSync(f)||!fs.statSync(f).isFile())return res.writeHead(404).end();res.setHeader('Content-Type','application/javascript');res.setHeader('Cache-Control','no-store');fs.createReadStream(f).pipe(res)});
(async()=>{await new Promise(r=>serve.listen(0,'127.0.0.1',r));let b;try{
  const Artifacts=Object.fromEntries(['mathlab_engine.js','mathlab_linear.js','mathlab_generation_control.js','mathlab_generation_worker.js','122101_mathlab.js'].map(f=>[f,hash(fs.readFileSync(path.join(root,f)))]));
  b=(await (engine==='chromium'?chromium:webkit).launch({headless:true,...(engine==='chromium'?{args:['--no-sandbox']}:{}),...(engine==='chromium'&&process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{})}));
  const summaries=[];
  for(const [phase,count,rowSeconds] of groups){
    const rows=[];let previous=[];const c=await b.newContext(),p=await c.newPage();await p.goto('http://127.0.0.1:'+serve.address().port+'/check.html');
    const file=path.join(out,engine+'-'+phase+'.ndjson');fs.writeFileSync(file,'');const late={4:0,5:0,6:0,7:0};
    try{for(let i=0;i<N;i++){
      const seed=hash('MathLAB-stage44-122101-native-v1|'+phase+'|'+i).slice(0,32),req={material:'122101',mode:'exam',phase,count,seed,previous};
      const row=await p.evaluate(async ({req,meta})=>{const cfg=MathLABEngine.resolveExamConfig(meta,req.phase);let prepare=0;const controller=MathLABGenerationControl.create({onPreparing:()=>prepare++});const start=performance.now();const result=await controller.start(req,meta,()=>true);return {result,ms:performance.now()-start,prepare,cfg}},{req,meta});
      row.i=i;row.seed=seed;row.previousCount=previous.length;
      const replay=await E.execute(req,M);row.replayEqual=JSON.stringify(replay)===JSON.stringify(row.result);
      try{A.equal(row.cfg.questionCount,count);A.equal(row.cfg.rowTimeSeconds,rowSeconds);A.ok(row.result.ok);row.independent=independent(row.result.set,phase,count);if(row.independent.lateID!==null)late[row.independent.lateID]++;}catch(e){row.independentError=e.stack||String(e)}
      row.pass=row.result.ok===true&&row.ms<3000&&row.replayEqual===true&&!row.independentError;
      rows.push(row);fs.appendFileSync(file,JSON.stringify(row)+'\n');if(row.result.ok)previous=row.result.set.questions;
    }}catch(e){fs.appendFileSync(file,JSON.stringify({error:e.stack||String(e)})+'\n')}finally{await c.close()}
    const times=rows.map(r=>r.ms).sort((a,b)=>a-b),quantile=p=>times[Math.max(0,Math.ceil(times.length*p)-1)];
    const sigma=Math.sqrt(N*.25*.75),s={phase,count,rowSeconds,engine,expected:N,observed:rows.length,failed:rows.filter(r=>!r.pass).length,first:rows[0]?.ms,mean:times.reduce((a,b)=>a+b,0)/times.length,median:quantile(.5),p95:quantile(.95),p99:quantile(.99),max:times.at(-1),lateDraw:phase==='late'?{observed:late,expected:N/4,sigma,threeSigma:[N/4-3*sigma,N/4+3*sigma],withinThreeSigma:Object.values(late).map(x=>Math.abs(x-N/4)<=3*sigma)}:null,browser:b.version(),node:process.version,os:os.platform()+' '+os.release(),cpu:os.cpus()[0]?.model,Artifacts};
    summaries.push(s);console.log(JSON.stringify(s));fs.writeFileSync(path.join(out,engine+'-summary.json'),JSON.stringify(summaries,null,2)+'\n');if(s.observed!==N||s.failed)process.exitCode=1;
  }
}finally{if(b)await b.close();serve.close()}})().catch(e=>{console.error(e);process.exitCode=1;serve.close()});
