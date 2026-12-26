'use strict';
const assert=require('node:assert/strict'), vm=require('node:vm'), fs=require('node:fs'),crypto=require('node:crypto'),path=require('node:path');
function adapter(file){const c=vm.createContext({});c.window=c;vm.runInContext(fs.readFileSync(file,'utf8'),c,{filename:file});return c.MathLabMaterial;}
const A=adapter(path.join(__dirname,'../mathlab/112104_mathlab.js')),old=process.argv[2]?adapter(process.argv[2]):null;
let checks=0;function ok(v,m){assert.ok(v,m);checks++;}function eq(a,b,m){assert.equal(a,b,m);checks++;}
const gcd=(a,b)=>b?gcd(b,a%b):a<0n?-a:a, lcm=(a,b)=>a/gcd(a,b)*b;
const serial=x=>JSON.stringify(x);
function arithmetic(q){const d=q.terms.reduce((t,x)=>lcm(t,BigInt(x[1])),1n), n=q.terms.reduce((t,[num,den],i)=>t+BigInt(num*(i===0?1:q.operators[i-1]))*(d/BigInt(den)),0n),g=gcd(n,d);
 eq(n/g,BigInt(q.answerPair[0]),'numerator');eq(d/g,BigInt(q.answerPair[1]),'denominator');eq(String(n/g)+(d/g===1n?'':'/'+String(d/g)),q.answer,'answer');eq(Number(d),q.lcm,'lcm');eq(Number(n),q.sumNumerator,'sum');
 const id=JSON.stringify(q.terms.map(([n,d],i)=>[n*(i===0?1:q.operators[i-1]),d]).sort((a,b)=>a[0]-b[0]||a[1]-b[1]));eq(id,q.identity,'identity');}
function verdict(q,ctx,input){return A.judgeInput({...ctx,question:q,input});}
function progress(q,ctx,wrongTarget=null){const target=wrongTarget??A.getForcedStage({...ctx,question:q});const model=A.getForcedModel({...ctx,question:q,forceTarget:target});const v=verdict(q,{...ctx,forceTarget:target},model);eq(v.result,target==='final'?'correct':'intermediate',model);if(target!=='final'){eq(v.stage,target);ctx.acceptedStageSteps.push({input:model,stage:v.stage});ctx.acceptedSteps.push(model);ctx.reachedStage=v.stage;}return v;}
let formal=[],seen=new Set(),learning=0;
for(let stage=1;stage<=5;stage++){
 const r=A.generateRound({roundNumber:stage}),ids=r.questionOrder;eq(ids.length,100);ok(A.isCompatibleRound(r));if(old)eq(serial(r),serial(old.generateRound({roundNumber:stage})),'approved source complete equality');
 for(let i=0;i<100;i++){const q=r.questions[ids[i]],n=(stage-1)*100+i+1;eq(q.number,n);ok(A.validateQuestion(q));ok(!seen.has(q.identity));seen.add(q.identity);formal.push(q);arithmetic(q);const isLearning=n<=100||n>=181&&n<=200;eq(q.learning,isLearning);if(isLearning)learning++;
 let ctx={roundNumber:stage,mode:'practice',acceptedSteps:[],acceptedStageSteps:[],reachedStage:0,forceTarget:null};
 const need=isLearning&&new Set(q.terms.map(t=>t[1])).size>1;eq(verdict(q,ctx,q.answer).result,need?'pending':'correct');eq(verdict(q,ctx,'999999').result,'incorrect');
 if(need)progress(q,ctx,2);progress(q,ctx,'final');
 const tampered=JSON.parse(serial(r));tampered.questions[ids[i]].answer='999999';eq(A.isCompatibleRound(tampered),false);
 }
}
eq(learning,120);eq(seen.size,500);
let examSets=0,examQuestions=0;const signDraws=[];
for(let stage=1;stage<=5;stage++)for(let seed=0;seed<30;seed++){
 let draw;const r=A.generateExam({stage,seed,diagnostic:x=>{draw=x;}});eq(r.examStage,stage);ok(draw);signDraws.push({stage,seed,...draw});eq(r.questionOrder.length,6);const identities=new Set();let two=0;
 for(const id of r.questionOrder){const q=r.questions[id];ok(A.validateExamQuestion(q,{stage}));arithmetic(q);eq(q.learning,false);ok(!identities.has(q.identity));identities.add(q.identity);if(q.terms.length===2)two++;eq(verdict(q,{mode:'exam',roundNumber:stage,acceptedStageSteps:[]},q.answer).result,'correct');examQuestions++;}
 eq(two,[6,5,4,4,3][stage-1]);const three=r.questionOrder.map(id=>r.questions[id]).filter(q=>q.terms.length===3);eq(new Set(three.map(q=>q.operatorPattern)).size,three.length);ok(three.every(q=>q.negativeOperands!==0||q.answerSign===-1));eq(draw.threeInitial.length,three.length);eq(draw.threeAccepted.length,three.length);if(stage>=4){ok(['e+','e-'].includes(draw.schoolInitial));eq(r.questionOrder.map(id=>r.questions[id]).find(q=>q.signGroup==='e+'||q.signGroup==='e-').signGroup,draw.schoolAccepted);}examSets++;
}
const q={terms:[[1,2],[1,3]],operators:[1],lcm:6,converted:[3,2],sumNumerator:5,answerPair:[5,6],answer:'5/6',learning:true};
const ctx={mode:'practice',question:q,acceptedStageSteps:[],acceptedSteps:[],reachedStage:0};
eq(A.judgeInput({...ctx,input:'(6)/(12)+(4)/(12)'}).result,'pending');
eq(A.judgeInput({...ctx,mode:'exam',input:'(6)/(12)+(4)/(12)'}).result,'pending');
eq(A.judgeInput({...ctx,mode:'exam',input:'(6)/(12)+(4)/(12)'}).pendingReason,'range');
eq(A.getIncorrectStage({...ctx,input:'(1)/(6)+(1)/(6)'}),2);
console.log(JSON.stringify({checks,formal:formal.length,learning,examSets,examQuestions,practiceHash:crypto.createHash('sha256').update(serial(formal)).digest('hex'),approvedSourceCompared:!!old,signDraws}));
