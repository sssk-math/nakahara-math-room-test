(function(root){
'use strict';
// ---- 1. 教材設定・識別情報 ----
const MATERIAL_ID='112103', GENERATION_VERSION=2, PROBLEM_SET_ID='112103-main';
const metadata={maxInputNodes:17,
 materialId:MATERIAL_ID,materialName:'加法・減法',generationVersion:GENERATION_VERSION,problemSetId:PROBLEM_SET_ID,
 learningStageEnd:1,learningClearRate:0.8,prerequisiteMaterials:['112101','112102'],
 allowedInputKeys:['0','1','2','3','4','5','6','7','8','9','+','-','(',')','left','right'],
 supportsExam:true,supportsStageNavigation:true,
 examConfig:{phases:['early','late'],questionCount:8,rowTimeSeconds:30,totalTimeSeconds:300,lpLimit:5,tpLimit:3,rowTimeoutMode:'cumulative',transitions:[{phase:'late',completedStage:3,cumulativeStars:300}]}
};
const freezeMetadata=x=>{if(x&&typeof x==='object'){Object.values(x).forEach(freezeMetadata);Object.freeze(x)}return x};
freezeMetadata(metadata);

// ---- 2. 演習問題生成（教材固有の候補・選定・配置） ----
const generatorAPI=(()=>{
const engine=()=>root.MathLABEngine??(typeof module==='object'&&module.exports?require('./mathlab_engine.js'):null);
function rngFor(seed,...parts){
 const r=engine().rngFor([seed,...parts].join('|'));
 r.randrange=n=>Math.floor(r()*n);
 r.randint=(a,b)=>a+r.randrange(b-a+1);
 r.choice=xs=>{if(!xs.length)throw Error('EMPTY_CHOICE');return xs[r.randrange(xs.length)]};
 r.shuffle=xs=>{for(let i=xs.length-1;i>0;i--){const j=r.randrange(i+1);[xs[i],xs[j]]=[xs[j],xs[i]]}return xs};
 r.sample=(xs,n)=>r.shuffle([...xs]).slice(0,n);
 return r;
}
const TABLE=[[3,0,20,10,8,5,2],[3,1,20,15,11,7,4],[3,2,20,15,11,8,4],[4,0,10,10,8,6,4],[4,1,10,15,12,9,6],[4,2,15,20,15,11,7],[4,3,5,5,5,4,3],[5,0,0,2,5,8,10],[5,1,0,2,7,12,17],[5,2,0,3,10,16,23],[5,3,0,2,5,9,13],[5,4,0,1,3,5,7]];
const seq=(a,b)=>Array.from({length:b-a+1},(_,i)=>a+i);
const sum=a=>a.reduce((p,x)=>p+x,0);
const hist=a=>{let m=new Map();for(const x of a)m.set(x,(m.get(x)||0)+1);return m},get=(m,k)=>m.get(k)||0,inc=(m,k,n=1)=>m.set(k,get(m,k)+n);
const lexLess=(a,b)=>a.some((x,i)=>x<b[i]&&a.slice(0,i).every((y,j)=>y===b[j]));
const family=o=>o.every(x=>x==='+')?0:o.every(x=>x==='-')?1:2;
const clean=(v,o)=>v.map((x,i)=>i===0||o[i-1]==='+'?x:-x);
const normKey=(v,o)=>clean(v,o).sort((a,b)=>a-b).join(',');
const key=(v,o,br=[])=>v.join(',')+'|'+o.join('')+'|'+br.join(',');
const band=a=>!a?0:Math.abs(a)<=5?1:Math.abs(a)<=10?2:Math.abs(a)<=20?3:4;
function q(v,o,br){return {number:0,terms:v.map(x=>[x,1]),ops:[...o],id:String((v.length-3)*3+family(o)),attrs:{brackets:[...br]},answer:[sum(clean(v,o)),1]}}
function repeated(n,k,c){return Array.from({length:c},()=>[n,k])}
function stagePlan(s,r){
 let blocks;
 if(s===1)blocks=[repeated(3,0,10),repeated(3,1,10),repeated(3,2,10),[0,1,2].flatMap(k=>repeated(3,k,10)),repeated(4,0,5),repeated(4,1,5),repeated(4,2,10),repeated(4,3,5),[0,1,2].flatMap(k=>repeated(4,k,5))];
 else{
  const slots=TABLE.flatMap(([n,k,...a])=>repeated(n,k,a[s-1]));
  blocks=s===2?[3,4,5].map(n=>slots.filter(x=>x[0]===n)):[slots.filter(x=>x[0]!==5),slots.filter(x=>x[0]===5)];
 }
 return blocks.flatMap(b=>r.shuffle(b))
}
function combinations(a,k,start=0,p=[],out=[]){if(!k){out.push([...p]);return out}for(let i=start;i<=a.length-k;i++)combinations(a,k-1,i+1,[...p,a[i]],out);return out}
function permutations(a,p=[],out=[]){if(!a.length){out.push(p);return out}a.forEach((x,i)=>permutations(a.filter((_,j)=>i!==j),[...p,x],out));return out}
const answersCache=new Map();
function canonicalByAnswer(n){
 if(answersCache.has(n))return answersCache.get(n);
 const out=new Map();for(const v of combinations(seq(1,9),n))for(let mask=1;mask<(1<<n)-1;mask++){
  let a=v.map((x,i)=>(mask>>i)&1?x:-x),s=sum(a);if(!out.has(s))out.set(s,[]);out.get(s).push(a);
 }answersCache.set(n,out);return out
}
function targets(n){const a=n===3?[...seq(1,10).flatMap(x=>[x,x]),11,11,12,12,13,13,14,15,16]:[...seq(1,10),14,14,15,15,17,18,19,20,21];return hist([...a,...a.map(x=>-x),0,0])}
function representation(w,k,r){
 const pos=seq(1,w.length-1).filter(i=>w[i]>0),neg=seq(1,w.length-1).filter(i=>w[i]<0);let br=[];
 if(k===1){if(!pos.length)return null;br=[r.choice(pos)]}
 else if(k>=2){if(!pos.length||!neg.length)return null;br=[r.choice(pos),r.choice(neg)];if(k>2)br.push(...r.sample(seq(1,w.length-1).filter(i=>!br.includes(i)),k-2))}
 const v=[w[0],...w.slice(1).map((a,j)=>br.includes(j+1)?-Math.abs(a):Math.abs(a))],o=v.slice(1).map((b,j)=>w[j+1]*b>0?'+':'-');
 return [v,o,br.sort((a,b)=>a-b)]
}
function reprPractice(c,k,r){for(let i=0;i<12;i++){let a=representation(r.shuffle([...c]),k,r);if(a)return a}for(let v of permutations(c)){let a=representation(v,k,r);if(a)return a}return null}
function practice(s,seed,previous){
 let rp=rngFor(seed,'112103',s,'practice','plan'),r=rngFor(seed,'112103',s,'practice','select'),slots=stagePlan(s,rp),rem={3:targets(3),4:targets(4)},result=[];
 let freq=new Map(),first=new Map(),positions=new Map(),signfreq=new Map(),used=new Set(),last=null;
 for(const old of previous){used.add(key(old.terms.map(t=>t[0]),old.ops,old.attrs.brackets));last=old.answer[0]}
 for(let idx=0;idx<slots.length;idx++){
  const [n,k]=slots[idx];let cands=[],desired;
  if(s===1){
   const counts=rem[n],choices=r.shuffle([...counts].filter(([a,c])=>c>0&&a!==last)).sort((a,b)=>b[1]-a[1]);
   if(!choices.length)return {ok:false,code:'SEARCH_LIMIT_UNPROVEN'};desired=choices[0][0];cands=r.shuffle([...canonicalByAnswer(n).get(desired)]).slice(0,100);
  }else{
   const hi=s<=3?9:20;
   for(let i=0;i<100;i++){let c=r.sample(seq(1,hi),n).map(x=>r()<.5?x:-x);if(Math.min(...c)<0&&Math.max(...c)>0)cands.push(c)}
  }
  let best=null,bscore=null;
  for(const c of cands){
   let a=reprPractice(c,k,r);if(!a)continue;
   const [v,o,br]=a,ans=sum(c),ky=key(v,o,br);if(s===1&&(used.has(ky)||ans===last))continue;
   const sf=sum([...hist(v.map(Math.abs))].map(([x,t])=>2*get(freq,x)*t+t*t))+get(first,[n,k,Number(v[0]<0)].join(','))+get(positions,[n,k,br.join('.')].join(','))+sum(o.flatMap((x,j)=>br.includes(j+1)?[]:[get(signfreq,[n,k,Number(x==='-')].join(','))]));
   const sc=[Number(used.has(ky)),Number(ans===last),sf];if(!bscore||lexLess(sc,bscore)){bscore=sc;best=[v,o,br,ans]}
  }
  if(!best&&s===1){
   outer:for(const c of canonicalByAnswer(n).get(desired))for(let j=0;j<20;j++){let a=reprPractice(c,k,r);if(a&&!used.has(key(a[0],a[1],a[2]))&&desired!==last){best=[...a,desired];break outer}}
  }
  if(!best)return {ok:false,code:'SEARCH_LIMIT_UNPROVEN'};
  const [v,o,br,ans]=best;
  if(s===1)inc(rem[n],ans,-1);
  v.map(Math.abs).forEach(x=>inc(freq,x));inc(first,[n,k,Number(v[0]<0)].join(','));inc(positions,[n,k,br.join('.')].join(','));o.forEach((x,j)=>{if(!br.includes(j+1))inc(signfreq,[n,k,Number(x==='-')].join(','))});
  used.add(key(v,o,br));last=ans;result.push(q(v,o,br));
 }
 if(s===1)result.splice(0,3,result[1],result[2],result[0]);
 result.forEach((x,i)=>x.number=(s-1)*100+i+1);
 return {questions:result,plan:{stage:s,slots:slots.length}};
}
// ---- 3. 検定問題生成 ----
const templateCache=new Map();
function templates(n,f,phase,same,desired){
 const cache=[n,f,phase,Number(same),desired].join(',');if(templateCache.has(cache))return templateCache.get(cache);
 const out=[];
 for(let op=0;op<1<<(n-1);op++){
  const o=seq(0,n-2).map(i=>(op>>i)&1?'-':'+');if(family(o)!==f)continue;
  for(let mask=0;mask<1<<n;mask++){
   const sig=seq(0,n-1).map(i=>(mask>>i)&1?1:-1),p=sig.filter(x=>x>0).length;
   if((p===0||p===n)!==same||(desired!==undefined&&desired!==null&&p!==desired)||(n===5&&p!==2&&p!==3))continue;
   let ds=sig.map((x,i)=>!i||o[i-1]==='+'?x:-x),neg=ds.filter(x=>x<0).length,[lo,hi]=(phase==='early'?{3:[1,2],4:[1,3]}:{3:[1,2],4:[2,3],5:[2,4]})[n];
   if(neg>=lo&&neg<=hi)out.push([o,ds,sig]);
  }
 }templateCache.set(cache,out);return out;
}
function exam(phase,seed,previous){
 const rp=rngFor(seed,'112103',phase,'plan'),r=rngFor(seed,'112103',phase,'select');
 let slots=phase==='early'?[[3,0],[3,0],[3,1],[3,1],[3,2],[3,2],[4,1],[4,2]]:[[3,0],[3,1],[3,2],[3,2],[4,1],[4,2],[4,2],[5,2]];rp.shuffle(slots);
 const sameIdx=phase==='early'?rp.choice(seq(0,7).filter(i=>slots[i][1]!==0)):-1;
 const digitCount=phase==='early'?0:rp.choice([3,4]),digits=new Set(rp.sample(seq(0,7),digitCount));
 const n3=rp.shuffle(seq(0,7).filter(i=>slots[i][0]===3&&i!==sameIdx)),start=rp.choice([1,2]);let dmap=new Map(n3.map((i,j)=>[i,j%2?3-start:start]));
 slots.forEach(([n],i)=>{if(i!==sameIdx&&n===4)dmap.set(i,2);if(i!==sameIdx&&n===5)dmap.set(i,rp.choice([2,3]))});
 const posTarget=rp.choice([3,4]),sgTarget={[-1]:7-posTarget,0:1,1:posTarget};
 const bandTarget=phase==='early'?[1,2,3,2,0]:[1,2,2,2,1],prevKey=new Set(previous.map(x=>normKey(x.terms.map(t=>t[0]),x.ops)));
 function samplePool(i,count,wantShape=true){
  const[n,f]=slots[i],same=i===sameIdx,desired=wantShape?dmap.get(i):null;
  let tp=templates(n,f,phase,same,desired);if(!tp.length)tp=templates(n,f,phase,same,null);
  let pool=new Map();
  for(let j=0;j<count;j++){
   let[o,ds,ns]=r.choice(tp),m=Array.from({length:n},()=>r.randint(1,9));if(digits.has(i))m[r.randrange(n)]=r.randint(10,20);
   const v=m.map((x,k)=>x*ds[k]),a=sum(m.map((x,k)=>x*ns[k])),ky=normKey(v,o);pool.set(key(v,o),{v,o,a,ky,b:band(a),f:hist(v.map(Math.abs)),sg:Math.sign(a)});
  }return [...pool.values()]
 }
 let pools=slots.map((_,i)=>samplePool(i,64));
 function solve(exact,maxNodes=120000,noRecent=false,maxBandL1=0){
  const ch=Array(8).fill(null),rem={...sgTarget},rb=[...bandTarget],used=new Set(),freq=new Map();
  let local=0;
  // Only one actual representation per signed answer need be considered at a node:
  // absolute-answer uniqueness implies mathematical key uniqueness at every selected node.
  // Choose its best candidate by history then frequency; retain all distinct signed answers.
  function rec(todo){
   if(!todo.length)return !noRecent||rb.reduce((n,v)=>n+Math.abs(v),0)<=maxBandL1;if(local>=maxNodes)return false;
   let best=null,idx=-1;
   for(const i of todo){
    let candidates=new Map();
    for(const x of pools[i]){
     if(local>=maxNodes)return false;local++;
     if(rem[x.sg]<=0||used.has(Math.abs(x.a))||exact&&rb[x.b]<=0||noRecent&&prevKey.has(x.ky))continue;
     let score=0;for(const [a,c] of x.f){const d=2*get(freq,a)*c+c*c;score+=phase==='early'?d:d*(a<10?9/(29-digitCount)**2:11/digitCount**2)/2}
     const sc=[Number(!exact&&rb[x.b]<=0),Number(prevKey.has(x.ky)),score];
     const old=candidates.get(x.a);
     if(!old||lexLess(sc,old.sc))candidates.set(x.a,{...x,sc});
    }
    if(!candidates.size)return false;
    if(!best||candidates.size<best.length){best=[...candidates.values()];idx=i}
   }
   r.shuffle(best);best.sort((a,b)=>lexLess(a.sc,b.sc)?-1:lexLess(b.sc,a.sc)?1:0);const rest=todo.filter(i=>i!==idx);
   for(const x of best){rem[x.sg]--;rb[x.b]--;used.add(Math.abs(x.a));for(const [a,c] of x.f)inc(freq,a,c);ch[idx]=x;
    if(rec(rest))return true;
    for(const [a,c] of x.f)inc(freq,a,-c);used.delete(Math.abs(x.a));rb[x.b]++;rem[x.sg]++;
   }return false;
  }
  return rec(seq(0,7))?ch:null
 }
 let ch=solve(true);
 if(!ch){pools=pools.map((p,i)=>p.concat(samplePool(i,160)));ch=solve(true)}
 if(!ch)ch=solve(false);
 if(!ch){pools=pools.map((p,i)=>p.concat(samplePool(i,400,false)));ch=solve(false)}
 if(!ch)return {ok:false,code:'SEARCH_LIMIT_UNPROVEN'};
 // Preserve the achieved answer-band level; only repair an actual prior-key hit.
 // No mathematical exhaustion claim results from this bounded goal search.
 if(ch.some(x=>prevKey.has(x.ky))){
  const counts=[0,0,0,0,0];for(const x of ch)counts[x.b]++;
  const maxBandL1=counts.reduce((n,v,i)=>n+Math.abs(v-bandTarget[i]),0);
  let clean=solve(maxBandL1===0,120000,true,maxBandL1);
  if(!clean){pools=pools.map((p,i)=>p.concat(samplePool(i,160)));clean=solve(maxBandL1===0,120000,true,maxBandL1)}
  if(clean)ch=clean;
 }
 const result=r.shuffle(ch.map(({v,o})=>q(v,o,v.flatMap((x,i)=>x<0?[i]:[]))));
 result.forEach((x,i)=>x.number=i+1);
 return {questions:result,plan:{positive_answers:posTarget,two_digit_questions:digitCount}};
}

function validHistoryQuestion(x){
 return x&&Array.isArray(x.terms)&&x.terms.length>=3&&x.terms.length<=5&&x.terms.every(t=>Array.isArray(t)&&t.length===2&&Number.isSafeInteger(t[0])&&t[0]!==0&&t[1]===1)&&Array.isArray(x.ops)&&x.ops.length===x.terms.length-1&&x.ops.every(o=>o==='+'||o==='-')&&Array.isArray(x.attrs?.brackets);
}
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
 const brackets=new Set(q.attrs.brackets);
 return q.terms.map(([x],i)=>(i?q.ops[i-1]:'')+(brackets.has(i)?'('+String(x)+')':String(x))).join('');
}
function getQuestionIdentity(q,ctx){
 if(!ctx||!['practice','exam'].includes(ctx.mode))throw new TypeError('IdentityContext');
 const values=q.terms.map(x=>x[0]);
 return ctx.mode==='practice'?key(values,q.ops,q.attrs.brackets):normKey(values,q.ops);
}
return {generate,getQuestionLabel,getQuestionIdentity};
})();

// ---- 4. 独立検証 ----
// 112103 independent validator. No arithmetic/classification/keys from generator.
const v103Quota=[
 [3,0,20,10,8,5,2],[3,1,20,15,11,7,4],[3,2,20,15,11,8,4],
 [4,0,10,10,8,6,4],[4,1,10,15,12,9,6],[4,2,15,20,15,11,7],[4,3,5,5,5,4,3],
 [5,0,0,2,5,8,10],[5,1,0,2,7,12,17],[5,2,0,3,10,16,23],[5,3,0,2,5,9,13],[5,4,0,1,3,5,7]
];
const v103Object=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const v103Dense=x=>Array.isArray(x)&&Object.keys(x).length===x.length&&Array.from(x).every((_,i)=>Object.prototype.hasOwnProperty.call(x,i));
const v103List=(a,b)=>v103Dense(a)&&a.length===b.length&&a.every((x,i)=>x===b[i]);
const v103Sum=xs=>xs.reduce((s,x)=>s+x,0);
const v103Count=(xs,p)=>xs.filter(p).length;
const v103Get=(m,k)=>m.get(k)||0;
function v103Tally(xs){const m=new Map();for(const x of xs)m.set(x,v103Get(m,x)+1);return m;}
function v103Equal(a,b){return a.size===b.size&&[...a].every(([k,v])=>v103Get(b,k)===v);}
function v103Err(errors,code,detail,questionNo){errors.push({code,detail,...(questionNo===undefined?{}:{questionNo})});}
function v103Read(q,number,mode,phase,errors,historical=false){
 const bad=(code,detail)=>v103Err(errors,code,detail,number);
 if(!v103Object(q)||q.number!==number||!v103Dense(q.terms)||![3,4,5].includes(q.terms.length)||!q.terms.every(t=>v103List(t,[t?.[0],1])&&Number.isSafeInteger(t[0])&&t[0]!==0)||!v103Dense(q.ops)||q.ops.length!==q.terms.length-1||!q.ops.every(x=>x==='+'||x==='-')){
  bad('QUESTION_SHAPE','number/terms/ops');return null;
 }
 const v=q.terms.map(t=>t[0]),n=v.length,o=q.ops,c=v.map((x,i)=>i&&o[i-1]==='-'?-x:x);
 // Historical exam keys are derived from raw terms/ops; do not apply present ID/attrs.
 // BigInt prevents silent overflow on deliberately corrupted history.
 const aBig=c.reduce((s,x)=>s+BigInt(x),0n);
 if(aBig>BigInt(Number.MAX_SAFE_INTEGER)||aBig<BigInt(Number.MIN_SAFE_INTEGER)||!v103List(q.answer,[Number(aBig),1])){
  bad('MATH','independent signed sum');return null;
 }
 const a=Number(aBig),pos=v103Count(c,x=>x>0),fam=o.every(x=>x==='+')?0:o.every(x=>x==='-')?1:2;
 const examKey=[...c].sort((x,y)=>x<y?-1:x>y?1:0).join(',');
 if(historical)return {v,n,o,c,a,pos,fam,examKey};
 const expect=v.flatMap((x,i)=>x<0&&(mode==='exam'||i>0)?[i]:[]),br=q.attrs?.brackets,k=expect.length;
 if(q.id!==String((n-3)*3+fam))bad('ID','term count/operator classification');
 if(!v103Object(q.attrs)||Object.keys(q.attrs).join(',')!=='brackets'||!v103List(br,expect))bad('ATTR','brackets from original signed operands/phase');
 const hi=mode==='practice'?(phase<=3?9:20):(phase==='early'?9:20);
 if(v.some(x=>Math.abs(x)>hi))bad('DOMAIN','operand magnitude');
 if(mode==='practice'){
  if(new Set(v.map(Math.abs)).size!==n)bad('DOMAIN','practice distinct magnitude');
  if(pos===0||pos===n)bad('SIGN','practice normalized mixed');
  const minus=v103Count(expect,i=>o[i-1]==='-'),plus=k-minus;
  if(!(k===0||k===1&&minus===1||k===2&&minus===1||k>=3&&minus>=1&&plus>=1))bad('BRACKET_TYPE','practice bracket operator balance');
 }else{
  const digit=v103Count(v,x=>Math.abs(x)>=10),neg=v103Count(v,x=>x<0);
  if(digit>(phase==='early'?0:1))bad('DIGIT','exam digit cap per row');
  const range=(phase==='early'?{3:[1,2],4:[1,3]}:{3:[1,2],4:[2,3],5:[2,4]})[n];
  if(!range||neg<range[0]||neg>range[1])bad('SIGN','exam original negative count');
  if(n===5&&![2,3].includes(pos))bad('SIGN','5-term normalized 2/3');
  if(v103Sum(c.filter(x=>x>0))>99||v103Sum(c.filter(x=>x<0).map(Math.abs))>99||Math.abs(a)>99)bad('DOMAIN','exam sum cap');
 }
 return {v,n,o,c,a,pos,fam,k,slot:n+','+k,examKey,practiceKey:v.join(',')+'|'+o.join('')+'|'+expect.join(',')};
}
function v103PracticeCounts(rows,s,errors){
 const need=(x,code,detail)=>{if(!x)v103Err(errors,code,detail);};
 const counts=v103Tally(rows.map(r=>r.slot)),expected=new Map(v103Quota.filter(x=>x[s+1]>0).map(x=>[x[0]+','+x[1],x[s+1]]));
 need(rows.length===100&&v103Equal(counts,expected),'FIXED_COUNT','stage term/bracket quotas');
 if(s===1){
  const blocks=[[0,10,{'3,0':10}],[10,20,{'3,1':10}],[20,30,{'3,2':10}],[30,60,{'3,0':10,'3,1':10,'3,2':10}],[60,65,{'4,0':5}],[65,70,{'4,1':5}],[70,80,{'4,2':10}],[80,85,{'4,3':5}],[85,100,{'4,0':5,'4,1':5,'4,2':5}]];
  for(const [i,j,quota] of blocks)need(v103Equal(v103Tally(rows.slice(i,j).map(r=>r.slot)),new Map(Object.entries(quota))),'BLOCK','S1 '+(i+1)+'–'+j);
  for(const n of [3,4]){
   const aa=rows.filter(r=>r.n===n).map(r=>r.a);
   need(v103List([v103Count(aa,x=>x>0),v103Count(aa,x=>x<0),v103Count(aa,x=>x===0)],n===3?[29,29,2]:[19,19,2]),'ANSWER_COUNT','S1 term '+n+' signs');
   for(const sign of [-1,1]){
    const absolute=aa.map(a=>sign*a).filter(x=>x>0),bands=[[1,5],[6,10],[11,15],[16,23]].map(([lo,hi])=>v103Count(absolute,x=>x>=lo&&x<=hi));
    need(v103List(bands,n===3?[10,10,8,1]:[5,5,4,5]),'ANSWER_BAND','S1 '+n+' terms sign '+sign);
   }
  }
  const ac=v103Tally(rows.map(r=>r.a));
  need(v103Get(ac,0)===4,'ANSWER_COUNT','S1 zero 4');
  for(let x=1;x<=23;x++){
   const [lo,hi]=x<=10?[2,4]:x<=15?[2,3]:[0,2],p=v103Get(ac,x),n=v103Get(ac,-x);
   need(p>=lo&&p<=hi&&n>=lo&&n<=hi&&Math.abs(p-n)<=1,'ANSWER_FREQUENCY','S1 individual ±'+x);
  }
  need(new Set(rows.map(r=>r.practiceKey)).size===rows.length,'DUPLICATE','S1 original expression');
  need(rows.every((r,i)=>i===0||r.a!==rows[i-1].a),'ANSWER_ADJACENCY','S1 adjacent same answer');
 }else if(s===2)need(v103List(rows.map(r=>r.n),[...Array(40).fill(3),...Array(50).fill(4),...Array(10).fill(5)]),'BLOCK','S2 term groups');
 else{
  const boundary={3:70,4:50,5:30}[s];
  need(rows.slice(0,boundary).every(r=>r.n===3||r.n===4)&&rows.slice(boundary).every(r=>r.n===5),'BLOCK','S3–5 term groups');
 }
}
function v103ExamCounts(rows,phase,plan,errors){
 const need=(x,code,detail)=>{if(!x)v103Err(errors,code,detail);};
 const expected=phase==='early'?{'3,0':2,'3,1':2,'3,2':2,'4,1':1,'4,2':1}:{'3,0':1,'3,1':1,'3,2':2,'4,1':1,'4,2':2,'5,2':1};
 need(rows.length===8&&v103Equal(v103Tally(rows.map(r=>r.n+','+r.fam)),new Map(Object.entries(expected))),'FIXED_COUNT','exam term/operator cross quota');
 need(v103Count(rows,r=>r.pos===0||r.pos===r.n)===(phase==='early'?1:0),'SIGN','normalized same-sign quota');
 const digits=v103Count(rows,r=>r.v.some(x=>Math.abs(x)>=10)),p=v103Count(rows,r=>r.a>0);
 need(phase==='early'?digits===0:[3,4].includes(digits),'DIGIT','exam two-digit question quota');
 need(v103Sum(rows.map(r=>r.n))===(phase==='early'?26:29),'FIXED_COUNT','exam total operands');
 need(new Set(rows.map(r=>r.examKey)).size===rows.length,'DUPLICATE','normalized signed multiset');
 need(new Set(rows.map(r=>Math.abs(r.a))).size===rows.length,'ANSWER_DUPLICATE','absolute answer distinct');
 need([3,4].includes(p)&&v103Count(rows,r=>r.a===0)===1,'ANSWER_COUNT','positive/negative/zero quota');
 need(Object.keys(plan).sort().join(',')==='positive_answers,two_digit_questions'&&plan.positive_answers===p&&plan.two_digit_questions===digits,'PLAN_MISMATCH','exam fixed draw vs raw data');
 return {positive_answers4:Number(p===4),...(phase==='late'?{two_digit4:Number(digits===4)}:{})};
}
function v103Metrics(rows,previous,mode,phase){
 const f=v103Tally(rows.flatMap(r=>r.v.map(Math.abs))),score=v103Sum([...f.values()].map(x=>x*x)),key=mode==='exam'?'examKey':'practiceKey',past=new Set(previous.map(r=>r[key])),keys=rows.map(r=>r[key]);
 const metrics={frequency_sumsq:score,frequency_score:score,frequency_counts:Object.fromEntries(f),unique_math_keys:new Set(keys).size,expression_duplicates:keys.length-new Set(keys).size,previous_overlap:keys.filter(k=>past.has(k)).length};
 if(mode==='practice'){
  const seen=new Set(past);let repeats=0;for(const k of keys){if(seen.has(k))repeats++;seen.add(k);}
  metrics.history_expression_duplicates=repeats;
  metrics.adjacent_answer=rows.reduce((s,r,i)=>s+Number(i>0&&r.a===rows[i-1].a),0);
  metrics.boundary_adjacent_answer=Number(previous.length>0&&rows.length>0&&rows[0].a===previous[previous.length-1].a);
  return metrics;
 }
 const bands=v103Tally(rows.map(r=>r.a===0?0:Math.abs(r.a)<=5?1:Math.abs(r.a)<=10?2:Math.abs(r.a)<=20?3:4)),g=phase==='early'?[1,2,3,2,0]:[1,2,2,2,1];
 metrics.answer_band_l1=v103Sum(g.map((x,i)=>Math.abs(x-v103Get(bands,i))));
 metrics.answer_band_exact=Number(metrics.answer_band_l1===0);
 const pos3=v103Tally(rows.filter(r=>r.n===3&&r.pos>0&&r.pos<3).map(r=>r.pos));
 metrics.mixed3_balance_difference=Math.abs(v103Get(pos3,1)-v103Get(pos3,2));
 metrics.mixed4_unbalanced=v103Count(rows,r=>r.n===4&&![0,2,4].includes(r.pos));
 const norm=(lo,hi)=>{let n=0,s=0;for(let k=lo;k<=hi;k++){const x=v103Get(f,k);n+=x;s+=x*x;}return n?(hi-lo+1)*s/(n*n)-1:0;};
 metrics.frequency_normalized=phase==='early'?norm(1,9):0.5*norm(1,9)+0.5*norm(10,20);
 metrics.frequency_1digit_normalized=norm(1,9);metrics.frequency_2digit_normalized=norm(10,20);
 return metrics;
}
function validate(request,candidate){
 const errors=[];let observations={},metrics={};
 try{
  if(!v103Object(request)||!v103Object(candidate)||request.material!=='112103'||!['practice','exam'].includes(request.mode)||typeof request.seed!=='string'||request.seed.length===0||request.seed.length>1024){
   v103Err(errors,'REQUEST','material/mode/seed');return {ok:false,errors,observations,metrics};
  }
  const {mode,phase}=request,p=mode==='practice',n=p?100:8;
  if(!(p?Number.isInteger(phase)&&phase>=1&&phase<=5:['early','late'].includes(phase))||request.count!==n||!v103Dense(request.previous)||!(p?request.previous.length===(phase-1)*100:[0,8].includes(request.previous.length))||candidate.material!==request.material||candidate.mode!==mode||candidate.phase!==phase||candidate.seed!==request.seed||candidate.generationVersion!==metadata.generationVersion||candidate.problemSetId!==metadata.problemSetId||!v103Object(candidate.plan)||!v103Dense(candidate.questions)||candidate.questions.length!==n){
   v103Err(errors,'CONTRACT','phase/count/previous/candidate envelope');return {ok:false,errors,observations,metrics};
  }
  const previous=[];
  for(let i=0;i<request.previous.length;i++){
   const r=v103Read(request.previous[i],i+1,mode,p?Math.floor(i/100)+1:phase,errors,!p);if(r)previous.push(r);
  }
  if(p&&previous.length===request.previous.length)for(let s=1;s<phase;s++)v103PracticeCounts(previous.slice((s-1)*100,s*100),s,errors);
  const rows=candidate.questions.map((q,i)=>v103Read(q,(p?(phase-1)*100:0)+i+1,mode,phase,errors));
  if(errors.length||rows.some(r=>!r))return {ok:false,errors,observations,metrics};
  if(p){
   v103PracticeCounts(rows,phase,errors);
   if(Object.keys(candidate.plan).sort().join(',')!=='slots,stage'||candidate.plan.stage!==phase||candidate.plan.slots!==100)v103Err(errors,'PLAN_MISMATCH','practice stage/slots');
  }else observations=v103ExamCounts(rows,phase,candidate.plan,errors);
  metrics=v103Metrics(rows,previous,mode,phase);
 }catch(e){v103Err(errors,'VALIDATOR_INTERNAL',String(e?.message||e));}
 return {ok:errors.length===0,errors,observations,metrics};
}

// ---- 5. 数学的判定・途中式段階 / 6. 学習支援 ----
// 112103 formal §7–8. Real submitted stage numbers 1–4 remain distinct;
// unnecessary milestones are skipped by nextRequired, not relabelled as
// a different submitted operation. No DOM, storage or automatic judgments.
const judgmentAPI=(()=>{
 const normalize=v=>typeof v==='string'?v.replace(/[０-９＋－（）＝]/g,c=>String.fromCharCode(c.charCodeAt(0)-0xFEE0)).replace(/−/g,'-').replace(/\s/g,''):'';
 const expr=terms=>terms.map((v,i)=>i>0&&v>0?'+'+v:String(v)).join('');
 function data(q){
   if(!q||!Array.isArray(q.terms)||q.terms.length<3||q.terms.length>5||
      !q.terms.every(t=>Array.isArray(t)&&t.length===2&&Number.isSafeInteger(t[0])&&t[0]!==0&&t[1]===1)||
      !Array.isArray(q.ops)||q.ops.length!==q.terms.length-1||!q.ops.every(x=>x==='+'||x==='-')||
      !Array.isArray(q.attrs?.brackets)||new Set(q.attrs.brackets).size!==q.attrs.brackets.length||
      !q.attrs.brackets.every(i=>Number.isInteger(i)&&i>=0&&i<q.terms.length))return null;
   const displayed=q.terms.map(t=>t[0]),clean=displayed.map((v,i)=>i&&q.ops[i-1]==='-'?-v:v);
   const positives=clean.filter(v=>v>0),negatives=clean.filter(v=>v<0);
   const p=positives.reduce((a,b)=>a+b,0),n=-negatives.reduce((a,b)=>a+b,0),sum=p-n;
   if(![p,n,sum].every(Number.isSafeInteger))return null;
   const grouped=[...positives,...negatives],mixed=positives.length>0&&negatives.length>0;
   const needs=[...(q.attrs.brackets.length?[1]:[]),...(mixed&&clean.some((v,i)=>v!==grouped[i])?[2]:[]),...(mixed?[3]:[]),4];
   const printed=displayed.map((v,i)=>(i?q.ops[i-1]:'')+(q.attrs.brackets.includes(i)?'('+v+')':String(v))).join('');
   return {clean,grouped,mixed,needs,p,n,sum,printed};
 }
 function parseTerms(text){
   if(!/^-?[1-9][0-9]*(?:[+-][1-9][0-9]*)*$/.test(text))return null;
   const xs=text.match(/[+-]?[0-9]+/g).map(Number);
   return xs.every(Number.isSafeInteger)?xs:null;
 }
 function sameMultiset(a,b){
   if(a.length!==b.length)return false;
   const x=a.slice().sort((m,n)=>m-n),y=b.slice().sort((m,n)=>m-n);
   return x.every((v,i)=>v===y[i]);
 }
 function classifyStage(d,input){
   if(!input||input===d.printed)return 0;
   if(input===String(d.sum))return 4;
   if(d.needs.includes(1)&&input===expr(d.clean))return 1;
   if(d.needs.includes(2)){
     const xs=parseTerms(input);
     if(xs&&sameMultiset(xs,d.clean)){
       const firstNegative=xs.findIndex(v=>v<0);
       if(firstNegative>0&&xs.slice(firstNegative).every(v=>v<0))return 2;
     }
   }
   if(d.needs.includes(3)&&input===String(d.p)+'-'+String(d.n))return 3;
   return 0;
 }
 function reached(ctx,d){
   let stage=ctx.reachedStage==='final'?3:Number.isInteger(ctx.reachedStage)?ctx.reachedStage:0;
   // Caller supplies structured accepted history. Calculate actual milestone
   // from accepted text as well; never use mere count as educational stage.
   for(const step of ctx.acceptedSteps??[])stage=Math.max(stage,classifyStage(d,normalize(step)));
   for(const step of ctx.acceptedStageSteps??[])stage=Math.max(stage,classifyStage(d,normalize(step?.input)));
   return stage;
 }
 function nextRequired(ctx,d){return d.needs.find(s=>s>reached(ctx,d))??4;}
 function nextStage(ctx,d){const s=nextRequired(ctx,d);return s===4?'final':s;}
 function judgeInput(ctx){
   const d=data(ctx.question),input=normalize(ctx.input);
   if(!input)return {result:'ignored',stage:null,reason:'empty'};
   if(!d)return {result:'incorrect',stage:null};
   const actual=classifyStage(d,input),prior=reached(ctx,d);
   if(actual===0||actual<=prior||(ctx.acceptedSteps??[]).some(v=>normalize(v)===input)||
      (ctx.acceptedStageSteps??[]).some(v=>normalize(v?.input)===input))return {result:'incorrect',stage:null};
   const required=nextRequired(ctx,d);
   const target=ctx.mode==='exam'&&ctx.phase==='early'?required:
      ctx.mode==='practice'&&ctx.forceTarget!==null&&ctx.forceTarget!==undefined?
        (ctx.forceTarget==='final'?4:ctx.forceTarget):null;
   if(target!==null&&actual>target)return {result:'pending',stage:null,reason:'requiredStep'};
   // A previously acquired or unnecessarily repeated stage is never valid,
   // even during forced exercise practice.
   return {result:actual===4?'correct':'intermediate',stage:actual};
 }
 function getInitialStage(ctx){
   const d=data(ctx.question);if(!d)return 'final';
   return d.needs[0]===4?'final':d.needs[0]-1;
 }
 function getForcedStage(ctx){
   const d=data(ctx.question);return ctx.mode==='exam'||!d?'final':nextStage(ctx,d);
 }
 function getIncorrectStage(ctx){
   const d=data(ctx.question);return d?nextStage(ctx,d):'final';
 }
 const hints={1:'かっこをはずそう',2:'正の項を先に、負の項を後に並べよう',3:'正の項、負の項をそれぞれまとめよう',4:'絶対値の差を求め、絶対値の大きい方の符号を付けよう'};
 const ZERO='正の項の和と、負の項の絶対値の和を比べてみよう。';
 function help(ctx){
   const d=data(ctx.question);if(ctx.mode==='exam'||!d)return null;
   const next=nextRequired(ctx,d);
   return next===4&&d.sum===0?ZERO:hints[next];
 }
 function getNormalHint(ctx){return help(ctx);}
 function getForcedHint(ctx){return help(ctx);}
 function getOperationHint(ctx){return help(ctx);}
 function getForcedModel(ctx){
   const d=data(ctx.question);if(ctx.mode==='exam'||!d)return null;
   const next=nextRequired(ctx,d);
   // The common controller can explicitly set forceTarget. Do not offer
   // a redundant or already completed milestone as a model.
   const requested=ctx.forceTarget==='final'?4:ctx.forceTarget;
   const s=d.needs.includes(requested)&&requested>reached(ctx,d)?requested:next;
   return s===1?expr(d.clean):s===2?expr(d.grouped):s===3?String(d.p)+'-'+String(d.n):String(d.sum);
 }
 return {judgeInput,getInitialStage,getForcedStage,getIncorrectStage,getNormalHint,getForcedHint,getOperationHint,getForcedModel};
})();

// ---- 7. 共通エンジンとのAPI接続 ----
root.MathLabMaterial={metadata,materialType:"calculation",...generatorAPI,validate,...judgmentAPI};
if(typeof module==="object"&&module.exports)module.exports=root.MathLabMaterial;
})(globalThis);
