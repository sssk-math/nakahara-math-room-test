'use strict';
const OPS=Object.freeze(['M','D','MM','MD','DM','DD','MMM','MMD','MDM','DMM','MDD','DMD','DDM','DDD']);
const gcd=(a,b)=>{a=Math.abs(a);b=Math.abs(b);while(b){[a,b]=[b,a%b]}return a};
function rngFor(stage,purpose){let h=2166136261;for(const c of JSON.stringify(['112204',stage,purpose]))h=Math.imul(h^c.charCodeAt(0),16777619);return ()=>{h=(h+0x6D2B79F5)|0;let t=Math.imul(h^(h>>>15),1|h);t^=t+Math.imul(t^(t>>>7),61|t);return ((t^(t>>>14))>>>0)/4294967296;};}
function pool(type,limit){if(!['I','T','K'].includes(type)||!Number.isInteger(limit)||limit<2||limit>30)throw Error('pool');const out=[];for(let n=1;n<=limit;n++){if(type==='I'){out.push([n,1]);continue}for(let d=2;d<=limit;d++)if(gcd(n,d)===1&&(type==='T'?n<d:n>d))out.push([n,d]);}return out;}
function evaluate(id,terms,limit=30){const op=OPS[id];if(!op||!Number.isInteger(limit)||limit<2||limit>30||!Array.isArray(terms)||terms.length!==op.length+1||terms.some(v=>!Array.isArray(v)||v.length!==2))return null;let a=1,b=1;const m=[],v=[],num=[],den=[];for(let i=0;i<terms.length;i++){const [n,d]=terms[i];if(!Number.isInteger(n)||!Number.isInteger(d)||!n||d<1||Math.abs(n)>limit||d>limit||gcd(n,d)!==1)return null;const div=i>0&&op[i-1]==='D';(div?v:m).push([n,d]);a*=div?d:n;b*=div?n:d;num.push(div?d:Math.abs(n));den.push(div?Math.abs(n):d);}if(b<0){a=-a;b=-b}const g=gcd(a,b),an=a/g,ad=b/g;if(Math.max(Math.abs(an),ad)>99)return null;const sort=x=>x.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);return {patternId:id,terms:terms.map(x=>x.slice()),sign:Math.sign(an),num,den,reduction:g>1,answerType:ad===1?'I':Math.abs(an)<ad?'T':'K',answer:ad===1?String(an):(an<0?'-':'')+'('+Math.abs(an)+')/('+ad+')',identity:JSON.stringify([sort(m),sort(v)])};}
function frequency(){return [new Map(),new Map(),new Map()]}
function add(freq,terms){for(const [n,d] of terms){const inc=(i,v)=>freq[i].set(v,(freq[i].get(v)||0)+1);if(d===1)inc(0,Math.abs(n));else{inc(1,Math.abs(n));inc(2,d)}}return freq;}
function score(freq,lo,hi){return freq.reduce((s,m,i)=>{const lower=Math.max(lo,i===2?2:1),k=hi-lower+1;let n=0,sq=0;for(const [v,c] of m)if(v>=lower&&v<=hi){n+=c;sq+=c*c}return s+(n?k*sq/(n*n)-1:0)},0)/3;}
function candidateScores(freq,terms,base,max,stage){const f=add(freq.map(m=>new Map(m)),terms);let expanded=0;for(const [n,d] of terms)expanded+=Number(Math.abs(n)>base)+Number(d>base);return stage===1?[score(f,1,max)]:[expanded,score(f,1,base),score(f,base+1,max)];}
export {OPS,gcd,rngFor,pool,evaluate,frequency,add,score,candidateScores};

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
 for(const ds of layers(types,signs,base,max,e)){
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
  const terms=[];const preceding=ds.map((d,i)=>{let j=i-1;while(j>=0&&!(ops[i]===ops[j]&&d===ds[j]))j--;return j;});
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
export {candidate,key,shuffle,expandedCount,tierOf,SearchLimit,WorkBudget,exactCandidates,selectExact,selectExact as exactSelect};
