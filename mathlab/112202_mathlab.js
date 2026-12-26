(function(root){
'use strict';
const materialId='112202',materialName='正の数・負の数の除法',generationVersion=3,problemSetId='112202-main';
const ids=(a,b)=>Array.from({length:b-a+1},(_,i)=>a+i);
const A=ids(0,5),B=ids(6,8),C=ids(9,12),D=ids(13,16),E=ids(17,19),F=ids(20,22),AB=[...A,...B],DEF=[...D,...E,...F];
const counts=[
[20,20,20,1,2,1,12,12,12],
[0,0,0,0,0,0,0,0,0,5,5,5,5,8,8,8,8,8,8,8,8,8,8],
[16,16,16,1,2,1,16,16,16],
[0,0,0,0,0,0,0,0,0,5,5,5,5,8,8,8,8,8,8,8,8,8,8],
[2,2,2,1,2,1,6,6,6,2,2,3,3,4,4,4,4,7,7,8,8,8,8]];
function rngFor(r,p){let h=2166136261;for(const c of JSON.stringify([materialId,problemSetId,generationVersion,r,p]))h=Math.imul(h^c.charCodeAt(0),16777619);return ()=>{h=(h+0x6D2B79F5)|0;let t=Math.imul(h^(h>>>15),1|h);t^=t+Math.imul(t^(t>>>7),61|t);return ((t^(t>>>14))>>>0)/4294967296;};}
function shuffle(a,r){a=a.slice();for(let i=a.length-1;i>0;i--){let j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
const expand=(c,group)=>group.flatMap(i=>Array(c[i]||0).fill(i));
function sequence(n,r){const c=counts[n-1];if(n===1)return expand(c,AB);if(n===2)return expand(c,[9,10,...E,11,12,...D,...F]);if(n===3)return shuffle(expand(c,AB),r);if(n===4)return [...expand([0,0,0,0,0,0,0,0,0,2,2,2,2],C),...shuffle(expand(c.map((v,i)=>C.includes(i)?v-2:v),[...C,...DEF]),r)];return [...shuffle(expand(c,AB),r),...expand(c,C),...shuffle(expand(c,DEF),r)];}
function gcd(a,b){a=Math.abs(a);b=Math.abs(b);while(b){[a,b]=[b,a%b];}return a;}
const reduced=(n,d)=>{const g=gcd(n,d);return [n/g*Math.sign(d),Math.abs(d)/g];};
const int=(r,m)=>1+Math.floor(r()*m);
function fraction(r,m){for(let i=0;i<100;i++){let n=int(r,m),d=int(r,m);if(d>1&&gcd(n,d)===1)return [n,d];}return [1,2];}
const plain=(n,d=1)=>d===1?String(n):(n<0?'-':'')+'('+Math.abs(n)+')/('+d+')';
const tex=(n,d=1)=>d===1?String(n):(n<0?'-':'')+'\\dfrac{'+Math.abs(n)+'}{'+d+'}';
const wrap=(s)=>'('+s+')';
function candidate(id,round,r,exam){let m=exam||round<=3?9:20,a,b,signs;
if(id<=8){signs=[[1,-1],[-1,1],[-1,-1],[0,1],[0,-1],[0,1],[1,-1],[-1,1],[-1,-1]][id];let d=id>=6?2+Math.floor(r()*8):int(r,9);if(d===1&&(signs[1]>0||exam||r()>=.1))return null;let n=id>=6?int(r,m):d*int(r,m);if(id>=6&&n%d===0)return null;a=[signs[0]*n,1];b=[signs[1]*d,1];}
else if(id<=12){a=id<=10?[int(r,m),1]:fraction(r,m);if(id===10||id===12)a[0]*=-1;const ans=reduced(a[1],a[0]);return {patternId:id,expression:'\\text{逆数を答えなさい。}\\quad '+tex(...a),answer:plain(...ans),steps:[],numbers:a.map(Math.abs),unit:false};}
else{const group=id<=16?D:id<=19?E:F;signs=(group===D?[[1,1],[1,-1],[-1,1],[-1,-1]]:[[1,-1],[-1,1],[-1,-1]])[group.indexOf(id)];a=group===D?[int(r,m),1]:fraction(r,m);b=group===E?[int(r,9),1]:fraction(r,m);a[0]*=signs[0];b[0]*=signs[1];if(b[0]===1&&b[1]===1)return null;if(b[0]===-1&&b[1]===1&&(exam||r()>=.1))return null;}
const [an,ad]=a,[bn,bd]=b,ans=reduced(an*bd,ad*bn),negative=ans[0]<0,sign=negative?'-':'+';
const bt=id===3?'(+ '+Math.abs(bn)+')':bn<0?wrap(tex(bn,bd)):tex(bn,bd);
const expression=tex(an,ad)+'\\div '+bt.replace(' ','');
const steps=[];
if(id>=6&&id<=8){const raw=(negative?'-':'')+'('+Math.abs(an)+')/('+Math.abs(bn)+')';if(raw!==plain(...ans))steps.push([raw]);}
if(id>=13){const inv=plain(Math.sign(bn)*bd,Math.abs(bn));const first=plain(an,ad)+'*'+(bn<0?wrap(inv):inv);steps.push([first]);const num=Math.abs(an)+'*'+bd,den=ad===1?String(Math.abs(bn)):ad+'*'+Math.abs(bn);const product='('+num+')/('+den+')';steps.push(negative?['-'+product]:['+'+product,product]);}
return {patternId:id,expression,answer:plain(...ans),steps,numbers:[Math.abs(an),ad,Math.abs(bn),bd],unit:bn===-1&&bd===1,cancel:id>=13?Number(gcd(an,bn)>1)+Number(gcd(bd,ad)>1):0};}
function state(){return {used:new Set(),current:new Set(),freq:new Map(),unit:0};}
function choose(id,round,r,s,exam,target){let best=null,cost=Infinity;for(let i=0;i<800;i++){const q=candidate(id,round,r,exam);if(!q||q.unit&&s.unit||exam&&s.current.has(q.expression))continue;const score=(s.current.has(q.expression)?1e9:0)+(target!==undefined&&q.cancel!==target?1e8:0)+(s.used.has(q.expression)?1e6:0)+(q.unit?10:0)+q.numbers.reduce((n,v)=>n+(s.freq.get(v)||0),0);if(score<cost){best=q;cost=score;}}if(!best)throw Error('候補なし:'+id);s.current.add(best.expression);s.used.add(best.expression);if(best.unit)s.unit++;for(const v of best.numbers)s.freq.set(v,(s.freq.get(v)||0)+1);return best;}
function build(seq,n,r,s,exam=false){s.current=new Set();s.unit=0;const questions={},questionOrder=[];const targets=new Map();if(!exam&&[2,4,5].includes(n)){const eligible=seq.map((id,i)=>({id,i})).filter(x=>x.id>=13);const total=eligible.length;const ratios=n===2?[.4,.2]:n===4?[.2,.3]:[.1,.4];const two=shuffle(eligible.filter(x=>x.id>=20),r).slice(0,Math.min(Math.round(total*ratios[1]),eligible.filter(x=>x.id>=20).length));two.forEach(x=>targets.set(x.i,2));const rest=shuffle(eligible.filter(x=>!targets.has(x.i)),r);rest.forEach((x,i)=>targets.set(x.i,i<Math.round(total*ratios[0])?0:1));}seq.forEach((id,i)=>{const key=(exam?'e':'q')+String(i+1).padStart(3,'0');questions[key]=choose(id,n,r,s,exam,targets.get(i));questionOrder.push(key);});return {questions,questionOrder};}
function generateRound({roundNumber}={}){if(!Number.isInteger(roundNumber)||roundNumber<1||roundNumber>5)throw Error('roundNumber');let s=state(),result;for(let n=1;n<=roundNumber;n++)result=build(sequence(n,rngFor(n,'order')),n,rngFor(n,'numbers'),s);return {generationVersion,problemSetId,roundNumber,...result};}
function generateExam({previousExam,previousQuestionIds,roundNumber}={}){const r=Math.random,pick=g=>g[Math.floor(r()*g.length)];return build([...shuffle([pick(ids(0,2)),pick(B)],r),pick([9,10]),pick([11,12]),...shuffle([pick(D),pick(D),pick(E),pick(E),pick(F),pick(F)],r)],1,r,state(),true);}
function normalize(s){return String(s??'').normalize('NFKC').replace(/[×]/g,'*').replace(/−/g,'-').replace(/\s/g,'');}
// Common judgment interface: logical stages are the material's existing ordered step list.
const verdict=(result,stage=null)=>({result,stage});
function reached(ctx){
 if(Number.isInteger(ctx.reachedStage))return ctx.reachedStage;
 let p=0;
 for(const x of ctx.acceptedStageSteps||[]){if(Number.isInteger(x.stage))p=Math.max(p,x.stage);}
 if(!p)for(const x of ctx.acceptedSteps||[]){const i=ctx.question.steps.findIndex(v=>v.includes(normalize(x)));if(i>=0)p=Math.max(p,i+1);}
 return p;
}
function judgeInput(ctx={}){
 const q=ctx.question;if(!q)return verdict('incorrect');
 const s=normalize(ctx.input),p=reached(ctx),required=ctx.mode!=='exam'&&ctx.roundNumber<=2;
 if(s===q.answer&&(!required||p>=q.steps.length))return verdict('correct',q.steps.length+1);
 for(let i=0;i<q.steps.length;i++){
  const stage=i+1;
  if(!q.steps[i].includes(s))continue;
  // The common engine owns the target lock; a mathematically correct earlier
  // stage may be recorded during forced transfer, without reducing reachedStage.
  if(ctx.forceTarget!==null&&ctx.forceTarget!==undefined&&stage<=p)return verdict('intermediate',stage);
  if(stage>p&&(!required||stage===p+1))return verdict('intermediate',stage);
 }
 if(required&&(s===q.answer||q.steps.some((forms,i)=>i+1>p+1&&forms.includes(s))))return verdict('pending');
 return verdict('incorrect');
}
function getForcedStage(ctx={}){const q=ctx.question;if(!q||ctx.mode==='exam')return 'final';const p=reached(ctx);return p<q.steps.length?p+1:'final';}
function hint(ctx={}){const q=ctx.question;if(!q)return '';if(q.patternId<=5)return '同符号なら正、異符号なら負になるよ。';if(q.patternId<=8)return '割られる数を分子、割る数を分母にしよう。';if(q.patternId<=12)return '分子と分母を入れ替えよう。符号はそのまま。';return reached(ctx)===0?'割る数を逆数にして、乗法に直そう。':'符号を決めて、分子どうし、分母どうしをかけよう。';}
function getNormalHint(ctx={}){return ctx.mode!=='exam'&&(ctx.roundNumber||1)<=2?hint(ctx):'';}
function getForcedHint(ctx={}){if(ctx.mode==='exam')return '';if(ctx.forceTarget==='final'||getForcedStage(ctx)==='final')return '答えをもう一度入力しよう。';return hint(ctx);}
function getQuestionIdentity(q){return typeof q?.expression==='string'?q.expression:'';}
function getForcedModel(ctx={}){const q=ctx.question;if(!q||ctx.mode==='exam')return '';return ctx.forceTarget==='final'?String(q.answer):q.steps[ctx.forceTarget-1]?.[0];}
root.MathLabMaterial={getForcedModel,learningStageEnd:2,learningClearRate:0.8,prerequisiteMaterials:["112201"],materialId,materialName,materialType:'calculation',generationVersion,problemSetId,supportsExam:true,supportsStageNavigation:true,allowedInputKeys:[...'0123456789+-*()','frac','left','right'],generateRound,generateExam,isCompatibleRound:r=>!!r&&r.generationVersion===generationVersion&&r.problemSetId===problemSetId,getQuestionLabel:q=>q?.expression||'',judgeInput,getForcedStage,getNormalHint,getForcedHint,getQuestionIdentity};
})(window);