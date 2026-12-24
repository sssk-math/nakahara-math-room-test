// Exact bounded multi-row repair over a fixed valid placement context.
// A successful witness satisfies all mandatory quotas. An exhaustion result
// is returned ONLY after all applicable candidate branches are traversed.
import {candidate, exactCandidates, WorkBudget, SearchLimit, candidateScores, frequency, add, expandedCount, tierOf, pool} from './common.js';
const positive=row=>[...row.signs].filter(x=>x==='-').length%2===0;
const typeOf=([n,d])=>d===1?'I':Math.abs(n)<d?'T':'K';
const fixedRed=r=>r.red===0||r.red===1?r.red:null;
const lexcmp=(a,b)=>{for(let i=0;i<a.length;i++){if(a[i]!==b[i])return a[i]-b[i]}return 0};
const total=a=>a.reduce((n,x)=>n+x,0);
function exactRowValid(row,q,ext,prior,tier,base){
 if(!q||q[0]!==row.id||!Array.isArray(q[1])||q[1].map(typeOf).join('')!==row.types||q[1].map(([n])=>n<0?'-':'+').join('')!==row.signs)return false;
 const actual=candidate(row.id,q[1],ext);
 return actual!==null&&JSON.stringify(actual)===JSON.stringify(q)&&tierOf(q,prior,base)<=tier&&(fixedRed(row)===null||fixedRed(row)===q[2]);
}
export function solveExactContext(rows,options={}){
 const {stage=2,base=9,ext=20,prior=new Set(),fixed=new Map(),quotas,global=null,tier=0,
    rng=()=>.5,budget=new WorkBudget(50_000_000),balance=true,
    baseCap=stage==='exam'?600_000:2_000_000,expandedCap=stage==='exam'?2_000_000:10_000_000,
    nodeCap=budget.limit+1}=options;
 if(!Array.isArray(rows)||!rows.length||new Set(rows.map(r=>r.index)).size!==rows.length||
 !Array.isArray(quotas)||![0,1,2].includes(tier)||!Number.isSafeInteger(nodeCap)||nodeCap<1)throw Error('invalid exact context');
 const blocks=[...new Set(rows.map(r=>r.block))].sort((a,b)=>a-b);
 if(quotas.length!==blocks.length)throw Error('invalid block quota count');
 const bidx=new Map(blocks.map((b,i)=>[b,i]));
 const remaining=quotas.map(([k,red],i)=>{
  if(k.length!==3||k.some(n=>!Number.isInteger(n)||n<0)||!Number.isInteger(red)||red<0||red>total(k)||total(k)!==rows.filter(r=>r.block===blocks[i]).length)throw Error('invalid block quota');
  return {k:k.slice(),red};
 });
 const pos=global?.slice()??null;
 if(pos&&(pos.length!==3||pos.some(n=>!Number.isInteger(n)||n<0)||total(pos)!==rows.filter(positive).length))throw Error('invalid positive quota');
 const assigned=new Map(),used=new Set(),unassigned=new Map(rows.map(row=>[row.index,row])),freq=frequency();
 let nodes=0,branches=0,initialExamined=budget.examined,scans=0;
 function apply(row,q,delta){
  const rem=remaining[bidx.get(row.block)];
  rem.k[q[3]]-=delta;rem.red-=delta*q[2];if(pos&&positive(row))pos[q[3]]-=delta;
  if(delta===1){assigned.set(row.index,q);unassigned.delete(row.index);used.add(q[4]);}
  else{assigned.delete(row.index);unassigned.set(row.index,row);used.delete(q[4]);}
  for(const [n,d] of q[1]){
    for(const [j,x] of (d===1?[[0,Math.abs(n)]]:[[1,Math.abs(n)],[2,d]])){
      const next=(freq[j].get(x)||0)+delta;if(next)freq[j].set(x,next);else freq[j].delete(x);
    }
  }
 }
 for(const [i,q] of fixed){
  const row=unassigned.get(i);
  if(!row||!exactRowValid(row,q,ext,prior,tier,base)||used.has(q[4]))throw Error('invalid fixed row in exact context');
  apply(row,q,1);
 }
 function feasible(){
  if(remaining.some(({k,red})=>k.some(x=>x<0)||red<0||red>total(k)))return false;
  if(pos){const ks=[0,1,2].map(j=>remaining.reduce((n,r)=>n+r.k[j],0));if(pos.some((n,j)=>n<0||n>ks[j])||total(pos)!==[...unassigned.values()].filter(positive).length)return false;}
  // Check fixed-red bounds by block; no candidate or search state guessed.
  for(const [b,bi] of bidx){
   const rs=[...unassigned.values()].filter(r=>r.block===b),must=rs.filter(r=>fixedRed(r)===1).length,never=rs.filter(r=>fixedRed(r)===0).length;
   if(remaining[bi].red<must||remaining[bi].red>rs.length-never)return false;
  }
  return true;
 }
 function pairs(row){
  const rem=remaining[bidx.get(row.block)],a=[],positiveRow=positive(row);
  const ks=pos?[0,1,2].map(j=>remaining.reduce((n,r)=>n+r.k[j],0)):null;
  for(let k=0;k<3;k++)if(rem.k[k]>0&&(!pos||(positiveRow?pos[k]>0:ks[k]-pos[k]>0))){
   for(let z=0;z<2;z++)if((fixedRed(row)===null||fixedRed(row)===z)&&rem.red>=z&&rem.red-z<=total(rem.k)-1)a.push([z,k]);
  }
  return a;
 }
 function rowWeight(row,allowed){
  // Cheap ordering heuristic; no arithmetic branch discarded.
  return allowed.length*[...row.types].reduce((n,t)=>n*pool(t,base).length,1);
 }
 function* rankedStream(row,allowed){
  scans++;
  const baseBudget=new WorkBudget(baseCap,budget),extBudget=new WorkBudget(expandedCap,budget);
  const seen=new Set(),baseRepeat=[];
  // Frequency is a local effort objective; rank finite batches, never
  // claim exact global optimum. Tier / expansion-count is a strict order.
  const orderBatch=batch=>{
    if(balance===false)return batch;
    return batch.map(q=>({q,c:candidateScores(freq,q[1],base,tierOf(q,prior,base)===2?ext:base,stage),r:rng()}))
     .sort((a,b)=>lexcmp(a.c,b.c)||a.r-b.r).map(x=>x.q);
  };
  function* batchStream(iter,filter,defer){
   let batch=[];
   for(const q of iter){
    if(seen.has(q[4])||used.has(q[4]))continue;seen.add(q[4]);
    if(!filter(q)){if(defer)defer.push(q);continue;}
    batch.push(q);
    if(batch.length===16){yield* orderBatch(batch);batch=[];}
   }
   yield* orderBatch(batch);
  }
  try{
   yield* batchStream(exactCandidates(row.id,row.types,row.signs,allowed,0,{base,max:ext,budget:baseBudget}),q=>!prior.has(q[4]),tier>=1?baseRepeat:null);
   if(tier>=1)yield* orderBatch(baseRepeat);
   if(tier>=2){
    const maxE=[...row.types].reduce((n,t)=>n+(t==='I'?1:2),0);
    for(let e=1;e<=maxE;e++){
     const old=[];
     yield* batchStream(exactCandidates(row.id,row.types,row.signs,allowed,e,{base,max:ext,budget:extBudget}),q=>stage!=='exam'||!prior.has(q[4]),stage==='exam'?old:null);
     if(stage==='exam')yield* orderBatch(old);
    }
   }
  }finally{
   budget.valid+=baseBudget.valid+extBudget.valid;
   if(baseBudget.truncated||extBudget.truncated)budget.truncated=true;
  }
 }
 function dfs(){
  if(++nodes>nodeCap)throw new SearchLimit('assignment node safety bound '+nodeCap);
  if(!feasible())return false;
  if(!unassigned.size)return remaining.every(r=>total(r.k)===0&&r.red===0)&&(!pos||total(pos)===0);
  const choices=[...unassigned.values()].map(row=>({row,allowed:pairs(row)}));
  if(choices.some(x=>!x.allowed.length))return false;
  choices.sort((a,b)=>rowWeight(a.row,a.allowed)-rowWeight(b.row,b.allowed)||a.row.index-b.row.index);
  const {row,allowed}=choices[0];
  for(const q of rankedStream(row,allowed)){
   branches++;apply(row,q,1);
   let ok;
   try{ok=dfs();}catch(e){apply(row,q,-1);throw e;}
   if(ok)return true;
   apply(row,q,-1);
  }
  return false;
 }
 const common=()=>({nodes,branches,scans,examined:budget.examined-initialExamined,tier,scope:'fixed-placement-multi-row',fixedRows:fixed.size});
 try{
  if(dfs()){const questions=rows.map(r=>assigned.get(r.index));return {status:'success',questions,proof:'complete-validated-assignment-witness',...common()};}
  return {status:'exhausted',proof:'all-feasible-branches-in-fixed-placement-context-traversed',...common()};
 }catch(e){
  if(!(e instanceof SearchLimit))throw e;
  return {status:'limit',proof:'not-exhausted',reason:e.message,...common()};
 }
}
