(function(root){
'use strict';
const materialId='112201',materialName='正の数・負の数の乗法',generationVersion=1,problemSetId='112201-main';
function rngFor(r,p){let h=2166136261;for(const c of JSON.stringify([materialId,generationVersion,r,p]))h=Math.imul(h^c.charCodeAt(0),16777619);return ()=>{h=(h+0x6D2B79F5)|0;let t=Math.imul(h^(h>>>15),1|h);t^=t+Math.imul(t^(t>>>7),61|t);return ((t^(t>>>14))>>>0)/4294967296;};}
function shuffle(a,r){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
const rep=(id,n)=>Array(n).fill(id), range=(a,b)=>Array.from({length:b-a+1},(_,i)=>i+a);
function balanced(ids,n,r){return shuffle(Array.from({length:n},(_,i)=>ids[i%ids.length]),r);}
function sequence(stage,r){if(stage===1)return [...range(0,5).flatMap(i=>rep(i,5)),6,7,8,9,...balanced([1,4,5],66,r)];
const c=[[56,12,12,5,10],[36,15,15,9,20],[26,15,15,9,30],[16,15,15,9,40]][stage-2];
return shuffle([...balanced(shuffle([1,4,5],r),c[0],r),6,7,8,9,...balanced([10,11,12],c[1],r),...balanced([13,14,15],c[2],r),...rep(16,c[3]),17,...balanced([18,19,20,21,22],c[4],r)],r);}
const signs=[[1,1],[-1,-1],[1,-1],[-1,1],[1,-1],[-1,1],[1,0],[-1,0],[0,1],[0,-1],[-1,1,1],[1,-1,1],[1,1,-1],[-1,-1,1],[-1,1,-1],[1,-1,-1],[-1,-1,-1]];
function signPattern(id,r){if(id<17)return signs[id].slice();if(id===17||id===22){const n=id===17?3:4;return shuffle([0,-1,...Array.from({length:n-2},()=>r()<.5?1:-1)],r);}const k=id-17;return shuffle([...rep(-1,k),...rep(1,4-k)],r);}
function candidate(id,stage,r,exam,allowOne,wideFirst){const s=signPattern(id,r),n=s.length,zero=s.includes(0);
const max=n===2?9:n===3?[5,5,6,7,9][stage-1]:[3,3,4,5,6][stage-1];
const wide=!exam&&stage>=4&&n===2&&!zero;
let oneIndex=-1;if(allowOne&&!zero){const eligible=s.map((v,i)=>v===-1&&!(wide&&i===(wideFirst?0:1))?i:-1).filter(i=>i>=0);if(eligible.length)oneIndex=eligible[Math.floor(r()*eligible.length)];}
const terms=s.map((v,i)=>{if(!v)return 0;if(i===oneIndex)return -1;const big=wide&&i===(wideFirst?0:1);const lo=big?10:2,hi=big?20:max;return v*(lo+Math.floor(r()*(hi-lo+1)));});
const expression=terms.map(v=>v<0?'('+v+')':id<=3?'(+'+v+')':String(v)).join('×');
return {patternId:id,terms,expression,answer:terms.reduce((a,b)=>a*b,1)};}
function state(){return {used:new Set(),freq:new Map()};}
function build(seq,stage,r,s,exam=false){const questions={},questionOrder=[],examUsed=exam?new Set():null;let ones=0,wideCount=0;
const oneSlots=new Set(exam?[]:shuffle(seq.map((id,i)=>[id,i]).filter(([id])=>[1,2,3,4,5,10,11,12,13,14,15,16,18,19,20,21].includes(id)).map(x=>x[1]),r).slice(0,5));
seq.forEach((id,i)=>{let best=null,cost=Infinity;const wideFirst=wideCount%2===0;if(stage>=4&&id<=5&&!exam)wideCount++;
for(let j=0;j<384;j++){const q=candidate(id,stage,r,exam,oneSlots.has(i)&&ones<5,wideFirst);
if(examUsed?.has(q.expression))continue;const keys=q.terms.filter(Boolean).map(v=>'n'+Math.abs(v));const score=(s.used.has(q.expression)?1e9:0)+keys.reduce((a,k)=>a+(s.freq.get(k)||0),0);
if(score<cost){best=q;cost=score;}}
if(!best)throw Error('問題生成失敗');if(best.terms.includes(-1))ones++;s.used.add(best.expression);examUsed?.add(best.expression);for(const v of best.terms)if(v)s.freq.set('n'+Math.abs(v),(s.freq.get('n'+Math.abs(v))||0)+1);
const key=(exam?'e':'q')+String(i+1).padStart(3,'0');questions[key]=best;questionOrder.push(key);});return {questions,questionOrder};}
function generateRound({roundNumber}={}){if(!Number.isInteger(roundNumber)||roundNumber<1||roundNumber>5)throw Error('roundNumber');const s=state();let result;for(let stage=1;stage<=roundNumber;stage++)result=build(sequence(stage,rngFor(stage,'order')),stage,rngFor(stage,'numbers'),s);return {generationVersion,problemSetId,roundNumber,...result};}
function generateExam({previousExam,previousQuestionIds}={}){const r=Math.random,s=state();for(const id of previousQuestionIds||[])if(typeof id==='string'&&id)s.used.add(id);for(const e of previousExam?.questions||[])if(e?.question?.expression)s.used.add(e.question.expression);return build([...shuffle([1,4,5,shuffle([6,7,8,9],r)[0]],r),...shuffle([shuffle([10,11,12],r)[0],shuffle([13,14,15],r)[0],16],r),...shuffle([18,19,20,21],r).slice(0,3)],2,r,s,true);}
function normalize(x){return typeof x==='string'?x.normalize('NFKC').replace(/[−－]/g,'-').replace(/[*✕]/g,'×').replace(/\s/g,''):'';}
function intermediate(q){if(!q||q.answer===0)return '';const body=q.terms.map(Math.abs).join('×');return q.answer<0?'-('+body+')':body;}
function isStep(q,x){const a=intermediate(q),v=normalize(x);return !!a&&(v===a||(q.answer>0&&v==='+('+a+')'));}
function checkAnswer(q,x){return !!q&&normalize(x)===String(q.answer);}
function judgeInput({question:q,input,acceptedSteps=[],forceTarget=null}={}){
  if(q&&checkAnswer(q,input))return {result:'correct',stage:2};
  if(q&&Array.isArray(acceptedSteps)&&isStep(q,input)){
    if(!acceptedSteps.some(x=>isStep(q,x)))return {result:'intermediate',stage:1};
    if(forceTarget==='final'&&normalize(input)!==normalize(acceptedSteps.at(-1)))return {result:'intermediate',stage:1};
  }
  return {result:'incorrect',stage:null};
}
function getInitialStage(){return 0;}
function getForcedStage({question:q,acceptedSteps=[]}={}){return q&&intermediate(q)&&!acceptedSteps.some(x=>isStep(q,x))?1:'final';}
function getNormalHint({question:q}={}){return hint(q);}
function getForcedHint(ctx={}){return getNormalHint(ctx);}
function getQuestionIdentity(q){return typeof q?.expression==='string'?q.expression:'';}
function hint(q){if(!q)return '';if(q.answer===0)return '0をかけると、積は0になるよ。';if(q.terms.length===2)return q.answer>0?'同じ符号の数の積は正の数になるよ。':'異なる符号の数の積は負の数になるよ。';return q.answer>0?'負の数が偶数個あるとき、積は正の数になるよ。':'負の数が奇数個あるとき、積は負の数になるよ。';}
function getForcedModel(ctx={}){const q=ctx.question;if(!q||ctx.mode==='exam')return '';return ctx.forceTarget==='final'?String(q.answer):intermediate(q);}
root.MathLabMaterial={getForcedModel,learningStageEnd:1,learningClearRate:0.8,prerequisiteMaterials:["112103"],materialId,materialName,materialType:'calculation',generationVersion,problemSetId,supportsExam:true,supportsStageNavigation:true,allowedInputKeys:[...'0123456789','+','-','(',')','*','left','right'],generateRound,generateExam,isCompatibleRound:r=>!!r&&r.generationVersion===generationVersion&&r.problemSetId===problemSetId,getQuestionLabel:q=>(q?.expression||'').replace(/×/g,'\\times '),judgeInput,getInitialStage,getForcedStage,getNormalHint,getForcedHint,getQuestionIdentity};
})(window);