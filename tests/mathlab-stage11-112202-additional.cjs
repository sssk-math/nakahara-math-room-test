'use strict';
const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),os=require('node:os'),{performance}=require('node:perf_hooks');
const arg=(k,d)=>{let ix=process.argv.indexOf('--'+k);return ix<0?d:process.argv[ix+1];};
const base=path.resolve(arg('material-dir',path.join(__dirname,'../../source/mathlab'))),oracle=path.resolve(arg('oracle',path.join(__dirname,'../../previous/source/tests/mathlab-stage11-112202-contract.cjs'))),fixtures=path.resolve(arg('fixtures',__dirname)),out=path.resolve(arg('output',__dirname)),version=arg('version','new'),series=arg('series','A'),phase=arg('phase','all');
A(['A','B','known','practice'].includes(series));A(['early','middle','late','all'].includes(phase));A(['old','new'].includes(version));fs.mkdirSync(out,{recursive:true});
const {audit,read,expectedPlan,expectedOrder,probability,stat,seed,practiceDomain}=require(oracle);
const E=require(path.join(base,'mathlab_engine.js')),M=require(path.join(base,'112202_mathlab.js')),meta=M.metadata,sha=(x)=>crypto.createHash('sha256').update(x).digest('hex'),sourceSHA=sha(fs.readFileSync(path.join(base,'112202_mathlab.js'))),oracleSHA=sha(fs.readFileSync(oracle));
const copy=structuredClone,canonical=x=>JSON.stringify(x),digest=x=>sha(canonical(x)),sum=xs=>xs.reduce((a,b)=>a+b,0),count=(rows,fn)=>rows.filter(fn).length;
function getFixture(name){const f=path.join(fixtures,name+'.json');const raw=fs.existsSync(f)?fs.readFileSync(f):require('node:zlib').gunzipSync(fs.readFileSync(f+'.gz'));return JSON.parse(raw);}
function readB(){
 const mf=getFixture('seeds-B-manifest');A.equal(mf.countPerPhase,2000);
 const seeds={};
 for(const p of ['early','middle','late']){const a=Array.from({length:mf.countPerPhase},(_,i)=>sha('stage11-112202-additional-independent-B-v1|'+mf.salt+'|'+p+'|'+i).slice(0,32));A.equal(sha(a.join('')),mf.seedListSHA256[p]);seeds[p]=a;}
 return {...mf,seeds};
}
const B=series==='B'?readB():null,known=series==='known'?getFixture('known187'):null,practiceRef=series==='practice'?getFixture('practice-reference'):null;
const env={node:process.version,platform:os.platform(),arch:os.arch(),cpu:os.cpus()[0]?.model,cpuCount:os.cpus().length};
let failed=0;
function orderBit(seed){let h=2166136261;for(const x of seed+'|order')h=Math.imul(h^x.charCodeAt(0),16777619);h=(h+0x6d2b79f5)|0;let t=Math.imul(h^(h>>>15),h|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296;}
async function one(req,index,replay,original){
 const row={series,index,phase:req.phase,seed:req.seed,previous:req.previous,previousSHA:digest(req.previous),ok:false,generated:false,replayEqual:null,mathOrContractError:null,error:null,ms:null,auditMs:null,replayMs:null};
 let g;const start=performance.now();try{g=await E.execute(copy(req),M);row.ms=performance.now()-start;row.generated=g.ok;if(!g.ok)throw Error(JSON.stringify(g));row.questions=g.set.questions;row.plan=g.set.plan;row.setSHA=digest(g.set);}catch(e){row.ms??=performance.now()-start;row.error=String(e.stack||e);return row;}
 row.timeout=row.ms>=3000&&req.mode==='exam';if(row.timeout)row.error='deadline>=3000';
 const t=performance.now();try{const ind=audit(req,g.set,meta);row.independent=ind;
 if(req.mode==='practice'){A.deepEqual(row.plan.slots,expectedOrder(req.phase,req.seed));if(original){A.deepEqual(row.questions,original.questions);A.deepEqual(row.plan,original.plan);row.baselineExact=true;}}
 else{A.deepEqual(row.plan,expectedPlan(req.phase,req.seed));if(req.phase==='middle')A.equal(ind.obs.middle_first_reciprocal,orderBit(req.seed)<.5?'RF':'RI');}
 if(original&&req.mode==='exam'&&version==='old'){A.deepEqual(row.questions,original.questions);A.deepEqual(row.plan,original.plan);A.equal(ind.metrics.previousOverlap,original.independent.metrics.previousOverlap);row.baselineExact=true;}
 }catch(e){row.mathOrContractError=String(e.stack||e);row.error??=row.mathOrContractError;}row.auditMs=performance.now()-t;
 if(replay){const tt=performance.now();try{const again=await E.execute(copy(req),M);row.replayMs=performance.now()-tt;A(again.ok,JSON.stringify(again));if(req.mode==='exam'&&row.replayMs>=3000)throw Error('replay deadline>=3000');A.deepEqual(again.set,g.set);row.replayEqual=true;row.replaySHA=digest(again.set);}catch(e){row.replayMs??=performance.now()-tt;row.replayEqual=false;row.error??=String(e.stack||e);}}
 row.ok=!row.error;return row;
}
function summary(rows,phase){
 const observed={},metrics=rows.filter(r=>r.independent&&r.generated).map(r=>r.independent.metrics),probs={};
 for(const r of rows)for(const [k,v] of Object.entries(r.independent?.obs||{})){observed[k]??={};observed[k][v]=(observed[k][v]??0)+1;}
 if(series==='A'||series==='B'){for(const [k,dist] of Object.entries(probability[phase]))for(const [v,p]of Object.entries(dist)){let n=rows.length,actual=observed[k]?.[v]??0,tol=5*Math.sqrt(n*p*(1-p));probs[k+'='+v]={actual,n,p,low:Math.ceil(n*p-tol),high:Math.floor(n*p+tol),pass:Math.abs(actual-n*p)<=tol};}}
 return {series,phase,version,sourceSHA,oracleSHA,env,total:rows.length,success:count(rows,r=>r.ok),genFailures:count(rows,r=>!r.generated),errors:count(rows,r=>!!r.mathOrContractError),timeout:count(rows,r=>r.timeout),replayTimeout:count(rows,r=>phase!=='practice'&&typeof r.replayMs==='number'&&r.replayMs>=3000),replayMatched:count(rows,r=>r.replayEqual===true),replayFailed:count(rows,r=>r.replayEqual===false),baselineExact:count(rows,r=>r.baselineExact),probabilities:probs,probabilityPass:count(Object.values(probs),x=>x.pass),probabilityTotal:Object.keys(probs).length,overlapSets:count(metrics,m=>m.previousOverlap>0),overlapQuestions:sum(metrics.map(m=>m.previousOverlap||0)),targetL:sum(metrics.map(m=>m.target_L||0)),targetExact:count(metrics,m=>m.target_L===0),targetAxes:[0,1,2].map(i=>sum(metrics.map(m=>m.target_axes?.[i]||0))),frequencyScoreMean:metrics.length?sum(metrics.map(m=>m.frequencyScore??m.cumulativeSumsq))/metrics.length:null,frequencyLowMean:metrics.length?sum(metrics.map(m=>m.rawLow||0))/metrics.length:null,frequencyHighMean:metrics.length?sum(metrics.map(m=>m.rawHigh||0))/metrics.length:null,timing:stat(rows.map(r=>r.ms).filter(Number.isFinite)),auditTiming:stat(rows.map(r=>r.auditMs).filter(Number.isFinite)),replayTiming:stat(rows.map(r=>r.replayMs).filter(Number.isFinite)),formalIds:[...new Set(rows.flatMap(r=>r.independent?.ids||[]))].sort(),failureList:rows.filter(r=>!r.ok).map(r=>({index:r.index,seed:r.seed,phase:r.phase,error:r.error})),overlapList:rows.filter(r=>r.independent?.metrics.previousOverlap).map(r=>({index:r.index,seed:r.seed,overlap:r.independent.metrics.previousOverlap}))};
}
async function run(){
 if(series==='practice'){
  const rows=[],file=path.join(out,version+'-practice.ndjson');fs.writeFileSync(file,'');let previous=[];
  for(let s=1;s<=5;s++){let row=await one({material:'112202',mode:'practice',phase:s,seed:E.practiceSeed(meta,s),count:100,previous:copy(previous)},s,true,practiceRef[s-1]);rows.push(row);fs.appendFileSync(file,canonical(row)+'\n');if(row.ok)previous.push(...row.questions);}
  const rep=summary(rows,'practice');rep.exactQuestions=100*rep.baselineExact;rep.replayQuestions=100*rep.replayMatched;fs.writeFileSync(path.join(out,version+'-practice-summary.json'),JSON.stringify(rep,null,2)+'\n');console.log(JSON.stringify(rep));failed+=rep.total-rep.success;return;
 }
 for(const p of ['early','middle','late'])if(phase==='all'||phase===p){
  if(series==='known'&&p==='early')continue;
  const file=path.join(out,version+'-'+series+'-'+p+'.ndjson');fs.writeFileSync(file,'');const rows=[];let previous=[];
  const cases=series==='known'?known.filter(x=>x.phase===p):Array.from({length:2000},(_,i)=>({i,seed:series==='B'?B.seeds[p][i]:seed(p,i)}));
  for(const c of cases){if(series==='known')previous=c.previous;
   const req={material:'112202',mode:'exam',phase:p,seed:c.seed,count:8,previous:copy(previous)},r=await one(req,c.i,version==='new',series==='known'?c:null);
   rows.push(r);fs.appendFileSync(file,canonical(r)+'\n');if(r.ok&&series!=='known')previous=copy(r.questions);
   if(rows.length%250===0)console.log(version,series,p,rows.length,'overlap',count(rows,x=>x.independent?.metrics.previousOverlap>0),'failed',count(rows,x=>!x.ok));
  }
  const rep=summary(rows,p);
  fs.writeFileSync(path.join(out,version+'-'+series+'-'+p+'-summary.json'),JSON.stringify(rep,null,2)+'\n');
  console.log(JSON.stringify({...rep,overlapList:undefined,failureList:rep.failureList.slice(0,3)}));failed+=rep.total-rep.success+(rep.probabilityTotal-rep.probabilityPass)+(version==='new'?rep.overlapSets:0);
 }
}
run().catch(e=>{console.error(e);failed++;}).finally(()=>process.exitCode=failed?1:0);
