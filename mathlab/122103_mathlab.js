/* MathLAB 122103 かっこがある加法・減法 — 正式問題生成書第1版
 * Stage4-6. Material-specific policies, shared linear engine.
 */
(function(root){
"use strict";
const engine=typeof module==="object"&&module.exports?require("./mathlab_engine.js"):root.MathLABEngine;
const linear=typeof module==="object"&&module.exports?require("./mathlab_linear.js"):root.MathLABLinear;
if(!engine||!linear)throw new Error("122103 common contract unavailable");
/* 122103 formal generator. Pure request-local structural allocation and exact
 * integer/rational candidates. No pre-generated question set or prior pool. */
function make122103Generator(engine,linear){
"use strict";
const MATERIAL='122103',VERSION=1,SET='122103-main';
const freeze=x=>{if(x&&typeof x==='object'){Object.values(x).forEach(freeze);Object.freeze(x);}return x;};
const metadata=freeze({materialId:MATERIAL,materialName:'かっこがある加法・減法',questionType:'linear',idCount:13,maxInputNodes:35,generationVersion:VERSION,problemSetId:SET,learningStageEnd:1,learningClearRate:0.8,
 prerequisiteMaterials:['122102'],prerequisiteStages:{'122102':[1,2]},
 allowedInputKeys:['0','1','2','3','4','5','6','7','8','9','+','-','(',')','x','a','y','b','frac','left','right'],
 pendingSupport:{reason:'nonLeastCommonDenominator',firstMessage:'通分の分母を見直そう。',modelMessage:'次の通分式を入力しよう。',grouped:true},
 supportsExam:true,supportsStageNavigation:true,examConfig:{phases:['early','middle','late'],phaseSettings:{early:{questionCount:8,rowTimeSeconds:30},middle:{questionCount:6,rowTimeSeconds:45},late:{questionCount:6,rowTimeSeconds:60}},
 totalTimeSeconds:300,lpLimit:5,tpLimit:3,rowTimeoutMode:'cumulative',transitions:[{phase:'middle',completedStage:2,cumulativeStars:200},{phase:'late',completedStage:3,cumulativeStars:300}]}});
const ID=[[5,5,5,15,10,10,5,15,10,10,10,0,0],[4,4,4,10,9,9,5,20,13,12,10,0,0],[3,3,3,9,6,6,5,17,12,12,10,14,0],[3,3,3,7,5,4,4,15,11,10,5,20,10],[2,2,2,6,4,4,3,17,10,10,0,20,20]];
const FRACTION_N=[[2,3,0,0],[4,6,0,0],[4,7,4,0],[5,8,5,2],[5,10,5,5]];
const ANSWER_N=[[85,4,4,6,1],[80,5,5,8,2],[75,7,7,8,3],[75,7,7,8,3],[75,7,7,8,3]];
const SIGN_N=[[49,21,70],[45,30,75],[32,32,96],[27,36,117],[20,40,140]];
const LETTER_N=[[100,0,0,0],[80,20,0,0],[60,20,10,10],[40,30,15,15],[30,30,20,20]];
const PRACTICE_CAPS=[[9,20,99],[9,20,99],[9,25,99],[12,30,99],[15,40,99]], EXAM_CAPS=[[9,20,99],[9,25,99],[15,40,99]];
const TARGET_PROPER=[.8,.75,.7,.65,.6], GROUPS=[[0,1,2],[3,4,5],[10],[6],[7,8,9],[11],[12]], GROUP_N=[[1,2,1,1,3,0,0],[0,2,0,1,2,1,0],[0,1,0,0,3,1,1]];
const nmin=id=>id<6?3:id<=10?4:id===11?5:6;
const bcount=id=>id<6||id===10?1:id<12?2:3;
const randomInt=(rng,n)=>Math.floor(rng()*n),choose=(rng,a)=>a[randomInt(rng,a.length)],sign=rng=>randomInt(rng,2)?1:-1;
function shuffle(rng,a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=randomInt(rng,i+1);[a[i],a[j]]=[a[j],a[i]];}return a;}
const repeat=(values,counts)=>values.flatMap((v,i)=>Array(counts[i]).fill(v));
function gcd(a,b){a=Math.abs(a);b=Math.abs(b);while(b){[a,b]=[b,a%b]}return a}
const lcm=(a,b)=>a/gcd(a,b)*b, reduce=(a,d)=>{const g=gcd(a,d);return[a/g,d/g]};
const FRACS=freeze(Array.from({length:5},(_,i)=>i+2).flatMap(d=>Array.from({length:9},(_,i)=>i+1).filter(n=>gcd(n,d)===1).map(n=>[n,d])));
function practicePlan(rng,s){
 const a=ID[s].flatMap((n,id)=>Array.from({length:n},()=>({id,n:nmin(id),fraction:false,fracAnswer:null,ac:0})));
 if(s===2){const extra=shuffle(rng,a.filter(o=>o.id>=6&&o.id<=10)).slice(0,6);for(const o of extra)o.n=5;}
 const marked=[];
 for(let n=3;n<=6;n++){const p=shuffle(rng,a.filter(o=>o.n===n)).slice(0,FRACTION_N[s][n-3]);for(const o of p){o.fraction=true;marked.push(o)}}
 const fa=shuffle(rng,repeat([0,1,2],[marked.length/5,2*marked.length/5,2*marked.length/5]));
 // Integer results require two fractional operands; reserve those slots outside three-bracket questions.
 const integerSlots=shuffle(rng,marked.filter(o=>bcount(o.id)<3)).slice(0,marked.length/5);
 if(integerSlots.length!==marked.length/5)return null;
 const integerSet=new Set(integerSlots),nonInteger=fa.filter(x=>x!==0);
 let fi=0;marked.forEach(o=>o.fracAnswer=integerSet.has(o)?0:nonInteger[fi++]);
 // Construct a valid disjoint allocation: the fractional problems have
 // ordinary nonzero M+N answers; rare cancellation answers use integer slots.
 // This is a design choice, not an added validation rule.
 let ordinary=a.filter(o=>!o.fraction);
 const zero=shuffle(rng,ordinary.filter(o=>o.n>=4)).slice(0,ANSWER_N[s][4]);
 if(zero.length!==ANSWER_N[s][4])return null;
 for(const o of zero)o.ac=4;ordinary=ordinary.filter(o=>o.ac!==4);
 for(const ac of [1,2,3]){
  const take=shuffle(rng,ordinary).slice(0,ANSWER_N[s][ac]);if(take.length!==ANSWER_N[s][ac])return null;
  for(const o of take)o.ac=ac;ordinary=ordinary.filter(o=>o.ac===0);
 }
 return a;
}
function examPlan(rng,p){
 const ids=GROUPS.flatMap((g,j)=>Array.from({length:GROUP_N[p][j]},()=>choose(rng,g)));
 const slots=ids.map(id=>({id,n:nmin(id),fraction:false,fracAnswer:null,ac:null}));
 if(p>0)choose(rng,slots.filter(o=>bcount(o.id)===2&&o.n===4)).fraction=true;
 return{slots,drawIds:ids};
}
function categories(rng,remaining,k){
 if(!remaining)return Array.from({length:k},()=>{const t=randomInt(rng,5);return t===0?0:t===1?1:2;});
 const a=remaining.slice(),out=[];
 for(let j=0;j<k;j++){let t=randomInt(rng,a.reduce((x,y)=>x+y,0)),cat=0;while(t>=a[cat]){t-=a[cat];cat++;}out.push(cat);a[cat]--;}
 return out;
}
function mixedSigns(rng,n){
 const mask=1+randomInt(rng,(1<<n)-2);return Array.from({length:n},(_,j)=>(mask>>j)&1?1:-1);
}
function template(rng,s,id,n,cats){
 let parts;
 // Outer entries: [parenthesized, outer sign, expanded term limit].
 if(id<6){
  if([0,1,4,5].includes(id))parts=[[true,id>=4?-1:1,n-1],[false,[1,5].includes(id)?-1:1,1]];
  else parts=[[false,sign(rng),1],[true,id===3?-1:1,n-1]];
 }else if(id<=9){
  const lens=[2,2];if(n===5)lens[randomInt(rng,2)]=3;
  parts=[[true,id>=8?-1:1,lens[0]],[true,[7,9].includes(id)?-1:1,lens[1]]];
 }else{
  const k=bcount(id),lens=Array(k).fill(2);let singles=n-k*2;
  const min=id===10?2:id===11?1:0;
  if(s>1&&singles>min&&randomInt(rng,2)){lens[randomInt(rng,k)]++;singles--;}
  parts=shuffle(rng,[...lens.map(x=>[true,sign(rng),x]),...Array.from({length:singles},()=>[false,sign(rng),1])]);
 }
 let ci=0;
 return parts.map(([paren,outer,length])=>{
  const kinds=paren?(s===0?'MN':choose(rng,length===2?['MN','NM']:['MMN','MNM','NMM','MNN','NMN','NNM'])):choose(rng,['M','N']);
  const cat=paren?cats[ci++]:0;
  return{paren,outer,kinds:[...kinds],signs:cat===0?Array(length).fill(1):cat===1?Array(length).fill(-1):mixedSigns(rng,length)};
 });
}
function answerClass(a,b){
 if(a[0]===0&&b[0]===0)return 4;
 if(b[0]===0)return 1;if(a[0]===0)return 2;
 if(Math.abs(a[0])===a[1])return 3;return 0;
}
function fractionAnswerClass(a,b){
 const vals=[a,b].filter(x=>x[1]>1);return vals.length===0?0:vals.some(x=>Math.abs(x[0])>x[1])?2:1;
}
function keyGroups(groups){
 function canonical(mult){
  const boundaries=groups.map(g=>g.terms.map(([k,n,d])=>[k,n*g.outer*mult,d]).sort((a,b)=>a[0]<b[0]?-1:a[0]>b[0]?1:a[1]-b[1]||a[2]-b[2]));
  boundaries.sort((a,b)=>{const x=JSON.stringify(a),y=JSON.stringify(b);return x<y?-1:x>y?1:0;});
  return JSON.stringify(boundaries);
 }
 const a=canonical(1),b=canonical(-1);return a<b?a:b;
}
// Only integers and fractions with denominator <=6 are generated, so 60 is
// an exact integer common scale. All scaled products are small, bounded
// safe integers; independent engine/validator re-evaluates the raw AST.
function candidate(rng,caps,slot,templ){
 const [icap,acap,tcap]=caps;
 const flat=[],idx={M:[],N:[]};
 templ.forEach((g,gi)=>g.kinds.forEach((kind,j)=>{idx[kind].push(flat.length);flat.push({gi,kind,rawSign:g.signs[j],effSign:g.outer*g.signs[j]});}));
 if(flat.length!==slot.n||slot.ac===4&&(idx.M.length<2||idx.N.length<2))return null;
 let fpos=[];
 if(slot.fraction){
  const hosts=Object.values(idx).filter(x=>x.length>=2);if(!hosts.length)return null;
  fpos=shuffle(rng,choose(rng,hosts)).slice(0,bcount(slot.id)===3?1:(slot.fracAnswer===0||randomInt(rng,2)?2:1));
 }
 const vals=flat.map(()=>[1+randomInt(rng,icap),1]);
 if(fpos.length){
  if(slot.fracAnswer===0){
   const x=choose(rng,FRACS),a=flat[fpos[0]].effSign,b=flat[fpos[1]].effSign,
    viable=FRACS.filter(y=>(a*x[0]*(60/x[1])+b*y[0]*(60/y[1]))%60===0);
   if(!viable.length)return null;
   vals[fpos[0]]=x;vals[fpos[1]]=choose(rng,viable);
  }else for(const j of fpos)vals[j]=choose(rng,FRACS);
 }
 const targets=slot.ac===1?{N:0}:slot.ac===2?{M:0}:slot.ac===3?{M:60*sign(rng)}:slot.ac===4?{M:0,N:0}:{};
 for(const [kind,target] of Object.entries(targets)){
  const inds=idx[kind];let solved=false;
  // Solve the last integer magnitude algebraically; try all permissible
  // dependent positions rather than requiring a particular position.
  for(const j of shuffle(rng,inds.filter(i=>!fpos.includes(i)))){
   let rest=0;for(const i of inds)if(i!==j)rest+=flat[i].effSign*vals[i][0]*(60/vals[i][1]);
   const needed=(target-rest)*flat[j].effSign/60;
   if(Number.isInteger(needed)&&needed>=1&&needed<=icap){vals[j]=[needed,1];solved=true;break;}
  }
  if(!solved)return null;
 }
 const results=[];
 for(const kind of ['M','N']){
  const inds=idx[kind];let L=1;for(const i of inds)L=lcm(L,vals[i][1]);if(L>12)return null;
  let sum=0;for(const i of inds){const v=flat[i].effSign*vals[i][0]*(L/vals[i][1]);if(Math.abs(v)>tcap)return null;sum+=v;}
  if(Math.abs(sum)>tcap)return null;
  const [a,d]=reduce(sum,L);
  if(d===1?Math.abs(a)>acap:Math.abs(a)>60||d>12||Math.abs(a)>10*d)return null;
  results.push([a,d]);
 }
 const ac=answerClass(...results),fa=fractionAnswerClass(...results);
 if(slot.ac!==null&&ac!==slot.ac||slot.fracAnswer!==null&&fa!==slot.fracAnswer)return null;
 const groups=templ.map(g=>({paren:g.paren,outer:g.outer,terms:[]}));
 flat.forEach((t,i)=>groups[t.gi].terms.push([t.kind,t.rawSign*vals[i][0],vals[i][1]]));
 let proper=0,nf=0,mp=0,mt=0,op=0,ot=0,ap=0,at=0;
 for(const g of groups){
  if(g.paren&&g.terms.some(t=>t[1]>0)&&g.terms.some(t=>t[1]<0)){mt++;if(g.terms[0][1]>0)mp++;}
  if(!g.paren){ot++;if(g.outer*g.terms[0][1]>0)op++;}
  for(const[,n,d]of g.terms)if(d>1){nf++;if(Math.abs(n)<d)proper++;}
 }
 for(const[n]of results)if(n!==0){at++;if(n>0)ap++;}
 return{slot,groups,answer:results,stats:{proper,nf,mp,mt,op,ot,ap,at}};
}
function axes(c){
 const maps=[new Map,new Map,new Map];
 function add(map,value){map.set(value,(map.get(value)||0)+1)}
 for(const g of c.groups)for(const[,n,d]of g.terms){if(d===1)add(maps[0],Math.abs(n));else{add(maps[1],Math.abs(n));add(maps[2],d);}}
 return maps;
}
function frequencyCost(c,counts){
 /* frequency-cost */
 let score=0;for(const[i,m]of axes(c).entries()){let delta=0;for(const[v,n]of m){const a=counts[i].get(v)||0;delta+=2*a*n+n*n;}score+=(i===2?2:1)*delta;}return score;
}
function adjust(c,counts,direction=1){for(const[i,m]of axes(c).entries())for(const[v,n]of m){const next=(counts[i].get(v)||0)+direction*n;if(next)counts[i].set(v,next);else counts[i].delete(v);}}
const emptyStats=()=>({proper:0,nf:0,mp:0,mt:0,op:0,ot:0,ap:0,at:0});
function addStats(a,b,dir=1){for(const k of Object.keys(a))a[k]+=dir*b[k];}
function bias(a,b){return Math.abs(a.mp+b.mp-(a.mt+b.mt)/2)+Math.abs(a.op+b.op-(a.ot+b.ot)/2)+Math.abs(a.ap+b.ap-(a.at+b.at)/2);}
function properDeviation(a,b,target){const nf=a.nf+b.nf;return target===null||!nf?0:Math.abs(a.proper+b.proper-nf*target);}
function less(a,b){if(!b)return true;for(let i=0;i<a.length;i++){if(a[i]<b[i])return true;if(a[i]>b[i])return false;}return false;}
function select(rng,base,level,caps,rem,used,history,frequency,enabled,target,strictRecent){
 const out=[],keys=new Set(used),stats=emptyStats(),remaining=rem?rem.slice():null,counts=frequency.map(m=>new Map(m));
 const rank=o=>o.ac===4?0:o.ac!==null&&o.ac!==0?1:o.fraction?2:3;
 const slots=shuffle(rng,base).sort((a,b)=>rank(a)-rank(b)||b.n-a.n);
 for(const slot of slots){
  let best=null,bestScore=null;let valid=0;const choices=new Set;
  const wanted=enabled?10:6;
  for(let attempt=0;attempt<2000&&valid<wanted;attempt++){
   const cats=categories(rng,remaining,bcount(slot.id)),t=template(rng,level,slot.id,slot.n,cats),c=candidate(rng,caps,slot,t);
   if(!c)continue;const key=keyGroups(c.groups),overlap=history.has(key)?1:0;
   if(keys.has(key)||choices.has(key)||strictRecent&&overlap)continue;
   choices.add(key);valid++;
   const score=[overlap,properDeviation(stats,c.stats,slot.fraction?target:null),bias(stats,c.stats),enabled?frequencyCost(c,counts):0];
   if(less(score,bestScore)){best={c,cats,key};bestScore=score;}
  }
  if(!best)return null;
  keys.add(best.key);if(remaining)for(const cat of best.cats)remaining[cat]--;
  adjust(best.c,counts);addStats(stats,best.c.stats);out.push(best);
 }
 if(remaining&&remaining.some(n=>n!==0))return null;
 // Refine only the soft fraction proper proportion. This is local
 // re-selection with exactly the same slot and bracket sign multiset.
 if(target!==null&&stats.nf){
  for(let pass=0;pass<2;pass++){
   if(Math.abs(stats.proper-stats.nf*target)<=.50000001)break;
   let updated=false;
   for(const i of shuffle(rng,out.flatMap((r,j)=>r.c.slot.fraction?[j]:[]))){
    if(Math.abs(stats.proper-stats.nf*target)<=.50000001)break;
    const old=out[i],baseStats={...stats};addStats(baseStats,old.c.stats,-1);
    const oldError=Math.abs(stats.proper/stats.nf-target);
    let improved=null,bestScore=null;
    adjust(old.c,counts,-1);
    for(let attempt=0;attempt<120;attempt++){
     const c=candidate(rng,caps,old.c.slot,template(rng,level,old.c.slot.id,old.c.slot.n,shuffle(rng,old.cats)));
     if(!c)continue;const key=keyGroups(c.groups);
     if(key!==old.key&&(keys.has(key)||history.has(key)))continue;
     const p=baseStats.proper+c.stats.proper,nf=baseStats.nf+c.stats.nf,err=Math.abs(p/nf-target);
     if(err>=oldError-1e-12)continue;
     const score=[err,bias(baseStats,c.stats),enabled?frequencyCost(c,counts):0];
     if(less(score,bestScore)){improved={c,key,cats:old.cats};bestScore=score;}
     if(Math.abs(p-target*nf)<=.50000001)break;
    }
    if(improved){keys.delete(old.key);keys.add(improved.key);addStats(stats,old.c.stats,-1);addStats(stats,improved.c.stats);adjust(improved.c,counts);out[i]=improved;updated=true;}
    else adjust(old.c,counts);
   }
   if(!updated)break;
  }
 }
 return out.map(x=>x.c);
}
function decode(q){
 if(q?.type!=='linear'||typeof q.variable!=='string')throw Error('linear question');
 function integer(e){if(e?.kind==='integer'&&/^[1-9][0-9]*$/.test(e.digits)&&Number.isSafeInteger(+e.digits))return +e.digits;throw Error('integer');}
 function magnitude(e){if(e?.kind==='fraction'){const n=integer(e.numerator),d=integer(e.denominator);if(d<2||gcd(n,d)!==1)throw Error('fraction');return[n,d]}return[integer(e),1]}
 function atom(e){
  let s=1;if(e?.kind==='unary'&&e.op==='-'){s=-1;e=e.child;}
  if(e?.kind==='variable'&&e.name===q.variable)return['M',s,1];
  if(e?.kind==='binary'&&e.op==='*'&&e.multiplicationStyle==='implicit'&&e.right?.kind==='variable'&&e.right.name===q.variable){const[n,d]=magnitude(e.left);return['M',s*n,d]}
  const[n,d]=magnitude(e);return['N',s*n,d];
 }
 function split(e){
  let out=[];
  function walk(n){if(n?.kind==='binary'&&['+','-'].includes(n.op)){walk(n.left);out.push([n.op==='+'?1:-1,n.right]);}else out.push([1,n]);}
  walk(e);return out;
 }
 const groups=[];
 for(let [external,node]of split(q.expression)){
  if(node?.kind==='unary'&&node.op==='-'){external*=-1;node=node.child;}
  if(node?.kind==='group'){
   const terms=split(node.child).map(([op,e])=>{const[k,n,d]=atom(e);return[k,n*op,d]});
   if(terms.length<2||terms.length>3)throw Error('bracket');groups.push({paren:true,outer:external,terms});
  }else groups.push({paren:false,outer:external,terms:[atom(node)]});
 }
 return groups;
}
function getQuestionIdentity(q,_ctx){return keyGroups(decode(q));}
function getQuestionLabel(q){return linear.label(q.expression);}
function layout(rng,rows,mode,s){
 let ordered=shuffle(rng,rows);
 if(mode==='practice'){
  const block=q=>s<=1?GROUPS.findIndex(g=>g.includes(q.slot.id))*2+Number(q.slot.fraction):0;
  if(s<=1)ordered.sort((a,b)=>block(a)-block(b));
  const buckets=[];for(const q of ordered){const k=block(q);if(!buckets.length||buckets[buckets.length-1].k!==k)buckets.push({k,a:[]});buckets[buckets.length-1].a.push(q);}
  ordered=[];
  const answerKey=q=>JSON.stringify(q.answer);
  for(const bucket of buckets){while(bucket.a.length){
   const prev=ordered.at(-1);let best=0,v=Infinity;
   if(prev)for(let i=0;i<bucket.a.length;i++){const q=bucket.a[i],pen=Number(prev.slot.id===q.slot.id)+Number(answerKey(prev)===answerKey(q));if(pen<v){v=pen;best=i;if(v===0)break;}}
   ordered.push(bucket.a.splice(best,1)[0]);
  }}
  const letters=shuffle(rng,repeat(['x','a','y','b'],LETTER_N[s]));ordered.forEach((q,i)=>q.letter=letters[i]);
 }else{ordered.sort((a,b)=>bcount(a.slot.id)-bcount(b.slot.id));ordered.forEach(q=>q.letter='x');}
 return ordered;
}
function question(c,number){
 const integer=n=>({kind:'integer',digits:String(n)}),variable=()=>({kind:'variable',name:c.letter});
 function positiveTerm(k,n,d){
  const mag=d===1?integer(Math.abs(n)):{kind:'fraction',numerator:integer(Math.abs(n)),denominator:integer(d)};
  return k==='N'?mag:d===1&&Math.abs(n)===1?variable():{kind:'binary',op:'*',left:mag,right:variable(),multiplicationStyle:'implicit'};
 }
 function chain(terms){let root=null;for(const [k,n,d]of terms){const v=positiveTerm(k,n,d);root=root?{kind:'binary',op:n<0?'-':'+',left:root,right:v}:n<0?{kind:'unary',op:'-',child:v}:v;}return root;}
 let expr=null;
 for(const g of c.groups){
  const v=g.paren?{kind:'group',child:chain(g.terms)}:positiveTerm(...g.terms[0]);
  const sign=g.paren?g.outer:g.outer*Math.sign(g.terms[0][1]);
  expr=expr?{kind:'binary',op:sign<0?'-':'+',left:expr,right:v}:sign<0?{kind:'unary',op:'-',child:v}:v;
 }
 return{type:'linear',number,id:String(c.slot.id),variable:c.letter,expression:expr,answer:{variable:c.letter,coefficient:c.answer[0],constant:c.answer[1]},attrs:{}};
}
function generate(r){
 const error=engine.requestError(r,metadata);if(error)return{ok:false,code:error};
 const rng=engine.rngFor(r.seed),practice=r.mode==='practice',p=practice?r.phase-1:metadata.examConfig.phases.indexOf(r.phase),level=practice?p:[1,2,4][p],caps=practice?PRACTICE_CAPS[p]:EXAM_CAPS[p];
 const used=new Set,recent=new Set,freq=[new Map,new Map,new Map];
 try{for(const q of r.previous){const groups=decode(q),key=keyGroups(groups);if(practice){if(used.has(key))return{ok:false,code:'INVALID_REQUEST'};used.add(key);adjust({groups},freq);}else recent.add(key);}}
 catch{return{ok:false,code:'INVALID_REQUEST'}}
 const initialExam=practice?null:examPlan(rng,p),drawIds=practice?[]:initialExam.drawIds;
 const target=practice?TARGET_PROPER[p]:null,enabled=!practice||p>=2;
 let result=null;
 for(let attempt=0;attempt<12;attempt++){
  const slots=practice?practicePlan(rng,p):initialExam.slots;if(!slots)continue;
  result=select(rng,slots,level,caps,practice?SIGN_N[p]:null,used,recent,freq,enabled,target,true);if(result)break;
 }
 // Recent exam overlap is an effort goal, never a permission to violate
 // fixed composition or within-set uniqueness. No draw changes, no
 // practice reuse without a finite exhaustion proof.
 if(!result&&!practice&&recent.size)for(let attempt=0;attempt<5;attempt++){
  result=select(rng,initialExam.slots,level,caps,null,used,recent,freq,enabled,target,false);if(result)break;
 }
 if(!result)return{ok:false,code:'SEARCH_LIMIT_UNPROVEN'};
 const ordered=layout(rng,result,r.mode,p),start=practice?p*100:0;
 return{material:r.material,mode:r.mode,phase:r.phase,seed:r.seed,generationVersion:VERSION,problemSetId:SET,questions:ordered.map((q,i)=>question(q,start+i+1)),plan:{drawIds,fractionCount:ordered.filter(q=>q.slot.fraction).length}};
}
return Object.freeze({metadata,generate,getQuestionIdentity,getQuestionLabel});
}

/* 122103 independent product validator; formal generation book v1 §§2–6,9.
 * Reconstruct the original AST, boundaries and effective rational values
 * independently. Never call the generator, renderer, common arithmetic, or
 * material-provided identity helper for classification or validation.
 */
function make122103Validator(){
"use strict";
const ID=[[5,5,5,15,10,10,5,15,10,10,10,0,0],[4,4,4,10,9,9,5,20,13,12,10,0,0],[3,3,3,9,6,6,5,17,12,12,10,14,0],[3,3,3,7,5,4,4,15,11,10,5,20,10],[2,2,2,6,4,4,3,17,10,10,0,20,20]];
const PAREN=[[60,40,0],[50,50,0],[40,60,0],[30,60,10],[20,60,20]],TERMS=[[50,50,0,0],[40,60,0,0],[30,50,20,0],[25,45,20,10],[20,40,20,20]],FRACTIONS=[[2,3,0,0],[4,6,0,0],[4,7,4,0],[5,8,5,2],[5,10,5,5]];
const LETTER=[[100,0,0,0],[80,20,0,0],[60,20,10,10],[40,30,15,15],[30,30,20,20]],SIGNS=[[49,21,70],[45,30,75],[32,32,96],[27,36,117],[20,40,140]];
const ANSWERS=[[85,4,4,6,1],[80,5,5,8,2],[75,7,7,8,3],[75,7,7,8,3],[75,7,7,8,3]],FANS=[[1,2,2],[2,4,4],[3,6,6],[4,8,8],[5,10,10]];
const MAX_P=[2,2,2,3,3],MAX_IN=[2,2,3,3,3],MAX_N=[4,4,5,6,6],INT=[9,9,9,12,15],ANS_INT=[20,20,25,30,40],INTER=[99,99,99,99,99],GOAL_PROPER=[80,75,70,65,60];
const EP=[[4,4,0],[2,4,0],[1,4,1]],EN=[[3,5,0,0],[2,3,1,0],[1,3,1,1]],EG=[[1,2,1,1,3,0,0],[0,2,0,1,2,1,0],[0,1,0,0,3,1,1]],EF=[0,1,1],EINT=[9,9,15],EANSWER=[20,25,40],EINTER=[99,99,99],E_ST=[2,3,5];
const letters=['x','a','y','b'],phases=['early','middle','late'];
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k),record=o=>o!==null&&typeof o==='object'&&!Array.isArray(o),shape=(o,ks)=>record(o)&&Object.keys(o).length===ks.length&&ks.every(k=>own(o,k)),dense=a=>Array.isArray(a)&&Array.from({length:a.length},(_,i)=>own(a,i)).every(Boolean);
const same=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i]),count=(a,f)=>a.reduce((n,x)=>n+Number(f(x)),0),tally=(a,f,ks)=>ks.map(k=>count(a,x=>f(x)===k)),sum=a=>a.reduce((s,n)=>s+n,0);
const abs=x=>x<0n?-x:x,gcd=(x,y)=>{x=abs(x);y=abs(y);while(y){const r=x%y;x=y;y=r}return x},lcm=(x,y)=>x/gcd(x,y)*y;
const reduced=(n,d)=>{const g=gcd(n,d);return[n/g,d/g]},plus=(a,b)=>reduced(a[0]*b[1]+b[0]*a[1],a[1]*b[1]);
function require_(ok,code,detail){if(!ok)throw Object.assign(Error(detail),{code})}
const variable=(x,v)=>shape(x,['kind','name'])&&x.kind==='variable'&&x.name===v;
const additive=x=>record(x)&&x.kind==='binary'&&(x.op==='+'||x.op==='-');
function integer(x){
 require_(shape(x,['kind','digits'])&&x.kind==='integer'&&typeof x.digits==='string'&&/^[1-9][0-9]?$/.test(x.digits),'OPERAND','positive canonical nonzero integer literal required');return BigInt(x.digits);
}
function magnitude(x){
 if(record(x)&&x.kind==='fraction'){
  require_(shape(x,['kind','numerator','denominator']),'FRACTION','fraction structure');
  const n=integer(x.numerator),d=integer(x.denominator);
  require_(d>=2n,'FRACTION','fraction positive denominator ≥2');
  require_(gcd(n,d)===1n,'UNREDUCED','original fraction is not reduced');
  return[n,d];
 }
 return[integer(x),1n];
}
function atom(x,v){
 if(variable(x,v))return{kind:'M',n:1n,d:1n};
 if(record(x)&&x.kind==='binary'){
  require_(shape(x,['kind','op','left','right','multiplicationStyle'])&&x.op==='*'&&x.multiplicationStyle==='implicit'&&variable(x.right,v),'FORM','standard coefficient preceding same letter only');
  const[n,d]=magnitude(x.left);require_(n!==1n||d!==1n,'FORM','coefficient one must omit 1');return{kind:'M',n,d};
 }
 // In the original equation only a monomial can be an ungrouped member;
 // nested multi-term expressions, decimal, grouped negative node, etc. fail.
 require_(!record(x)||x.kind==='integer'||x.kind==='fraction','FORM','unapproved atom or nested parentheses');
 const[n,d]=magnitude(x);return{kind:'N',n,d};
}
function first(x){
 if(record(x)&&x.kind==='unary'){
  require_(shape(x,['kind','op','child'])&&x.op==='-','FORM','one leading negative sign only');
  return{node:x.child,sign:-1n};
 }
 return{node:x,sign:1n};
}
function chain(ast,max,read){
 // Left-associated additive chain. A right additive subtree without a group
 // is not a separate original boundary. Do not silently distribute a tree.
 const out=[];let x=ast;
 while(additive(x)){
  require_(shape(x,['kind','op','left','right'])&&out.length<max-1,'FORM','additive chain malformed or exceeds term bound');
  out.unshift(read(x.right,x.op==='-'?-1n:1n,false));x=x.left;
 }
 const head=first(x);out.unshift(read(head.node,head.sign,true));return out;
}
function readOriginal(expr,v,st){
 const groups=chain(expr,6,(node,outer)=>{
  if(record(node)&&node.kind==='group'){
   require_(shape(node,['kind','child']),'GROUP','malformed original group');
   const terms=chain(node.child,MAX_IN[st-1],(a,sign)=>{
    const t=atom(a,v);return{...t,n:t.n*sign};
   });
   require_(terms.length>=2&&terms.length<=MAX_IN[st-1],'GROUP_COUNT','multi-term group length out of range');
   require_(terms.some(t=>t.kind==='M')&&terms.some(t=>t.kind==='N'),'GROUP_TYPES','every group must contain both M and N');
   return{paren:true,outer,terms};
  }
  const t=atom(node,v);return{paren:false,outer,terms:[t]};
 });
 return groups;
}
function idOf(g){
 const n=g.filter(a=>a.paren).length,one=g.length-n,p=g[0]?.paren,s=g[0]?.outer,t=g[1]?.outer;
 if(n===1&&one===1){if(p)return s===1n?(t===1n?0:1):(t===1n?4:5);return t===1n?2:3}
 if(n===2&&one===0)return s===1n?(t===1n?6:7):(t===1n?8:9);
 if(n===1&&one>=2)return 10;if(n===2&&one>=1)return 11;if(n===3&&one===0)return 12;
 require_(false,'ID','unapproved group and singleton structure');
}
const groupId=id=>id<=2?0:id<=5?1:id===10?2:id===6?3:id<=9?4:id===11?5:6;
function keyOf(g){
 const compareTerm=(a,b)=>a[0]!==b[0]?(a[0]==='M'?-1:1):a[1]!==b[1]?a[1]-b[1]:a[2]-b[2];
 const orient=k=>{
  const boundaries=g.map(x=>x.terms.map(t=>[t.kind,Number(t.n*x.outer*k),Number(t.d)]).sort(compareTerm));
  boundaries.sort((a,b)=>{const x=JSON.stringify(a),y=JSON.stringify(b);return x<y?-1:x>y?1:0});
  return JSON.stringify(boundaries);
 };
 const a=orient(1n),b=orient(-1n);return a<b?a:b;
}
function answerClass(a,b){if(a[0]===0n&&b[0]===0n)return 4;if(b[0]===0n)return 1;if(a[0]===0n)return 2;return abs(a[0])===a[1]?3:0}
function fractionAnswer(a,b){const f=[a,b].filter(x=>x[1]>1n);return !f.length?0:f.some(x=>abs(x[0])>x[1])?2:1}
function readQ(q,number,mode,p){
 require_(record(q)&&q.type==='linear'&&q.number===number&&letters.includes(q.variable),'QUESTION','question number, type or variable invalid');
 require_(shape(q.attrs,[]),'ATTRS','unexpected or forged attrs');
 require_(mode!=='exam'||q.variable==='x','LETTER','exam x only');
 const si=mode==='practice'?p-1:E_ST[phases.indexOf(p)]-1,stage=si+1;
 const groups=readOriginal(q.expression,q.variable,stage),pg=count(groups,g=>g.paren),nt=sum(groups.map(g=>g.terms.length));
 require_(pg>=1&&pg<=MAX_P[si]&&nt>=3&&nt<=MAX_N[si],'GROUP_COUNT','bracket number or whole term count outside limits');
 const id=idOf(groups);require_(q.id===String(id),'ID','claimed id differs from original structure');
 const extent=groups.flatMap(g=>g.terms.map(t=>({...t,e:t.n*g.outer})));
 const p_signs=[],mixedFirst=[],outside=[],frequency={integer:[],numerator:[],denominator:[]};let fractionOperands=0,proper=0,isolated=0;
 for(const g of groups){
  if(g.paren){
   require_(mode!=='practice'||p!==1||g.terms[0].kind==='M','S1-LETTER-FIRST','S1 every original bracket starts with M');
   const positives=count(g.terms,t=>t.n>0n);
   const sign=positives===g.terms.length?0:positives===0?1:2;p_signs.push(sign);
   if(sign===2)mixedFirst.push(g.terms[0].n>0n?1:-1);
  }else outside.push(g.outer>0n?1:-1);
 }
 const integerCap=BigInt(mode==='practice'?INT[si]:EINT[phases.indexOf(p)]);
 const ansCap=BigInt(mode==='practice'?ANS_INT[si]:EANSWER[phases.indexOf(p)]);
 const interCap=BigInt(mode==='practice'?INTER[si]:EINTER[phases.indexOf(p)]);
 for(const t of extent){
  if(t.d===1n){require_(abs(t.n)<=integerCap,'RANGE','integer original outside phase range');frequency.integer.push(Number(abs(t.n)))}
  else{
   require_(mode!=='exam'||p!=='early','FRACTION','early exam forbids fractional originals');
   require_(abs(t.n)<=9n&&t.d<=6n,'RANGE','fraction numerator/denominator outside range');
   frequency.numerator.push(Number(abs(t.n)));frequency.denominator.push(Number(t.d));fractionOperands++;proper+=Number(abs(t.n)<t.d);
   isolated+=Number(count(extent,x=>x.kind===t.kind)<2);
  }
 }
 require_(fractionOperands<=(pg===3?1:2),'FRACTION-COUNT','at most one fractional original in three brackets, otherwise two');
 require_(!fractionOperands||isolated<fractionOperands,'FRACTION-REQUIRED','fraction-containing same-kind calculation is required');
 const answers=[];
 for(const k of ['M','N']){
  const g=extent.filter(t=>t.kind===k),value=g.reduce((a,t)=>plus(a,[t.e,t.d]),[0n,1n]);answers.push(value);
  if(g.some(t=>t.d>1n)){
   const common=g.reduce((d,t)=>lcm(d,t.d),1n);
   require_(common<=12n,'LCM','same-kind least common multiple above 12');
   const scaled=g.map(t=>t.e*(common/t.d));
   require_(scaled.every(n=>abs(n)<=interCap),'SCALED-NUMERATOR','scaled numerator above phase bound');
   require_(abs(scaled.reduce((s,n)=>s+n,0n))<=interCap,'SCALED-SUM','scaled signed sum above phase bound');
  }
  require_(value[1]===1n?abs(value[0])<=ansCap:abs(value[0])<=60n&&value[1]<=12n&&abs(value[0])<=10n*value[1],'ANSWER-RANGE','final integer or reduced fraction above phase limit');
 }
 const [m,n]=answers,ac=answerClass(m,n),fc=fractionAnswer(m,n);
 if(fractionOperands&&fc===0){
  const f=extent.filter(t=>t.d>1n);
  require_(f.length===2&&f[0].kind===f[1].kind&&plus([f[0].e,f[0].d],[f[1].e,f[1].d])[1]===1n,'FRACTION-INTEGER','integer-only answer requires two same-kind fractional terms summing to integer');
 }
 require_(ac!==4||nt>=4,'ZERO-STRUCTURE','whole-zero answer requires at least four terms');
 const eq=(a,b)=>dense(a)&&a.length===2&&a.every(Number.isSafeInteger)&&BigInt(a[0])===b[0]&&BigInt(a[1])===b[1];
 require_(shape(q.answer,['variable','coefficient','constant'])&&q.answer.variable===q.variable&&eq(q.answer.coefficient,m)&&eq(q.answer.constant,n),'ANSWER','claimed exact answer wrong or unreduced');
 const answerSigns=answers.filter(a=>a[0]!==0n).map(a=>a[0]>0n?1:-1);
 return{id,letter:q.variable,paren:pg,amount:nt,fractionOperands,proper,hasFraction:fractionOperands>0,isolated,p_signs,mixedFirst,outside,answerClass:ac,fractionAnswer:fc,answerSigns,answerPair:answers.map(a=>a.map(Number)),key:keyOf(groups),frequency};
}
function practice(rows,p,check){
 const s=p-1;
 check(same(tally(rows,r=>r.id,Array.from({length:13},(_,i)=>i)),ID[s]),'P-ID','practice ID quota');
 check(same(tally(rows,r=>r.paren,[1,2,3]),PAREN[s]),'P-PAREN','practice bracket quota');
 check(same(tally(rows,r=>r.amount,[3,4,5,6]),TERMS[s]),'P-TERMS','practice whole term quota');
 check(same(tally(rows.filter(r=>r.hasFraction),r=>r.amount,[3,4,5,6]),FRACTIONS[s]),'P-FRACTIONS','practice whole-term × fractional problem quota');
 check(same(tally(rows,r=>r.letter,letters),LETTER[s]),'P-LETTER','practice letter quota');
 check(same(tally(rows.flatMap(r=>r.p_signs),v=>v,[0,1,2]),SIGNS[s]),'P-SIGNS','practice pre-expansion bracket-sign quota');
 check(same(tally(rows,r=>r.answerClass,[0,1,2,3,4]),ANSWERS[s]),'P-ANSWER','practice exclusive answer structure quota');
 check(same(tally(rows.filter(r=>r.hasFraction),r=>r.fractionAnswer,[0,1,2]),FANS[s]),'P-FANSWER','practice fractional-problem answer quota 20:40:40');
 if(p<=2){
  const rank=id=>[0,1,2].includes(id)?0:[3,4,5].includes(id)?1:id===10?2:id===6?3:[7,8,9].includes(id)?4:99;
  const seq=rows.map(r=>rank(r.id)*2+Number(r.hasFraction));
  check(seq.every((v,i)=>!i||seq[i-1]<=v),'P-ORDER','practice base block ordering and integer before fraction');
 }
}
function exam(rows,p,check){
 const s=phases.indexOf(p);
 check(same(tally(rows,r=>groupId(r.id),[0,1,2,3,4,5,6]),EG[s]),'E-ID-GROUP','exam group quota');
 check(same(tally(rows,r=>r.paren,[1,2,3]),EP[s]),'E-PAREN','exam bracket quota');
 check(same(tally(rows,r=>r.amount,[3,4,5,6]),EN[s]),'E-TERMS','exam term quota');
 check(count(rows,r=>r.hasFraction)===EF[s],'E-FRACTIONS','exam fractional question quota');
 check(rows.every(r=>!r.hasFraction||(r.amount===4&&r.paren===2)),'E-FPLACEMENT','exam fractional question must have four terms, two brackets');
 check(rows.every(r=>r.letter==='x'),'E-LETTER','exam x only');
 check(rows.every((r,i)=>!i||rows[i-1].paren<=r.paren),'E-ORDER','exam bracket count ascending order');
}
function metrics(rows,mode,p,previous){
 const frac=sum(rows.map(r=>r.fractionOperands)),proper=sum(rows.map(r=>r.proper)),goal=mode==='practice'?GOAL_PROPER[p-1]:null;
 const freqOf=rs=>{
  const out={};let weighted=0,normalized=0;
  for(const [k,w] of [['integer',1],['numerator',1],['denominator',2]]){
   const nums=rs.flatMap(q=>q.frequency[k]),counts={};for(const n of nums)counts[n]=(counts[n]||0)+1;const ss=sum(Object.values(counts).map(n=>n*n)),normal=nums.length?ss/nums.length:0;out[k]={counts,count:nums.length,squaredSum:ss,normalized:normal};weighted+=w*ss;normalized+=w*normal;
  }
  return{axes:out,weighted,weightedNormalized:normalized};
 };
 const imbalance=x=>Math.abs(sum(x));
 const streak=a=>{let last='',current=0,max=0,adjacent=0;for(const x of a){if(x===last){current++;adjacent++}else{current=1;last=x}max=Math.max(max,current)}return{max,adjacent}};
 const prevKeys=new Set(previous.map(r=>r.key)),frequency=freqOf(rows);
 const cumulative=mode==='practice'?freqOf([...previous,...rows]):null;
 return{fractionOperands:frac,properOperands:proper,properPercent:frac?100*proper/frac:null,properGoal:goal,properDeviation:frac&&goal!==null?100*proper/frac-goal:null,properNearest:frac&&goal!==null?Math.abs(100*proper-goal*frac)<=50:null,frequency,cumulativeFrequency:cumulative,previousOverlap:count(rows,r=>prevKeys.has(r.key)),mixedFirstImbalance:imbalance(rows.flatMap(r=>r.mixedFirst)),outsideSignImbalance:imbalance(rows.flatMap(r=>r.outside)),answerSignImbalance:imbalance(rows.flatMap(r=>r.answerSigns)),idStreak:streak(rows.map(r=>String(r.id))),answerStreak:streak(rows.map(r=>JSON.stringify(r.answerPair)))};
}
function validate(r,set){
 const errors=[],check=(ok,code,detail)=>{if(!ok)errors.push({code,detail})};
 try{
  const mode=r?.mode,p=r?.phase;
  require_(record(r)&&r.material==='122103'&&typeof r.seed==='string'&&r.seed.length>0&&r.seed.length<=1024,'ENVELOPE','request identity or seed');
  require_(mode==='practice'?Number.isInteger(p)&&p>=1&&p<=5:mode==='exam'&&phases.includes(p),'ENVELOPE','mode or phase');
  const n=mode==='practice'?100:p==='early'?8:6;
  require_(r.count===n&&dense(r.previous)&&(mode==='practice'?r.previous.length===(p-1)*100:r.previous.length===0||r.previous.length===n),'HISTORY','request history count');
  require_(mode!=='practice'||r.seed===['mathlab','122103',1,p,'practice'].join(':'),'SEED','canonical product practice seed required');
  require_(record(set)&&set.material===r.material&&set.mode===mode&&set.phase===p&&set.seed===r.seed&&set.generationVersion===1&&set.problemSetId==='122103-main'&&dense(set.questions)&&set.questions.length===n,'ENVELOPE','candidate envelope');
  require_(shape(set.plan,['drawIds','fractionCount'])&&dense(set.plan.drawIds)&&Number.isSafeInteger(set.plan.fractionCount),'PLAN','candidate plan shape');
  if(mode==='practice')require_(set.plan.drawIds.length===0&&set.plan.fractionCount===sum(FRACTIONS[p-1]),'PLAN','practice plan quota');
  else{
   const eg=EG[phases.indexOf(p)],expected=eg.flatMap((c,i)=>Array(c).fill(i));
   require_(set.plan.drawIds.every(x=>Number.isSafeInteger(x)&&x>=0&&x<=12)&&same(set.plan.drawIds.map(groupId),expected)&&set.plan.fractionCount===EF[phases.indexOf(p)],'PLAN','exam draw sequence and fraction quota');
  }
  const parse=(qs,offset,ph)=>{const rows=qs.map((q,i)=>{try{return readQ(q,offset+i+1,mode,ph)}catch(e){check(false,e.code||'QUESTION',String(offset+i+1)+': '+e.message);return null}});return rows.includes(null)?null:rows};
  const keys=new Set(),old=[],curr=parse(set.questions,mode==='practice'?(p-1)*100:0,p);
  const dedup=(rows,h,code)=>{for(const x of rows){check(!h.has(x.key),code,'duplicate mathematical boundary key; no unproved reuse');h.add(x.key)}};
  if(mode==='practice'){
   for(let s=1;s<p;s++){const a=parse(r.previous.slice((s-1)*100,s*100),(s-1)*100,s);if(a){practice(a,s,check);dedup(a,keys,'P-DUP');old.push(...a)}}
   if(curr){practice(curr,p,check);dedup(curr,keys,'P-DUP')}
  }else{
   if(r.previous.length){const a=parse(r.previous,0,p);if(a){exam(a,p,check);dedup(a,keys,'E-HISTORY-DUP');old.push(...a)}}
   if(curr){exam(curr,p,check);dedup(curr,new Set(),'E-DUP');check(same(set.plan.drawIds.slice().sort((a,b)=>a-b),curr.map(r=>r.id).sort((a,b)=>a-b)),'PLAN-DRAW','declared draw IDs differ from original AST')}
  }
  if(curr)check(count(curr,r=>r.hasFraction)===set.plan.fractionCount,'PLAN-FRACTIONS','declared fraction count differs from original AST');
  return{ok:errors.length===0,errors,metrics:curr?metrics(curr,mode,p,old):{}};
 }catch(e){check(false,e.code||'ENVELOPE',e.message);return{ok:false,errors}}
}
return Object.freeze({validate});
}

