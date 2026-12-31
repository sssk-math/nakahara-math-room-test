(function(root){
'use strict';
// ---- 1. 教材設定・識別情報 ----
const MATERIAL_ID='112104', GENERATION_VERSION=5, PROBLEM_SET_ID='112104-main';
const metadata={
 materialId:MATERIAL_ID,materialName:'分数の加法・減法',generationVersion:GENERATION_VERSION,problemSetId:PROBLEM_SET_ID,
 learningStageEnd:2,learningClearRate:0.8,prerequisiteMaterials:['112103'],
 allowedInputKeys:[...'0123456789+-()','frac','left','right'],supportsExam:true,supportsStageNavigation:true,maxInputNodes:24,
 pendingSupport:{reason:'nonLeastCommonDenominator',firstMessage:'通分の分母を見直そう。',modelMessage:'次の通分式を入力しよう。'},
 examConfig:{phases:['early','late'],questionCount:6,rowTimeSeconds:45,totalTimeSeconds:300,lpLimit:5,tpLimit:3,rowTimeoutMode:'cumulative',transitions:[{phase:'late',completedStage:2,cumulativeStars:200}]}
};
const freezeMetadata=x=>{if(x&&typeof x==='object'){Object.values(x).forEach(freezeMetadata);Object.freeze(x)}return x};
freezeMetadata(metadata);

// ---- 2/3. 演習・検定問題生成と有限割当探索 ----
const generatorAPI=(()=>{
const engine=()=>root.MathLABEngine??(typeof module==='object'&&module.exports?require('./mathlab_engine.js'):null);
// Exact finite feasibility oracle for 112104 practice. A finite category is a group
// of interchangeable constraint incidence vectors; each mathematical identity may
// appear in several categories, but can be assigned to at most one slot.
function exactAllocation(groups, bounds, {maxNodes=300000,deadline=Infinity}={}){
 const start=performance.now(),size=groups.reduce((n,g)=>n+g.need,0);
 if(!Number.isSafeInteger(size)||size<0||bounds.some(b=>!Array.isArray(b)||b[0]<0||b[1]<b[0]))throw Error('invalid allocation input');
 let nodes=0,matchCalls=0,reason=null;
 const stop=()=>{if(++nodes>maxNodes){reason='node_limit';return true}if(performance.now()>deadline){reason='deadline';return true}return false};
 const gs=groups.map(g=>({need:g.need,cats:g.cats.map(c=>({rows:[...new Set(c.rows)],keys:[...new Set(c.keys)].slice(0,size),value:c.value})).filter(c=>c.keys.length)}));
 // Retaining size distinct keys per category is lossless for existence:
 // any omitted chosen key can be replaced by one of size retained keys not
 // occupied by the other size-1 assignments, keeping all row incidence unchanged.
 function out(status,extra={}){return{status,nodes,matchCalls,elapsed_ms:performance.now()-start,...extra}}
 for(let i=0;i<gs.length;i++){let g=gs[i],n=new Set(g.cats.flatMap(c=>c.keys)).size;if(n<g.need)return out('infeasible',{certificate:{type:'group_distinct_deficit',group:i,available:n,required:g.need}})}
 const all=new Set(gs.flatMap(g=>g.cats.flatMap(c=>c.keys)));if(all.size<size)return out('infeasible',{certificate:{type:'global_distinct_deficit',available:all.size,required:size}});
 // Group-by-category DFS. Within each group categories are chosen in
 // nondecreasing order, eliminating equivalent permutations. Hall feasibility
 // by exact bipartite matching on every complete category assignment.
 gs.sort((a,b)=>a.cats.length-b.cats.length);for(let g of gs){g.cats.sort((a,b)=>a.keys.length-b.keys.length)}
 const remaining=gs.map(g=>g.need),floor=gs.map(()=>0),counts=bounds.map(()=>0),chosen=[];
 function feasibleBounds(){
  for(let r=0;r<bounds.length;r++){let lo=counts[r],hi=counts[r];
   for(let j=0;j<gs.length;j++)if(remaining[j]){let cats=gs[j].cats.slice(floor[j]),yes=cats.some(c=>c.rows.includes(r)),no=cats.some(c=>!c.rows.includes(r));if(!yes&&!no)return false;if(!no)lo+=remaining[j];if(yes)hi+=remaining[j]}
   if(lo>bounds[r][1]||hi<bounds[r][0])return false;
  }return true;
 }
 function matching(){
  matchCalls++;let owner=new Map(),assigned=Array(chosen.length),order=chosen.map((_,i)=>i).sort((a,b)=>chosen[a].keys.length-chosen[b].keys.length);
  function aug(j,seen){for(let k of chosen[j].keys){if(seen.has(k))continue;seen.add(k);if(!owner.has(k)||aug(owner.get(k),seen)){owner.set(k,j);assigned[j]=k;return true}}return false}
  for(let j of order)if(!aug(j,new Set()))return null;
  return assigned.map((k,j)=>({key:k,value:chosen[j].value}))
 }
 let witness=null;
 function walk(){
  if(stop())return false;if(!feasibleBounds())return false;if(chosen.length===size){witness=matching();return !!witness}
  let j=remaining.findIndex(n=>n>0),g=gs[j],oldFloor=floor[j];
  for(let cix=oldFloor;cix<g.cats.length;cix++){
   let c=g.cats[cix];if(c.rows.some(r=>counts[r]>=bounds[r][1]))continue;
   remaining[j]--;floor[j]=cix;for(let r of c.rows)counts[r]++;chosen.push(c);
   if(walk())return true;
   chosen.pop();for(let r of c.rows)counts[r]--;remaining[j]++;floor[j]=oldFloor;
   if(reason)return false;
  }return false;
 }
 if(walk())return out('feasible',{witness});if(reason)return out('unknown',{reason});return out('infeasible',{certificate:{type:'complete_category_dfs',nodes,matchCalls}});
}

const SH=['FF','IF','FI','FFF','IFF','FIF','FFI','IIF','IFI','FII'];
const PAT={P1:[1,1,'+'],P2:[1,1,'-'],M1:[1,-1,'+'],M2:[-1,1,'+'],M3:[-1,-1,'+'],M4:[1,1,'-'],M5:[1,-1,'-'],M6:[-1,1,'-'],M7:[-1,-1,'-']};
const M=Object.keys(PAT).slice(2),OPS=['++','+-','-+','--'];
const gcd=(a,b)=>{a=Math.abs(a);while(b){[a,b]=[b,a%b]}return a},lcm=(a,b)=>a/gcd(a,b)*b;
const range=n=>Array.from({length:n},(_,i)=>i),sum=a=>a.reduce((a,b)=>a+b,0),product=a=>a.reduce((r,p)=>r.flatMap(x=>p.map(y=>[...x,y])),[[]]),perms=a=>a.length?a.flatMap((v,i)=>perms(a.filter((_,j)=>j!==i)).map(p=>[v,...p])):[[]],uniqperms=a=>[...new Map(perms(a).map(x=>[x.join(),x])).values()];
const signs=n=>product(range(n).map(()=>[1,-1])),sign=Math.sign,cmp=(a,b)=>{for(let i=0;i<a.length;i++)if(a[i]!==b[i])return a[i]-b[i];return 0};
function random(seed){return engine().rngFor(seed)}
const pick=(a,r)=>a[Math.floor(r()*a.length)],shuffle=(a,r)=>{a=a.slice();for(let i=a.length-1;i>0;i--){let j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
function sample(a,n,r){if(a.length<=n)return shuffle(a,r);let s=new Set(),o=[];while(o.length<n){let i=Math.floor(r()*a.length);if(!s.has(i)){s.add(i);o.push(a[i])}}return o}
const cls=ds=>{ds=ds.filter(d=>d>1).sort((a,b)=>a-b);let [a,b,c]=ds;if(ds.length<2)return null;if(ds.length===2)return a===b?'A':b%a===0?'B':gcd(a,b)===1?'C':'D';return a===c?'E':ds.reduce(lcm)===c?'F':a===b||b===c?'G':gcd(a,b)===1&&gcd(a,c)===1&&gcd(b,c)===1?'H':'I'};
const ekey=eff=>[...eff].sort((a,b)=>a[0]-b[0]||a[1]-b[1]).map(x=>x.join('/')).join('|'),ckey=eff=>[ekey(eff),ekey(eff.map(([n,d])=>[-n,d]))].sort()[0];
const effective=(t,o)=>t.map(([n,d],i)=>[i&&o[i-1]==='-'?-n:n,d]);
const mc=([n,d])=>!n?0:2*Math.abs(n)<d?1:Math.abs(n)<d?2:Math.abs(n)<2*d?3:Math.abs(n)<3*d?4:5,kc=([n,d])=>d===1?-1:Math.max(Math.abs(n),d)<10?0:Math.max(Math.abs(n),d)<=20?1:2;
const kind=([n,d])=>!n?'zero':d===1?'integer':Math.abs(n)<d?'T':'K',tk=t=>t.filter(x=>x[1]>1).map(([n,d])=>Math.abs(n)<d?'T':'K').join('');
const pattern=(raw,o,N)=>{if(raw.length===3)return o;const [a,b]=raw.map(x=>sign(x[0]));return o==='+'?(a>0?(b>0?'P1':'M1'):(b>0?'M2':'M3')):(a>0?(b>0?(N>=0?'P2':'M4'):'M5'):(b>0?'M6':'M7'))};
const IDS=new Map(SH.flatMap((sh,i)=>(i<3?['+','-']:OPS).map(o=>sh+o)).map((x,i)=>[x,String(i)]));
function question(q,o,p){let t=effective(q.e,o);return{number:0,terms:t,ops:[...o],id:IDS.get(SH[q.id]+o),attrs:{denominator_class:q.c,r:q.r,tk:tk(t),pattern:p,negative_count:t.filter(x=>x[0]<0).length,answer_type:kind(q.a)},answer:q.a}}
function values(im,nm,dm){return {I:range(im).map(i=>[i+1,1]),F:range(dm-1).flatMap(d=>range(nm).map(n=>[n+1,d+2]).filter(([n,d])=>gcd(n,d)===1))}}
const bkey=(...x)=>x.join('|');
function inventory(phase,ids,pats,p,cs){
 const early=phase==='early',by=new Map(),buckets=new Map();
 for(const id of new Set(ids)){
  const sh=SH[id],k=sh.length,[im,nm,dm,lim]=early?[5,9,9,24]:k===2?[9,15,12,60]:[5,9,9,36],v=values(im,nm,dm);
  const allowedPats=new Set(ids.flatMap((x,i)=>x===id?[pats[i]]:[]));
  const classSet=id===3?new Set([p.id3_class]):[0,4,5,6].includes(id)?new Set(cs):new Set([null]);
  const signopts=signs(k).map(ss=>{
   const en=ss.filter(s=>s<0).length;
   if(k===2)return [ss,Object.entries(PAT).filter(([pat,[s0,s1,op]])=>allowedPats.has(pat)&&s0===ss[0]&&s1*(op==='-'?-1:1)===ss[1]).map(([pat])=>[pat])];
   if(en===0||en===k)return [ss,[]];
   return [ss,[...allowedPats].map(o=>[o,ss.filter((x,j)=>x*(j&&o[j-1]==='-'?-1:1)<0).length,en]).filter(x=>drows.some(row=>row[x[0]][0]===x[1]&&row[x[0]][1]===x[2]))];
  }).filter(x=>x[1].length);
  // Absolute-value tuples are streamed; no full Cartesian array and no cache
  // beyond this request. Branches outside drawn categories cannot satisfy it.
  const byDen=new Map([[1,v.I],...range(dm-1).map(i=>[i+2,v.F.filter(x=>x[1]===i+2)])]);
  const denominatorRows=product([...sh].map(ch=>ch==='I'?[1]:range(dm-1).map(i=>i+2)));
  for(const ds of denominatorRows){
   // Denominator-only predicates are independent of all numerator and sign choices.
   const c=cls(ds);if(!classSet.has(c))continue;
   const L=ds.reduce(lcm);if(L>(k===3&&c==='H'?60:lim))continue;
   const options=ds.map(d=>byDen.get(d).filter(x=>x[0]*(L/d)<=99)),z=[];
   function rec(j){
    if(j<k){for(const x of options[j]){if(z.includes(x))continue;z.push(x);rec(j+1);z.pop()}return}
    const imp=z.filter(([n,d])=>d>1&&n>d).length,dig=sum(z.map(([n,d])=>+(n>=10)+ +(d>=10)));
    if(imp>(early?1:2)||dig>2)return;
    const raw=z.map(([n,d])=>n*(L/d));
    for(const [ss,ps] of signopts){
     const ns=raw.map((n,i)=>n*ss[i]),N=sum(ns);
     if(Math.abs(N)>99||k===3&&(sum(ns.filter(x=>x>0))>99||sum(ns.filter(x=>x<0))< -99))continue;
     const g=gcd(N,L),a=[N/g,L/g],r=!N?3:a[1]===1?2:g>1?1:0;
     if(early?r!==({A:2,B:1,C:0,D:0,null:0}[c]):(id===3&&p.id3_r!==null?r!==p.id3_r:r>=2))continue;
     const e=z.map(([n,d],i)=>[n*ss[i],d]),q={id,e,a,c,r,imp,dig},s=sign(a[0]);
     for(const [pat,dn,en] of ps){
      if(pat==='P2'&&N<0||pat==='M4'&&N>=0)continue;
      const key=k===2?bkey(id,pat,c,r,imp,s,...(early?[]:[+(dig>0)])):bkey(id,pat,c,r,imp,s,dn,en);
      if(!by.has(key)){by.set(key,[]);buckets.set(key,new Map())}
      by.get(key).push(q);
      const mk=mc(a)+','+kc(a),bucket=buckets.get(key);if(!bucket.has(mk))bucket.set(mk,[]);bucket.get(mk).push(q);
     }
    }
   }
   rec(0);
  }
 }
 return {by,buckets};
}
const drawEarly=r=>{let sub=pick(['M5','M7'],r);return {integer_id:pick(['IF','FI'],r),integer_slot:Math.floor(r()*6),addition:pick(['M1','M2'],r),subtraction:sub,other_subtraction:pick(['M4','M5','M6','M7'].filter(x=>x!==sub),r),extra_class:pick(['C','D'],r)}};
function drawLate(r){let p=drawEarly(r);p.integer_slot=Math.floor(r()*3);p.addition=pick(['M1','M2','M3'],r);p.second_id=pick(SH.slice(4,7),r);p.third_id=pick(r()<.5?SH.slice(4,7).filter(x=>x!==p.second_id):SH.slice(7),r);p.extra_class=SH.indexOf(p.third_id)<7?pick(['C','D'],r):null;p.ops3=shuffle(['+-','-+','--'],r);let x=r();p.id3_class=x<.3?'F':x<.5?'G':x<.75?'H':'I';p.id3_r=p.id3_class==='F'?pick([2,3],r):null;p.positive_count=p.id3_r===3?pick([2,3],r):3;p.two_digit_questions=pick([1,2],r);p.normalized_structure='I';return p}
const rows=product(['+-','-+','--'].map(o=>signs(3).map(ss=>[ss.filter(x=>x<0).length,ss.filter((x,j)=>x*(j&&o[j-1]==='-'?-1:1)<0).length]))).filter(x=>x.map(y=>y[0]).sort().join()==='1,2,3'&&x.map(y=>y[1]).sort().join()==='1,1,2');
const drows=[...new Map(rows.map(x=>[JSON.stringify(x),Object.fromEntries(['+-','-+','--'].map((op,i)=>[op,x[i]]))])).values()];
const target=(p,early)=>early?[[0,1,2,2,1,0],[3,1,1],3]:p.id3_r===2?[[0,1,1,2,1,1],[2,2,1],2]:p.id3_r===3?[[1,1,1,2,1,0],[2,2,1],2]:[[0,1,2,1,1,1],[2,2,2],3];
function containsTerms(small,big,neg=false){
 const counts=new Map();for(const [n,d] of big){const k=n+'/'+d;counts.set(k,(counts.get(k)||0)+1)}
 for(const [n,d] of small){const k=(neg?-n:n)+'/'+d,rem=counts.get(k)||0;if(!rem)return false;counts.set(k,rem-1)}
 return true;
}
function valid(q,old){return old.every(p=>!p||!(qkey(p)===qkey(q)||Math.abs(p.a[0])===Math.abs(q.a[0])&&p.a[1]===q.a[1]||p.e.length!==q.e.length&&(()=>{const [a,b]=p.e.length<q.e.length?[p.e,q.e]:[q.e,p.e];return containsTerms(a,b)||containsTerms(a,b,true)})()))}
const qkey=q=>q.key??(q.key=ckey(q.e));
const histScore=(qs,h)=>qs.filter(x=>h.has(qkey(x))).length;
function frequency(qs,early){
 const groups=range(early?2:4).map(()=>new Map());
 function add(g,n){groups[g].set(n,(groups[g].get(n)||0)+1)}
 for(const q of qs)for(const [n,d] of q.e){add(early?0:+(Math.abs(n)>=10),Math.abs(n));if(d>1)add(early?1:2+ +(d>=10),d)}
 let p=0n,d=1n;
 for(const g of groups){const a=[...g.values()],n=sum(a);if(n<2)continue;const up=BigInt(sum(a.map(x=>x*(x-1)))),down=BigInt(n*(n-1));p=p*down+up*d;d*=down}
 return [p,d];
}
const freqCmp=(a,b)=>{const x=a[0]*b[1],y=b[0]*a[1];return x<y?-1:x>y?1:0};
function orderScore(qs,pats,early,r=null){
 const bs=early?2:3,orders=perms(range(bs)).flatMap(a=>perms(range(6-bs).map(i=>i+bs)).map(b=>a.concat(b)));
 let best=null,ties=[];
 for(const ord of orders){
  const ops=ord.map(i=>PAT[pats[i]]?.[2]||pats[i]),sg=ord.map(i=>sign(qs[i].a[0])),rr=ord.map(i=>qs[i].r),
   score=[sum(range(4).map(i=>+(ops[i]===ops[i+1]&&ops[i]===ops[i+2])+ +(sg[i]!==0&&sg[i]===sg[i+1]&&sg[i]===sg[i+2]))),sum(range(5).map(i=>+(rr[i]===rr[i+1])))];
  if(!best||cmp(score,best)<0){best=score;ties=[ord]}else if(cmp(score,best)===0)ties.push(ord);
 }
 return [best,r?pick(ties,r):ties[0]];
}
function exam(phase,seed,previous){
 let r=random(seed),early=phase==='early',p=early?drawEarly(r):drawLate(r),ids=early?Array(6).fill(0):[0,0,0,3,SH.indexOf(p.second_id),SH.indexOf(p.third_id)],pats=early?['P1','P2','M3',p.addition,p.subtraction,p.other_subtraction]:[p.addition,p.subtraction,p.other_subtraction,...p.ops3];
 ids[p.integer_slot]=SH.indexOf(p.integer_id);let cs=early?['A','B','C','D',p.extra_class]:['B','C','D',...(p.extra_class?[p.extra_class]:[])],{by,buckets}=inventory(phase,ids,pats,p,cs),slots=range(6).filter(i=>[0,4,5,6].includes(ids[i])),h=new Set(previous.map(q=>ckey(effective(q.terms,q.ops)))),[mt,kt,tt]=target(p,early),attempts=0;
 let arrangements=shuffle(uniqperms(cs).flatMap(cc=>(early?[{}]:drows).map(row=>[cc,row])),r),best=null,bestKeys=null,bestScore=null;
 const objective=(qs,ord)=>{let m=range(6).map(i=>qs.filter(q=>mc(q.a)===i).length),k=range(3).map(i=>qs.filter(q=>kc(q.a)===i).length);return [Math.abs(qs.filter(q=>kind(q.a)==='T').length-tt),sum(m.map((n,i)=>Math.abs(n-mt[i])))/2,sum(k.map((n,i)=>Math.abs(n-kt[i])))/2,histScore(qs,h),ord??orderScore(qs,pats,early)[0][0]]};
 for(let mode of [2,1,0]){for(let [cc,row] of arrangements){attempts++;let cm=Object.fromEntries(slots.map((i,j)=>[i,cc[j]]));if(!early)cm[3]=p.id3_class;
 let opts=ids.map((id,i)=>{let c=cm[i]??null,ps=pats[i],out=[];let rr=early?[c==='A'?2:c==='B'?1:0]:i===3&&p.id3_r!==null?[p.id3_r]:[0,1];
 for(let [rv,imp,s,dig] of product([rr,early?[0,1]:[0,1,2],[-1,...(!early?[0]:[]),1],early||i>=3?[0]:[0,1]])){
 let key=bkey(id,ps,c,rv,imp,s,...(early?[]:i<3?[dig]:row[ps]));if(!by.has(key))continue;
 let lists=mode?[...buckets.get(key)]:[['-1,-1',by.get(key)]];
 for(let [mk,pool] of lists){let [m,k]=mk.split(',').map(Number);out.push({key,pool,m,k,v:[+(rv===1),imp,+(s===1),dig]})}
 }return shuffle(out,r)});
 if(opts.some(a=>!a.length))continue;
 let ix=range(6).sort((a,b)=>opts[a].length-opts[b].length),chosen=Array(6),qs=Array(6),budget=4000,limits=early?[1,3,4,0]:[2,5,p.positive_count,p.two_digit_questions],memo=new Set();
 function solve(d,rem,mm,kk){if(--budget<0)return false;if(d===6){if(rem.some(Boolean)||mode&&mm.some(Boolean)||mode===2&&kk.some(Boolean))return false;
 let order=range(6).sort((a,b)=>chosen[a].pool.length-chosen[b].pool.length);function choose(j){if(j===6)return true;let i=order[j];for(let q of sample(chosen[i].pool,50,r).sort((a,b)=>+h.has(qkey(a))- +h.has(qkey(b)))){if(valid(q,qs)){qs[i]=q;if(choose(j+1))return true;qs[i]=undefined}}return false}return choose(0)}
 let state=[d,...rem,...mm,...kk].join(',');if(memo.has(state))return false;
 let i=ix[d];for(let o of opts[i]){let nx=rem.map((x,j)=>x-o.v[j]);if(nx.some(x=>x<0)||mode&&mm[o.m]===0||mode===2&&o.k>=0&&kk[o.k]===0)continue;let nm=mm.slice(),nk=kk.slice();if(mode)nm[o.m]--;if(mode===2&&o.k>=0)nk[o.k]--;chosen[i]=o;if(solve(d+1,nx,nm,nk))return true;if(budget<0)break}memo.add(state);return false}
 if(solve(0,limits,mode?mt:[],mode===2?kt:[])){let score=objective(qs);if(!bestScore||cmp(score,bestScore)<0){best=qs.slice();bestKeys=chosen.map(x=>x.key);bestScore=score}if(score.slice(0,4).every(x=>!x)&&(!score[4]||attempts>10))break}
 }
 if(best)break
 }
 if(!best)return {ok:false,code:'SEARCH_LIMIT_UNPROVEN'};
 // Improve order within fixed categorical signature first, then numerical balance.
 let fs=frequency(best,early);for(let sweep=0;sweep<2;sweep++)for(let i of shuffle(range(6),r)){for(let q of sample(by.get(bestKeys[i]),35,r)){if(!valid(q,best.filter((_,j)=>i!==j)))continue;let z=best.slice();z[i]=q;let score=objective(z,bestScore[4]),f=frequency(z,early);if(cmp(score,bestScore)<0||cmp(score,bestScore)===0&&freqCmp(f,fs)<0){best=z;bestScore=score;fs=f}}}
 let [,o]=orderScore(best,pats,early,r);let questions=o.map(i=>question(best[i],PAT[pats[i]]?.[2]||pats[i],pats[i]));questions.forEach((q,i)=>{q.number=i+1;q.attrs.learning=false});return {questions,plan:p}
}
const PI=[[80,10,10,0,0,0,0,0,0,0],[64,8,8,8,3,3,3,1,1,1],[56,7,7,12,4,4,4,2,2,2],[48,6,6,16,6,6,6,2,2,2],[40,5,5,20,7,7,7,3,3,3]],PC=[[20,20,20,20,0,0,0,0,0,20],[12,18,23,20,1,2,2,1,2,19],[8,14,24,22,1,3,3,2,3,20],[7,13,24,22,2,4,3,3,4,18],[6,11,22,22,2,4,4,5,5,19]],PT=[[12,8,48,12,12,8,0,0,0,0,0,0,0,0],[12,7,40,12,12,9,3,1,1,1,1,0,1,0],[12,8,36,11,11,10,2,2,2,1,2,1,1,1],[10,8,30,12,12,12,2,2,2,2,2,2,2,2],[9,10,25,12,12,12,2,3,3,3,3,2,2,2]],PR=[[84,8,6,2],[78,14,6,2],[74,20,4,2],[70,24,4,2],[66,28,4,2]],PA=[[58,34,6,2],[50,42,6,2],[48,46,4,2],[46,48,4,2],[44,50,4,2]],LIM=[[5,9,9,24],[5,9,9,36],[9,12,10,48],[9,15,12,60],[9,15,12,60]],TKS=['T','K','TT','TK','KT','KK','TTT','TTK','TKT','TKK','KTT','KTK','KKT','KKK'],DS=[...'ABCDEFGHI',null],AK=['T','K','integer','zero'],B1=[['A',0,7,6],['B',0,6,7],['C',0,7,6],['D',0,6,7],[null,1,4,3],[null,2,3,4]],BM=[M,M,M,M,['M1','M5','M7'],['M2','M4','M6']];
// Approved 001–013 sequence. Select directly from mathematical candidates,
// with exact mutually exclusive R, answer-kind and operand-kind residuals.
function elementaryPrefix(seed){
 const rng=random(seed+'|prefix'),ops='++-+--+-+-+-+',group=[0,0,0,1,1,1,2,2,3,3,3,3,3];
 const R=[[3,0,0,0],[0,3,0,0],[0,0,2,0],[2,1,1,1]],
       A=[[2,1,0,0],[2,1,0,0],[0,0,2,0],[2,1,1,1]],
       T={TT:9,TK:1,KT:2,KK:1};
 const lists={'+':[],'-':[]},used=new Set(),out=[],den=new Map(),num=new Map();let visits=0;
 for(let d=2;d<=12;d++)for(let a=1;a<3*d;a++)for(let b=1;b<3*d;b++){
  if(gcd(a,d)!==1||gcd(b,d)!==1)continue;
  for(const o of ['+','-']){
   if(o==='+'?a===b:a<b)continue;
   const N=o==='+'?a+b:a-b,g=gcd(N,d),ans=[N/g,d/g],r=!N?3:ans[1]===1?2:g>1?1:0;
   const raw=[[a,d],[b,d]],t=tk(raw),k=AK.indexOf(kind(ans)),key=ekey(effective(raw,o));
   lists[o].push({raw,o,r,k,t,key,d,rank:rng()});
  }
 }
 const dfs=i=>{
  if(i===13)return true;
  if(++visits>20000)throw Error('PREFIX_SEARCH_LIMIT_UNPROVEN');
  const g=group[i],o=ops[i];
  const options=lists[o].filter(c=>R[g][c.r]>0&&A[g][c.k]>0&&T[c.t]>0&&(!i?c.t==='TT':c.d!==out[i-1].d)&&!used.has(c.key));
  // Normalized occurrence improvement, deterministic ties; no fixed frequency cap.
  const score=c=>{const [a,b]=c.raw.map(t=>t[0]),na=num.get(a)||0,nb=num.get(b)||0;return 11*(4*(den.get(c.d)||0)+4)+35*(a===b?4*na+4:2*na+2*nb+2)};
  options.sort((a,b)=>score(a)-score(b)||a.rank-b.rank);
  for(const c of options){
   R[g][c.r]--;A[g][c.k]--;T[c.t]--;used.add(c.key);out.push(c);
   den.set(c.d,(den.get(c.d)||0)+2);for(const t of c.raw)num.set(t[0],(num.get(t[0])||0)+1);
   if(dfs(i+1))return true;
   for(const t of c.raw)num.set(t[0],num.get(t[0])-1);den.set(c.d,den.get(c.d)-2);
   out.pop();used.delete(c.key);T[c.t]++;A[g][c.k]++;R[g][c.r]++;
  }return false;
 };
 if(!dfs(0))throw Error('PREFIX_SEARCH_UNPROVEN');
 return out;
}
// A denominator multi-set includes implicit integer denominator 1.
const denominatorKey=terms=>terms.map(t=>t[1]).sort((a,b)=>a-b).join(':');
// Fixed block order, deterministic easy-first / shuffled priority, with
// exact residual colour-count necessary-and-sufficient test for a single block.
// Cross-block endpoints are backtracked; a search limit is never a proof.
function orderPracticeBlocks(blocks,initial){
 let nodes=0,out=[];
 const remainingPossible=(rows,prior)=>{
  const counts=new Map();for(const q of rows){const k=denominatorKey(q.e);counts.set(k,(counts.get(k)||0)+1)}
  return [...counts].every(([k,n])=>n<=(k===prior?Math.floor(rows.length/2):Math.ceil(rows.length/2)));
 };
 const dfs=(bi,rows,prev)=>{
  if(++nodes>50000)return false;
  if(!rows.length){if(bi+1===blocks.length)return true;return dfs(bi+1,blocks[bi+1],prev)}
  if(!remainingPossible(rows,prev))return false;
  const tried=new Set();
  for(let i=0;i<rows.length;i++){
   const q=rows[i],k=denominatorKey(q.e);if(k===prev||tried.has(k))continue;tried.add(k);
   const rest=rows.slice(0,i).concat(rows.slice(i+1));
   if(!remainingPossible(rest,k))continue;
   out.push(q);if(dfs(bi,rest,k))return true;out.pop();
  }return false;
 };
 return dfs(0,blocks[0],initial)?out:null;
}
function practice(stage,seed,previous,allowReuse=false,exact=false,priorProof=null,proofRow=null){
 const i=stage-1,[im,nm,dm,lim]=LIM[i],rng=random(seed),v=values(im,nm,dm),hist=new Set(previous.map(q=>ekey(effective(q.terms,q.ops)))),pools=new Map();let checks=0;
 const exactDeadline=performance.now()+12000,exactMaxChecks=18000000;let proof=null;
 const historyCount=new Map(),historyLast=new Map();if(allowReuse)previous.forEach((q,j)=>{let k=ekey(effective(q.terms,q.ops));historyCount.set(k,(historyCount.get(k)||0)+1);historyLast.set(k,j)});
 const priority=k=>[historyCount.get(k)||0,historyLast.get(k)??-1];
 const constraints=[],axes=new Map(),prefix=stage===1?elementaryPrefix(seed):[];
 function axis(name,vals,lo,hi=lo){for(let j=0;j<vals.length;j++){let k=name+'|'+vals[j];axes.set(k,constraints.length);constraints.push([lo[j],hi[j]])}}
 axis('cls',DS,PC[i]);axis('tk',TKS,PT[i]);axis('r',range(4),PR[i]);axis('a',AK,PA[i]);
 if(stage===1){let dks=[];for(let a=2;a<=9;a++)for(let b=a;b<=9;b++)if(lcm(a,b)<=24)dks.push('0:'+a+','+b);for(let id of [1,2])for(let d=2;d<=9;d++)dks.push(id+':'+d);axis('dk',dks,dks.map(()=>1),dks.map(()=>100));axis('extraD',[10,11,12], [0,0,0],[13,13,13]);
 // Technical upper bounds make each non-prefix block reorderable. These
 // apply only to candidate selection, not the independent acceptance rules.
 const caps=[];for(let j=0;j<B1.length;j++){const[c,id,a,b]=B1[j];const keys=dks.filter(k=>k.startsWith(id+':')&&(id!==0||cls(k.split(':')[1].split(',').map(Number))===c));for(const k of keys){if(j!==0)caps.push(['P|'+k,Math.ceil((a+b)/2)]);caps.push(['M|'+k,Math.ceil(BM[j].length/2)])}}axis('blockDen',caps.map(x=>x[0]),caps.map(()=>0),caps.map(x=>x[1]))}
 else{let e=[0,20,15,10,5][i],n=[0,20,30,40,50][i];axis('pat',['P1','P2',...M],[e,e,6,6,5,6,6,5,6]);axis('neg',range(4),[n/10,n*.4,n*.4,n/10]);axis('op',OPS,[[5,5,5,5],[7,8,8,7],[10,10,10,10],[12,13,13,12]][i-1])}
 if(stage>=4&&!exact)axis('single',range(dm-1).map(x=>x+2),range(dm-1).map(()=>1),range(dm-1).map(()=>2));
 if(proofRow!==null&&(!constraints[proofRow]||constraints[proofRow][0]===0))proofRow=null;const rowKeys=new Set();
 function add(raw,o,id,overrideSlot=null){checks++;if(exact&&checks%4096===0&&(checks>exactMaxChecks||performance.now()>exactDeadline))throw Error('EXACT_ENUMERATION_LIMIT (not a mathematical exhaustion proof)');let e=effective(raw,o),L=e.map(x=>x[1]).reduce(lcm),ns=e.map(([n,d])=>n*L/d),N=sum(ns);if(L>lim||Math.max(...ns.map(Math.abs))>99||Math.abs(N)>99||raw.length===3&&raw.every(x=>x[0]>0)&&N>=0)return;let g=gcd(N,L),a=[N/g,L/g],c=cls(raw.map(x=>x[1])),rr=!N?3:a[1]===1?2:g>1?1:0,p=pattern(raw,o,N),dks=raw.filter(x=>x[1]>1).map(x=>x[1]).sort((a,b)=>a-b).join(','),key=ekey(e);
 if(!allowReuse&&hist.has(key))return;
 let ai=[axes.get('cls|'+c),axes.get('tk|'+tk(raw)),axes.get('r|'+rr),axes.get('a|'+kind(a))];
 if(stage===1){const dkey=id+':'+dks;ai.push(axes.get('dk|'+dkey)??axes.get('extraD|'+raw[0][1]));if(!overrideSlot){const cap=axes.get('blockDen|'+p[0]+'|'+dkey);if(cap!==undefined)ai.push(cap)}}else if(id<3)ai.push(axes.get('pat|'+p));else ai.push(axes.get('neg|'+raw.filter(x=>x[0]<0).length),axes.get('op|'+o));
 if(stage>=4&&!exact&&raw.filter(x=>x[1]>1).length===1)ai.push(axes.get('single|'+dks));
 if(ai.some(j=>j===undefined||constraints[j][1]===0))return;
 store(id,e,a,c,rr,key,o,p,dks,ai,overrideSlot);
 }
 function store(id,e,a,c,rr,key,o,p,dks,ai,overrideSlot=null){
 if(exact&&proofRow!==null){if(ai.includes(proofRow)&&rowKeys.size<constraints[proofRow][0])rowKeys.add(key);return}
 const slotkey=overrideSlot??(stage===1?[id,c,p].join('|'):String(id)),sig=ai.join(',')+(stage>=4&&e.filter(x=>x[1]>1).length===1?'|'+dks:'');
 if(!pools.has(slotkey))pools.set(slotkey,new Map());let pool=pools.get(slotkey);if(!pool.has(sig))pool.set(sig,{ai,q:new Map()});let b=pool.get(sig);if(!b.q.has(key)){let cand={id,e,a,c,r:rr,key,o,p};if(b.q.size<100)b.q.set(key,cand);else if(allowReuse){let worst;for(let k of b.q.keys())if(worst===undefined||cmp(priority(k),priority(worst))>0)worst=k;if(cmp(priority(key),priority(worst))<0){b.q.delete(worst);b.q.set(key,cand)}}}
 }
 // Full 3-term enumeration: normalized signs first, then each display operator.
 // Absolute denominator arithmetic and mathematical keys are computed once per
 // normalized term tuple, not repeated for all four equivalent displays.
 function exactThree(id,ds,vd){
 const ss=signs(3);
 for(let dd of ds){let L=dd.reduce(lcm),c=cls(dd),dks=dd.filter(x=>x>1).sort((a,b)=>a-b).join(','),ci=axes.get('cls|'+c);if(constraints[ci][1]===0)continue;
 for(let a of vd[dd[0]]){let x=a[0]*L/dd[0];if(x>99)continue;for(let b of vd[dd[1]]){let y=b[0]*L/dd[1];if(y>99)continue;for(let z of vd[dd[2]]){let w=z[0]*L/dd[2];if(w>99)continue;
 let abs=[a,b,z],ti=axes.get('tk|'+tk(abs));if(constraints[ti][1]===0)continue;
 for(let sv of ss){checks+=4;if(checks%4096<4&&(checks>exactMaxChecks||performance.now()>exactDeadline))throw Error('EXACT_ENUMERATION_LIMIT (not a mathematical exhaustion proof)');let N=x*sv[0]+y*sv[1]+w*sv[2];if(Math.abs(N)>99)continue;
 let g=gcd(N,L),ans=[N/g,L/g],rr=!N?3:ans[1]===1?2:g>1?1:0,ri=axes.get('r|'+rr),ki=axes.get('a|'+kind(ans));if(constraints[ri][1]===0||constraints[ki][1]===0)continue;
 if(proofRow!==null&&proofRow<axes.get('neg|0')&&![ci,ti,ri,ki].includes(proofRow))continue;
 let e=abs.map(([n,d],j)=>[n*sv[j],d]),key=ekey(e);if(!allowReuse&&hist.has(key))continue;
 for(let o of OPS){let neg=+(sv[0]<0)+ +(sv[1]*(o[0]==='-'?-1:1)<0)+ +(sv[2]*(o[1]==='-'?-1:1)<0);if(neg===0&&N>=0)continue;let ai=[ci,ti,ri,ki,axes.get('neg|'+neg),axes.get('op|'+o)];if(ai.some(j=>j===undefined||constraints[j][1]===0))continue;store(id,e,ans,c,rr,key,o,o,dks,ai)}
 }
 }}}}
 }
 for(let id=0;id<10;id++){if(!PI[i][id])continue;let sh=SH[id];if(sh.length===2){for(let a of v[sh[0]])for(let b of v[sh[1]])for(let ss of signs(2))for(let o of ['+','-'])add([a,b].map(([n,d],j)=>[n*ss[j],d]),o,id)}
 else{let ds=product([...sh].map(ch=>ch==='I'?[1]:range(dm-1).map(j=>j+2))).filter(ds=>ds.reduce(lcm)<=lim),vd={};for(let d=1;d<=dm;d++)vd[d]=(d===1?v.I:v.F.filter(x=>x[1]===d));if(exact){exactThree(id,ds,vd)}else{let n=Math.max(100,Math.floor(34000/ds.length));for(let dd of ds)for(let k=0;k<n;k++){let raw=dd.map(d=>[pick(vd[d],rng)[0]*pick([1,-1],rng),d]);add(raw,pick(OPS,rng),id)}}}
 if(exact&&(checks>exactMaxChecks||performance.now()>exactDeadline))throw Error('EXACT_ENUMERATION_LIMIT (not a mathematical exhaustion proof)');
 if(exact&&proofRow!==null&&rowKeys.size>=constraints[proofRow][0])return {exactProof:{status:'need_full_allocation',reason:'targeted row has sufficient distinct keys'},candidate_count:checks};
 if(exact&&!allowReuse&&stage!==1&&proofRow===null){const distinct=new Set([...pools.get(String(id))?.values()||[]].flatMap(c=>[...c.q.keys()])).size,need=PI[i][id];if(distinct<need){return {exactProof:{status:'infeasible',certificate:{type:'full_shape_distinct_deficit',shape:SH[id],available:distinct,required:need},enumeratedChecks:checks},candidate_count:checks}}}
 }
 if(exact&&proofRow!==null)return {exactProof:{status:'infeasible',certificate:{type:'full_quota_distinct_deficit',row:proofRow,axis:[...axes].find(([,j])=>j===proofRow)?.[0],available:rowKeys.size,required:constraints[proofRow][0]},enumeratedChecks:checks},candidate_count:checks};
 let slots=[];
 if(stage===1){for(let k=0;k<13;k++){const c=prefix[k],slot='prefix|'+k;add(c.raw,c.o,0,slot);slots.push(slot)}for(let j=0;j<B1.length;j++){let[c,id,a,b]=B1[j];for(let [p,n] of [...(j===0?[]:[['P1',a],['P2',b]]),...BM[j].map(p=>[p,1])])for(let k=0;k<n;k++)slots.push([id,c,p].join('|'))}}
 else PI[i].forEach((n,id)=>{for(let j=0;j<n;j++)slots.push(String(id))});
 let exactAssigned=null;
 if(exact&&!allowReuse){
  const GROUPS=[...new Set(slots)].map(k=>({need:slots.filter(x=>x===k).length,cats:[...pools.get(k)?.values()||[]].map(c=>({rows:c.ai,keys:[...c.q.keys()],value:c.q}))}));
  const r=exactAllocation(GROUPS,constraints,{maxNodes:300000,deadline:exactDeadline});proof={status:r.status,reason:r.reason,certificate:r.certificate,nodes:r.nodes,matchCalls:r.matchCalls,enumeratedChecks:checks};
  if(r.status!=='feasible')return {exactProof:proof,candidate_count:checks};
  exactAssigned=r.witness.map(w=>w.value.get(w.key));
 }
 function place(assigned,restart,t0){ let out,blocks=[],head=[];
 const difficulty=q=>{let L=q.e.map(x=>x[1]).reduce(lcm);return[L,Math.max(...q.e.map(x=>x[1])),Math.max(...q.e.map(([n,d])=>Math.abs(n*L/d))),Math.abs(sum(q.e.map(([n,d])=>n*L/d)))]};
 if(stage===1){
  head=assigned.slice(0,13);
  const rest=assigned.slice(13);
  for(let j=1;j<B1.length;j++){let[c,id]=B1[j];blocks.push(rest.filter(q=>q.id===id&&q.c===c&&q.p[0]==='P').sort((a,b)=>cmp(difficulty(a),difficulty(b))))}
  for(let j=0;j<B1.length;j++){let[c,id]=B1[j];blocks.push(rest.filter(q=>q.id===id&&q.c===c&&q.p[0]==='M').sort((a,b)=>cmp(difficulty(a),difficulty(b))))}
 } else if(stage===2)blocks=[shuffle(assigned.filter(q=>q.id<3),rng),...range(7).map(j=>shuffle(assigned.filter(q=>q.id===j+3),rng))];
 else if(stage===3||stage===4){let first=[],rest=assigned.filter(q=>q.id>=3);for(let id=0;id<3;id++){let a=shuffle(assigned.filter(q=>q.id===id),rng),n=(stage===3?[40,5,5]:[24,3,3])[id];first.push(...a.slice(0,n));rest.push(...a.slice(n))}blocks=[shuffle(first,rng),shuffle(rest,rng)]}
 else blocks=[shuffle(assigned,rng)];
 const priorKey=head.length?denominatorKey(head.at(-1).e):previous.length?denominatorKey(previous.at(-1).terms):null;
 const tail=orderPracticeBlocks(blocks,priorKey);if(!tail)return null;
 out=head.concat(tail);if(out.length!==100)throw Error('PRACTICE_LAYOUT_COUNT');
 let questions=out.map(q=>question(q,q.o,q.p));questions.forEach((q,i)=>{q.number=(stage-1)*100+i+1;q.attrs.learning=stage===1||stage===2&&i>=80});
 return {questions,plan:{stage,layout:'approved stage blocks',...(allowReuse?{reuse_fallback:true,reused:out.filter(q=>hist.has(q.key)).length,exactProof:{status:'infeasible',certificate:priorProof.certificate}}:{})}}
 }
 if(exactAssigned){const result=place(exactAssigned,0,performance.now());if(!result)return {ok:false,code:'SEARCH_LIMIT_UNPROVEN'};return result}
 let opts=slots.map(k=>{if(!pools.has(k))throw Error('practice candidate pool exhausted (no approved reuse rule applied): '+k);return [...pools.get(k).values()]}),best=null,score=Infinity,t0=performance.now();
 // Sampled-catalog impossibility is only a trigger for the full oracle, never proof.
 for(let row=0;row<constraints.length;row++){let hi=0,lo=0;for(let slot of opts){if(slot.some(c=>c.ai.includes(row)))hi++;if(slot.every(c=>c.ai.includes(row)))lo++}if(hi<constraints[row][0])throw Error('practice quota residual (sample catalog lower bound) row '+row);if(lo>constraints[row][1])throw Error('practice quota residual (sample catalog upper bound) row '+row);}
 const loss=(n,[lo,hi])=>n<lo?(lo-n)**2:n>hi?(n-hi)**2:0;
 // Exact quota satisfaction via seeded stochastic local search. No acceptance of residual violations.
 for(let restart=0;restart<60&&score!==0;restart++){
 let chosen=opts.map(o=>pick(o,rng)),locked=new Map();
 // If the unused reserve is small, first place every individually available unused key
 // into a distinct eligible categorical slot; then fill remaining quotas around them.
 if(allowReuse){let reserves=new Map();for(let j=0;j<opts.length;j++)for(let cat of opts[j])for(let k of cat.q.keys())if(!hist.has(k)){if(!reserves.has(k))reserves.set(k,[]);reserves.get(k).push([j,cat])}if(reserves.size<=100)for(let [k,choices] of [...reserves].sort((a,b)=>a[1].length-b[1].length)){let z=shuffle(choices,rng).find(([j])=>!locked.has(j));if(z){chosen[z[0]]=z[1];locked.set(z[0],k)}}}
 let mutable=range(100).filter(j=>!locked.has(j)),counts=constraints.map(()=>0);for(let x of chosen)for(let j of x.ai)counts[j]++;let cost=sum(counts.map((n,j)=>loss(n,constraints[j])));
 const change=(old,nu)=>{let delta=0;for(let j of old.ai){delta+=loss(counts[j]-1,constraints[j])-loss(counts[j],constraints[j]);counts[j]--}for(let j of nu.ai){delta+=loss(counts[j]+1,constraints[j])-loss(counts[j],constraints[j]);counts[j]++}return delta};
 for(let iter=0;iter<400000&&cost;iter++){
 if(!mutable.length)break;let j=allowReuse?pick(mutable,rng):Math.floor(rng()*100),old=chosen[j],nu=pick(opts[j],rng);if(old===nu)continue;let delta=change(old,nu);let temp=iter<100000?1.3-iter/100000*.9:iter%40000<20000?.32:0.65;
 if(delta<=0||rng()<Math.exp(-delta/temp)){chosen[j]=nu;cost+=delta}else change(nu,old);
 }
 if(cost<score){score=cost;best=chosen.slice()}
 if(cost===0){
 // Match categorical slots to distinct unseen mathematical expressions.
 let used=new Map(),assigned=Array(100),order=range(100).sort((a,b)=>chosen[a].q.size-chosen[b].q.size);
 function aug(j,seen,unusedOnly=false){let keys=allowReuse?[...chosen[j].q.keys()].sort((a,b)=>cmp(priority(a),priority(b))):chosen[j].q.keys();for(let key of keys){checks++;if(seen.has(key)||unusedOnly&&hist.has(key))continue;seen.add(key);if(!used.has(key)||!locked.has(used.get(key))&&aug(used.get(key),seen,unusedOnly)){used.set(key,j);assigned[j]=chosen[j].q.get(key);return true}}return false}
 if(allowReuse){for(let [j,k] of locked){used.set(k,j);assigned[j]=chosen[j].q.get(k)}for(let j of order)if(!assigned[j])aug(j,new Set(),true);if(!order.filter(j=>!assigned[j]).every(j=>aug(j,new Set()))){score=1;continue}}else if(!order.every(j=>aug(j,new Set()))){score=1;continue}
 // Pairwise frequency choice, preserving categorical quotas and uniqueness.
 const totals=[[20,180,180],[31,189,189],[38,192,192],[42,198,198],[49,201,201]][i],sizes=stage===1?[im,35,11]:[im,nm,dm-1],
 weights=totals.map((n,g)=>BigInt(sizes[g])*totals.reduce((p,t,j)=>j===g?p:p*BigInt(t)**2n,1n));
 const freq=Array.from({length:3},()=>new Map()),parts=q=>q.e.flatMap(([n,d])=>d===1?[[0,Math.abs(n)]]:[[1,Math.abs(n)],[2,d]]),adj=(q,sg)=>{for(let [g,n] of parts(q))freq[g].set(n,(freq[g].get(n)||0)+sg)};
 for(let q of assigned)adj(q,1);
 for(let j of shuffle(range(100),rng)){let old=assigned[j];used.delete(old.key);adj(old,-1);let current=old,score=Infinity,rank=allowReuse?priority(old.key):[0,0];for(let q of chosen[j].q.values()){checks++;if(used.has(q.key))continue;let f=0n,h=new Map();for(let [g,n] of parts(q)){let k=g+'|'+n;h.set(k,(h.get(k)||0)+1)}for(let[k,c]of h){let[g,n]=k.split('|').map(Number);f+=BigInt(2*(freq[g].get(n)||0)*c+c*c)*weights[g]}let pr=allowReuse?priority(q.key):[0,0];if(cmp(pr,rank)<0||cmp(pr,rank)===0&&f<score){rank=pr;score=f;current=q}}assigned[j]=current;used.set(current.key,j);adj(current,1)}
 const placed=place(assigned,restart,t0);if(placed)return placed;score=1;
 }
 }
 throw Error('practice quota residual '+score+' stage '+stage)
}

function validHistoryQuestion(x){return x&&Array.isArray(x.terms)&&[2,3].includes(x.terms.length)&&x.terms.every(t=>Array.isArray(t)&&t.length===2&&Number.isSafeInteger(t[0])&&t[0]!==0&&Number.isSafeInteger(t[1])&&t[1]>0)&&Array.isArray(x.ops)&&x.ops.length===x.terms.length-1&&x.ops.every(o=>o==='+'||o==='-')}
function practiceWithProof(phase,seed,previous){
 try{return practice(phase,seed,previous)}catch(e){
  if(!/^practice (candidate pool exhausted|quota residual)/.test(e.message))throw e;
  if(phase===1)return {ok:false,code:'SEARCH_LIMIT_UNPROVEN'};
  const m=e.message.match(/sample catalog lower bound\) row (\d+)$/);
  let r=practice(phase,seed,previous,false,true,null,m?Number(m[1]):null);
  if(r.exactProof?.status==='need_full_allocation')r=practice(phase,seed,previous,false,true);
  if(r.questions)return r;
  if(r.exactProof?.status!=='infeasible')return {ok:false,code:'SEARCH_LIMIT_UNPROVEN'};
  if(!previous.length)return {ok:false,code:'EXHAUSTED_PROVEN'};
  return practice(phase,seed,previous,true,false,r.exactProof);
 }
}
// Generation version 5 is a teacher-approved nine-question delta, not a
// new random series. Preserve the version-3 mathematical stream for 010–500.
// Reconstruct the hidden original prefix before passing prior-stage history
// to the unchanged version-3 allocator; the actual v4 history is separately
// validated by the independent validator, including new mathematical keys.
const APPROVED_PREFIX_V5=Object.freeze([[7,1,9,'+'],[4,6,7,'+'],[3,2,5,'-'],[9,5,4,'+'],[7,5,6,'-'],[3,1,8,'-'],[1,8,3,'+'],[9,2,7,'-'],[2,4,5,'+']].map(Object.freeze));
function sameDenQuestion(raw,o,index){
 const e=effective(raw,o),d=raw[0][1],N=sum(e.map(x=>x[0])),g=gcd(N,d),a=[N/g,d/g],r=!N?3:a[1]===1?2:g>1?1:0;
 const q=question({id:0,e,a,c:'A',r},o,pattern(raw,o,N));q.number=index+1;q.attrs.learning=true;return q;
}
function practiceRevision5(r){
 const oldSeed=phase=>engine().practiceSeed({...metadata,generationVersion:3},phase);
 const historical=r.phase===1?[]:(()=>{
  const original=elementaryPrefix(oldSeed(1)).slice(0,9).map((x,i)=>sameDenQuestion(x.raw,x.o,i));
  return original.concat(r.previous.slice(9));
 })();
 const generated=practiceWithProof(r.phase,oldSeed(r.phase),historical);
 if(generated.ok===false||r.phase!==1)return generated;
 const revised=APPROVED_PREFIX_V5.map(([a,b,d,o],i)=>sameDenQuestion([[a,d],[b,d]],o,i));
 return {...generated,questions:revised.concat(generated.questions.slice(9))};
}
function generate(r){
 const e=engine();if(!e)return {ok:false,code:'INVALID_SETTINGS'};
 const bad=e.requestError(r,metadata);if(bad)return {ok:false,code:bad};
 if(r.mode==='practice'&&r.seed!==e.practiceSeed(metadata,r.phase))return {ok:false,code:'INVALID_SETTINGS'};
 if(!r.previous.every(validHistoryQuestion))return {ok:false,code:'INVALID_REQUEST'};
 let result;
 try{result=r.mode==='practice'?practiceRevision5(r):exam(r.phase,r.seed,r.previous)}
 catch(error){return {ok:false,code:/^(EXACT_|PREFIX_SEARCH_|practice (candidate pool exhausted|quota residual))/.test(error?.message||'')?'SEARCH_LIMIT_UNPROVEN':'GENERATOR_FAILURE'}}
 if(result.ok===false)return result;
 return {material:r.material,mode:r.mode,phase:r.phase,seed:r.seed,generationVersion:metadata.generationVersion,problemSetId:metadata.problemSetId,...result};
}
function getQuestionLabel(q){
 return q.terms.map(([n,d],i)=>{const f=d===1?String(Math.abs(n)):'\\frac{'+Math.abs(n)+'}{'+d+'}';return (i===0?'':q.ops[i-1])+(n<0?(i===0?'-'+f:'(-'+f+')'):f)}).join('');
}
function getQuestionIdentity(q,ctx){if(!ctx||!['practice','exam'].includes(ctx.mode))throw new TypeError('IdentityContext');const e=effective(q.terms,q.ops);return ctx.mode==='practice'?ekey(e):ckey(e)}
return {generate,getQuestionLabel,getQuestionIdentity};
})();

// ---- 4. 独立検証 ----
// 112104 independent rational and fixed allocation verification.
const v104=(()=>{
const SH=['FF','IF','FI','FFF','IFF','FIF','FFI','IIF','IFI','FII'],O=['++','+-','-+','--'],M=['M1','M2','M3','M4','M5','M6','M7'];
const rng=n=>Array.from({length:n},(_,i)=>i),sum=a=>a.reduce((s,x)=>s+x,0),eq=(x,y)=>JSON.stringify(x)===JSON.stringify(y),sort=x=>x.slice().sort(),count=(x,vs)=>vs.map(v=>x.filter(n=>n===v).length),freq=x=>Object.fromEntries([...new Set(x)].map(v=>[v,x.filter(n=>n===v).length])),gcd=(a,b)=>b?gcd(b,Math.abs(a)%b):Math.abs(a),lcm=(a,b)=>a*b/gcd(a,b),perms=a=>a.length?a.flatMap((v,i)=>perms(a.filter((_,j)=>j!==i)).map(xs=>[v,...xs])):[[]];
function frac(n,d){let g=gcd(n,d);return[n/g,d/g]}
const add=([n,d],[m,e])=>frac(n*e+m*d,d*e);
const ID=new Map(SH.flatMap((s,i)=>(i<3?['+','-']:O).map(o=>s+o)).map((x,i)=>[x,String(i)]));
function denClass(ds){let d=ds.filter(x=>x>1).sort((a,b)=>a-b),[a,b,c]=d;if(d.length<2)return null;let l=d.reduce(lcm);if(d.length===2)return a===b?'A':l===b?'B':gcd(a,b)===1?'C':'D';return a===c?'E':l===c?'F':new Set(d).size===2?'G':gcd(a,b)===1&&gcd(b,c)===1&&gcd(a,c)===1?'H':'I'}
const key=t=>t.slice().sort((a,b)=>a[0]-b[0]||a[1]-b[1]).map(x=>x.join('/')).join('|'),examKey=t=>[key(t),key(t.map(([n,d])=>[-n,d]))].sort()[0],cmp=(a,b)=>{for(let i=0;i<a.length;i++)if(a[i]!==b[i])return a[i]-b[i];return 0};
function contains(a,b,flip=false){const counts=new Map();for(const x of b){const k=x.join('/');counts.set(k,(counts.get(k)||0)+1)}for(const [n,d] of a){const k=[flip?-n:n,d].join('/');if(!counts.get(k))return false;counts.set(k,counts.get(k)-1)}return true}
function order(x){let o=x.map(m=>m.o),s=x.map(m=>Math.sign(m.a[0])),r=x.map(m=>m.r);return[sum(rng(4).map(i=>+(o[i]===o[i+1]&&o[i]===o[i+2])+ +(s[i]!==0&&s[i]===s[i+1]&&s[i]===s[i+2]))),sum(rng(5).map(i=>+(r[i]===r[i+1])))]}
const PI=[[80,10,10,0,0,0,0,0,0,0],[64,8,8,8,3,3,3,1,1,1],[56,7,7,12,4,4,4,2,2,2],[48,6,6,16,6,6,6,2,2,2],[40,5,5,20,7,7,7,3,3,3]],PC=[[20,20,20,20,0,0,0,0,0,20],[12,18,23,20,1,2,2,1,2,19],[8,14,24,22,1,3,3,2,3,20],[7,13,24,22,2,4,3,3,4,18],[6,11,22,22,2,4,4,5,5,19]],PT=[[12,8,48,12,12,8,0,0,0,0,0,0,0,0],[12,7,40,12,12,9,3,1,1,1,1,0,1,0],[12,8,36,11,11,10,2,2,2,1,2,1,1,1],[10,8,30,12,12,12,2,2,2,2,2,2,2,2],[9,10,25,12,12,12,2,3,3,3,3,2,2,2]],PR=[[84,8,6,2],[78,14,6,2],[74,20,4,2],[70,24,4,2],[66,28,4,2]],PA=[[58,34,6,2],[50,42,6,2],[48,46,4,2],[46,48,4,2],[44,50,4,2]],LIM=[[5,9,9,24],[5,9,9,36],[9,12,10,48],[9,15,12,60],[9,15,12,60]],TKS=['T','K','TT','TK','KT','KK','TTT','TTK','TKT','TKK','KTT','KTK','KKT','KKK'],DS=[...'ABCDEFGHI',null],AK=['T','K','integer','zero'],B1=[['A','FF',7,6],['B','FF',6,7],['C','FF',7,6],['D','FF',6,7],[null,'IF',4,3],[null,'FI',3,4]],BM=[M,M,M,M,['M1','M5','M7'],['M2','M4','M6']],TOTAL=[[20,180,180],[31,189,189],[38,192,192],[42,198,198],[49,201,201]];
const uniform=a=>Object.fromEntries(a.map(x=>[String(x),1/a.length]));
const EP={integer_shape:uniform(['IF','FI']),integer_slot:uniform(rng(6)),addition:uniform(['M1','M2']),subtraction:uniform(['M5','M7']),other_if_M5:uniform(['M4','M6','M7']),other_if_M7:uniform(['M4','M5','M6']),extra_class:uniform(['C','D'])};
const PROBABILITIES={early:EP,late:{...EP,integer_slot:uniform(rng(3)),addition:uniform(['M1','M2','M3']),second_shape:uniform(SH.slice(4,7)),third_type:uniform(['two_fraction','one_fraction']),...Object.fromEntries(SH.slice(4,7).map(s=>['third_if_'+s,Object.fromEntries([...SH.slice(4,7).filter(x=>x!==s).map(v=>[v,.25]),...SH.slice(7).map(v=>[v,1/6])])])),ops3:uniform(perms(['+-','-+','--']).map(x=>x.join('/'))),fff_den_class:{F:.3,G:.2,H:.25,I:.25},r_configuration:{late1:.15,late2:.15,late3:.7},zero_positive_count:uniform([2,3]),two_digit_questions:uniform([1,2])}};
const dense=x=>Array.isArray(x)&&Object.keys(x).length===x.length&&Array.from(x).every((_,i)=>Object.prototype.hasOwnProperty.call(x,i));
const object=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
function read(q,mode,phase,i,chk,historical=false){
 const bad=(v,msg)=>chk(v,'Q'+(i+1)+' '+msg),number=mode==='practice'?(phase-1)*100+i+1:i+1;
 if(!object(q)||q.number!==number||!dense(q.terms)||![2,3].includes(q.terms.length)||!q.terms.every(t=>dense(t)&&t.length===2&&Number.isSafeInteger(t[0])&&Number.isSafeInteger(t[1])&&t[0]!==0&&t[1]>0&&gcd(t[0],t[1])===1)||!dense(q.ops)||q.ops.length!==q.terms.length-1||!q.ops.every(o=>o==='+'||o==='-')){
  bad(false,'canonical question shape/number/terms/ops');return null;
 }
 const z=q.terms,o=q.ops.join(''),sh=z.map(x=>x[1]===1?'I':'F').join('');
 if(!ID.has(sh+o)){bad(false,'invalid shape');return null;}
 const e=z.map(([n,d],j)=>[j&&o[j-1]==='-'?-n:n,d]);
 // Independently sum via BigInt rational arithmetic before conversion to numbers.
 const bg=(a,b)=>{a=a<0n?-a:a;while(b){[a,b]=[b,a%b]}return a;};
 let an=0n,ad=1n;for(const [n,d] of e){an=an*BigInt(d)+BigInt(n)*ad;ad*=BigInt(d);const g=bg(an,ad);an/=g;ad/=g;}
 if(an>BigInt(Number.MAX_SAFE_INTEGER)||an<BigInt(Number.MIN_SAFE_INTEGER)||ad>BigInt(Number.MAX_SAFE_INTEGER)||!dense(q.answer)||!eq(q.answer,[Number(an),Number(ad)])){bad(false,'independent rational answer');return null;}
 const a=[Number(an),Number(ad)];
 if(historical)return {z,o,sh,e,a};
 const large=phase==='late'&&z.length===2,early=phase==='early',c=denClass(z.map(x=>x[1])),[im,nm,dm,lim]=mode==='practice'?LIM[phase-1]:early?[5,9,9,24]:large?[9,15,12,60]:[5,9,9,c==='H'?60:36];
 const first13=mode==='practice'&&phase===1&&i<13;
 if(mode==='practice'&&phase===1)bad(z.every(([n,d])=>d<=9),'stage 1 single-digit denominator');const first8=first13&&i<8;if(first8)bad(z.every(([n,d])=>n>=1&&n<=9&&d>=2&&d<=9),'001-008 single-digit operand numerator/denominator');
 if(!z.every(([n,d])=>first13?d>=2&&d<=12&&n>0&&n<3*d:d===1?Math.abs(n)<=im:Math.abs(n)<=nm&&d<=dm)){bad(false,'operand range');return null;}
 let L=z.map(x=>x[1]).reduce(lcm),ns=e.map(([n,d])=>n*L/d),N=sum(ns),r=!a[0]?3:a[1]===1?2:gcd(N,L)>1?1:0,tk=z.filter(x=>x[1]>1).map(([n,d])=>Math.abs(n)<d?'T':'K').join(''),kind=!a[0]?'zero':a[1]===1?'integer':Math.abs(a[0])<a[1]?'T':'K';
 let f=z[0][0]>0,h=z[1][0]>0,p=z.length===3?o:o==='+'?(f?(h?'P1':'M1'):(h?'M2':'M3')):(f?(h?(a[0]>=0?'P2':'M4'):'M5'):(h?'M6':'M7'));
 let nneg=z.filter(t=>t[0]<0).length,attr={denominator_class:c,r,tk,pattern:p,negative_count:nneg,answer_type:kind,learning:mode==='practice'&&(phase===1||phase===2&&i>=80)};
 bad(q.id===ID.get(sh+o),'independent ID');
 bad(object(q.attrs)&&Object.keys(q.attrs).sort().join(',')===Object.keys(attr).sort().join(',')&&Object.keys(attr).every(k=>q.attrs[k]===attr[k]),'independent attributes');
 bad(L<=lim&&Math.max(...ns.map(Math.abs),Math.abs(N))<=99,'LCM/converted numerator bound');
 const imp=tk.split('K').length-1,dig=sum(z.map(([n,d])=>+(Math.abs(n)>=10)+ +(d>=10))),en=e.filter(x=>x[0]<0).length,dk=z.filter(x=>x[1]>1).map(x=>x[1]).sort((a,b)=>a-b).join(',');
 if(mode==='exam'){
  bad(new Set(z.map(([n,d])=>Math.abs(n)+'/'+d)).size===z.length,'duplicate absolute operand');
  bad(dig<=(large?2:0)&&imp<=(early?1:2),'digit/improper');
  bad(Math.max(Math.abs(a[0]),a[1])<=99&&(z.length!==3||sum(ns.filter(x=>x>0))<=99&&sum(ns.filter(x=>x<0))>=-99),'side sums cap');
  if(early)bad(z.length===2&&r===({A:2,B:1,C:0,D:0,null:0}[c]),'early R/shape');
  else{bad(c!=='A'&&c!=='E'&&(r>=2)===(sh==='FFF'&&c==='F')&&(z.length===2?M.includes(p):nneg>=1&&en>=1&&en<=2),'late R/sign');
   if(c==='H')bad(['2,3,5','2,3,7','3,4,5'].includes(dk)&&r===0,'H denominator/R0');
  }
 }else if(z.length===3&&nneg===0)bad(a[0]<0,'all positive 3');
 return {z,o,sh,e,a,L,ns,N,r,c,tk,kind,p,imp,dig,nneg,en,dk,learning:mode==='practice'&&(phase===1||phase===2&&i>=80)};
}
function difficulty(m){return [m.L,Math.max(...m.z.map(t=>t[1])),Math.max(...m.ns.map(Math.abs)),Math.abs(m.N)];}
function audit(mode,phase,questions,plan,previous=[]){const errors=[],observations={},metrics={};function chk(v,msg){if(!v)errors.push(msg)}try{
 let ms=questions.map((q,i)=>read(q,mode,phase,i,chk));
 if(ms.some(x=>!x)||errors.length)return {errors,observations,metrics};
 const ct=(prop,vs,arr=ms)=>count(arr.map(m=>m[prop]),vs),chkq=(prop,vs,wanted,arr=ms)=>chk(eq(ct(prop,vs,arr),wanted),'quota '+prop+' '+JSON.stringify(ct(prop,vs,arr)));
 if(mode==='practice'){
 let i=phase-1;chk(ms.length===100,'count');
 const denominators=m=>m.z.map(t=>t[1]).sort((a,b)=>a-b).join(':');
 for(let j=0;j<ms.length;j++){const prev=j?ms[j-1]:previous.at(-1);if(prev)chk(denominators(prev)!==denominators(ms[j]),'adjacent denominator combination Q'+((phase-1)*100+j+1))}
 if(phase===1){const first=ms.slice(0,13);
  // Independent literal transcription of approved v4 order; arithmetic and
  // attributes have already been recomputed in read(), never supplied by generator.
  const adopted=[[[7,9],[1,9],'+'],[[4,7],[6,7],'+'],[[3,5],[2,5],'-'],[[9,4],[5,4],'+'],[[7,6],[5,6],'-'],[[3,8],[1,8],'-'],[[1,3],[8,3],'+'],[[9,7],[2,7],'-'],[[2,5],[4,5],'+']];
  chk(first.slice(0,9).every((m,j)=>eq([...m.z,m.o],adopted[j])),'001-009 approved exact ordering');
  chk(first.every(m=>m.sh==='FF'&&m.c==='A'&&m.z.every(t=>t[0]>0&&t[0]<3*t[1]&&t[1]>=2&&t[1]<=12)&&m.a[0]>=0),'001-013 positive same-denominator');
  chk(first.map(m=>m.o).join('')==='++-+--+-+-+-+','001-013 fixed operations');
  chkq('tk',['TT','TK','KT','KK'],[9,1,2,1],first);chk(first[0].tk==='TT','001 TT');
  for(const [lo,hi,r,a] of [[0,3,[3,0,0,0],[2,1,0,0]],[3,6,[0,3,0,0],[2,1,0,0]],[6,8,[0,0,2,0],[0,0,2,0]],[8,13,[2,1,1,1],[2,1,1,1]]]){chkq('r',rng(4),r,first.slice(lo,hi));chkq('kind',AK,a,first.slice(lo,hi))}
  const eqTerms=m=>eq(m.z[0],m.z[1]);chk(first.filter(eqTerms).length===1&&first.slice(8).some(m=>eqTerms(m)&&m.o==='-'&&m.r===3),'001-013 equal fraction subtraction only');
 }chkq('sh',SH,PI[i]);chkq('c',DS,PC[i]);chkq('tk',TKS,PT[i]);chkq('r',rng(4),PR[i]);chkq('kind',AK,PA[i]);chk(new Set(ms.map(x=>key(x.e))).size===100,'duplicate');
 if(phase===1){let pos=0;for(let [c,sh,a,b] of B1){let z=ms.slice(pos,pos+a+b);chk(z.every(x=>x.c===c&&x.sh===sh)&&eq(count(z.map(x=>x.p),['P1','P2']),[a,b]),'S1 elementary block');pos+=a+b}for(let j=0;j<6;j++){let[c,sh]=B1[j],ps=BM[j],z=ms.slice(pos,pos+ps.length);chk(z.every(x=>x.c===c&&x.sh===sh)&&eq(sort(z.map(x=>x.p)),sort(ps)),'S1 middle block');pos+=ps.length}let want=[];for(let a=2;a<=9;a++)for(let b=a;b<=9;b++)if(lcm(a,b)<=24)want.push(a+','+b);chk(want.every(k=>ms.some(m=>m.sh==='FF'&&m.dk===k)),'S1 FF denominator coverage');for(let sh of ['IF','FI'])chk(eq(sort([...new Set(ms.filter(m=>m.sh===sh).map(m=>m.dk))]),rng(8).map(d=>String(d+2))),'S1 single denominators')}
 else{let e=[0,20,15,10,5][i],n=[0,20,30,40,50][i],two=ms.filter(m=>m.z.length===2),three=ms.filter(m=>m.z.length===3);chkq('p',['P1','P2',...M],[e,e,6,6,5,6,6,5,6],two);chkq('nneg',rng(4),[n/10,n*.4,n*.4,n/10],three);chkq('o',O,[[5,5,5,5],[7,8,8,7],[10,10,10,10],[12,13,13,12]][i-1],three);if(phase===2)chk(ms.slice(0,80).every(x=>x.z.length===2)&&eq(ms.slice(80).map(x=>x.sh),SH.slice(3).flatMap((s,j)=>Array([8,3,3,3,1,1,1][j]).fill(s))),'S2 order');if(phase===3||phase===4)chkq('sh',SH.slice(0,3),phase===3?[40,5,5]:[24,3,3],ms.slice(0,phase===3?50:30))}
 let gs=[[],[],[]];for(let m of ms)for(let[n,d]of m.z){gs[d===1?0:1].push(Math.abs(n));if(d>1)gs[2].push(d)}let sizes=phase===1?[5,35,12]:LIM[i].slice(0,3);sizes[2]--;metrics.frequency_score=sum(gs.map((g,j)=>sizes[j]*sum(Object.values(freq(g)).map(n=>n*n))/TOTAL[i][j]**2));if(phase>=4)metrics.single_denominator_deviation=sum(rng(11).map(j=>{let n=ms.filter(m=>m.dk===String(j+2)).length;return Math.max(1-n,n-2,0)}));
 }else{
 let early=phase==='early',bs=early?2:3,rs=ct('r',rng(4)),ss=count(ms.map(m=>Math.sign(m.a[0])),[1,-1,0]),type=early?'early':rs[2]?'late1':rs[3]?'late2':'late3',tt=type==='early'||type==='late3'?3:2,mt={early:[0,1,2,2,1,0],late1:[0,1,1,2,1,1],late2:[1,1,1,2,1,0],late3:[0,1,2,1,1,1]}[type],kt={early:[3,1,1],late1:[2,2,1],late2:[2,2,1],late3:[2,2,2]}[type],pt=ms.map(m=>m.p),two=ms.slice(0,3),three=ms.slice(3);
 chk(ms.length===6,'exam count');chk(eq(rs,{early:[4,1,1,0],late1:[3,2,1,0],late2:[3,2,0,1],late3:[4,2,0,0]}[type]),'exam R quotas');
 chk(early?eq(ss,[4,2,0]):type==='late2'?eq(ss,[2,3,1])||eq(ss,[3,2,1]):eq(ss,[3,3,0]),'answer sign quotas');
 let validPlan=early?Object.keys(plan).sort().join(',')==='addition,extra_class,integer_id,integer_slot,other_subtraction,subtraction':Object.keys(plan).sort().join(',')==='addition,extra_class,id3_class,id3_r,integer_id,integer_slot,normalized_structure,ops3,other_subtraction,positive_count,second_id,subtraction,third_id,two_digit_questions';
 chk(validPlan&&['IF','FI'].includes(plan.integer_id)&&Number.isInteger(plan.integer_slot)&&plan.integer_slot>=0&&plan.integer_slot<(early?6:3)&&(early?['M1','M2']:['M1','M2','M3']).includes(plan.addition)&&['M5','M7'].includes(plan.subtraction)&&['M4','M5','M6','M7'].filter(x=>x!==plan.subtraction).includes(plan.other_subtraction),'exam fixed plan domain');
 if(early)chk(['C','D'].includes(plan.extra_class),'early extra C/D');
 else chk(['IFF','FIF','FFI'].includes(plan.second_id)&&['IFF','FIF','FFI','IIF','IFI','FII'].includes(plan.third_id)&&plan.second_id!==plan.third_id&&(['IFF','FIF','FFI'].includes(plan.third_id)?['C','D'].includes(plan.extra_class):plan.extra_class===null)&&['F','G','H','I'].includes(plan.id3_class)&&(plan.id3_class==='F'?[2,3].includes(plan.id3_r):plan.id3_r===null)&&(plan.id3_r===3?[2,3].includes(plan.positive_count):plan.positive_count===3)&&eq(sort(plan.ops3),sort(['+-','-+','--']))&&[1,2].includes(plan.two_digit_questions)&&plan.normalized_structure==='I','late fixed plan domain');
 let chosen=early?['P1','P2','M3',plan.addition,plan.subtraction,plan.other_subtraction]:[plan.addition,plan.subtraction,plan.other_subtraction];
 chk(eq(sort(early?pt:pt.slice(0,3)),sort(chosen)),'plan patterns');chk(ms.some(m=>m.sh===plan.integer_id&&m.p===chosen[plan.integer_slot]),'integer-slot plan');
 const classes=ct('c',DS),C=x=>ms.filter(m=>m.c===x).length;
 if(early){chk(eq(sort(pt.slice(0,2)),['P1','P2'])&&pt.slice(2).every(x=>M.includes(x))&&new Set(pt).size===6,'early order/pattern');chk(ct('sh',['FF'])[0]===5&&ct('sh',['IF','FI']).reduce((a,b)=>a+b)===1,'early shapes');chk(sum(ms.map(m=>m.imp))===3&&sum(ms.map(m=>m.tk.length))===11,'early fractions');chk(C('A')===1&&C('B')===1&&C(null)===1&&C(plan.extra_class)===2&&C(plan.extra_class==='C'?'D':'C')===1,'early denom')}
 else{chk(two.every(m=>m.z.length===2)&&three.every(m=>m.z.length===3),'late order');chk(ct('sh',['FF'])[0]===2&&ct('sh',['IF','FI']).reduce((a,b)=>a+b)===1,'late shapes two');chk(eq(sort(three.map(m=>m.sh)),sort(['FFF',plan.second_id,plan.third_id]))&&new Set(three.map(m=>m.sh)).size===3,'late shapes three');chk(eq(['FFF',plan.second_id,plan.third_id].map(s=>three.find(m=>m.sh===s)?.o),plan.ops3),'late ops plan');chk(eq(sort(three.map(m=>m.o)),sort(['+-','-+','--']))&&eq(sort(three.map(m=>m.nneg)),[1,2,3])&&eq(sort(three.map(m=>m.en)),[1,1,2]),'late sign patterns');chk(two.filter(m=>m.dig>0).length===plan.two_digit_questions&&[1,2].includes(plan.two_digit_questions),'late digit plan');chk(sum(ms.map(m=>m.imp))===5&&[11,12].includes(sum(ms.map(m=>m.tk.length))),'late fractions');chk(C('B')===1&&C('C')===(plan.extra_class==='C'?2:1)&&C('D')===(plan.extra_class==='D'?2:1),'late denom');let f=three.find(m=>m.sh==='FFF');chk(f.c===plan.id3_class&&(plan.id3_r===null||f.r===plan.id3_r)&&ss[0]===plan.positive_count&&plan.normalized_structure==='I','late plan R/sign')}
 chk(new Set(ms.map(m=>Math.abs(m.a[0])+'/'+m.a[1])).size===6,'answer absolute duplicates');
 for(let a of ms)for(let b of ms)if(a!==b&&a.e.length<=b.e.length){chk(!contains(a.e,b.e)&&!contains(a.e,b.e,true),'duplicate/containment')}
 let best=perms(ms.slice(0,bs)).flatMap(a=>perms(ms.slice(bs)).map(b=>order(a.concat(b)))).sort(cmp)[0],actual=order(ms);chk(eq(best,actual),'minimum ordering');metrics.order_hard_deviation=actual[0];metrics.order_R_adjacency=actual[1];
 const bands=([n,d])=>!n?0:2*Math.abs(n)<d?1:Math.abs(n)<d?2:Math.abs(n)<2*d?3:Math.abs(n)<3*d?4:5;
 const kb=([n,d])=>Math.max(Math.abs(n),d)<10?0:Math.max(Math.abs(n),d)<=20?1:2,delta=(a,b)=>sum(a.map((v,i)=>Math.abs(v-b[i])))/2;metrics.target_true_improper_deviation=Math.abs(ct('kind',['T'])[0]-tt);metrics.target_M_deviation=delta(count(ms.map(m=>bands(m.a)),rng(6)),mt);metrics.target_K_deviation=delta(count(ms.filter(m=>m.a[1]>1).map(m=>kb(m.a)),rng(3)),kt);
 let gs=[[],[],[],[]];for(let m of ms)for(let [n,d] of m.z){gs[+(Math.abs(n)>=10)].push(Math.abs(n));if(d!==1)gs[2+ +(d>=10)].push(d)}let fs=gs.map(g=>g.length<2?0:sum(Object.values(freq(g)).map(n=>n*(n-1)))/(g.length*(g.length-1)));metrics.frequency_score=sum(fs);metrics.frequency_groups=Object.fromEntries(fs.map((x,i)=>[i,x]));metrics.previous_overlap=ms.filter(m=>previous.some(p=>examKey(p.e)===examKey(m.e))).length;
 Object.assign(observations,{integer_shape:plan.integer_id,integer_slot:String(plan.integer_slot),addition:plan.addition,subtraction:plan.subtraction,['other_if_'+plan.subtraction]:plan.other_subtraction});if(plan.extra_class!==null)observations.extra_class=plan.extra_class;
 if(!early){Object.assign(observations,{second_shape:plan.second_id,third_type:plan.third_id.split('F').length===3?'two_fraction':'one_fraction',['third_if_'+plan.second_id]:plan.third_id,ops3:plan.ops3.join('/'),fff_den_class:plan.id3_class,r_configuration:type,two_digit_questions:String(plan.two_digit_questions)});if(type==='late2')observations.zero_positive_count=String(ss[0])}
 }
 }catch(e){errors.push('validator exception '+e.message)}return{errors,observations,metrics}
}

return {audit,read,key,examKey,contains,denClass,PI,PC,PT,PR,PA,LIM,SH,DS,TKS,AK,M,O,ID,cmp,PROBABILITIES};
})();
function validate(request,candidate){
 const errors=[];let observations={},metrics={};
 const own=(x,k)=>Object.prototype.hasOwnProperty.call(x,k),obj=x=>x!==null&&typeof x==='object'&&!Array.isArray(x),dense=x=>Array.isArray(x)&&Object.keys(x).length===x.length&&Array.from(x).every((_,i)=>own(x,i));
 try{
  if(!obj(request)||!obj(candidate)||request.material!=='112104'||!['practice','exam'].includes(request.mode)||typeof request.seed!=='string'||!request.seed.length||request.seed.length>1024)throw Error('REQUEST material/mode/seed');
  const {mode,phase}=request,p=mode==='practice',n=p?100:6;
  if(!(p?Number.isInteger(phase)&&phase>=1&&phase<=5:['early','late'].includes(phase))||request.count!==n||!dense(request.previous)||!(p?request.previous.length===(phase-1)*100:[0,6].includes(request.previous.length))||candidate.material!==request.material||candidate.mode!==mode||candidate.phase!==phase||candidate.seed!==request.seed||candidate.generationVersion!==metadata.generationVersion||candidate.problemSetId!==metadata.problemSetId||!obj(candidate.plan)||!dense(candidate.questions)||candidate.questions.length!==n)throw Error('CONTRACT phase/count/previous/candidate envelope');
  const prior=[];
  for(let i=0;i<request.previous.length;i++){
   const stage=Math.floor(i/100)+1,m=v104.read(request.previous[i],mode,p?stage:phase,p?i%100:i,(ok,msg)=>{if(!ok)errors.push('previous '+msg)},!p);if(m)prior.push(m);
  }
  if(p&&prior.length===request.previous.length&&!errors.length)for(let s=1;s<phase;s++){
   // Previous deterministic raw stages must satisfy their own mandatory math, shape and layout.
   const rr=v104.audit('practice',s,request.previous.slice((s-1)*100,s*100),{stage:s,layout:'approved stage blocks'},prior.slice(0,(s-1)*100));
   errors.push(...rr.errors.map(e=>'previous S'+s+' '+e));
  }
  if(errors.length)return {ok:false,errors:errors.map(detail=>({code:'INDEPENDENT_VALIDATION',detail})),observations,metrics};
  const v=v104.audit(mode,phase,candidate.questions,candidate.plan,prior);
  errors.push(...v.errors);observations=v.observations;metrics=v.metrics;
  if(p&&!errors.length){
   const plan=candidate.plan,old=new Set(prior.map(m=>v104.key(m.e))),rows=candidate.questions.map((q,i)=>v104.read(q,mode,phase,i,()=>{})),reused=rows.filter(m=>old.has(v104.key(m.e))).length;metrics.reused=reused;
   if(plan.stage!==phase||plan.layout!=='approved stage blocks'||Object.keys(plan).sort().join(',')!==(reused?'exactProof,layout,reuse_fallback,reused,stage':'layout,stage'))errors.push('PLAN_MISMATCH practice plan');
   if(reused){
    if(plan.reuse_fallback!==true||plan.reused!==reused||plan.exactProof?.status!=='infeasible')errors.push('REUSE_PROOF missing or mismatched');
    else{const proof=v104VerifyExhaustion(phase,prior,plan.exactProof.certificate);metrics.independent_exhaustion=proof;if(proof.status!=='infeasible')errors.push('REUSE_PROOF '+proof.status);}
   }
  }
 }catch(e){errors.push(String(e.message||e));}
 return {ok:errors.length===0,errors:errors.map(detail=>({code:detail.startsWith('REUSE_PROOF')?'REUSE_PROOF':detail.startsWith('CONTRACT')?'CONTRACT':detail.startsWith('REQUEST')?'REQUEST':detail.startsWith('PLAN_MISMATCH')?'PLAN_MISMATCH':'INDEPENDENT_VALIDATION',detail})),observations,metrics};
}

// Independent full-domain proof for the exceptional reuse path. The generator's
// 'infeasible' claim is never sufficient: re-enumerate permissible raw domains.
// Runtime bound -> unknown, never accept reuse. No invocation on ordinary unseen set.
function v104VerifyExhaustion(stage,prior,certificate,{maxChecks=18000000,maxNodes=300000,timeMs=12000}={}){
 if(stage<2||stage>5||!certificate||typeof certificate!=='object')return {status:'invalid'};
 const end=performance.now()+timeMs,i=stage-1,[im,nm,dm,lim]=v104.LIM[i],shapes=v104.SH,shapeQuota=v104.PI[i],hist=new Set(prior.map(m=>v104.key(m.e)));
 const axes=[],bounds=[],axisMap=new Map();
 const axis=(label,vals,quotas)=>vals.forEach((x,j)=>{const k=label+'|'+String(x);axisMap.set(k,axes.length);axes.push(k);bounds.push(quotas[j]);});
 const n=[0,20,30,40,50][i],e=[0,20,15,10,5][i];
 axis('cls',v104.DS,v104.PC[i]);axis('tk',v104.TKS,v104.PT[i]);axis('r',[0,1,2,3],v104.PR[i]);axis('a',v104.AK,v104.PA[i]);axis('pat',['P1','P2',...v104.M],[e,e,6,6,5,6,6,5,6]);axis('neg',[0,1,2,3],[n/10,n*.4,n*.4,n/10]);axis('op',v104.O,[[5,5,5,5],[7,8,8,7],[10,10,10,10],[12,13,13,12]][i-1]);
 let targetAxis=null,targetShape=null,required=null;
 const type=certificate.type;
 if(type==='full_quota_distinct_deficit'){
  targetAxis=axisMap.get(certificate.axis);if(targetAxis===undefined||targetAxis!==certificate.row)return {status:'invalid'};
  required=bounds[targetAxis];
 }else if(type==='full_shape_distinct_deficit'||type==='group_distinct_deficit'){
  targetShape=type==='full_shape_distinct_deficit'?shapes.indexOf(certificate.shape):shapes.map((_,j)=>j).filter(j=>shapeQuota[j]>0)[certificate.group];
  if(targetShape===undefined||targetShape<0)return {status:'invalid'};required=shapeQuota[targetShape];
 }else if(!['global_distinct_deficit','complete_category_dfs'].includes(type))return {status:'invalid'};
 if(required!==null&&(!(required>0)||certificate.required!==required||!Number.isSafeInteger(certificate.available)||certificate.available<0||certificate.available>=required))return {status:'invalid'};
 let checks=0,nodes=0;const targeted=required!==null,distinct=new Set(),pools=shapes.map(()=>new Map());
 const gcd=(a,b)=>{a=Math.abs(a);while(b){const c=a%b;a=b;b=c;}return a;},lcm=(a,b)=>a/gcd(a,b)*b;
 const vals=Array.from({length:dm+1},(_,d)=>Array.from({length:d===1?im:nm},(_,j)=>j+1).filter(x=>gcd(x,d)===1));
 const get=(label,x)=>axisMap.get(label+'|'+String(x));
 const stop=()=>checks>maxChecks||performance.now()>end;
 function emit(id,rows,k){
  if(rows.some(x=>x===undefined||bounds[x]===0)||hist.has(k))return;
  if(targeted){if(targetAxis!==null&&!rows.includes(targetAxis))return;distinct.add(k);return;}
  const sig=rows.slice().sort((a,b)=>a-b).join(',');let cat=pools[id].get(sig);
  if(!cat){cat={rows:rows.slice(),keys:new Set()};pools[id].set(sig,cat);}
  // N slots, N retained keys per identical signature is lossless.
  if(cat.keys.size<100)cat.keys.add(k);
 }
 // Independent operand-domain traversal: denominator tuple then magnitude
 // tuple then signed normalized term vector, finally display operators.
 for(let id=0;id<shapes.length;id++){
  if(!shapeQuota[id]||targetShape!==null&&id!==targetShape)continue;
  const shape=shapes[id],len=shape.length,den=[],mag=[];
  const walkDen=j=>{
   if(j<len){const ds=shape[j]==='I'?[1]:Array.from({length:dm-1},(_,k)=>k+2);for(const d of ds){den[j]=d;if(walkDen(j+1)===false)return false;}return true;}
   const L=den.reduce(lcm,1);if(L>lim)return true;const ac=get('cls',v104.denClass(den));if(!bounds[ac])return true;
   if(targetAxis!==null&&axes[targetAxis].startsWith('cls|')&&ac!==targetAxis)return true;
   const walkMag=k=>{
    if(k<len){for(const a of vals[den[k]]){if(a*(L/den[k])>99)continue;mag[k]=a;if(walkMag(k+1)===false)return false;}return true;}
    const tk=mag.map((a,t)=>den[t]===1?'':a<den[t]?'T':'K').join(''),at=get('tk',tk);if(!bounds[at])return true;
    if(targetAxis!==null&&axes[targetAxis].startsWith('tk|')&&at!==targetAxis)return true;
    for(let mask=0;mask<(1<<len);mask++){
     checks+=len===2?2:4;if(checks>=maxChecks||(checks&4095)<4&&stop())return false;
     const sg=mag.map((_,t)=>(mask&(1<<t))?-1:1),ns=mag.map((a,t)=>a*(L/den[t])*sg[t]),N=ns.reduce((a,b)=>a+b,0);
     if(Math.abs(N)>99)continue;
     const g=gcd(N,L),a=N/g,d=L/g,r=N===0?3:d===1?2:g>1?1:0,kind=N===0?'zero':d===1?'integer':Math.abs(a)<d?'T':'K';
     const ar=get('r',r),ak=get('a',kind);
     if(!bounds[ar]||!bounds[ak])continue;
     if(targetAxis!==null&&(axes[targetAxis].startsWith('r|')&&ar!==targetAxis||axes[targetAxis].startsWith('a|')&&ak!==targetAxis))continue;
     const key=v104.key(mag.map((a,t)=>[a*sg[t],den[t]]));if(hist.has(key))continue;
     for(const op of len===2?['+','-']:['++','+-','-+','--']){
      const display=sg.map((a,t)=>t&&op[t-1]==='-'?-a:a);
      let rows=[ac,at,ar,ak];
      if(len===2){
       const [x,y]=display,p=op==='+'?(x>0?(y>0?'P1':'M1'):(y>0?'M2':'M3')):(x>0?(y>0?(N>=0?'P2':'M4'):'M5'):(y>0?'M6':'M7'));
       rows.push(get('pat',p));
      }else{
       const neg=display.filter(x=>x<0).length;if(neg===0&&N>=0)continue;
       rows.push(get('neg',neg),get('op',op));
      }
      emit(id,rows,key);
      if(targeted&&distinct.size>=required)return false;
     }
    }
    return true;
   };
   return walkMag(0);
  };
  const complete=walkDen(0);
  if(!complete){if(targeted&&distinct.size>=required)return {status:'not_proven',checks,available:distinct.size,required};return {status:'unknown',checks};}
  if(stop())return {status:'unknown',checks};
 }
 if(targeted)return {status:distinct.size<required&&distinct.size===certificate.available?'infeasible':'invalid',checks,available:distinct.size,required};
 // All signatures were fully enumerated. Build an independent exact finite
 // allocation over quota vectors and globally unique mathematical keys.
 const groups=pools.map((m,j)=>({need:shapeQuota[j],cats:[...m.values()].map(c=>({rows:c.rows,keys:[...c.keys]}))})).filter(g=>g.need);
 const exact=v104IndependentAssignment(groups,bounds,{maxNodes,end});
 return {...exact,checks};
}
function v104IndependentAssignment(groups,bounds,{maxNodes=300000,end=Infinity}={}){
 let nodes=0,stopped=false;
 const total=groups.reduce((s,g)=>s+g.need,0),counts=bounds.map(()=>0),selected=[],remaining=groups.map(g=>g.need),floor=groups.map(()=>0);
 function feasible(){
  for(let r=0;r<bounds.length;r++){
   let lo=counts[r],hi=counts[r];
   for(let g=0;g<groups.length;g++){if(!remaining[g])continue;const available=groups[g].cats.slice(floor[g]);if(!available.length)return false;if(available.every(c=>c.rows.includes(r)))lo+=remaining[g];if(available.some(c=>c.rows.includes(r)))hi+=remaining[g];}
   if(lo>bounds[r]||hi<bounds[r])return false;
  }return true;
 }
 // Different matching traversal from generator: repeated augmenting BFS,
 // recording alternating predecessor edges and flipping only complete paths.
 function match(){
  const owner=new Map(),assigned=new Map();
  for(let slot=0;slot<selected.length;slot++){
   const q=[slot],seenSlots=new Set(q),seenKeys=new Set(),pred=new Map();let free=null;
   for(let head=0;head<q.length&&free===null;head++){
    const s=q[head];for(const k of selected[s].keys){if(seenKeys.has(k))continue;seenKeys.add(k);pred.set(k,s);
     if(!owner.has(k)){free=k;break;}const o=owner.get(k);if(!seenSlots.has(o)){seenSlots.add(o);q.push(o);}
    }
   }
   if(free===null)return false;
   let k=free;
   while(k!==undefined){const s=pred.get(k),old=assigned.get(s);owner.set(k,s);assigned.set(s,k);k=old;}
  }
  return true;
 }
 function walk(){
  if(++nodes>maxNodes||performance.now()>end){stopped=true;return false;}
  if(!feasible())return false;
  if(selected.length===total)return match();
  let j=remaining.findIndex(x=>x>0),old=floor[j],g=groups[j];
  for(let k=old;k<g.cats.length;k++){
   const c=g.cats[k];if(c.rows.some(r=>counts[r]>=bounds[r]))continue;
   for(const r of c.rows)counts[r]++;remaining[j]--;floor[j]=k;selected.push(c);
   if(walk())return true;
   selected.pop();remaining[j]++;floor[j]=old;for(const r of c.rows)counts[r]--;
   if(stopped)return false;
  }return false;
 }
 if(groups.some(g=>new Set(g.cats.flatMap(c=>c.keys)).size<g.need)||new Set(groups.flatMap(g=>g.cats.flatMap(c=>c.keys))).size<total)return {status:'infeasible',nodes};
 return {status:walk()?'feasible':stopped?'unknown':'infeasible',nodes};
}

// ---- 5. 数学的判定・途中式段階 / 6. 学習支援 ----
// Formal 112104 §7–8. Old grading core's BigInt fraction parsing and
// rational-key comparison are retained and extended. Replay accepted actual
// expressions; do not trust attrs, old answerPair/lcm/learning or counters.
const judgmentAPI=(()=>{
 const abs=x=>x<0n?-x:x;
 const gcd=(a,b)=>{a=abs(a);b=abs(b);while(b){[a,b]=[b,a%b]}return a};
 const unsigned=/^(?:0|[1-9][0-9]*)$/;
 const norm=v=>String(v??'').trim().replace(/[０-９＋－（）／]/g,c=>String.fromCharCode(c.charCodeAt(0)-0xFEE0)).replace(/−/g,'-');
 const key=(n,d)=>{const g=gcd(n,d);return String(n/g)+'/'+String(d/g)};
 const eq=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
 const mult=(a,b)=>eq(a.slice().sort(),b.slice().sort());
 const sum=a=>a.reduce((x,y)=>x+y,0n);
 const positiveFirst=a=>a.length>0&&a[0]>0n;
 function unwrap(s){let wrapped=false,depthCount=0;while(s[0]==='('&&s.at(-1)===')'){let depth=0,whole=true;for(let i=0;i<s.length;i++){if(s[i]==='(')depth++;if(s[i]===')')depth--;if(depth===0&&i<s.length-1){whole=false;break}}if(!whole||depth!==0)break;s=s.slice(1,-1);wrapped=true;depthCount++}return {s,wrapped,depthCount}}
 function split(s,separator){let depth=0,start=0,out=[];for(let i=0;i<s.length;i++){const c=s[i];if(c==='(')depth++;else if(c===')')depth--;else if(depth===0&&(separator==='/'?c==='/':i>start&&(c==='+'||c==='-'))){out.push(s.slice(start,i));start=separator==='/'?i+1:i}if(depth<0)return null}if(depth)return null;out.push(s.slice(start));return out}
 function atom(text){
  const initial=unwrap(text);let s=initial.s,sign=1n,outerSign='',wrapped=initial.wrapped,outerDepth=initial.depthCount,negativeWrapped=false;
  if(/^[+-]/.test(s)){outerSign=s[0];if(outerSign==='-')sign=-1n;s=s.slice(1);const u=unwrap(s);s=u.s;wrapped||=u.wrapped;outerDepth+=u.depthCount;
   if(/^[+-]/.test(s)){if(!u.wrapped||outerSign!=='+'||s[0]!=='-')return null;sign=-1n;negativeWrapped=true;s=s.slice(1)}}
  if(!s)return null;
  const p=split(s,'/');if(!p||p.length>2)return null;
  const numShape=unwrap(p[0]),denShape=p.length===2?unwrap(p[1]):{s:'1',depthCount:0},numerator=numShape.s,denominator=denShape.s;
  if(!unsigned.test(denominator)||denominator==='0')return null;
  const parts=split(numerator,'terms');if(!parts||!parts.length||parts.some((v,i)=>!(i===0?/^[+-]?(?:0|[1-9][0-9]*)$/:/^[+-](?:0|[1-9][0-9]*)$/).test(v)))return null;
  if(parts.length===1&&/^[+-]/.test(numerator)||p.length===1&&parts.length!==1)return null;
  if(parts.some(v=>v==='-0'||v==='+0'))return null;
  const vals=parts.map(v=>sign*BigInt(v));
  if(vals.some(v=>v===0n)&&parts.length>1||vals.length===1&&vals[0]===0n&&sign===-1n)return null;
  return {values:vals,d:BigInt(denominator),fraction:p.length===2,wrapped,negativeWrapped:negativeWrapped||wrapped&&vals.length===1&&vals[0]<0n,
          outerDepth,outerSign,numDepth:numShape.depthCount,denDepth:denShape.depthCount,numeratorPlus:numerator.startsWith('+')};
 }
 function parse(text){const chunks=split(text,'terms');if(!chunks)return null;const atoms=chunks.map(atom);return atoms.every(Boolean)?atoms:null}
 // Serialized fraction fields have one structural pair, not a visible outer
 // parenthesis. Retain an optional single visible pair around a multi-term
 // numerator, but reject redundant repeated wrappers and single-atom wraps.
 const fieldsClean=t=>t.fraction?t.numDepth<=(t.values.length>1?2:1)&&t.denDepth<=1:t.numDepth===0&&t.denDepth===0;
 const preSignClean=atoms=>atoms.every((t,i)=>fieldsClean(t)&&t.outerDepth<=1&&(!t.wrapped||i>0&&t.negativeWrapped&&t.outerSign==='+'))&&
   !(atoms[0].outerSign==='+'&&atoms[0].values[0]<0n);
 const afterSignClean=(atoms,text)=>!text.startsWith('+')&&atoms.every(t=>fieldsClean(t)&&t.outerDepth===0&&!t.numeratorPlus);
 function data(ctx){
  const q=ctx.question;
  if(!q||!Array.isArray(q.terms)||q.terms.length<2||q.terms.length>3||!q.terms.every(t=>Array.isArray(t)&&t.length===2&&Number.isSafeInteger(t[0])&&Number.isSafeInteger(t[1])&&t[0]!==0&&t[1]>0)||
     !Array.isArray(q.ops)||q.ops.length!==q.terms.length-1||!q.ops.every(v=>v==='+'||v==='-'))return null;
  const raw=q.terms.map(t=>t.map(BigInt)),terms=raw.map(([n,d],i)=>[i&&q.ops[i-1]==='-'?-n:n,d]);
  let L=1n,max=1n;for(const [,d]of terms){L=L/gcd(L,d)*d;max*=d}
  const nums=terms.map(([n,d])=>n*(L/d)),N=sum(nums),g=gcd(N,L),answer=[N/g,L/g],need=new Set(terms.map(t=>String(t[1]))).size>1;
  const learning=ctx.mode==='practice'&&(q.number<=100||q.number>=181&&q.number<=200);
  return {q,raw,terms,L,max,nums,N,answer,need,learning,exam:ctx.mode==='exam',must:need&&(learning||ctx.mode==='exam'&&ctx.phase==='early')};
 }
 const frac=(n,d)=>`(${abs(n)})/(${d})`;
 const signed=(n,d)=> (n<0n?'-':'')+(d===1n?String(abs(n)):frac(n,d));
 const join=terms=>terms.map(([n,d],i)=>(n<0n?'-':i?'+':'')+(d===1n?String(abs(n)):frac(n,d))).join('');
 const commonText=(nums,D)=>nums.map((n,i)=>(n<0n?'-':i?'+':'')+frac(n,D)).join('');
 const numeratorText=(nums,D)=>'('+nums.map((n,i)=>(n>0n&&i?'+':'')+String(n)).join('')+')/('+D+')';
 const finalText=d=>signed(...d.answer);
 const simpleFinal=(text,d)=>{const [n,h]=d.answer;return text===finalText(d)||h>1n&&text===String(n)+'/'+h};
 const values=(atoms)=>atoms.flatMap(t=>t.values.map(n=>[n,t.d]));
 const rationalKeys=terms=>terms.map(([n,d])=>key(n,d));
 const signature=atoms=>atoms.map(t=>t.values.map(String).join(',')+'/'+t.d+':'+(t.fraction?'F':'I')).join(';');
 function originalText(d){return d.raw.map(([n,h],i)=>(i?d.q.ops[i-1]:'')+(i&&n<0n?'('+signed(n,h)+')':signed(n,h))).join('')}
 const initial=d=>({stage:0,order:d.terms.slice(),D:d.need?null:d.L,commonDone:!d.need,signDone:false,integerOne:0,oneKeys:[],nums:d.need?null:d.nums.slice(),kind:'original',last:null,reduction:null});
 const step=(stage,state,extra={})=>({result:'intermediate',stage,state,...extra});
 const wrong=()=>({result:'incorrect',stage:null});
 const pending=reason=>({result:'pending',stage:null,reason});
 const correct=()=>({result:'correct',stage:5});
 function permissibleOrder(d,actual,base,previous,forNumerator=false){
   if(!d.exam)return true;
   const keys=rationalKeys(actual),original=rationalKeys(base);
   return eq(keys,original)||!forNumerator&&previous&&eq(keys,rationalKeys(previous))||positiveFirst(actual.map(t=>t[0]));
 }
 // At most three original terms. Enumerate same-sign partitions preserving
 // earliest appearance; no splitting of previously accepted aggregates.
 function groupedVariants(nums){
   const out=[];
   function visit(i,groups){if(i===nums.length){out.push(groups.slice());return}
      const n=nums[i];visit(i+1,[...groups,n]);
      for(let j=0;j<groups.length;j++)if((groups[j]>0n)===(n>0n)){const g=groups.slice();g[j]+=n;visit(i+1,g)}}
   visit(0,[]);return out;
 }
 function compareNumerators(d,actual,base,allowGrouping,orderBase=base){
   if(mult(actual,base))return !d.exam||eq(actual,orderBase)||positiveFirst(actual);
   if(!allowGrouping||actual.length>=base.length)return false;
   return groupedVariants(base).some(v=>mult(v,actual)&&(!d.exam||eq(v,actual)||positiveFirst(actual)));
 }
 function evaluate(d,text,s,{legacyReplay=false,requireCommon=false}={}){
   if(!text)return {result:'ignored',stage:null,reason:'empty'};
   const atoms=parse(text);if(!atoms)return wrong();
   if(d.exam&&atoms.some(t=>t.fraction&&t.d===1n||t.values.length===1&&t.values[0]===0n&&t.fraction||t.negativeWrapped))return wrong();
   const flat=values(atoms),sig=signature(atoms),allSimple=atoms.every(t=>t.values.length===1);
   if(sig===s.last)return wrong();
   // The canonical final is the only shape allowed to complete. Pending
   // common is returned only AFTER exact value and final representation.
   if(simpleFinal(text,d)){
      if((d.must||requireCommon)&&!s.commonDone)return pending('requiredStep');
      return correct();
   }
   const same=mult(rationalKeys(flat),rationalKeys(d.terms));
   const allFraction=atoms.every(t=>t.fraction&&t.d===atoms[0].d),D=atoms[0].d;
   // Before any common/numerator progress: meaningful sign normalization
   // or newly explicit integer /1 (exercise only). The same raw denominator
   // shape can occur in an already-common original; do not reject it solely
   // because no denominator change is needed.
   if(allSimple&&same&&atoms.length===d.terms.length&&s.stage<=1){
      const exact=mult(flat.map(t=>t.map(String).join('/')),d.terms.map(t=>t.map(String).join('/')));
      const oneKeys=atoms.filter(t=>t.fraction&&t.d===1n).map(t=>String(t.values[0])),nOne=oneKeys.length;
      const remaining=oneKeys.slice();
      const priorOnes=(s.oneKeys??[]).every(v=>{const i=remaining.indexOf(v);if(i<0)return false;remaining.splice(i,1);return true});
      const meaningfulSign=!s.signDone&&d.raw.some(([n],i)=>i>0&&n<0n)&&!atoms.some(t=>t.negativeWrapped);
      const integerProgress=!d.exam&&nOne>s.integerOne;
      if(exact&&priorOnes&&!(s.signDone&&atoms.some(t=>t.negativeWrapped))&&(meaningfulSign||integerProgress)&&permissibleOrder(d,flat,d.terms,s.order)&&text!==originalText(d)){
         if(!legacyReplay&&!(s.signDone?afterSignClean(atoms,text):preSignClean(atoms)))return wrong();
         const nums=s.D===null?null:flat.map(([n,h])=>n*(s.D/h));
         return step(1,{...s,stage:1,kind:'sign',signDone:s.signDone||meaningfulSign,integerOne:nOne,oneKeys,order:flat,nums,last:sig});
      }
   }
   const fullCommon=same&&allFraction&&D% d.L===0n;
   if(fullCommon&&(!allSimple||atoms.length===d.terms.length)){
      if(s.kind==='reduction'||s.kind==='partial'||s.kind==='numerator'&&allSimple)return wrong();
      if(s.D!==null&&D!==s.D&&(D>=s.D||s.kind==='numerator'))return wrong();
      if(!permissibleOrder(d,flat,d.terms,s.order,!allSimple))return wrong();
      const combined=atoms.length===1&&atoms[0].values.length===d.terms.length;
      // Check the whole structure and actual educational progression before
      // reporting a non-LCM hold. A partial/compound-invalid expression is
      // still an incorrect answer even when its denominator is a multiple.
      if(combined?s.kind==='numerator':!allSimple||atoms.length!==d.terms.length||s.commonDone&&D===s.D)return wrong();
      if(!legacyReplay){
         if(!afterSignClean(atoms,text))return wrong();
         // A previously accepted old-version D may be replayed and its
         // recorded same-denominator calculation completed, never selected
         // anew. The current rule only admits the least common denominator.
         if(D!==d.L&&!(s.commonDone&&s.D===D)){
            if(!d.need||s.commonDone)return wrong();
            return pending('nonLeastCommonDenominator');
         }
      }else if(D>d.max)return pending('range');
      const explicitLCM=!s.commonDone&&D===d.L;
      if(combined){
         return step(3,{...s,stage:3,kind:'numerator',commonDone:true,D,nums:flat.map(t=>t[0]),order:flat,last:sig},
            {...(s.commonDone?{}:{answerStage:2}),...(requireCommon&&explicitLCM&&!d.exam?{pendingSupportAccepted:true}:{})});
      }
      return step(2,{...s,stage:2,kind:'common',commonDone:true,D,nums:flat.map(t=>t[0]),order:flat,last:sig},
         requireCommon&&explicitLCM&&!d.exam?{pendingSupportAccepted:true}:{});
   }
   // Full, same-sign partial calculations at the current common denominator.
   // For a required common denominator a grouped subset cannot substitute
   // for showing every original term. Only exam partial aggregation is
   // explicitly permitted. No reverse, splitting or changing denominator.
   if(allFraction&&(atoms.length===1||allSimple)&&D>1n&&D%d.L===0n&&atoms.length+flat.length>2&&flat.length>1&&
      s.commonDone&&s.D===D&&['common','original','sign','numerator','partial'].includes(s.kind)){
      if(!legacyReplay&&!afterSignClean(atoms,text))return wrong();
      const actual=flat.map(t=>t[0]),base=s.nums??d.terms.map(([n,h])=>n*(D/h));
      if(compareNumerators(d,actual,base,d.exam)&&actual.length<base.length&&d.exam){
         if(D>d.max)return pending('range');
         const combined=atoms.length===1;
         if(!combined&&s.kind==='numerator')return wrong();
         const stage=combined||s.stage>=3?3:2;
         return step(stage,{...s,stage,kind:combined?'numerator':'partial',nums:actual,order:flat,last:sig});
      }
      if(atoms.length===1&&flat.length===base.length&&mult(actual,base)&&s.kind==='partial'&&permissibleOrder(d,flat,s.order,s.order,true))
        return step(3,{...s,stage:3,kind:'numerator',nums:actual,order:flat,last:sig});
      return wrong();
   }
   // Completed (possibly skipped) calculation or a genuine reduction.
   if(!allSimple||atoms.length!==1)return wrong();
   const t=atoms[0],n=t.values[0],h=t.d,[an,ad]=d.answer;
   if(!t.fraction||h===1n||t.wrapped||n*ad!==an*h||h===ad)return wrong();
   if(!legacyReplay&&!afterSignClean(atoms,text))return wrong();
   const previous=s.reduction??s.D??d.L;
   if(h>previous||previous%h!==0n||s.reduction!==null&&h>=previous)return wrong();
   if(n===0n&&(d.exam||h>=previous))return wrong();
   if(requireCommon&&!s.commonDone)return pending('requiredStep');
   if(d.must&&!s.commonDone)return wrong();
   return step(4,{...s,stage:4,kind:'reduction',reduction:h,last:sig});
 }
 function replay(d,ctx){let s=initial(d);const accepted=Array.isArray(ctx.acceptedStageSteps)&&ctx.acceptedStageSteps.length?ctx.acceptedStageSteps.map(v=>v.input):ctx.acceptedSteps??[];
   for(const v of accepted){
      // Accepted historical steps are not new attempts. Try the current
      // mathematics first, then the old accepted-step contract only for
      // replay. Do not retroactively reject previously accepted display
      // syntax or common denominator. New input never uses this fallback.
      const text=norm(v);let r=evaluate(d,text,s);
      if(r.result!=='intermediate')r=evaluate(d,text,s,{legacyReplay:true});
      if(r.result!=='intermediate')return null;s=r.state;
   }return s}
 function judgeInput(ctx){
   const d=data(ctx);if(!d)return wrong();const s=replay(d,ctx);if(!s)return wrong();
   const requireCommon=ctx.mode==='practice'&&ctx.pendingSupportRequired===true;
   const r=evaluate(d,norm(ctx.input),s,{requireCommon});
   if(ctx.mode==='practice'&&ctx.forceTarget!==null&&ctx.forceTarget!==undefined&&ctx.forceTarget!=='final'){
      if(r.result==='correct'||r.result==='intermediate'&&r.stage>ctx.forceTarget&&r.answerStage!==ctx.forceTarget)return pending('requiredStep');
      if(r.result==='pending'&&r.reason==='nonLeastCommonDenominator'&&ctx.forceTarget<2)return pending('requiredStep');
   }
   const {state,...result}=r;return result;
 }
 function getPendingSupport(ctx){
   // This provider is eligible only for an actual, mathematically correct
   // non-LCM attempt in practice. It never exposes a model in an exam or
   // overrides a different pre-existing forced stage.
   if(ctx.mode!=='practice'||ctx.forceTarget!=null&&ctx.forceTarget!==2)return null;
   if(ctx.pendingSupportReason!=='nonLeastCommonDenominator')return null;
   const d=data(ctx),s=d&&replay(d,ctx);if(!d||!s||d.exam||s.commonDone||!d.need)return null;
   const model=commonText(d.terms.map(([n,h])=>n*(d.L/h)),d.L);
   const check=evaluate(d,model,s);if(check.result!=='intermediate'||check.stage!==2)return null;
   const shown=[...new Set(d.terms.filter(([,h])=>h>1n).map(([,h])=>h.toString()))];
   const hint=shown.length>1?shown.join('と')+'の倍数を小さい順に調べ、最初の共通する数を探そう。':
      '整数を分母1の分数と考え、分母の倍数を小さい順に調べよう。';
   return {reason:'nonLeastCommonDenominator',hint,model,stage:2};
 }
 function getInitialStage(){return 0}
 function modelAt(d,s,target){
   const D=s.D??d.L,nums=s.nums??d.terms.map(([n,h])=>n*(D/h));
   if(target===1)return join(d.terms);
   if(target===2)return commonText(d.terms.map(([n,h])=>n*(d.L/h)),d.L);
   if(target===3)return numeratorText(nums,D);
   if(target===4){
      const h=s.reduction??D,n=d.answer[0]*h/d.answer[1];
      if(s.reduction===null&&h!==d.answer[1]&&n!==0n)return signed(n,h);
      let factor=gcd(n,h);if(factor<=1n)return finalText(d);
      // Smallest prime divisor, to create one valid next reduction.
      let p=2n;while(p*p<=factor&&factor%p!==0n)p++;if(factor%p!==0n)p=factor;
      return h/p===1n||n===0n?finalText(d):signed(n/p,h/p);
   }
   return finalText(d);
 }
 function viable(d,s,target){const m=modelAt(d,s,target),r=evaluate(d,m,s);return r.result==='intermediate'&&r.stage===target}
 function requestedStage(d,s,input){
   const a=parse(norm(input));
   if(a){
      if(a.length>1&&a.some(t=>t.fraction)&&a.every(t=>t.fraction&&t.d===a[0].d)&&d.need&&!s.commonDone)return 2;
      if(a.length===1&&a[0].values.length>1)return 3;
      if(a.length>1&&!s.signDone&&viable(d,s,1))return 1;
      if(a.length===1&&a[0].fraction&&a[0].d>1n&&s.reduction!==null)return 4;
   }
   return 'final';
 }
 function target(ctx){
   const d=data(ctx),s=d&&replay(d,ctx);if(!d||!s||d.exam)return 'final';
   const t=requestedStage(d,s,ctx.input);
   if(t===1&&viable(d,s,1))return 1;
   if(d.must&&!s.commonDone)return 2;
   if((t===2||t===3||t===4)&&viable(d,s,t))return t;
   return 'final';
 }
 function getForcedStage(ctx){return target(ctx)}
 function getIncorrectStage(ctx){return target(ctx)}
 function getForcedModel(ctx){
   const d=data(ctx),s=d&&replay(d,ctx);if(!d||!s||d.exam)return null;
   const t=ctx.forceTarget??target(ctx);return modelAt(d,s,t)
 }
 function help(ctx){
   const d=data(ctx),s=d&&replay(d,ctx);if(!d||!s||d.exam)return null;
   const t=ctx.forceTarget??(s.stage===0&&viable(d,s,1)?1:d.need&&!s.commonDone?2:s.kind==='numerator'||s.kind==='partial'?3:s.kind==='reduction'?4:!s.commonDone?2:3);
   if(t===1)return '減法を加法になおそう。';
   if(t===2){
     if(d.terms.some(t=>t[1]===1n))return '整数を分母が同じ分数になおそう。';
     if(d.terms.every(t=>d.L===t[1]))return '分母はそのままで、分子を計算しよう。';
     if(d.terms.some(t=>d.L===t[1]))return '大きい方の分母にそろえよう。';
     return '分母の最小公倍数を求めて通分しよう。';
   }
   if(t===3&&s.kind!=='numerator'&&s.kind!=='partial'&&s.stage<3)return '分母はそのままで、分子を計算しよう。';
   if(t===3)return '分子の符号に注意して計算しよう。';
   if(d.answer[0]===0n)return '分子が0なら、答えは0だよ。';
   if(d.answer[1]===1n)return '分子を分母で割って整数になおそう。';
   return '分子と分母の公約数で約分しよう。';
 }
 return {judgeInput,getInitialStage,getForcedStage,getIncorrectStage,getNormalHint:help,getForcedHint:help,getOperationHint:help,getForcedModel,getPendingSupport};
})();

// ---- 7. 共通エンジンとのAPI接続 ----
root.MathLabMaterial={metadata,materialType:"calculation",...generatorAPI,validate,...judgmentAPI};
if(typeof module==="object"&&module.exports)module.exports=root.MathLabMaterial;
})(globalThis);
