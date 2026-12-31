(function(root){
'use strict';
// ---- 1. 教材設定・識別情報 ----
const MATERIAL_ID='112203',GENERATION_VERSION=2,PROBLEM_SET_ID='112203-main';
const metadata={maxInputNodes:30,
 materialId:MATERIAL_ID,materialName:'乗法・除法',generationVersion:GENERATION_VERSION,problemSetId:PROBLEM_SET_ID,
 learningStageEnd:1,learningClearRate:0.8,prerequisiteMaterials:['112201','112202'],
 allowedInputKeys:[...'0123456789+-*()','frac','left','right'],supportsExam:true,supportsStageNavigation:true,
 examConfig:{phases:['early','late'],questionCount:6,rowTimeSeconds:45,totalTimeSeconds:300,lpLimit:5,tpLimit:3,rowTimeoutMode:'cumulative',transitions:[{phase:'late',completedStage:2,cumulativeStars:200}]}
};
const freezeMetadata=x=>{if(x&&typeof x==='object'){Object.values(x).forEach(freezeMetadata);Object.freeze(x)}return x};
freezeMetadata(metadata);

// ---- 2. 極性・有理数・数学キー及び問題候補 ----
const generatorAPI=(()=>{
const engine=()=>root.MathLABEngine??(typeof module==='object'&&module.exports?require('./mathlab_engine.js'):null);
const O3=['*/','/*','//'],G={1:['**/','*/*','/**'],2:['*//','/*/','//*'],3:['///']},O4=Object.values(G).flat(),IDS=[...O3,...O4];
const COUNTS=[[46,47,7,0],[45,45,7,3],[35,45,10,10],[25,45,15,15],[20,40,20,20]],RANGES=[[5,3],[5,3],[6,4],[7,5],[9,6]];
const rng=(seed,salt)=>engine().rngFor(seed+'|'+salt);
const range=n=>Array.from({length:n},(_,i)=>i),choose=(a,r)=>a[Math.floor(r()*a.length)],shuffle=(a,r)=>{a=[...a];for(let i=a.length-1;i>0;i--){let j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
const gcd=(a,b)=>b?gcd(b,a%b):Math.abs(a),sum=a=>a.reduce((s,v)=>s+v,0),product=a=>a.reduce((s,v)=>s*v,1),cmp=(a,b)=>{for(let i=0;i<a.length;i++)if(a[i]!==b[i])return a[i]-b[i];return 0},zero=n=>Array(n).fill(0);
const keyOf=(a,b)=>JSON.stringify([a,b]),sort=a=>[...a].sort((x,y)=>x-y);
function* power(vals,n){if(!n){yield [];return;}for(const v of vals)for(const tail of power(vals,n-1))yield [v,...tail];}
function sides(ns,op){const a=[ns[0]],b=[];for(let i=1;i<ns.length;i++)(op[i-1]==='*'?a:b).push(ns[i]);return [a,b];}
function math(ns,op){
 const [a,b]=sides(ns,op),rn=product(a),rd=product(b),g=gcd(rn,rd),n=(rd<0?-rn:rn)/g,d=Math.abs(rd)/g;
 const kind=d===1?null:Math.abs(n)===1?'U':Math.abs(n)<d?'T':'K',band=d===1?(Math.abs(n)<=5?0:Math.abs(n)<=10?1:Math.abs(n)<=20?2:3):(Math.max(Math.abs(n),d)<=9?0:Math.max(Math.abs(n),d)<=20?1:2);
 const aa=a.map(Math.abs),bb=b.map(Math.abs),direct_cancel_pairs=sum([...new Set(aa)].map(v=>Math.min(aa.filter(x=>x===v).length,bb.filter(x=>x===v).length)));
 return {a,b,n,d,raw:[rd<0?-rn:rn,Math.abs(rd)],red:g>1,typ:d===1?'I':'F',kind,band,direct_cancel_pairs};
}
const pkey=(ns,op)=>{const [a,b]=sides(ns,op);return keyOf(sort(a),sort(b));};
function subkeys(a,b){return [...new Set([...a.map((_,i)=>keyOf(a.filter((_,j)=>j!==i),b)),...b.map((_,i)=>keyOf(a,b.filter((_,j)=>j!==i)))])];}
function identity(ns,op){const [a,b]=sides(ns.map(Math.abs),op).map(sort);return {key:keyOf(a,b),sub:ns.length===4?subkeys(a,b):[]};}
function question(ns,op){const m=math(ns,op);return {number:0,terms:ns.map(x=>[x,1]),ops:[...op],id:String(IDS.indexOf(op)),answer:[m.n,m.d],attrs:{raw:m.raw,reduction_required:m.red,negative_count:ns.filter(v=>v<0).length,result_kind:m.typ,fraction_kind:m.kind,answer_band:m.band,two_digit_count:ns.filter(v=>Math.abs(v)>=10).length,direct_cancel_pairs:m.direct_cancel_pairs}};}
const overlaps=(q,prev)=>Number(prev.some(p=>q.key===p.key||q.sub.includes(p.key)||p.sub.includes(q.key)));
const conflicts=(q,rows)=>rows.some(p=>q.key===p.key||q.sub.includes(p.key)||p.sub.includes(q.key)||q.anskey===p.anskey);
function step(di){if(di.count>=di.limit)throw Error('SEARCH_LIMIT_UNPROVEN');di.count++;}

// ---- 3. 演習：有限数学キー群・残余割当 ----
const pcache=new Map(),groupKey=(op,typ)=>[op.length,op.split('/').length-1,typ].join('|');
function practiceMagnitudes(stage,op,typ){
 const n=op.length+1,top=RANGES[stage-1][n-3],res=[],domain=range(top).map(i=>i+1);
 for(const tail of power(domain,n-1)){
  if(tail.filter(v=>v===1).length>1)continue;
  let base=[],extra=[];
  for(let x=1;x<=(typ==='I'?81:top);x++){
   const ns=[x,...tail];
   if(ns.filter(v=>v===1).length>1||(math(ns,op).typ!==typ))continue;
   (x<=top?base:extra).push(ns);
  }
  res.push(...(base.length?base:extra));
 }
 return res;
}
// 同じ数の個数・除法回数・答え種類では、後続の同側因数を
// 配置し直せば全演算形式の候補数学キー集合が一致する。
// 先頭基本範囲内の整数解の有無は後続の分子/分母の積だけで決まる。
function practiceDomain(stage,op,typ){
 const k=stage+'|'+groupKey(op,typ);
 if(pcache.has(k))return pcache.get(k);
 const rep=IDS.find(x=>groupKey(x,typ)===groupKey(op,typ)),items=new Map();
 for(const ns of practiceMagnitudes(stage,rep,typ)){
  for(let mask=0;mask<(1<<ns.length);mask++){
   const signed=ns.map((v,i)=>mask>>i&1?-v:v);
   if(signed.includes(1))continue;
   const key=pkey(signed,rep),rare=Number(signed.includes(-1)),old=items.get(key);
   if(!old)items.set(key,{key,rare,forms:[sides(signed,rep)]});
   else old.forms.push(sides(signed,rep));
  }
 }
 const vals=[...items.values()];pcache.set(k,vals);return vals;
}
function practicePlan(stage,r){
 let slots=[];
 if(stage===1){
  for(const typ of ['I','F'])for(const op of O3)for(let i=0;i<10;i++)slots.push([op,typ]);
  const x=choose(O3,r);slots.push(...shuffle(['I','F'].flatMap(typ=>O3.flatMap(op=>Array.from({length:typ==='I'?5+Number(op===x):6-Number(op===x)},()=>[op,typ]))),r));
  for(const op of O4)slots.push([op,'I']);
 }else{
  for(const [j,[n,typ]] of [[3,'I'],[3,'F'],[4,'I'],[4,'F']].entries()){
   const ops=n===3?O3:O4,count=COUNTS[stage-1][j],extra=new Set(shuffle(ops,r).slice(0,count%ops.length));
   for(const op of ops)for(let i=0;i<Math.floor(count/ops.length)+Number(extra.has(op));i++)slots.push([op,typ]);
  }
  slots=shuffle(slots,r);
 }
 return slots;
}
// 独立な数学キー群ごとの normal/rare と fresh/old の容量。
// 全体の -1 出題予算(最大5)付き、過去キー使用数の厳密最小値。
function minReuse(groups,budget){
 let dp=Array(budget+1).fill(Infinity);dp[0]=0;
 for(const g of groups){
  const [fn,fr,on,or]=g.capacity,next=Array(budget+1).fill(Infinity);
  for(let r=0;r<=Math.min(budget,g.q,fr+or);r++){
   const n=g.q-r;if(n>fn+on)continue;
   const cost=Math.max(0,n-fn)+Math.max(0,r-fr);
   for(let b=0;b+r<=budget;b++)next[b+r]=Math.min(next[b+r],dp[b]+cost);
  }
  dp=next;
 }
 return Math.min(...dp);
}
function eligibleParts(groups,g,budget,target){
 const parts=[];
 for(let j=0;j<4;j++){
  if(!g.capacity[j]||j%2>budget)continue;
  g.capacity[j]--;g.q--;const rem=minReuse(groups,budget-j%2);g.q++;g.capacity[j]++;
  if(Number(j>=2)+rem===target)parts.push(j);
 }
 return parts.some(j=>j<2)?parts.filter(j=>j<2):parts;
}
const poskey=(n,i,v)=>[n,i,Number(v<0)].join(','),negkey=(n,k)=>[n,k].join(',');
const get=(m,k)=>m.get(k)||0,inc=(m,k)=>m.set(k,get(m,k)+1);
function toOrdered(form,op){const [a,b]=form;let i=1,j=0;return [a[0],...[...op].map(o=>o==='*'?a[i++]:b[j++])];}
function sampleIndices(n,k,r){const chosen=new Set();for(let j=n-k;j<n;j++){const i=Math.floor(r()*(j+1));chosen.add(chosen.has(i)?j:i);}return [...chosen];}
function practice(stage,seed,previous){
 const slots=practicePlan(stage,rng(seed,'practice-plan-'+stage)),r=rng(seed,'practice-select-'+stage),hist=new Set(previous.map(q=>pkey(q.terms.map(t=>t[0]),q.ops))),byGroup=new Map,owner=new Set;
 for(const [op,typ] of slots){
  const k=groupKey(op,typ);
  if(byGroup.has(k)){byGroup.get(k).q++;continue;}
  const g={q:1,capacity:zero(4),parts:[[],[],[],[]]};
  for(const item of practiceDomain(stage,op,typ)){
   if(owner.has(item.key))throw Error('SEARCH_LIMIT_UNPROVEN');owner.add(item.key);
   const part=2*Number(hist.has(item.key))+item.rare;g.parts[part].push(item);g.capacity[part]++;
  }
  byGroup.set(k,g);
 }
 const groups=[...byGroup.values()];let budget=5,target=minReuse(groups,budget);if(!Number.isFinite(target))return {ok:false,code:'EXHAUSTED_PROVEN'};
 const pos=new Map(),neg=new Map(),num=new Map(),questions=[];
 for(const [op,typ] of slots){
  const g=byGroup.get(groupKey(op,typ)),parts=eligibleParts(groups,g,budget,target),n=op.length+1,total=sum(parts.map(j=>g.capacity[j]));
  if(!total)return {ok:false,code:'INTERNAL'};
  let best=null,rank=null,ties=0;
  // 最大96数学キーを重複なく抽出。各選定可能キーの
  // 符号位置・同側因数順を評価するため、同キーの表示候補も比較。
  for(let ix of sampleIndices(total,Math.min(96,total),r)){
   let j=parts[0];for(const part of parts){j=part;if(ix<g.parts[j].length)break;ix-=g.parts[j].length;}
   const item=g.parts[j][ix];
   for(const form of item.forms){
    const ns=toOrdered(form,op),k=ns.filter(v=>v<0).length,vs=ns.map(Math.abs);
    const sg=sum(ns.map((v,i)=>2*get(pos,poskey(n,i,v))+1)),kc=2*get(neg,negkey(n,k))+1;
    const fc=sum([...new Set(vs)].map(v=>{const m=vs.filter(x=>x===v).length;return 2*get(num,v)*m+m*m;})),rr=[sg,kc,fc],c=rank===null?-1:cmp(rr,rank);
    if(c<0){best={ns,j,ix,k};rank=rr;ties=1;}
    else if(c===0&&r()<1/++ties)best={ns,j,ix,k};
   }
  }
  if(!best)return {ok:false,code:'INTERNAL'};
  const {ns,j,ix,k}=best,arr=g.parts[j];arr[ix]=arr.at(-1);arr.pop();g.capacity[j]--;g.q--;budget-=j%2;target-=Number(j>=2);
  inc(neg,negkey(n,k));ns.forEach((v,i)=>{inc(pos,poskey(n,i,v));inc(num,Math.abs(v));});questions.push(question(ns,op));
 }
 if(target!==0||groups.some(g=>g.q!==0))return {ok:false,code:'INTERNAL'};
 questions.forEach((q,i)=>q.number=(stage-1)*100+i+1);
 return {questions,plan:{stage,slots:slots.map(([op,typ])=>[String(IDS.indexOf(op)),typ])}};
}

// ---- 4. 検定：構成抽選、有限候補・全体配置、直近、数値頻度 ----
const ecache=new Map();
function examPool(phase){
 if(ecache.has(phase))return ecache.get(phase);
 const p=new Map();
 for(const n of [3,4])for(const op of n===3?O3:phase==='early'?O4.slice(0,6):O4){
  const hi=n===3?(phase==='early'?9:20):(phase==='early'?6:9),domain=range(hi-1).map(i=>i+2),groups=new Map();
  for(const ns of power(domain,n)){
   const twod=ns.filter(v=>v>=10).length;if(twod>1||ns.some(v=>ns.filter(x=>x===v).length>2))continue;
   const m=math(ns,op),cap=phase==='early'&&n===3?81:180;
   if(m.raw.some(x=>Math.abs(x)>cap)||Math.max(m.n,m.d)>(phase==='early'?81:99)||m.direct_cancel_pairs>1)continue;
   if(m.typ==='I'&&!m.red||phase==='early'&&n===4&&m.typ!=='I'||phase==='late'&&op==='///'&&m.n>=m.d)continue;
   const cl=[m.typ,m.red,twod,m.kind,m.band],k=JSON.stringify(cl),q={ns,op,typ:m.typ,red:m.red,twod,kind:m.kind,band:m.band,...identity(ns,op),anskey:sort([m.n,m.d]).join('/')};
   if(!groups.has(k))groups.set(k,{cl,qs:[]});
   groups.get(k).qs.push(q);
  }
  p.set(op,[...groups.values()]);
 }
 ecache.set(phase,p);return p;
}
function draw(phase,r){
 if(phase==='early'){
  const single3=choose(O3,r),group4=choose([1,2],r),neg1_3=choose([1,2],r),neg4=choose([2,4],r),ops4=[choose(G[group4],r)];
  return [{single3,group4,neg1_3,neg4,ops4},[...O3.flatMap(o=>o===single3?[o]:[o,o]),...ops4]];
 }
 const negodd4=choose([1,3],r),x=r(),sign_plan=x<.5?1:x<.75?2:3,reduction_plan=choose([1,2],r),twod3=choose([1,2],r),frac3_target=choose(['U','T','K'],r),ops4=[choose(G[1],r),choose(G[2],r),'///'];
 return [{negodd4,sign_plan,reduction_plan,twod3,frac3_target,ops4},[...O3,...ops4]];
}
function concrete(template,r,di,prev){
 const order=shuffle(range(6),r).sort((a,b)=>template[a].length-template[b].length),rows=Array(6).fill(null);
 function rec(d,others){
  if(d===6)return true;
  const i=order[d],cs=shuffle(template[i],r).sort((a,b)=>overlaps(a,prev)-overlaps(b,prev));
  for(const q of cs){step(di);if(conflicts(q,others))continue;rows[i]=q;if(rec(d+1,[...others,q]))return true;rows[i]=null;}
  return false;
 }
 return rec(0,[])?rows:null;
}
const comp=(n,k)=>k===1?[[n]]:range(n+1).flatMap(i=>comp(n-i,k-1).map(t=>[i,...t]));
const goalcache=new Map();
function goalLevels(phase,plan){
 const ft=plan.frac3_target||'',key=phase+'|'+ft;
 if(goalcache.has(key))return goalcache.get(key);
 const [ib,fb,fk]=phase==='early'?[[1,1,1,1],[1,1,0],[0,1,1]]:[[1,0,1,1],[1,1,1],[1,1,1]],expected=[...ib,...fb,...fk],levels=new Map();
 for(const a of comp(sum(ib),4))for(const b of comp(sum(fb),3))for(const c of comp(sum(fk),3))for(const local of phase==='late'?['U','T','K']:['']){
  const global=sum([...a,...b,...c].map((v,i)=>Math.abs(v-expected[i])))/2,dev=Number(local!==ft),k=global*2+dev,goal={total:global+dev,integer_band:a,fraction_band:b,fraction_kind:c,frac3_actual_target:local};
  if(!levels.has(k))levels.set(k,[]);levels.get(k).push({rank:k,goal});
 }
 const out=[...levels].sort(([a],[b])=>a-b);goalcache.set(key,out);return out;
}
function layout(phase,slots,plan,p,r,di,prev,{excludePrevious=false,maxRank=Infinity}={}){
 const groups=slots.map(op=>{
  const list=p.get(op);
  return shuffle(excludePrevious?list.map(g=>({...g,qs:g.qs.filter(q=>!overlaps(q,prev))})).filter(g=>g.qs.length):list,r);
 });
 if(groups.some(x=>!x.length))return null;
 const order=shuffle(range(6),r).sort((a,b)=>groups[a].length-groups[b].length),quota=phase==='early'?[3,1,1,0,0]:[2,1,plan.reduction_plan===1?0:1,plan.reduction_plan===1?2:1,plan.twod3];
 for(const [rank,goals] of goalLevels(phase,plan)){
  if(rank>maxRank)break;
  for(const {goal} of shuffle(goals,r)){
   step(di);
   const target=[...quota,...goal.integer_band,...goal.fraction_band,...goal.fraction_kind],selected=Array(6);
   const choices=groups.map((g,i)=>g.flatMap(({cl,qs})=>{
    const [typ,red,two,kind,band]=cl,n=slots[i].length+1;
    if(phase==='late'&&n===3&&typ==='F'&&kind!==goal.frac3_actual_target)return [];
    const arr=zero(15);
    if(typ==='I'){arr[n===3?0:1]=1;arr[5+band]=1;}
    else{arr[n===3?2:3]=Number(red);arr[9+band]=1;arr[12+'UTK'.indexOf(kind)]=1;}
    arr[4]=n===3?two:0;
    return arr.some((v,j)=>v>target[j])?[]:[{arr,qs}];
   }));
   if(choices.some(g=>!g.length))continue;
   const mn=Array(7),mx=Array(7);mn[6]=mx[6]=zero(15);
   for(let j=5;j>=0;j--){const ch=choices[order[j]];mn[j]=range(15).map(v=>Math.min(...ch.map(x=>x.arr[v]))+mn[j+1][v]);mx[j]=range(15).map(v=>Math.max(...ch.map(x=>x.arr[v]))+mx[j+1][v]);}
   function rec(d,rem){
    step(di);if(rem.some((v,i)=>v<mn[d][i]||v>mx[d][i]))return null;
    if(d===6)return concrete(selected,r,di,prev);
    const j=order[d];
    for(const {arr,qs} of choices[j]){if(arr.some((v,i)=>v>rem[i]))continue;selected[j]=qs;const res=rec(d+1,rem.map((v,i)=>v-arr[i]));if(res)return res;}
    return null;
   }
   const rows=rec(0,target);if(rows)return {rows,template:[...selected],rank,goal};
  }
 }
 return null;
}
function improve(phase,rows,template,r,di,prev,withFrequency){
 rows=[...rows];const counts=zero(21);
 for(const q of rows)for(const v of q.ns)counts[v]++;
 const nlo=sum(counts.slice(0,10)),nhi=sum(counts.slice(10)),wl=withFrequency?(phase==='late'?8*nhi*nhi:1):0,wh=withFrequency&&phase==='late'?11*nlo*nlo:0,score=()=>wl*sum(counts.slice(0,10).map(x=>x*x))+wh*sum(counts.slice(10).map(x=>x*x));
 for(let k=0;k<4;k++){
  let improved=false;
  for(const i of shuffle(range(6),r)){
   const old=rows[i],prior=[overlaps(old,prev),score()],others=rows.filter((_,j)=>i!==j);
   for(const v of old.ns)counts[v]--;const base=score();
   let best=old,rank=prior,ties=1;
   for(const q of template[i]){
    step(di);const h=overlaps(q,prev);if(h>rank[0]||conflicts(q,others))continue;
    let d=0;for(const v of q.ns){d+=(v<10?wl:wh)*(2*counts[v]+1);counts[v]++;}for(const v of q.ns)counts[v]--;
    const sc=[h,base+d],c=cmp(sc,rank);if(c<0){best=q;rank=sc;ties=1;}else if(c===0&&r()<1/++ties)best=q;
   }
   for(const v of best.ns)counts[v]++;rows[i]=best;if(cmp(rank,prior)<0)improved=true;
  }
  if(!improved)break;
 }
 return rows;
}
function decorate(phase,plan,rows,r){
 const signs=phase==='early'?{'3I':[1,-1,-1],'3F':[1,-1],'4I':[1],'4F':[]}:({1:{'3I':[1,-1],'3F':[-1],'4I':[1],'4F':[1,-1]},2:{'3I':[-1,-1],'3F':[1],'4I':[1],'4F':[1,-1]},3:{'3I':[1,-1],'3F':[-1],'4I':[-1],'4F':[1,1]}})[plan.sign_plan];
 const negs=phase==='early'?{3:[...Array(plan.neg1_3).fill(1),2,2,...Array(3-plan.neg1_3).fill(3)],4:[plan.neg4]}:{3:[1,2,3],4:[2,4,plan.negodd4]};
 for(const k of Object.keys(signs))signs[k]=shuffle(signs[k],r);for(const k of Object.keys(negs))negs[k]=shuffle(negs[k],r);
 const used=new Set,qs=[];
 for(const q of rows){
  const n=q.ns.length,s=signs[n+q.typ].pop(),j=negs[n].findIndex(k=>(-1)**k===s);if(j<0)throw Error('INTERNAL');
  const k=negs[n].splice(j,1)[0],masks=range(1<<n).filter(x=>range(n).filter(i=>x>>i&1).length===k),free=masks.filter(m=>!used.has(n+':'+m)),mask=choose(free.length?free:masks,r);
  used.add(n+':'+mask);qs.push(question(q.ns.map((v,i)=>mask>>i&1?-v:v),q.op));
 }
 return [3,4].flatMap(n=>shuffle(qs.filter(q=>q.terms.length===n),r));
}
function exam(phase,seed,previous){
 const pool=examPool(phase),[plan,slots]=draw(phase,rng(seed,'draw')),di={count:0,limit:300000},prev=previous.map(q=>identity(q.terms.map(t=>t[0]),q.ops));
 let res=layout(phase,slots,plan,pool,rng(seed,'layout'),di,prev);
 if(!res)return {ok:false,code:'EXHAUSTED_PROVEN'};
 let rows=res.rows;
 if(previous.length){
  const hr=rng(seed,'history');rows=improve(phase,rows,res.template,hr,di,prev,false);
  if(rows.some(q=>overlaps(q,prev))){
   // 局所座標更新で直近重複が残る場合、同一又は上位目標順位で
   // 全属性テンプレートから直近数学キーを排除して再配置。
   // 全探索で不成立なら必須条件適合解を維持。上限到達は安全停止。
   const fresh=layout(phase,slots,plan,pool,hr,di,prev,{excludePrevious:true,maxRank:res.rank});
   if(fresh){res=fresh;rows=fresh.rows;}
  }
 }
 rows=improve(phase,rows,res.template,rng(seed,'frequency'),di,prev,true);
 plan.goal=res.goal;const questions=decorate(phase,plan,rows,rng(seed,'decorate'));questions.forEach((q,i)=>q.number=i+1);
 return {questions,plan};
}
function validHistory(q){return q&&Array.isArray(q.terms)&&[3,4].includes(q.terms.length)&&q.terms.every(t=>Array.isArray(t)&&t.length===2&&Number.isSafeInteger(t[0])&&t[0]!==0&&t[1]===1)&&Array.isArray(q.ops)&&q.ops.length===q.terms.length-1&&IDS.includes(q.ops.join(''));}
function generate(r){
 const e=engine();if(!e)return {ok:false,code:'INVALID_SETTINGS'};
 const bad=e.requestError(r,metadata);if(bad)return {ok:false,code:bad};
 if(r.mode==='practice'&&r.seed!==e.practiceSeed(metadata,r.phase))return {ok:false,code:'INVALID_SETTINGS'};
 if(!r.previous.every(validHistory))return {ok:false,code:'INVALID_REQUEST'};
 let result;
 try{result=r.mode==='practice'?practice(r.phase,r.seed,r.previous):exam(r.phase,r.seed,r.previous);}
 catch(error){return {ok:false,code:['SEARCH_LIMIT_UNPROVEN','INTERNAL'].includes(error?.message)?error.message:'GENERATOR_FAILURE'};}
 if(result.ok===false)return result;
 return {material:r.material,mode:r.mode,phase:r.phase,seed:r.seed,generationVersion:metadata.generationVersion,problemSetId:metadata.problemSetId,...result};
}
function getQuestionLabel(q){const v=q.terms.map(t=>t[0]<0?'('+t[0]+')':String(t[0]));return v[0]+q.ops.map((o,i)=>(o==='*'?'\\times ':'\\div ')+v[i+1]).join('');}
function getQuestionIdentity(q,ctx){if(!ctx||!['practice','exam'].includes(ctx.mode))throw new TypeError('IdentityContext');const ns=q.terms.map(t=>t[0]);return ctx.mode==='practice'?pkey(ns,q.ops):identity(ns,q.ops).key;}
return {generate,getQuestionLabel,getQuestionIdentity};
})();

// ---- 4. 独立検証（正式第1版第3～6章・第9章） ----
// No generator API, candidate index, advertised keys or diagnostics used.
// BigInt left-associative arithmetic and a separate unreduced-side product.
const v203=(()=>{
 const O3=['*/','/*','//'],O4=['**/','*/*','/**','*//','/*/','//*','///'],OPS=[...O3,...O4],
 PC=[[46,47,7,0],[45,45,7,3],[35,45,10,10],[25,45,15,15],[20,40,20,20]],
 LIMITS=[[5,3],[5,3],[6,4],[7,5],[9,6]],MAX=BigInt(Number.MAX_SAFE_INTEGER);
 const sum=a=>a.reduce((s,x)=>s+x,0),abs=x=>x<0n?-x:x,
 gcd=(a,b)=>{a=abs(a);b=abs(b);while(b){const r=a%b;a=b;b=r}return a},
 mul=a=>a.reduce((s,x)=>s*BigInt(x),1n),
 dense=x=>Array.isArray(x)&&Object.keys(x).length===x.length&&Array.from(x).every((_,i)=>Object.prototype.hasOwnProperty.call(x,i)),
 obj=x=>x!==null&&typeof x==='object'&&!Array.isArray(x),eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b),
 sort=a=>a.slice().sort((x,y)=>x-y),counts=a=>{const r=Object.create(null);for(const v of a)r[v]=(r[v]||0)+1;return r},
 match=(a,b)=>Object.keys({...a,...b}).every(k=>(a[k]||0)===(b[k]||0)),
 cnt=(a,p)=>a.filter(p).length,nonneg=a=>a.every(x=>Number.isSafeInteger(x)&&x>=0),keysEq=(o,ks)=>obj(o)&&eq(Object.keys(o).sort(),ks.slice().sort()),
 req=(ok,m)=>{if(!ok)throw Error(m)};
 const reduce=(a,b)=>{req(b!==0n,'V08 division by zero');if(b<0n){a=-a;b=-b}const g=gcd(a,b);return [a/g,b/g]};
 function read(q,verifyAttrs=true){
  req(obj(q)&&dense(q.terms)&&[3,4].includes(q.terms.length)&&q.terms.every(t=>dense(t)&&t.length===2&&Number.isSafeInteger(t[0])&&t[0]!==0&&t[1]===1)&&dense(q.ops)&&q.ops.length===q.terms.length-1,'V03 malformed terms/operators');
  const op=q.ops.join(''),id=OPS.indexOf(op);req(id>=0&&q.ops.every(x=>x==='*'||x==='/'),'V03 excluded pattern');
  const ns=q.terms.map(t=>t[0]),n=ns.length,na=[ns[0]],da=[];
  let rn=BigInt(ns[0]),rd=1n;
  for(let i=0;i<q.ops.length;i++){
   const v=ns[i+1];
   if(q.ops[i]==='*'){rn*=BigInt(v);na.push(v)}else{rd*=BigInt(v);da.push(v)}
   [rn,rd]=reduce(rn,rd);
  }
  let a0=mul(na),b0=mul(da);if(b0<0n){a0=-a0;b0=-b0}
  const g=gcd(a0,b0);req(a0/g===rn&&b0/g===rd,'V08 independent arithmetic mismatch');
  req([a0,b0,rn,rd].every(x=>abs(x)<=MAX),'V08 unsafe rational');
  const answer=[Number(rn),Number(rd)],raw=[Number(a0),Number(b0)];
  req(dense(q.answer)&&q.answer.length===2&&q.answer.every(Number.isSafeInteger)&&eq(q.answer,answer),'V08 wrong canonical answer');
  const N=sort(na.map(Math.abs)),D=sort(da.map(Math.abs)),cn=counts(N),cd=counts(D),
    direct=sum(Object.keys(cn).map(k=>Math.min(cn[k],cd[k]||0))),neg=cnt(ns,x=>x<0),two=cnt(ns,x=>Math.abs(x)>=10),
    I=rd===1n,kind=I?null:abs(rn)===1n?'U':abs(rn)<rd?'T':'K',typ=I?'I':'F',red=g!==1n,
    band=I?(abs(rn)<=5n?0:abs(rn)<=10n?1:abs(rn)<=20n?2:3):(abs(rn)<=9n&&rd<=9n?0:abs(rn)<=20n&&rd<=20n?1:2);
  if(verifyAttrs){
   req(q.id===String(id),'V03 new ID mismatch');
   req(keysEq(q.attrs,['raw','reduction_required','negative_count','result_kind','fraction_kind','answer_band','two_digit_count','direct_cancel_pairs']),'V03 attrs shape');
   const v={raw,reduction_required:red,negative_count:neg,result_kind:typ,fraction_kind:kind,answer_band:band,two_digit_count:two,direct_cancel_pairs:direct};
   for(const [key,val] of Object.entries(v))req(eq(q.attrs[key],val),'V03 attrs '+key);
  }
  return {ns,n,op,id,answer,raw,rn,rd,red,I,typ,kind,band,neg,two,direct,N,D,cn,cd,sg:rn<0n?-1:1,mask:ns.map(x=>x<0?'1':'0').join(''),
    signed:JSON.stringify([sort(na),sort(da)]),key:JSON.stringify([N,D])};
 }
 // Independently check plan draw with approved FNV-1a/Mulberry32 contract.
 function random(seed,salt){
  const str=seed+'|'+salt;let state=0x811c9dc5;for(let i=0;i<str.length;i++)state=Math.imul(state^str.charCodeAt(i),0x01000193);
  return ()=>{state=(state+0x6d2b79f5)|0;let x=Math.imul(state^(state>>>15),state|1);x^=x+Math.imul(x^(x>>>7),x|61);return ((x^(x>>>14))>>>0)/4294967296};
 }
 function perm(a,r){const out=a.slice();for(let i=out.length-1;i>0;i--){const j=(r()*(i+1))|0;const x=out[i];out[i]=out[j];out[j]=x}return out}
 const pick=(a,r)=>a[Math.floor(r()*a.length)];
 function draw(phase,seed){
  const r=random(seed,'draw');
  if(phase==='early'){const single3=pick(O3,r),group4=pick([1,2],r),neg1_3=pick([1,2],r),neg4=pick([2,4],r),ops4=[pick(group4===1?O4.slice(0,3):O4.slice(3,6),r)];return {single3,group4,neg1_3,neg4,ops4}}
  const negodd4=pick([1,3],r),x=r(),sign_plan=x<.5?1:x<.75?2:3,reduction_plan=pick([1,2],r),twod3=pick([1,2],r),frac3_target=pick(['U','T','K'],r),ops4=[pick(O4.slice(0,3),r),pick(O4.slice(3,6),r),'///'];
  return {negodd4,sign_plan,reduction_plan,twod3,frac3_target,ops4};
 }
 function slots(stage,seed){
  const r=random(seed,'practice-plan-'+stage),repeat=(id,t,n)=>Array.from({length:n},()=>[String(id),t]),ids3=[0,1,2],ids4=[3,4,5,6,7,8,9];
  if(stage===1){
   const first=['I','F'].flatMap(t=>ids3.flatMap(id=>repeat(id,t,10))),extra=pick(ids3,r);
   return [...first,...perm(['I','F'].flatMap(t=>ids3.flatMap(id=>repeat(id,t,t==='I'?5+Number(id===extra):6-Number(id===extra)))),r),...ids4.flatMap(id=>repeat(id,'I',1))];
  }
  let result=[];for(const [j,typ] of ['I','F','I','F'].entries()){const ids=j<2?ids3:ids4,k=PC[stage-1][j],ex=perm(ids,r).slice(0,k%ids.length);for(const id of ids)result.push(...repeat(id,typ,Math.floor(k/ids.length)+Number(ex.includes(id))))}
  return perm(result,r);
 }
 function practice(stage,fs,plan,seed,prior=[]){
  req(fs.length===100,'P01 problem count');
  const actual=fs.map(f=>[String(f.id),f.typ]),expected=slots(stage,seed);
  req(keysEq(plan,['stage','slots'])&&plan.stage===stage&&eq(plan.slots,actual)&&eq(actual,expected),'P02 fixed blocks/seed allocation/order');
  const own=new Set,history=new Set(prior.map(f=>f.signed));
  for(const f of fs){
   const hi=LIMITS[stage-1][f.n-3],ns=f.ns;
   req(ns.every(v=>v!==0&&v!==1)&&cnt(ns,x=>x===-1)<=1,'P03 0/+1/multiple −1');
   req(ns.slice(1).every(v=>Math.abs(v)<=hi),'P04 tail range');
   req(ns.slice(1).every((v,i)=>f.op[i]!=='/'||Math.abs(v)<=9),'P04 divisor range');
   if(Math.abs(ns[0])>hi){
    req(f.I&&Math.abs(ns[0])<=81,'P04 illegal leading expansion');
    let p=1n,d=1n;for(let i=1;i<ns.length;i++){if(f.op[i-1]==='*')p*=BigInt(Math.abs(ns[i]));else d*=BigInt(Math.abs(ns[i]))}
    for(let j=ns.slice(1).includes(-1)?2:1;j<=hi;j++)req(BigInt(j)*p%d!==0n,'P04 unnecessary leading expansion');
   }
   req(!own.has(f.signed),'P05 signed mathematics duplicate');own.add(f.signed);
  }
  const tally=counts(fs.map(f=>String(f.n)+f.typ));req(eq(['3I','3F','4I','4F'].map(k=>tally[k]||0),PC[stage-1]),'P02 fixed practice composition');
  const minus=cnt(fs,f=>f.ns.includes(-1));req(minus<=5,'P03 −1 stage quota');
  const frequency=counts(fs.flatMap(f=>f.ns.map(Math.abs))),pos=counts(fs.flatMap(f=>f.ns.map((x,i)=>[f.n,i,Number(x<0)].join(':')))),neg=counts(fs.map(f=>f.n+':'+f.neg));
  return {observations:{},metrics:{prior_overlap:cnt(fs,f=>history.has(f.signed)),frequency,frequency_score:sum(Object.values(frequency).map(v=>v*v)),signed_position_score:sum(Object.values(pos).map(v=>v*v)),negative_count_score:sum(Object.values(neg).map(v=>v*v)),all_positive:cnt(fs,f=>!f.neg),minus_one:minus}};
 }
 const contains=(a,b)=>Object.keys(a).every(k=>a[k]<=(b[k]||0));
 function collision(a,b){if(a.key===b.key)return true;if(a.n===b.n)return false;const [s,l]=a.n<b.n?[a,b]:[b,a];return contains(s.cn,l.cn)&&contains(s.cd,l.cd)}
 const ansCollision=(a,b)=>abs(a.rn)*b.rd===abs(b.rn)*a.rd||abs(a.rn*b.rn)===a.rd*b.rd;
 const targets={early:{integer_band:[1,1,1,1],fraction_band:[1,1,0],fraction_kind:[0,1,1]},late:{integer_band:[1,0,1,1],fraction_band:[1,1,1],fraction_kind:[1,1,1]}};
 const signCases=[
  {'3I1':1,'3I-1':1,'3F-1':1,'4I1':1,'4F1':1,'4F-1':1},
  {'3I-1':2,'3F1':1,'4I1':1,'4F1':1,'4F-1':1},
  {'3I1':1,'3I-1':1,'3F-1':1,'4I-1':1,'4F1':2}
 ];
 function exam(p,fs,plan,seed,prior){
  const early=p==='early',a=fs.filter(f=>f.n===3),b=fs.filter(f=>f.n===4),vals=f=>f.ns.map(Math.abs);
  req(fs.length===6&&eq(fs.map(f=>f.n),early?[3,3,3,3,3,4]:[3,3,3,4,4,4]),'V02 fixed block order/count');
  for(const f of fs){
   const hi=f.n===3?(early?9:20):(early?6:9),rawCap=early&&f.n===3?81:180,cap=early?81:99;
   req(vals(f).every(x=>x>=2&&x<=hi),'V08 operand bound / V09 ±1,0');
   req(Math.abs(f.raw[0])<=rawCap&&f.raw[1]<=rawCap&&Math.abs(f.answer[0])<=cap&&f.answer[1]<=cap,'V08 raw/final bounds');
   req(f.neg>0,'V04 all positive');
   req(Math.max(...Object.values(counts(vals(f))))<=2&&f.direct<=1,'V09 repeated magnitude/direct cancellation');
   req(f.two<=(early||f.n===4?0:1),'V10 2-digit per-question');
   req(!f.I||f.red,'V07 integer must reduce');
   req(!(early&&f.op==='///')&&(!(!early&&f.op==='///')||abs(f.rn)<f.rd),'V03/V05 division-only fraction');
  }
  req(match(counts(fs.map(f=>f.n+f.typ)),early?{'3I':3,'3F':2,'4I':1}:{'3I':2,'3F':1,'4I':1,'4F':2}),'V05 count by type/arity');
  const o3=counts(a.map(f=>f.op)),o4=counts(b.map(f=>cnt(f.op.split(''),v=>v==='/'))),n3=counts(a.map(f=>f.neg)),n4=counts(b.map(f=>f.neg));
  req(O3.every(o=>o3[o]>0)&&eq(Object.values(o3).sort((x,y)=>x-y),early?[1,2,2]:[1,1,1]),'V03 three-number IDs');
  req(early?Object.keys(o4).every(k=>k==='1'||k==='2'):match(o4,{1:1,2:1,3:1}),'V03 four-number groups');
  req(early?(match(n3,{1:1,2:2,3:2})||match(n3,{1:2,2:2,3:1})):match(n3,{1:1,2:1,3:1}),'V04 three-number negative counts');
  req(early?(match(n4,{2:1})||match(n4,{4:1})):(match(n4,{1:1,2:1,4:1})||match(n4,{3:1,2:1,4:1})),'V04 four-number negative counts');
  req(match(counts(fs.map(f=>f.sg)),{1:3,'-1':3}),'V04 result signs');
  const caseIndex=signCases.findIndex(z=>match(counts(fs.map(f=>f.n+f.typ+String(f.sg))),z))+1;
  req(early?match(counts(fs.map(f=>f.typ+String(f.sg))),{I1:2,'I-1':2,F1:1,'F-1':1}):caseIndex>0,'V04 result signs by arity/type');
  req(match(counts(fs.map(f=>f.typ+Number(f.red))),early?{I1:4,F1:1,F0:1}:{I1:3,F1:2,F0:1}),'V07 reduction quota');
  const twod=sum(a.map(f=>f.two));req(early?twod===0:[1,2].includes(twod),'V10 two-digit set quota');
  req(cnt(fs,f=>abs(f.rn)===f.rd)<=1,'V09 ±1 answer quota');
  for(let i=0;i<fs.length;i++)for(let j=i+1;j<fs.length;j++){
   req(!collision(fs[i],fs[j]),'V11 duplicate / containment');req(!ansCollision(fs[i],fs[j]),'V12 answer absolute / reciprocal collision');
  }
  const want=draw(p,seed),drawKeys=Object.keys(want);
  req(keysEq(plan,[...drawKeys,'goal']),'V15 plan shape');for(const k of drawKeys)req(eq(plan[k],want[k]),'V15 seed draw '+k);
  const late3=a.find(f=>!f.I),real=early?{single3:O3.find(o=>o3[o]===1),group4:cnt(b[0].op.split(''),o=>o==='/'),neg1_3:n3[1]||0,neg4:b[0].neg,ops4:[b[0].op]}:
   {negodd4:b.find(f=>f.neg%2===1).neg,sign_plan:caseIndex,reduction_plan:late3.red?2:1,twod3:twod,ops4:b.map(f=>f.op).sort((x,y)=>cnt(x.split(''),o=>o==='/')-cnt(y.split(''),o=>o==='/'))};
  for(const [k,v] of Object.entries(real))req(eq(v,plan[k]),'V15 realized draw '+k);
  if(!early)req(cnt(b,f=>!f.I&&f.red)===(plan.reduction_plan===1?2:1),'V07 per-block reduction allocation');
  const ig=counts(fs.filter(f=>f.I).map(f=>f.band)),fg=counts(fs.filter(f=>!f.I).map(f=>f.band)),kg=counts(fs.filter(f=>!f.I).map(f=>f.kind));
  const actual={integer_band:[0,1,2,3].map(i=>ig[i]||0),fraction_band:[0,1,2].map(i=>fg[i]||0),fraction_kind:['U','T','K'].map(k=>kg[k]||0)},desired=targets[p],axes=Object.keys(actual).map(k=>sum(actual[k].map((v,i)=>Math.abs(v-desired[k][i])))/2),globalDev=sum(axes),localDev=Number(!early&&late3.kind!==plan.frac3_target);
  req(keysEq(plan.goal,['total','integer_band','fraction_band','fraction_kind','frac3_actual_target'])&&plan.goal.total===globalDev+localDev&&plan.goal.frac3_actual_target===(early?'':late3.kind),'V13 goal reporting');
  for(const [k,v] of Object.entries(actual))req(eq(plan.goal[k],v),'V13 goal count '+k);
  const frequency=counts(fs.flatMap(vals)),lo=sum(Object.entries(frequency).filter(([k])=>+k<10).map(([,v])=>v*v)),hi=sum(Object.entries(frequency).filter(([k])=>+k>=10).map(([,v])=>v*v)),nl=sum(Object.entries(frequency).filter(([k])=>+k<10).map(([,v])=>v)),nh=sum(Object.entries(frequency).filter(([k])=>+k>=10).map(([,v])=>v));
  req(nl+nh===(early?19:21),'V14 frequency count');
  const normL=nl?8*lo/(nl*nl)-1:0,normH=nh?11*hi/(nh*nh)-1:0,masks=fs.filter(f=>f.neg!==f.n).map(f=>f.n+':'+f.mask);
  const observations=early?{single3:real.single3,group4:real.group4,neg1_3:real.neg1_3,neg4:real.neg4,ops4:real.ops4[0]}:
   {negodd4:real.negodd4,sign_plan:real.sign_plan,reduction_plan:real.reduction_plan,twod3:real.twod3,frac3_target_draw:plan.frac3_target,frac3_actual:late3.kind,ops4_group1:real.ops4[0],ops4_group2:real.ops4[1]};
  return {observations,metrics:{global_deviation:globalDev,local_deviation:localDev,target_deviation:globalDev+localDev,target_axes:axes,target_all_exact:Number(globalDev===0),target_actual:actual,target_expected:desired,local_U_noreduction_impossible:Number(!early&&plan.frac3_target==='U'&&plan.reduction_plan===1),
   previous_overlap:cnt(fs,f=>prior.some(h=>collision(f,h))),frequency,frequency_score:early?lo:(normL+normH)/2,frequency_low_raw:lo,frequency_high_raw:hi,frequency_low_normalized:normL,frequency_high_normalized:normH,number_total:nl+nh,avoidable_negative_mask_repeats:masks.length-new Set(masks).size}};
 }
 return {read,draw,slots,practice,exam,collision,ansCollision,dense,obj,req};
})();
function validate(request,candidate){
 let observations={},metrics={};const {req,dense,obj}=v203;
 try{
  req(obj(request)&&obj(candidate)&&request.material==='112203'&&['practice','exam'].includes(request.mode)&&typeof request.seed==='string'&&request.seed.length>0&&request.seed.length<=1024,'REQUEST malformed');
  const {mode,phase,seed}=request,p=mode==='practice',n=p?100:6;
  req((p?Number.isInteger(phase)&&phase>=1&&phase<=5:['early','late'].includes(phase))&&request.count===n&&dense(request.previous)&&(p?request.previous.length===(phase-1)*100:[0,n].includes(request.previous.length)),'CONTRACT request');
  req(candidate.material===request.material&&candidate.mode===mode&&candidate.phase===phase&&candidate.seed===seed&&candidate.generationVersion===metadata.generationVersion&&candidate.problemSetId===metadata.problemSetId&&obj(candidate.plan)&&dense(candidate.questions)&&candidate.questions.length===n,'CONTRACT response');
  if(p)req(seed===['mathlab','112203',metadata.generationVersion,phase,'practice'].join(':'),'CONTRACT practice seed');
  const hist=request.previous.map((q,i)=>{req(q.number===i+1,'CONTRACT previous number');return v203.read(q,p)});
  if(p)for(let s=1;s<phase;s++){
   const h=hist.slice((s-1)*100,s*100),expectedSeed=['mathlab','112203',metadata.generationVersion,s,'practice'].join(':');
   v203.practice(s,h,{stage:s,slots:h.map(x=>[String(x.id),x.typ])},expectedSeed,hist.slice(0,(s-1)*100));
  }
  const fs=candidate.questions.map((q,i)=>{req(q.number===i+1+(p?(phase-1)*100:0),'CONTRACT problem number');return v203.read(q)});
  ({observations,metrics}=p?v203.practice(phase,fs,candidate.plan,seed,hist):v203.exam(phase,fs,candidate.plan,seed,hist));
  return {ok:true,errors:[],observations,metrics};
 }catch(e){const detail=String(e.message||e);return {ok:false,errors:[{code:detail.startsWith('CONTRACT')?'CONTRACT':detail.startsWith('REQUEST')?'REQUEST':'INDEPENDENT_VALIDATION',detail}],observations,metrics}}
}

// ---- 判定・学習支援：112203 正式仕様第7・8章 ----
// 独立に元因数から符号・分子／分母・既約値を復元する。
// 段階4は直前受理式から有限の約分・積統合で到達する関係を判定する。
const judgmentAPI=(()=>{
 const abs=n=>n<0n?-n:n;
 const gcd=(a,b)=>{a=abs(a);b=abs(b);while(b)[a,b]=[b,a%b];return a};
 const prod=a=>a.reduce((p,v)=>p*v,1n);
 const eq=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
 const cmp=(a,b)=>a<b?-1:a>b?1:0;
 const multi=(a,b)=>eq(a.slice().sort(cmp),b.slice().sort(cmp));
 const norm=v=>typeof v==='string'&&v.length<=512&&!/[0-9０-９]\s+[0-9０-９]/.test(v)?v.trim().replace(/[０-９＋－（）＊／]/g,c=>String.fromCharCode(c.charCodeAt(0)-0xFEE0)).replace(/−/g,'-').replace(/[×✕]/g,'*').replace(/\s/g,''):'\u0000';
 const positive=/^[1-9][0-9]*$/;
 function split(s,separator){
  const result=[];let depth=0,start=0;
  for(let i=0;i<s.length;i++){
   if(s[i]==='(')depth++;else if(s[i]===')')depth--;else if(depth===0&&s[i]===separator){result.push(s.slice(start,i));start=i+1;}
   if(depth<0)return null;
  }
  if(depth!==0)return null;
  result.push(s.slice(start));return result;
 }
 // Recognize a whole parenthesized expression, not just matching ends.
 function ungroup(s){
  if(s[0]!=='('||s.at(-1)!==')')return {s,wrapped:false};
  let depth=0;for(let i=0;i<s.length;i++){
   if(s[i]==='(')depth++;else if(s[i]===')')depth--;
   if(depth<0||depth===0&&i<s.length-1)return {s,wrapped:false};
  }
  return depth===0?{s:s.slice(1,-1),wrapped:true}:{s,wrapped:false};
 }
 function unwrap(s){let u;while((u=ungroup(s)).wrapped)s=u.s;return s}
 function atom(text,exam){
  const u=ungroup(text);let s=unwrap(text),sign=1n,explicit=false;
  if(/^[+-]/.test(s)){explicit=true;if(s[0]==='-')sign=-1n;s=s.slice(1);}
  const pieces=split(s,'/');if(!pieces||pieces.length>2)return null;
  const a=unwrap(pieces[0]),b=pieces.length===2?unwrap(pieces[1]):'1';
  if(!positive.test(a)||!positive.test(b))return null;
  // Negative factors retain parentheses; a negative reciprocal MUST be
  // parenthesized. Positive sign/parentheses are optional in exam input.
  if(sign<0n&&!u.wrapped)return null;
  if(sign>0n&&explicit&&!exam)return null;
  return {n:BigInt(a),d:BigInt(b),sign,fraction:pieces.length===2};
 }
 function product(text,x){
  let body=text,outer=1n,absolute=false;
  if(/^[+-]/.test(body)&&ungroup(body.slice(1)).wrapped){
   outer=body[0]==='-'?-1n:1n;body=unwrap(body.slice(1));absolute=true;
  }else if(ungroup(body).wrapped){body=unwrap(body);absolute=true;}
  // In an exam a positive leading sign on an absolute product may omit
  // brackets, just as the formal specification permits.
  else if(x.exam&&body[0]==='+'){body=body.slice(1);absolute=true;}
  const parts=split(body,'*');if(!parts||parts.length!==x.v.length)return null;
  const atoms=parts.map(p=>atom(p,x.exam));if(atoms.some(p=>!p))return null;
  if(atoms.some((p,i)=>{
    const den=x.ops[i-1]==='/',a=abs(x.v[i]);
    // 1 ÷ (-1) transforms to (-1), or (-1/1).
    return den?(p.n!==1n||p.d!==a||!p.fraction&&a!==1n):(p.n!==a||p.d!==1n||p.fraction);
  }))return null;
  const signed=atoms.every((p,i)=>p.sign===(x.v[i]<0n?-1n:1n));
  const magnitudes=atoms.every(p=>p.sign===1n);
  if(absolute)return magnitudes&&outer===x.sign?2:null;
  if(signed)return 1;
  if(magnitudes&&x.sign===1n)return 2;
  return null;
 }
 function factors(text){
  const u=ungroup(text),parts=split(u.s,'*');
  if(!parts||!parts.length||parts.length>4||parts.length>1&&!u.wrapped||!parts.every(p=>positive.test(p)))return null;
  return parts.map(BigInt);
 }
 function integrated(text){
  let s=text,sign=1n;
  if(/^[+-]/.test(s)){if(s[0]==='-')sign=-1n;s=s.slice(1);}
  s=unwrap(s);
  const parts=split(s,'/');if(!parts||parts.length!==2)return null;
  const n=factors(parts[0]),d=factors(parts[1]);
  return n&&d?{n,d,sign}:null;
 }
 function info(ctx){
  const q=ctx.question;
  if(!q||!Array.isArray(q.terms)||![3,4].includes(q.terms.length)||!Array.isArray(q.ops)||q.ops.length!==q.terms.length-1||q.ops.some(o=>o!=='*'&&o!=='/')||!q.ops.includes('/')||!q.terms.every(t=>Array.isArray(t)&&t.length===2&&Number.isSafeInteger(t[0])&&t[0]!==0&&Math.abs(t[0])<=81&&t[1]===1))return null;
  const v=q.terms.map(t=>BigInt(t[0])),ops=q.ops,sign=v.filter(t=>t<0n).length%2?-1n:1n,n=v.filter((_,i)=>i===0||ops[i-1]==='*').map(abs),d=v.filter((_,i)=>i>0&&ops[i-1]==='/').map(abs);
  const rawN=prod(n),rawD=prod(d),g=gcd(rawN,rawD);
  return {v,ops,n,d,sign,answer:[sign*(rawN/g),rawD/g],exam:ctx.mode==='exam',learn:ctx.mode==='practice'&&ctx.roundNumber===1};
 }
 const fmt=(n,d)=>d===1n?String(n):(n<0n?'-':'')+'('+abs(n)+')/('+d+')';
 const final=x=>fmt(...x.answer);
 const finalForm=(s,x)=>s===final(x)||x.answer[1]>1n&&s===x.answer[0]+'/'+x.answer[1];
 const wrong=()=>({result:'incorrect',stage:null});
 const pending=()=>({result:'pending',stage:null,reason:'requiredStep'});
 const step=(stage,state)=>({result:'intermediate',stage,state});
 const accepted=()=>({result:'correct',stage:5});
 const cell=(v,optional=false)=>({v,optional});
 const plain=a=>a.map(c=>c.v);
 const initial=x=>({stage:0,kind:'original',n:x.n.map(v=>cell(v)),d:x.d.map(v=>cell(v))});
 const sameSide=(a,b,exam)=>exam?eq(a,b):multi(a,b);
 const sameShape=(s,it,exam)=>sameSide(plain(s.n),it.n,exam)&&sameSide(plain(s.d),it.d,exam);
 const sameRat=(it,x)=>it.sign===x.sign&&prod(it.n)*x.answer[1]===prod(it.d)*abs(x.answer[0]);
 function divisors(g){const a=[];for(let i=1n;i*i<=g;i++)if(g%i===0n){if(i>1n)a.push(i);if(g/i!==i&&g/i>1n)a.push(g/i);}return a;}
 // Return a state with the actual submitted factors and flags for the unit
 // factors which were PRODUCED by cancellation. Pure unit insertion/deletion
 // or formatting changes may not turn an old accepted stage into new credit.
 function reachable(s,it,exam){
  const tn=prod(it.n),td=prod(it.d),sn=prod(plain(s.n)),sd=prod(plain(s.d));
  if(tn>sn||td>sd||sn%tn||sd%td||sn/tn!==sd/td)return null;
  const stack=[{n:s.n,d:s.d,progress:false}],seen=new Set();
  const sortCells=a=>a.slice().sort((c,e)=>cmp(c.v,e.v)||Number(c.optional)-Number(e.optional));
  const key=a=>(exam?a:sortCells(a)).map(c=>c.v+':'+Number(c.optional)).join(',');
  function matchSide(a,want){
   // Omit only units produced by actual cancellation; do not invent units.
   const possibilities=[a];for(let i=0;i<a.length;i++)if(a[i].optional&&a[i].v===1n){
    for(const row of possibilities.slice())if(row.includes(a[i])&&row.length>1)possibilities.push(row.filter(c=>c!==a[i]));
   }
   for(const row of possibilities){
    if(!sameSide(plain(row),want,exam))continue;
    if(exam)return row.slice();
    let rest=row.slice();
    return want.map(v=>{const i=rest.findIndex(c=>c.v===v);const c=rest[i];rest.splice(i,1);return c;});
   }
   return null;
  }
  while(stack.length){
   const cur=stack.pop(),a=cur.n,b=cur.d,pn=prod(plain(a)),pd=prod(plain(b));
   if(pn<tn||pd<td||pn%tn||pd%td||pn/tn!==pd/td)continue;
   const k=key(a)+'/'+key(b)+'/'+Number(cur.progress);
   if(seen.has(k))continue;seen.add(k);
   const ma=matchSide(a,it.n),mb=matchSide(b,it.d);
   if(cur.progress&&ma&&mb)return {stage:4,kind:'computed',n:a,d:b};
   // Division by a common factor may use any numerator/denominator
   // positions, including non-adjacent ones; flags track newly created 1.
   for(let i=0;i<a.length;i++)for(let j=0;j<b.length;j++)for(const f of divisors(gcd(a[i].v,b[j].v))){
    const aa=a.slice(),bb=b.slice();aa[i]=cell(a[i].v/f,a[i].v/f===1n);bb[j]=cell(b[j].v/f,b[j].v/f===1n);stack.push({n:aa,d:bb,progress:true});
   }
   // Repeated binary multiplication covers any contiguous group in exam,
   // any same-side group in practice. Multiplication by 1 alone is cosmetic.
   for(const side of ['n','d']){
    const src=cur[side];
    for(let i=0;i<src.length;i++)for(let j=i+1;j<src.length;j++){
     if(exam&&j!==i+1)continue;
     const v=src[i].v*src[j].v,ss=src.slice();ss[i]=cell(v,v===1n&&src[i].optional&&src[j].optional);ss.splice(j,1);
     stack.push({...cur,[side]:ss,progress:cur.progress||(src[i].v>1n&&src[j].v>1n)});
    }
   }
  }
  return null;
 }
 function evaluate(x,s,input){
  if(!input)return {result:'ignored',stage:null,reason:'empty'};
  if(finalForm(input,x))return x.learn&&s.stage<3?pending():accepted();
  const p=product(input,x);
  if(p!==null){
   if(s.stage>=p||s.stage>=3)return wrong();
   // An all-positive original already has no sign calculation to perform.
   // The same stage 1 expression with cosmetic positive brackets is not
   // a second accepted operation.
   if(p===2&&s.stage===1&&x.v.every(v=>v>0n))return wrong();
   return step(p,{...s,stage:p,kind:p===1?'inverse':'sign'});
  }
  const it=integrated(input);
  if(!it||!sameRat(it,x))return wrong();
  // A representation of an already irreducible non-integer result in an
  // unacceptable final format is not an intermediate. Integer-valued
  // fractions are different: they can be legitimate calculation rows.
  if(it.n.length===1&&it.d.length===1&&it.d[0]>1n&&gcd(it.n[0],it.d[0])===1n)return wrong();
  if(s.stage<3&&sameShape(s,it,x.exam)){
   return step(3,{stage:3,kind:'integrated',n:it.n.map(v=>cell(v)),d:it.d.map(v=>cell(v))});
  }
  const next=reachable(s,it,x.exam);
  if(!next)return wrong();
  if(x.learn&&s.stage<3)return pending();
  return step(4,next);
 }
 function replay(x,ctx){
  let s=initial(x);
  const rows=ctx.acceptedStageSteps?.length?ctx.acceptedStageSteps:((ctx.acceptedSteps??[]).map(input=>({input})));
  for(const row of rows){
   const r=evaluate(x,s,norm(row.input));if(r.result!=='intermediate'||row.stage!==undefined&&row.stage!==r.stage)return null;s=r.state;
  }
  return s;
 }
 function judgeInput(ctx){
  const x=info(ctx),s=x&&replay(x,ctx);if(!x||!s)return wrong();
  const r=evaluate(x,s,norm(ctx.input));
  if(ctx.mode==='practice'&&Number.isInteger(ctx.forceTarget)&&(r.result==='correct'||r.result==='intermediate'&&r.stage>ctx.forceTarget))return pending();
  const {state,...verdict}=r;return verdict;
 }
 const needed=(x,s)=>s.stage<3?3:'final';
 const hintText={1:'わり算をかけ算になおそう',2:'積の符号を決めよう',3:'1つの分数にまとめよう',4:'約分できるところを探そう',5:'答えを求めよう',final:'答えを求めよう'};
 function getInitialStage(){return 0}
 function getForcedStage(ctx){const x=info(ctx),s=x&&replay(x,ctx);return !x||!s||x.exam?'final':needed(x,s)}
 function getIncorrectStage(ctx){return getForcedStage(ctx)}
 const integrate=(x,n,d)=>(x.sign<0n?'-':'')+'('+n.join('*')+')/('+d.join('*')+')';
 function signedProduct(x,asAbsolute=false){
  return x.v.map((v,i)=>{
   const neg=v<0n&&!asAbsolute,den=x.ops[i-1]==='/';
   const u=den?(abs(v)===1n?'1':'(1)/('+abs(v)+')'):String(abs(v));
   return neg?'(-'+u+')':u;
  }).join('*');
 }
 function getForcedModel(ctx){
  const x=info(ctx),s=x&&replay(x,ctx);if(!x||!s||x.exam)return null;
  const target=ctx.forceTarget??needed(x,s);
  if(target==='final'||target===5)return final(x);
  if(target===1)return signedProduct(x);
  if(target===2){const body=signedProduct(x,true);return x.sign<0n?'-('+body+')':body;}
  if(target===3)return integrate(x,x.n,x.d);
  if(target===4){
   // Prefer an actual single cancellation. Otherwise perform an available
   // meaningful same-side multiplication. Model is display-only.
   const a=plain(s.n),b=plain(s.d);
   for(let i=0;i<a.length;i++)for(let j=0;j<b.length;j++){const g=gcd(a[i],b[j]);if(g>1n){
    a[i]/=g;b[j]/=g;return integrate(x,a,b);
   }}
   if(a.length>1||b.length>1)return integrate(x,[prod(a)],[prod(b)]);
   return final(x);
  }
  return final(x);
 }
 function getNormalHint(ctx){
  if(ctx.mode!=='practice'||ctx.roundNumber!==1)return null;
  const x=info(ctx),s=x&&replay(x,ctx);if(!x||!s)return null;
  const stage=s.stage<3?(s.stage===1&&x.v.every(v=>v>0n)?3:s.stage+1):s.stage===3||s.stage===4?(gcd(prod(plain(s.n)),prod(plain(s.d)))>1n?4:5):5;
  return hintText[ctx.forceTarget??stage]??hintText[5];
 }
 const getOperationHint=ctx=>getNormalHint(ctx);
 function getForcedHint(ctx){if(ctx.mode==='exam')return null;return hintText[ctx.forceTarget??getForcedStage(ctx)]??hintText[5]}
 return {judgeInput,getInitialStage,getForcedStage,getIncorrectStage,getNormalHint,getForcedHint,getOperationHint,getForcedModel};
})();


// ---- 7. 共通エンジンとのAPI接続 ----
root.MathLabMaterial={metadata,materialType:"calculation",...generatorAPI,validate,...judgmentAPI};
if(typeof module==="object"&&module.exports)module.exports=root.MathLabMaterial;
})(globalThis);