/* 122103 material-local judgment, formal problem generation book §§7.1–7.4,8.
 * Uses the common raw AST and exact arithmetic. No storage/DOM or grading side effects. */
function make122103Judgment(linear){
 'use strict';
 const abs=n=>n<0n?-n:n,gcd=(a,b)=>{a=abs(a);b=abs(b);while(b)[a,b]=[b,a%b];return a;};
 const rat=(n,d=1n)=>{if(!d)throw Error('zero divisor');if(d<0n){n=-n;d=-d;}const g=gcd(n,d);return[n/g,d/g];};
 const plus=(a,b)=>rat(a[0]*b[1]+b[0]*a[1],a[1]*b[1]);
 const sum=xs=>xs.reduce(plus,[0n,1n]);
 const timesSign=(r,s)=>[r[0]*s,r[1]],same=(a,b)=>a[0]===b[0]&&a[1]===b[1],rkey=r=>r.join('/');
 const multiset=(a,b)=>a.length===b.length&&a.map(rkey).sort().join(',')===b.map(rkey).sort().join(',');
 const digits=x=>x?.kind==='integer'&&/^(?:0|[1-9][0-9]*)$/.test(x.digits),num=x=>digits(x)?BigInt(x.digits):null;
 const unary=x=>x?.kind==='unary'&&['+','-'].includes(x.op);
 const implicit=x=>x?.kind==='binary'&&x.op==='*'&&x.multiplicationStyle==='implicit';
 const variable=(x,v)=>x?.kind==='variable'&&x.name===v;
 const top=x=>x?.kind==='binary'&&['+','-'].includes(x.op)?[...top(x.left),{raw:x.right,op:x.op}]:[{raw:x,op:null}];
 const signed=(x,allowPlus=false)=>{
  if(digits(x))return num(x);
  if(unary(x)&&(x.op==='-'||allowPlus)&&digits(x.child))return num(x.child)*(x.op==='-'?-1n:1n);
  return null;
 };
 const distinct=xs=>new Set(xs.map(x=>String(x[1]))).size>1;
 const lcm=xs=>xs.reduce((a,x)=>a*x[1]/gcd(a,x[1]),1n);
 const vals=(parts,k)=>parts.filter(t=>t.kind===k).map(t=>t.value);
 const separated=parts=>parts.reduce((a,t,i)=>a+(i>0&&parts[i-1].kind!==t.kind?1:0),0)<=1;
 const charRat=(r,v='')=>r[0]===0n?'0':(r[0]<0n?'-':'')+(r[1]===1n?(v&&abs(r[0])===1n?'':String(abs(r[0]))):'('+abs(r[0])+')/('+r[1]+')')+v;
 const combine=items=>items.map((s,i)=>i&&!s.startsWith('-')?'+'+s:s).join('');
 // Parse one scalar atom while retaining the *spelled* numerator and denominator,
 // zero/one, wrapping and sign location. Nothing is inferred from display labels.
 function scalarAtom(x,{origin=false,allowNegative=true}={}){
  let sign=1n,outerNegative=false,wrapped=false,plusSign=false;
  while(x?.kind==='group'||unary(x)){
   if(x.kind==='group'){if(!origin)return null;wrapped=true;}
   else{
    if(x.op==='+'&&!origin)return null;
    if(!allowNegative&&!origin)return null;
    if(outerNegative&&!origin)return null;
    if(x.op==='-'){sign=-sign;outerNegative=true;}else plusSign=true;
   }
   x=x.child;
  }
  if(digits(x))return{value:rat(sign*num(x)),raw:[sign*num(x),1n],fraction:false,external:outerNegative,wrapped,plusSign,internalSign:false};
  if(x?.kind!=='fraction')return null;
  const n=signed(x.numerator,origin),d=signed(x.denominator,origin);
  if(n===null||d===null||d<=0n&&!origin||d===0n)return null;
  return{value:rat(sign*n,d),raw:[sign*n,d],fraction:true,external:outerNegative,wrapped,plusSign,internalSign:n<0n||d<0n||x.numerator.kind==='unary'||x.denominator.kind==='unary',numeratorNegative:n<0n};
 }
 function rawOriginAtom(x,v){
  let sign=1n,irregular=false;
  while(x?.kind==='group'||unary(x)){
   if(x.kind==='group'||x.op==='+')irregular=true;
   if(x.kind==='unary'&&x.op==='-')sign=-sign;
   x=x.child;
  }
  let kind='N',scalar;
  if(variable(x,v)){kind='M';scalar={value:[1n,1n],wrapped:false,internalSign:false,plusSign:false};}
  else if(implicit(x)&&variable(x.right,v)){kind='M';scalar=scalarAtom(x.left,{origin:true});}
  else scalar=scalarAtom(x,{origin:true});
  if(!scalar)return null;
  return{kind,value:timesSign(scalar.value,sign),irregular:irregular||scalar.wrapped||scalar.internalSign||scalar.plusSign};
 }
 // Flatten outer additive parentheses, including a leading negative and
 // subtraction of a bracketed group, while preserving every original term's
 // position and effective sign. The duplicate key is deliberately not used.
 function original(q){
  const out=[];
  function visit(node,sign){
   if(node?.kind==='binary'&&['+','-'].includes(node.op)){
    visit(node.left,sign);visit(node.right,sign*(node.op==='-'?-1n:1n));return;
   }
   if(node?.kind==='group'){visit(node.child,sign);return;}
   if(unary(node)){visit(node.child,sign*(node.op==='-'?-1n:1n));return;}
   const t=rawOriginAtom(node,q.variable);
   if(!t||!t.value[0])throw Error('non-122103 source term');
   out.push({kind:t.kind,value:timesSign(t.value,sign)});
  }
  visit(q.expression,1n);
  return out;
 }
 const needReorder=parts=>!separated(parts);
 // Expanded form must be fully unbracketed, with original effective
 // signs, values and term order. Fraction syntax is the raw UI structure,
 // not the slash in explanatory mathematical notation.
 function expansion(parts,orig,ordered=true){
  if(!parts||parts.length!==orig.length||parts.some(t=>t.style!=='atom'||t.atoms[0].internalSign||!t.value[0]))return false;
  if(ordered)return parts.every((t,i)=>t.kind===orig[i].kind&&sameRaw(t.atoms[0],orig[i].value));
  return ['M','N'].every(k=>unchangedOperands(parts.filter(t=>t.kind===k).map(t=>t.atoms[0]),vals(orig,k)));
 }
 function mandatoryExpansion(ctx){return ctx.mode==='practice'&&(ctx.roundNumber===1||ctx.roundNumber===2);}
 function expansionAccepted(ctx,orig){
  if((ctx.reachedStage||0)<1)return false;
  return (ctx.acceptedSteps||[]).some(text=>{try{return expansion(partsFor(linear.parseInput(text,ctx.question.variable),ctx.question.variable),orig);}catch{return false;}});
 }
 const need3=parts=>['M','N'].some(k=>{const a=vals(parts,k);return a.length>1&&distinct(a);});
 // Split a signed integer or fraction into actual scalar sum operands.
 function additiveScalars(x){
  const pieces=top(x);if(pieces.length<2)return null;
  const out=[];
  for(let i=0;i<pieces.length;i++){
   const {raw,op}=pieces[i],t=scalarAtom(raw,{allowNegative:i===0});
   if(!t||t.value[0]===0n)return null;
   out.push({...t,value:timesSign(t.value,op==='-'?-1n:1n),raw:timesSign(t.raw,op==='-'?-1n:1n)});
  }
  return out;
 }
 function numeratorTerms(x){
  const pieces=top(x);if(pieces.length<2)return null;
  const out=[];
  for(let i=0;i<pieces.length;i++){
   const n=signed(pieces[i].raw);if(n===null||n===0n||i>0&&pieces[i].raw.kind==='unary')return null;
   out.push(n*(pieces[i].op==='-'?-1n:1n));
  }
  return out;
 }
 function scalarComponent(x,allowNegative){
  let sign=1n,negative=false;
  if(x?.kind==='unary'&&x.op==='-'){
   if(!allowNegative)return null;sign=-1n;negative=true;x=x.child;
  }
  // A group of original/converted scalar coefficients, not arbitrary algebra.
  if(x?.kind==='group'){
   const items=additiveScalars(x.child);if(!items)return null;
   const scalars=items.map(t=>({...t,value:timesSign(t.value,sign),raw:timesSign(t.raw,sign)}));
   return{style:'group',atoms:scalars,value:sum(scalars.map(t=>t.value))};
  }
  if(x?.kind==='fraction'){
   const d=num(x.denominator),ns=numeratorTerms(x.numerator);
   if(ns&&d!==null&&d>0n){
    const atoms=ns.map(n=>({raw:[sign*n,d],value:rat(sign*n,d),fraction:true,internalSign:n<0n}));
    return{style:'numerator',atoms,value:sum(atoms.map(t=>t.value))};
   }
  }
  const atom=scalarAtom(x,{allowNegative:false});
  if(!atom)return null;
  return{style:'atom',atoms:[{...atom,raw:timesSign(atom.raw,sign),value:timesSign(atom.value,sign),external:negative}],value:timesSign(atom.value,sign)};
 }
 function part(raw,v,first){
  let kind='N',c;
  if(variable(raw,v))return{kind:'M',style:'atom',atoms:[{raw:[1n,1n],value:[1n,1n],fraction:false,internalSign:false,external:false}],value:[1n,1n],explicitOne:false};
  if(first&&raw?.kind==='unary'&&raw.op==='-'&&variable(raw.child,v))return{kind:'M',style:'atom',atoms:[{raw:[-1n,1n],value:[-1n,1n],fraction:false,internalSign:false,external:true}],value:[-1n,1n],explicitOne:false};
  if(implicit(raw)&&variable(raw.right,v)){kind='M';c=scalarComponent(raw.left,first);}
  else if(first&&raw?.kind==='unary'&&raw.op==='-'&&implicit(raw.child)&&variable(raw.child.right,v)){
   kind='M';c=scalarComponent({kind:'unary',op:'-',child:raw.child.left},true);
  }else c=scalarComponent(raw,first);
  if(!c)return null;
  return{kind,...c,explicitOne:kind==='M'&&c.style==='atom'&&!c.atoms[0].fraction&&abs(c.value[0])===1n};
 }
 function partsFor(e,v){
  const out=[],pieces=top(e);
  for(let i=0;i<pieces.length;i++){
   const {raw,op}=pieces[i],t=part(raw,v,i===0);if(!t)return null;
   const s=op==='-'?-1n:1n;
   out.push({...t,value:timesSign(t.value,s),atoms:t.atoms.map(a=>({...a,value:timesSign(a.value,s),raw:timesSign(a.raw,s)}))});
  }
  return out;
 }
 const sameRaw=(t,r)=>t.raw[0]===r[0]&&t.raw[1]===r[1]&&t.fraction===(r[1]!==1n);
 function validCommon(d,source){return d>0n&&d===lcm(source);}
 function unchangedOperands(atoms,source){
  if(atoms.length!==source.length)return false;
  const raw=atoms.map(x=>x.raw.join('/')+':'+x.fraction).sort();
  return raw.join(',')===source.map(x=>x.join('/')+':'+(x[1]!==1n)).sort().join(',');
 }
 // Full group must represent the exact original signed operands and a
 // single positive common denominator. Stage12: only LCM constitutes progress.
 // A genuine conversion with a larger common multiple is pending, not a miss.
 // Artificial expansion of an already-common or all-integer group is not
 // a new conversion; the normal format/nonProgress rules still apply.
 function convertedOperands(atoms,source){
  if(atoms.length!==source.length||source.length<2||!source.some(r=>r[1]>1n)||!multiset(atoms.map(x=>x.value),source))return false;
  const d=atoms[0].raw[1];return atoms.every(x=>x.fraction&&x.raw[1]===d)&&validCommon(d,source);
 }
 function nonLCMGroup(items,source){
  if(!distinct(source)||source.length<2||!source.some(r=>r[1]>1n)||!items.length)return false;
  const complete=items.length===1&&['group','numerator'].includes(items[0].style)||
   items.length===source.length&&items.every(t=>t.style==='atom');
  if(!complete)return false;
  const atoms=items.flatMap(t=>t.atoms),d=atoms[0]?.raw[1];
  return atoms.length===source.length&&d>lcm(source)&&
   atoms.every(x=>x.fraction&&x.raw[1]===d)&&
   multiset(atoms.map(x=>x.value),source)&&source.every(r=>d%r[1]===0n);
 }
 function compatibleComputed(atom,source){
  if(!same(atom.value,sum(source)))return false;
  if(source.length===1)return sameRaw(atom,source[0]);
  if(!atom.fraction)return atom.value[1]===1n;
  // Actual numerator calculation and subsequent reduction are preserved:
  // the denominator is the LCM or a divisor of it, not an arbitrary
  // expansion of a computed total or an all-integer group.
  return source.some(r=>r[1]>1n)&&atom.raw[1]>0n&&lcm(source)%atom.raw[1]===0n;
 }
 // Independently map the input to source terms and approved transformations.
 // At most four source terms, so a complete finite partition is inexpensive.
 function groupProof(items,source,priorDenominator=null){
  if(!items.length)return source.length===0?0:source.length>=2&&sum(source)[0]===0n?5:null;
  if(!source.length||items.length>source.length)return null;
  function go(i,remaining,highest){
   if(i===items.length)return remaining.length?null:highest;
   const t=items[i];let best=null;
   for(let mask=1;mask<(1<<remaining.length);mask++){
    const sub=[],rest=[];remaining.forEach((x,j)=>(mask>>j&1?sub:rest).push(x));
    let stage=null;
    if(t.style==='group'){
     if(sub.length>=2&&sub.length===source.length&&unchangedOperands(t.atoms,sub))stage=3;
     if(sub.length===source.length&&convertedOperands(t.atoms,sub)&&!unchangedOperands(t.atoms,sub))stage=4;
    }else if(t.style==='numerator'){
     if(sub.length===source.length&&convertedOperands(t.atoms,sub))stage=4;
    }else if(sub.length===1&&sameRaw(t.atoms[0],sub[0]))stage=0;
    else if(sub.length>1&&sub.length===source.length&&compatibleComputed(t.atoms[0],sub)&&
        (!priorDenominator||priorDenominator%t.atoms[0].raw[1]===0n))stage=5;
    if(stage===null)continue;
    const candidate=go(i+1,rest,Math.max(stage,highest));
    if(candidate!==null&&(best===null||candidate>best))best=candidate;
   }
   return best;
  }
  return go(0,source,0);
 }
 function allConverted(items,source){
  // Ungrouped converted fractions are a formally allowed stage3 form.
  if(items.length!==source.length||!items.every(t=>t.style==='atom'))return false;
  const atoms=items.map(t=>t.atoms[0]);
  return convertedOperands(atoms,source)&&!unchangedOperands(atoms,source);
 }
 function priorCommon(parts,k,ctx){
  const a=vals(parts,k),last=ctx.acceptedSteps?.at(-1);
  if(last)try{
   const prev=partsFor(linear.parseInput(last,ctx.question.variable),ctx.question.variable)?.filter(t=>t.kind===k);
   const atoms=prev?.flatMap(t=>t.atoms)||[];if(convertedOperands(atoms,a))return atoms[0].raw[1];
  }catch{/* canonical fallback */}
  return null;
 }
 const denominatorFor=(parts,k,ctx)=>priorCommon(parts,k,ctx)??lcm(vals(parts,k));
 function need4(parts,ctx){
  return ['M','N'].some(k=>{const a=vals(parts,k);if(a.length<2)return false;const d=denominatorFor(parts,k,ctx),v=sum(a);return d>1n&&(v[1]!==d||v[0]===0n);});
 }
 function nextNeeded(ctx,orig=original(ctx.question)){
  const reached=ctx.reachedStage||0;
  if(reached<1)return 1;
  if(reached<2&&needReorder(orig))return 2;
  if(reached<3)return 3;
  if(reached<4&&need3(orig))return 4;
  if(reached<5&&need4(orig,ctx))return 5;
  return 'final';
 }
 function finalFormat(q,expr,p,ctx,orig){
  if(!p.length||p.some(t=>t.style!=='atom'))return false;
  const m=p.filter(t=>t.kind==='M'),n=p.filter(t=>t.kind==='N'),a=q.answer.coefficient,b=q.answer.constant;
  if(a[0]===0&&b[0]===0)return p.length===1&&p[0].kind==='N'&&expr.kind==='integer'&&expr.digits==='0';
  if(m.length!==(a[0]?1:0)||n.length!==(b[0]?1:0))return false;
  if(p.some(t=>!t.value[0]||t.explicitOne||t.atoms[0].internalSign||
      t.atoms[0].fraction&&(t.atoms[0].raw[1]===1n||!same(t.atoms[0].raw,t.value))))return false;
  let prior=orig;const last=ctx.acceptedSteps?.at(-1);
  if(last)try{prior=partsFor(linear.parseInput(last,q.variable),q.variable)||orig;}catch{/* guarded context */}
  return m.length===0||n.length===0||p[0].kind==='M'||prior[0].kind==='N';
 }
 function shape(ctx){
  const q=ctx.question,orig=original(q);let expr,value,p;
  try{expr=linear.parseInput(ctx.input,q.variable);value=linear.evaluateExact(expr,q.variable);p=partsFor(expr,q.variable);}
  catch{return{status:'format',stage:nextNeeded(ctx,orig)};}
  const equal=same(value.coefficient,q.answer.coefficient.map(BigInt))&&same(value.constant,q.answer.constant.map(BigInt));
  if(!p)return{status:equal?'format':'math',stage:nextNeeded(ctx,orig)};
  const m=p.filter(t=>t.kind==='M'),n=p.filter(t=>t.kind==='N'),finalLike=p.every(t=>t.style==='atom')&&m.length<=1&&n.length<=1;
  const guessed=finalLike?'final':p.some(t=>t.style==='numerator')?4:p.some(t=>t.style==='group')?3:p.length<orig.length?5:1;
  if(!equal)return{status:'math',stage:guessed};
  if(finalLike&&finalFormat(q,expr,p,ctx,orig))return{status:'final',stage:6};
  // A complete but forbidden final spelling is never accepted as progress
  // except a genuine unreduced numerator result, specifically stage4.
  if(finalLike&&p.every(t=>same(t.atoms[0].raw,t.value)))return{status:'format',stage:'final'};
  if(finalLike&&p.some(t=>t.atoms[0].fraction&&t.atoms[0].raw[1]===1n&&!t.value[0]))return{status:'format',stage:'final'};
  const levels=[],pendingGroups=[],computed=[];
  for(const [k,items] of [['M',m],['N',n]]){
   const source=vals(orig,k);
   let level=groupProof(items,source,priorCommon(orig,k,ctx));
   if(allConverted(items,source))level=Math.max(level??0,4);
   if(level===null&&nonLCMGroup(items,source)){pendingGroups.push(k);level=4;}
   if(level===null)return{status:'format',stage:guessed};
   levels.push(level);
   computed.push(level===5?(items.length===0?{omitted:true}:
    items.length===1&&items[0].style==='atom'?{den:items[0].atoms[0].raw[1],fraction:items[0].atoms[0].fraction,explicitOne:items[0].explicitOne}:null):null);
  }
  const stage=Math.max(...levels);
  if(pendingGroups.length)return{status:'nonLCM',stage,levels,pendingGroups,computed};
  if(stage===0){
   if(expansion(p,orig,true))return{status:'step',stage:1};
   if(expansion(p,orig,false)&&needReorder(orig)&&separated(p))return{status:'step',stage:2};
   return{status:'format',stage:1};
  }
  return{status:'step',stage,levels,computed};
 }
 // Track same-stage reduction progress as well as coarse group stages:
 // a denominator already reduced, an integer already normalized, or a
 // cancelled group already omitted may not regress just because the other
 // group advances in the same submission.
 function sameStageDirection(prev,next){
  if(!prev||!next)return 0;
  if(prev.omitted)return next.omitted?0:-1;
  if(next.omitted)return 1;
  if(next.den!==prev.den)return prev.den%next.den===0n?1:-1;
  if(!prev.fraction&&next.fraction||!prev.explicitOne&&next.explicitOne)return -1;
  if(prev.fraction&&!next.fraction||prev.explicitOne&&!next.explicitOne)return 1;
  return 0;
 }
 // Build a whole-expression model of just the requested group(s); the
 // other group is copied from the last accepted input with sign intact.
 // With no prior accepted input, use its exact original signed operands.
 function pendingModel(ctx,target){
  const q=ctx.question,v=q.variable,orig=original(q),groups=String(target||'');
  let other={M:[],N:[]};
  const last=ctx.acceptedSteps?.at(-1);
  if(last)try{
   const pieces=top(linear.parseInput(last,v));
   for(let i=0;i<pieces.length;i++){
    const {raw,op}=pieces[i],t=part(raw,v,i===0);if(!t)return null;
    // linear.label preserves raw operators and structure. For binary minus
    // use the sign separately rather than double-negating it.
    let txt=linear.label(raw);
    if(op==='-')txt='-'+txt;
    other[t.kind].push(txt);
   }
  }catch{return null;}
  else for(const k of ['M','N'])other[k]=vals(orig,k).map(r=>charRat(r,k==='M'?v:''));
  const out=[];
  for(const k of ['M','N']){
   const a=vals(orig,k),letter=k==='M'?v:'';
   if(!groups.includes(k)){out.push(...other[k]);continue;}
   if(a.length<2||!distinct(a))return null;
   const d=lcm(a);
   const numerator=combine(a.map(r=>String(r[0]*(d/r[1]))));
   out.push('('+numerator+')/('+d+')'+letter);
  }
  return combine(out)||null;
 }
 function judgeInput(ctx){
  if(typeof ctx.input!=='string'||!ctx.input.trim())return{result:'ignored',stage:null,reason:'empty'};
  const q=ctx.question;if(q.type!=='linear'||!['x','a','y','b'].includes(q.variable)||!linear.validateQuestion(q))return{result:'incorrect',stage:null,reason:'invalidQuestion'};
  const f=shape(ctx),reached=ctx.reachedStage||0,force=ctx.mode==='practice'?ctx.forceTarget:null,required=mandatoryExpansion(ctx)&&!expansionAccepted(ctx,original(q));
  const wrong=reason=>({result:'incorrect',stage:null,reason}),pending=(reason='requiredStep')=>({result:'pending',stage:null,reason});
  if(f.status==='format')return wrong('format');if(f.status==='math')return wrong('mathMismatch');
  const groups=ctx.mode==='practice'&&ctx.pendingSupportRequired===true?String(ctx.pendingSupportTarget||''):'';
  if(f.status==='step'||f.status==='nonLCM'){
   if(required&&f.stage>1)return pending();
   if(force==='final'||f.stage<reached)return wrong('nonProgress');
   // The latest accepted whole-expression input is authoritative; a group
   // can catch up at an equal named stage but never lose prior work.
   let caughtUp=false,previousLevels=null;
   const last=ctx.acceptedSteps?.at(-1);
   if(last&&f.levels){
    const previous=shape({...ctx,input:last,acceptedSteps:ctx.acceptedSteps.slice(0,-1)});
    if(previous.levels){
     previousLevels=previous.levels.map((level,i)=>previous.pendingGroups?.includes(['M','N'][i])?4-1:level);
     if(f.levels.some((level,i)=>level<previousLevels[i]))return wrong('nonProgress');
     const sameStage=f.levels.map((level,i)=>level===previousLevels[i]?sameStageDirection(previous.computed?.[i],f.computed?.[i]):0);
     if(sameStage.includes(-1))return wrong('nonProgress');
     caughtUp=f.levels.some((level,i)=>level>previousLevels[i])||sameStage.includes(1);
     if(f.pendingGroups?.some(k=>previousLevels[['M','N'].indexOf(k)]>=4))return wrong('nonProgress');
    }
   }
   if(f.status==='nonLCM'){
    // Earlier forced/mandatory stage takes precedence over new support.
    if(Number.isInteger(force)&&force<4)return pending();
    return pending('nonLeastCommonDenominator');
   }
   if(f.stage===reached&&!caughtUp)return wrong('nonProgress');
   let result={result:'intermediate',stage:f.stage};
   // An explicit required stage in a newly progressing group remains
   // acceptable even if the other group already demonstrates a later step.
   if(Number.isInteger(force)&&f.stage>force){
    if(!f.levels?.some((level,i)=>level===force&&(!previousLevels||previousLevels[i]<level)))return pending();
    result.answerStage=force;
   }
   if(ctx.mode==='practice'&&ctx.pendingSupportRequired===true){
    if(!groups)return pending();
    const indexes=['M','N'],done=[],remaining=[];
    for(const k of groups){
     const i=indexes.indexOf(k);if(i<0)return pending();
     const level=f.levels?.[i]??0;
     if(level>4)return pending(); // do not skip the requested conversion
     if(level===4)done.push(k);else remaining.push(k);
    }
    if(done.length){
     if(!remaining.length)result.pendingSupportAccepted=true;
     else{
      const target=remaining.join('');
      const nextModel=pendingModel({...ctx,acceptedSteps:[...(ctx.acceptedSteps||[]),ctx.input]},target);
      if(!nextModel)return pending();
      result.pendingSupportRemaining=target;
      result.pendingSupportRemainingModel=nextModel;
     }
    }
   }
   return result;
  }
  if(required||Number.isInteger(force)&&reached<force||ctx.mode==='practice'&&ctx.pendingSupportRequired===true)return pending();
  return{result:'correct',stage:6};
 }
 function getPendingSupport(ctx){
  if(ctx.mode!=='practice'||ctx.pendingSupportReason!=='nonLeastCommonDenominator'||ctx.forceTarget==='final'||
   Number.isInteger(ctx.forceTarget)&&ctx.forceTarget<4)return null;
  const f=shape(ctx);
  if(f.status!=='nonLCM'||mandatoryExpansion(ctx)&&!expansionAccepted(ctx,original(ctx.question)))return null;
  // The shared attempt invokes this provider only after a nonLCM verdict.
  // Keep it a pure presentation lookup rather than recursively judging.
  const last=ctx.acceptedSteps?.at(-1);
  if(last){const prev=shape({...ctx,input:last,acceptedSteps:ctx.acceptedSteps.slice(0,-1)});
   if(prev.levels&&(f.levels.some((level,i)=>level<prev.levels[i]||
      level===prev.levels[i]&&sameStageDirection(prev.computed?.[i],f.computed?.[i])<0)||
      f.pendingGroups.some(k=>prev.levels[['M','N'].indexOf(k)]>=4)))return null;
  }
  const target=f.pendingGroups.join(''),q=ctx.question,orig=original(q),model=pendingModel(ctx,target);
  if(!model)return null;
  const labels=f.pendingGroups.map(k=>{
   const ds=[...new Set(vals(orig,k).map(r=>r[1].toString()))];
   return (k==='M'?'文字項':'定数項')+'の分母'+ds.join('・');
  });
  return {reason:'nonLeastCommonDenominator',target,stage:4,model,hint:labels.join('、')+'の最小公倍数をそれぞれ考えよう。'};
 }
 function finalLabel(q){
  const a=q.answer.coefficient.map(BigInt),b=q.answer.constant.map(BigInt);
  return combine([a[0]?charRat(a,q.variable):'',b[0]?charRat(b):''].filter(Boolean))||'0';
 }
 function signedScalars(xs){return combine(xs.map(r=>charRat(r)));}
 function model(ctx,target){
  const q=ctx.question,orig=original(q),v=q.variable;
  if(target===1)return combine(orig.map(t=>charRat(t.value,t.kind==='M'?v:'')));
  if(target===2)return combine(['M','N'].flatMap(k=>vals(orig,k).map(r=>charRat(r,k==='M'?v:''))));
  if(target==='final')return finalLabel(q);
  return combine(['M','N'].flatMap(k=>{
   const a=vals(orig,k),letter=k==='M'?v:'';
   if(!a.length)return[];
   if(a.length===1)return[charRat(a[0],letter)];
   if(target===3)return['('+signedScalars(a)+')'+letter];
   let d=lcm(a);
   if(target===4){
    if(d===1n)return['('+signedScalars(a)+')'+letter];
    return['('+combine(a.map(r=>String(r[0]*(d/r[1]))))+')/('+d+')'+letter];
   }
   d=denominatorFor(orig,k,ctx);
   const n=a.reduce((x,r)=>x+r[0]*(d/r[1]),0n);
   if(d===1n)return n===0n?[]:[charRat([n,1n],letter)];
   // Keep unreduced numerator and denominator as a genuine stage4 witness.
   return[(n<0n?'-':'')+'('+abs(n)+')/('+d+')'+letter];
  }));
 }
 function hint(stage){
  return ({1:'かっこの前の＋では中の符号はそのまま、−ではすべての項の符号を変えよう。元の項の順も確認しよう。',2:'同類項を集めよう。項の符号も一緒に移動しよう。',3:'文字項の係数と定数項をそれぞれまとめよう。',4:'整数は分数に直し、分母の最小公倍数を考えて通分しよう。',5:'共通の分母はそのままにして、分子を計算しよう。',final:'分子・分母に共通する約数がないか確認し、標準の形に整理しよう。'})[stage]||'式を整理しよう。';
 }
 return Object.freeze({judgeInput,getPendingSupport,
  getInitialStage(ctx){return 0;},
  getIncorrectStage(ctx){if(ctx.forceTarget!=null)return ctx.forceTarget;if(ctx.mode==='practice'&&ctx.pendingSupportRequired===true)return 4;const f=shape(ctx);return f.stage==='final'?'final':typeof f.stage==='number'&&f.stage>(ctx.reachedStage||0)?f.stage:nextNeeded(ctx);},
  getForcedStage(ctx){return ctx.mode==='exam'?'final':mandatoryExpansion(ctx)&&!expansionAccepted(ctx,original(ctx.question))?1:ctx.pendingSupportRequired===true?4:nextNeeded(ctx);},
  getNormalHint(ctx){return ctx.mode==='exam'||!ctx.materialIncorrectCount?null:hint(nextNeeded(ctx));},
  getForcedHint(ctx){return ctx.mode==='exam'||ctx.forceTarget==null?null:hint(ctx.forceTarget);},
  getOperationHint(ctx){return ctx.mode==='exam'?null:'途中式または答えを入力しよう。';},
  getForcedModel(ctx){return ctx.mode==='exam'||ctx.forceTarget==null?null:ctx.pendingSupportRequired===true&&ctx.forceTarget===4?pendingModel(ctx,ctx.pendingSupportTarget):model(ctx,ctx.forceTarget);}
 });
}
if(typeof module==='object'&&module.exports)module.exports=make122103Judgment;

const gen=make122103Generator(engine,linear);
const validation=make122103Validator();
const judgment=make122103Judgment(linear);
const adapter=Object.freeze({...gen,...validation,...judgment});
if(!engine.metadataValid(adapter.metadata))throw new Error("122103 invalid metadata");
if(typeof module==="object"&&module.exports)module.exports=adapter;else root.MathLabMaterial=adapter;
})(globalThis);
