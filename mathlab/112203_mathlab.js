(function(root){
'use strict';
const materialId='112203',materialName='正の数・負の数の乗法、除法',generationVersion=1,problemSetId='112203-main';
const ops=['*÷','÷*','÷÷','**÷','*÷*','÷**','*÷÷','÷*÷','÷÷*','÷÷÷'];
const range=(a,b)=>Array.from({length:b-a+1},(_,i)=>a+i);
function rngFor(n,p){let h=2166136261;for(const c of JSON.stringify([materialId,n,p]))h=Math.imul(h^c.charCodeAt(0),16777619);return ()=>{h=(h+0x6D2B79F5)|0;let t=Math.imul(h^(h>>>15),1|h);t^=t+Math.imul(t^(t>>>7),61|t);return ((t^(t>>>14))>>>0)/4294967296;};}
function shuffle(a,r){a=a.slice();for(let i=a.length-1;i>0;i--){let j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
const gcd=(a,b)=>b?gcd(b,a%b):Math.abs(a);
const prod=a=>a.reduce((x,y)=>x*y,1);
const frac=(a,b)=>'('+a+')/('+b+')';
const signed=(s,x)=>s<0?'-'+x:x;
const term=x=>x<0?'('+x+')':String(x);
function group(ids,n,f,r){const a=shuffle(ids,r);return Array.from({length:n},(_,i)=>[a[i%a.length],f]);}
function sequence(n,r){if(n===1){const a=range(0,2),mid=shuffle(a.flatMap(id=>Array(11).fill(id)),r);return [...a.flatMap(id=>Array.from({length:10},()=>[id,false])),...a.flatMap(id=>Array.from({length:10},()=>[id,true])),...mid.map((id,i)=>[id,i>=16]),...range(3,9).map(id=>[id,false])];}const c=[[45,45,7,3],[35,45,10,10],[25,45,15,15],[20,40,20,20]][n-2];return shuffle(c.flatMap((v,i)=>group(i<2?range(0,2):range(3,9),v,i%2===1,r)),r);}
function candidate(id,f,n,r,unit){const op=ops[id],max=(id<3?[5,5,6,7,9]:[3,3,4,5,6])[n-1];const t=Array.from({length:op.length+1},()=>2+Math.floor(r()*(max-1)));if(unit)t[Math.floor(r()*t.length)]=1;const den=t.filter((_,i)=>i&&op[i-1]==='÷');let num=t.filter((_,i)=>!i||op[i-1]==='*');let d=prod(den),a=prod(num);if(!f&&a%d){if(t[0]===1)return null;let k=d/gcd(a,d);if(t[0]*k>81)return null;t[0]*=k;num=t.filter((_,i)=>!i||op[i-1]==='*');a=prod(num);}if((a%d!==0)!==f)return null;const terms=t.map(v=>v===1?-1:v*(r()<.5?-1:1));if(terms.every(v=>v>0))terms[0]*=-1;const sign=terms.filter(v=>v<0).length%2?-1:1,g=gcd(a,d);const expression=terms.map((v,i)=>(i?(op[i-1]==='*'?'×':'÷'):'')+term(v)).join('');
const first=terms.map((v,i)=>!i||op[i-1]==='*'?term(v):v<0?'(-'+frac(1,-v)+')':frac(1,v)).join('*');
const abs=terms.map((v,i)=>!i||op[i-1]==='*'?String(Math.abs(v)):frac(1,Math.abs(v))).join('*');
const third=frac(num.join('*'),den.join('*'));
return {patternId:id,terms,expression,answer:signed(sign,d/g===1?String(a/g):frac(a/g,d/g)),sign,num,den,steps:[[first],sign<0?['-('+abs+')']:[abs,'+('+abs+')'],sign<0?['-'+third]:[third,'+'+third]]};}
function build(seq,n,r,used,exam=false){const questions={},questionOrder=[],freq=new Map();let units=0;const slots=new Set(exam?[]:shuffle(range(0,seq.length-1),r).slice(0,5));seq.forEach(([id,f],i)=>{let best=null,cost=Infinity;for(let j=0;j<1200;j++){let q=candidate(id,f,n,r,slots.has(i)&&units<5&&j%3===0);if(!q||exam&&used.has(q.expression))continue;let score=(used.has(q.expression)?1e9:0)+q.terms.reduce((s,v)=>s+(freq.get(Math.abs(v))||0),0);if(score<cost){best=q;cost=score;}}if(!best)throw Error('候補なし:'+id);if(best.terms.includes(-1))units++;used.add(best.expression);for(const v of best.terms)freq.set(Math.abs(v),(freq.get(Math.abs(v))||0)+1);let k=(exam?'e':'q')+String(i+1).padStart(3,'0');questions[k]=best;questionOrder.push(k);});return {questions,questionOrder};}
function generateRound({roundNumber:n}={}){if(!Number.isInteger(n)||n<1||n>5)throw Error('roundNumber');let used=new Set(),out;for(let i=1;i<=n;i++)out=build(sequence(i,rngFor(i,'order')),i,rngFor(i,'numbers'),used);return {generationVersion,problemSetId,roundNumber:n,...out};}
function generateExam({previousExam,previousQuestionIds,roundNumber}={}){let r=Math.random;return build([...shuffle(range(0,2).flatMap(id=>[[id,false],[id,true]]),r),...shuffle(shuffle(range(3,9),r).slice(0,4).map((id,i)=>[id,i>=2]),r)],1,r,new Set(),true);}
const norm=s=>String(s??'').normalize('NFKC').replace(/[×✕]/g,'*').replace(/−/g,'-').replace(/\s/g,'');
function parse(s){let m=norm(s).match(/^([+-]?)\((\d+(?:\*\d+)*)\)\/\((\d+(?:\*\d+)*)\)$/);if(!m)return null;let a=m[2].split('*').map(Number),b=m[3].split('*').map(Number);return a.concat(b).every(x=>Number.isSafeInteger(x)&&x>0&&x<=6561)?{sign:m[1]==='-'?-1:1,a,b}:null;}
const sorted=a=>a.slice().sort((x,y)=>x-y).join(',');
function third(q,s){let p=parse(s);return !!p&&p.sign===q.sign&&sorted(p.a)===sorted(q.num)&&sorted(p.b)===sorted(q.den);}
// Logical stage numbers: inverse=1, sign=2, common fraction=3,
// repeatable cancellation=4, final answer=5. No stage is inferred by count.
const verdict=(result,stage=null)=>({result,stage});
function stageState(ctx){
 const q=ctx.question;let p=Number.isInteger(ctx.reachedStage)?ctx.reachedStage:0,last={a:q.num,b:q.den};
 const entries=ctx.acceptedStageSteps||[];
 if(entries.length){
  for(const x of entries){if(Number.isInteger(x.stage))p=Math.max(p,x.stage);if(x.stage===4){const v=parse(x.input);if(v)last=v;}}
 }else for(const x of ctx.acceptedSteps||[]){
  const s=norm(x);if(q.steps[0].includes(s))p=Math.max(p,1);else if(q.steps[1].includes(s))p=Math.max(p,2);else if(third(q,s))p=Math.max(p,3);
  else if(cancellation(q,s,last)){const v=parse(s);if(v){p=Math.max(p,4);last=v;}}
 }
 return {p,last};
}
function factorsReduce(old,next){old=old.filter(x=>x!==1);next=next.filter(x=>x!==1);if(next.length>old.length)return false;function rec(i,arr){if(i===next.length)return true;for(let j=0;j<arr.length;j++)if(arr[j]%next[i]===0&&rec(i+1,arr.filter((_,k)=>k!==j)))return true;return false;}return rec(0,old);}
function cancellation(q,s,last){let v=parse(s);if(!v||v.sign!==q.sign)return false;let a=prod(last.a),b=prod(last.b),c=prod(v.a),d=prod(v.b);return c<a&&d<b&&a%c===0&&b%d===0&&a/c===b/d&&factorsReduce(last.a,v.a)&&factorsReduce(last.b,v.b);}
function judgeInput(ctx={}){
 const q=ctx.question;if(!q)return verdict('incorrect');
 const s=norm(ctx.input),{p,last}=stageState(ctx),required=ctx.mode!=='exam'&&ctx.roundNumber===1;
 const forced=ctx.forceTarget!==null&&ctx.forceTarget!==undefined;
 if(s===q.answer&&(!required||p>=3))return verdict('correct',5);
 // Before a forced target, valid earlier stages remain acceptable but do not release the lock.
 if((p<1||forced)&&q.steps[0].includes(s))return verdict('intermediate',1);
 if((p<2||forced)&&q.steps[1].includes(s))return verdict('intermediate',2);
 if((p<3||forced)&&third(q,s))return verdict('intermediate',3);
 if((p>=3||!required)&&cancellation(q,s,last))return verdict('intermediate',4);
 if(required&&p<3&&(s===q.answer||cancellation(q,s,last)))return verdict('pending');
 return verdict('incorrect');
}
function getForcedStage(ctx={}){if(!ctx.question||ctx.mode==='exam')return 'final';return stageState(ctx).p<3?3:'final';}
function hint(ctx={}){if(!ctx.question)return '';return stageState(ctx).p<3?(ctx.pending?'1つの分数にまとめよう。':'符号を決めて、1つの分数にまとめよう。'):'約分して答えを求めよう。';}
function getNormalHint(ctx={}){return ctx.mode!=='exam'&&(ctx.roundNumber||1)<=1?hint(ctx):'';}
function getForcedHint(ctx={}){if(ctx.mode==='exam')return '';return ctx.forceTarget==='final'||getForcedStage(ctx)==='final'?'答えをもう一度入力しよう。':hint(ctx);}
function getQuestionIdentity(q){return typeof q?.expression==='string'?q.expression:'';}
function getForcedModel(ctx={}){const q=ctx.question;if(!q||ctx.mode==='exam')return '';return ctx.forceTarget==='final'?String(q.answer):q.steps[ctx.forceTarget-1]?.[0];}
root.MathLabMaterial={getForcedModel,learningStageEnd:1,learningClearRate:0.8,prerequisiteMaterials:["112201","112202"],materialId,materialName,materialType:'calculation',generationVersion,problemSetId,supportsExam:true,supportsStageNavigation:true,allowedInputKeys:[...'0123456789+-*()','frac','left','right'],generateRound,generateExam,isCompatibleRound:r=>!!r&&r.generationVersion===generationVersion&&r.problemSetId===problemSetId,getQuestionLabel:q=>(q?.expression||'').replace(/×/g,'\\times ').replace(/÷/g,'\\div '),judgeInput,getForcedStage,getNormalHint,getForcedHint,getQuestionIdentity};
})(window);