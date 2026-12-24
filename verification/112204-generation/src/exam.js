import {selectExact, WorkBudget, SearchLimit} from "./common.js";
import {solveExactContext} from "./shortage-search.js";
// Native JS exam generator, port of the approved TTKK Python exam prototype.
// Layout enumeration is finite and lexicographic; no Python runtime or saved layouts.
export const EXAM_LIMITS=Object.freeze({draws:300,base:600000,extended:2000000,total:5000000,layoutNodes:100000,current:1,multi:2,partial_layout:2,full_layout:2,regenerate:2,maxTrials:27});
const OPS=['M','D','MM','MD','DM','DD','MMM','MMD','MDM','DMM','MDD','DMD','DDM','DDD'];
const NEG=[1,3,3,2,1],FC=[0,1,5,3,1], BASE_TK={'T':1,'TT':1,'KT':3,'KK':1,'TTT':1,'KKT':1,'KKK':1,'KKTT':1};
const count=(s,t)=>[...s].filter(x=>x===t).length, ar=id=>OPS[id].length+1;
const zero=n=>Array(n).fill(0), cmp=(a,b)=>{for(let i=0;i<a.length;i++)if(a[i]!==b[i])return a[i]-b[i];return 0};
const sumarr=(a,b)=>a.map((x,i)=>x+b[i]);
const pick=(a,r)=>a[Math.floor(r()*a.length)], shuffle=(a,r)=>{a=[...a];for(let i=a.length-1;i>0;i--){let j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
function rng(seed,tag=''){let h=2166136261;for(const c of String(seed)+':112204:exam:'+tag){h^=c.charCodeAt(0);h=Math.imul(h,16777619)}return ()=>{h=(h+0x6D2B79F5)|0;let t=Math.imul(h^(h>>>15),1|h);t=(t+Math.imul(t^(t>>>7),61|t))^t;return ((t^(t>>>14))>>>0)/4294967296}}
const patterns=(chars,n)=>n===0?['']:patterns(chars,n-1).flatMap(v=>[...chars].map(c=>v+c));
const tk=s=>[...s].filter(c=>c!=='I').sort().join('');
const ifs=s=>s.replace(/[TK]/g,'F');
function dispersion(v){let n=0;for(let i=0;i<v.length;i++)for(let j=i+1;j<v.length;j++)n+=Math.abs(v[i]-v[j]);return n}
const groupCache=new Map();
function groupOptions(ids,mode){
 const key=ids.join(',')+':'+mode;if(groupCache.has(key))return groupCache.get(key);
 const a=ar(ids[0]),char=mode==='sign'?'-':'F',all=patterns(mode==='sign'?'+-':'IF',a).filter(p=>mode==='sign'||p.includes('F')),by=new Map(),p=zero(ids.length);let nodes=0;
 function walk(i){
  if(++nodes>EXAM_LIMITS.layoutNodes)throw Error('exam layout cap');
  if(i===ids.length){
   const hist=zero(5),pos=zero(a);let divisors=0;
   for(let j=0;j<ids.length;j++){let x=p[j];hist[count(x,char)]++;for(let k=0;k<a;k++){pos[k]+=Number(x[k]===char);if(mode==='if'&&k&&x[k]==='F'&&OPS[ids[j]][k-1]==='D')divisors++}}
   const dup=ids.length-new Set(ids.map((id,j)=>id+':'+p[j])).size;
   const metric=mode==='sign'?[dup,dispersion(pos)]:[dup,-divisors,dispersion(pos)];
   const k=hist.join(','),old=by.get(k),c=old?cmp(metric,old.metric):-1;
   if(c<0)by.set(k,{hist,metric,choices:[[...p]]});else if(c===0)old.choices.push([...p]);
   return;
  }
  for(const x of all){p[i]=x;walk(i+1)}
 }
 walk(0);let out=[...by.values()];groupCache.set(key,out);return out;
}
function assign(ids,mode,r){
 const groups=[ids.slice(0,3),ids.slice(3,7),ids.slice(7)], opts=groups.map(g=>groupOptions(g,mode)),quota=mode==='sign'?NEG:FC;
 let best=null,ties=[];
 for(const a of opts[0])for(const b of opts[1]){const h=sumarr(a.hist,b.hist);if(h.some((x,i)=>x>quota[i]))continue;for(const c of opts[2]){if(sumarr(h,c.hist).some((x,i)=>x!==quota[i]))continue;const score=sumarr(sumarr(a.metric,b.metric),c.metric),lex=best?cmp(score,best):-1;if(lex<0){best=score;ties=[[a,b,c]]}else if(lex===0)ties.push([a,b,c]);}}
 if(!ties.length)throw Error('exam placement infeasible');
 return {values:pick(ties,r).flatMap(x=>pick(x.choices,r)),metric:best};
}
const tkCache=new Map();
function assignTK(ids,fx,mirror,r){
 const quotas=Object.fromEntries(Object.entries(BASE_TK).map(([t,n])=>[mirror?tk(t.replace(/[TK]/g,c=>c==='T'?'K':'T')):t,n]));
 // Optimize exact finite combination space. Each row has at most 2^4 candidates.
 const ck=JSON.stringify([ids,fx,mirror]);let cached=tkCache.get(ck);
 if(cached)return {values:pick(cached.choices,r),metric:cached.metric,nodes:cached.nodes};
 const opts=fx.map(f=>patterns('TK',count(f,'F')).map(k=>{let i=0;return [...f].map(c=>c==='F'?k[i++]:c).join('')}).filter(t=>Object.hasOwn(quotas,tk(t))));
 const ordered=ids.map((_,i)=>i).sort((a,b)=>opts[a].length-opts[b].length),rem={...quotas},p=zero(10),fs=zero(14);for(let i=0;i<10;i++)fs[ids[i]]+=count(fx[i],'F');
 const weights=fs.map(n=>n?Math.round(10000/n):0),delta=zero(14),pos=zero(9),starts={2:0,3:2,4:5},id1=ids.map((id,i)=>id===1?i:-1).filter(i=>i>=0);
 const prepared=opts.map((o,i)=>o.map(t=>{const dp=[...t].map(c=>c==='T'?1:c==='K'?-1:0);return {t,k:tk(t),dp,dt:dp.reduce((s,x)=>s+x,0),dv:dp.reduce((s,x,j)=>s+(j&&OPS[ids[i]][j-1]==='D'?x:0),0)}}));
 let best=null,ties=[],nodes=0,dv=0;
 function walk(depth){
  if(++nodes>EXAM_LIMITS.layoutNodes)throw Error('exam TK layout cap');
  if(depth===10){
   let idscore=0,posscore=0;for(let j=0;j<14;j++)idscore+=Math.abs(delta[j])*weights[j];for(let j=0;j<9;j++)posscore+=Math.abs(pos[j]);
   const metric=[Number(p[id1[0]]===p[id1[1]]),idscore,Math.abs(dv),posscore],lex=best?cmp(metric,best):-1;
   if(lex<0){best=metric;ties=[[...p]]}else if(lex===0)ties.push([...p]);return;
  }
  const i=ordered[depth],id=ids[i],off=starts[fx[i].length];
  for(const row of prepared[i]){if(!rem[row.k])continue;rem[row.k]--;p[i]=row.t;delta[id]+=row.dt;dv+=row.dv;for(let j=0;j<row.dp.length;j++)pos[off+j]+=row.dp[j];
   walk(depth+1);for(let j=0;j<row.dp.length;j++)pos[off+j]-=row.dp[j];dv-=row.dv;delta[id]-=row.dt;rem[row.k]++;
  }
 }
 walk(0);if(!ties.length)throw Error('exam TK infeasible');cached={metric:best,choices:ties,nodes};tkCache.set(ck,cached);if(tkCache.size>64)tkCache.delete(tkCache.keys().next().value);return {values:pick(ties,r),metric:best,nodes};
}
export function generateExamLayout(seed,{attempt=0,fixedIds=null,fixedMirror=null}={}){
 const idsRand=rng(seed,'ids:'+attempt),ids=fixedIds||[0,1,1,2,3,4,5,pick([6,13],idsRand),pick([7,8,9],idsRand),pick([10,11,12],idsRand)].sort((a,b)=>a-b);
 const mirror=fixedMirror??(rng(seed,'mirror:'+attempt)()<.5);
 const sg=assign(ids,'sign',rng(seed,'sign:'+attempt)),fx=assign(ids,'if',rng(seed,'if:'+attempt)),tt=assignTK(ids,fx.values,mirror,rng(seed,'tk:'+attempt));
 const r=rng(seed,'pair:'+attempt),rows=ids.map((id,i)=>({block:1,index:i+1,id,signs:sg.values[i],types:tt.values[i]}));
 const ix=rows.map((row,i)=>row.id===1?i:-1).filter(i=>i>=0);if(r()<.5)[rows[ix[0]].signs,rows[ix[1]].signs]=[rows[ix[1]].signs,rows[ix[0]].signs];
 const shuffled=shuffle(rows,r).map((row,i)=>({...row,index:i+1}));return {rows:shuffled,trace:{ids:[...ids],mirror,sign:sg.metric,if:fx.metric,tk:tt.metric,tkNodes:tt.nodes}};
}
const gcd=(a,b)=>{a=Math.abs(a);b=Math.abs(b);while(b){[a,b]=[b,a%b]}return a};
const poolCache=new Map();
function pool(t,L=9){const k=t+L;if(poolCache.has(k))return poolCache.get(k);let p=[];for(let n=1;n<=L;n++)for(let d=1;d<=L;d++)if(gcd(n,d)===1&&(t==='I'?d===1:t==='T'?n<d:d>1&&n>d))p.push([n,d]);poolCache.set(k,p);return p}
const sortPair=(a,b)=>a[0]-b[0]||a[1]-b[1];
export function examCandidate(row,raw){
 const vals=raw.map(([n,d],i)=>[row.signs[i]==='-'?-n:n,d]);let a=1,b=1,m=[],v=[];
 for(let i=0;i<vals.length;i++){const [n,d]=vals[i];if(i&&OPS[row.id][i-1]==='D'){a*=d;b*=n;v.push(vals[i]);}else{a*=n;b*=d;m.push(vals[i]);}}
 const g=gcd(a,b),aa=Math.abs(a)/g,bb=Math.abs(b)/g;if(Math.max(aa,bb)>99)return null;
 return [row.id,vals,Number(g>1),bb===1?0:aa<bb?1:2,JSON.stringify([m.sort(sortPair),v.sort(sortPair)])];
}
const keyOf=q=>q[4],expCount=q=>q[1].reduce((s,[n,d])=>s+Number(Math.abs(n)>9)+Number(d>9),0),tierOf=(q,prior)=>expCount(q)?2:prior.has(keyOf(q))?1:0;
const positive=row=>count(row.signs,'-')%2===0, pair=q=>q[3]*2+q[2];
function sample(row,r,draws){const pools=[...row.types].map(t=>pool(t)),found=new Map();for(let i=0;i<draws;i++){const q=examCandidate(row,pools.map(p=>pick(p,r)));if(q)found.set(keyOf(q),q)}return [...found.values()]}
function increment(q,cs,delta=1){for(let [n,d] of q[1]){n=Math.abs(n);if(d===1)cs[0][n]+=delta;else{cs[1][n]+=delta;cs[2][d]+=delta;}}}
function score(cs){return [[1,9],[10,20]].map(([lo,hi])=>cs.reduce((s,ct,j)=>{let start=Math.max(lo,j===2?2:1),N=0,sq=0;for(let i=start;i<=hi;i++){N+=ct[i];sq+=ct[i]*ct[i]}return s+(N?(hi-start+1)*sq/(N*N)-1:0)},0)/3)}
function suffix(rows,opts){const memo=new Map();function ok(i,k,red,p){if(Math.min(...k,red,...p)<0||red>k[0]+k[1]+k[2]||p.some((a,j)=>a>k[j]))return false;if(i===10)return ![...k,red,...p].some(Boolean);const key=[i,...k,red,...p].join(',');if(memo.has(key))return memo.get(key);let result=false;for(let z of opts[i]){let kind=z>>1,re=z&1,kk=[...k],pp=[...p];kk[kind]--;if(positive(rows[i]))pp[kind]--;if(ok(i+1,kk,red-re,pp)){result=true;break;}}memo.set(key,result);return result;}return ok}
function select(rows,prior,seed,draws,balance,{overrides=new Map(),fixed=new Map(),tier=0,failure={},ledger=new WorkBudget(EXAM_LIMITS.total)}={}){
 const r=rng(seed,'numeric'),reserved=new Set([...fixed.values()].map(keyOf)),pools=rows.map(row=>(fixed.has(row.index)?[fixed.get(row.index)]:overrides.has(row.index)?overrides.get(row.index):sample(row,r,draws)).filter(q=>tierOf(q,prior)<=tier&&(fixed.has(row.index)||!reserved.has(keyOf(q)))));
 failure.pools=new Map(rows.map((row,i)=>[row.index,pools[i]]));failure.partial=new Map();failure.index=rows.find((_,i)=>!pools[i].length)?.index??rows[0].index;
 const opts=pools.map(p=>[...new Set(p.map(pair))].sort((a,b)=>a-b)),ok=suffix(rows,opts);if(!ok(0,[2,4,4],8,[1,2,2]))return null;
 let k=[2,4,4],red=8,pos=[1,2,2],out=[],used=new Set(),cs=[zero(21),zero(21),zero(21)];
 for(let i=0;i<10;i++){let row=rows[i],permitted=new Set();for(let z of opts[i]){const kind=z>>1,re=z&1,kk=[...k],pp=[...pos];kk[kind]--;if(positive(row))pp[kind]--;if(ok(i+1,kk,red-re,pp))permitted.add(z);}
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
export function exactExamCurrent(rows,prior,seed,target,others,ledger=new WorkBudget(EXAM_LIMITS.total),balance=true,maxTier=2){
 if(others.size!==9||!rows.some(r=>r.index===target)||others.has(target))return null;
 const row=rows.find(r=>r.index===target),k=[2,4,4],p=[1,2,2],cs=[zero(21),zero(21),zero(21)];let red=8;
 for(const r of rows){if(r.index===target)continue;const q=others.get(r.index);if(!q)return null;k[q[3]]--;red-=q[2];if(positive(r))p[q[3]]--;increment(q,cs);}
 if(k.slice().sort().join(',')!=='0,0,1'||![0,1].includes(red))return null;const kind=k.indexOf(1);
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
export function solveExamRepairContexts(contexts,prior,seed,{ledger=new WorkBudget(EXAM_LIMITS.total),balance=true,trace=[],startTrials=0,maxAttempts=EXAM_LIMITS.maxTrials}={}){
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
   const exact=solveExactContext(c.rows,{stage:'exam',base:9,ext:20,prior,fixed:c.fixed,quotas:[[[2,4,4],8]],global:[1,2,2],tier,rng:rng(seed,'proof:'+tier+':'+i),budget:ledger,baseCap:EXAM_LIMITS.base,expandedCap:EXAM_LIMITS.extended,balance});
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
export function generateExam({seed,previousQuestionIds=[],balance=true,draws=300,maxAttempts=EXAM_LIMITS.maxTrials,forceEmptyPools=false}={}){
 if(seed===undefined)throw Error('exam seed required');
 if(!Number.isInteger(maxAttempts)||maxAttempts<0||maxAttempts>EXAM_LIMITS.maxTrials)throw Error('exam trial cap');
 const prior=new Set(previousQuestionIds.map(k=>typeof k==='string'?k:JSON.stringify(k))),start=performance.now(),layout=generateExamLayout(seed),trace=[],failure={},ledger=new WorkBudget(EXAM_LIMITS.total);let result=null,retries=0;try{result=select(layout.rows,prior,seed,draws,balance,{failure,ledger,overrides:forceEmptyPools?new Map(layout.rows.map(r=>[r.index,[]])):undefined});}catch(error){if(!(error instanceof SearchLimit))throw error;trace.push({scope:'initial',status:'limit',detail:String(error)})}
 const contexts=[];
 // First try the existing fresh-tier scoped samples; no candidate shortage
 // inference from finite random draws. Exact checks are deferred until necessary.
 if(!result){for(const [scope,limit] of Object.entries({current:1,multi:2,partial_layout:2,full_layout:2,regenerate:2})){for(let a=0;a<limit&&retries<maxAttempts;a++){
  retries++;const tag=seed+':repair:'+scope+':'+a,target=failure.index,j=layout.rows.findIndex(x=>x.index===target);if(j<0)throw Error('exam failure context missing target');
  let rr=layout.rows.map(x=>({...x})),lt=layout.trace,affected=new Set(scope==='current'?[target]:scope==='multi'?rr.slice(Math.max(0,j-1),j+2).map(x=>x.index):scope==='partial_layout'?rr.filter(x=>x.id===rr[j].id||x.id===1).map(x=>x.index):rr.map(x=>x.index));
  if(scope==='partial_layout'){const swap=rr.filter(x=>x.id===1);if(swap.length===2)[swap[0].signs,swap[1].signs]=[swap[1].signs,swap[0].signs];}
  if(scope==='full_layout'||scope==='regenerate'){const p=generateExamLayout(tag,{attempt:a,fixedIds:scope==='full_layout'?layout.trace.ids:null,fixedMirror:scope==='full_layout'?layout.trace.mirror:null});rr=p.rows;lt=p.trace;}
  const opts={fixed:new Map([...failure.partial].filter(([i])=>!affected.has(i))),overrides:new Map([...failure.pools].filter(([i])=>!affected.has(i)))};
  let entry={scope,attempt:a+1,tier:0};trace.push(entry);
  try{
   if(forceEmptyPools)opts.overrides=new Map(rr.map(r=>[r.index,[]]));
   result=scope==='current'&&opts.fixed.size===9&&!forceEmptyPools?exactExamCurrent(rr,prior,tag,target,opts.fixed,ledger,balance,0):select(rr,prior,tag,draws*(a+1),balance,{...opts,ledger});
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
 const order=shuffle(Array.from({length:10},(_,i)=>i),rng(seed,'order')),questions=order.map(i=>result.questions[i]),rows=order.map((j,i)=>({...result.rows[j],index:i+1}));
 return {rows,questions,score:result.score,trace,meta:{seed,retries,exactPairs:ledger.examined,expanded:questions.filter(q=>tierOf(q,prior)===2).length,reuse:questions.filter(q=>prior.has(keyOf(q))).length,layout:result.layout||layout.trace,milliseconds:performance.now()-start}};
}
