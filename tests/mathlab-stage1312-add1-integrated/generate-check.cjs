const {performance}=require('perf_hooks'),crypto=require('crypto'),fs=require('fs'),path=require('path');
const dir=path.resolve(process.argv[2]),engine=require(dir+'/mathlab_engine.js'),A=require(dir+'/122301_mathlab.js');
const base=require(path.resolve(process.argv[3],'122301_mathlab.js'));
const report={practice:[],exam:[],errors:[]};
const sha=x=>crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
function draw(seed,phase){let h=2166136261;for(const c of seed.split(''))h=Math.imul(h^c.charCodeAt(0),16777619);const r=()=>{h=(h+0x6D2B79F5)|0;let t=Math.imul(h^(h>>>15),1|h);t^=t+Math.imul(t^(t>>>7),61|t);return((t^(t>>>14))>>>0)/4294967296};
 function perm(a){for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
 const reviewIds=[...perm([0,1,2]).slice(0,2),...perm([3,4,5]).slice(0,2)].sort((a,b)=>a-b),zero=r()<.25;
 const termCounts=perm(phase==='early'?[2,3]:[3,4]),fractionCounts=perm(phase==='early'?[2,2]:[2,3]),addOnly=perm(phase==='early'?[true,false]:[r()<.5,false]);
 return{reviewIds,zero,termCounts,fractionCounts:[2,2],addOnly}
}
async function run(r){
 let t=performance.now(),after=await engine.execute(r,A),dt=performance.now()-t;
 let prev=performance.now(),before=await engine.execute(r,base),baseMs=performance.now()-prev;
 const success=after.ok&&before.ok&&sha(after)===sha(before);
 if(!success)report.errors.push({r,after,before});
 return {result:after,dt,baseMs,success}
}
(async()=>{let prev=[];for(let phase=1;phase<=5;phase++){
 const r={material:'122301',mode:'practice',phase,count:100,seed:engine.practiceSeed(A.metadata,phase),previous:prev.slice()};
 const {result,dt,baseMs,success}=await run(r);if(result.ok)prev.push(...result.set.questions);
 report.practice.push({phase,dt,baseMs,success,hash:sha(result),ids:result.ok?result.set.questions.reduce((a,q)=>(a[q.id]=(a[q.id]||0)+1,a),{}):null});
} const official=new Set(prev.map(A.getQuestionIdentity));
for(const p of ['early','late']){
 const plans=new Set(),seeds=[];for(let i=0;i<20000;i++){const seed='stage1312-T1-'+p+'-'+i,d=draw(seed,p),key=JSON.stringify(d);if(plans.has(key))continue;plans.add(key);seeds.push({seed,d})}
 // Every distinct draw plan after approved projection. Old count included
 // permutations of the now-eliminated three-fraction slot.
 let last=[];for(const {seed,d} of seeds){
  const r={material:'122301',mode:'exam',phase:p,count:8,seed,previous:last.slice()};
  const {result,dt,baseMs,success}=await run(r),set=result.set,hash=sha(result);
  if(set){if(set.questions.some(q=>official.has(A.getQuestionIdentity(q))))report.errors.push({seed,officialOverlap:true});last=set.questions}
  report.exam.push({phase:p,seed,expected:d,plan:set?.plan,dt,baseMs,success,hash});
  if(report.exam.length%10===0){fs.writeFileSync(path.join(__dirname,'generate-check.partial.json'),JSON.stringify(report,null,2));console.error(report.exam.length)}
 }
}
console.log(JSON.stringify(report,null,2));if(report.errors.length)process.exitCode=1;
})().catch(e=>{console.error(e);process.exit(2)});
