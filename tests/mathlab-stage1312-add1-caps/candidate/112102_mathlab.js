(function(root){
'use strict';
// ---- 1. 教材設定・識別情報 ----
const MATERIAL_ID='112102', GENERATION_VERSION=3, PROBLEM_SET_ID='112102-main';
const metadata={maxInputNodes:8,
 materialId:MATERIAL_ID,materialName:'減法',generationVersion:GENERATION_VERSION,problemSetId:PROBLEM_SET_ID,
 learningStageEnd:1,learningClearRate:0.8,prerequisiteMaterials:['112101'],
 allowedInputKeys:['0','1','2','3','4','5','6','7','8','9','+','-','(',')','left','right'],
 supportsExam:true,supportsStageNavigation:true,
 examConfig:{phases:['early','late'],questionCount:10,rowTimeSeconds:20,totalTimeSeconds:300,lpLimit:5,tpLimit:3,rowTimeoutMode:'cumulative',transitions:[{phase:'late',completedStage:2,cumulativeStars:200}]}
};
const freezeMetadata=x=>{if(x&&typeof x==='object'){Object.values(x).forEach(freezeMetadata);Object.freeze(x)}return x};
freezeMetadata(metadata);

// ---- 2. 演習問題生成（教材固有の候補・選定・配置） ----
const generatorAPI=(()=>{
const B='basic',S='simplified',L='left_bare',R='right_bare',D='both_bare',signs=['PP','PN','NP','NN'];
const basicClasses=['PPP','PNP','NNP','PPZ','NNZ','PPN','NPN','NNN'];
const simpleSlots=[['PNP',S],['NNP',S],['NNZ',S],['PPN',S],['NPN',L],['NPN',R],['NPN',D],['NNN',S]];
const extraSlots=[['PPN',B],['NNN',S],['NPN',B],['NNN',B],['PNP',S],['NNP',S],['NNZ',S],['PPN',S],['PPN',S],['PPN',S],['PPP',B],['PNP',B],['NNP',B],['NPN',L],['NPN',D],['NPN',D],['PPZ',B],['NNZ',B],['NPN',R],['NPN',D]];
const sign=n=>n>0?'P':n<0?'N':'Z';
const mathClass=(a,b)=>sign(a)+sign(b)+sign(a-b);
const repeat=(x,n)=>Array.from({length:n},()=>x),count=(m,k)=>m.get(k)||0,bump=(m,k)=>m.set(k,count(m,k)+1);
const key=(a,b,mode)=>mode==='practice'||a<=b?`${a},${b}`:`${b},${a}`;
const lex=(a,b)=>{for(let i=0;i<Math.min(a.length,b.length);i++)if(a[i]!==b[i])return a[i]-b[i];return a.length-b.length;};
const choose=(r,a)=>a[Math.floor(r()*a.length)];
function shuffle(r,a){for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const engine=()=>root.MathLABEngine??(typeof module==='object'&&module.exports?require('./mathlab_engine.js'):null);
const seeded=(r,purpose)=>engine().rngFor([r.seed,'int2','-',r.mode,r.phase,purpose].join('|'));
// Enumerate signed integer values ascending. Practice keys are ordered; exam keys are unordered.
const cache=new Map();
function pools(hi,exam=false){
 const ck=[hi,exam].join('|');if(cache.has(ck))return cache.get(ck);
 const out=Object.create(null),nums=Array.from({length:2*hi+1},(_,i)=>i-hi).filter(n=>n!==0);
 for(const a of nums)for(const b of nums){
  if(exam&&Math.abs(a)>9&&Math.abs(b)>9)continue;
  (out[mathClass(a,b)]??=[]).push([a,b,a-b,key(a,b,exam?'exam':'practice')]);
 }
 cache.set(ck,out);return out;
}
function practicePlan(stage){
 return stage===1?[...[...basicClasses.map(c=>[c,B]),...simpleSlots].flatMap(x=>repeat(x,5)),...extraSlots]:simpleSlots.flatMap((x,i)=>repeat(x,[10,12,11,20,12,12,11,12][i]));
}
function mk(rec,display){const [a,b,z]=rec;return {number:0,id:String(signs.indexOf(sign(a)+sign(b))),terms:[[a,1],[b,1]],ops:['-'],answer:[z,1],attrs:{display,answer_sign:sign(z)}}}
function chooseBest(candidates,score,r){
 let best=null,eligible=[];
 for(const rec of candidates){const s=score(rec);if(s===null)continue;if(best===null||lex(s,best)<0){best=s;eligible=[rec]}else if(lex(s,best)===0)eligible.push(rec)}
 return eligible.length?choose(r,eligible):null;
}
function practice(r){
 const stage=r.phase,slots=practicePlan(stage),prng=seeded(r,'select');
 const p=pools(stage<=3?9:20),uses=new Map(),leftfreq=new Map(),rightfreq=new Map(),answerfreq=new Map(),questions=[];
 // Each practice stage is independent. Previous stages do not enter usage or frequency.
 for(const [c,d] of slots){
  const picked=chooseBest(p[c],rec=>{
   const [a,b,z,k]=rec;
   return [count(uses,k),2*(count(leftfreq,Math.abs(a))+count(rightfreq,Math.abs(b))+count(answerfreq,z))+3];
  },prng);
  if(!picked)return {ok:false,code:'EXHAUSTED_PROVEN'};
  const [a,b,z,k]=picked;bump(uses,k);bump(leftfreq,Math.abs(a));bump(rightfreq,Math.abs(b));bump(answerfreq,z);
  questions.push(mk(picked,d));
 }
 const selected=[...questions];
 if(stage>=2)shuffle(seeded(r,'place'),questions); // one uniform Fisher–Yates; no adjacency optimization
 questions.forEach((q,i)=>q.number=(stage-1)*100+i+1);
 return {questions,plan:{selectionOrder:selected.map(q=>q.number)}};
}

// ---- 3. 検定問題生成 ----
function validHistoryQuestion(q){
 return q&&Array.isArray(q.terms)&&q.terms.length===2&&q.terms.every(x=>Array.isArray(x)&&x.length===2&&Number.isSafeInteger(x[0])&&x[0]!==0&&x[1]===1)&&Array.isArray(q.ops)&&q.ops.length===1&&q.ops[0]==='-';
}
function examPlan(phase,r){
 let n=choose(r,[1,2]),draw={nn_positive_two:Number(n===2)},cs=[...repeat('NNP',n),...repeat('NNN',3-n)];
 if(phase==='early'){
  const z=choose(r,['PPZ','NNZ']);cs.push('PPP','PPN','PNP','PNP','NPN','NPN',z);draw.zero_nn=Number(z==='NNZ');
 }else{
  n=choose(r,[2,3]);cs.push('PPN','NNZ',...repeat('PNP',n),...repeat('NPN',5-n));draw.pn_three=Number(n===3);
 }
 const display=phase==='early'?B:S,slots=shuffle(r,cs.map(c=>[c,phase==='late'&&c==='NPN'?choose(r,[L,R,D]):display]));return {slots,draw};
}
function freqDelta(freq,a,b){a=Math.abs(a);b=Math.abs(b);return a===b?4*count(freq,a)+4:2*count(freq,a)+2*count(freq,b)+2}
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
 const previous=new Set(r.previous.map(q=>key(q.terms[0][0],q.terms[1][0],'exam'))),p=pools(r.phase==='early'?9:20,true);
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
 const [a,b]=q.terms.map(x=>x[0]),fmt=n=>`(${n>0?'+':''}${n})`,d=q.attrs.display;
 if(d===B)return fmt(a)+'-'+fmt(b);
 if(d===L)return String(a)+'-'+fmt(b);
 if(d===R)return fmt(a)+'-'+String(b);
 if(d===D)return String(a)+'-'+String(b);
 if(d===S)return String(a)+'-'+(b<0?fmt(b):String(b));
 throw new TypeError('display');
}
function getQuestionIdentity(q,ctx){if(!ctx||!['practice','exam'].includes(ctx.mode))throw new TypeError('IdentityContext');return key(q.terms[0][0],q.terms[1][0],ctx.mode)}
return {generate,getQuestionLabel,getQuestionIdentity};
})();

// ---- 4. 独立検証 ----
// Independent verification of raw signed integer subtraction, §2–6,9.
const v102B='basic',v102S='simplified',v102L='left_bare',v102R='right_bare',v102D='both_bare';
const v102First=['PPP','PNP','NNP','PPZ','NNZ','PPN','NPN','NNN'].map(c=>c+'|basic');
const v102Last=['PNP|simplified','NNP|simplified','NNZ|simplified','PPN|simplified','NPN|left_bare','NPN|right_bare','NPN|both_bare','NNN|simplified'];
const v102Extra=['PPN|basic','NNN|simplified','NPN|basic','NNN|basic','PNP|simplified','NNP|simplified','NNZ|simplified','PPN|simplified','PPN|simplified','PPN|simplified','PPP|basic','PNP|basic','NNP|basic','NPN|left_bare','NPN|both_bare','NPN|both_bare','PPZ|basic','NNZ|basic','NPN|right_bare','NPN|both_bare'];
const v102Obj=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const v102Dense=x=>Array.isArray(x)&&Object.keys(x).length===x.length&&Array.from(x).every((_,i)=>Object.prototype.hasOwnProperty.call(x,i));
const v102List=(a,b)=>v102Dense(a)&&a.length===b.length&&a.every((x,i)=>x===b[i]);
const v102Get=(m,k)=>m.get(k)||0;
const v102Inc=(m,k)=>m.set(k,v102Get(m,k)+1);
function v102Count(xs){const m=new Map();for(const x of xs)v102Inc(m,x);return m;}
function v102Equal(a,b){return a.size===b.size&&[...a].every(([k,v])=>v102Get(b,k)===v);}
function v102Err(errors,code,detail,questionNo){errors.push({code,detail,...(questionNo===undefined?{}:{questionNo})});}
function v102Class(a,b,z){return (a>0?'P':'N')+(b>0?'P':'N')+(z>0?'P':z<0?'N':'Z');}
function v102Key(a,b,exam){return exam&&a>b?b+','+a:a+','+b;}
function v102Read(q,number,hi,mode,phase,errors,historical=false){
 const bad=(code,detail)=>v102Err(errors,code,detail,number);
 if(!v102Obj(q)||q.number!==number||!v102Dense(q.terms)||q.terms.length!==2||!q.terms.every(t=>v102Dense(t)&&t.length===2&&Number.isSafeInteger(t[0])&&t[0]!==0&&t[1]===1)||!v102List(q.ops,['-'])){
  bad('QUESTION_SHAPE','number/terms/ops');return null;}
 const [a,b]=q.terms.map(t=>t[0]),z=a-b,c=v102Class(a,b,z),d=q.attrs?.display,k=v102Key(a,b,mode==='exam');
 if(!Number.isSafeInteger(z)||!v102List(q.answer,[z,1])){bad('MATH','independent x-y');return null;}
 if(!historical){
  if(Math.abs(a)>hi||Math.abs(b)>hi||(mode==='exam'&&Math.abs(a)>9&&Math.abs(b)>9))bad('DOMAIN','absolute range/2digit pair');
  if(q.id!==String({PP:0,PN:1,NP:2,NN:3}[c.slice(0,2)]))bad('ID','original subtraction signs');
  const permitted=[v102B];if(['PNP','NNP','NNZ','PPN','NNN'].includes(c))permitted.push(v102S);if(c==='NPN')permitted.push(v102L,v102R,v102D);
  if(!v102Obj(q.attrs)||Object.keys(q.attrs).sort().join(',')!=='answer_sign,display'||q.attrs.answer_sign!==c[2]||!permitted.includes(d))bad('ATTR','answer sign/display');
 }
 return {a,b,z,c,d,k,slot:c+'|'+d,number};
}
function v102PracticeCounts(rows,stage,errors){
 const slots=rows.map(r=>r.slot),fail=detail=>v102Err(errors,'FIXED_COUNT',detail);
 if(stage===1){
  const expected=[...v102First,...v102Last].flatMap(s=>Array(5).fill(s)).concat(v102Extra);
  if(!v102List(slots,expected))fail('S1 ordered 80+20');
 }else{
  if(!v102Equal(v102Count(slots),new Map(v102Last.map((s,i)=>[s,[10,12,11,20,12,12,11,12][i]]))))fail('drill 8 slots');
  if(!v102Equal(v102Count(rows.map(r=>(r.a>0?'P':'N')+(r.b<0?'P':'N'))),new Map([['PP',10],['PN',20],['NP',35],['NN',35]])))fail('transformed sign composition');
 }
}
function v102Domain(hi){
 const groups=new Map();
 for(let a=-hi;a<=hi;a++)if(a!==0)for(let b=-hi;b<=hi;b++)if(b!==0){
   const z=a-b,c=v102Class(a,b,z);
   if(!groups.has(c))groups.set(c,[]);
   groups.get(c).push({a,b,z,k:v102Key(a,b,false)});
 }
 return groups;
}
function v102PracticeChoice(rows,stage,order,errors){
 const byNumber=new Map(rows.map(r=>[r.number,r])),fail=detail=>v102Err(errors,'PLAN_MISMATCH',detail);
 if(!v102Dense(order)||order.length!==rows.length||new Set(order).size!==rows.length||!order.every(n=>byNumber.has(n))){fail('selectionOrder permutation');return {};}
 if(stage===1&&!v102List(order,rows.map(r=>r.number))){fail('selectionOrder S1 ordered');return {};}
 // Independent exhaustive ordered signed pair domain; same-class display variants
 // share the same pool. Every stage starts empty. No generator pool/seed/score reused.
 const domain=v102Domain(stage<=3?9:20),uses=new Map(),l=new Map(),r=new Map(),a=new Map();
 let reused=0, premature=0,nonoptimal=0;
 const score=q=>2*(v102Get(l,Math.abs(q.a))+v102Get(r,Math.abs(q.b))+v102Get(a,q.z))+3;
 for(const n of order){
   const q=byNumber.get(n),pool=domain.get(q.c)||[];
   let minUse=Infinity,minScore=Infinity;
   for(const p of pool){const u=v102Get(uses,p.k),s=score(p);if(u<minUse){minUse=u;minScore=s;}else if(u===minUse&&s<minScore)minScore=s;}
   if(v102Get(uses,q.k)!==minUse){premature++;v102Err(errors,'CANDIDATE_PRIORITY','unused/min-use exhaustive pool',n);}
   if(score(q)!==minScore){nonoptimal++;v102Err(errors,'FREQUENCY_PRIORITY','three-axis ΔS under equal use',n);}
   if(v102Get(uses,q.k)>0)reused++;
   v102Inc(uses,q.k);v102Inc(l,Math.abs(q.a));v102Inc(r,Math.abs(q.b));v102Inc(a,q.z);
 }
 const sum=m=>[...m.values()].reduce((s,v)=>s+v*v,0);
 return {reused_math_keys:reused,premature_reuse:premature,frequency_priority_deviation:nonoptimal,three_axis_frequency_score:sum(l)+sum(r)+sum(a),minuend_frequency_counts:Object.fromEntries(l),subtrahend_frequency_counts:Object.fromEntries(r),answer_frequency_counts:Object.fromEntries(a),domain_ordered_keys:[...domain.values()].reduce((s,x)=>s+x.length,0)};
}
function v102ExamCounts(rows,phase,plan,errors){
 const c=v102Count(rows.map(r=>r.c)),z=v102Count(rows.map(r=>r.z)),C=k=>v102Get(c,k);
 const req=(x,code,detail)=>{if(!x)v102Err(errors,code,detail);};
 req(C('NNP')+C('NNN')===3&&[1,2].includes(C('NNP')),'FIXED_COUNT','NN nonzero 1/2');
 const obs={nn_positive_two:Number(C('NNP')===2)};
 if(phase==='early'){
  req(C('PPP')===1&&C('PPN')===1&&C('PNP')===2&&C('NPN')===2&&C('PPZ')+C('NNZ')===1,'FIXED_COUNT','early distribution');
  req(rows.every(r=>r.d===v102B),'ATTR','early 100% basic');
  obs.zero_nn=Number(C('NNZ')===1);
 }else{
  req(C('PPN')===1&&C('PPP')===0&&C('PPZ')===0&&C('NNZ')===1&&C('PNP')+C('NPN')===5&&[2,3].includes(C('PNP')),'FIXED_COUNT','late distribution');
  req(rows.every(r=>r.c==='NPN'?[v102L,v102R,v102D].includes(r.d):r.d===v102S),'ATTR','late displays');
  obs.pn_three=Number(C('PNP')===3);obs.np_display=rows.filter(r=>r.c==='NPN').map(r=>r.d);
 }
 req(new Set(rows.map(r=>r.k)).size===rows.length,'DUPLICATE','original ordered or reversed operands');
 req(Math.max(0,...z.values())<=2&&v102Get(z,0)===1,'ANSWER_COUNT','same signed answer max2/zero1');
 req(rows.every((r,i)=>i===0||r.z!==rows[i-1].z),'ANSWER_ADJACENCY','adjacent answer');
 req(rows.every((r,i)=>i<2||r.c.slice(0,2)!==rows[i-1].c.slice(0,2)||r.c.slice(0,2)!==rows[i-2].c.slice(0,2)),'ID_ADJACENCY','same ID 3 runs');
 const expectedDraw=phase==='early'?{nn_positive_two:obs.nn_positive_two,zero_nn:obs.zero_nn}:{nn_positive_two:obs.nn_positive_two,pn_three:obs.pn_three};
 req(v102Obj(plan.draw)&&Object.keys(plan.draw).length===2&&Object.entries(expectedDraw).every(([k,x])=>plan.draw[k]===x),'PLAN_MISMATCH','draw vs independently observed');
 req(v102Dense(plan.slots)&&plan.slots.length===10&&plan.slots.every(x=>v102Dense(x)&&x.length===2&&x.every(y=>typeof y==='string'))&&v102Equal(v102Count(plan.slots.map(x=>x.join('|'))),v102Count(rows.map(r=>r.slot))),'PLAN_MISMATCH','slots vs independently observed');
 return obs;
}
function validate(request,candidate){
 const errors=[];let observations={},metrics={};
 try{
  if(!v102Obj(request)||!v102Obj(candidate)||request.material!=='112102'||!['practice','exam'].includes(request.mode)||typeof request.seed!=='string'||request.seed.length===0||request.seed.length>1024){v102Err(errors,'REQUEST','material/mode/seed');return {ok:false,errors,observations,metrics};}
  const {mode,phase}=request,p=mode==='practice',n=p?100:10;
  if(!(p?Number.isInteger(phase)&&phase>=1&&phase<=5:['early','late'].includes(phase))||request.count!==n||!v102Dense(request.previous)||!(p?request.previous.length===(phase-1)*100:[0,10].includes(request.previous.length))||candidate.material!==request.material||candidate.mode!==mode||candidate.phase!==phase||candidate.seed!==request.seed||candidate.generationVersion!==metadata.generationVersion||candidate.problemSetId!==metadata.problemSetId||!v102Obj(candidate.plan)||!v102Dense(candidate.questions)||candidate.questions.length!==n){v102Err(errors,'CONTRACT','phase/count/previous/candidate envelope');return {ok:false,errors,observations,metrics};}
  const prev=[];
  for(let i=0;i<request.previous.length;i++){
   const stage=Math.floor(i/100)+1,r=v102Read(request.previous[i],i+1,p?(stage<=3?9:20):Number.MAX_SAFE_INTEGER,mode,stage,errors,!p);
   if(r)prev.push(r);
  }
  if(p&&prev.length===request.previous.length)for(let s=1;s<phase;s++)v102PracticeCounts(prev.slice((s-1)*100,s*100),s,errors);
  const rows=candidate.questions.map((q,i)=>v102Read(q,(p?(phase-1)*100:0)+i+1,p?(phase<=3?9:20):(phase==='early'?9:20),mode,phase,errors));
  if(errors.length||rows.some(r=>!r))return {ok:false,errors,observations,metrics};
  if(p){
   v102PracticeCounts(rows,phase,errors);
   if(Object.keys(candidate.plan).length!==1||!Object.prototype.hasOwnProperty.call(candidate.plan,'selectionOrder'))v102Err(errors,'PLAN_MISMATCH','practice plan');
   if(!errors.length)metrics=v102PracticeChoice(rows,phase,candidate.plan.selectionOrder,errors);
  }else{
   if(Object.keys(candidate.plan).length!==2||!Object.prototype.hasOwnProperty.call(candidate.plan,'draw')||!Object.prototype.hasOwnProperty.call(candidate.plan,'slots'))v102Err(errors,'PLAN_MISMATCH','exam plan');
   observations=v102ExamCounts(rows,phase,candidate.plan,errors);
  }
  const freq=v102Count(rows.flatMap(r=>[Math.abs(r.a),Math.abs(r.b)])),old=new Set(prev.map(r=>r.k)),score=[...freq.values()].reduce((s,x)=>s+x*x,0);
  metrics={...metrics,frequency_counts:Object.fromEntries(freq),frequency_score:score,squared_sum:score,class_counts:Object.fromEntries(v102Count(rows.map(r=>r.c))),unique_math_keys:new Set(rows.map(r=>r.k)).size,previous_overlap:rows.filter(r=>old.has(r.k)).length};
 }catch(e){v102Err(errors,'VALIDATOR_INTERNAL',String(e?.message||e));}
 return {ok:errors.length===0,errors,observations,metrics};
}

// ---- 5. 数学的判定・途中式段階 / 6. 学習支援 ----
// 112102 formal §7–8: subtraction becomes addition of the opposite
// operand, in original order. No UI, storage or automatic judgment.
const judgmentAPI=(()=>{
 function operands(q){
   if(!q||!Array.isArray(q.terms)||q.terms.length!==2||
      !q.terms.every(t=>Array.isArray(t)&&t.length===2&&Number.isSafeInteger(t[0])&&t[0]!==0&&t[1]===1)||
      !Array.isArray(q.ops)||q.ops.length!==1||q.ops[0]!=='-'||
      !['basic','simplified','left_bare','right_bare','both_bare'].includes(q.attrs?.display))return null;
   const a=q.terms[0][0],b=q.terms[1][0],difference=a-b,display=q.attrs.display;
   return Number.isSafeInteger(difference)?{a,b,difference,display}:null;
 }
 const trim=v=>typeof v==='string'?v.trim().replace(/−/g,'-'):'';
 const compact=v=>trim(v).replace(/\s/g,'');
 function intermediate(q){
   const x=operands(q);if(!x)return null;
   const {a,b,display}=x;
   // Both operands already bare, or ordinary positive-minus-positive:
   // re-entering the printed expression is not mathematical progress.
   if(display==='both_bare'||display==='simplified'&&a>0&&b>0)return null;
   return String(a)+(b<0?'+':'-')+String(Math.abs(b));
 }
 function atFinal(ctx){return ctx.forceTarget==='final'||ctx.currentStage==='final'||ctx.reachedStage==='final'||Number(ctx.reachedStage)>=1||
   (ctx.acceptedSteps?.length??0)>0||(ctx.acceptedStageSteps?.length??0)>0||!intermediate(ctx.question);}
 function integerAnswer(text,difference){
   if(difference===0)return text==='0';
   const format=difference<0?/^-[1-9][0-9]*$/:/^[1-9][0-9]*$/;
   return format.test(text)&&Number(text)===difference;
 }
 function judgeInput(ctx){
   const x=operands(ctx.question),input=trim(ctx.input);
   if(!input)return {result:'ignored',stage:null,reason:'empty'};
   if(!x)return {result:'incorrect',stage:null};
   if(integerAnswer(input,x.difference)){
     if(ctx.mode==='practice'&&ctx.forceTarget===1&&!atFinal(ctx))return {result:'pending',stage:null,reason:'requiredStep'};
     return {result:'correct',stage:intermediate(ctx.question)?2:1};
   }
   if(!atFinal(ctx)&&compact(input)===intermediate(ctx.question))return {result:'intermediate',stage:1};
   return {result:'incorrect',stage:null};
 }
 function getInitialStage(ctx){return intermediate(ctx.question)?0:'final';}
 function getForcedStage(ctx){return ctx.mode==='exam'||atFinal(ctx)?'final':1;}
 function getIncorrectStage(ctx){return atFinal(ctx)||/^[+-]?[0-9]+$/.test(trim(ctx.input))?'final':1;}
 const SIGN='ひく数の符号に注目しよう。';
 const CHANGE='ひく数の符号を反対にして、かっこを外そう。';
 const CALC='式を計算して、答えを入力しよう。';
 function getNormalHint(ctx){return ctx.mode==='exam'||!operands(ctx.question)?null:atFinal(ctx)?CALC:SIGN;}
 function getForcedHint(ctx){return ctx.mode==='exam'||!operands(ctx.question)?null:atFinal(ctx)?CALC:CHANGE;}
 function getOperationHint(ctx){return ctx.mode==='exam'||!operands(ctx.question)?null:atFinal(ctx)?CALC:CHANGE;}
 function getForcedModel(ctx){
   const x=operands(ctx.question);if(ctx.mode==='exam'||!x)return null;
   return ctx.forceTarget==='final'||atFinal(ctx)?String(x.difference):intermediate(ctx.question);
 }
 return {judgeInput,getInitialStage,getForcedStage,getIncorrectStage,getNormalHint,getForcedHint,getOperationHint,getForcedModel};
})();

// ---- 7. 共通エンジンとのAPI接続 ----
root.MathLabMaterial={metadata,materialType:"calculation",...generatorAPI,validate,...judgmentAPI};
if(typeof module==="object"&&module.exports)module.exports=root.MathLabMaterial;
})(globalThis);
