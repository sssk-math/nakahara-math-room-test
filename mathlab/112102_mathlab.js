(function (root) {
'use strict';
const MATERIAL_ID='112102', MATERIAL_NAME='正の数・負の数の減法';
const GENERATION_VERSION=2, PROBLEM_SET_ID='112102-main', QUESTIONS_PER_ROUND=100;
const FIRST_ROUND_SEQUENCE=[
 ...Array.from({length:16},(_,id)=>Array(5).fill(id)).flat(),
 5,15, 6,7,8,9,10,11, 11,11, 0,1,2,12, 14,14, 3,4,13,14
];
const LATER_ROUND_COUNTS={8:10,9:12,10:11,11:20,12:12,13:12,14:11,15:12};
function fnv1a(text){let h=0x811c9dc5;for(let i=0;i<text.length;i++){h^=text.charCodeAt(i);h=Math.imul(h,0x01000193);}return h>>>0;}
function mulberry32(seed){let a=seed>>>0;return function(){a=(a+0x6D2B79F5)|0;let t=Math.imul(a^(a>>>15),1|a);t^=t+Math.imul(t^(t>>>7),61|t);return ((t^(t>>>14))>>>0)/4294967296;};}
function createRandom(round,purpose){return mulberry32(fnv1a(JSON.stringify([MATERIAL_ID,PROBLEM_SET_ID,GENERATION_VERSION,round,purpose])));}
function shuffle(items,rng){const a=items.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
function makeSequence(round){
 if(round===1)return FIRST_ROUND_SEQUENCE.slice();
 const a=[];Object.keys(LATER_ROUND_COUNTS).map(Number).sort((x,y)=>x-y).forEach(id=>{for(let i=0;i<LATER_ROUND_COUNTS[id];i++)a.push(id);});
 return shuffle(a,createRandom(round,'question-order'));
}
function valid(id,a,b){
 switch(id){
 case 0:return a>b; case 1:return true; case 2:return b>a;
 case 3:case 4:case 10:return a===b; case 5:return b>a;
 case 6:return true; case 7:return a>b; case 8:return true;
 case 9:return b>a; case 11:return b>a;
 case 12:case 13:case 14:return true; case 15:return a>b;
 default:return false;
 }
}
function signs(id){
 return {0:['p','p'],1:['p','n'],2:['n','n'],3:['p','p'],4:['n','n'],5:['p','p'],6:['n','p'],7:['n','n'],8:['p','n'],9:['n','n'],10:['n','n'],11:['p','p'],12:['n','p'],13:['n','p'],14:['n','p'],15:['n','n']}[id];
}
function makeQuestion(id,a,b){
 const s=signs(id),minuend=s[0]==='n'?-a:a,subtrahend=s[1]==='n'?-b:b;
 return {patternId:id,minuend,subtrahend,left:minuend,right:subtrahend,answer:minuend-subtrahend};
}
function candidatePool(id,max){
 const pool=[];for(let a=1;a<=max;a++)for(let b=1;b<=max;b++)if(valid(id,a,b))pool.push(makeQuestion(id,a,b));
 return pool;
}
function problemKey(q){return String(q.minuend)+','+String(q.subtrahend);}
function candidate(id,max,rng,used){
 const pool=candidatePool(id,max);
 if(!pool.length)throw Error('問題候補を生成できません。patternId='+id);
 const unused=pool.filter(q=>!used.has(problemKey(q)));
 const selectable=unused.length?unused:pool;
 return selectable[Math.floor(rng()*selectable.length)];
}
function generateRound({roundNumber}={}){
 if(!Number.isInteger(roundNumber)||roundNumber<1)throw Error('roundNumberは1以上の整数で指定してください。');
 const sequence=makeSequence(roundNumber);if(sequence.length!==100)throw Error('出題数が100問ではありません。');
 const max=roundNumber<=3?9:20,rng=createRandom(roundNumber,'number-selection'),questions={},questionOrder=[],used=new Set();
 sequence.forEach((id,i)=>{const qid='q'+String(i+1).padStart(3,'0'),q=candidate(id,max,rng,used);questions[qid]=q;used.add(problemKey(q));questionOrder.push(qid);});
 return {generationVersion:GENERATION_VERSION,problemSetId:PROBLEM_SET_ID,roundNumber,questions,questionOrder};
}
function getQuestionLabel(q){
 if(!q||!Number.isInteger(q.patternId)||!Number.isInteger(q.minuend)||!Number.isInteger(q.subtrahend))return '';
 const id=q.patternId,a=Math.abs(q.minuend),b=Math.abs(q.subtrahend);
 switch(id){
 case 0:return '(+'+a+')-(+'+b+')';
 case 1:return '(+'+a+')-(-'+b+')';
 case 2:return '(-'+a+')-(-'+b+')';
 case 3:return '(+'+a+')-(+'+b+')';
 case 4:return '(-'+a+')-(-'+b+')';
 case 5:return '(+'+a+')-(+'+b+')';
 case 6:return '(-'+a+')-(+'+b+')';
 case 7:return '(-'+a+')-(-'+b+')';
 case 8:return a+'-(-'+b+')';
 case 9:return '-'+a+'-(-'+b+')';
 case 10:return '-'+a+'-(-'+b+')';
 case 11:return a+'-'+b;
 case 12:return '-'+a+'-(+'+b+')';
 case 13:return '(-'+a+')-'+b;
 case 14:return '-'+a+'-'+b;
 case 15:return '-'+a+'-(-'+b+')';
 default:return '';
 }
}
// 減法の途中式：ひく数の符号を反対にして、括弧を外す。
function getIntermediateExpression(q){
 if(!q||!Number.isInteger(q.minuend)||!Number.isInteger(q.subtrahend))return '';
 const first=String(q.minuend);
 const second=q.subtrahend<0?'+'+Math.abs(q.subtrahend):'-'+Math.abs(q.subtrahend);
 return first+second;
}
function checkIntermediateExpression(q,input){
 if(typeof input!=='string')return false;
 const expected=getIntermediateExpression(q);
 return !!expected&&input.replace(/\s/g,'')===expected;
}
function getQuestionHint(q,incorrectCount){
 if(!q||!Number.isFinite(incorrectCount)||incorrectCount<=0)return '';
 return incorrectCount===1
  ?'ひく数の符号に注目しよう。'
  :'ひく数の符号を反対にして、かっこを外そう。';
}
function getIntermediateExpressionHint(){
 return 'ひく数の符号を反対にして、かっこを外そう。';
}
function checkAnswer(q,answer){
 if(!q||typeof answer!=='string')return false;
 const value=answer.trim();
 if(q.answer===0)return value==='0';
 if(q.answer>0)return /^[1-9]\d*$/.test(value)&&Number(value)===q.answer;
 if(q.answer<0)return /^-[1-9]\d*$/.test(value)&&Number(value)===q.answer;
 return false;
}
function generateExam({previousExam,previousQuestionIds}={}){
 const rng=Math.random;
 const groups=[[1],[0,3,5],[2,4,7],[6]];
 const first=shuffle(groups,rng).slice(0,2).map(group=>group[Math.floor(rng()*group.length)]);
 const sequence=first.concat(shuffle([8,9,10,11,12,13,14,15],rng));
 const previous=new Set(Array.isArray(previousQuestionIds)&&previousQuestionIds.length?previousQuestionIds.filter(x=>typeof x==='string'&&x.length):(Array.isArray(previousExam?.questions)?previousExam.questions:[]).map(x=>getQuestionIdentity(x?.question)).filter(Boolean));
 const used=new Set(),questions={},questionOrder=[];
 sequence.forEach((id,i)=>{
  const pool=candidatePool(id,9);
  const unused=pool.filter(q=>!used.has(problemKey(q)));
  const fresh=unused.filter(q=>!previous.has(problemKey(q)));
  const selectable=fresh.length?fresh:unused;
  if(!selectable.length)throw Error('検定問題を生成できません。patternId='+id);
  const q=selectable[Math.floor(rng()*selectable.length)],qid='e'+String(i+1).padStart(3,'0');
  used.add(problemKey(q));questions[qid]=q;questionOrder.push(qid);
 });
 return {questions,questionOrder};
}
function isCompatibleRound(round){return !!round&&round.generationVersion===GENERATION_VERSION&&round.problemSetId===PROBLEM_SET_ID;}
// A stage is a mathematical milestone, not the number of submitted inputs.
function hasMeaningfulIntermediate(question){
  const expression=getIntermediateExpression(question);
  return !!expression && expression.replace(/\s/g,'')!==getQuestionLabel(question).replace(/\s/g,'');
}
function getQuestionIdentity(question){ return question&&Number.isInteger(question.minuend)&&Number.isInteger(question.subtrahend)?problemKey(question):''; }
function judgeInput({question,input,acceptedSteps=[],roundNumber,mode,reachedStage=0}={}){
  const hasIntermediate=!!getIntermediateExpression(question);
  // Exam always retains the previous signed-answer convention (round 2).
  if(checkAnswer(question,input,mode==='exam'?2:roundNumber))return {result:'correct',stage:hasIntermediate?2:1};
  if(hasIntermediate&&reachedStage<1&&acceptedSteps.length===0&&checkIntermediateExpression(question,input))return {result:'intermediate',stage:1};
  return {result:'incorrect',stage:null};
}
function getForcedStage({question,acceptedSteps=[],reachedStage=0,mode}={}){
  if(mode==='exam')return null;
  return hasMeaningfulIntermediate(question)&&reachedStage<1&&acceptedSteps.length===0?1:'final';
}
function getNormalHint({question,acceptedSteps=[],reachedStage=0,stageIncorrectCount=0,mode}={}){
  if(mode==='exam'||!question)return '';
  if(reachedStage>=1||acceptedSteps.length>0||!hasMeaningfulIntermediate(question))return '式を計算して、答えを入力しよう。';
  return getQuestionHint(question,Math.max(1,stageIncorrectCount));
}
function getForcedHint({question,forceTarget,acceptedSteps=[],reachedStage=0,mode}={}){
  if(mode==='exam'||!question)return '';
  const target=forceTarget??getForcedStage({question,acceptedSteps,reachedStage,mode});
  return target==='final'?'式を計算して、答えを入力しよう。':getIntermediateExpressionHint(question);
}
function getForcedModel(ctx={}){const q=ctx.question;if(!q||ctx.mode==='exam')return '';return ctx.forceTarget==='final'?String(q.answer):getIntermediateExpression(q);}
root.MathLabMaterial={getForcedModel,learningStageEnd:1,learningClearRate:0.8,prerequisiteMaterials:["112101"],judgeInput,getForcedStage,getNormalHint,getForcedHint,getQuestionIdentity,
 materialId:MATERIAL_ID,materialType:'calculation',materialName:MATERIAL_NAME,
 intermediateExpressionPrompt:'ひく数の符号を反対にして、かっこを外そう。',
 supportsExam:true,supportsStageNavigation:true,
 generationVersion:GENERATION_VERSION,problemSetId:PROBLEM_SET_ID,
 allowedInputKeys:['0','1','2','3','4','5','6','7','8','9','+','-','(',')','left','right'],
 generateRound,generateExam,isCompatibleRound,getQuestionLabel,getIntermediateExpression
};
})(window);