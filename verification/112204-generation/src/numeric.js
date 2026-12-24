// 112204 numeric selection; finite DP + seeded candidate sampling.
import {selectExact, WorkBudget, SearchLimit, candidate as commonCandidate, pool as commonPool, key as commonKey} from './common.js';
import {solveExactContext} from './shortage-search.js';
export const OPS=['M','D','MM','MD','DM','DD','MMM','MMD','MDM','DMM','MDD','DMD','DDM','DDD'];
const poolCache=new Map();
export const gcd=(a,b)=>{a=Math.abs(a);b=Math.abs(b);while(b){[a,b]=[b,a%b]}return a};
export function rngFrom(seed){
  let a=2166136261;for(const c of String(seed)){a=Math.imul(a^c.charCodeAt(0),16777619)}
  return ()=>{a=(a+0x6D2B79F5)|0;let t=Math.imul(a^(a>>>15),1|a);t^=t+Math.imul(t^(t>>>7),61|t);return ((t^(t>>>14))>>>0)/4294967296};
}
const pick=(x,r)=>x[Math.floor(r()*x.length)];
function shuffle(a,r){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
export function canonicalKey(id,vals){return commonKey(id,vals)}
export function evaluate(row,raw){
  const vals=raw.map(([n,d],i)=>[Math.abs(n)*(row.signs[i]==='-'?-1:1),d]);
  return commonCandidate(row.id,vals,30);
}
export function pool(t,L){const key=t+L;if(!poolCache.has(key))poolCache.set(key,commonPool(t,L));return poolCache.get(key)}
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
export function frequencyScore(cs,base,extended){return [scoreRange(cs,1,base),scoreRange(cs,base+1,extended)]}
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
export function exactRow(row,allowed,{prior,used,counts,base,ext,tier,rng,budget,stage,balance=true}){
  if(!allowed.length)return null;
  const maps=counts.map(c=>new Map(Array.from(c.entries()).filter(([,v])=>v)));
  const call=new WorkBudget(tier===2?12_000_000:2_000_000,budget);
  try{return selectExact(row.id,row.types,row.signs,allowed.map(code=>[code&1,code>>1]),prior,used,maps,rng,{base,max:ext,maxTier:tier,budget:call,balance,stage,baseCap:2_000_000,expandedCap:10_000_000});}finally{if(call.truncated&&budget)budget.truncated=true;}
}
export function buildNumeric(rows,{stage,seed=1,priorKeys=[],planner=null,rng=null,quotaOverride=null,balance=true,exactSelect=exactRow,budget=null,testFixture=null,immutable=null,blockRetryOverride=null,exactContext=solveExactContext}={}){
  const base=stage>=4?20:9,ext=stage>=4?30:20,prior=new Set([...priorKeys].map(k=>typeof k==='string'?k:JSON.stringify(k)));
  const quotas=quotaOverride??defaultQuotas(stage),global=stage>=3?[10,20,20]:null,draws=stage===1?240:300,r=rng??rngFrom(seed);
  budget=budget??new WorkBudget(50_000_000);const cfg={stage,base,ext,prior,r,draws,quotas,global,balance,exactSelect,budget},trace=[];
  if(blockRetryOverride!==null&&(!(stage===1||stage===2)||blockRetryOverride!==10))throw Error('only proposed 10-block test override permitted');
  if(immutable!==null){
    return selectProvenContext(rows,{stage,seed,prior,base,ext,quotas,global,balance,budget,exactSelect,exactContext,fixed:immutable});
  }
  const initial=testFixture?{failure:testFixture.failure,events:{draws:0,exact:0}}:selectSample(rows,cfg);let result=initial, certifiedContext=null;
  if(initial.failure){
    const original=initial.failure,limits=stage===1?[1,blockRetryOverride??500,1,1]:stage===2?[1,blockRetryOverride??50,1,1]:[1,3,3,3];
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
export function repairFixedRow(rows,{fixed,...options}={}){
  return buildNumeric(rows,{...options,immutable:fixed});
}
