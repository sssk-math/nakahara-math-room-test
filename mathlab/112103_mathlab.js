(function(root){
'use strict';
const MATERIAL_ID='112103', MATERIAL_NAME='正の数・負の数の加法、減法', GENERATION_VERSION=1, PROBLEM_SET_ID='112103-main';
const patterns=[[3,0],[3,1],[3,2],[4,0],[4,1],[4,2],[4,3],[5,0],[5,1],[5,2],[5,3],[5,4]];
const counts=[[20,20,20,10,10,15,5,0,0,0,0,0],[10,15,15,10,15,20,5,2,2,3,2,1],[8,11,11,8,12,15,5,5,7,10,5,3],[5,7,8,6,9,11,4,8,12,16,9,5],[2,4,4,4,6,7,3,10,17,23,13,7]];
const examCounts=[1,1,2,1,1,1,1,0,0,1,1,0];
function rngFor(round,purpose){let h=0x811c9dc5;for(const c of JSON.stringify([MATERIAL_ID,PROBLEM_SET_ID,GENERATION_VERSION,round,purpose])){h=Math.imul(h^c.charCodeAt(0),0x01000193);}return ()=>{h=(h+0x6D2B79F5)|0;let t=Math.imul(h^(h>>>15),1|h);t^=t+Math.imul(t^(t>>>7),61|t);return ((t^(t>>>14))>>>0)/4294967296;};}
function shuffle(a,rng){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
const repeat=(id,n)=>Array(n).fill(id);
function block(c,ids,rng){return shuffle(ids.flatMap(id=>repeat(id,c[id])),rng);}
function sequence(round,rng){if(round===1)return [...repeat(0,10),...repeat(1,10),...repeat(2,10),...block([10,10,10],[0,1,2],rng),...repeat(3,5),...repeat(4,5),...repeat(5,10),...repeat(6,5),...block([0,0,0,5,5,5],[3,4,5],rng)];const c=counts[Math.min(round,5)-1];return [...(round===2?[...block(c,[0,1,2],rng),...block(c,[3,4,5,6],rng)]:block(c,[0,1,2,3,4,5,6],rng)),...block(c,[7,8,9,10,11],rng)];}
function expression(terms){return terms.map((v,i)=>i&&v>0?'+'+v:String(v)).join('');}
function candidate(id,max,rng){const [n,k]=patterns[id];const values=shuffle(Array.from({length:max},(_,i)=>i+1),rng).slice(0,n);const pos=new Set(shuffle(Array.from({length:n-1},(_,i)=>i+1),rng).slice(0,k));const operators= k===1?[-1]:k>=2?shuffle([1,-1,...Array.from({length:k-2},()=>rng()<.5?1:-1)],rng):[];let j=0;const terms=[],parts=[];for(let i=0;i<n;i++){const v=values[i];if(pos.has(i)){const op=operators[j++];terms.push(-op*v);parts.push((op>0?'+':'-')+'(-'+v+')');}else{const t=rng()<.5?v:-v;terms.push(t);parts.push(i&&t>0?'+'+t:String(t));}}if(!terms.some(t=>t>0)||!terms.some(t=>t<0))return null;return {patternId:id,terms,expression:parts.join(''),answer:terms.reduce((a,b)=>a+b,0),parenthesisPositions:[...pos].sort((a,b)=>a-b)};}
function state(){return {used:new Set(),previous:null,frequency:new Map()};}
function choose(id,max,rng,s,examUsed=null){let best=null,score=Infinity;for(let i=0;i<512;i++){const q=candidate(id,max,rng);if(!q||examUsed?.has(q.expression))continue;const keys=q.terms.map(t=>'number:'+Math.abs(t));keys.push('first:'+Math.sign(q.terms[0]),'position:'+id+':'+q.parenthesisPositions.join(','));q.terms.forEach((t,i)=>{if(!q.parenthesisPositions.includes(i))keys.push('sign:'+id+':'+i+':'+Math.sign(t));});const cost=(s.used.has(q.expression)?1e9:0)+(q.answer===s.previous?1e6:0)+keys.reduce((a,k)=>a+(s.frequency.get(k)||0),0);if(cost<score){best={q,keys};score=cost;}}if(!best)throw Error('問題候補を生成できません: '+id);s.used.add(best.q.expression);examUsed?.add(best.q.expression);s.previous=best.q.answer;for(const k of best.keys)s.frequency.set(k,(s.frequency.get(k)||0)+1);return best.q;}
function build(seq,max,rng,s,prefix){const questions={},questionOrder=[],examUsed=prefix==='e'?new Set():null;seq.forEach((id,i)=>{const key=prefix+String(i+1).padStart(3,'0');questions[key]=choose(id,max,rng,s,examUsed);questionOrder.push(key);});return {questions,questionOrder};}
// Stage 1: exact answer quotas; legacy generation remains isolated for later stages.
function balancedStageOne(){
 const rng=rngFor(1,'balanced-answer-v2'),seq=sequence(1,rngFor(1,'question-order')),s=state();
 const targets=[[],[]];
 for(let a=1;a<=21;a++){
  const total=a<=10?3:a<=13?2:a<=15?3:1;
  const three=a<=10?2:a<=12?1:a<=15?2:a===16?1:0;
  for(const sign of [-1,1]){targets[0].push(...Array(three).fill(sign*a));targets[1].push(...Array(total-three).fill(sign*a));}
 }
 targets.forEach(t=>t.push(0,0));
 const ordered=[];let previous=null;
 for(const t of targets){let pending=shuffle(t,rng);while(pending.length){const i=pending.findIndex(a=>a!==previous);if(i<0)throw Error('解答順割当失敗');previous=pending.splice(i,1)[0];ordered.push(previous);}}
 const questions={},questionOrder=[];
 for(let i=0;i<seq.length;i++){
  const id=seq[i],target=ordered[i],[n,k]=patterns[id];let best=null,bestCost=Infinity;
  function visit(terms,used,sum){
   if(terms.length<n){for(let v=1;v<=9;v++)if(!(used&(1<<v)))for(const sign of [-1,1])visit([...terms,sign*v],used|(1<<v),sum+sign*v);return;}
   if(sum!==target||!terms.some(v=>v>0)||!terms.some(v=>v<0))return;
   for(let mask=0;mask<(1<<(n-1));mask++){
    const pos=[];for(let j=1;j<n;j++)if(mask&(1<<(j-1)))pos.push(j);
    if(pos.length!==k)continue;
    const p=pos.filter(j=>terms[j]>0).length;
    if(k===1&&p!==1||k>=2&&(p===0||p===k))continue;
    const expr=terms.map((v,j)=>pos.includes(j)?(v>0?'-':'+' )+'(-'+Math.abs(v)+')':j&&v>0?'+'+v:String(v)).join('');
    if(s.used.has(expr))continue;
    const keys=terms.map(v=>'number:'+Math.abs(v));keys.push('first:'+Math.sign(terms[0]),'position:'+id+':'+pos.join(','));
    terms.forEach((v,j)=>{if(!pos.includes(j))keys.push('sign:'+id+':'+j+':'+Math.sign(v));});
    const cost=keys.reduce((a,key)=>a+(s.frequency.get(key)||0),0)+rng()*0.5;
    if(cost<bestCost){bestCost=cost;best={q:{patternId:id,terms:terms.slice(),expression:expr,answer:target,parenthesisPositions:pos},keys};}
   }
  }
  visit([],0,0);if(!best)throw Error('解答割当候補なし: '+id+'/'+target);
  s.used.add(best.q.expression);for(const key of best.keys)s.frequency.set(key,(s.frequency.get(key)||0)+1);
  const key='q'+String(i+1).padStart(3,'0');questions[key]=best.q;questionOrder.push(key);
 }
 return {questions,questionOrder};
}
function generateRound({roundNumber}={}){if(!Number.isInteger(roundNumber)||roundNumber<1)throw Error('roundNumber');if(roundNumber===1)return {generationVersion:GENERATION_VERSION,problemSetId:PROBLEM_SET_ID,roundNumber,...balancedStageOne()};const s=state();let result;for(let r=1;r<=roundNumber;r++)result=build(sequence(r,rngFor(r,'question-order')),r<=3?9:20,rngFor(r,'number-selection'),s,'q');return {generationVersion:GENERATION_VERSION,problemSetId:PROBLEM_SET_ID,roundNumber,...result};}
function generateExam({roundNumber,currentRoundNumber,previousExam,previousQuestionIds}={}){const round=roundNumber??currentRoundNumber;if(!Number.isInteger(round)||round<1)throw Error('検定開始時のステージ番号が必要です');const rng=Math.random,s=state();for(const id of previousQuestionIds||[]){if(typeof id==='string'&&id)s.used.add(id);}for(const entry of previousExam?.questions||[]){if(entry?.question?.expression)s.used.add(entry.question.expression);}return build([...block(examCounts,[0,1,2],rng),...block(examCounts,[3,4,5,6],rng),...block(examCounts,[7,8,9,10,11],rng)],round<=3?9:20,rng,s,'e');}
function normalize(input){return typeof input==='string'?input.replace(/[０-９＋－（）＝]/g,c=>String.fromCharCode(c.charCodeAt(0)-0xFEE0)).replace(/\s/g,''):'';}
function grouped(t){let negative=false;for(const v of t){if(v<0)negative=true;else if(negative)return false;}return true;}
function parseTerms(s){if(!/^-?[1-9]\d*(?:[+-][1-9]\d*)*$/.test(s))return null;return s.match(/[+-]?\d+/g).map(Number);}
function sameTerms(a,b){return a.length===b.length&&a.slice().sort((x,y)=>x-y).every((v,i)=>v===b.slice().sort((x,y)=>x-y)[i]);}
function sums(q){return q.terms.filter(v=>v>0).reduce((a,b)=>a+b,0)+'-'+(-q.terms.filter(v=>v<0).reduce((a,b)=>a+b,0));}
function initialStage(q){return q.parenthesisPositions.length?0:grouped(q.terms)?2:1;}
function stageOf(q,input,stage){const s=normalize(input),t=parseTerms(s);if(stage<1&&s===expression(q.terms))return grouped(q.terms)?2:1;if(stage<2&&!grouped(q.terms)&&t&&grouped(t)&&sameTerms(t,q.terms))return 2;if(stage<3&&s===sums(q))return 3;return -1;}
// A forced-mode earlier step may be recorded without reducing the reached stage.
function progress(q,steps){let stage=initialStage(q);for(const step of steps){const next=stageOf(q,step,initialStage(q));if(next<0)return -1;stage=Math.max(stage,next);}return stage;}
function getInitialStage({question:q}={}){return q?initialStage(q):0;}
function checkAnswer(q,input){return !!q&&normalize(input)===String(q.answer);}
function judgeInput({question:q,input,acceptedSteps=[],forceTarget=null}={}){
  const incorrect={result:'incorrect',stage:null};
  if(!q||!Array.isArray(acceptedSteps))return incorrect;
  const s=normalize(input),previous=normalize(acceptedSteps.length?acceptedSteps[acceptedSteps.length-1]:q.expression);
  if(!s||s===previous)return incorrect;
  const stage=progress(q,acceptedSteps);if(stage<0)return incorrect;
  if(checkAnswer(q,s))return {result:'correct',stage:4};
  const reached=stageOf(q,s,stage);
  if(reached>stage)return {result:'intermediate',stage:reached};
  // Forced state explicitly permits earlier legitimate steps, provided the input
  // is not identical to the immediately preceding expression.
  const earlier=stageOf(q,s,initialStage(q));
  const target=forceTarget==='final'?4:forceTarget;
  if(Number.isInteger(target)&&earlier>initialStage(q)&&earlier<target){
    const prevStage=stageOf(q,previous,initialStage(q));
    if(earlier!==prevStage)return {result:'intermediate',stage:earlier};
  }
  return incorrect;
}
const hints=['かっこをはずそう','正の項を先に、負の項を後に並べよう','正の項、負の項をそれぞれまとめよう','絶対値の差を求め、絶対値の大きい方の符号を付けよう'];
function getForcedStage({question:q,acceptedSteps=[]}={}){
  if(!q)return 'final';
  const stage=progress(q,acceptedSteps);
  if(stage<0||stage>=3)return 'final';
  return stage===0&&grouped(q.terms)?2:stage+1;
}
function getNormalHint({question:q,acceptedSteps=[]}={}){return q?hints[progress(q,acceptedSteps)]||'':'';}
function getForcedHint(ctx={}){return getNormalHint(ctx);}
function getQuestionIdentity(q){return typeof q?.expression==='string'?q.expression:'';}
function getForcedModel(ctx={}){const q=ctx.question;if(!q||ctx.mode==='exam')return '';return ctx.forceTarget==='final'?String(q.answer):ctx.forceTarget===1?expression(q.terms):ctx.forceTarget===2?expression(q.terms.slice().sort((a,b)=>Number(b>0)-Number(a>0))):sums(q);}
root.MathLabMaterial={getForcedModel,learningStageEnd:1,learningClearRate:0.8,prerequisiteMaterials:["112101","112102"],materialId:MATERIAL_ID,materialName:MATERIAL_NAME,materialType:'calculation',generationVersion:GENERATION_VERSION,problemSetId:PROBLEM_SET_ID,supportsExam:true,supportsStageNavigation:true,allowedInputKeys:['0','1','2','3','4','5','6','7','8','9','+','-','(',')','left','right'],generateRound,generateExam,isCompatibleRound:r=>!!r&&r.generationVersion===GENERATION_VERSION&&r.problemSetId===PROBLEM_SET_ID,getQuestionLabel:q=>q?.expression||'',judgeInput,getInitialStage,getForcedStage,getNormalHint,getForcedHint,getQuestionIdentity};
})(window);