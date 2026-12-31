(function(root){
'use strict';
// ---- 1. 教材設定・識別情報 ----
const MATERIAL_ID='112202',GENERATION_VERSION=4,PROBLEM_SET_ID='112202-main';
const metadata={maxInputNodes:19,
 materialId:MATERIAL_ID,materialName:'除法',generationVersion:GENERATION_VERSION,problemSetId:PROBLEM_SET_ID,
 learningStageEnd:2,learningClearRate:0.8,prerequisiteMaterials:['112201'],
 allowedInputKeys:[...'0123456789+-*()','frac','left','right'],supportsExam:true,supportsStageNavigation:true,
 examConfig:{phases:['early','middle','late'],questionCount:8,rowTimeSeconds:30,totalTimeSeconds:300,lpLimit:5,tpLimit:3,rowTimeoutMode:'cumulative',transitions:[{phase:'middle',completedStage:1,cumulativeStars:100},{phase:'late',completedStage:3,cumulativeStars:300}]}
};
const freezeMetadata=x=>{if(x&&typeof x==='object'){Object.values(x).forEach(freezeMetadata);Object.freeze(x)}return x};
freezeMetadata(metadata);

// ---- 2/3. 演習・検定問題生成と有限割当証明 ----
const generatorAPI=(()=>{
const engine=()=>root.MathLABEngine??(typeof module==='object'&&module.exports?require('./mathlab_engine.js'):null);
const phases=['early','middle','late'], signs={PN:[1,-1],NP:[-1,1],NN:[-1,-1]};
const gcd=(a,b)=>{a=Math.abs(a);b=Math.abs(b);while(b){[a,b]=[b,a%b]}return a};
const seq=n=>Array.from({length:n},(_,i)=>i), sum=a=>a.reduce((s,x)=>s+x,0);
const rngFor=(seed,salt)=>engine().rngFor([seed,salt].join('|'));
const choose=(r,a)=>a[Math.floor(r()*a.length)], shuffle=(r,a)=>{a=[...a];for(let i=a.length-1;i>0;i--){let j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const ints=n=>seq(n).map(i=>[i+1,1]), frac=(n,d)=>ints(n).flatMap(([i])=>seq(d-1).map(j=>[i,j+2]).filter(([a,b])=>gcd(a,b)===1));
const cls=(n,d)=>n===1?0:n<d?1:2, vals=([n,d])=>d===1?[Math.abs(n)]:[Math.abs(n),d], pair=(a,b)=>[a.join('/'),b.join('/')].sort().join('|'), sig=(...a)=>JSON.stringify(a), zero=n=>Array(n).fill(0);
const TARGET={early:[[1,2,1],[1,2,1,0],[3,1,0]],middle:[[1,1,1],[1,1,1,0],[2,1,0]],late:[[1,1,3],[1,1,0,1],[2,2,1]]}, HARD={early:[0,0,0,0],middle:[2,4,2,4],late:[1,3,4,5]};
function make(phase,t,a,b,sa,sb,k){
 const practice=phase.startsWith('practice'), A=[a[0]*sa,a[1]],B=b?[b[0]*sb,b[1]]:null;
 const rawN=b?a[0]*b[1]*sa*sb:sa*a[1],rawD=b?a[1]*b[0]:a[0],g=gcd(rawN,rawD),n=rawN/g,d=rawD/g,an=Math.abs(n);
 if(k!=null&&t!=='R'&&(d===1)!==(k==='I'))return null;
 const lim=({early:[9,18,81],middle:[81,81,81],late:[99,99,180]})[phase]??[1e9,1e9,1e9];
 if(Math.abs(rawN)>lim[2]||rawD>lim[2]||(d===1?an>(phase==='late'&&t==='II'?20:lim[0]):an>lim[1]||d>lim[1]))return null;
 const v=[...vals(A),...(B?vals(B):[])],twos=v.filter(x=>x>=10).length,fd=t!=='R'&&t!=='II',red=g>1;
 if(!practice&&fd&&((phase==='middle'?twos>0:twos>1)||(d===1&&!red)))return null;
 const ov=zero(3),ta=zero(3),ti=zero(4),tf=zero(3);
 if(fd)for(const x of [a,b])if(x[1]!==1)ov[cls(...x)]++;
 if(t!=='R'&&!practice){if(d===1)ti[phase==='early'?Math.floor((an-1)/3):an<=5?0:an<=10?1:an<=20?2:3]=1;else{ta[cls(an,d)]=1;tf[Math.max(an,d)<=9?0:Math.max(an,d)<=20?1:2]=1}}
 const s=(a[0]===0?'Z':sa>0?'P':'N')+(b?(sb>0?'P':'N'):''),rs=t==='R'?(a[1]===1?'RI':'R'+cls(...a)):d===1?'I':'F';
 return {phase,t,A,B,ans:[n,d],raw:[rawN,rawD],red,vec:[...ov,+(red&&fd),+(twos>0&&fd),...ta,...ti,...tf],v,anskey:[an,d].join('/'),key:b?pair(a,b):'',mult:b?pair(a,[b[1],b[0]]):'',recip:t==='R'?pair(a,[a[1],a[0]]):'',neg1:+(B?.[0]===-1&&B?.[1]===1),combo:t==='FF'?[a,b].map(x=>x[0]<x[1]?'T':'I').join(''):'',s,slot:sig(phase,t,s,rs,red)};
}
function build(p,slots){
 const groups=new Map();
 const needed=new Set();for(const k of slots){const red=k.at(-1);for(const b of red===null?[false,true]:[red])needed.add(sig(...k.slice(0,-1),b))}
 function add(q){if(!q||!needed.has(q.slot))return;if(!groups.has(q.slot))groups.set(q.slot,new Map());const m=groups.get(q.slot),key=sig(q.vec,q.neg1,q.combo);if(!m.has(key))m.set(key,{vec:q.vec,neg1:q.neg1,combo:q.combo,qs:[]});m.get(key).qs.push(q)}
 const types=[...new Set(slots.map(k=>k[1]))];
 for(const t of types){
  const typeSlots=slots.filter(k=>k[1]===t);
  if(t==='R'){
   for(const a of [...ints(9).slice(1),...frac(9,9)])for(const sg of [1,-1])add(make(p,t,a,null,sg,1,'R'));
   continue;
  }
  for(const k of [...new Set(typeSlots.map(x=>x[3]))]){
   let aa,bb;
   if(t==='II'){const [ma,mb]=p==='early'?(k==='I'?[81,9]:[18,18]):k==='I'?[180,9]:[36,9];aa=ints(ma);bb=ints(mb)}
   else{const f=p==='middle'?frac(9,9):frac(12,12);aa=t==='IF'?ints(p==='middle'?9:20):f;bb=t==='FI'?ints(9):f}
   const ss=[...new Set(typeSlots.filter(x=>x[3]===k).map(x=>x[2]))].map(x=>signs[x]);
   for(const a of aa)for(const b of bb){
    if(p==='middle'&&b[0]===1&&b[1]===1)continue;
    for(const [sa,sb] of ss){if(b[0]===1&&b[1]===1&&sb===1)continue;add(make(p,t,a,b,sa,sb,k))}
   }
  }
 }
 return {groups};
}
function plan(p,r){
 let slots=[],log={},twod=0;const add=(t,s,k,red=null)=>slots.push([p,t,s,k,red]);
 if(p==='early'){let ip=choose(r,[1,2]),pn=choose(r,[2,3]);log={integer_positive:ip,pn_count:pn};let i=shuffle(r,[...Array(ip).fill('NN'),...Array(4-ip).fill('?')]),f=shuffle(r,[...Array(3-ip).fill('NN'),...Array(1+ip).fill('?')]),ss=shuffle(r,[...Array(pn).fill('PN'),...Array(5-pn).fill('NP')]),red=shuffle(r,[false,true,true,true]);for(const s of i)add('II',s==='?'?ss.pop():s,'I');f.forEach((s,j)=>add('II',s==='?'?ss.pop():s,'F',red[j]))}
 else if(p==='middle'){let ris=choose(r,['P','N']),rf=choose(r,['R0','R1','R2','R2']),combos=shuffle(r,[['PN','NP'],['PN','NN'],['NP','NN']]);log={reciprocal_integer_sign:ris,reciprocal_fraction_class:rf,division_sign_pairs:combos};add('R',ris,'RI',false);add('R',ris==='N'?'P':'N',rf,false);['IF','FI','FF'].forEach((t,i)=>shuffle(r,combos[i]).forEach((s,j)=>{let k=[['I','I'],['F','F'],['I','F']][i][j];add(t,s,k,k==='I'?true:null)}))}
 else if(p==='late'){let ix=shuffle(r,[0,1,2,3]).slice(0,2),ip=r()<.5,red=r()<.75;twod=choose(r,[2,3]);let ts=['II','IF','FI','FF'];log={positive_integer_II:ip,II_fraction_reduced:red,pn_types:ts.filter((_,i)=>ix.includes(i)),two_digit_fraction_divisions:twod};ts.forEach((t,i)=>{let ss=['NN',ix.includes(i)?'PN':'NP'];ss=t==='II'?(ip?ss:ss.reverse()):shuffle(r,ss);ss.forEach((s,j)=>{let k=[['I','F'],['I','F'],['F','F'],['I','F']][i][j];add(t,s,k,t==='II'&&k==='F'?red:t!=='II'&&k==='I'?true:null)})})}else throw Error('invalid phase');
 log.slots=slots.map(s=>s.slice(1));return {slots,log,twod}
}
const vectors=(total,k)=>k===1?[[total]]:seq(total+1).flatMap(i=>vectors(total-i,k-1).map(t=>[i,...t]));
function targets(p){let [a,i,f]=TARGET[p],ints=vectors(sum(i),p==='early'?3:4).map(x=>p==='early'?[...x,0]:x),rows=[];for(const aa of vectors(sum(f),3))for(const ii of ints)for(const ff of vectors(sum(f),3)){let v=[...aa,...ii,...ff],base=[...a,...i,...f];rows.push([sum(v.map((x,j)=>Math.abs(x-base[j])))/2,v])}return rows.sort((a,b)=>a[0]-b[0])}

function priorKeys(previous){let keys=new Set,mults=new Set,recips=new Set;for(const row of previous){let ts=row.terms.map(([a,b])=>[Math.abs(a),b]);if(row.ops[0]==='recip'){let a=ts[0];recips.add(pair(a,[a[1],a[0]]))}else{let [a,b]=ts;keys.add(pair(a,b));mults.add(pair(a,[b[1],b[0]]))}}return [keys,mults,recips]}
const overlaps=(q,prior)=>+(prior[0].has(q.key)||prior[1].has(q.mult)||prior[2].has(q.recip)), conflicts=(q,rows)=>rows.some(x=>x&&(x.anskey===q.anskey||q.key&&q.key===x.key||q.mult&&q.mult===x.mult||q.recip&&q.recip===x.recip));
function step(di){if(di.count>=di.limit)throw Error("SEARCH_LIMIT_UNPROVEN");di.count++}
function concrete(template,r,di,prior){let order=shuffle(r,seq(8)).sort((a,b)=>template[a].qs.length-template[b].qs.length),rows=Array(8).fill(null);
 function rec(d){if(d===8)return true;let i=order[d];for(const q of shuffle(r,template[i].qs).sort((a,b)=>overlaps(a,prior)-overlaps(b,prior))){step(di);if(conflicts(q,rows))continue;rows[i]=q;if(rec(d+1))return true;rows[i]=null}return false}return rec(0)?rows:null
}
function layout(p,slots,twod,r,di,prior,{groups=build(p,slots).groups,excludePrevious=false,maxDev=Infinity}={}){
 // 直近重複ゼロを探索する場合は、候補群を数学キーで絞ってから
 // 固定枠・属性ベクトルの全体割当を再探索する。空の群は枝から除く。
 const gg=slots.map(k=>{let red=k.at(-1),m=x=>[...(groups.get(sig(...k.slice(0,-1),x))?.values()??[])];
  let list=red===null?[...m(false),...m(true)]:m(red);
  if(excludePrevious)list=list.map(g=>({...g,qs:g.qs.filter(q=>!overlaps(q,prior))})).filter(g=>g.qs.length);
  return shuffle(r,list);
 });if(gg.some(x=>!x.length))return null;
 let order=shuffle(r,seq(8)).sort((a,b)=>gg[a].length-gg[b].length),mn=Array(9),mx=Array(9),selected=Array(8);mn[8]=mx[8]=zero(15);
 for(let d=7;d>=0;d--){let xs=gg[order[d]];mn[d]=seq(15).map(j=>Math.min(...xs.map(g=>g.vec[j]))+mn[d+1][j]);mx[d]=seq(15).map(j=>Math.max(...xs.map(g=>g.vec[j]))+mx[d+1][j])}
 function search(rem,neg,ff,d){step(di);if(rem.some((x,j)=>x<mn[d][j]||x>mx[d][j]))return null;if(d===8){if(p==='middle'&&!ff.includes('TT')||rem.some(Boolean))return null;return concrete(selected,r,di,prior)}let i=order[d];for(const g of gg[i]){if(neg+g.neg1>(p==='middle'?0:1)||p==='late'&&g.combo&&ff.includes(g.combo)||rem.some((x,j)=>x<g.vec[j]))continue;selected[i]=g;let v=search(rem.map((x,j)=>x-g.vec[j]),neg+g.neg1,g.combo?[...ff,g.combo]:ff,d+1);if(v)return v}return null}
 for(const [dev,target] of targets(p)){if(dev>maxDev)break;step(di);let rows=search([...HARD[p],twod,...target],0,[],0);if(rows)return {template:[...selected],rows,dev,groups}}return null
}
function update(c,v,sign=1){for(const x of v)c.set(x,(c.get(x)||0)+sign)}
function freq(c,p){
 let lo=0,hi=0,nl=0,nh=0;for(const [k,v] of c){if(k<10){lo+=v*v;nl+=v}else{hi+=v*v;nh+=v}}
 if(p!=='late')return [BigInt(lo+hi),1n];
 let num=0n,den=1n;
 for(const [K,N,S] of [[9,nl,lo],[171,nh,hi]])if(N){const d=2n*BigInt(N)**2n,n=BigInt(K*S)-BigInt(N)**2n;num=num*d+n*den;den*=d}
 return [num,den];
}
const freqCmp=(a,b)=>{const x=a[0]*b[1],y=b[0]*a[1];return x<y?-1:x>y?1:0};
function improve(p,t,base,r,di,prior,withFrequency){
 let rows=[...base],counts=new Map;for(const q of rows)update(counts,q.v);
 for(let k=0;k<3;k++){
  let changed=false;
  for(const i of shuffle(r,seq(8))){
   const old=rows[i];let hp=overlaps(old,prior),fp=withFrequency?freq(counts,p):[0n,1n],oldhp=hp,oldfp=fp,best=old,ties=1;
   update(counts,old.v,-1);const others=rows.filter((_,j)=>i!==j);
   for(const q of t[i].qs){
    step(di);if(conflicts(q,others))continue;const h=overlaps(q,prior);if(h>hp)continue;
    let f=[0n,1n];if(withFrequency){update(counts,q.v);f=freq(counts,p);update(counts,q.v,-1)}
    const cmp=freqCmp(f,fp);
    if(h<hp||h===hp&&cmp<0){best=q;hp=h;fp=f;ties=1}
    else if(h===hp&&cmp===0&&r()<1/++ties)best=q;
   }
   rows[i]=best;update(counts,best.v);if(hp<oldhp||freqCmp(fp,oldfp)<0)changed=true;
  }
  if(!changed)break;
 }
 return rows;
}
const ids={III:'0',IIF:'1',IIZ:'2',RI:'3',RF:'4',IFI:'5',IFF:'6',FIF:'7',FFI:'8',FFF:'9'};
function model(q,plus=false){
 const {A,B,t,ans,raw,red,s}=q,kind=t==='R'?(A[1]===1?'I':'F'):ans[0]===0?'Z':ans[1]===1?'I':'F';
 return {number:0,terms:B?[[...A],[...B]]:[[...A]],ops:[B?'/':'recip'],id:ids[t+kind],answer:[...ans],attrs:{form:t,operand_signs:s,result_kind:ans[1]===1?'I':'F',display:plus?'explicit_plus':'normal',raw:[...raw],reduction_required:red,cancel_pairs:B&&t!=='II'?+(gcd(A[0],B[0])>1)+ +(gcd(A[1],B[1])>1):0}};
}
const ROWS=[['A_PN','II','PN','I'],['A_NP','II','NP','I'],['A_NN','II','NN','I'],['A_ZPplus','II','ZP','I'],['A_ZN','II','ZN','I'],['A_ZP','II','ZP','I'],['B_PN','II','PN','F'],['B_NP','II','NP','F'],['B_NN','II','NN','F'],['RI_P','R','P','RI'],['RI_N','R','N','RI'],['RF_P','R','P','RF'],['RF_N','R','N','RF'],['D_PP','IF','PP'],['D_PN','IF','PN'],['D_NP','IF','NP'],['D_NN','IF','NN'],['E_PN','FI','PN'],['E_NP','FI','NP'],['E_NN','FI','NN'],['F_PN','FF','PN'],['F_NP','FF','NP'],['F_NN','FF','NN']];
const PC=[[20,20,20,1,2,1,12,12,12,...zero(14)],[...zero(9),5,5,5,5,...Array(10).fill(8)],[16,16,16,1,2,1,16,16,16,...zero(14)],[...zero(9),5,5,5,5,...Array(10).fill(8)],[2,2,2,1,2,1,6,6,6,2,2,3,3,4,4,4,4,7,7,8,8,8,8]];

const groupOf=label=>label==='A_ZPplus'?'A_ZP':label;
function practiceKey(q){const ts=q.terms.map(x=>x.join('/'));return q.ops[0]==='recip'?'R|'+ts[0]:'D|'+ts[0]+'|'+ts[1]}
function candidatePracticeKey(q){return q.B?'D|'+q.A.join('/')+'|'+q.B.join('/'):'R|'+q.A.join('/')}
function practiceMagnitudes(t,s,k,m){
 if(t==='R')return (k==='RI'?ints(m):frac(m,m)).map(a=>[a,null]);
 if(t==='II'){
  if(s[0]==='Z')return ints(9).map(b=>[[0,1],b]);
  if(k==='I')return ints(9).flatMap(b=>ints(m).map(a=>[[a[0]*b[0],1],b]));
  return ints(m).flatMap(a=>ints(9).slice(1).filter(b=>a[0]%b[0]).map(b=>[a,b]));
 }
 const f=frac(m,m),aa=t==='IF'?ints(m):f,bb=t==='FI'?ints(9):f;
 return aa.flatMap(a=>bb.map(b=>[a,b]));
}
function practiceGroups(stage,counts,previous){
 const m=stage<=3?9:20,history=new Map(),last=new Map(),groups=new Map(),owner=new Map();
 for(let i=0;i<previous.length;i++){const k=practiceKey(previous[i]);history.set(k,(history.get(k)||0)+1);last.set(k,previous[i].number??i+1)}
 // Groups are independent except the two display forms of 0 divided by a
 // positive integer, combined into a single mathematical-key demand group.
 for(let j=0;j<ROWS.length;j++){
  if(!counts[j])continue;
  const [label,t,sg,k]=ROWS[j],gkey=groupOf(label);
  if(groups.has(gkey)){groups.get(gkey).q+=counts[j];continue}
  const sa=sg[0]==='N'?-1:1,sb=sg[1]==='N'?-1:1,group={group:gkey,q:counts[j],parts:[[],[],[],[]],capacity:[0,0,0,0]};
  for(const [a,b] of practiceMagnitudes(t,sg,k,m)){
   if(b?.[0]===1&&b?.[1]===1&&sb===1)continue;
   const q=make('practice'+stage,t,a,b,sa,sb,t==='II'?k:null);
   if(!q)continue;const key=candidatePracticeKey(q);
   if(owner.has(key)){if(owner.get(key)!==gkey)throw Error('NON_DISJOINT_GROUPS');continue}
   owner.set(key,gkey);
   const used=history.get(key)||0,rare=q.neg1===1,part=(used?2:0)+(rare?1:0);
   group.parts[part].push({q,key,used,last:last.get(key)??-1});group.capacity[part]++;
  }
  groups.set(gkey,group);
 }
 return [...groups.values()];
}
function layerProof(groups){
 const rows=groups.map(g=>({group:g.group,q:g.q,n:g.capacity[0],u:g.capacity[1]}));
 const impossible=rows.some(g=>g.q>g.n+g.u),negDef=rows.reduce((n,g)=>n+Math.max(0,g.q-g.n),0)>1;
 return impossible||negDef?{status:'infeasible',reason:impossible?'group_deficit':'neg1_deficit',groups:rows}:{status:'feasible',groups:rows};
}
// Exact minimum of past-key reuse over mutually disjoint groups with shared
// one-use -1 divisor resource. Normal/rare and fresh/old classes suffice.
function minReuse(groups,budget){
 let normalCost=0,best=Infinity,missing=0;
 const data=groups.map(g=>{
  const [fn,fr,on,or]=g.capacity,q=g.q,n=fn+on;
  const plain=q<=n?Math.max(0,q-fn):Infinity;
  const rare=q>0&&q-1<=n&&fr+or>0?Math.max(0,q-1-fn)+(fr?0:1):Infinity;
  if(Number.isFinite(plain))normalCost+=plain;else missing++;
  return {plain,rare};
 });
 if(!missing)best=normalCost;
 if(budget)for(const {plain,rare} of data){
  if(!Number.isFinite(rare)||missing-(Number.isFinite(plain)?0:1)>0)continue;
  best=Math.min(best,normalCost-(Number.isFinite(plain)?plain:0)+rare);
 }
 return best;
}
function eligibleParts(groups,g,budget,target){
 const parts=[];
 for(let j=0;j<4;j++){
  if(!g.capacity[j]||j%2>budget)continue;
  g.capacity[j]--;g.q--;
  const rem=minReuse(groups,budget-j%2);
  g.q++;g.capacity[j]++;
  if((j>=2?1:0)+rem===target)parts.push(j);
 }
 return parts;
}
function practice(stage,seed,previous){
 const original=[...PC[stage-1]],counts=[...original],groups=practiceGroups(stage,original,previous),proof=layerProof(groups);
 let r=rngFor(seed,'practice-order'+stage),expand=a=>a.flatMap(i=>Array(counts[i]).fill(i)),ab=seq(9),c=[9,10,11,12],df=seq(10).map(i=>i+13),order;
 if(stage===1)order=expand(ab);
 else if(stage===2)order=expand([9,10,17,18,19,11,12,13,14,15,16,20,21,22]);
 else if(stage===3)order=shuffle(r,expand(ab));
 else if(stage===4){let h=c.flatMap(i=>[i,i]);c.forEach(i=>counts[i]-=2);order=[...h,...shuffle(r,expand([...c,...df]))]}
 else order=[...shuffle(r,expand(ab)),...expand(c),...shuffle(r,expand(df))];
 let optimum=minReuse(groups,1);
 if(!Number.isFinite(optimum))return {ok:false,code:'EXHAUSTED_PROVEN'};
 if(proof.status==='feasible'&&optimum!==0||proof.status==='infeasible'&&optimum===0)return {ok:false,code:'INTERNAL'};
 if(optimum>0&&proof.status!=='infeasible')return {ok:false,code:'SEARCH_LIMIT_UNPROVEN'};
 const used=new Set(),freqs=new Map(),questions=[];let budget=1,remainingReuse=optimum;
 r=rngFor(seed,'practice-select'+stage);
 for(const q of previous)for(const a of q.terms)update(freqs,vals(a));
 const byGroup=new Map(groups.map(g=>[g.group,g]));
 for(const i of order){
  const label=ROWS[i][0],g=byGroup.get(groupOf(label));let parts=eligibleParts(groups,g,budget,remainingReuse);
  if(!parts.length)return {ok:false,code:'INTERNAL'};
  if(parts.some(j=>j<2))parts=parts.filter(j=>j<2);
  let choices=parts.flatMap(j=>g.parts[j].filter(x=>!used.has(x.key)).map(x=>({x,j})));
  if(!choices.length)return {ok:false,code:'INTERNAL'};
  if(parts.every(j=>j>=2)){
   const few=Math.min(...choices.map(y=>y.x.used));choices=choices.filter(y=>y.x.used===few);
   const far=Math.min(...choices.map(y=>y.x.last));choices=choices.filter(y=>y.x.last===far);
  }
  const normal=choices.filter(y=>y.j%2===0),rare=choices.filter(y=>y.j%2!==0);
  // Weighted sampling without replacement: ordinary candidate weight 1,
  // divisor -1 candidate weight .1. No candidate can appear twice in the
  // up-to-24 comparison sample. Frequency ties use seeded reservoir choice.
  let best=null,score=Infinity,ties=0;
  const take=xs=>{const j=Math.floor(r()*xs.length),x=xs[j];xs[j]=xs.at(-1);xs.pop();return x};
  for(let z=0;z<Math.min(24,choices.length);z++){
   const y=rare.length&&(!normal.length||r()*(normal.length+.1*rare.length)<.1*rare.length)?take(rare):take(normal),q=y.x.q,cc=new Map;
   update(cc,q.v);const sc=sum([...cc].map(([v,n])=>2*(freqs.get(v)||0)*n+n*n));
   if(sc<score){best=y;score=sc;ties=1}
   else if(sc===score&&r()<1/++ties)best=y;
  }
  if(!best)return {ok:false,code:'INTERNAL'};
  used.add(best.x.key);g.capacity[best.j]--;g.q--;budget-=best.j%2;remainingReuse-=best.j>=2?1:0;
  update(freqs,best.x.q.v);questions.push(model(best.x.q,label==='A_ZPplus'));
 }
 if(remainingReuse!==0||groups.some(g=>g.q!==0))return {ok:false,code:'INTERNAL'};
 questions.forEach((q,i)=>q.number=(stage-1)*100+i+1);
 return {questions,plan:{stage,slots:order.map(i=>ROWS[i][0]),...(optimum?{reuse_fallback:true,reused:optimum,proof}:{})}};
}
function exam(phase,seed,previous){
 const {slots,log,twod}=plan(phase,rngFor(seed,'plan')),di={count:0,limit:300000},prior=priorKeys(previous);
 let layoutResult=layout(phase,slots,twod,rngFor(seed,'layout'),di,prior);
 if(!layoutResult)return {ok:false,code:'EXHAUSTED_PROVEN'};
 let rows=layoutResult.rows;
 if(previous.length){
  const historyRng=rngFor(seed,'history');
  rows=improve(phase,layoutResult.template,rows,historyRng,di,prior,false);
  if(rows.some(q=>overlaps(q,prior))){
   // 局所交換の停滞は枯渇の証明ではない。同一の抽選計画と
   // 最小目標偏差を保ち、属性割当も含めた重複ゼロの配置を探索する。
   // 探索上限に到達した場合は step() が未証明の安全停止を返す。
   const fresh=layout(phase,slots,twod,historyRng,di,prior,{groups:layoutResult.groups,excludePrevious:true,maxDev:layoutResult.dev});
   if(fresh){layoutResult=fresh;rows=fresh.rows}
   // 完全探索で同偏差の重複ゼロが不成立なら、既存の必須条件適合解を
   // 維持する。重複回避は努力目標で、上位の目標偏差を悪化させない。
  }
 }
 rows=improve(phase,layoutResult.template,rows,rngFor(seed,'frequency'),di,prior,true);
 const r=rngFor(seed,'order');rows=phase==='middle'?[...shuffle(r,rows.filter(q=>q.t==='R')),...shuffle(r,rows.filter(q=>q.t!=='R'))]:shuffle(r,rows);
 const questions=rows.map(q=>model(q));questions.forEach((q,i)=>q.number=i+1);
 return {questions,plan:log};
}
function validHistoryQuestion(q){return q&&Array.isArray(q.terms)&&Array.isArray(q.ops)&&q.ops.length===1&&(q.ops[0]==='recip'&&q.terms.length===1||q.ops[0]==='/'&&q.terms.length===2)&&q.terms.every(t=>Array.isArray(t)&&t.length===2&&Number.isSafeInteger(t[0])&&Number.isSafeInteger(t[1])&&t[1]>0)}
function generate(r){
 const e=engine();if(!e)return {ok:false,code:'INVALID_SETTINGS'};
 const bad=e.requestError(r,metadata);if(bad)return {ok:false,code:bad};
 if(r.mode==='practice'&&r.seed!==e.practiceSeed(metadata,r.phase))return {ok:false,code:'INVALID_SETTINGS'};
 if(!r.previous.every(validHistoryQuestion))return {ok:false,code:'INVALID_REQUEST'};
 let result;
 try{result=r.mode==='practice'?practice(r.phase,r.seed,r.previous):exam(r.phase,r.seed,r.previous)}
 catch(error){return {ok:false,code:['NON_DISJOINT_GROUPS','SEARCH_LIMIT_UNPROVEN'].includes(error?.message)?'SEARCH_LIMIT_UNPROVEN':'GENERATOR_FAILURE'}}
 if(result.ok===false)return result;
 return {material:r.material,mode:r.mode,phase:r.phase,seed:r.seed,generationVersion:metadata.generationVersion,problemSetId:metadata.problemSetId,...result};
}
function getQuestionLabel(q,ctx){
 const fracTex=([n,d])=>d===1?String(Math.abs(n)):'\\frac{'+Math.abs(n)+'}{'+d+'}';
 const plain=t=>(t[0]<0?'-':'')+fracTex(t);
 if(q.ops[0]==='recip')return '\\text{逆数を答えなさい。}\\quad '+plain(q.terms[0]);
 const [a,b]=q.terms,fmt=(t,parens)=>t[0]<0&&parens?'('+plain(t)+')':plain(t);
 return fmt(a,ctx?.mode==='exam')+'\\div '+(q.attrs.display==='explicit_plus'?'(+'+fracTex(b)+')':fmt(b,true));
}
function getQuestionIdentity(q,ctx){
 if(!ctx||!['practice','exam'].includes(ctx.mode))throw new TypeError('IdentityContext');
 if(ctx.mode==='practice')return practiceKey(q);
 const abs=q.terms.map(([n,d])=>[Math.abs(n),d]);
 if(q.ops[0]==='recip'){const a=abs[0];return 'R|'+pair(a,[a[1],a[0]])}
 const [a,b]=abs;
 // Both mathematically independent exam collision keys retained in a single
 // UI identity string; validator compares the two keys independently.
 return 'D|'+pair(a,b)+';M|'+pair(a,[b[1],b[0]]);
}
return {generate,getQuestionLabel,getQuestionIdentity};
})();

// ---- 4. 独立検証 ----
// 112202 independent rational arithmetic and fixed quota verifier.
const v202=(()=>{
const gc=(a,b)=>{a=Math.abs(a);b=Math.abs(b);while(b){let c=a%b;a=b;b=c}return a}, norm=(n,d)=>{if(!d)throw Error('zero denominator');let g=gc(n,d),s=d<0?-1:1;return [s*n/g,s*d/g]}, eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b), seq=n=>Array.from({length:n},(_,i)=>i), sum=a=>a.reduce((x,y)=>x+y,0), count=xs=>{let c={};for(let x of xs)c[x]=(c[x]||0)+1;return c}, same=(a,b)=>Object.keys({...a,...b}).every(k=>(a[k]||0)===(b[k]||0)), abs=([n,d])=>[Math.abs(n),d], integer=a=>a[1]===1, sign=a=>a[0]>0?'P':a[0]<0?'N':'Z', sg=(a,b)=>sign(a)+(b?sign(b):''), form=(a,b)=>b?(integer(a)?'I':'F')+(integer(b)?'I':'F'):'R', fk=a=>Math.abs(a[0])===1?'U':Math.abs(a[0])<a[1]?'T':'K', printed=a=>integer(a)?[Math.abs(a[0])]:[Math.abs(a[0]),a[1]], inverse=a=>norm(a[1],a[0]), pk=(a,b)=>[abs(a).join('/'),abs(b).join('/')].sort().join('|');
function pair(a){if(!Array.isArray(a)||a.length!==2||!a.every(Number.isSafeInteger)||a[1]<=0||gc(...a)!==1)throw Error('invalid canonical integer pair');return a}
const ids={III:'0',IIF:'1',IIZ:'2',RI:'3',RF:'4',IFI:'5',IFF:'6',FIF:'7',FFI:'8',FFF:'9'};
function inspect(q,mode,req,historical=false){
 let a,b; if(!Array.isArray(q.terms))throw Error('terms');if(eq(q.ops,['recip'])&&q.terms.length===1){a=pair(q.terms[0]);b=null}else if(eq(q.ops,['/'])&&q.terms.length===2){a=pair(q.terms[0]);b=pair(q.terms[1])}else throw Error('operation / arity');
 const gb=(x,y)=>{x=x<0n?-x:x;y=y<0n?-y:y;while(y){let z=x%y;x=y;y=z;}return x;};
 let t=form(a,b),bn=b?BigInt(a[0])*BigInt(b[1]):BigInt(a[1]),bd=b?BigInt(a[1])*BigInt(b[0]):BigInt(a[0]);
 if(!bd)throw Error('zero divisor');if(bd<0n){bn=-bn;bd=-bd;}
 let g=gb(bn,bd),an=bn/g,ad=bd/g;for(let x of [bn,bd,an,ad])if(x>BigInt(Number.MAX_SAFE_INTEGER)||x<BigInt(Number.MIN_SAFE_INTEGER))throw Error('unsafe rational');
 let raw=[Number(bn),Number(bd)],ans=[Number(an),Number(ad)],red=g>1n,at=q.attrs,source=b?ans:a;
 req(eq(pair(q.answer),ans),'V07 mathematical answer mismatch');if(historical)return {a,b,t,ans,raw,red,values:[...printed(a),...(b?printed(b):[])]};req(q.id===ids[t+(source[0]===0?'Z':integer(source)?'I':'F')],'V02 independent new ID mismatch');req(at.form===t,'V02 form mismatch');req(at.operand_signs===sg(a,b),'V03 sign mismatch');req(eq(at.raw,raw),'V07 raw mismatch');req(at.reduction_required===red,'V06 reduction mismatch');
 let cancelPairs=b&&t!=='II'?+(gc(a[0],b[0])>1)+ +(gc(a[1],b[1])>1):0;req(at.cancel_pairs===cancelPairs,'V06 cancellation count mismatch');req(at.result_kind===(integer(ans)?'I':'F'),'V04 result kind mismatch');let plus=at.display==='explicit_plus';req(at.display==='normal'||mode==='practice'&&a[0]===0&&b&&b[0]>0&&plus,'V02 invalid display');
 req(Object.keys(at).sort().join(',')==='cancel_pairs,display,form,operand_signs,raw,reduction_required,result_kind','V02 canonical attrs');
 let values=[...printed(a),...(b?printed(b):[])];return {a,b,t,ans,raw,red,cancelPairs,display:at.display,n2:values.filter(x=>x>=10).length,values}
}
const categories=['A_PN','A_NP','A_NN','A_ZPplus','A_ZN','A_ZP','B_PN','B_NP','B_NN','RI_P','RI_N','RF_P','RF_N','D_PP','D_PN','D_NP','D_NN','E_PN','E_NP','E_NN','F_PN','F_NP','F_NN'],z=n=>Array(n).fill(0);
const pc=[[20,20,20,1,2,1,12,12,12,...z(14)],[...z(9),5,5,5,5,...Array(10).fill(8)],[16,16,16,1,2,1,16,16,16,...z(14)],[...z(9),5,5,5,5,...Array(10).fill(8)],[2,2,2,1,2,1,6,6,6,2,2,3,3,4,4,4,4,7,7,8,8,8,8]];
function mathKey(f){return f.b?'D|'+f.a.join('/')+'|'+f.b.join('/'):'R|'+f.a.join('/')}
function category(f){const {a,b,t,ans,display}=f;if(!b)return (integer(a)?'RI':'RF')+'_'+sign(a);if(a[0]===0)return b[0]<0?'A_ZN':display==='explicit_plus'?'A_ZPplus':'A_ZP';return (t==='II'?(integer(ans)?'A':'B'):{IF:'D',FI:'E',FF:'F'}[t])+'_'+sg(a,b)}
function examKeys(f){if(!f.b)return ['R|'+pk(f.a,inverse(f.a))];return ['D|'+pk(f.a,f.b),'M|'+pk(f.a,inverse(f.b))]}
function practice(stage,fs,plan,req){
 if(!Number.isInteger(stage)||stage<1||stage>5)throw Error('invalid stage');req(fs.length===100,'V02 practice size');let seen=new Set,neg1=0,cat=[],m=stage<=3?9:20,reductions=[];
 for(const f of fs){let {a,b,t,ans,display,cancelPairs}=f,clazz;if(!b)clazz=(integer(a)?'RI':'RF')+'_'+sign(a);else if(a[0]===0)clazz=b[0]<0?'A_ZN':display==='explicit_plus'?'A_ZPplus':'A_ZP';else clazz=(t==='II'?(integer(ans)?'A':'B'):{IF:'D',FI:'E',FF:'F'}[t])+'_'+sg(a,b);cat.push(clazz);
 let key=mathKey(f);req(!seen.has(key),'V10 practice duplicate');seen.add(key);req(categories.includes(clazz),'V02 forbidden educational form/sign');
 if(!b){req(a[0]!==0&&Math.abs(a[0])<=m&&a[1]<=m,'V07 reciprocal range');continue}
 req(b[0]!==0&&!(integer(b)&&b[0]===1),'V08 forbidden divisor');neg1+=+(integer(b)&&b[0]===-1);
 if(t==='II'){if(integer(ans))req(Math.abs(b[0])>=1&&Math.abs(b[0])<=9&&Math.abs(ans[0])<=m,'V07 integer division bounds');else req(Math.abs(a[0])>=1&&Math.abs(a[0])<=m&&Math.abs(b[0])>=2&&Math.abs(b[0])<=9,'V07 fractional quotient bounds')}
 else{req(a[0]!==0,'V08 zero fraction divisor');for(const [q,lim] of [[a,m],[b,t==='FI'?9:m]])req(Math.abs(q[0])>=1&&Math.abs(q[0])<=lim&&q[1]<=m,'V07 fraction operand bound');req(cancelPairs!==2||t==='FF','V06 two cancellation pairs restricted to FF');reductions.push(cancelPairs)}
 }
 let target=Object.fromEntries(categories.map((k,i)=>[k,pc[stage-1][i]])),expand=ix=>ix.flatMap(i=>Array(pc[stage-1][i]).fill(categories[i]));req(same(count(cat),target),'V02 fixed practice counts');req(neg1<=1,'V08 divisor −1 quota');if(stage===1)req(eq(cat,expand(seq(9))),'V02 S1 order');if(stage===2)req(eq(cat,expand([9,10,17,18,19,11,12,13,14,15,16,20,21,22])),'V02 S2 order');if(stage===4)req(eq(cat.slice(0,8),[9,10,11,12].flatMap(i=>[categories[i],categories[i]])),'V02 S4 first eight');if(stage===5){req(same(count(cat.slice(0,28)),count(expand(seq(9)))),'V02 S5 AB block');req(eq(cat.slice(28,38),expand([9,10,11,12])),'V02 S5 reciprocal block');req(same(count(cat.slice(38)),count(expand(seq(10).map(i=>i+13)))),'V02 S5 DEF block')}req(plan?.stage===stage&&eq(cat,plan?.slots),'V14 practice plan mismatch');
 let frequency=count(fs.flatMap(f=>f.values));return {frequency,frequency_score:sum(Object.values(frequency).map(v=>v*v)),reduction_pairs:count(reductions),divisor_minus1:neg1}
}
const phases=['early','middle','late'], FT={early:{II:8},middle:{R:2,IF:2,FI:2,FF:2},late:{II:2,IF:2,FI:2,FF:2}},IT={early:{II:4},middle:{IF:2,FF:1},late:{II:1,IF:1,FF:1}}, FR={middle:{U:2,T:4,K:2},late:{U:1,T:3,K:4}};
function exam(p,fs,plan,req){
 if(!phases.includes(p))throw Error('invalid exam phase');req(fs.length===8,'V02 exam size');for(const f of fs){let {a,b,t,ans,raw,red,n2}=f;req(a[0]!==0&&(!b||b[0]!==0),'V08 zero operand');let [im,fm,rm]={early:[9,18,81],middle:[81,81,81],late:[99,99,180]}[p];
 req(Math.abs(raw[0])<=rm&&raw[1]<=rm,'V07 raw cap');req(integer(ans)?Math.abs(ans[0])<=im:Math.abs(ans[0])<=fm&&ans[1]<=fm,'V07 answer cap');
 if(t==='R'){req(p==='middle','V02 reciprocal phase');req(Math.abs(a[0])!==a[1],'V08 ±1 reciprocal');req(integer(a)?Math.abs(a[0])>=2&&Math.abs(a[0])<=9:Math.abs(a[0])<=9&&a[1]<=9,'V07 reciprocal range')}else{
 req(!(a[0]>0&&b[0]>0),'V03 positive/positive');req(!(integer(b)&&b[0]===1)&&!(p==='middle'&&integer(b)&&b[0]===-1),'V08 forbidden divisor');
 if(t==='II'){req(p!=='middle','V02 II wrong phase');let [al,bl,ql]=integer(ans)?p==='early'?[81,9,9]:[180,9,20]:p==='early'?[18,18,Infinity]:[36,9,Infinity];req(Math.abs(a[0])<=al&&Math.abs(b[0])<=bl&&Math.abs(ans[0])/ans[1]<=ql,'V07 integer division range')}
 else{req(p!=='early','V02 fraction division wrong phase');let [il,bl,fl]=p==='middle'?[9,9,9]:[20,9,12];for(const [q,l] of [[a,il],[b,bl]])req(integer(q)?Math.abs(q[0])<=l:Math.abs(q[0])<=fl&&q[1]<=fl,'V07 fraction operand range');req(n2<=+(p==='late'),'V09 two digit count');req(!integer(ans)||red,'V06 integer quotient without reduction')}
 }}
 let ds=fs.filter(f=>f.t!=='R'),rs=fs.filter(f=>f.t==='R'),fd=ds.filter(f=>f.t!=='II'),signs=count(ds.map(f=>sg(f.a,f.b)));req(same(count(fs.map(f=>f.t)),FT[p]),'V02 forms');req(same(count(ds.filter(f=>integer(f.ans)).map(f=>f.t)),IT[p]),'V04 integer quota');
 let positives=ds.filter(f=>f.ans[0]>0&&integer(f.ans)).length,combos=['IF','FI','FF'].map(t=>ds.filter(f=>f.t===t).map(f=>sg(f.a,f.b)).sort().join(','));
 if(p==='early'){req(signs.NN===3&&eq([signs.PN,signs.NP].sort(),[2,3]),'V03 early signs');req([1,2].includes(positives)&&ds.filter(f=>f.ans[0]>0&&!integer(f.ans)).length===3-positives,'V03 positive quotas');req(same(count(ds.filter(f=>!integer(f.ans)).map(f=>String(f.red))),{true:3,false:1}),'V06 early reduction quota')}
 else if(p==='middle'){req(eq(fs.slice(0,2).map(f=>f.t),['R','R'])&&rs.length===2&&rs.filter(f=>integer(f.a)).length===1,'V02 reciprocal placement/quota');req(rs.filter(f=>f.a[0]>0).length===1,'V03 reciprocal sign');req(same(signs,{NN:2,PN:2,NP:2})&&eq([...combos].sort(),['NN,NP','NN,PN','NP,PN']),'V03 middle signs')}
 else{req(same(signs,{NN:4,PN:2,NP:2})&&['II','IF','FI','FF'].every(t=>ds.filter(f=>f.t===t&&f.ans[0]>0).length===1),'V03 late signs')}
 if(p!=='early'){req(same(count(fd.flatMap(f=>[f.a,f.b]).filter(a=>!integer(a)).map(fk)),FR[p]),'V05 fraction input quotas');let groups=fd.filter(f=>f.t==='FF').map(f=>[f.a,f.b].map(a=>Math.abs(a[0])<a[1]?'T':'I').join(''));req(p==='middle'?groups.includes('TT'):new Set(groups).size===2,'V05 FF group');req(same(count(fd.map(f=>String(integer(f.ans))+','+f.red)),p==='middle'?{'true,true':3,'false,true':1,'false,false':2}:{'true,true':2,'false,true':3,'false,false':1}),'V06 reduction quota')}
 req(ds.filter(f=>integer(f.b)&&f.b[0]===-1).length<=+(p!=='middle'),'V08 −1 quota');let n2=fd.filter(f=>f.n2>0).length;req((p==='late'?[2,3]:[0]).includes(n2),'V09 two-digit problem quota');
 let s1=ds.map(f=>pk(f.a,f.b)),s2=ds.map(f=>pk(f.a,inverse(f.b)));req(new Set(s1).size===s1.length&&new Set(s2).size===s2.length,'V10 structural duplicate');if(rs.length===2){let [a,b]=rs.map(f=>abs(f.a));req(!eq(a,b)&&!eq(a,inverse(b)),'V10 reciprocal duplicate')}req(new Set(fs.map(f=>abs(f.ans).join('/'))).size===8,'V11 answer absolute duplicate');
 const commonShape=p==='early'?['integer_positive','pn_count','slots']:p==='middle'?['reciprocal_integer_sign','reciprocal_fraction_class','division_sign_pairs','slots']:['positive_integer_II','II_fraction_reduced','pn_types','two_digit_fraction_divisions','slots'];
 req(eq(Object.keys(plan).sort(),commonShape.sort()),'V14 exam plan shape');
 let code=s=>({PN:'+-',NP:'-+',NN:'--'})[s],obs,expected;
 if(p==='early'){req([1,2].includes(plan.integer_positive)&&[2,3].includes(plan.pn_count),'V14 draw domain');obs={early_pn:String(signs.PN),early_int_positive:String(positives)};expected={early_pn:String(plan.pn_count),early_int_positive:String(plan.integer_positive)}}
 else if(p==='middle'){req(['P','N'].includes(plan.reciprocal_integer_sign)&&['R0','R1','R2'].includes(plan.reciprocal_fraction_class),'V14 middle draw domain');let ri=rs.find(f=>integer(f.a)),rf=rs.find(f=>!integer(f.a)),ca=['IF','FI','FF'].map(t=>ds.filter(f=>f.t===t).map(f=>code(sg(f.a,f.b))).sort().join(',')).join('/');obs={middle_sign_assignment:ca,middle_recip_int_sign:ri.a[0]>0?'+':'-',middle_recip_frac_kind:fk(rf.a)};expected={middle_sign_assignment:plan.division_sign_pairs.map(x=>x.map(code).sort().join(',')).join('/'),middle_recip_int_sign:plan.reciprocal_integer_sign==='P'?'+':'-',middle_recip_frac_kind:{R0:'U',R1:'T',R2:'K'}[plan.reciprocal_fraction_class]}}
 else{req(typeof plan.positive_integer_II==='boolean'&&typeof plan.II_fraction_reduced==='boolean'&&Array.isArray(plan.pn_types)&&plan.pn_types.length===2&&new Set(plan.pn_types).size===2&&plan.pn_types.every(t=>['II','IF','FI','FF'].includes(t))&&[2,3].includes(plan.two_digit_fraction_divisions),'V14 late draw domain');let ii=ds.find(f=>f.t==='II'&&integer(f.ans)),ff=ds.find(f=>f.t==='II'&&!integer(f.ans));obs={late_sign_assignment:['II','IF','FI','FF'].filter(t=>ds.some(f=>f.t===t&&sg(f.a,f.b)==='PN')).join(','),late_ii_int_sign:ii.ans[0]>0?'+':'-',late_ii_frac_red:String(+ff.red),late_two_digit:String(n2)};expected={late_sign_assignment:['II','IF','FI','FF'].filter(t=>plan.pn_types.includes(t)).join(','),late_ii_int_sign:plan.positive_integer_II?'+':'-',late_ii_frac_red:String(+plan.II_fraction_reduced),late_two_digit:String(plan.two_digit_fraction_divisions)}}
 req(eq(obs,expected),'V14 draw plan mismatch');let slots=plan.slots;const fits=(f,s)=>eq([f.t,sg(f.a,f.b),f.t==='R'?(integer(f.a)?'RI':{U:'R0',T:'R1',K:'R2'}[fk(f.a)]):integer(f.ans)?'I':'F'],s.slice(0,3))&&(s[3]===null||s[3]===f.red);function match(i,remaining){return i===slots.length?!remaining.length:remaining.some(j=>fits(fs[j],slots[i])&&match(i+1,remaining.filter(k=>j!==k)))}req(slots.length===8&&match(0,seq(fs.length)),'V14 planned slots mismatch');if(p==='middle')obs.middle_first_reciprocal=integer(fs[0].a)?'RI':'RF';
 let as=ds.map(f=>abs(f.ans)),ints=as.filter(integer),fracs=as.filter(a=>!integer(a)),tc=count(fracs.map(fk)),ic=count(ints.map(([n])=>p==='early'?n<=3?0:n<=6?1:2:n<=5?0:n<=10?1:n<=20?2:3)),fc=count(fracs.map(a=>Math.max(...a)<=9?0:Math.max(...a)<=20?1:2));
 let targ={early:[[1,2,1],[1,2,1],[3,1,0]],middle:[[1,1,1],[1,1,1,0],[2,1,0]],late:[[1,1,3],[1,1,0,1],[2,2,1]]}[p],actual=['UTK'.split('').map(k=>tc[k]||0),seq(targ[1].length).map(i=>ic[i]||0),seq(3).map(i=>fc[i]||0)],l1=actual.map((v,i)=>sum(v.map((x,j)=>Math.abs(x-targ[i][j]))));
 let frequency=count(fs.flatMap(f=>f.values)),lo=0,hi=0,nl=0,nh=0;for(const [k,v] of Object.entries(frequency)){if(+k<10){lo+=v*v;nl+=v}else{hi+=v*v;nh+=v}}req(nl+nh==={early:16,middle:23,late:24}[p],'V13 displayed numeric total');let nlo=nl?9*lo/nl**2-1:0,nhi=nh?171*hi/nh**2-1:0;
 return {observations:obs,metrics:{frequency_score:p==='late'?.5*(nlo+nhi):lo+hi,frequency_low_raw:lo,frequency_high_raw:hi,frequency_low_normalized:nlo,frequency_high_normalized:nhi,frequency,target_all_exact:+!l1.some(Boolean),target_L1:sum(l1),target_deviation:sum(l1)/2,target_axes_L1:{frac_kind:l1[0],int_size:l1[1],frac_size:l1[2]},number_total:nl+nh}}
}
const perm=a=>a.length===0?[[]]:a.flatMap((v,i)=>perm(a.filter((_,j)=>i!==j)).map(s=>[v,...s]));
const PROBABILITIES={early:{early_pn:{2:.5,3:.5},early_int_positive:{1:.5,2:.5}},middle:{middle_sign_assignment:Object.fromEntries(perm(['+-, -+'.replace(' ',''),'+-,--','-+,--']).map(a=>[a.join('/'),1/6])),middle_recip_int_sign:{'+':.5,'-':.5},middle_recip_frac_kind:{U:.25,T:.25,K:.5},middle_first_reciprocal:{RI:.5,RF:.5}},late:{late_sign_assignment:Object.fromEntries(['II,IF','II,FI','II,FF','IF,FI','IF,FF','FI,FF'].map(k=>[k,1/6])),late_ii_int_sign:{'+':.5,'-':.5},late_ii_frac_red:{1:.75,0:.25},late_two_digit:{2:.5,3:.5}}};
function audit(mode,phase,questions,plan,prior=[]){let errors=[], req=(ok,msg)=>{if(!ok)errors.push(msg)},fs=[];try{if(!Array.isArray(questions))throw Error('invalid questions');for(let i=0;i<questions.length;i++){try{fs.push(inspect(questions[i],mode,(ok,m)=>req(ok,'Q'+(i+1)+' '+m)))}catch(e){errors.push('Q'+(i+1)+' malformed: '+e.message)}}if(fs.length!==questions.length)return {errors,observations:{},metrics:{}};if(mode==='practice')return {errors,observations:{},metrics:practice(Number(phase),fs,plan,req)};if(mode!=='exam')throw Error('invalid mode');let r=exam(phase,fs,plan,req);let old=new Set(prior.flatMap(examKeys));r.metrics.previous_overlap=fs.filter(f=>examKeys(f).some(k=>old.has(k))).length;return {errors,...r}}catch(e){errors.push('invalid set: '+e.message);return {errors,observations:{},metrics:{}}}}

return {audit,inspect,mathKey,category,examKeys,categories,pc,PROBABILITIES,gc,form,sign,sg,integer};
})();

function validate(request,candidate){
 const errors=[];let observations={},metrics={};const obj=x=>x!==null&&typeof x==='object'&&!Array.isArray(x),dense=x=>Array.isArray(x)&&Object.keys(x).length===x.length&&Array.from(x).every((_,i)=>Object.prototype.hasOwnProperty.call(x,i));
 try{
  if(!obj(request)||!obj(candidate)||request.material!=='112202'||!['practice','exam'].includes(request.mode)||typeof request.seed!=='string'||!request.seed.length||request.seed.length>1024)throw Error('REQUEST');
  const {mode,phase}=request,p=mode==='practice',n=p?100:8;
  if(!(p?Number.isInteger(phase)&&phase>=1&&phase<=5:['early','middle','late'].includes(phase))||request.count!==n||!dense(request.previous)||!(p?request.previous.length===(phase-1)*100:[0,8].includes(request.previous.length))||candidate.material!==request.material||candidate.mode!==mode||candidate.phase!==phase||candidate.seed!==request.seed||candidate.generationVersion!==metadata.generationVersion||candidate.problemSetId!==metadata.problemSetId||!obj(candidate.plan)||!dense(candidate.questions)||candidate.questions.length!==n)throw Error('CONTRACT');
  const prior=[],need=(x,s)=>{if(!x)errors.push(s)};
  for(let i=0;i<request.previous.length;i++){
   const q=request.previous[i];need(q.number===i+1,'previous number');prior.push(v202.inspect(q,mode,(ok,s)=>need(ok,'previous '+s),!p));
  }
  if(p&&!errors.length)for(let s=1;s<phase;s++){
   const qs=request.previous.slice((s-1)*100,s*100),plan={stage:s,slots:prior.slice((s-1)*100,s*100).map(v202.category)},r=v202.audit('practice',s,qs,plan);
   errors.push(...r.errors.map(x=>'previous S'+s+' '+x));
  }
  candidate.questions.forEach((q,i)=>need(q.number===(p?(phase-1)*100:0)+i+1,'question number'));
  if(!errors.length){
   const r=v202.audit(mode,phase,candidate.questions,candidate.plan,prior);errors.push(...r.errors);observations=r.observations;metrics=r.metrics;
   if(p&&!errors.length){
    const rows=candidate.questions.map(q=>v202.inspect(q,mode,()=>{})),old=new Set(prior.map(v202.mathKey)),reused=rows.filter(f=>old.has(v202.mathKey(f))).length;metrics.reused=reused;
    // reuse fields and independent mathematical capacity proof checked below.
    v202CheckProof(phase,rows,prior,candidate.plan,reused,errors,metrics);
   }
  }
 }catch(e){errors.push(String(e.message||e));}
 return {ok:errors.length===0,errors:errors.map(detail=>({code:detail.startsWith('CONTRACT')?'CONTRACT':detail.startsWith('REQUEST')?'REQUEST':detail.startsWith('REUSE_PROOF')?'REUSE_PROOF':'INDEPENDENT_VALIDATION',detail})),observations,metrics};
}

// Exact practice capacity proof. Educational groups are disjoint mathematical
// keys except zero-positive displays, which are merged. Complete raw domain
// enumeration, not the generator's sampled candidates or proof text.
function v202PracticeCapacity(stage,prior){
 const m=stage<=3?9:20,old=new Set(prior.map(v202.mathKey)),rows=v202.categories,quota=v202.pc[stage-1],groups=new Map(),seenGroup=new Map();
 const gcd=(a,b)=>{a=Math.abs(a);b=Math.abs(b);while(b){const t=a%b;a=b;b=t;}return a;};
 const posInts=n=>Array.from({length:n},(_,i)=>[i+1,1]),frac=[];for(let d=2;d<=m;d++)for(let n=1;n<=m;n++)if(gcd(n,d)===1)frac.push([n,d]);
 for(let i=0;i<rows.length;i++)if(quota[i]>0){
  const label=rows[i],group=label==='A_ZPplus'?'A_ZP':label;
  if(!groups.has(group))groups.set(group,{group,q:0,n:new Set(),u:new Set()});
  groups.get(group).q+=quota[i];
 }
 for(const [group,rec] of groups){
  const [kind,signs]=group.split('_'),negA=signs[0]==='N',negB=signs[1]==='N';
  const put=(a,b)=>{
   const aa=[negA?-a[0]:a[0],a[1]],bb=b?[negB?-b[0]:b[0],b[1]]:null;
   if(bb&&bb[0]===1&&bb[1]===1)return;
   const key=bb?'D|'+aa.join('/')+'|'+bb.join('/'):'R|'+aa.join('/');
   if(old.has(key))return;
   if(seenGroup.has(key)&&seenGroup.get(key)!==group)throw Error('non-disjoint candidate groups');
   seenGroup.set(key,group);const rare=bb&&bb[0]===-1&&bb[1]===1;(rare?rec.u:rec.n).add(key);
  };
  if(kind==='RI'||kind==='RF')for(const a of kind==='RI'?posInts(m):frac)put(a,null);
  else if(kind==='A'&&signs[0]==='Z')for(const b of posInts(9))put([0,1],b);
  else if(kind==='A'){
   // Independent dividend enumeration, not divisor*quotient generation.
   for(let a=1;a<=9*m;a++)for(let b=1;b<=9;b++)if(a%b===0&&a/b<=m)put([a,1],[b,1]);
  }else if(kind==='B'){
   for(let a=1;a<=m;a++)for(let b=2;b<=9;b++)if(a%b!==0)put([a,1],[b,1]);
  }else {
   const aa=kind==='D'?posInts(m):frac,bb=kind==='E'?posInts(9):frac;
   for(const a of aa)for(const b of bb)put(a,b);
  }
 }
 const counts=[...groups.values()].map(g=>({group:g.group,q:g.q,n:g.n.size,u:g.u.size})),deficit=counts.reduce((s,g)=>s+Math.max(0,g.q-g.n),0),groupFail=counts.some(g=>g.q>g.n+g.u);
 return {status:groupFail||deficit>1?'infeasible':'feasible',reason:groupFail?'group_deficit':deficit>1?'neg1_deficit':null,groups:counts,negativeOneDemand:deficit};
}
function v202CheckProof(stage,rows,prior,plan,reused,errors,metrics){
 const keys=Object.keys(plan).sort().join(',');
 if(!reused){if(keys!=='slots,stage')errors.push('REUSE_PROOF unexpected proof on unused set');return;}
 if(keys!=='proof,reuse_fallback,reused,slots,stage'||plan.reuse_fallback!==true||plan.reused!==reused||plan.proof?.status!=='infeasible'){errors.push('REUSE_PROOF missing/mismatched proof');return;}
 const capacity=v202PracticeCapacity(stage,prior);metrics.independent_capacity=capacity;
 const eq=(x,y)=>JSON.stringify(x)===JSON.stringify(y);
 if(capacity.status!=='infeasible'||plan.proof.reason!==capacity.reason||!eq(plan.proof.groups,capacity.groups)){errors.push('REUSE_PROOF independent capacity mismatch');return;}
}

// ---- 5. 数学的判定・途中式段階 / 6. 学習支援 ----
// 112202 formal division/reciprocal judgment. Derived from canonical rational
// Question only; history replay distinguishes actual mathematical progress.
const judgmentAPI=(()=>{
 const abs=n=>n<0n?-n:n,gcd=(a,b)=>{a=abs(a);b=abs(b);while(b){[a,b]=[b,a%b]}return a};
 const prod=xs=>xs.reduce((a,b)=>a*b,1n),eq=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]);
 const mult=(a,b)=>eq(a.map(String).sort(),b.map(String).sort());
 const reduced=(n,d)=>{if(d<0n){n=-n;d=-d}const g=gcd(n,d);return [n/g,d/g]};
 const sameRat=(a,b)=>a[0]*b[1]===a[1]*b[0];
 const norm=v=>typeof v==='string'?(/[0-9０-９]\s+[0-9０-９]/.test(v)?'\u0000':v.trim().replace(/[０-９＋－（）＊／]/g,c=>String.fromCharCode(c.charCodeAt(0)-0xFEE0)).replace(/−/g,'-').replace(/[×✕]/g,'*').replace(/\s/g,'')):'';
 const unsigned=/^(?:0|[1-9][0-9]*)$/;
 function unwrap(value){let s=value,wrapped=false;while(s[0]==='('&&s.at(-1)===')'){let k=0,whole=true;for(let i=0;i<s.length;i++){if(s[i]==='(')k++;if(s[i]===')')k--;if(k===0&&i<s.length-1){whole=false;break}}if(!whole||k!==0)break;s=s.slice(1,-1);wrapped=true}return {s,wrapped}}
 function split(s,separator){let k=0,start=0,out=[];for(let i=0;i<s.length;i++){if(s[i]==='(')k++;else if(s[i]===')')k--;else if(k===0&&s[i]===separator){out.push(s.slice(start,i));start=i+1}if(k<0)return null}if(k)return null;out.push(s.slice(start));return out}
 function atom(value){
   let s=unwrap(value).s,sign=1n;if(/^[+-]/.test(s)){if(s[0]==='-')sign=-1n;s=s.slice(1)}
   const p=split(s,'/');if(!p||p.length>2)return null;
   const n=unwrap(p[0]).s,d=p.length===2?unwrap(p[1]).s:'1';
   if(!unsigned.test(n)||!unsigned.test(d)||d==='0'||n==='0'&&sign<0n)return null;
   return [BigInt(n)*sign,BigInt(d)];
 }
 function factors(value){const p=split(unwrap(value).s,'*');if(!p||!p.length||!p.every(v=>/^[1-9][0-9]*$/.test(v)))return null;return p.map(BigInt)}
 function integrated(value){
   let s=value,outer=1n,explicit=false;
   if(/^[+-]/.test(s)){outer=s[0]==='-'?-1n:1n;s=s.slice(1);explicit=true}
   const u=unwrap(s);s=u.s;const p=split(s,'/');
   if(!p||p.length!==2)return null;
   const n=factors(p[0]),d=factors(p[1]);
   if(!n||!d||n.length>2||d.length>2)return null;
   if(n.length>1&&!unwrap(p[0]).wrapped||d.length>1&&!unwrap(p[1]).wrapped)return null;
   return {n,d,sign:outer,grouped:u.wrapped,explicit};
 }
 function product(value){
   let s=value,outer=1n,absolute=false;
   if(/^[+-]/.test(s)&&unwrap(s.slice(1)).wrapped){outer=s[0]==='-'?-1n:1n;s=unwrap(s.slice(1)).s;absolute=true}
   else if(unwrap(s).wrapped){s=unwrap(s).s;absolute=true}
   const parts=split(s,'*');if(!parts||parts.length!==2)return null;
   const terms=parts.map(atom);if(!terms.every(Boolean))return null;
   if(absolute&&terms.some(t=>t[0]<=0n)||terms.some(t=>t[0]===0n))return null;
   return {terms,sign:absolute?outer:(terms[0][0]<0n)!==(terms[1][0]<0n)?-1n:1n,absolute};
 }
 function info(ctx){
   const q=ctx.question;if(!q||!Array.isArray(q.terms)||!q.terms.every(t=>Array.isArray(t)&&t.length===2&&Number.isSafeInteger(t[0])&&Number.isSafeInteger(t[1])&&t[1]>0)||!Array.isArray(q.ops))return null;
   const terms=q.terms.map(t=>t.map(BigInt));
   const recip=terms.length===1&&q.ops.length===1&&q.ops[0]==='recip';
   if(!recip&&(terms.length!==2||q.ops.length!==1||q.ops[0]!=='/')||recip&&terms[0][0]===0n||!recip&&terms[1][0]===0n)return null;
   const [a,b]=terms,answer=recip?reduced(a[1],a[0]):reduced(a[0]*b[1],a[1]*b[0]);
   const group=recip?'C':a[1]===1n&&b[1]===1n?(answer[1]===1n?'A':'B'):a[1]===1n?'D':b[1]===1n?'E':'F';
   const exam=ctx.mode==='exam',learn=!exam&&ctx.roundNumber<=2,sign=answer[0]<0n?-1n:1n;
   const n=recip?[]:[abs(a[0]),b[1]],d=recip?[]:[a[1],abs(b[0])];
   const rawN=recip?null:sign*prod(n),rawD=recip?null:prod(d),mustB=group==='B'&&gcd(rawN,rawD)>1n;
   return {terms,recip,answer,group,exam,learn,sign,n,d,rawN,rawD,mustB,finalStage:recip?1:group==='A'?(exam?2:1):group==='B'?(exam?3:mustB?2:1):exam?5:3};
 }
 const fmt=(n,d)=>d===1n?String(n):(n<0n?'-':'')+'('+abs(n)+')/('+d+')';
 const final=(x)=>fmt(...x.answer);
 const finalForm=(s,x)=>s===final(x)||x.answer[1]>1n&&s===String(x.answer[0])+'/'+x.answer[1];
 const wrong=()=>({result:'incorrect',stage:null}),pending=()=>({result:'pending',stage:null,reason:'requiredStep'});
 const step=(stage,state)=>({result:'intermediate',stage,state});
 const accepted=(x)=>({result:'correct',stage:x.finalStage});
 function initial(x){return {stage:0,kind:'original',n:x.n.slice(),d:x.d.slice(),signedDone:false}}
 const key=(n,d)=>n.map(String).sort().join(',')+'/'+d.map(String).sort().join(',');
 const trimOnes=a=>a.length>1?a.filter(v=>v!==1n).length?a.filter(v=>v!==1n):[1n]:a;
 const equivShape=(a,b,ones)=>mult(ones?trimOnes(a):a,ones?trimOnes(b):b);
 const sameFactors=(n,d,n2,d2,ones)=>equivShape(n,n2,ones)&&equivShape(d,d2,ones);
 function divisors(g){const out=[];for(let i=1n;i*i<=g;i++)if(g%i===0n){if(i>1n)out.push(i);const j=g/i;if(j!==i&&j>1n)out.push(j)}return out}
 // Finite reachable relation: divide a numerator and denominator by a
 // common positive divisor, calculate whole same-side products; never split
 // or expand a factor. Search states are <= two factors per side.
 function reachable(n,d,wantN,wantD,{merge=true,ordered=false,ones=true}={}){
   const stack=[[n.slice(),d.slice()]],seen=new Set();
   while(stack.length){
     const [a,b]=stack.pop(),k=ordered?a.join(',')+'/'+b.join(','):key(a,b);
     if(seen.has(k))continue;seen.add(k);
     const match=ordered?eq(a,wantN)&&eq(b,wantD):sameFactors(a,b,wantN,wantD,ones);
     if(match)return true;
     for(let i=0;i<a.length;i++)for(let j=0;j<b.length;j++)for(const f of divisors(gcd(a[i],b[j]))){const aa=a.slice(),bb=b.slice();aa[i]/=f;bb[j]/=f;stack.push([aa,bb])}
     if(merge&&a.length>1)stack.push([[prod(a)],b]);
     if(merge&&b.length>1)stack.push([a,[prod(b)]]);
   }
   return false
 }
 function needed(x,s){if(x.group==='A'||x.group==='C')return 'final';if(x.group==='B')return x.mustB&&s.stage<1?1:'final';return s.stage<1?1:s.stage<2?2:'final'}
 function evaluate(x,s,text,ctx){
   if(!text)return {result:'ignored',stage:null,reason:'empty'};
   if(finalForm(text,x)){
     if(x.learn&&needed(x,s)!=='final')return pending();
     return accepted(x);
   }
   if(x.recip||x.answer[0]===0n)return wrong();
   const it=integrated(text),p=product(text);
   if(it&&it.n.length===1&&it.d.length===1&&gcd(it.n[0],it.d[0])===1n&&sameRat([it.sign*it.n[0],it.d[0]],x.answer))return wrong();
   if(x.group==='A'||x.group==='B'){
     if(!it||it.n.length!==1||it.d.length!==1||it.sign!==x.sign||it.d[0]===1n||!sameRat([it.sign*it.n[0],it.d[0]],x.answer))return wrong();
     if(!x.exam&&x.group==='A')return wrong();
     const [a,b]=[it.n[0],it.d[0]],previousN=s.kind==='original'?abs(x.rawN):prod(s.n),previousD=s.kind==='original'?x.rawD:prod(s.d);
     if(a>previousN||b>previousD||previousN%a!==0n||previousD%b!==0n||previousN/a!==previousD/b)return wrong();
     if(s.kind!=='original'&&a===previousN&&b===previousD)return wrong();
     if(!x.exam&&x.learn&&x.group==='B'&&s.stage===0&&(a!==previousN||b!==previousD))return pending();
     const stage=x.group==='A'?1:x.exam?it.grouped&&s.stage===0&&a===previousN&&b===previousD?1:2:1;
     return step(stage,{...s,stage,kind:'fraction',n:[a],d:[b]});
   }
   if(p){
     if(s.kind==='integrated'||s.kind==='computed')return wrong();
     if(p.sign!==x.sign)return wrong();
     const terms=p.terms,wantN=terms.map(t=>abs(t[0])),wantD=terms.map(t=>t[1]);
     const expectedSigns=[x.terms[0][0]<0n?-1n:1n,x.terms[1][0]<0n?-1n:1n];
     if(x.exam&&x.sign===1n&&expectedSigns.some(v=>v<0n)&&terms.every(t=>t[0]>0n))p.absolute=true;
     if(!p.absolute&&terms.some((t,i)=>(t[0]<0n?-1n:1n)!==expectedSigns[i]))return wrong();
     const exact=eq(wantN,x.n)&&eq(wantD,x.d);
     if(!x.exam){
       if(p.absolute||!exact||s.stage>=1)return wrong();
       return step(1,{...s,stage:1,kind:'product',n:wantN,d:wantD});
     }
     if(!reachable(s.n,s.d,wantN,wantD,{merge:false,ordered:true,ones:false}))return wrong();
     const changed=!eq(s.n,wantN)||!eq(s.d,wantD);
     if(!changed&&s.kind!=='original'&&(!p.absolute||s.signedDone))return wrong();
     if(!p.absolute&&s.signedDone)return wrong();
     const stage=p.absolute?2:Math.max(1,s.stage);
     return step(stage,{...s,stage,kind:'product',n:wantN,d:wantD,signedDone:s.signedDone||p.absolute});
   }
   if(!it||it.sign!==x.sign||!sameRat([it.sign*prod(it.n),prod(it.d)],x.answer))return wrong();
   // A fractional calculation may have denominator one only as an actual
   // factor product; a single x/1 is not a final integer form.
   if(it.d.length===1&&it.d[0]===1n&&it.n.length===1)return wrong();
   const baseN=s.n,baseD=s.d;
   if(!x.exam){
     const explicitN=x.n,explicitD=x.d[0]===1n?[x.d[1]]:x.d;
     const exact=mult(it.n,explicitN)&&mult(it.d,explicitD);
     if(s.stage<2){
       if(!exact){
         if(it.n.length===1&&it.d.length===1&&!x.learn&&reachable(baseN,baseD,it.n,it.d))return step(2,{...s,stage:2,kind:'computed',n:it.n,d:it.d});
         return wrong();
       }
       if(x.learn&&s.stage<1)return pending();
       return step(2,{...s,stage:2,kind:'integrated',n:it.n,d:it.d});
     }
     if(sameFactors(baseN,baseD,it.n,it.d,true)||!reachable(baseN,baseD,it.n,it.d))return wrong();
     return step(2,{...s,stage:2,kind:'computed',n:it.n,d:it.d});
   }
   if(!reachable(baseN,baseD,it.n,it.d))return wrong();
   const same=sameFactors(baseN,baseD,it.n,it.d,true);
   if(same&&(s.kind==='integrated'||s.kind==='computed'))return wrong();
   const stage=s.kind==='computed'||!same?4:3;
   return step(stage,{...s,stage,kind:stage===4?'computed':'integrated',n:it.n,d:it.d});
 }
 function replay(x,ctx){let s=initial(x);const history=ctx.acceptedStageSteps?.length?ctx.acceptedStageSteps.map(v=>v.input):ctx.acceptedSteps??[];for(const v of history){const r=evaluate(x,s,norm(v),ctx);if(r.result!=='intermediate')return null;s=r.state}return s}
 function judgeInput(ctx){const x=info(ctx),s=x&&replay(x,ctx);if(!x||!s)return wrong();const r=evaluate(x,s,norm(ctx.input),ctx);
   if(ctx.mode==='practice'&&Number.isInteger(ctx.forceTarget)&&(r.result==='correct'||r.result==='intermediate'&&r.stage>ctx.forceTarget))return pending();
   const {state,...verdict}=r;return verdict
 }
 function getInitialStage(ctx){const x=info(ctx);if(!x)return 'final';return x.recip||!x.exam&&(x.group==='A'||x.group==='B'&&!x.mustB)?'final':0}
 function getForcedStage(ctx){const x=info(ctx),s=x&&replay(x,ctx);return !x||!s||x.exam?'final':needed(x,s)}
 function getIncorrectStage(ctx){return getForcedStage(ctx)}
 function getForcedModel(ctx){
   const x=info(ctx),s=x&&replay(x,ctx);if(!x||!s||x.exam)return null;
   const target=ctx.forceTarget??needed(x,s);
   if(target==='final')return final(x);
   if(x.group==='B')return fmt(x.rawN,x.rawD);
   if(target===1){const [a,b]=x.terms,inv=fmt(b[0]<0n?-b[1]:b[1],abs(b[0]));return fmt(...a)+'*'+(b[0]<0n?'('+inv+')':inv)}
   if(target===2){const den=x.d[0]===1n?String(x.d[1]):x.d.join('*');return (x.sign<0n?'-':'')+'('+x.n.join('*')+')/('+den+')'}
   return final(x)
 }
 function hint(ctx){const x=info(ctx),s=x&&replay(x,ctx);if(!x||!s||x.exam)return null;
   if(x.group==='A')return '同符号なら正、異符号なら負になるよ。';
   if(x.group==='B')return '割られる数を分子、割る数を分母にしよう。';
   if(x.group==='C')return '分子と分母を入れ替えよう。符号はそのまま。';
   return s.stage===0?'割る数を逆数にして、乗法に直そう。':'符号を決めて、分子どうし、分母どうしをかけよう。'
 }
 function getNormalHint(ctx){return ctx.mode==='practice'&&ctx.roundNumber<=2?hint(ctx):null}
 function getOperationHint(ctx){return getNormalHint(ctx)}
 function getForcedHint(ctx){if(ctx.mode==='exam')return null;return ctx.forceTarget==='final'||getForcedStage(ctx)==='final'?'答えをもう一度入力しよう。':hint(ctx)}
 return {judgeInput,getInitialStage,getForcedStage,getIncorrectStage,getNormalHint,getForcedHint,getOperationHint,getForcedModel};
})();

// ---- 7. 共通エンジンとのAPI接続 ----
root.MathLabMaterial={metadata,materialType:"calculation",...generatorAPI,validate,...judgmentAPI};
if(typeof module==="object"&&module.exports)module.exports=root.MathLabMaterial;
})(globalThis);
