(function(root){
'use strict';
// ---- 1. 教材設定・識別情報 ----
const MATERIAL_ID='112101', GENERATION_VERSION=4, PROBLEM_SET_ID='112101-main';
const metadata={maxInputNodes:10,
 materialId:MATERIAL_ID,materialName:'加法',generationVersion:GENERATION_VERSION,problemSetId:PROBLEM_SET_ID,
 learningStageEnd:2,learningClearRate:0.8,prerequisiteMaterials:[],
 allowedInputKeys:['0','1','2','3','4','5','6','7','8','9','+','-','(',')','left','right'],
 supportsExam:true,supportsStageNavigation:true,
 examConfig:{phases:['early','late'],questionCount:10,rowTimeSeconds:20,totalTimeSeconds:300,lpLimit:5,tpLimit:3,rowTimeoutMode:'cumulative',transitions:[{phase:'late',completedStage:2,cumulativeStars:200}]}
};
const freezeMetadata=x=>{if(x&&typeof x==='object'){Object.values(x).forEach(freezeMetadata);Object.freeze(x)}return x};
freezeMetadata(metadata);

// ---- 2. 演習問題生成（共通候補・選定・配置） ----
const generatorAPI=(()=>{
const classes=['PPP','PNP','PNN','PNZ','NPP','NPN','NPZ','NNN'];
const signs=['PP','PN','NP','NN'],B='basic',S='simplified';
const sign=n=>n>0?'P':n<0?'N':'Z';
const mathClass=(a,b)=>sign(a)+sign(b)+sign(a+b);
const repeat=(x,n)=>Array.from({length:n},()=>x),count=(m,k)=>m.get(k)||0,bump=(m,k)=>m.set(k,count(m,k)+1);
const key=(a,b)=>a<=b?`${a},${b}`:`${b},${a}`;
const lex=(a,b)=>{for(let i=0;i<Math.min(a.length,b.length);i++)if(a[i]!==b[i])return a[i]-b[i];return a.length-b.length;};
const choose=(r,a)=>a[Math.floor(r()*a.length)];
function shuffle(r,a){for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a}
const engine=()=>root.MathLABEngine??(typeof module==='object'&&module.exports?require('./mathlab_engine.js'):null);
const seeded=(r,purpose)=>engine().rngFor([r.seed,'int2','+',r.mode,r.phase,purpose].join('|'));
// Signed integers ascending; same-sign canonical orientation only for S3–5.
const cache=new Map();
function pools(hi,exam=false,canonical=false){
 const ck=[hi,exam,canonical].join('|');if(cache.has(ck))return cache.get(ck);
 const out=Object.create(null),nums=Array.from({length:2*hi+1},(_,i)=>i-hi).filter(n=>n!==0);
 for(const a of nums)for(const b of nums){
  if(exam&&Math.abs(a)>9&&Math.abs(b)>9)continue;
  if(canonical&&(a>0)===(b>0)&&Math.abs(a)<Math.abs(b))continue;
  (out[mathClass(a,b)]??=[]).push([a,b,a+b,key(a,b)]);
 }
 cache.set(ck,out);return out;
}
function zeroSeparated(previous,subset,r){
 let best=null,min=Infinity;
 for(let i=0;i<128;i++){
  shuffle(r,subset);const seq=[previous.at(-1),...subset];
  const score=seq.reduce((n,x,j)=>n+Number(j>0&&x[0].endsWith('Z')&&seq[j-1][0].endsWith('Z')),0);
  if(score<min){best=[...subset];min=score;}if(!min)break;
 }
 return best;
}
function practicePlan(stage,r){
 if(stage===1){
  const slots=['PPP','NNN','PNP','PNN','PNZ','NPP','NPN','NPZ'].flatMap(c=>repeat([c,B],5));
  for(const [c,n] of [['PPP',2],['NNN',3],['PNP',2],['NPP',3],['PNN',3],['NPN',2]])slots.push(...repeat([c,B],n));
  for(const cs of [['PPP','PNP','NPP'],['PNN','NPN','NNN']])slots.push(...shuffle(r,cs.flatMap(c=>repeat([c,B],2))));
  slots.push([choose(r,['PNZ','NPZ']),B]);
  for(let i=0;i<4;i++)slots.push(...zeroSeparated(slots,classes.map(c=>[c,B]),r));
  return slots;
 }
 if(stage===2){
  const slots=['PNP','PNN','PNZ','NNN','NPP','NPN','NPZ'].flatMap(c=>repeat([c,S],5));
  function pair(c,d){const n=choose(r,[2,3]);return shuffle(r,[...repeat([c,S],n),...repeat([d,S],5-n)])}
  slots.push(...pair('PNP','NPP'),...pair('PNN','NPN'),...repeat(['NNN',S],5),...pair('PNZ','NPZ'),...pair('PNP','NPP'),...pair('PNN','NPN'));
  for(let i=0;i<5;i++)slots.push(...zeroSeparated(slots,classes.filter(c=>c!=='PPP').map(c=>[c,S]),r));
  return slots;
 }
 return [['PPP',10,0],['PNP',2,9],['PNN',1,10],['PNZ',1,2],['NPP',2,9],['NPN',1,10],['NPZ',1,2],['NNN',2,38]].flatMap(([c,b,s])=>[...repeat([c,B],b),...repeat([c,S],s)]);
}
function freqDelta(freq,a,b){a=Math.abs(a);b=Math.abs(b);return a===b?4*count(freq,a)+4:2*count(freq,a)+2*count(freq,b)+2}
function update(rec,freq,uses,last,stage){const [a,b,,k]=rec;bump(freq,Math.abs(a));bump(freq,Math.abs(b));bump(uses,k);last.set(k,stage)}
function mk(rec,display){const [a,b,z]=rec;return {number:0,id:String(signs.indexOf(sign(a)+sign(b))),terms:[[a,1],[b,1]],ops:['+'],answer:[z,1],attrs:{display,answer_sign:sign(z)}}}
function chooseBest(candidates,score,r){
 let best=null,eligible=[];
 for(const rec of candidates){const s=score(rec);if(s===null)continue;if(best===null||lex(s,best)<0){best=s;eligible=[rec]}else if(lex(s,best)===0)eligible.push(rec)}
 return eligible.length?choose(r,eligible):null;
}
function adjacencyEdge(q,r){
 const [a,b]=q.terms.map(x=>x[0]),[c,d]=r.terms.map(x=>x[0]);
 return [Number(a===b&&c===d),Number(a===-b&&c===-d),Number([Math.abs(c),Math.abs(d)].some(x=>x===Math.abs(a)||x===Math.abs(b))),Number(q.attrs.answer_sign===r.attrs.answer_sign),Number(q.id===r.id&&q.attrs.answer_sign===r.attrs.answer_sign&&q.attrs.display===r.attrs.display)];
}
function placePractice(questions,r){
 shuffle(r,questions);
 const n=questions.length;
 for(let i=0;i<3000;i++){
  const x=Math.floor(r()*n);let y=Math.floor(r()*(n-1));if(y>=x)y++;
  const edges=[...new Set([x-1,x,y-1,y])].filter(e=>e>=0&&e<n-1);
  const calc=()=>{const s=[0,0,0,0,0];for(const e of edges)adjacencyEdge(questions[e],questions[e+1]).forEach((v,i)=>s[i]+=v);return s;};
  const before=calc();[questions[x],questions[y]]=[questions[y],questions[x]];if(lex(calc(),before)>0)[questions[x],questions[y]]=[questions[y],questions[x]];
 }
}
function validHistoryQuestion(q){
 return q&&Array.isArray(q.terms)&&q.terms.length===2&&q.terms.every(x=>Array.isArray(x)&&x.length===2&&Number.isSafeInteger(x[0])&&x[0]!==0&&x[1]===1)&&Array.isArray(q.ops)&&q.ops.length===1&&q.ops[0]==='+';
}
function practice(r){
 const stage=r.phase,slots=practicePlan(stage,seeded(r,'structure')),prng=seeded(r,'select');
 const p=pools(stage<=3?9:20,false,stage>=3),uses=new Map(),freq=new Map(),last=new Map();
 // Formal request.previous is the actual sequence from prior-stage deterministic
 // generation. Never reconstruct S3 with S4's seed or trust a generated plan.
 if(stage>=4)for(const q of r.previous.slice(200)){
  if(!validHistoryQuestion(q))return {ok:false,code:'INVALID_REQUEST'};
  const [a,b]=q.terms.map(x=>x[0]);update([a,b,a+b,key(a,b)],freq,uses,last,Math.floor((q.number-1)/100)+1);
 }
 const questions=[];
 if(stage>=3){
  const remaining=new Map();for(const [c,d] of slots)bump(remaining,c+'|'+d);
  for(let i=0;i<100;i++){
   const candidates=[];
   for(const [s,n] of remaining)if(n>0){const [c,d]=s.split('|');for(const rec of p[c])candidates.push([rec,c,d])}
   const picked=chooseBest(candidates,([rec])=>{const [a,b,,k]=rec,used=count(uses,k);return used?[1,used,last.get(k)]:[0,freqDelta(freq,a,b)]},prng);
   if(!picked)return {ok:false,code:'EXHAUSTED_PROVEN'};
   const [rec,c,d]=picked,s=c+'|'+d;remaining.set(s,remaining.get(s)-1);update(rec,freq,uses,last,stage);questions.push(mk(rec,d));
  }
 }else{
  for(const [c,d] of slots){
   const picked=chooseBest(p[c],rec=>{
    const [a,b,,k]=rec,prev=questions.at(-1);
    const adj=Number(!!prev&&a===b&&prev.terms[0][0]===prev.terms[1][0]);return [count(uses,k),adj];
   },prng);
   if(!picked)return {ok:false,code:'EXHAUSTED_PROVEN'};
   update(picked,freq,uses,last,stage);questions.push(mk(picked,d));
  }
 }
 // S1 opening exercise correction: preserve the original seeded selection and all other questions.
 if(stage===1){
  questions[0]=mk([1,2,3],B);
  questions[2]=mk([4,5,9],B);
 }
 const selected=[...questions];
 if(stage>=3)placePractice(questions,seeded(r,'place'));
 questions.forEach((q,i)=>q.number=(stage-1)*100+i+1);
 return {questions,plan:{selectionOrder:selected.map(q=>q.number)}};
}

// ---- 3. 検定問題生成 ----
function examPlan(phase,r){
 let cs,draw;
 if(phase==='early'){
  const extra=['PNP','PNN','NPP','NPN'],omitted=choose(r,extra),z=choose(r,['PNZ','NPZ']);
  cs=['PPP','NNN',...extra,z,...extra.filter(x=>x!==omitted)];draw={omitted_extra:omitted,zero_sign_order:z};
 }else{
  const n=choose(r,[2,3]),z=n===3?'PNZ':'NPZ';cs=['PPP',...repeat('NNN',4),'PNP','PNN','NPP','NPN',z];draw={pn_three:Number(n===3)};
 }
 const d=phase==='early'?B:S,slots=shuffle(r,cs.map(c=>[c,d]));return {slots,draw};
}
function placeExam(questions,r){
 let explored=0,limit=false;
 function dfs(remaining,path){
  if(!remaining.length)return path;
  const indexes=shuffle(r,Array.from({length:remaining.length},(_,i)=>i));
  for(const i of indexes){
   if(++explored>1_000_000){limit=true;return null}
   const q=remaining[i];if(path.length&&q.answer[0]===path.at(-1).answer[0])continue;
   if(path.length>=2&&q.id===path.at(-1).id&&q.id===path.at(-2).id)continue;
   const got=dfs([...remaining.slice(0,i),...remaining.slice(i+1)],[...path,q]);if(got)return got;if(limit)return null;
  }
  return null;
 }
 return dfs(questions,[]);
}
function exam(r){
 const {slots,draw}=examPlan(r.phase,seeded(r,'structure')),prng=seeded(r,'select');
 if(!r.previous.every(validHistoryQuestion))return {ok:false,code:'INVALID_REQUEST'};
 const previous=new Set(r.previous.map(q=>key(q.terms[0][0],q.terms[1][0]))),p=pools(r.phase==='early'?9:20,true);
 for(let attempt=0;attempt<20;attempt++){
  const used=new Set(),freq=new Map(),answers=new Map(),questions=[];
  const choices=shuffle(prng,[...slots]).sort((a,b)=>p[a[0]].length-p[b[0]].length);
  for(const [c,d] of choices){
   const picked=chooseBest(p[c],rec=>{const [a,b,z,k]=rec;if(used.has(k)||count(answers,z)>=2)return null;return [Number(previous.has(k)),freqDelta(freq,a,b)]},prng);
   if(!picked)break;
   const [a,b,z,k]=picked;used.add(k);bump(answers,z);bump(freq,Math.abs(a));bump(freq,Math.abs(b));questions.push(mk(picked,d));
  }
  if(questions.length!==slots.length)continue;
  const placed=placeExam(questions,seeded(r,'place-'+attempt));if(!placed)continue;
  placed.forEach((q,i)=>q.number=i+1);return {questions:placed,plan:{draw,slots}};
 }
 // A bounded attempt failure is not mathematical proof of candidate exhaustion.
 return {ok:false,code:'SEARCH_LIMIT_UNPROVEN'};
}
function generate(r){
 const e=engine();if(!e)return {ok:false,code:'INVALID_SETTINGS'};
 const bad=e.requestError(r,metadata);if(bad)return {ok:false,code:bad};
 if(r.mode==='practice'&&r.seed!==e.practiceSeed(metadata,r.phase))return {ok:false,code:'INVALID_SETTINGS'};
 const result=r.mode==='practice'?practice(r):exam(r);if(result.ok===false)return result;
 return {material:r.material,mode:r.mode,phase:r.phase,seed:r.seed,generationVersion:metadata.generationVersion,problemSetId:metadata.problemSetId,...result};
}
function getQuestionLabel(q){
 const [a,b]=q.terms.map(x=>x[0]),fmt=n=>`(${n>0?'+':''}${n})`;
 if(q.attrs.display===B)return fmt(a)+'+'+fmt(b);
 if(q.attrs.display===S)return (a>0?String(a):fmt(a))+'+'+(b>0?String(b):fmt(b));
 throw new TypeError('display');
}
function getQuestionIdentity(q,ctx){if(!ctx||!['practice','exam'].includes(ctx.mode))throw new TypeError('IdentityContext');return key(q.terms[0][0],q.terms[1][0])}
return {generate,getQuestionLabel,getQuestionIdentity};
})();

// ---- 4. 独立検証 ----
/* 112101 independently coded validator. No generator pool, RNG, classifier,
 * identity, answer or mutable generation state is used. See formal ch.2–6,9.
 */
const v101Classes=['PPP','PNP','PNN','PNZ','NPP','NPN','NPZ','NNN'];
const v101Own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const v101Object=x=>!!x&&typeof x==='object'&&!Array.isArray(x)&&(Object.getPrototypeOf(x)===Object.prototype||Object.getPrototypeOf(x)===null);
const v101Dense=x=>Array.isArray(x)&&Array.from({length:x.length},(_,i)=>v101Own(x,i)).every(Boolean);
const v101Sign=x=>x===0?'Z':x>0?'P':'N';
const v101Class=(a,b)=>v101Sign(a)+v101Sign(b)+v101Sign(a+b);
const v101Key=(a,b)=>a<=b?String(a)+','+String(b):String(b)+','+String(a);
const v101Get=(m,k)=>m.get(k)??0;
const v101Inc=(m,k,n=1)=>m.set(k,v101Get(m,k)+n);
const v101Tally=xs=>{const m=new Map();for(const x of xs)v101Inc(m,x);return m;};
const v101Same=(a,b)=>a.length===b.length&&a.every((x,i)=>x===b[i]);
function v101CountsEqual(rows,expected){
 const map=v101Tally(rows);const keys=Object.keys(expected);
 return map.size===keys.length&&keys.every(k=>map.get(k)===expected[k]);
}
function v101Err(errors,code,detail,questionNo){
 errors.push({code,...(questionNo===undefined?{}:{questionNo}),detail});
}
function v101Read(q,number,hi,mode,phase,errors,{historicalExam=false}={}){
 const err=(code,detail)=>v101Err(errors,code,detail,number);
 if(!v101Object(q)||q.number!==number||!v101Dense(q.terms)||q.terms.length!==2||!q.terms.every(t=>v101Dense(t)&&t.length===2&&Number.isSafeInteger(t[0])&&t[0]!==0&&t[1]===1)){
  err('QUESTION_STRUCTURE','通番・非零2整数の原数構造');return null;
 }
 const [a,b]=q.terms.map(t=>t[0]);
 if(!v101Dense(q.ops)||q.ops.length!==1||q.ops[0]!=='+'){err('OPERATOR','加法のみ');return null;}
 const z=a+b,c=v101Class(a,b),id=({PP:'0',PN:'1',NP:'2',NN:'3'})[c.slice(0,2)];
 if(!Number.isSafeInteger(z)||!v101Dense(q.answer)||q.answer.length!==2||q.answer[0]!==z||q.answer[1]!==1)err('ANSWER','整数和の独立再計算');
 // The prior *exam* is merely the reference for an overlap objective. Its
 // historical generation version may differ: rederive its math key, never
 // use current attributes or today's range as a historical admission rule.
 if(historicalExam)return {a,b,z,c,id,key:v101Key(a,b),number,d:null};
 if(Math.abs(a)>hi||Math.abs(b)>hi)err('RANGE','指定絶対値範囲');
 if(mode==='exam'&&Math.abs(a)>9&&Math.abs(b)>9)err('TWO_DIGIT_PAIR','検定の2桁同士禁止');
 if(q.id!==id)err('ID','原数符号による独立分類');
 if(!v101Object(q.attrs)||Object.keys(q.attrs).length!==2||!['display','answer_sign'].every(k=>v101Own(q.attrs,k))||!['basic','simplified'].includes(q.attrs.display)||q.attrs.answer_sign!==v101Sign(z)){
  err('ATTRS','display/answer_signの原数・正答との照合');return null;
 }
 const d=q.attrs.display;
 if(mode==='practice'&&phase>=3){
  if(c==='PPP'&&d!=='basic')err('DISPLAY','S3～5正正は基本');
  if(a*b>0&&Math.abs(a)<Math.abs(b))err('CANONICAL_ORDER','S3～5同符号は絶対値大から');
 }
 return {a,b,z,c,id,d,key:v101Key(a,b),number};
}
function v101PracticeCounts(rows,stage,errors){
 const cs=rows.map(r=>r.c),check=(v,d)=>{if(!v)v101Err(errors,'PRACTICE_ALLOCATION','S'+stage+' '+d);};
 const slice=(a,b)=>cs.slice(a,b);
 const exactGroup=(i,j,e,d)=>check(v101CountsEqual(slice(i,j),e),d);
 const fixed=(i,j,classes,d)=>check(v101Same(slice(i,j),classes),d);
 if(stage<=2)check(rows.every(r=>r.d===(stage===1?'basic':'simplified')),'表記');
 if(stage===1){
  fixed(0,40,['PPP','NNN','PNP','PNN','PNZ','NPP','NPN','NPZ'].flatMap(c=>Array(5).fill(c)),'B1順固定');
  exactGroup(40,45,{PPP:2,NNN:3},'B2同符号');exactGroup(45,50,{PNP:2,NPP:3},'B2正解');exactGroup(50,55,{PNN:3,NPN:2},'B2負解');
  exactGroup(55,61,{PPP:2,PNP:2,NPP:2},'B3正解2×3');exactGroup(61,67,{PNN:2,NPN:2,NNN:2},'B3負解2×3');
  check(['PNZ','NPZ'].includes(cs[67]),'B3零解');
  for(let i=68;i<100;i+=8)exactGroup(i,i+8,Object.fromEntries(v101Classes.map(c=>[c,1])),'B4各8分類');
 }else if(stage===2){
  fixed(0,35,['PNP','PNN','PNZ','NNN','NPP','NPN','NPZ'].flatMap(c=>Array(5).fill(c)),'B1順固定');
  for(const [i,a,b] of [[35,'PNP','NPP'],[40,'PNN','NPN'],[50,'PNZ','NPZ'],[55,'PNP','NPP'],[60,'PNN','NPN']]){
   const t=v101Tally(slice(i,i+5));check(t.size===2&&v101Same([t.get(a),t.get(b)].sort((x,y)=>x-y),[2,3]),'B2/B3異符号2/3 '+(i+1));
  }
  fixed(45,50,Array(5).fill('NNN'),'B2負負5');
  for(let i=65;i<100;i+=7)exactGroup(i,i+7,Object.fromEntries(v101Classes.filter(c=>c!=='PPP').map(c=>[c,1])),'B4各7分類');
 }else exactGroup(0,100,{PPP:10,PNP:11,PNN:11,PNZ:3,NPP:11,NPN:11,NPZ:3,NNN:40},'固定符号/答え符号配分');
}
function v101ExamCounts(rows,phase,plan,errors){
 const c=v101Tally(rows.map(r=>r.c)),ids=v101Tally(rows.map(r=>r.id)),answers=v101Tally(rows.map(r=>r.z)),at=k=>v101Get(c,k),ig=k=>v101Get(ids,k);
 const check=(v,code,detail)=>{if(!v)v101Err(errors,code,detail);};
 check(new Set(rows.map(r=>r.key)).size===10,'EXAM_DUPLICATE','左右交換を含む数学キーの重複禁止');
 check(Math.max(...answers.values())<=2,'EXAM_ANSWER_REPEAT','同一符号付き正答最大2');
 check(v101Get(answers,0)===1,'EXAM_ZERO','零解1問');
 check(rows.every((r,i)=>i===0||r.z!==rows[i-1].z),'EXAM_ANSWER_ADJACENT','同一正答の連続禁止');
 check(rows.every((r,i)=>i<2||r.id!==rows[i-1].id||r.id!==rows[i-2].id),'EXAM_SIGN_RUN','同一符号構成最大2連続');
 let observations;
 if(phase==='early'){
  const extra=['PNP','PNN','NPP','NPN'];
  check(at('PPP')===1&&at('NNN')===1&&v101Same(extra.map(at).sort((a,b)=>a-b),[1,2,2,2])&&at('PNZ')+at('NPZ')===1,'EXAM_ALLOCATION','前期基本7+異なる追加3');
  check(rows.every(r=>r.d==='basic'),'EXAM_DISPLAY','前期基本表記');
  observations={omitted_extra:extra.find(k=>at(k)===1)??null,zero_sign_order:at('PNZ')===1?'PNZ':'NPZ',zero_pn:Number(at('PNZ')===1)};
 }else{
  check(ig('0')===1&&ig('3')===4&&v101Same([ig('1'),ig('2')].sort((a,b)=>a-b),[2,3]),'EXAM_ALLOCATION','後期符号構成1/2/3/4');
  check(at('PNZ')===Number(ig('1')===3)&&at('NPZ')===Number(ig('2')===3)&&['PNP','PNN','NPP','NPN'].every(k=>at(k)===1),'EXAM_ALLOCATION','後期3問側零解・異符号正負配分');
  check(rows.every(r=>r.d==='simplified'),'EXAM_DISPLAY','後期簡略表記');
  observations={pn_three:Number(ig('1')===3)};
 }
 const drawn=plan?.draw,slots=plan?.slots;
 const planKeys=phase==='early'?['omitted_extra','zero_sign_order']:['pn_three'];
 if(!v101Object(drawn)||Object.keys(drawn).length!==planKeys.length||!planKeys.every(k=>drawn[k]===observations[k]))v101Err(errors,'PLAN_MISMATCH','独立再分類と構成抽選plan不一致');
 if(!v101Dense(slots)||slots.length!==10||!slots.every(s=>v101Dense(s)&&s.length===2&&v101Classes.includes(s[0])&&['basic','simplified'].includes(s[1]))){
  v101Err(errors,'PLAN_MISMATCH','固定構成slots型');return observations;
 }
 const actual=v101Tally(rows.map(r=>r.c+'|'+r.d)),proposed=v101Tally(slots.map(s=>s.join('|')));
 if(actual.size!==proposed.size||[...actual].some(([k,v])=>proposed.get(k)!==v))v101Err(errors,'PLAN_MISMATCH','独立枠実現数');
 return observations;
}
// Enumeration independently uses signed integer pairs, including both
// directions of unequal absolute values. Key equality discards exchange.
const v101DomainCache=new Map();
function v101Domain(hi,canonical){
 const tag=hi+':'+canonical;if(v101DomainCache.has(tag))return v101DomainCache.get(tag);
 const map=new Map();
 for(let a=-hi;a<=hi;a++)for(let b=-hi;b<=hi;b++){
  if(a===0||b===0||canonical&&a*b>0&&Math.abs(a)<Math.abs(b))continue;
  const c=v101Class(a,b);if(!map.has(c))map.set(c,[]);
  map.get(c).push({a,b,key:v101Key(a,b),c});
 }
 v101DomainCache.set(tag,map);return map;
}
function v101Lex(a,b){for(let i=0;i<Math.min(a.length,b.length);i++)if(a[i]!==b[i])return a[i]<b[i]?-1:1;return Math.sign(a.length-b.length);}
function v101PracticeChoice(rows,stage,priorRows,order,errors){
 const nums=rows.map(r=>r.number);
 if(!v101Dense(order)||order.length!==100||!order.every(n=>Number.isSafeInteger(n)&&nums.includes(n))||new Set(order).size!==100){
  v101Err(errors,'SELECTION_ORDER','選定通番は全100問の置換');return {reused:null,candidateComparisons:0};
 }
 if(stage<=2&&!v101Same(order,nums)){v101Err(errors,'SELECTION_ORDER','S1/S2固定順と選定順の一致');return {reused:null,candidateComparisons:0};}
 const byNumber=new Map(rows.map(r=>[r.number,r])),seq=order.map(n=>byNumber.get(n)),domain=v101Domain(stage<=3?9:20,stage>=3);
 const uses=new Map(),freq=new Map(),last=new Map();
 const update=(r,s)=>{v101Inc(uses,r.key);v101Inc(freq,Math.abs(r.a));v101Inc(freq,Math.abs(r.b));last.set(r.key,s);};
 // No generator-supplied historical copies. Use only the verified common
 // request's previous raw questions, starting from the S3 reset boundary.
 if(stage>=4)for(const r of priorRows)if(r.number>=201)update(r,Math.floor((r.number-1)/100)+1);
 const remaining=v101Tally(rows.map(r=>r.c));let reused=0,candidateComparisons=0;
 const score=(a,b,key,prior)=>{
  const used=v101Get(uses,key);
  if(stage<=2){
   const doubleAdjacent=Number(!!prior&&prior.a===prior.b&&a===b);
   return [used,used?last.get(key):0,doubleAdjacent];
  }
  if(used)return [1,used,last.get(key)];
  const x=Math.abs(a),y=Math.abs(b),delta=x===y?4*v101Get(freq,x)+4:2*v101Get(freq,x)+2*v101Get(freq,y)+2;
  return [0,delta];
 };
 for(let i=0;i<seq.length;i++){
  const r=seq[i],prior=seq[i-1],targets=stage<=2?[r.c]:[...remaining].filter(([,n])=>n>0).map(([k])=>k);
  if(v101Get(remaining,r.c)<=0){v101Err(errors,'SELECTION_QUOTA','選定残数不正',r.number);break;}
  let best=null;
  for(const c of targets)for(const x of domain.get(c)??[]){
   candidateComparisons++;const s=score(x.a,x.b,x.key,prior);
   if(best===null||v101Lex(s,best)<0)best=s;
  }
  const selected=score(r.a,r.b,r.key,prior);
  if(best===null||v101Lex(selected,best)!==0){
   // Full finite domain, not a sampled subset or search limit. Any unused
   // candidate wins; reused candidates obey use count then oldest stage.
   v101Err(errors,'SELECTION_PRIORITY','全有限候補・未使用/再使用順位/頻度（選定順'+(i+1)+'、選択'+selected.join('/')+'、最良'+(best??[]).join('/')+'）',r.number);
   return {reused,candidateComparisons};
  }
  if(v101Get(uses,r.key)>0)reused++;
  remaining.set(r.c,v101Get(remaining,r.c)-1);update(r,stage);
 }
 return {reused,candidateComparisons};
}
function v101Metrics(rows,previous){
 const freq=v101Tally(rows.flatMap(r=>[Math.abs(r.a),Math.abs(r.b)])),adj=[0,0,0,0,0],prevKeys=new Set(previous.map(r=>r.key));
 for(let i=1;i<rows.length;i++){
  const a=rows[i-1],b=rows[i];
  const flags=[a.a===a.b&&b.a===b.b,a.a===-a.b&&b.a===-b.b,[Math.abs(a.a),Math.abs(a.b)].some(x=>x===Math.abs(b.a)||x===Math.abs(b.b)),v101Sign(a.z)===v101Sign(b.z),a.c===b.c&&a.d===b.d];
  flags.forEach((x,j)=>adj[j]+=Number(x));
 }
 return {frequency_counts:Object.fromEntries(freq),frequency_score:[...freq.values()].reduce((n,x)=>n+x*x,0),adjacency_score:adj,class_counts:Object.fromEntries(v101Tally(rows.map(r=>r.c))),basic_count:rows.filter(r=>r.d==='basic').length,simplified_count:rows.filter(r=>r.d==='simplified').length,
  unique_math_keys:new Set(rows.map(r=>r.key)).size,previous_overlap:rows.filter(r=>prevKeys.has(r.key)).length};
}
function validate(request,candidate){
 const errors=[];let observations={},metrics={};
 try{
  if(!v101Object(request)||!v101Object(candidate)||request.material!=='112101'||!['practice','exam'].includes(request.mode)||typeof request.seed!=='string'||!request.seed.length||request.seed.length>1024){
   v101Err(errors,'REQUEST','教材/モード/seed');return {ok:false,errors,observations,metrics};
  }
  const {mode,phase}=request,practice=mode==='practice',validPhase=practice?Number.isInteger(phase)&&phase>=1&&phase<=5:['early','late'].includes(phase),count=practice?100:10;
  if(!validPhase||request.count!==count||!v101Dense(request.previous)||!(practice?request.previous.length===(phase-1)*100:[0,10].includes(request.previous.length))||
     candidate.material!==request.material||candidate.mode!==mode||candidate.phase!==phase||candidate.seed!==request.seed||candidate.generationVersion!==metadata.generationVersion||candidate.problemSetId!==metadata.problemSetId||
     !v101Object(candidate.plan)||!v101Dense(candidate.questions)||candidate.questions.length!==count){
   v101Err(errors,'CONTRACT','phase/count/previous/candidate envelope');return {ok:false,errors,observations,metrics};
  }
  const previous=[];
  for(let i=0;i<request.previous.length;i++){
   const s=practice?Math.floor(i/100)+1:phase;
   const r=v101Read(request.previous[i],i+1,practice?(s<=3?9:20):Number.MAX_SAFE_INTEGER,mode,s,errors,{historicalExam:!practice});
   if(r)previous.push(r);
  }
  if(practice&&previous.length===request.previous.length)for(let s=1;s<phase;s++)v101PracticeCounts(previous.slice((s-1)*100,s*100),s,errors);
  const hi=practice?(phase<=3?9:20):(phase==='early'?9:20),start=practice?(phase-1)*100:0;
  const rows=candidate.questions.map((q,i)=>v101Read(q,start+i+1,hi,mode,phase,errors));
  if(rows.some(r=>r===null)||errors.length)return {ok:false,errors,observations,metrics};
  if(practice){
   v101PracticeCounts(rows,phase,errors);
   if(Object.keys(candidate.plan).length!==1||!v101Own(candidate.plan,'selectionOrder'))v101Err(errors,'PLAN_MISMATCH','演習planは選定通番のみ');
   if(!errors.length)metrics={...metrics,...v101PracticeChoice(rows,phase,previous,candidate.plan.selectionOrder,errors)};
   if(phase>=3)observations={basic_count:rows.filter(r=>r.d==='basic').length,display_target_basic:20};
  }else{
   if(Object.keys(candidate.plan).length!==2||!v101Own(candidate.plan,'draw')||!v101Own(candidate.plan,'slots'))v101Err(errors,'PLAN_MISMATCH','検定planはdraw/slots');
   observations=v101ExamCounts(rows,phase,candidate.plan,errors);
  }
  metrics={...metrics,...v101Metrics(rows,previous)};
 }catch(error){v101Err(errors,'VALIDATOR_INTERNAL','独立検証例外 '+String(error?.message??error));}
 return {ok:errors.length===0,errors,observations,metrics};
}

// ---- 5. 数学的判定・途中式段階 / 6. 学習支援 ----
// 112101 formal §7–8. Education milestones: 0=not reached, 1=sign
// normalization, 2=final answer. A direct answer is permitted except when
// common exercise control has already established mandatory stage 1.
const judgmentAPI=(()=>{
 function operands(q){
   if(!q||!Array.isArray(q.terms)||q.terms.length!==2||
      !q.terms.every(t=>Array.isArray(t)&&t.length===2&&Number.isSafeInteger(t[0])&&t[0]!==0&&t[1]===1)||
      !Array.isArray(q.ops)||q.ops.length!==1||q.ops[0]!=='+'||
      !['basic','simplified'].includes(q.attrs?.display))return null;
   const a=q.terms[0][0],b=q.terms[1][0],sum=a+b;
   return Number.isSafeInteger(sum)?{a,b,sum,basic:q.attrs.display==='basic'}:null;
 }
 const trim=v=>typeof v==='string'?v.trim().replace(/−/g,'-'):'';
 function intermediate(q){
   const x=operands(q);if(!x)return null;
   const {a,b,sum,basic}=x;
   if(!basic)return a>0&&b>0?null:(String(a)+(b>0?'+':'')+String(b));
   const aa=Math.abs(a),bb=Math.abs(b);
   if(sum===0)return `(${aa}-${aa})`;
   const sign=sum>0?'+':'-';
   return Math.sign(a)===Math.sign(b)?`${sign}(${aa}+${bb})`:`${sign}(${Math.max(aa,bb)}-${Math.min(aa,bb)})`;
 }
 function atFinal(ctx){return ctx.forceTarget==='final'||ctx.currentStage==='final'||ctx.reachedStage==='final'||Number(ctx.reachedStage)>=1||
   (ctx.acceptedSteps?.length??0)>0||(ctx.acceptedStageSteps?.length??0)>0||!intermediate(ctx.question);}
 function integerAnswer(text,sum,ctx){
   if(sum===0)return text==='0';
   const format=sum<0?/^-[1-9][0-9]*$/:ctx.mode==='practice'&&ctx.roundNumber===1?/^\+?[1-9][0-9]*$/:/^[1-9][0-9]*$/;
   return format.test(text)&&Number(text)===sum;
 }
 function judgeInput(ctx){
   const x=operands(ctx.question),input=trim(ctx.input);
   if(!input)return {result:'ignored',stage:null,reason:'empty'};
   if(!x)return {result:'incorrect',stage:null};
   if(integerAnswer(input,x.sum,ctx)){
     if(ctx.mode==='practice'&&ctx.forceTarget===1&&!atFinal(ctx))return {result:'pending',stage:null,reason:'requiredStep'};
     return {result:'correct',stage:intermediate(ctx.question)?2:1};
   }
   if(!atFinal(ctx)&&input===intermediate(ctx.question))return {result:'intermediate',stage:1};
   return {result:'incorrect',stage:null};
 }
 function getInitialStage(ctx){return intermediate(ctx.question)?0:'final';}
 function getForcedStage(ctx){return ctx.mode==='exam'||atFinal(ctx)?'final':1;}
 function getIncorrectStage(ctx){
   if(atFinal(ctx))return 'final';
   // Actual integer-shaped wrong answers concern final answer; an invalid
   // transformation belongs to the as-yet-unreached intermediate stage.
   return /^[+-]?[0-9]+$/.test(trim(ctx.input))?'final':1;
 }
 const SIGN='正の数と負の数の符号に注目しよう。';
 const RULE='同じ符号なら絶対値をたし、違う符号なら絶対値をひいて、大きい方の符号をつけよう。';
 const CHECK='符号やかっこの位置を確認しよう。';
 const ENTER='符号に注意して、途中式を入力しよう。';
 const CALC='式を計算して、答えを入力しよう。';
 function getNormalHint(ctx){
   if(ctx.mode==='exam'||!operands(ctx.question))return null;
   if(atFinal(ctx))return CALC;
   return ctx.materialIncorrectCount>=2?RULE:SIGN;
 }
 function getForcedHint(ctx){return ctx.mode==='exam'||!operands(ctx.question)?null:atFinal(ctx)?CALC:CHECK;}
 function getOperationHint(ctx){return ctx.mode==='exam'||!operands(ctx.question)?null:atFinal(ctx)?CALC:ENTER;}
 function getForcedModel(ctx){
   const x=operands(ctx.question);if(ctx.mode==='exam'||!x)return null;
   return ctx.forceTarget==='final'||atFinal(ctx)?String(x.sum):intermediate(ctx.question);
 }
 return {judgeInput,getInitialStage,getForcedStage,getIncorrectStage,getNormalHint,getForcedHint,getOperationHint,getForcedModel};
})();

// ---- 7. 共通エンジンとのAPI接続 ----
root.MathLabMaterial={metadata,materialType:"calculation",...generatorAPI,validate,...judgmentAPI};
if(typeof module==="object"&&module.exports)module.exports=root.MathLabMaterial;
})(globalThis);
