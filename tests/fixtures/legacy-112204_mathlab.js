/* 112204 generation-only bundle. Not a complete MathLabMaterial. */
(function(root){"use strict"; const modules={} ;
modules['common']=(function(){
'use strict';
const OPS=Object.freeze(['M','D','MM','MD','DM','DD','MMM','MMD','MDM','DMM','MDD','DMD','DDM','DDD']);
const gcd=(a,b)=>{a=Math.abs(a);b=Math.abs(b);while(b){[a,b]=[b,a%b]}return a};
function rngFor(stage,purpose){let h=2166136261;for(const c of JSON.stringify(['112204',stage,purpose]))h=Math.imul(h^c.charCodeAt(0),16777619);return ()=>{h=(h+0x6D2B79F5)|0;let t=Math.imul(h^(h>>>15),1|h);t^=t+Math.imul(t^(t>>>7),61|t);return ((t^(t>>>14))>>>0)/4294967296;};}
function pool(type,limit){if(!['I','T','K'].includes(type)||!Number.isInteger(limit)||limit<2||limit>30)throw Error('pool');const out=[];for(let n=1;n<=limit;n++){if(type==='I'){out.push([n,1]);continue}for(let d=2;d<=limit;d++)if(gcd(n,d)===1&&(type==='T'?n<d:n>d))out.push([n,d]);}return out;}
const allowedOperand=(id,i,n,d)=>Math.abs(n)!==1||d!==1||(i===0&&OPS[id][0]==='D');
function evaluate(id,terms,limit=30){const op=OPS[id];if(!op||!Number.isInteger(limit)||limit<2||limit>30||!Array.isArray(terms)||terms.length!==op.length+1||terms.some(v=>!Array.isArray(v)||v.length!==2))return null;let a=1,b=1;const m=[],v=[],num=[],den=[];for(let i=0;i<terms.length;i++){const [n,d]=terms[i];if(!Number.isInteger(n)||!Number.isInteger(d)||!n||d<1||Math.abs(n)>limit||d>limit||gcd(n,d)!==1)return null;if(!allowedOperand(id,i,n,d))return null;const div=i>0&&op[i-1]==='D';(div?v:m).push([n,d]);a*=div?d:n;b*=div?n:d;num.push(div?d:Math.abs(n));den.push(div?Math.abs(n):d);}if(b<0){a=-a;b=-b}const g=gcd(a,b),an=a/g,ad=b/g;if(Math.max(Math.abs(an),ad)>99)return null;const sort=x=>x.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);return {patternId:id,terms:terms.map(x=>x.slice()),sign:Math.sign(an),num,den,reduction:g>1,answerType:ad===1?'I':Math.abs(an)<ad?'T':'K',answer:ad===1?String(an):(an<0?'-':'')+'('+Math.abs(an)+')/('+ad+')',identity:JSON.stringify([sort(m),sort(v)])};}
function frequency(){return [new Map(),new Map(),new Map()]}
function add(freq,terms){for(const [n,d] of terms){const inc=(i,v)=>freq[i].set(v,(freq[i].get(v)||0)+1);if(d===1)inc(0,Math.abs(n));else{inc(1,Math.abs(n));inc(2,d)}}return freq;}
function score(freq,lo,hi){return freq.reduce((s,m,i)=>{const lower=Math.max(lo,i===2?2:1),k=hi-lower+1;let n=0,sq=0;for(const [v,c] of m)if(v>=lower&&v<=hi){n+=c;sq+=c*c}return s+(n?k*sq/(n*n)-1:0)},0)/3;}
function candidateScores(freq,terms,base,max,stage){const f=add(freq.map(m=>new Map(m)),terms);let expanded=0;for(const [n,d] of terms)expanded+=Number(Math.abs(n)>base)+Number(d>base);return stage===1?[score(f,1,max)]:[expanded,score(f,1,base),score(f,base+1,max)];}

// Generation boundary: arithmetic/key primitives above are intentionally
// reusable for integer-only expressions. Actual 112204 questions require a fraction.
function candidate(id,terms,limit=30){
 if(!Array.isArray(terms)||!terms.some(v=>Array.isArray(v)&&v[1]>1))return null;
 const q=evaluate(id,terms,limit);
 return q?[q.patternId,q.terms,Number(q.reduction),['I','T','K'].indexOf(q.answerType),q.identity]:null;
}
function key(id,terms){
 if(!OPS[id]||!Array.isArray(terms)||terms.length!==OPS[id].length+1)throw Error('key');
 const m=[],d=[];
 terms.forEach((v,i)=>(i&&OPS[id][i-1]==='D'?d:m).push(v.slice()));
 const sort=(a,b)=>a[0]-b[0]||a[1]-b[1];
 return JSON.stringify([m.sort(sort),d.sort(sort)]);
}
function shuffle(xs,rng){const a=xs.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function expandedCount(terms,base){return terms.reduce((n,[a,b])=>n+Number(Math.abs(a)>base)+Number(b>base),0);}
function tierOf(q,past,base=9){return expandedCount(q[1],base)?2:Number(past.has(q[4]));}
class SearchLimit extends Error{constructor(message){super(message);this.name='SearchLimit';}}
class WorkBudget{
 constructor(limit=2_000_000,stage=null){if(!Number.isSafeInteger(limit)||limit<0)throw Error('limit');this.limit=limit;this.stage=stage;this.examined=0;this.valid=0;this.truncated=false;}
 get remaining(){return Math.min(this.limit-this.examined,this.stage?this.stage.remaining:Infinity);}
 consume(n=1){if(n>this.remaining){this.truncated=true;throw new SearchLimit('candidate cap '+this.limit+' examined '+this.examined);}this.examined+=n;if(this.stage)this.stage.consume(n);}
}
const cachedDomains=new Map();
function domain(type,sign,base,max,e){
 const k=JSON.stringify([type,sign,base,max,e]);if(cachedDomains.has(k))return cachedDomains.get(k);
 const vals=pool(type,max).filter(v=>expandedCount([v],base)===e).map(([a,b])=>[a*sign,b]);
 cachedDomains.set(k,vals);return vals;
}
function* layers(types,signs,base,max,e,i=0,ds=[]){
 if(i===types.length){if(e===0)yield ds.slice();return;}
 for(let z=0;z<=Math.min(types[i]==='I'?1:2,e);z++){
  const a=domain(types[i],signs[i],base,max,z);if(a.length){ds.push(a);yield* layers(types,signs,base,max,e-z,i+1,ds);ds.pop();}
 }
}
function cmpTerms(a,b){return a[0]-b[0]||a[1]-b[1];}
// Exact finite candidate stream for a single expansion-count layer.
// Equal-sign, equal-type operands in the same multiplication/division group
// are interchangeable; prune permutations of identical domains only.
function* exactCandidates(id,types,signs,pairs,e=0,options={}){
 const {base=9,max=20,budget=new WorkBudget(2_000_000)}=options;
 types=Array.from(types);signs=Array.from(signs,s=>s==='-'?-1:s==='+'?1:Number(s));
 const ops='M'+OPS[id];if(!OPS[id]||ops.length!==types.length||types.length!==signs.length||signs.some(s=>s!==1&&s!==-1))throw Error('row');
 if(types.every(t=>t==='I'))return;
 const p=new Set(Array.from(pairs,x=>String(Number(x[0]))+','+x[1]));
 if(!p.size)return;
 const onlyUnreduced=[...p].every(x=>x.startsWith('0,'));
 for(const rawDomains of layers(types,signs,base,max,e)){
  const ds=rawDomains.map((domain,i)=>domain.every(([n,d])=>allowedOperand(id,i,n,d))?domain:domain.filter(([n,d])=>allowedOperand(id,i,n,d)));
  if(ds.some(d=>!d.length))continue;
  // Exact safe magnitude bounds, as rational cross-products under 30^4.
  let ln=1,ld=1,un=1,ud=1;
  for(let i=0;i<ds.length;i++){
   const div=ops[i]==='D';
   const rr=v=>div?[v[1],Math.abs(v[0])]:[Math.abs(v[0]),v[1]];
   let lo=rr(ds[i][0]),hi=lo;
   for(const v of ds[i]){const x=rr(v);if(x[0]*lo[1]<lo[0]*x[1])lo=x;if(x[0]*hi[1]>hi[0]*x[1])hi=x;}
   ln*=lo[0];ld*=lo[1];un*=hi[0];ud*=hi[1];
  }
  const kinds=new Set([...p].map(x=>Number(x.split(',')[1])));
  if([...kinds].every(k=>k===0?(un<ud||ln>99*ld):k===1?ln>=ld:un<=ud))continue;
  const terms=[];const preceding=ds.map((d,i)=>{let j=i-1;while(j>=0&&!(ops[i]===ops[j]&&d.length===ds[j].length&&d.every((v,k)=>cmpTerms(v,ds[j][k])===0)))j--;return j;});
  function* rec(i,n,d){
   if(onlyUnreduced&&(n>99||d>99||gcd(n,d)>1))return; // raw products cannot shrink
   if(i===ds.length){
    budget.consume(1);
    const g=gcd(n,d),nn=n/g,dd=d/g,k=dd===1?0:nn<dd?1:2,red=Number(g>1);
    if(nn>99||dd>99||!p.has(red+','+k))return;
    const vals=terms.map(v=>v.slice());budget.valid++;yield [id,vals,red,k,key(id,vals)];return;
   }
   const div=ops[i]==='D';
   for(const v of ds[i]){
    if(preceding[i]>=0&&cmpTerms(terms[preceding[i]],v)>0)continue;
    terms.push(v);
    yield* rec(i+1,n*(div?v[1]:Math.abs(v[0])),d*(div?Math.abs(v[0]):v[1]));
    terms.pop();
   }
  }
  yield* rec(0,1,1);
 }
}
function lexcmp(a,b){for(let i=0;i<a.length;i++){if(a[i]<b[i])return -1;if(a[i]>b[i])return 1;}return 0;}
function selectExact(id,types,signs,pairs,past,used,counts,rng,options={}){
 const {base=9,max=20,maxTier=2,budget=new WorkBudget(2_000_000),balance=true,stage=2,baseCap=base===9?600_000:2_000_000,expandedCap=base===9?2_000_000:10_000_000}=options;
 types=Array.from(types);
 const childBase=new WorkBudget(Math.min(baseCap,budget.remaining),budget);
 const childExt=new WorkBudget(Math.min(expandedCap,budget.remaining),budget);
 function scan(es,child,ext){
  let best=null,bestScore=null,ties=0;const seen=new Set();
  try{
   for(const e of es)for(const q of exactCandidates(id,types,signs,pairs,e,{base,max,budget:child})){
    if(used.has(q[4])||seen.has(q[4]))continue;seen.add(q[4]);
    const tier=tierOf(q,past,base);if(tier>maxTier)continue;
    const f=balance?candidateScores(counts,q[1],base,ext?max:base,stage):[];
    // Stage1 uses whole active range. Other stages prioritize expansion count
    // via ascending layer search. The exam alone prioritizes prior nonrepeat
    // in this expansion layer before scores.
    const score0=ext?(stage==='exam'?[Number(past.has(q[4])),...f.slice(1)]:stage===1?f:f.slice(1)):[tier,...(stage===1?f:f.slice(1))];
    const cmp=bestScore===null?-1:lexcmp(score0,bestScore);
    if(cmp<0){best=q;bestScore=score0;ties=1;}else if(cmp===0&&rng()<1/(++ties))best=q;
   }
  }catch(ex){
   if(!(ex instanceof SearchLimit))throw ex;
   budget.truncated=true;
   // An unresolved preferred tier cannot justify fallback. A fresh candidate
   // already found is safe, with frequency optimality only over examined pool.
   if(best&&(!ext?bestScore[0]===0:stage!=='exam'||bestScore[0]===0)){return best;}
   throw ex;
  }
  return best;
 }
 try{
  const q=scan([0],childBase,false);if(q||maxTier<2||max===base)return q;
 }finally{budget.valid+=childBase.valid;budget.truncated||=childBase.truncated;}
 try{
  const es=Array.from({length:types.reduce((n,t)=>n+(t==='I'?1:2),0)},(_,i)=>i+1);
  if(stage===1)return scan(es,childExt,true);
  for(const e of es){const q=scan([e],childExt,true);if(q)return q;}
  return null;
 }finally{budget.valid+=childExt.valid;budget.truncated||=childExt.truncated;}
}

return {allowedOperand,OPS:OPS,gcd:gcd,rngFor:rngFor,pool:pool,evaluate:evaluate,frequency:frequency,add:add,score:score,candidateScores:candidateScores,candidate:candidate,key:key,shuffle:shuffle,expandedCount:expandedCount,tierOf:tierOf,SearchLimit:SearchLimit,WorkBudget:WorkBudget,exactCandidates:exactCandidates,selectExact:selectExact,exactSelect:selectExact};})();
modules['shortage-search']=(function(){
// Exact bounded multi-row repair over a fixed valid placement context.
// A successful witness satisfies all mandatory quotas. An exhaustion result
// is returned ONLY after all applicable candidate branches are traversed.
const {candidate,exactCandidates,WorkBudget,SearchLimit,candidateScores,frequency,add,expandedCount,tierOf,pool}=modules['common'];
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
function solveExactContext(rows,options={}){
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

return {solveExactContext:solveExactContext};})();
modules['placement']=(function(){
// Confirmed exercise placement tables from Stage3/4/5 final artifacts.
const TABLES={"4":{"ids":[[2,1,2,1,2],[2,3,2,3,2],[2,1,2,1,2],[2,3,2,3,2],[2,2,3,2,3],[2,2,1,2,1],[1,1,1,1,0],[2,1,1,1,1],[1,2,1,1,1],[1,1,1,1,2],[1,1,1,1,1],[1,1,1,1,1],[1,1,1,1,1],[0,0,1,1,1]],"signs":[[[1,1,2],[0,3,3,2],[0,1,1,3,3]],[[0,2,2],[1,2,3,2],[0,1,1,3,3]],[[0,2,2],[1,2,3,2],[0,1,1,3,3]],[[0,2,2],[0,3,3,2],[1,0,1,3,3]],[[0,2,2],[0,2,2,4],[1,1,2,1,3]]],"fractions":[[[1,3],[1,2,5],[0,0,4,4]],[[1,3],[0,2,6],[0,1,5,2]],[[1,3],[0,2,6],[0,1,4,3]],[[0,4],[1,2,5],[1,0,3,4]],[[0,4],[1,2,5],[0,2,2,4]]],"tk":[3,4,8,15,8,7,16,15,7,2,4,5,4,2]},"5":{"ids":[[1,1,0,1,1],[1,1,2,1,1],[2,1,2,1,2],[2,3,2,3,2],[2,2,3,2,3],[2,2,1,2,1],[1,1,1,1,1],[2,2,1,1,1],[1,1,2,2,1],[1,1,2,1,2],[2,1,1,1,1],[1,2,1,1,1],[1,1,1,2,1],[1,1,1,1,2]],"signs":[[[1,0,1],[0,3,3,2],[0,1,1,4,4]],[[0,1,1],[1,2,2,3],[0,1,2,3,4]],[[0,1,1],[1,2,2,3],[0,1,2,3,4]],[[0,1,1],[0,3,2,3],[1,0,2,3,4]],[[0,1,1],[0,2,3,3],[1,1,1,3,4]]],"fractions":[[[1,1],[0,1,7],[0,1,3,6]],[[0,2],[1,1,6],[0,0,4,6]],[[0,2],[1,1,6],[0,0,4,6]],[[0,2],[0,1,7],[1,1,1,7]],[[0,2],[0,1,7],[0,1,3,6]]],"tk":[2,2,5,7,5,8,16,16,8,4,7,9,7,4]},"3":{"ids":[[3,2,2,3,2],[3,4,4,3,4],[2,1,2,1,2],[2,3,2,3,2],[2,2,3,2,3],[2,2,1,2,1],[1,1,1,0,0],[1,1,1,1,1],[1,1,1,1,1],[1,1,1,1,1],[1,0,0,1,1],[1,0,1,0,1],[0,1,1,1,0],[0,1,0,1,1]],"signs":[[[1,2,3],[0,3,3,2],[0,1,1,2,2]],[[0,3,3],[1,2,3,2],[0,1,1,2,2]],[[0,3,3],[0,3,3,2],[1,0,1,2,2]],[[1,3,2],[0,2,4,2],[0,1,1,2,2]],[[0,3,3],[1,2,3,2],[0,1,1,2,2]]],"fractions":[[[2,4],[1,3,4],[1,1,1,3]],[[1,5],[2,2,4],[1,1,1,3]],[[1,5],[1,3,4],[1,1,2,2]],[[1,5],[1,3,4],[0,2,3,1]],[[1,5],[1,3,4],[0,1,5,0]]],"tk":[7,8,11,22,11,5,11,11,5,1,2,3,2,1]}};
const PLACEMENT_OPS=['*','/','**','*/','/*','//','***','**/','*/*','/**','*//','/*/','//*','///'];
const ar=i=>PLACEMENT_OPS[i].length+1;
const cnt=(s,c)=>[...s].filter(x=>x===c).length;
const iff=s=>s.replace(/[TK]/g,'F'), tk=s=>[...s.replace(/I/g,'')].sort().join('');
const rep=(v,n)=>Array.from({length:n},()=>v);
const expand=(v,cs)=>v.flatMap((x,i)=>rep(x,cs[i]||0));
const sh=(a,r)=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
const lex=(a,b)=>{for(let i=0;i<a.length;i++)if(a[i]!==b[i])return a[i]<b[i];return false;};
const row=(id,signs,types,red=null)=>({id,signs,types,red});
const signPat=(n,k,r)=>sh([...rep('-',k),...rep('+',n-k)],r).join('');
const ifPat=(n,k,r)=>sh([...rep('F',k),...rep('I',n-k)],r).join('');
function tkPat(f,c,r){const a=sh([...c],r);let j=0;return [...f].map(x=>x==='I'?'I':a[j++]).join('');}
const pat=(x,m)=>m==='sign'?x.signs:m==='if'?iff(x.types):x.types;
function metrics(rows,prior,mode,priorFirst=false,tkDiv=true,exactWeight=false){
 const seen=new Set(),old=new Set(prior.map(x=>x.id+':'+pat(x,mode)));
 let dup=0,previous=0,fdiv=0,td=0;
 const pos=Array.from({length:5},(_,n)=>rep(0,n)), perId=Array.from({length:14},()=>[0,0]);
 for(const x of rows){
  const p=pat(x,mode),key=x.id+':'+p;
  if(seen.has(key))dup++;seen.add(key);if(old.has(key))previous++;
  for(let j=0;j<p.length;j++){
   const a=p[j],div=j>0&&PLACEMENT_OPS[x.id][j-1]==='/';
   if(mode==='tk'){const d=a==='T'?1:a==='K'?-1:0;pos[p.length][j]+=d;perId[x.id][0]+=d;perId[x.id][1]+=Math.abs(d);if(div)td+=d;}
   else{const yes=a===(mode==='sign'?'-':'F');pos[p.length][j]+=Number(yes);if(mode==='if'&&div&&yes)fdiv++;}
  }
 }
 const spread=mode==='tk'?pos.flat().reduce((n,x)=>n+Math.abs(x),0):pos.reduce((n,a)=>n+a.reduce((m,x,i)=>m+a.slice(i+1).reduce((z,y)=>z+Math.abs(x-y),0),0),0);
 const base=priorFirst?[previous,dup]:[dup,previous];
 if(mode==='sign')return [...base,spread];
 if(mode==='if')return [...base,-fdiv,spread];
 // Stage2 Python prototype used an exact common denominator for proportion metrics.
 const gcd=(a,b)=>b?gcd(b,a%b):a; const denominator=exactWeight?perId.reduce((l,[,k])=>k?l/gcd(l,k)*k:l,1):1;
 const rounded=k=>{const x=10000/k,n=Math.floor(x);return x-n===.5?n+(n%2):Math.round(x);};
 return [...base,perId.reduce((n,[d,k])=>n+(k?(exactWeight?denominator/k:rounded(k))*Math.abs(d):0),0),...(tkDiv?[Math.abs(td)]:[]),spread];
}
// Feasible deterministic lexicographic local optimization. Every accepted move
// preserves fixed block/arity distributions; cross-block moves use equal count.
function optimize(rows,prior,mode,r,opts={}){
 const key=mode==='sign'?'signs':'types',n=rows.length,limit=Math.min(100000,opts.limit??7200);
 const cls=x=>mode==='sign'?cnt(x.signs,'-'):mode==='if'?cnt(x.types,'F'):cnt(iff(x.types),'F');
 const same=(a,b)=>mode==='tk'?cls(a)===cls(b):ar(a.id)===ar(b.id);
 const compatible=(a,b)=>same(a,b)&&(a.block===b.block||mode!=='tk'&&cls(a)===cls(b));
 const grouped=rows.map(a=>rows.map((_,i)=>i).filter(i=>same(a,rows[i])&&a.block===rows[i].block));
 let score=metrics(rows,prior,mode,opts.priorFirst,opts.tkDiv,opts.exactWeight),accepted=0,strict=0;
 const perm=(dest,source)=>mode==='tk'?tkPat(iff(dest),tk(source),r):sh([...source],r).join('');
 for(let i=0;i<limit;i++){
  const a=Math.floor(r()*n),x=rows[a];
  let choices=grouped[a],b;
  // Every fourth step permits a cross-block swap at equal cardinality.
  if(i%4===0&&mode!=='tk'){
    choices=rows.map((_,j)=>j).filter(j=>compatible(x,rows[j]));
  }
  b=choices[Math.floor(r()*choices.length)];
  const y=rows[b];
  let is=[a,b];
  // Coordinated 3-cycles preserve the count quota in this block.
  if(i%7===0&&x.block===y.block&&a!==b){
    const c=grouped[a][Math.floor(r()*grouped[a].length)];
    if(c!==a&&c!==b)is.push(c);
  }
  if(a===b)is=[a];
  const old=is.map(j=>rows[j][key]);
  const vals=is.map((j,k)=>perm(old[k],old[(k+1)%old.length]));
  if(vals.every((v,k)=>v===old[k]))continue;
  is.forEach((j,k)=>rows[j][key]=vals[k]);
  const trial=metrics(rows,prior,mode,opts.priorFirst,opts.tkDiv,opts.exactWeight);
  const better=lex(trial,score),equal=trial.every((v,k)=>v===score[k]);
  if(better||equal&&r()<0.25){score=trial;accepted++;if(better)strict++;}
  else is.forEach((j,k)=>rows[j][key]=old[k]);
 }
 return {objective:score,nodes:limit,accepted,strict,method:'bounded lexicographic feasible swaps and 3-cycles (not global-optimum guarantee)'};
}
// Comparison-only polishing for a saved hard-feasible input; no upstream
// allocation or pattern identity changes except the selected mode.
function improvePlacementObjective(rows,prior,mode,r,opts={}){
 const copy=rows.map(x=>({...x}));
 if(mode==='if')copy.forEach(x=>x.types=iff(x.types));
 const result=optimize(copy,prior,mode,r,opts);
 return {rows:copy,result};
}
function indexRows(blocks,stage){let index=(stage-1)*100+1;return blocks.flatMap((b,j)=>b.map(x=>({...x,block:j+1,index:index++})));}
function buildStage1(r){
 const blocks=[];
 for(let b=0;b<5;b++){
  const out=[];
  if([0,1,3].includes(b)){
   for(const id of b<2?[b]:[0,1]){
    const ts=['TT','TT','TT','TK','TK','KT','KT','KK','KK','KK',...rep('TI',3-id),...rep('KI',2+id),...rep('IT',2+id),...rep('IK',3-id)];
    for(let gi=0;gi<3;gi++){
     const group=['FF','FI','IF'][gi],v=sh(ts.filter(t=>iff(t)===group),r);
     let signs,reds;
     if(b<2){signs=rep('++',v.length);const k=(id===0?[3,1,2]:[3,2,1])[gi];reds=[...rep(0,k),...rep(1,v.length-k)];}
     else{const m=id===0?[[2,2,1],[3,1,1],[5,2,3]]:[[3,1,1],[2,1,2],[5,3,2]];
      signs=sh(expand(['+-','-+','--'],m.map(a=>a[gi])),r);reds=rep(null,v.length);}
     for(let i=0;i<v.length;i++)out.push(row(id,signs[i],v[i],reds[i]));
    }
   }
  }else{
   const ids=sh(expand([2,3,4,5],b===2?[3,3,2,2]:[2,2,3,3]),r);
   const singles=sh(b===2?['T','T','K']:['T','K','K'],r),doubles=sh(['TT','TK','KK'],r),types=[];
   for(let j=0;j<3;j++){const a=['I','I','I'];a[j]=singles[j];types.push(a.join(''));}
   for(let j=0;j<3;j++){const a=sh([...doubles[j]],r);a.splice(j,0,'I');types.push(a.join(''));}
   for(const a of ['TTT','TTK','TKK','KKK'])types.push(sh([...a],r).join(''));
   const doubleNeg=sh(['+--','-+-','--+'],r);
   const signs=b===2?rep('+++',10):sh(['++-','+-+','-++',...doubleNeg,...doubleNeg.slice(0,2),'---','---'],r);
   ids.forEach((id,i)=>out.push(row(id,signs[i],types[i])));
  }
  blocks.push(b<2?out:sh(out,r));
 }
 return indexRows(blocks,1);
}
function buildStage2(r,opts){
 const b1=[],b2=[],b3=[],b4=[];
 const s1=[[4,4,7],[3,4,8]],t1=[[2,2,2,2,2,2,1,2],[3,3,3,3,1,0,1,1]],t1names=['TT','TK','KT','KK','TI','KI','IT','IK'];
 for(let id=0;id<2;id++){const ss=sh(expand(['+-','-+','--'],s1[id]),r),ts=sh(expand(t1names,t1[id]),r);ss.forEach((s,i)=>b1.push(row(id,s,ts[i])));}
 const s2names=['+++','++-','+-+','-++','+--','-+-','--+','---'],s2=[[1,1,1,1,1,1,1,1],[1,1,0,1,1,1,0,2],[1,0,1,1,1,1,1,1],[1,1,1,1,1,1,1,1]];
 const f2names=['FII','IFI','IIF','FFI','FIF','IFF','FFF'],f2=[[1,1,1,2,1,1,1],[0,0,1,0,2,1,3],[0,1,0,2,0,1,3],[0,1,1,1,1,0,4]];
 for(let j=0;j<4;j++){const ss=sh(expand(s2names,s2[j]),r),ts=sh(expand(f2names,f2[j]),r);ss.forEach((s,i)=>b2.push({...row(j+2,s,ts[i]),block:2}));}
 const combo2={'T':4,'K':3,'TT':4,'KT':4,'KK':4,'TTT':2,'KTT':3,'KKT':4,'KKK':2};
 fillTK(b2,combo2,r);optimize(b2,[],'tk',r,{limit:opts.nodes,tkDiv:false,exactWeight:true});
 [[6,'++++','TIII'],[6,'-+++','TTII'],[7,'++++','IIIK'],[7,'+++-','TIIK'],[8,'++++','IIKK'],[9,'++++','TTIT'],[10,'+---','TITK'],[11,'-+--','IKKT'],[12,'--+-','KKKI'],[13,'----','TKTK']].forEach(a=>b3.push(row(...a)));
 const counts=[5,5,2,3,3,2,1,1,2,2,1,1,1,1],neg=[[1,5,4],[1,3,3,3],[0,0,3,4,3]],frac=[[2,8],[1,4,5],[0,3,4,3]];
 const prior=[...b1,...b2,...b3];
 fillSF(b4,counts,neg,frac,4,r);
 optimize(b4,prior,'sign',r,{limit:opts.nodes,priorFirst:true});optimize(b4,prior,'if',r,{limit:opts.nodes,priorFirst:true});
 fillTK(b4,{'T':2,'K':1,'TT':5,'KT':5,'KK':5,'TTT':2,'KTT':3,'KKT':3,'KKK':1,'KTTT':1,'KKKT':1,'KKKK':1},r);
 optimize(b4,prior,'tk',r,{limit:opts.nodes,priorFirst:true,exactWeight:true});
 return indexRows([sh(b1,r),b2,b3,sh(b4,r)],2);
}
function fillSF(rows,counts,neg,frac,b,r){
 for(let a=2;a<=4;a++){
  const ids=sh(expand(Array.from({length:14},(_,i)=>i),counts).filter(i=>ar(i)===a),r);
  const ss=sh(expand(Array.from({length:a+1},(_,i)=>i),neg[a-2]),r);
  const fs=sh(expand(Array.from({length:a},(_,i)=>i+1),frac[a-2]),r);
  if(ids.length!==ss.length||ids.length!==fs.length)throw Error('配置配分不整合');
  ids.forEach((id,i)=>rows.push({...row(id,signPat(a,ss[i],r),ifPat(a,fs[i],r)),block:b}));
 }
}
function fillTK(rows,combos,r){
 const groups=Array.from({length:5},()=>[]);
 for(const [s,n] of Object.entries(combos))groups[s.length].push(...rep(s,n));
 for(let n=1;n<=4;n++){
  const rr=rows.filter(x=>cnt(x.types,'F')===n),ss=sh(groups[n],r);
  if(rr.length!==ss.length)throw Error('T/K配分不整合');
  rr.forEach((x,i)=>x.types=tkPat(x.types,ss[i],r));
 }
}
const tkNames=['T','K','TT','KT','KK','TTT','KTT','KKT','KKK','TTTT','KTTT','KKTT','KKKT','KKKK'];
// Dynamic block allocation: bounded backtracking over feasible per-block combination counts.
// Exact stage totals, per-block F counts and T targets are hard constraints; the local
// deviation score orders search and a seeded tie order is used. No precomputed block plan.
function dynamicCombos(fSets,quota,targets,r,limit=100000){
 const needs=fSets.map(f=>Array.from({length:5},(_,n)=>f.reduce((s,cs)=>s+(cs[n-1]||0),0)));
 const slots=Array.from({length:5},(_,b)=>Array.from({length:5},(_,n)=>rep(0,needs[b][n])));
 const make=()=>{for(let n=1;n<=4;n++){const pool=sh(expand(tkNames.map((_,i)=>i),quota).filter(i=>tkNames[i].length===n),r);for(let b=0;b<5;b++)slots[b][n]=pool.splice(0,needs[b][n]);}};
 const total=b=>slots[b].flat().reduce((s,i)=>s+cnt(tkNames[i],'T'),0);
 let nodes=0, solved=false;
 // Swap combination labels across equal fraction-count slots, selecting changes
 // that reduce distance from the exact per-block T targets. Random restarts are bounded.
 for(let attempt=0;attempt<100&&!solved;attempt++){
  make();let d=targets.map((t,b)=>total(b)-t);
  for(let i=0;i<200;i++){
   if(d.every(x=>!x)){solved=true;break;}
   let best=null,bestDelta=0;
   for(let a=0;a<5;a++)for(let b=a+1;b<5;b++)if(d[a]!==d[b]){
    for(let n=1;n<=4;n++)for(let x=0;x<slots[a][n].length;x++)for(let y=0;y<slots[b][n].length;y++){
     if(++nodes>limit)throw Error('配置探索上限');
     const change=cnt(tkNames[slots[b][n][y]],'T')-cnt(tkNames[slots[a][n][x]],'T');
     const improvement=Math.abs(d[a])+Math.abs(d[b])-Math.abs(d[a]+change)-Math.abs(d[b]-change);
     if(improvement>bestDelta||improvement===bestDelta&&improvement>0&&r()<0.25){best=[a,b,n,x,y,change];bestDelta=improvement;}
    }
   }
   if(!best)break;
   const [a,b,n,x,y,c]=best;[slots[a][n][x],slots[b][n][y]]=[slots[b][n][y],slots[a][n][x]];d[a]+=c;d[b]-=c;
  }
 }
 if(!solved)throw Error('T/K組合せ割当失敗');
 // Two coordinated swaps preserve both T totals and F-category totals.
 // Improve stage-average combination deviation with exact feasible moves.
 const counts=()=>slots.map(ls=>{const cs=rep(0,14);ls.flat().forEach(i=>cs[i]++);return cs;});
 const score=()=>counts().flatMap(cs=>cs.map((c,i)=>Math.abs(c*5-quota[i]))).reduce((a,b)=>a+b,0);
 let value=score();
 for(let k=0;k<6000&&nodes<limit;k++,nodes++){
  const a=Math.floor(r()*5),b=Math.floor(r()*5);if(a===b)continue;
  const n=1+Math.floor(r()*4),m=1+Math.floor(r()*4);
  if(!slots[a][n].length||!slots[b][n].length||!slots[a][m].length||!slots[b][m].length)continue;
  const x=Math.floor(r()*slots[a][n].length),y=Math.floor(r()*slots[b][n].length),u=Math.floor(r()*slots[a][m].length),v=Math.floor(r()*slots[b][m].length);
  if(n===m&&(x===u||y===v))continue;
  const delta=(i,j)=>cnt(tkNames[j],'T')-cnt(tkNames[i],'T');
  if(delta(slots[a][n][x],slots[b][n][y])+delta(slots[a][m][u],slots[b][m][v])!==0)continue;
  const swap=()=>{[slots[a][n][x],slots[b][n][y]]=[slots[b][n][y],slots[a][n][x]];[slots[a][m][u],slots[b][m][v]]=[slots[b][m][v],slots[a][m][u]];};
  swap();const next=score();if(next<=value)value=next;else swap();
 }
 if(targets.some((t,b)=>total(b)!==t))throw Error('T/K配分不整合');
 return {counts:counts(),nodes};
}
function buildStage345(stage,r,prior,opts){
 const table=TABLES[stage],order=()=>sh([0,1,2,3,4],r),io=order(),so=order(),fo=order();
 const fSets=fo.map(j=>table.fractions[j]),rows=[];
 for(let b=0;b<5;b++)fillSF(rows,table.ids.map(x=>x[io[b]]),table.signs[so[b]],fSets[b],b+1,r);
 const logs={idSets:io.map(x=>x+1),signSets:so.map(x=>x+1),fractionSets:fo.map(x=>x+1)};
 logs.sign=optimize(rows,prior,'sign',r,{limit:opts.nodes});logs.if=optimize(rows,prior,'if',r,{limit:opts.nodes});
 const totals=fSets.map(f=>f.reduce((s,cs)=>s+cs.reduce((a,n,j)=>a+n*(j+1),0),0));
 const target=totals.map(x=>Math.floor(x/2)),odd=sh(target.map((_,i)=>i).filter(i=>totals[i]%2),r);
 const T=table.tk.reduce((n,x,i)=>n+x*cnt(tkNames[i],'T'),0);
 const up=T-target.reduce((a,b)=>a+b,0);for(let i=0;i<up;i++)target[odd[i]]++;
 const {counts,nodes}=dynamicCombos(fSets,table.tk,target,r);logs.combo={nodes,targets:target,counts};
 for(let b=0;b<5;b++)fillTK(rows.filter(x=>x.block===b+1),Object.fromEntries(tkNames.map((s,i)=>[s,counts[b][i]])),r);
 logs.tk=optimize(rows,prior,'tk',r,{limit:opts.nodes});
 const result=indexRows(Array.from({length:5},(_,i)=>sh(rows.filter(x=>x.block===i+1),r)),stage);
 if(opts.trace)Object.assign(opts.trace,logs);return result;
}
function generatePlacement(stage,rng,priorRows=[],options={}){
 if(typeof rng!=='function')throw Error('配置乱数が必要です');
 if(stage===1)return buildStage1(rng);
 if(stage===2)return buildStage2(rng,options);
 if(stage>=3&&stage<=5)return buildStage345(stage,rng,priorRows,options);
 throw Error('教材ステージ範囲外');
}

return {improvePlacementObjective:improvePlacementObjective,generatePlacement:generatePlacement};})();
modules['numeric']=(function(){
// 112204 numeric selection; finite DP + seeded candidate sampling.
const {selectExact,WorkBudget,SearchLimit,candidate:commonCandidate,pool:commonPool,key:commonKey}=modules['common'];
const {solveExactContext}=modules['shortage-search'];
const OPS=['M','D','MM','MD','DM','DD','MMM','MMD','MDM','DMM','MDD','DMD','DDM','DDD'];
const poolCache=new Map();
const gcd=(a,b)=>{a=Math.abs(a);b=Math.abs(b);while(b){[a,b]=[b,a%b]}return a};
function rngFrom(seed){
  let a=2166136261;for(const c of String(seed)){a=Math.imul(a^c.charCodeAt(0),16777619)}
  return ()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^(a>>>15),1|a);t^=t+Math.imul(t^(t>>>7),61|t);return ((t^(t>>>14))>>>0)/4294967296};
}
const pick=(x,r)=>x[Math.floor(r()*x.length)];
function shuffle(a,r){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function canonicalKey(id,vals){return commonKey(id,vals)}
function evaluate(row,raw){
  const vals=raw.map(([n,d],i)=>[Math.abs(n)*(row.signs[i]==='-'?-1:1),d]);
  return commonCandidate(row.id,vals,30);
}
function pool(t,L){const key=t+L;if(!poolCache.has(key))poolCache.set(key,commonPool(t,L));return poolCache.get(key)}
const pair=q=>q[3]*2+q[2];
const pos=r=>[...r.signs].filter(s=>s==='-').length%2===0;
const fixedRed=r=>r.red===0||r.red===1?r.red:null;
const sample=(row,r,draws,max)=>{const ps=[...row.types].map(t=>pool(t,max)),out=new Map();
  for(let j=0;j<draws;j++){const q=evaluate(row,ps.map(p=>pick(p,r)));if(q&&(fixedRed(row)===null||q[2]===fixedRed(row)))out.set(q[4],q)}
  return [...out.values()]
};
const countArrays=()=>Array.from({length:3},()=>new Int32Array(31));
function add(q,c){for(const [n,d] of q[1]){if(d===1)c[0][Math.abs(n)]++;else{c[1][Math.abs(n)]++;c[2][d]++}}}
function components(q,max){return q[1].reduce((n,[a,d])=>n+Number(Math.abs(a)>max)+Number(d>max),0)}
function scoreRange(cs,lo,hi){let z=0;for(let j=0;j<3;j++){const start=Math.max(lo,j===2?2:1),k=hi-start+1;let n=0,s=0;for(let i=start;i<=hi;i++){const c=cs[j][i];n+=c;s+=c*c}z+=n?k*s/n/n-1:0}return z/3}
function frequencyScore(cs,base,extended){return [scoreRange(cs,1,base),scoreRange(cs,base+1,extended)]}
function frequencyAfter(q,cs,base,ext,stage){const next=cs.map(c=>c.slice());add(q,next);return stage===1?[scoreRange(next,1,components(q,base)||cs.some(c=>c.slice(base+1).some(x=>x))?ext:base)]:frequencyScore(next,base,ext)}
const compare=(a,b)=>{for(let i=0;i<a.length;i++){if(a[i]!==b[i])return a[i]-b[i]}return 0};
const tierOf=(q,prior,max)=>components(q,max)?2:Number(prior.has(q[4]));
const defaultQuotas=stage=>stage===1?[[[4,8,8],14],[[4,8,8],14],[[2,4,4],7],[[8,16,16],28],[[2,4,4],7]]:stage===2?[[[6,12,12],22],[[6,12,12],23],[[2,4,4],8],[[6,12,12],27]]:Array.from({length:5},()=>[[4,8,8],stage===3?17:stage===4?19:20]);
function suffix(rows,opts,positiveQuota){
  const memo=new Map();
  function ok(i,k,red,p){
    if(k.some(x=>x<0)||red<0||red>k.reduce((a,b)=>a+b,0)||p&&p.some((x,j)=>x<0||x>k[j]))return false;
    if(i===rows.length)return !k.some(x=>x)&&red===0&&(!p||!p.some(x=>x));
    const m=i+'|'+k+'|'+red+'|'+(p||'');if(memo.has(m))return memo.get(m);
    for(const code of opts[i]){
      const kind=code>>1,z=code&1,n=k.slice(),np=p&&p.slice();n[kind]--;if(np&&pos(rows[i]))np[kind]--;
      if(ok(i+1,n,red-z,np)){memo.set(m,true);return true}
    }
    memo.set(m,false);return false;
  }
  return ok;
}
function allocate(blocks,opts,quotas,global,r){
  if(!global){
    return blocks.every((b,i)=>suffix(b,opts[i])(0,quotas[i][0],quotas[i][1],null))?blocks.map(()=>null):null
  }
  const poss=blocks.map((rows,bi)=>{
    const [k,z]=quotas[bi],n=rows.filter(pos).length,ok=suffix(rows,opts[bi]),a=[];
    for(let i=0;i<=k[0];i++)for(let j=0;j<=k[1];j++){const l=n-i-j;if(l>=0&&l<=k[2]&&ok(0,k,z,[i,j,l]))a.push([i,j,l])}
    return a;
  });
  const memo=new Map();function can(i,p){
    if(p.some(x=>x<0))return false;if(i===poss.length)return !p.some(x=>x);
    const m=i+'|'+p;if(memo.has(m))return memo.get(m);
    const yes=poss[i].some(q=>can(i+1,p.map((x,j)=>x-q[j])));memo.set(m,yes);return yes;
  }
  if(!can(0,global))return null;
  let rem=global.slice();return poss.map((a,i)=>{const q=pick(a.filter(q=>can(i+1,rem.map((x,j)=>x-q[j]))),r);rem=rem.map((x,j)=>x-q[j]);return q});
}
function selectSample(rows,opts){
  const {stage,base,ext,prior,r,draws,tier=0,fixed=new Map(),overrides=new Map(),exactSelect,budget}=opts;
  const blockIds=[...new Set(rows.map(x=>x.block))].sort((a,b)=>a-b);
  const blocks=blockIds.map(b=>rows.filter(x=>x.block===b));
  const quotas=opts.quotas;
  const fixedKeys=new Set([...fixed.values()].map(q=>q[4])),pools=new Map(),events={draws:0,exact:0};
  for(const row of rows){
    let candidates;if(fixed.has(row.index))candidates=[fixed.get(row.index)];
    else if(overrides.has(row.index))candidates=overrides.get(row.index);
    else{candidates=sample(row,r,draws,base);events.draws+=draws}
    pools.set(row.index,candidates.filter(q=>tierOf(q,prior,base)<=tier&&(fixed.has(row.index)||!fixedKeys.has(q[4]))));
  }
  const options=()=>blocks.map(b=>b.map(row=>[...new Set(pools.get(row.index).map(pair))].sort((a,b)=>a-b)));
  let choices=options(),assigned=allocate(blocks,choices,quotas,opts.global,r);
  // An exact supplement checks missing reduction/result categories, not just random misses.
  if(!assigned&&opts.supplement&&exactSelect){
    for(const row of rows){
      if(!opts.affected.has(row.index)||fixed.has(row.index))continue;
      const have=new Set(pools.get(row.index).map(pair)),qts=quotas[blockIds.indexOf(row.block)];
      for(let code=0;code<6;code++){
        const k=code>>1,z=code&1;
        if(have.has(code)||!qts[0][k]||(fixedRed(row)!==null&&fixedRed(row)!==z))continue;
        const q=exactSelect(row,[code],{prior,used:fixedKeys,counts:countArrays(),base,ext,tier,rng:r,budget,stage});
        if(q){pools.get(row.index).push(q);events.exact++}
      }
    }
    choices=options();assigned=allocate(blocks,choices,quotas,opts.global,r);
  }
  if(!assigned)return {failure:{index:rows.find(x=>!pools.get(x.index).length)?.index??rows[0].index,pools,partial:new Map(),proof:!!opts.supplement&&opts.affected.size===rows.length},events};
  const used=new Set(),counts=countArrays(),out=new Map();
  for(let bi=0;bi<blocks.length;bi++){
    const rs=blocks[bi],ok=suffix(rs,choices[bi]),k=quotas[bi][0].slice(),p=assigned[bi]?.slice()??null;let red=quotas[bi][1];
    for(let i=0;i<rs.length;i++){
      const row=rs[i],allowed=[];
      for(const code of tier>0?[0,1,2,3,4,5].filter(c=>fixedRed(row)===null||(c&1)===fixedRed(row)):choices[bi][i]){const z=code&1,j=code>>1,n=k.slice(),pp=p&&p.slice();n[j]--;if(pp&&pos(row))pp[j]--;if(ok(i+1,n,red-z,pp))allowed.push(code)}
      let candidates=pools.get(row.index).filter(q=>allowed.includes(pair(q))&&!used.has(q[4]));let proved=false;
      if((!candidates.length||tier>0&&candidates.every(q=>tierOf(q,prior,base)>0))&&exactSelect&&!fixed.has(row.index)){
        const q=exactSelect(row,allowed,{prior,used:new Set([...used,...fixedKeys]),counts,base,ext,tier,rng:r,budget,stage});
        if(q){candidates=[q];events.exact++}else{candidates=[];proved=true;}
      }
      if(!candidates.length)return {failure:{index:row.index,pools,partial:out,proof:proved},events};
      const rank=q=>[tierOf(q,prior,base),...(stage===1?[]:[components(q,base)]),...(opts.balance===false?[]:frequencyAfter(q,counts,base,ext,stage))];
      let winner=null,best=null;
      for(const q of shuffle(candidates,r)){const score=rank(q);if(!best||compare(score,best)<0){winner=q;best=score}}
      out.set(row.index,winner);used.add(winner[4]);add(winner,counts);
      const code=pair(winner);k[code>>1]--;red-=code&1;if(p&&pos(row))p[code>>1]--;
    }
  }
  return {rows,questions:rows.map(row=>out.get(row.index)),events,score:frequencyScore(counts,base,ext)};
}
function exactRow(row,allowed,{prior,used,counts,base,ext,tier,rng,budget,stage,balance=true}){
  if(!allowed.length)return null;
  const maps=counts.map(c=>new Map(Array.from(c.entries()).filter(([,v])=>v)));
  const call=new WorkBudget(tier===2?12_000_000:2_000_000,budget);
  try{return selectExact(row.id,row.types,row.signs,allowed.map(code=>[code&1,code>>1]),prior,used,maps,rng,{base,max:ext,maxTier:tier,budget:call,balance,stage,baseCap:2_000_000,expandedCap:10_000_000});}finally{if(call.truncated&&budget)budget.truncated=true;}
}
function buildNumeric(rows,{stage,seed=1,priorKeys=[],planner=null,rng=null,quotaOverride=null,balance=true,exactSelect=exactRow,budget=null,testFixture=null,immutable=null,exactContext=solveExactContext}={}){
  const base=stage>=4?20:9,ext=stage>=4?30:20,prior=new Set([...priorKeys].map(k=>typeof k==='string'?k:JSON.stringify(k)));
  const quotas=quotaOverride??defaultQuotas(stage),global=stage>=3?[10,20,20]:null,draws=stage===1?240:300,r=rng??rngFrom(seed);
  budget=budget??new WorkBudget(50_000_000);const cfg={stage,base,ext,prior,r,draws,quotas,global,balance,exactSelect,budget},trace=[];
  if(immutable!==null){
    return selectProvenContext(rows,{stage,seed,prior,base,ext,quotas,global,balance,budget,exactSelect,exactContext,fixed:immutable});
  }
  const initial=testFixture?{failure:testFixture.failure,events:{draws:0,exact:0}}:selectSample(rows,cfg);let result=initial, certifiedContext=null;
  if(initial.failure){
    const original=initial.failure,limits=stage<=2?[1,10,1,1]:[1,3,3,3];
    const proven=new Map();
    const blocked=rows.find(x=>x.index===original.index)?.block??rows[0].block;
    const tiers=[0]; // Higher layers require exhaustive actual-scope proof; not inferred from finite placement retries.
    outer:for(const tier of tiers){
      let hitLimit=false;
      for(let scope=0;scope<4;scope++)for(let attempt=0;attempt<limits[scope];attempt++){
        // The final counted fresh-stage attempt may prove the original
        // completed-prefix context. It consumes this existing attempt;
        // there is no uncounted second tier-0 proof after the cap.
        if(scope===3&&attempt===limits[scope]-1&&!testFixture?.suppressConditional&&!hitLimit&&!budget.truncated&&original.partial instanceof Map){
          const fixed=original.partial;
          const exact=exactContext(rows,{stage,base,ext,prior,fixed,quotas,global,tier:0,rng:rngFrom(seed+':final-fresh-proof'),budget,balance});
          trace.push({tier,scope,attempt:attempt+1,success:exact.status==='success',limit:exact.status==='limit',exactExhaustion:exact.status==='exhausted',proof:exact.proof,transition:'pin-valid-completed-context',fixedRows:fixed.size,nodes:exact.nodes??null,exactPairs:exact.examined??null});
          if(exact.status==='success'){
            const counts=countArrays();for(const q of exact.questions)add(q,counts);
            result={rows,questions:exact.questions,events:{draws:0,exact:rows.length-fixed.size},score:frequencyScore(counts,base,ext)};break outer;
          }
          if(exact.status==='exhausted'&&!budget.truncated)certifiedContext={fixed,proof:exact.proof};
          if(exact.status==='limit')hitLimit=true;
          continue;
        }
        let rr=rows;
        const affected=new Set(rows.filter(x=>scope===0?x.index===original.index:scope===1?x.block===blocked:scope===2?Math.abs(x.block-blocked)<=1:true).map(x=>x.index));
        if(scope===3&&attempt>0&&planner)rr=planner(rngFrom(seed+':replan:'+tier+':'+attempt),attempt);
        else if(stage>=3&&scope>0&&attempt>0){
          // Re-pair sign placements only within same ID and block; this
          // preserves all separate signed/ITK placement marginals.
          rr=rows.map(x=>({...x}));const groups=new Map();
          for(const x of rr)if(affected.has(x.index)){const k=x.block+':'+x.id;if(!groups.has(k))groups.set(k,[]);groups.get(k).push(x)}
          const localRng=rngFrom(seed+':local:'+scope+':'+attempt);
          for(const xs of groups.values()){const sg=shuffle(xs.map(x=>x.signs),localRng);xs.forEach((x,j)=>x.signs=sg[j])}
        }
        if(testFixture&&(testFixture.allowScope!==scope||testFixture.allowAttempt!==undefined&&testFixture.allowAttempt!==attempt)){trace.push({tier,scope,attempt:attempt+1,success:false,injected:true});continue}
        const fixed=new Map([...original.partial].filter(([i])=>!affected.has(i))),overrides=new Map([...original.pools].filter(([i])=>!affected.has(i)));
        const scopeKey=JSON.stringify([rr.map(x=>[x.index,x.block,x.id,x.signs,x.types,x.red]),[...fixed].map(([i,q])=>[i,q[4]])]);
        if(proven.has(scopeKey)){trace.push({tier,scope,attempt:attempt+1,success:false,exactExhaustion:true,proof:'same-conditional-context-already-exhausted'});continue}
        let test;
        try{
          test=selectSample(rr,{...cfg,tier,r:rngFrom(seed+':retry:'+tier+':'+scope+':'+attempt),draws:stage<=2?draws:draws*(attempt+1),fixed,overrides,affected,supplement:true});
          if(test.failure){
            // Exact residual CSP after sampled and row-category attempts.
            // Unassigned outside rows may still be solved; already completed
            // questions outside the affected scope remain immutable.
            const unsettledOutside=rr.filter(row=>!fixed.has(row.index)&&!affected.has(row.index)).length;
            const exact=exactContext(rr,{stage,base,ext,prior,fixed,quotas,global,tier,rng:rngFrom(seed+':exact:'+scope+':'+attempt),budget,balance});
            if(exact.status==='limit'){hitLimit=true;trace.push({tier,scope,attempt:attempt+1,success:false,limit:true,proof:exact.proof});continue}
            if(exact.status==='success'){
              const counts=countArrays();for(const q of exact.questions)add(q,counts);
              test={rows:rr,questions:exact.questions,events:{draws:test.events.draws,exact:exact.questions.length-fixed.size},score:frequencyScore(counts,base,ext)};
              trace.push({tier,scope,attempt:attempt+1,success:true,proof:exact.proof,exact:true,unsettledOutside});result=test;break outer;
            }
            if(exact.status==='exhausted'){proven.set(scopeKey,exact.proof);test.failure.proof=true}
          }
        }catch(e){if(!(e instanceof SearchLimit))throw e;hitLimit=true;trace.push({tier,scope,attempt:attempt+1,success:false,limit:true});continue}
        trace.push({tier,scope,attempt:attempt+1,success:!test.failure,exactExhaustion:!!test.failure?.proof});
        if(!test.failure){result=test;break outer}
        
      }
      // Lower tiers require actual exhaustive evidence, not sampled misses;
      // an unresolved cap anywhere prevents promoting tiers.
      if(hitLimit||budget.truncated)break;
    }
  }
  // Only a completed exact proof from a counted fresh-scope attempt may
  // enter lower tiers. Reuse that conditional proof instead of repeating it.
  if(result.failure&&certifiedContext&&!budget.truncated&&!trace.some(t=>t.limit)){
    const pinned=selectProvenContext(rows,{stage,seed,prior,base,ext,quotas,global,balance,budget,exactSelect,exactContext,fixed:certifiedContext.fixed,proofTier0:certifiedContext.proof});
    pinned.meta.trace=[...trace,...pinned.meta.trace];
    pinned.meta.proof=certifiedContext.fixed.size===rows.length-1?'conditional-final-row-after-fresh-scope-retries':'conditional-multi-row-after-fresh-scope-retries';
    return pinned;
  }
  if(result.failure){const e=Error('112204 numeric generation exhausted permitted deterministic attempts; no partial stage adopted');e.trace=trace;e.exactPairs=budget.examined;throw e;}
  return {...result,meta:{stage,seed,base,ext,trace,events:result.events,score:result.score,exactPairs:budget.examined,reuse:result.questions.filter(q=>prior.has(q[4])).length,expanded:result.questions.filter(q=>components(q,base)).length}};
}

// Exact residual CSP for multiple unresolved rows. The proof is conditional
// on the chosen layout and pinned questions. Scope enlargement is only to
// include all unresolved rows; other rows are expressly immutable.
function selectProvenContext(rows,options){
  const {fixed,stage,seed,prior,base,ext,quotas,global,balance,budget,exactContext,proofTier0=null}=options;
  if(!(fixed instanceof Map)||fixed.size>=rows.length)throw Error('invalid immutable context');
  if(fixed.size===rows.length-1)return selectImmutableContext(rows,options);
  const unresolved=rows.filter(r=>!fixed.has(r.index)),blocks=[...new Set(unresolved.map(r=>r.block))];
  const scope=blocks.length===1?1:Math.max(...blocks)-Math.min(...blocks)<=1?2:3;
  const trace=[],tiers=(stage===1?[0,2]:[0,1,2]).filter(t=>t!==0||!proofTier0);
  if(proofTier0)trace.push({scope,tier:0,skipped:true,reason:'counted-fresh-scope-proof-reused',proof:proofTier0});
  for(const tier of tiers){
    for(let s=0;s<scope;s++)trace.push({scope:s,tier,skipped:true,reason:'scope-does-not-contain-all-unresolved-rows'});
    const before=budget.examined,ex=exactContext(rows,{stage,base,ext,prior,fixed,quotas,global,tier,rng:rngFrom(seed+':context:'+tier),budget,balance});
    trace.push({scope,tier,attempt:1,success:ex.status==='success',exactExhaustion:ex.status==='exhausted',limit:ex.status==='limit',proof:ex.proof,exactPairs:budget.examined-before,nodes:ex.nodes??null,unresolved:unresolved.length});
    if(ex.status==='success'){
      const questions=ex.questions,counts=countArrays();for(const q of questions)add(q,counts);
      const score=frequencyScore(counts,base,ext),events={draws:0,exact:unresolved.length};
      return {rows,questions,events,score,meta:{stage,seed,base,ext,trace,events,score,tier,proof:'conditional-complete-finite-domain-and-assignment',exactPairs:budget.examined,reuse:questions.filter(q=>prior.has(q[4])).length,expanded:questions.filter(q=>components(q,base)).length}};
    }
    if(ex.status!=='exhausted'||budget.truncated){const e=new SearchLimit('unresolved exact residual scope');e.trace=trace;throw e;}
    for(let s=scope+1;s<4;s++)trace.push({scope:s,tier,skipped:true,reason:'all-other-rows-immutable'});
  }
  const e=Error('112204 conditional exact context exhausted; no partial stage adopted');e.trace=trace;throw e;
}

// Integrated immutable-context route. A complete exact scan of the only
// unfixed row establishes actual-scope exhaustion, not just sampled failure.
// Enlarging to block/cross/stage cannot change immutable rows, so these
// mathematically identical scopes are explicitly omitted rather than repeated.
function selectImmutableContext(rows,{stage,seed,prior,base,ext,quotas,global,balance,budget,exactSelect,fixed,proofTier0=null}){
  if(!(fixed instanceof Map)||fixed.size!==rows.length-1)throw Error('immutable context requires all except one row');
  const target=rows.find(x=>!fixed.has(x.index));
  if(!target||[...fixed.keys()].some(i=>!rows.some(r=>r.index===i)))throw Error('bad immutable context');
  const blockIds=[...new Set(rows.map(x=>x.block))].sort((a,b)=>a-b),blockIdx=blockIds.indexOf(target.block);
  const remain=quotas.map(([ks,rd])=>[ks.slice(),rd]);
  const freqs=countArrays(),used=new Set();
  for(const row of rows){
    const q=fixed.get(row.index);if(!q)continue;
    const evalQ=evaluate(row,q[1]);
    if(!evalQ||q[1].map(([n,d])=>d===1?'I':Math.abs(n)<d?'T':'K').join('')!==row.types||JSON.stringify(evalQ)!==JSON.stringify(q)||used.has(q[4])||fixedRed(row)!==null&&fixedRed(row)!==q[2])throw Error('invalid immutable question');
    used.add(q[4]);add(q,freqs);const slot=remain[blockIds.indexOf(row.block)];slot[0][q[3]]--;slot[1]-=q[2];
  }
  const [k,red]=remain[blockIdx];
  if(remain.some(([ks,rd],i)=>i!==blockIdx&&(ks.some(x=>x!==0)||rd!==0))||k.filter(x=>x===1).length!==1||k.some(x=>x!==0&&x!==1)||red!==0&&red!==1||fixedRed(target)!==null&&fixedRed(target)!==red)throw Error('immutable quota conflict');
  const kind=k.indexOf(1),trace=[],tiers=(stage===1?[0,2]:[0,1,2]).filter(t=>t!==0||!proofTier0);
  if(proofTier0)trace.push({scope:0,tier:0,skipped:true,reason:'counted-fresh-scope-proof-reused',proof:proofTier0});
  if(global&&!global.every((n,j)=>rows.reduce((sum,row)=>sum+Number(pos(row)&&(row.index===target.index?kind:fixed.get(row.index)[3])===j),0)===n))throw Error('immutable sign/kind quota conflict');
  for(const tier of tiers){
    const before=budget.examined,q=exactSelect(target,[kind*2+red],{prior,used,counts:freqs,base,ext,tier,rng:rngFrom(seed+':immutable:'+tier),budget,stage,balance});
    trace.push({scope:0,tier,attempt:1,success:!!q,exactExhaustion:!q,proof:'only-one-mutable-row-finite-domain',exactPairs:budget.examined-before});
    if(q){
      const all=new Map(fixed);all.set(target.index,q);add(q,freqs);
      const questions=rows.map(x=>all.get(x.index)),score=frequencyScore(freqs,base,ext),events={draws:0,exact:1};
      return {rows,questions,events,score,meta:{stage,seed,base,ext,trace,events,score,tier:tierOf(q,prior,base),proof:'only-one-mutable-row-finite-domain',exactPairs:budget.examined,reuse:questions.filter(q=>prior.has(q[4])).length,expanded:questions.filter(q=>components(q,base)).length}};
    }
    if(budget.truncated)throw new SearchLimit('unresolved preferred tier');
    for(let scope=1;scope<4;scope++)trace.push({scope,tier,skipped:true,reason:'immutable-context-no-additional-mutable-rows'});
  }
  const error=Error('112204 immutable-context finite domain exhausted; no partial stage adopted');error.trace=trace;throw error;
}
function repairFixedRow(rows,{fixed,...options}={}){
  return buildNumeric(rows,{...options,immutable:fixed});
}

return {OPS:OPS,gcd:gcd,rngFrom:rngFrom,canonicalKey:canonicalKey,evaluate:evaluate,pool:pool,frequencyScore:frequencyScore,exactRow:exactRow,buildNumeric:buildNumeric,repairFixedRow:repairFixedRow};})();
modules['exam']=(function(){
const {selectExact,WorkBudget,SearchLimit,allowedOperand}=modules['common'];
const {solveExactContext}=modules['shortage-search'];
// Native JS exam generator, port of the approved TTKK Python exam prototype.
// Layout enumeration is finite and lexicographic; no Python runtime or saved layouts.
const EXAM_LIMITS=Object.freeze({draws:300,base:600000,extended:2000000,total:5000000,layoutNodes:100000,current:1,multi:2,partial_layout:2,full_layout:2,regenerate:2,maxTrials:27});
const OPS=['M','D','MM','MD','DM','DD','MMM','MMD','MDM','DMM','MDD','DMD','DDM','DDD'];
const N=6, KIND=[2,2,2], POS=[1,1,1], RED=4;
const count=(s,t)=>[...s].filter(x=>x===t).length, ar=id=>OPS[id].length+1;
const zero=n=>Array(n).fill(0), cmp=(a,b)=>{for(let i=0;i<a.length;i++)if(a[i]!==b[i])return a[i]-b[i];return 0};
const pick=(a,r)=>a[Math.floor(r()*a.length)], shuffle=(a,r)=>{a=[...a];for(let i=a.length-1;i>0;i--){let j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
function rng(seed,tag=''){let h=2166136261;for(const c of String(seed)+':112204:exam:'+tag){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return ()=>{h=(h+0x6D2B79F5)|0;let t=Math.imul(h^(h>>>15),1|h);t=(t+Math.imul(t^(t>>>7),61|t))^t;return ((t^(t>>>14))>>>0)/4294967296}}
const PHASES=Object.freeze({
 early:{blocks:[3,3],negative:[[[1,1,2],[2,2,3]],[[1,2,2],[1,2,3]]],fractions:[[1,1,2],[2,2,3]],trueCounts:[5,6]},
 late:{blocks:[3,2,1],negative:[[[1,1,2],[1,2],[4]],[[1,1,2],[2,3],[2]],[[1,2,2],[1,2],[3]],[[1,2,2],[2,3],[1]]],fractions:[[1,1,2],[2,3],[3]],trueCounts:[6]}
});
function phaseConfig(examPhase='early'){if(!Object.hasOwn(PHASES,examPhase))throw Error('exam phase invalid');return PHASES[examPhase];}
function checkedIds(ids,examPhase='early'){
 phaseConfig(examPhase);
 if(!Array.isArray(ids)||ids.length!==N||!ids.every(id=>Number.isInteger(id)&&id>=0&&id<OPS.length))throw Error('exam ID composition');
 const x=ids.slice().sort((a,b)=>a-b);
 if(x[0]!==0||x[1]!==1||x[2]!==1||![2,5].includes(x.filter(id=>id===2||id===5)[0])||x.filter(id=>id===2||id===5).length!==1)throw Error('exam ID composition');
 if(examPhase==='early'){if(x.filter(id=>id===3).length!==1||x.filter(id=>id===4).length!==1)throw Error('exam ID composition');}
 else if(x.filter(id=>id===3||id===4).length!==1||x.filter(id=>id>=7&&id<=12).length!==1)throw Error('exam ID composition');
 return x;
}
function makeIds(examPhase,r){return checkedIds([0,1,1,pick([2,5],r),...(examPhase==='early'?[3,4]:[pick([3,4],r),pick([7,8,9,10,11,12],r)])],examPhase);}
const dispersion=v=>v.reduce((sum,x,i)=>sum+v.slice(i+1).reduce((s,y)=>s+Math.abs(x-y),0),0);
function bestBlock(ids,counts,chars,mode,r){
 const n=ar(ids[0]),assigned=shuffle(counts,r),values=assigned.map(k=>shuffle([...Array(k).fill(chars[1]),...Array(n-k).fill(chars[0])],r).join(''));
 return {values,metric:[],nodes:ids.length};
}
const tkLayoutCache=new Map();
function bestTK(rows,r,trueCount){
 const k=JSON.stringify([trueCount,rows.map(x=>[x.id,x.types])]);let saved=tkLayoutCache.get(k);
 if(saved)return {values:pick(saved.ties,r),metric:saved.metric,nodes:saved.nodes};
 const fs=[];for(let i=0;i<rows.length;i++)for(let j=0;j<rows[i].types.length;j++)if(rows[i].types[j]==='F')fs.push([i,j]);
 if(![11,12].includes(rows.reduce((n,x)=>n+x.types.length-count(x.types,'I'),0)))throw Error('exam fraction count');
 const starts={2:0,3:2,4:5},weights=rows.map(x=>Math.round(10000/(x.types.length-count(x.types,'I')))),d=zero(6),pos=zero(9);
 let fixedT=0,fixedDiv=0;for(let j=0;j<rows.length;j++)for(let l=0;l<rows[j].types.length;l++){const ch=rows[j].types[l];if(ch!=='T'&&ch!=='K')continue;const v=ch==='T'?1:-1;fixedT+=Number(ch==='T');d[j]+=v;pos[starts[ar(rows[j].id)]+l]+=v;if(l&&OPS[rows[j].id][l-1]==='D')fixedDiv+=v;}
 const goal=trueCount-fixedT;let nodes=0,best=null,ties=[],choice=zero(fs.length);
 function walk(i,t,div){
  if(++nodes>EXAM_LIMITS.layoutNodes)throw Error('exam TK layout cap');
  if(t>goal||t+fs.length-i<goal)return;
  if(i===fs.length){const rank=[d.reduce((a,x,j)=>a+Math.abs(x)*weights[j],0),Math.abs(div),pos.reduce((a,x)=>a+Math.abs(x),0)],c=best?cmp(rank,best):-1;if(c<=0){const vals=rows.map(x=>x.types.split(''));fs.forEach(([j,l],k)=>vals[j][l]=choice[k]?'T':'K');const v=vals.map(x=>x.join(''));if(c<0){best=rank;ties=[v];}else ties.push(v);}return;}
  const [j,l]=fs[i],p=starts[ar(rows[j].id)]+l,isDiv=l&&OPS[rows[j].id][l-1]==='D';
  for(let z=0;z<=1;z++){choice[i]=z;const v=z?1:-1;d[j]+=v;pos[p]+=v;walk(i+1,t+z,div+(isDiv?v:0));d[j]-=v;pos[p]-=v;}
 }
 walk(0,0,fixedDiv);if(!ties.length)throw Error('exam TK infeasible');
 saved={ties,metric:best,nodes};tkLayoutCache.set(k,saved);if(tkLayoutCache.size>64)tkLayoutCache.delete(tkLayoutCache.keys().next().value);
 return {values:pick(ties,r),metric:best,nodes};
}
function generateExamLayout(seed,{attempt=0,fixedIds=null,examPhase='early',negativeDistribution=null,trueCount=null}={}){
 const config=phaseConfig(examPhase),r=rng(seed,'layout:'+attempt),ids=fixedIds?checkedIds(fixedIds,examPhase):makeIds(examPhase,r);
 const distribution=negativeDistribution??(1+Math.floor(r()*config.negative.length)),neg=config.negative[distribution-1];
 if(!Number.isInteger(distribution)||!neg)throw Error('exam negative distribution');
 trueCount=trueCount??pick(config.trueCounts,r);if(!config.trueCounts.includes(trueCount))throw Error('exam trueCount');
 const rows=[],sign=[],ifMetric=[];let nodes=0,offset=0;
 for(let b=0;b<config.blocks.length;b++){
  const size=config.blocks[b],pair=ids.slice(offset,offset+size),sg=bestBlock(pair,neg[b],'+-','sign',r),fx=bestBlock(pair,config.fractions[b],'IF','if',r),red=b===0?shuffle([0,0,1],r):Array(size).fill(1);
  offset+=size;nodes+=sg.nodes+fx.nodes;sign.push(sg.metric);ifMetric.push(fx.metric);
  for(let j=0;j<size;j++)rows.push({block:b+1,index:rows.length+1,id:pair[j],signs:sg.values[j],types:fx.values[j],red:red[j]});
 }
 const tk=bestTK(rows,r,trueCount);rows.forEach((row,i)=>row.types=tk.values[i]);
 return {rows,trace:{ids:[...ids],examPhase,negativeDistribution:distribution,signReversed:neg[0].filter(n=>n%2===0).length===2,trueCount,sign,if:ifMetric,tk:tk.metric,layoutNodes:nodes,tkNodes:tk.nodes}};
}
const gcd=(a,b)=>{a=Math.abs(a);b=Math.abs(b);while(b){[a,b]=[b,a%b]}return a};
const poolCache=new Map();
function pool(t,L=9){const k=t+L;if(poolCache.has(k))return poolCache.get(k);let p=[];for(let n=1;n<=L;n++)for(let d=1;d<=L;d++)if(gcd(n,d)===1&&(t==='I'?d===1:t==='T'?n<d:d>1&&n>d))p.push([n,d]);poolCache.set(k,p);return p}
const sortPair=(a,b)=>a[0]-b[0]||a[1]-b[1];
function examCandidate(row,raw){
 const vals=raw.map(([n,d],i)=>[row.signs[i]==='-'?-n:n,d]);let a=1,b=1,m=[],v=[];
 for(let i=0;i<vals.length;i++){const [n,d]=vals[i];if(!allowedOperand(row.id,i,n,d))return null;if(i&&OPS[row.id][i-1]==='D'){a*=d;b*=n;v.push(vals[i]);}else{a*=n;b*=d;m.push(vals[i]);}}
 const g=gcd(a,b),aa=Math.abs(a)/g,bb=Math.abs(b)/g;if(Math.max(aa,bb)>99)return null;
 return [row.id,vals,Number(g>1),bb===1?0:aa<bb?1:2,JSON.stringify([m.sort(sortPair),v.sort(sortPair)])];
}
const keyOf=q=>q[4],expCount=q=>q[1].reduce((s,[n,d])=>s+Number(Math.abs(n)>9)+Number(d>9),0),tierOf=(q,prior)=>expCount(q)?2:prior.has(keyOf(q))?1:0;
const positive=row=>count(row.signs,'-')%2===0, pair=q=>q[3]*2+q[2];
function sample(row,r,draws){const pools=[...row.types].map(t=>pool(t)),found=new Map();for(let i=0;i<draws;i++){const q=examCandidate(row,pools.map(p=>pick(p,r)));if(q&&(row.red===undefined||q[2]===row.red))found.set(keyOf(q),q)}return [...found.values()]}
function increment(q,cs,delta=1){for(let [n,d] of q[1]){n=Math.abs(n);if(d===1)cs[0][n]+=delta;else{cs[1][n]+=delta;cs[2][d]+=delta;}}}
function score(cs){return [[1,9],[10,20]].map(([lo,hi])=>cs.reduce((s,ct,j)=>{let start=Math.max(lo,j===2?2:1),N=0,sq=0;for(let i=start;i<=hi;i++){N+=ct[i];sq+=ct[i]*ct[i]}return s+(N?(hi-start+1)*sq/(N*N)-1:0)},0)/3)}
function suffix(rows,opts){const memo=new Map();function ok(i,k,red,p){if(Math.min(...k,red,...p)<0||red>k[0]+k[1]+k[2]||p.some((a,j)=>a>k[j]))return false;if(i===rows.length)return ![...k,red,...p].some(Boolean);const key=[i,...k,red,...p].join(',');if(memo.has(key))return memo.get(key);let result=false;for(let z of opts[i]){let kind=z>>1,re=z&1,kk=[...k],pp=[...p];kk[kind]--;if(positive(rows[i]))pp[kind]--;if(ok(i+1,kk,red-re,pp)){result=true;break;}}memo.set(key,result);return result;}return ok}
function select(rows,prior,seed,draws,balance,{overrides=new Map(),fixed=new Map(),tier=0,failure={},ledger=new WorkBudget(EXAM_LIMITS.total)}={}){
 const r=rng(seed,'numeric'),reserved=new Set([...fixed.values()].map(keyOf)),pools=rows.map(row=>(fixed.has(row.index)?[fixed.get(row.index)]:overrides.has(row.index)?overrides.get(row.index):sample(row,r,draws)).filter(q=>tierOf(q,prior)<=tier&&(row.red===undefined||q[2]===row.red)&&(fixed.has(row.index)||!reserved.has(keyOf(q)))));
 failure.pools=new Map(rows.map((row,i)=>[row.index,pools[i]]));failure.partial=new Map();failure.index=rows.find((_,i)=>!pools[i].length)?.index??rows[0].index;
 const opts=pools.map(p=>[...new Set(p.map(pair))].sort((a,b)=>a-b)),ok=suffix(rows,opts);if(!ok(0,KIND.slice(),RED,POS.slice()))return null;
 let k=KIND.slice(),red=RED,pos=POS.slice(),out=[],used=new Set(),cs=[zero(21),zero(21),zero(21)];
 for(let i=0;i<rows.length;i++){let row=rows[i],permitted=new Set();for(let z of opts[i]){const kind=z>>1,re=z&1,kk=[...k],pp=[...pos];kk[kind]--;if(positive(row))pp[kind]--;if(ok(i+1,kk,red-re,pp))permitted.add(z);}
  let options=pools[i].filter(q=>permitted.has(pair(q))&&!used.has(keyOf(q)));
  if(!options.length&&!fixed.has(row.index)&&permitted.size){
   const req=[...permitted].map(z=>[z&1,z>>1]),budget=new WorkBudget(Math.min(tier===2?EXAM_LIMITS.base+EXAM_LIMITS.extended:EXAM_LIMITS.base,ledger.remaining),ledger);
   if(!budget.remaining)throw new SearchLimit('exam total cap');
   const q=selectExact(row.id,row.types,row.signs,req,prior,new Set([...used,...reserved]),cs.map(ct=>new Map(ct.map((v,i)=>[i,v]).filter(([i,v])=>v))),r,{base:9,max:20,maxTier:tier,budget,balance,stage:'exam',baseCap:EXAM_LIMITS.base,expandedCap:EXAM_LIMITS.extended});
   if(q)options=[q];
  }
  if(!options.length){failure.index=row.index;return null;}
  let best=null,bscore=null;for(const q of shuffle(options,r)){const prefix=[tierOf(q,prior),expCount(q),Number(prior.has(keyOf(q)))];let rank=prefix;if(balance){increment(q,cs);rank=[...prefix,...score(cs)];increment(q,cs,-1)}if(!bscore||cmp(rank,bscore)<0){best=q;bscore=rank}}
  out.push(best);used.add(keyOf(best));increment(best,cs);failure.partial.set(row.index,best);const kind=best[3];k[kind]--;red-=best[2];if(positive(row))pos[kind]--;
 }
 return {rows,questions:out,score:score(cs)};
}
// Exact conditional repair: nine fixed questions determine the last kind/red/positive quota.
// Expansion only after a fully exhausted preferred base tier in this exact row search.
function exactExamCurrent(rows,prior,seed,target,others,ledger=new WorkBudget(EXAM_LIMITS.total),balance=true,maxTier=2){
 if(others.size!==N-1||!rows.some(r=>r.index===target)||others.has(target))return null;
 const row=rows.find(r=>r.index===target),k=KIND.slice(),p=POS.slice(),cs=[zero(21),zero(21),zero(21)];let red=RED;
 for(const r of rows){if(r.index===target)continue;const q=others.get(r.index);if(!q)return null;k[q[3]]--;red-=q[2];if(positive(r))p[q[3]]--;increment(q,cs);}
 if(k.slice().sort().join(',')!=='0,0,1'||![0,1].includes(red)||(row.red!==undefined&&row.red!==red))return null;const kind=k.indexOf(1);
 if(p.some((v,i)=>v!==Number(positive(row)&&i===kind)))return null;
 const budget=new WorkBudget(Math.min(EXAM_LIMITS.base+EXAM_LIMITS.extended,ledger.remaining),ledger);
 if(!budget.remaining)throw new SearchLimit('exam total cap');
 const q=selectExact(row.id,row.types,row.signs,[[red,kind]],prior,new Set([...others.values()].map(keyOf)),cs.map(ct=>new Map(ct.map((v,i)=>[i,v]).filter(([i,v])=>v))),rng(seed,'exact-current'),{base:9,max:20,maxTier,budget,balance,stage:'exam',baseCap:EXAM_LIMITS.base,expandedCap:EXAM_LIMITS.extended});
 if(!q)return null;
 const fixed=new Map(others);fixed.set(target,q);return select(rows,prior,seed,300,balance,{fixed,tier:maxTier,ledger});
}
// Exact tier controller over deterministically selected repair contexts. A proof
// belongs to its exact (rows,fixed) context, not to unknown possible layouts.
// Ineligible scopes hold unresolved outside rows and cannot be silently widened.
function solveExamRepairContexts(contexts,prior,seed,{ledger=new WorkBudget(EXAM_LIMITS.total),balance=true,trace=[],startTrials=0,maxAttempts=EXAM_LIMITS.maxTrials}={}){
 const slots={current:1,multi:2,partial_layout:2,full_layout:2,regenerate:2};
 if(!Array.isArray(contexts)||!Number.isInteger(maxAttempts)||maxAttempts<0||maxAttempts>EXAM_LIMITS.maxTrials||!Number.isInteger(startTrials)||startTrials<0||startTrials>maxAttempts)throw Error('exam trial cap');
 const scopeKeys=new Set();
 for(const c of contexts){if(!Object.hasOwn(slots,c.scope)||!Number.isInteger(c.attempt)||c.attempt<1||c.attempt>slots[c.scope]||scopeKeys.has(c.scope+':'+c.attempt))throw Error('invalid exam repair scope slot');scopeKeys.add(c.scope+':'+c.attempt);}
 const eligible=contexts.filter(c=>c.eligible!==false),proofs=new Map();
 let retries=startTrials;
 if(!eligible.length)return {result:null,retries,trace,status:'unresolved'};
 for(let tier=0;tier<=2;tier++){
  let exhausted=0;
  for(const [i,c] of eligible.entries()){
   if(tier>0&&proofs.get(i)!==tier-1)continue;
   // Tier0 sample trial already counted by generateExam; exact search is part of that same trial.
   const existing=tier===0&&c.traceEntry;
   if(!existing){if(retries>=maxAttempts)return {result:null,retries,trace,status:'trialLimit'};retries++;}
   const entry=existing||{scope:c.scope,attempt:c.attempt,tier};if(!existing)trace.push(entry);
   if(!ledger.remaining){Object.assign(entry,{status:'limit',proof:'not-exhausted',detail:'exam cumulative cap'});return {result:null,retries,trace,status:'limit'};}
   const exact=solveExactContext(c.rows.map(row=>({...row,block:1})),{stage:'exam',base:9,ext:20,prior,fixed:c.fixed,quotas:[[KIND.slice(),RED]],global:POS.slice(),tier,rng:rng(seed,'proof:'+tier+':'+i),budget:ledger,baseCap:EXAM_LIMITS.base,expandedCap:EXAM_LIMITS.extended,balance});
   Object.assign(entry,{status:exact.status,proof:exact.proof,nodes:exact.nodes,examined:exact.examined,fixedRows:c.fixed.size});
   if(exact.status==='success'){
    const cs=[zero(21),zero(21),zero(21)];for(const q of exact.questions)increment(q,cs);
    return {result:{rows:c.rows,questions:exact.questions,score:score(cs),layout:c.layout},retries,trace,status:'success'};
   }
   if(exact.status==='limit')return {result:null,retries,trace,status:'limit'};
   if(exact.status!=='exhausted')return {result:null,retries,trace,status:'unresolved'};
   proofs.set(i,tier);exhausted++;
  }
  // No lower tier follows an unresolved candidate-pool miss or incomplete proof.
  if(exhausted!==eligible.length)return {result:null,retries,trace,status:'unresolved'};
 }
 return {result:null,retries,trace,status:'exhausted'};
}
function validateExamResult(result,examPhase,layoutTrace){
 const config=phaseConfig(examPhase),negDistribution=config.negative[layoutTrace.negativeDistribution-1];
 const {rows,questions}=result;if(rows.length!==N||questions.length!==N||new Set(questions.map(keyOf)).size!==N)throw Error('exam incomplete/duplicate');
 checkedIds(rows.map(r=>r.id),examPhase);
 const kind=zero(3),pos=zero(3);let red=0,neg=0,ints=0,t=0,k=0;
 for(let i=0;i<N;i++){
  const row=rows[i],q=questions[i];if(!Array.isArray(q[1])||q[1].length!==ar(row.id)||q[1].some(([n,d],j)=>!Number.isInteger(n)||!Number.isInteger(d)||!n||Math.abs(n)>20||d<1||d>20||gcd(n,d)!==1||!allowedOperand(row.id,j,n,d)))throw Error('exam operand constraint');const actual=examCandidate(row,q[1].map(([n,d])=>[Math.abs(n),d]));
  if(!actual||JSON.stringify(actual)!==JSON.stringify(q)||row.red!==q[2]||row.types!==q[1].map(([n,d])=>d===1?'I':Math.abs(n)<d?'T':'K').join('')||row.signs!==q[1].map(([n])=>n<0?'-':'+').join('')||ar(row.id)!==row.block+1)throw Error('exam row invalid');
  kind[q[3]]++;if(positive(row))pos[q[3]]++;red+=q[2];neg+=count(row.signs,'-');ints+=count(row.types,'I');t+=count(row.types,'T');k+=count(row.types,'K');
 }
 for(let b=1;b<=config.blocks.length;b++){const rs=rows.filter(r=>r.block===b);if(rs.length!==config.blocks[b-1]||rs.map(r=>count(r.signs,'-')).sort().join(',')!==negDistribution[b-1].join(',')||rs.map(r=>r.types.length-count(r.types,'I')).sort().join(',')!==config.fractions[b-1].join(',')||rs.reduce((n,r)=>n+r.red,0)!==(b===1?1:rs.length))throw Error('exam block quota');}
 if(kind.join(',')!=='2,2,2'||pos.join(',')!=='1,1,1'||red!==4||neg!==11||ints!==4||t!==layoutTrace.trueCount||t+k!==(examPhase==='early'?11:12))throw Error('exam total quota');
}
function generateExam({seed,previousQuestionIds=[],balance=true,draws=300,maxAttempts=EXAM_LIMITS.maxTrials,forceEmptyPools=false,fixedIds=null,examPhase='early',negativeDistribution=null,trueCount=null}={}){
 if(seed===undefined)throw Error('exam seed required');
 if(!Number.isInteger(maxAttempts)||maxAttempts<0||maxAttempts>EXAM_LIMITS.maxTrials)throw Error('exam trial cap');
 const prior=new Set(previousQuestionIds.map(k=>typeof k==='string'?k:JSON.stringify(k))),start=performance.now(),layout=generateExamLayout(seed,{fixedIds,examPhase,negativeDistribution,trueCount}),trace=[],failure={},ledger=new WorkBudget(EXAM_LIMITS.total);let result=null,retries=0;try{result=select(layout.rows,prior,seed,draws,balance,{failure,ledger,overrides:forceEmptyPools?new Map(layout.rows.map(r=>[r.index,[]])):undefined});}catch(error){if(!(error instanceof SearchLimit))throw error;trace.push({scope:'initial',status:'limit',detail:String(error)})}
 const contexts=[];
 // First try the existing fresh-tier scoped samples; no candidate shortage
 // inference from finite random draws. Exact checks are deferred until necessary.
 if(!result){for(const [scope,limit] of Object.entries({current:1,multi:2,partial_layout:2,full_layout:2,regenerate:2})){for(let a=0;a<limit&&retries<maxAttempts;a++){
  retries++;const tag=seed+':repair:'+scope+':'+a,target=failure.index,j=layout.rows.findIndex(x=>x.index===target);if(j<0)throw Error('exam failure context missing target');
  let rr=layout.rows.map(x=>({...x})),lt=layout.trace,affected=new Set(scope==='current'?[target]:scope==='multi'?rr.slice(Math.max(0,j-1),j+2).map(x=>x.index):scope==='partial_layout'?rr.filter(x=>x.block===rr[j].block).map(x=>x.index):rr.map(x=>x.index));
  if(scope==='partial_layout'){
   const b=rr[j].block,swap=rr.filter(x=>x.block===b),r=rng(tag,'partial'),ids=swap.map(x=>x.id);
   const config=phaseConfig(examPhase),sg=bestBlock(ids,config.negative[lt.negativeDistribution-1][b-1],'+-','sign',r),fx=bestBlock(ids,config.fractions[b-1],'IF','if',r),red=b===1?shuffle([0,0,1],r):Array(swap.length).fill(1);
   swap.forEach((row,i)=>{row.signs=sg.values[i];row.types=fx.values[i];row.red=red[i]});
   const tk=bestTK(rr,r,lt.trueCount);rr.forEach((row,i)=>row.types=tk.values[i]);
  }
  if(scope==='full_layout'||scope==='regenerate'){const p=generateExamLayout(tag,{attempt:a,fixedIds:scope==='full_layout'?layout.trace.ids:fixedIds,examPhase,negativeDistribution:negativeDistribution??layout.trace.negativeDistribution,trueCount:trueCount??layout.trace.trueCount});rr=p.rows;lt=p.trace;}
  const opts={fixed:new Map([...failure.partial].filter(([i])=>!affected.has(i))),overrides:new Map([...failure.pools].filter(([i])=>!affected.has(i)))};
  let entry={scope,attempt:a+1,tier:0};trace.push(entry);
  try{
   if(forceEmptyPools)opts.overrides=new Map(rr.map(r=>[r.index,[]]));
   result=scope==='current'&&opts.fixed.size===N-1&&!forceEmptyPools?exactExamCurrent(rr,prior,tag,target,opts.fixed,ledger,balance,0):select(rr,prior,tag,draws*(a+1),balance,{...opts,ledger});
   entry.status=result?'success':'sampleFailure';if(result)result.layout=lt;
  }catch(error){if(!(error instanceof SearchLimit))throw error;entry.status='limit';entry.detail=String(error);}
  // The exact context can explore only selected scope rows. Outside unresolved
  // rows retain sampled pools and do not qualify for exact widening.
  const eligible=opts.fixed.size===rr.length-affected.size;
  contexts.push({scope,attempt:a+1,rows:rr,fixed:opts.fixed,eligible,layout:lt,traceEntry:entry});
  if(result)break;
 }if(result)break;}}
 if(!result&&!forceEmptyPools&&!trace.some(t=>t.status==='limit')){
  const repair=solveExamRepairContexts(contexts,prior,seed,{ledger,balance,trace,startTrials:retries,maxAttempts});result=repair.result;retries=repair.retries;
 }
 if(!result)throw Error('exam generation failed without proof of candidate exhaustion: '+JSON.stringify(trace));
 validateExamResult(result,examPhase,result.layout||layout.trace);
 const order=phaseConfig(examPhase).blocks.flatMap((size,b,blocks)=>shuffle(Array.from({length:size},(_,i)=>i+blocks.slice(0,b).reduce((s,n)=>s+n,0)),rng(seed,'order:'+b))),questions=order.map(i=>result.questions[i]),rows=order.map((j,i)=>({...result.rows[j],index:i+1}));
 return {rows,questions,score:result.score,trace,meta:{seed,examPhase,retries,exactPairs:ledger.examined,expanded:questions.filter(q=>tierOf(q,prior)===2).length,reuse:questions.filter(q=>prior.has(keyOf(q))).length,layout:result.layout||layout.trace,milliseconds:performance.now()-start}};
}

return {EXAM_LIMITS:EXAM_LIMITS,generateExamLayout:generateExamLayout,examCandidate:examCandidate,exactExamCurrent:exactExamCurrent,solveExamRepairContexts:solveExamRepairContexts,generateExam:generateExam};})();
modules['generation-interface']=(function(){
/* Generation-only adapter. This file deliberately does not register a complete
 * MathLabMaterial: judgeInput, getForcedStage and hints belong to 9-4/9-5. */
const {generatePlacement}=modules['placement'];
const {buildNumeric}=modules['numeric'];
const {generateExam:generateExamRaw}=modules['exam'];
const {OPS,evaluate,rngFor}=modules['common'];
const settings=Object.freeze({
  materialId:'112204', materialName:'分数の乗法、除法', materialType:'calculation',
  generationVersion:2, problemSetId:'112204-main', learningStageEnd:1,
  learningClearRate:0.8, prerequisiteMaterials:Object.freeze(['112203']),
  supportsExam:true, supportsStageNavigation:true,
  examConfig:Object.freeze({questionCount:6,totalTimeSeconds:300,rowTimeSeconds:45,rowTimeoutLimit:2,rowTimeoutMode:'consecutive'})
});

const copy=x=>JSON.parse(JSON.stringify(x));
const termTex=([n,d])=>{const v=d===1?String(Math.abs(n)):'\\frac{'+Math.abs(n)+'}{'+d+'}';return n<0?'(-'+v+')':v};
const termText=([n,d])=>{const v=d===1?String(Math.abs(n)):'('+Math.abs(n)+')/('+d+')';return n<0?'(-'+v+')':v};
function questionFromTuple(tuple,number,block=null){
  if(!Array.isArray(tuple)||!Number.isInteger(tuple[0])||!Array.isArray(tuple[1]))throw Error('112204: invalid generated tuple');
  const [id,terms,red,kind,key]=tuple, v=evaluate(id,terms);
  if(!v||Number(v.reduction)!==Number(red)||v.answerType!==['I','T','K'][kind])throw Error('112204: inconsistent generated tuple');
  if(key!==undefined&&key!==v.identity)throw Error('112204: inconsistent identity');
  const ops=OPS[id].split('');
  const inverseFactors=terms.map(([n,d],i)=>i&&ops[i-1]==='D'?[Math.sign(n)*d,Math.abs(n)]:[n,d]);
  const expression=terms.map((v,i)=>(i?(ops[i-1]==='M'?'×':'÷'):'')+termText(v)).join('');
  const expressionTex=terms.map((v,i)=>(i?(ops[i-1]==='M'?' \\times ':' \\div '):'')+termTex(v)).join('');
  return {...v,problemNumber:number,block,operators:ops,inverseFactors,expression,expressionTex};
}
function getQuestionLabel(q){return typeof q?.expressionTex==='string'?q.expressionTex:'';}
function getQuestionIdentity(q){return typeof q?.identity==='string'?q.identity:'';}
function isCompatibleRound(round){return !!round&&round.generationVersion===settings.generationVersion&&round.problemSetId===settings.problemSetId&&Number.isInteger(round.roundNumber)&&round.roundNumber>=1&&round.roundNumber<=5;}
function validateQuestion(q){
  if(!q||!Array.isArray(q.terms)||typeof q.answer!=='string'||typeof q.expressionTex!=='string'||!q.expressionTex)return false;
  const v=evaluate(q.patternId,q.terms);
  return !!v&&q.terms.some(x=>x[1]>1)&&v.identity===q.identity&&v.answer===q.answer&&v.reduction===q.reduction&&v.answerType===q.answerType;
}
function pack(tuples,rows,stage){
  const count=stage===null?settings.examConfig.questionCount:100;
  if(!Array.isArray(tuples)||tuples.length!==count)throw Error('112204: incomplete question set');
  const questions={},questionOrder=[],keys=new Set();
  for(let i=0;i<count;i++){
    const number=(stage===null?0:(stage-1)*100)+i+1;
    const id=(stage===null?'e':'q')+String(number).padStart(3,'0');
    const q=questionFromTuple(tuples[i],number,rows?.[i]?.block??null);
    if(!validateQuestion(q)||keys.has(q.identity))throw Error('112204: invalid or duplicate question');
    keys.add(q.identity);questions[id]=q;questionOrder.push(id);
  }
  return {questions,questionOrder};
}
const exerciseCache=new Map();
const stageSeed=(n,p)=>JSON.stringify([settings.materialId,settings.problemSetId,settings.generationVersion,n,p]);
function computeStage(n,priorKeys,priorRows){
  const orderRng=rngFor(n,'placement');
  const rows=generatePlacement(n,orderRng,priorRows);
  const result=buildNumeric(rows,{stage:n,seed:stageSeed(n,'numbers'),priorKeys,
    planner:(rng)=>generatePlacement(n,rng,priorRows)});
  return {result,round:{generationVersion:settings.generationVersion,problemSetId:settings.problemSetId,roundNumber:n,...pack(result.questions,result.rows,n)}};
}
function ensureStages(n){
  if(!Number.isInteger(n)||n<1||n>5)throw Error('112204: roundNumber must be 1–5');
  const priorKeys=[],priorRows=[];
  for(let i=1;i<=n;i++){
    // Publish only complete stages, and never rely on membership or learning data.
    if(!exerciseCache.has(i))exerciseCache.set(i,computeStage(i,priorKeys,priorRows));
    const {round,result}=exerciseCache.get(i);
    priorKeys.push(...round.questionOrder.map(k=>round.questions[k].identity));
    priorRows.push(...result.rows);
  }
  return exerciseCache.get(n);
}
function generateRound({roundNumber}={}){return copy(ensureStages(roundNumber).round);}
function exerciseDiagnostics(roundNumber){return copy(ensureStages(roundNumber).result);}
function resetGenerationCacheForTests(){exerciseCache.clear();}

function freshExamSeed(){
  // Independent of practice seed, member identity and saved learning data.
  if(!globalThis.crypto?.getRandomValues)throw Error('112204: secure random seed unavailable');
  return Array.from(globalThis.crypto.getRandomValues(new Uint32Array(4))).join(':');
}
function previousKeys({previousQuestionIds,previousExam}){
  if(Array.isArray(previousQuestionIds)&&[6,10].includes(previousQuestionIds.length)&&new Set(previousQuestionIds).size===previousQuestionIds.length&&previousQuestionIds.every(x=>typeof x==='string'&&x.trim()))return previousQuestionIds.slice();
  if(Array.isArray(previousExam?.questionIdentities)&&[6,10].includes(previousExam.questionIdentities.length)&&new Set(previousExam.questionIdentities).size===previousExam.questionIdentities.length&&previousExam.questionIdentities.every(x=>typeof x==='string'&&x.trim()))return previousExam.questionIdentities.slice();
  // Old records lacking all ten identifiers: no fabricated identifiers.
  return [];
}
function generateExam({previousQuestionIds,previousExam,seed,fixedIds,examPhase='early',negativeDistribution,trueCount}={}){
  const result=generateExamRaw({seed:seed??freshExamSeed(),previousQuestionIds:previousKeys({previousQuestionIds,previousExam}),fixedIds,examPhase,negativeDistribution,trueCount});
  return {...pack(result.questions,result.rows,null),examPhase};
}
const generationInterface=Object.freeze({...settings,generateRound,generateExam,isCompatibleRound,getQuestionLabel,getQuestionIdentity,validateQuestion});

return {settings:settings,getQuestionLabel:getQuestionLabel,getQuestionIdentity:getQuestionIdentity,isCompatibleRound:isCompatibleRound,validateQuestion:validateQuestion,generateRound:generateRound,exerciseDiagnostics:exerciseDiagnostics,resetGenerationCacheForTests:resetGenerationCacheForTests,generateExam:generateExam,generationInterface:generationInterface};})();
root.MathLab112204Generation=modules["generation-interface"].generationInterface;
})(globalThis);
/* 112204 第9-4・9-5工程: 判定・ヒント専用。生成処理・保存処理は変更しない。 */
(function(root){
'use strict';
const generation=root.MathLab112204Generation;
if(!generation)throw new Error('112204: generation adapter unavailable');
const verdict=(result,stage=null)=>({result,stage});
const incorrect=()=>verdict('incorrect');
const same=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
const prod=a=>a.reduce((p,v)=>p*v,1n);
const abs=n=>n<0n?-n:n;
const gcd=(a,b)=>{a=abs(a);b=abs(b);while(b){[a,b]=[b,a%b];}return a;};
// Only typographic normalization. In particular, do not expand compatibility
// characters such as superscripts or normalize signed/parenthesized structure.
function normalizeInput(input){
 if(typeof input!=='string'||input.length>1024)return null;
 return input.replace(/[０-９＋－（）＊／]/g,k=>String.fromCharCode(k.charCodeAt(0)-0xfee0))
  .replace(/[×✕]/g,'*').replace(/[−]/g,'-').replace(/\s/g,'');
}
// Recursive descent for the actual HTML serializer: fraction=(expr)/(expr).
// AST retains explicit group, unary sign, product operators and factor order.
function parseInput(input){
 const s=normalizeInput(input);if(!s)return null;
 let i=0;
 function fail(){throw new SyntaxError('112204 expression');}
 function primary(depth){
   if(depth>20)fail();
   if(s[i]==='('){
     i++;const inner=expression(depth+1);if(s[i++]!==')')fail();
     if(s[i]==='/'){
       i++;if(s[i++]!=='(')fail();const denominator=expression(depth+1);
       if(s[i++]!==')')fail();return {kind:'fraction',n:inner,d:denominator};
     }
     return {kind:'group',inner};
   }
   const start=i;while(i<s.length&&s[i]>='0'&&s[i]<='9')i++;
   if(i===start||s[start]==='0'||i-start>12)fail();
   return {kind:'int',value:BigInt(s.slice(start,i))};
 }
 function factor(depth){
   if(s[i]==='+'||s[i]==='-'){const mark=s[i++];return {kind:'sign',mark,inner:primary(depth)};}
   return primary(depth);
 }
 function expression(depth){
   let factors=[factor(depth)],ops=[];
   while(s[i]==='*'||s[i]==='÷'){ops.push(s[i++]);factors.push(factor(depth));if(factors.length>16)fail();}
   return ops.length?{kind:'product',factors,ops}:factors[0];
 }
 try{const result=expression(0);return i===s.length?result:null;}catch(e){if(e instanceof SyntaxError)return null;throw e;}
}
function unsignedList(ast){
 if(ast?.kind==='int')return [ast.value];
 if(ast?.kind==='product'&&ast.ops.every(x=>x==='*')&&ast.factors.every(x=>x.kind==='int'))return ast.factors.map(x=>x.value);
 return null;
}
function signed(ast){
 return ast?.kind==='sign'?{mark:ast.mark,sign:ast.mark==='-'?-1:1,inner:ast.inner}:{mark:'',sign:1,inner:ast};
}
function unsignedTerm(ast,n,d){
 if(d===1n)return ast?.kind==='int'&&ast.value===n;
 return ast?.kind==='fraction'&&ast.n.kind==='int'&&ast.d.kind==='int'&&ast.n.value===n&&ast.d.value===d;
}
function expected(q){
 if(!q||!Array.isArray(q.terms)||!Array.isArray(q.operators)||q.terms.length<2||q.terms.length>4||q.operators.length!==q.terms.length-1||q.operators.some(x=>!['M','D'].includes(x)))return null;
 if(q.terms.some(t=>!Array.isArray(t)||t.length!==2||!Number.isSafeInteger(t[0])||!Number.isSafeInteger(t[1])||!t[0]||t[1]<1))return null;
 const terms=q.terms.map(([n,d],i)=>{const a=BigInt(Math.abs(n)),b=BigInt(d);return i&&q.operators[i-1]==='D'?{sign:Math.sign(n),n:b,d:a}:{sign:Math.sign(n),n:a,d:b};});
 const a=terms.map(t=>t.n),b=terms.map(t=>t.d),sign=terms.reduce((s,t)=>s*t.sign,1);
 const A=prod(a),B=prod(b),g=gcd(A,B);
 return {terms,a,b,sign,div:q.operators.includes('D'),answerN:A/g,answerD:B/g};
}
function allMultiplication(ast,n){
 return ast?.kind==='product'&&ast.factors.length===n&&ast.ops.every(x=>x==='*');
}
function checkStage1(ast,e){
 return e.div&&allMultiplication(ast,e.terms.length)&&e.terms.every((t,i)=>{
   const f=ast.factors[i];
   if(t.sign<0)return f.kind==='group'&&f.inner.kind==='sign'&&f.inner.mark==='-'&&unsignedTerm(f.inner.inner,t.n,t.d);
   return unsignedTerm(f,t.n,t.d);
 });
}
function checkStage2(ast,e){
 const u=signed(ast);
 return u.sign===e.sign&&u.inner.kind==='group'&&allMultiplication(u.inner.inner,e.terms.length)&&e.terms.every((t,i)=>unsignedTerm(u.inner.inner.factors[i],t.n,t.d));
}
function fractionParts(ast){
 const u=signed(ast);if(u.inner?.kind!=='fraction')return null;
 const a=unsignedList(u.inner.n),b=unsignedList(u.inner.d);
 return a&&b?{a,b,sign:u.sign,mark:u.mark}:null;
}
// Denominator ones are optional in the integrated fraction. All other slots
// must match in order. A literal 1 is required if the whole denominator is 1.
function matchesWithOptionalOnes(old,next){
 function go(i,j){
   if(i===old.length)return j===next.length;
   return (j<next.length&&old[i]===next[j]&&go(i+1,j+1))||(old[i]===1n&&go(i+1,j));
 }
 return go(0,0);
}
function checkStage3(f,e){return !!f&&f.sign===e.sign&&same(f.a,e.a)&&matchesWithOptionalOnes(e.b,f.b);}
function reductionParts(ast){
 const f=fractionParts(ast);if(f)return f;
 const u=signed(ast);
 // A denominator consisting wholly of ones may be omitted, leaving a product.
 // A lone integer is only a final answer (no redundant + or parentheses).
 if(u.inner?.kind==='group'){
   let a=unsignedList(u.inner.inner);
   return a&&a.length>1?{a,b:[],sign:u.sign,mark:u.mark}:null;
 }
 if(u.inner?.kind==='product'&&u.inner.ops.every(x=>x==='*')){
   const fs=u.inner.factors,first=signed(fs[0]),rest=fs.slice(1);
   if(u.mark&&first.mark)return null;
   if(first.inner?.kind==='int'&&rest.every(x=>x.kind==='int')){
     return {a:[first.inner.value,...rest.map(x=>x.value)],b:[],sign:u.sign*first.sign,mark:u.mark||first.mark};
   }
 }
 return null;
}
// Ordered all-correspondence search: consume one input factor or omit the
// old slot after reducing it to one. Products below verify common multiplier.
function orderedDivisors(old,next){
 if(next.length>old.length)return false;
 function go(i,j){
   if(j===next.length)return true;
   if(i===old.length||old.length-i<next.length-j)return false;
   return (old[i]%next[j]===0n&&go(i+1,j+1))||go(i+1,j);
 }
 return go(0,0);
}
function validReduction(parts,last,e){
 if(!parts||parts.sign!==e.sign||!parts.a.length)return false;
 const A=prod(last.a),B=prod(last.b),C=prod(parts.a),D=prod(parts.b);
 return C<A&&D<B&&A%C===0n&&B%D===0n&&A/C===B/D&&orderedDivisors(last.a,parts.a)&&orderedDivisors(last.b,parts.b);
}
function checkFinal(ast,e){
 const u=signed(ast);if(u.mark==='+'||u.sign!==e.sign)return false;
 if(e.answerD===1n)return u.inner?.kind==='int'&&u.inner.value===e.answerN;
 const f=fractionParts(ast);
 return f!==null&&f.a.length===1&&f.b.length===1&&f.a[0]===e.answerN&&f.b[0]===e.answerD;
}
function getJudgmentState(ctx,e){
 let reached=Number.isInteger(ctx.reachedStage)?Math.max(0,ctx.reachedStage):0,third=null,fourth=null;
 for(const entry of Array.isArray(ctx.acceptedStageSteps)?ctx.acceptedStageSteps:[]){
   if(!entry||!Number.isInteger(entry.stage)||entry.stage<1||entry.stage>4)continue;
   reached=Math.max(reached,entry.stage);
   if(entry.stage===3){const f=fractionParts(parseInput(entry.input));if(checkStage3(f,e))third=f;}
   if(entry.stage===4){const f=reductionParts(parseInput(entry.input));if(f&&f.sign===e.sign)fourth=f;}
 }
 return {reached,last:fourth||third||{a:e.a,b:e.b,sign:e.sign}};
}
function judgeInput(ctx={}){
 const e=expected(ctx.question),ast=parseInput(ctx.input);if(!e||!ast)return incorrect();
 const {reached,last}=getJudgmentState(ctx,e);
 const exam=ctx.mode==='exam',review=ctx.roundNumber===1&&Number.isInteger(ctx.question?.problemNumber)&&ctx.question.problemNumber>=1&&(ctx.question.problemNumber<=40||ctx.question.problemNumber>=51&&ctx.question.problemNumber<=90);
 const required=!exam&&ctx.roundNumber===1&&!review&&reached<3;
 const target=exam?null:ctx.forceTarget;
 const forced=target==='final'||Number.isInteger(target)&&target>=1&&target<=4;
 const candidates=[false,checkStage1(ast,e),checkStage2(ast,e),checkStage3(fractionParts(ast),e),validReduction(reductionParts(ast),last,e),checkFinal(ast,e)];
 const permissible=stage=>candidates[stage]&&(stage>=4||stage>reached||forced&& (target==='final'||stage<=target));
 const accept=stage=>verdict(stage===5?'correct':'intermediate',stage);
 if(forced&&target==='final'&&candidates[5]&&!required)return accept(5);
 if(forced&&typeof target==='number'&&candidates[target])return accept(target);
 if(required&&candidates[3]&&(!forced||target==='final'||target>=3))return accept(3);
 const ceiling=forced&&typeof target==='number'?target:required?3:5;
 if(ceiling===5&&candidates[5])return accept(5);
 for(let stage=Math.min(4,ceiling);stage>=1;stage--)if(permissible(stage))return accept(stage);
 // Pending only for a genuinely correct, otherwise admissible later form;
 // repeated/non-progressing or structurally invalid input is incorrect.
 if(!exam&&candidates.some((ok,stage)=>ok&&stage>ceiling&&permissible(stage)))return verdict('pending');
 return incorrect();
}
function getForcedStage(ctx={}){
 const e=expected(ctx.question);if(!e||ctx.mode==='exam')return 'final';
 return getJudgmentState(ctx,e).reached<3?3:'final';
}
// 9-5: pure hint selection; the common HTML owns counting, locking,
// pending header, input/cursor, history, and hint persistence.
const hints=Object.freeze(['','わり算をかけ算になおそう。','積の符号を決めよう。','1つの分数にまとめよう。','約分できるところを探そう。','答えを求めよう。']);
function getNormalHint(ctx={}){
 const e=expected(ctx.question);
 if(!e||ctx.mode==='exam'||ctx.roundNumber!==1||ctx.forceTarget!=null)return '';
 const {reached,last}=getJudgmentState(ctx,e);
 if(reached>=5)return '';
 if(ctx.pending&&reached<3)return hints[3];
 if(reached<1&&e.div)return hints[1];
 if(reached<2)return hints[2];
 if(reached<3)return hints[3];
 return gcd(prod(last.a),prod(last.b))>1n?hints[4]:hints[5];
}
function getForcedHint(ctx={}){
 if(ctx.mode==='exam'||!expected(ctx.question)||ctx.forceTarget==null)return '';
 if(ctx.forceTarget==='final')return hints[5];
 // In normal operation the only numeric forced target is 3.
 return ctx.forceTarget===3?hints[3]:'';
}
function getForcedModel(ctx={}){const q=ctx.question;if(!q||ctx.mode==='exam')return '';const e=expected(q);if(!e)return '';const sign=e.sign<0?'-':'';return ctx.forceTarget==='final'?sign+(e.answerD===1n?String(e.answerN):'('+e.answerN+')/('+e.answerD+')'):sign+'('+e.a.join('*')+')/('+e.b.join('*')+')';}
root.MathLabMaterial=Object.freeze({getForcedModel,...generation,allowedInputKeys:Object.freeze([...'0123456789+-*()','frac','left','right']),judgeInput,getForcedStage,getNormalHint,getForcedHint});
})(globalThis);
