(function(root){
'use strict';
// ---- 1. 教材設定・識別情報 ----
const MATERIAL_ID='112201',GENERATION_VERSION=2,PROBLEM_SET_ID='112201-main';
const metadata={maxInputNodes:12,
 materialId:MATERIAL_ID,materialName:'乗法',generationVersion:GENERATION_VERSION,problemSetId:PROBLEM_SET_ID,
 learningStageEnd:1,learningClearRate:0.8,prerequisiteMaterials:['112103'],
 allowedInputKeys:[...'0123456789','+','-','(',')','*','left','right'],
 supportsExam:true,supportsStageNavigation:true,
 examConfig:{phases:['early','late'],questionCount:10,rowTimeSeconds:20,totalTimeSeconds:300,lpLimit:5,tpLimit:3,rowTimeoutMode:'cumulative',transitions:[{phase:'late',completedStage:2,cumulativeStars:200}]}
};
const freezeMetadata=x=>{if(x&&typeof x==='object'){Object.values(x).forEach(freezeMetadata);Object.freeze(x)}return x};
freezeMetadata(metadata);

// ---- 2. 演習問題生成 ----
const generatorAPI=(()=>{
const engine=()=>root.MathLABEngine??(typeof module==='object'&&module.exports?require('./mathlab_engine.js'):null);
const rngFor=(seed,...parts)=>engine().rngFor([seed,...parts].join('|'));
const ID_KEYS=[
 ...Array.from({length:3},(_,k)=>[2,0,k]),...Array.from({length:2},(_,k)=>[2,1,k]),
 ...[1,2,3].map(k=>[3,0,k]),...[0,1,2].map(k=>[3,1,k]),
 ...[1,2,3,4].map(k=>[4,0,k]),...[0,1,2,3].map(k=>[4,1,k])
];
const countNeg=v=>v.filter(x=>x<0).length;
const range=(a,b)=>Array.from({length:b-a+1},(_,i)=>a+i);
const pick=(r,a)=>a[Math.floor(r()*a.length)];
function shuffle(r,a){for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a}
const sample=(r,a,k)=>shuffle(r,[...a]).slice(0,k);
function combinations(a,k,start=0,p=[],out=[]){if(!k){out.push([...p]);return out}for(let i=start;i<=a.length-k;i++)combinations(a,k-1,i+1,[...p,a[i]],out);return out}
function combinationsRepeated(a,k,start=0,p=[],out=[]){if(!k){out.push([...p]);return out}for(let i=start;i<a.length;i++)combinationsRepeated(a,k-1,i,[...p,a[i]],out);return out}
function cartesian(sets,i=0,p=[],out=[]){if(i===sets.length){out.push(p);return out}for(const x of sets[i])cartesian(sets,i+1,[...p,x],out);return out}
const prod=v=>v.reduce((a,b)=>a*b,1);
const hist=v=>{const a=new Map();for(const x of v)a.set(x,(a.get(x)||0)+1);return a};
const sortKey=v=>[...v].sort((a,b)=>a-b).join(',');
const lexLess=(a,b)=>a.some((x,i)=>x<b[i]&&a.slice(0,i).every((y,j)=>y===b[j]));
const band=v=>v<=20?0:v<=40?1:v<=60?2:v<=99?3:4;
function frequencyScore(counts,v){let s=0;for(const [x,n] of hist(v.filter(x=>x!==0).map(Math.abs)))s+=2*(counts.get(x)||0)*n+n*n;return s}
function update(c,v,d=1){for(const x of v.filter(x=>x!==0).map(Math.abs))c.set(x,(c.get(x)||0)+d)}
function id(v){const k=[v.length,Number(v.includes(0)),countNeg(v)].join(',');const rank=ID_KEYS.findIndex(y=>y.join(',')===k);if(rank<0)throw Error('unregistered classification');return String(rank)}
function question(v,display='simple'){return {number:0,terms:v.map(x=>[x,1]),ops:Array(v.length-1).fill('*'),id:id(v),attrs:{display},answer:[prod(v),1]}}
function split(n,k,r){const a=Array(k).fill(Math.floor(n/k));for(const i of sample(r,range(0,k-1),n%k))a[i]++;return a}
function planPractice(s,r){
 const slots=[];
 function pushSlot(n,mask,display,z,count=1){for(let i=0;i<count;i++)slots.push([n,mask,display,z])}
 if(s===1){
  for(const [neg,display] of [[[false,false],'explicit'],[[true,true],'explicit'],[[false,true],'explicit'],[[true,false],'explicit'],[[false,true],'simple'],[[true,false],'simple']])pushSlot(2,neg,display,null,5)
  for(const [neg,z] of [[[false,false],1],[[true,false],1],[[false,false],0],[[false,true],0]])pushSlot(2,neg,'simple',z)
  const group=[];for(const neg of [[true,true],[false,true],[true,false]])for(let i=0;i<22;i++)group.push([2,neg,'simple',null])
  slots.push(...shuffle(r,group));return slots;
 }
 const counts=split({2:60,3:40,4:30,5:20}[s],3,r);
 for(let i=0;i<3;i++)pushSlot(2,[[true,true],[false,true],[true,false]][i],'simple',null,counts[i]);
 const three=[...({2:[12,12,5],3:[15,15,9],4:[15,15,9],5:[15,15,9]}[s])];
 if(s>=4)three[Math.floor(r()*3)]++;
 for(let n=1;n<=3;n++){const pos=combinations([0,1,2],n),cnt=split(three[n-1],pos.length,r);for(let i=0;i<pos.length;i++)pushSlot(3,[0,1,2].map(j=>pos[i].includes(j)),'simple',null,cnt[i]);}
 if(s<=3){let z=Math.floor(r()*3);pushSlot(3,[0,1,2].map(i=>i!==z&&r()<.5),'simple',z)}
 let four=split({2:10,3:20,4:29,5:39}[s],4,r);
 for(let k=1;k<=4;k++)for(let j=0;j<four[k-1];j++){let idx=sample(r,[0,1,2,3],k);pushSlot(4,[0,1,2,3].map(i=>idx.includes(i)),'simple',null)}
 if(s>=4){let z=Math.floor(r()*4);pushSlot(4,[0,1,2,3].map(i=>i!==z&&r()<.5),'simple',z)}
 return shuffle(r,slots);
}
function practice(s,seed,previous){
 const rplan=rngFor(seed,'112201','practice',s,'plan'),rng=rngFor(seed,'112201','practice',s,'select'),slots=planPractice(s,rplan);
 const used=new Map(),freq=new Map(),result=[];let negone=0;
 for(const q of previous){const k=sortKey(q.terms.map(x=>x[0]));used.set(k,(used.get(k)||0)+1)}
 const two=slots.map(([n,, ,z],i)=>n===2&&z===null?i:-1).filter(i=>i>=0);
 const dir=[...Array(Math.floor(two.length/2)).fill(0),...Array(Math.floor(two.length/2)).fill(1)];
 if(two.length%2)dir.push(Math.floor(rng()*2));shuffle(rng,dir);
 const dirs=new Map(two.map((x,i)=>[x,dir[i]]));
 for(let i=0;i<slots.length;i++){
  const [n,neg,display,z]=slots[i],bound={1:{2:9},2:{2:9,3:5,4:3},3:{2:9,3:6,4:4},4:{2:20,3:7,4:5},5:{2:20,3:9,4:6}}[s][n];
  const choices=Array.from({length:n},(_,j)=>{
   if(z===j)return [0];
   const [lo,hi]=s>=4&&n===2&&z===null&&dirs.get(i)===j?[10,20]:[2,n===2?Math.min(bound,9):bound];
   let a=range(lo,hi).map(x=>neg[j]?-x:x);
   if(neg[j]&&z===null&&lo===2&&negone<5)a.push(-1);return a;
  });
  const size=choices.reduce((p,x)=>p*x.length,1);
  let pool=size<=200?cartesian(choices):Array.from({length:100},()=>choices.map(x=>pick(rng,x)));
  shuffle(rng,pool);let best=null,bscore=null;
  for(const v of pool){let count=v.filter(x=>x===-1).length;if(count>1||negone+count>5)continue;const score=[used.get(sortKey(v))||0,frequencyScore(freq,v)];if(bscore===null||lexLess(score,bscore)){best=v;bscore=score}}
  if(!best)return {ok:false,code:'SEARCH_LIMIT_UNPROVEN'};
  const k=sortKey(best);used.set(k,(used.get(k)||0)+1);update(freq,best);negone+=best.filter(x=>x===-1).length;result.push(question(best,display));
 }
 result.forEach((q,i)=>q.number=(s-1)*100+i+1);
 return {questions:result,plan:{stage:s,slots:slots.length}};
}
// ---- 3. 検定問題生成 ----
function absPool(n,phase,digit){
 const [hi,cap]=phase==='early'?[9,81]:({2:[20,180],3:[6,120],4:[5,120]}[n]);
 const p=[];
 for(const v of combinationsRepeated(range(2,hi),n)){
  let t=prod(v);if(Math.max(...hist(v).values())>2||t>cap||(n===2&&v.filter(x=>x>=10).length!==digit))continue;
  p.push([v,t,band(t)]);
 }
 return p;
}
function exam(phase,seed,previous){
 const rplan=rngFor(seed,'112201',phase,'plan'),rng=rngFor(seed,'112201',phase,'select');let slots=[],plan={};
 if(phase==='early'){
  for(const [s,k,sg] of [[3,1,'PN'],[3,1,'NP'],[4,2,'NN']])for(let i=0;i<s;i++)slots.push([2,k,0,sg]);
 }else{
  let ab=Math.floor(rplan()*2),one=pick(rplan,[1,2]),odd=pick(rplan,[1,3]),even=pick(rplan,[2,4]),digit=Math.floor(rplan()*2);
  slots.push([2,1,Number(digit===0),ab===0?'PN':'NP'],[2,2,Number(digit===1),'NN']);
  for(let i=0;i<one;i++)slots.push([3,1,0,null]);for(let i=0;i<3;i++)slots.push([3,2,0,null]);for(let i=0;i<3-one;i++)slots.push([3,3,0,null]);
  slots.push([4,odd,0,null],[4,even,0,null]);plan={two_direction:ab,three_one:one,four_odd:odd,four_even:even,two_digit_slot:digit};
 }
 const prevKeys=new Set(previous.map(q=>sortKey(q.terms.map(x=>Math.abs(x[0])))));
 const target=phase==='early'?[3,3,2,2,0]:[1,2,3,2,2];
 // One finite candidate index per request. No persistence or cross-request cache.
 const pools=new Map(),poolFor=(n,digit)=>{const k=n+','+digit;if(!pools.has(k))pools.set(k,absPool(n,phase,digit));return pools.get(k)};
 const order=range(0,slots.length-1).sort((i,j)=>poolFor(slots[i][0],slots[i][2]).length-poolFor(slots[j][0],slots[j][2]).length);
 const chosen=Array(slots.length).fill(null),products=new Set(),keys=new Set(),freqs={2:new Map(),3:new Map(),4:new Map()},rem=[...target];
 function search(exact,limit,noRecent=false,maxBandL1=0){
  let nodes=0,stopped=false;
  function dfs(k){
   if(k===order.length)return !noRecent||rem.reduce((n,v)=>n+Math.abs(v),0)<=maxBandL1;
   const i=order[k],[n,,digit]=slots[i],pool=shuffle(rng,[...poolFor(n,digit)]),candidates=[];
   for(const [v,p,b] of pool){
    if(nodes>=limit){stopped=true;return false}
    nodes++;const key=sortKey(v);if(products.has(p)||keys.has(key)||(exact&&rem[b]<=0)||(noRecent&&prevKeys.has(key)))continue;
    const sc=[...(exact?[]:[Number(rem[b]<=0)]),Number(prevKeys.has(key)),frequencyScore(freqs[n],v)];candidates.push({v,p,b,key,sc});
   }
   candidates.sort((a,b)=>lexLess(a.sc,b.sc)?-1:lexLess(b.sc,a.sc)?1:0);
   for(const {v,p,b,key} of candidates){
    chosen[i]=v;rem[b]--;products.add(p);keys.add(key);update(freqs[n],v);
    if(dfs(k+1))return true;
    update(freqs[n],v,-1);products.delete(p);keys.delete(key);rem[b]++;chosen[i]=null;
    if(stopped)return false;
   }
   return false;
  }
  return dfs(0)?'feasible':stopped?'unknown':'infeasible';
 }
 const targetResult=search(true,300000);
 if(targetResult!=='feasible'){
  // Only the target band changes, never the predefined signed/digit slots.
  const fixedResult=search(false,300000);
  if(fixedResult!=='feasible')return {ok:false,code:fixedResult==='infeasible'?'EXHAUSTED_PROVEN':'SEARCH_LIMIT_UNPROVEN'};
 }
 // If the achieved assignment overlaps the previous set, search the full
 // existing fixed-domain pools again with history excluded. Never worsen
 // the higher-priority answer-band deviation; retain the valid assignment
 // if the bounded effort search does not produce a better witness.
 if(chosen.some(v=>prevKeys.has(sortKey(v)))){
  const original=chosen.slice(),maxBandL1=rem.reduce((n,v)=>n+Math.abs(v),0);
  chosen.fill(null);products.clear();keys.clear();for(const f of Object.values(freqs))f.clear();
  target.forEach((v,i)=>rem[i]=v);
  const clean=search(maxBandL1===0,300000,true,maxBandL1);
  if(clean!=='feasible')original.forEach((v,i)=>chosen[i]=v);
 }
 let result=[];
 for(let i=0;i<slots.length;i++){
  const [n,neg,,sign]=slots[i],v=shuffle(rng,[...chosen[i]]);let mask=sign?[...sign].map(x=>x==='N'):range(0,n-1).map(x=>false);
  if(!sign){for(const j of sample(rng,range(0,n-1),neg))mask[j]=true;}
  result.push(question(v.map((x,j)=>mask[j]?-x:x)));
 }
 result=phase==='early'?shuffle(rng,result):[2,3,4].flatMap(n=>shuffle(rng,result.filter(q=>q.terms.length===n)));
 result.forEach((q,i)=>q.number=i+1);
 return {questions:result,plan};
}

function validHistoryQuestion(x){return x&&Array.isArray(x.terms)&&x.terms.length>=2&&x.terms.length<=4&&x.terms.every(t=>Array.isArray(t)&&t.length===2&&Number.isSafeInteger(t[0])&&t[1]===1)&&Array.isArray(x.ops)&&x.ops.length===x.terms.length-1&&x.ops.every(o=>o==='*')}
function generate(r){
 const e=engine();if(!e)return {ok:false,code:'INVALID_SETTINGS'};
 const bad=e.requestError(r,metadata);if(bad)return {ok:false,code:bad};
 if(r.mode==='practice'&&r.seed!==e.practiceSeed(metadata,r.phase))return {ok:false,code:'INVALID_SETTINGS'};
 if(!r.previous.every(validHistoryQuestion))return {ok:false,code:'INVALID_REQUEST'};
 const result=r.mode==='practice'?practice(r.phase,r.seed,r.previous):exam(r.phase,r.seed,r.previous);
 if(result.ok===false)return result;
 return {material:r.material,mode:r.mode,phase:r.phase,seed:r.seed,generationVersion:metadata.generationVersion,problemSetId:metadata.problemSetId,...result};
}
function getQuestionLabel(q){
 const fmt=n=>n===0?'0':n<0?'('+String(n)+')':q.attrs.display==='explicit'?'(+'+String(n)+')':String(n);
 return q.terms.map(([n])=>fmt(n)).join('\\times ');
}
function getQuestionIdentity(q,ctx){
 if(!ctx||!['practice','exam'].includes(ctx.mode))throw new TypeError('IdentityContext');
 const values=q.terms.map(([n])=>ctx.mode==='exam'?Math.abs(n):n);return sortKey(values);
}
return {generate,getQuestionLabel,getQuestionIdentity};
})();

// ---- 4. 独立検証 ----
// Independent 112201 generator validator, no generator classifier/pool arithmetic.
const v201=(()=>{
const dense=x=>Array.isArray(x)&&Object.keys(x).length===x.length&&Array.from(x).every((_,i)=>Object.prototype.hasOwnProperty.call(x,i));
const obj=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const eq=(a,b)=>dense(a)&&a.length===b.length&&a.every((x,i)=>x===b[i]);
const count=(x,f)=>x.filter(f).length,sum=x=>x.reduce((s,v)=>s+v,0);
const tally=x=>{let m=new Map();for(const v of x)m.set(v,(m.get(v)||0)+1);return m},get=(m,k)=>m.get(k)||0;
const key=(v,abs=false)=>v.map(x=>abs?Math.abs(x):x).sort((a,b)=>a-b).join(',');
const idOf=(n,z,k)=>n===2?(z?k<2?3+k:null:k<=2?k:null):n===3?(z?k<=2?8+k:null:k>=1&&k<=3?4+k:null):n===4?(z?k<=3?15+k:null:k>=1&&k<=4?10+k:null):null;
const shape=v=>v.includes(0)?v.map(x=>x===0?'Z':x<0?'N':'P').join(''):v.map(x=>x<0?'N':'P').join('');
const quota=[[96,4,0,0,0,0],[60,0,29,1,10,0],[40,0,39,1,20,0],[30,0,40,0,29,1],[20,0,40,0,39,1]];
function read(q,number,mode,phase,errors,historical=false){
 const bad=(code,detail)=>errors.push({code,detail,questionNo:number});
 if(!obj(q)||q.number!==number||!dense(q.terms)||![2,3,4].includes(q.terms.length)||!q.terms.every(t=>dense(t)&&t.length===2&&Number.isSafeInteger(t[0])&&t[1]===1)||!eq(q.ops,Array(q.terms.length-1).fill('*'))){
  bad('QUESTION_SHAPE','number/terms/ops');return null;
 }
 const v=q.terms.map(x=>x[0]),n=v.length,k=count(v,x=>x<0),z=count(v,x=>x===0),aBig=v.reduce((p,x)=>p*BigInt(x),1n),a=Number(aBig);
 if(aBig>BigInt(Number.MAX_SAFE_INTEGER)||aBig<BigInt(Number.MIN_SAFE_INTEGER)||!eq(q.answer,[a,1])){bad('MATH','independent integer product');return null;}
 const row={v,n,k,z,a,d:q.attrs?.display,shape:shape(v),key:key(v,mode==='exam'),number};
 if(historical)return row;
 if(z>1||idOf(n,z===1,k)===null||q.id!==String(idOf(n,z===1,k)))bad('ID','factor count/zero/negative classification');
 if(!obj(q.attrs)||Object.keys(q.attrs).join(',')!=='display'||!['simple','explicit'].includes(row.d))bad('ATTR','display attribute');
 if(mode==='practice'){
  const high=[[9,0,0],[9,5,3],[9,6,4],[20,7,5],[20,9,6]][phase-1][n-2];
  if(v.some(x=>Math.abs(x)>high)||v.includes(1)||count(v,x=>x===-1)>1||z&&v.includes(-1))bad('DOMAIN','practice range/0/+1/-1');
  if(n===2&&!z&&phase>=4&&count(v,x=>Math.abs(x)>=10)!==1)bad('DIGIT','one two-digit operand');
 }else{
  const [hi,cap]=phase==='early'?[9,81]:[[20,180],[6,120],[5,120]][n-2];
  if(v.some(x=>Math.abs(x)<2||Math.abs(x)>hi)||Math.abs(a)>cap||Math.max(...tally(v.map(Math.abs)).values())>2)bad('DOMAIN','exam range/product/repeated magnitude');
  if(row.d!=='simple')bad('ATTR','exam simple display');
  if(n===2&&count(v,x=>Math.abs(x)>=10)>1)bad('DIGIT','two two-digit factors');
 }
 return row;
}
function checkPractice(rows,s,errors){
 const need=(x,code,detail)=>{if(!x)errors.push({code,detail});};
 const expected=quota[s-1],counts=[2,3,4].flatMap(n=>[0,1].map(z=>count(rows,r=>r.n===n&&r.z===z)));
 need(eq(counts,expected),'FIXED_COUNT','factor/zero quotas');
 need(count(rows,r=>r.v.includes(-1))<=5,'DOMAIN','stage -1 cap');
 if(s===1){
  const masks=['PP','NN','PN','NP','PN','NP'],displays=['explicit','simple','explicit','explicit','simple','simple'];
  for(let b=0;b<6;b++)need(rows.slice(b*5,b*5+5).every(r=>r.shape===masks[b]&&(b===1?['explicit','simple'].includes(r.d):r.d===displays[b])),'BLOCK','S1 block '+b);
  need(eq(rows.slice(30,34).map(r=>r.shape),['PZ','NZ','ZP','ZN'])&&rows.slice(30,34).every(r=>r.d==='simple'),'BLOCK','S1 zero order');
  need(['NN','PN','NP'].every(k=>count(rows.slice(34),r=>r.shape===k)===22)&&rows.slice(34).every(r=>r.d==='simple'),'BLOCK','S1 66 mix');
 }else{
  need(rows.every(r=>r.d==='simple'),'ATTR','drill simple display');
  const two=['NN','PN','NP'].map(k=>count(rows,r=>r.n===2&&!r.z&&r.shape===k));
  need(sum(two)===expected[0]&&Math.max(...two)-Math.min(...two)<=1,'FIXED_COUNT','2 factor equal division');
  const three=[1,2,3].map(k=>count(rows,r=>r.n===3&&!r.z&&r.k===k)),base=s===2?[12,12,5]:[15,15,9],delta=three.map((x,j)=>x-base[j]);
  need(s<=3?eq(delta,[0,0,0]):eq(delta.slice().sort((a,b)=>a-b),[0,0,1]),'FIXED_COUNT','3 factor negative transfer');
  const four=[1,2,3,4].map(k=>count(rows,r=>r.n===4&&!r.z&&r.k===k));
  need(sum(four)===expected[4]&&Math.max(...four)-Math.min(...four)<=1,'FIXED_COUNT','4 factor equal division');
 }
}
function checkExam(rows,phase,plan,errors){
 const need=(x,code,detail)=>{if(!x)errors.push({code,detail});};
 need(new Set(rows.map(r=>r.key)).size===10,'DUPLICATE','absolute multiset');need(new Set(rows.map(r=>Math.abs(r.a))).size===10,'ANSWER_DUPLICATE','absolute answer');
 const signs=['PN','NP','NN'].map(k=>count(rows,r=>r.n===2&&r.shape===k)),p=count(rows,r=>r.a>0);
 if(phase==='early'){
  need(rows.every(r=>r.n===2)&&eq(signs,[3,3,4])&&p===4,'FIXED_COUNT','early signs/count');
  need(Object.keys(plan).length===0,'PLAN_MISMATCH','early plan');
  return {};
 }
 need(eq(rows.map(r=>r.n),[2,2,3,3,3,3,3,3,4,4]),'BLOCK','late block order');
 need(signs[2]===1&&signs[0]+signs[1]===1,'FIXED_COUNT','late two signs');
 const th=[1,2,3].map(k=>count(rows,r=>r.n===3&&r.k===k)),fo=[1,2,3,4].map(k=>count(rows,r=>r.n===4&&r.k===k));
 need(th[1]===3&&eq([th[0],th[2]].sort((a,b)=>a-b),[1,2]),'FIXED_COUNT','late three counts');
 need(fo[0]+fo[2]===1&&fo[1]+fo[3]===1&&p===5,'FIXED_COUNT','late four/positive count');
 const digits=rows.filter(r=>r.n===2&&r.v.some(x=>Math.abs(x)>=10));
 need(digits.length===1,'DIGIT','late digit quota');
 const obs={two_direction_PN:Number(signs[0]===1),three_one_count1:Number(th[0]===1),four_odd1:Number(fo[0]===1),four_even2:Number(fo[1]===1),two_digit_PN_or_NP:Number(digits.length===1&&digits[0].a<0)};
 need(Object.keys(plan).sort().join(',')==='four_even,four_odd,three_one,two_digit_slot,two_direction'&&plan.two_direction===(signs[0]===1?0:1)&&plan.three_one===th[0]&&plan.four_odd===(fo[0]===1?1:3)&&plan.four_even===(fo[1]===1?2:4)&&digits.length===1&&plan.two_digit_slot===(digits[0].a<0?0:1),'PLAN_MISMATCH','late independent fixed draw');
 return obs;
}
function metrics(rows,previous,mode,phase){
 const prior=new Set(previous.map(r=>r.key)),keys=rows.map(r=>r.key),m={unique_math_keys:new Set(keys).size,previous_overlap:keys.filter(k=>prior.has(k)).length};
 if(mode==='practice'){
  const f=tally(rows.flatMap(r=>r.v.filter(x=>x!==0).map(Math.abs))),seen=new Set(prior);let reused=0;for(const k of keys){if(seen.has(k))reused++;seen.add(k);}
  m.frequency_sumsq=sum([...f.values()].map(x=>x*x));m.duplicate_signed_multisets=keys.length-new Set(keys).size;m.history_reused=reused;
  for(const k of [1,2]){const f=tally(rows.filter(r=>r.n===3&&!r.z&&r.k===k).map(r=>r.shape)),patterns=k===1?['NPP','PNP','PPN']:['NNP','NPN','PNN'],c=patterns.map(s=>get(f,s));m['three_position_counts_'+k]=c;m['three_position_deviation_'+k]=Math.max(...c)-Math.min(...c);}
  const dirs=[0,1].map(i=>count(rows,r=>r.n===2&&!r.z&&Math.abs(r.v[i])>=10));m.digit_direction_difference=Math.abs(dirs[0]-dirs[1]);m.zero_positions=rows.filter(r=>r.z).map(r=>r.v.indexOf(0));return m;
 }
 const band=x=>[20,40,60,99,180].findIndex(y=>x<=y),c=tally(rows.map(r=>band(Math.abs(r.a)))),goal=phase==='early'?[3,3,2,2,0]:[1,2,3,2,2];
 m.answer_band_l1=sum(goal.map((g,i)=>Math.abs(g-get(c,i))));m.answer_band_exact=Number(m.answer_band_l1===0);m.actual_bands=goal.map((_,i)=>get(c,i));
 for(const n of [2,3,4]){const f=tally(rows.filter(r=>r.n===n).flatMap(r=>r.v.map(Math.abs)));m['frequency_sumsq_'+n]=sum([...f.values()].map(x=>x*x));}
 m.frequency_sumsq=sum([2,3,4].map(n=>m['frequency_sumsq_'+n]));
 m.frequency_normalized=phase==='early'?8*m.frequency_sumsq_2/400-1:((19*m.frequency_sumsq_2/16-1)+(5*m.frequency_sumsq_3/324-1)+(4*m.frequency_sumsq_4/64-1))/3;
 return m;
}
return {dense,obj,read,checkPractice,checkExam,metrics,idOf};
})();
function validate(request,candidate){
 const errors=[];let observations={},metrics={};
 try{
  const {dense,obj}=v201;
  if(!obj(request)||!obj(candidate)||request.material!=='112201'||!['practice','exam'].includes(request.mode)||typeof request.seed!=='string'||!request.seed.length||request.seed.length>1024)throw Error('REQUEST');
  const {mode,phase}=request,p=mode==='practice',n=p?100:10;
  if(!(p?Number.isInteger(phase)&&phase>=1&&phase<=5:['early','late'].includes(phase))||request.count!==n||!dense(request.previous)||!(p?request.previous.length===(phase-1)*100:[0,10].includes(request.previous.length))||candidate.material!==request.material||candidate.mode!==mode||candidate.phase!==phase||candidate.seed!==request.seed||candidate.generationVersion!==metadata.generationVersion||candidate.problemSetId!==metadata.problemSetId||!obj(candidate.plan)||!dense(candidate.questions)||candidate.questions.length!==n)throw Error('CONTRACT');
  const previous=[];
  for(let i=0;i<request.previous.length;i++){const s=Math.floor(i/100)+1,r=v201.read(request.previous[i],i+1,mode,p?s:phase,errors,!p);if(r)previous.push(r);}
  if(p&&previous.length===request.previous.length)for(let s=1;s<phase;s++)v201.checkPractice(previous.slice((s-1)*100,s*100),s,errors);
  const rows=candidate.questions.map((q,i)=>v201.read(q,(p?(phase-1)*100:0)+i+1,mode,phase,errors));
  if(errors.length||rows.some(r=>!r))return {ok:false,errors,observations,metrics};
  if(p){
   v201.checkPractice(rows,phase,errors);
   if(Object.keys(candidate.plan).sort().join(',')!=='slots,stage'||candidate.plan.stage!==phase||candidate.plan.slots!==100)errors.push({code:'PLAN_MISMATCH',detail:'practice stage/slots'});
  }else observations=v201.checkExam(rows,phase,candidate.plan,errors);
  metrics=v201.metrics(rows,previous,mode,phase);
 }catch(e){errors.push({code:e.message==='REQUEST'||e.message==='CONTRACT'?e.message:'VALIDATOR_INTERNAL',detail:String(e.message||e)});}
 return {ok:errors.length===0,errors,observations,metrics};
}

// ---- 5. 数学的判定・途中式段階 / 6. 学習支援 ----
// 112201 formal §7–8. Integer factor multiplicities, sign parity and exact
// permitted forms; no generated/derived answer fields or UI-side actions.
const judgmentAPI=(()=>{
 const normalize=v=>typeof v==='string'?v.trim().replace(/[０-９＋－（）＊]/g,c=>String.fromCharCode(c.charCodeAt(0)-0xFEE0)).replace(/−/g,'-').replace(/[*✕]/g,'×'):'';
 function data(q){
   if(!q||!Array.isArray(q.terms)||q.terms.length<2||q.terms.length>4||
     !q.terms.every(t=>Array.isArray(t)&&t.length===2&&Number.isSafeInteger(t[0])&&t[1]===1)||
     !Array.isArray(q.ops)||q.ops.length!==q.terms.length-1||!q.ops.every(v=>v==='*')||
     !['explicit','simple'].includes(q.attrs?.display))return null;
   const factors=q.terms.map(t=>BigInt(t[0])),negative=factors.filter(n=>n<0n).length;
   const zero=factors.includes(0n),product=factors.reduce((p,n)=>p*n,1n),magnitudes=factors.map(n=>n<0n?-n:n);
   const meaningful=!zero&&(negative>0||q.attrs.display==='explicit');
   return {factors,negative,zero,product,magnitudes,meaningful};
 }
 const integerForm=(input,n)=>input===String(n);
 const multiset=(a,b)=>a.length===b.length&&a.map(String).sort().every((v,i)=>v===b.map(String).sort()[i]);
 function parseStep(input,d){
   if(!d.meaningful)return false;
   // Spaces around multiplication/parentheses are formatting, not spaces
   // between digits (which would construct a different factor).
   const s=input.replace(/\s/g,'');if(/\d\s+\d/.test(input))return false;
   const body='([1-9][0-9]*(?:×[1-9][0-9]*)+)';
   const negative=s.match(new RegExp('^-\\('+body+'\\)$'));
   const positive=s.match(new RegExp('^(?:\\+?\\('+body+'\\)|'+body+')$'));
   const match=d.product<0n?negative:positive;
   if(!match)return false;
   const factors=(match[1]??match[2]).split('×').map(BigInt);
   return multiset(factors,d.magnitudes);
 }
 function atFinal(ctx,d){
   return !d.meaningful||ctx.forceTarget==='final'||ctx.currentStage==='final'||ctx.reachedStage==='final'||Number(ctx.reachedStage)>=1||
       (ctx.acceptedSteps?.length??0)>0||(ctx.acceptedStageSteps?.length??0)>0;
 }
 function judgeInput(ctx){
   const d=data(ctx.question),input=normalize(ctx.input);
   if(!input)return {result:'ignored',stage:null,reason:'empty'};
   if(!d)return {result:'incorrect',stage:null};
   if(integerForm(input,d.product)){
     if(ctx.mode==='practice'&&ctx.forceTarget===1&&!atFinal(ctx,d))return {result:'pending',stage:null,reason:'requiredStep'};
     return {result:'correct',stage:2};
   }
   if(!atFinal(ctx,d)&&parseStep(input,d))return {result:'intermediate',stage:1};
   return {result:'incorrect',stage:null};
 }
 function getInitialStage(ctx){const d=data(ctx.question);return d?.meaningful?0:'final'}
 function getForcedStage(ctx){const d=data(ctx.question);return ctx.mode==='exam'||!d||atFinal(ctx,d)?'final':1}
 function getIncorrectStage(ctx){const d=data(ctx.question);return !d||atFinal(ctx,d)||/^[+-]?[0-9]+$/.test(normalize(ctx.input))?'final':1}
 function hint(ctx){
   const d=data(ctx.question);if(!d||ctx.mode==='exam')return null;
   if(d.zero)return '0をかけると、積は0になるよ。';
   if(d.factors.length===2)return d.negative%2===0?'同じ符号の数の積は正の数になるよ。':'異なる符号の数の積は負の数になるよ。';
   return d.negative%2===0?'負の数が偶数個あるとき、積は正の数になるよ。':'負の数が奇数個あるとき、積は負の数になるよ。';
 }
 // The existing common UI suppresses drill's routine instruction, but
 // force support stays available. The five approved strings only.
 function getNormalHint(ctx){return ctx.mode==='practice'&&ctx.roundNumber===1?hint(ctx):null}
 function getForcedHint(ctx){return hint(ctx)}
 function getOperationHint(ctx){return ctx.mode==='practice'&&ctx.roundNumber===1?hint(ctx):null}
 function getForcedModel(ctx){
   const d=data(ctx.question);if(!d||ctx.mode==='exam')return null;
   if(atFinal(ctx,d))return String(d.product);
   const body=d.magnitudes.join('×');return d.product<0n?'-('+body+')':body;
 }
 return {judgeInput,getInitialStage,getForcedStage,getIncorrectStage,getNormalHint,getForcedHint,getOperationHint,getForcedModel};
})();

// ---- 7. 共通エンジンとのAPI接続 ----
root.MathLabMaterial={metadata,materialType:"calculation",...generatorAPI,validate,...judgmentAPI};
if(typeof module==="object"&&module.exports)module.exports=root.MathLabMaterial;
})(globalThis);
