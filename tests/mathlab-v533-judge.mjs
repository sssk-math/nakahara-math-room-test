import assert from 'node:assert/strict';
import fs from 'node:fs';import vm from 'node:vm';import path from 'node:path';import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..'),prior=process.env.PRE_ROOT||path.resolve(root,'../pre');
const mainRoot=process.env.MAIN_ROOT;assert.ok(mainRoot,'MAIN_ROOT must point to the verified latest main 112101 source');
const ids=['112101','112102','112103','112201','112202','112203'];
let random;const rng=seed=>()=>{seed=(seed*1664525+1013904223)>>>0;return seed/2**32;};
const load=(base,id)=>{const w={window:{crypto:{getRandomValues(arr){for(let i=0;i<arr.length;i++)arr[i]=Math.floor(random()*2**32);return arr;}}},Math:Object.create(Math)};w.Math.random=()=>random();vm.runInNewContext(fs.readFileSync(path.join(base,'mathlab',id+'_mathlab.js'),'utf8'),w);return w.window.MathLabMaterial;};
const json=x=>JSON.parse(JSON.stringify(x));const prod=a=>a.reduce((x,y)=>x*y,1),sum=a=>a.reduce((x,y)=>x+y,0);
const gcd=(a,b)=>b?gcd(b,a%b):Math.abs(a);
const fmt=(n,d)=>{const g=gcd(n,d);n=n/g*Math.sign(d);d=Math.abs(d/g);return d===1?String(n):(n<0?'-':'')+'('+Math.abs(n)+')/('+d+')';};
const tex=x=>{const m=x.match(/(-?)\\dfrac\{(\d+)\}\{(\d+)\}/);if(m)return [(m[1]==='-'?-1:1)*+m[2],+m[3]];return [Number(x.replace(/[()\s]/g,'')),1];};
function arithmetic(id,q){if(id==='112101')return String(q.left+q.right);if(id==='112102')return String(q.minuend-q.subtrahend);if(id==='112103')return String(sum(q.terms));if(id==='112201')return String(prod(q.terms));if(id==='112202'){if(q.patternId>=9&&q.patternId<=12){const [n,d]=tex(q.expression.split('\\quad ')[1]);return fmt(d,n);}const [a,b]=q.expression.split('\\div ').map(tex);return fmt(a[0]*b[1],a[1]*b[0]);}const ops=[...q.expression].filter(x=>x==='×'||x==='÷');let n=q.terms[0],d=1;ops.forEach((op,i)=>{if(op==='×')n*=q.terms[i+1];else d*=q.terms[i+1];});return fmt(n,d);}
function cancellation(q){let a=q.num.slice(),b=q.den.slice();for(let i=0;i<a.length;i++)for(let j=0;j<b.length;j++){const g=gcd(a[i],b[j]);if(g>1){a[i]/=g;b[j]/=g;return {text:(q.sign<0?'-':'')+'('+a.join('*')+')/('+b.join('*')+')',a,b};}}return null;}
const totals={};let errors=[];function verify(label,fn){try{fn()}catch(e){errors.push(label+': '+e.message);if(errors.length<=20)console.error(errors.at(-1));}}
console.log('112101 exam exact comparator: verified latest main; all older judgment, exercise and other five exam comparisons unchanged');
for(const id of ids){
 const m=load(root,id),old=load(prior,id),examBaseline=id==='112101'?load(mainRoot,id):old,c={rounds:0,exerciseQuestions:0,examSets:0,examQuestions:0,oracle:0,baseline:0,expectedPending:0,force:0,hints:0};
 const result=(ctx,expected,stage)=>{const label=id+' '+JSON.stringify({q:ctx.question.expression||ctx.question,round:ctx.roundNumber,input:ctx.input,p:ctx.reachedStage,force:ctx.forceTarget,mode:ctx.mode});c.oracle++;verify(label,()=>assert.deepEqual(json(m.judgeInput(ctx)),{result:expected,stage}));const prev=expected==='pending'?'incorrect':expected;c.baseline++;verify(label+' PRE',()=>assert.deepEqual(json(old.judgeInput(ctx)),{result:prev,stage:expected==='pending'?null:stage}));if(expected==='pending')c.expectedPending++;};
 const force=(ctx,want)=>{c.force++;verify(id+' force '+JSON.stringify(ctx),()=>{assert.equal(m.getForcedStage(ctx),want);assert.equal(old.getForcedStage(ctx),want);});};
 function probes(q,r,mode){
   const answer=arithmetic(id,q);verify(id+' independent arithmetic',()=>assert.equal(String(q.answer),answer));
   const base={question:q,roundNumber:r,mode,acceptedSteps:[],acceptedStageSteps:[],reachedStage:0,forceTarget:null};
   const check=(input,expect,stage,extra={})=>result({...base,...extra,input},expect,stage);
   if(+id<112202){
     const stage=id==='112103'?4:id==='112201'?2:m.getIntermediateExpression(q)?2:1;
     check(answer,'correct',stage);check('  '+answer+'  ','correct',stage);
     for(const x of ['', 'xxx','0'+answer,answer+'x',String(Number(answer)+1000)])check(x,'incorrect',null);
     if(Number(answer)>0)check('+'+answer,id==='112101'&&mode!=='exam'&&r===1?'correct':'incorrect',id==='112101'&&mode!=='exam'&&r===1?stage:null);
     else if(answer==='0'){check('-0','incorrect',null);check('+0','incorrect',null);}
     // Compare all valid-looking intermediate expressions and malformed inputs with pre.
     const candidates=new Set([m.getIntermediateExpression?.(q),q.expression,q.terms?.join('+'),q.terms?.join('*'),q.terms?.filter(x=>x>0).join('+')+q.terms?.filter(x=>x<0).join('')]);
     if(q.terms?.length){const a=q.terms.map(Math.abs).join('*');candidates.add((Number(answer)<0?'-':'')+'('+a+')');}
     for(const input of candidates){if(typeof input!=='string'||!input)continue;const ctx={...base,input};c.baseline++;verify(id+' legacy probe',()=>assert.deepEqual(json(m.judgeInput(ctx)),json(old.judgeInput(ctx))));}
     return;
   }
   const stages=id==='112202'?q.steps.length:3;
   const required=mode!=='exam'&&(id==='112202'?r<=2:r===1);
   const lastStage=id==='112202'?stages+1:5;
   for(let p=0;p<=stages;p++){
     const acceptedStageSteps=q.steps.slice(0,p).map((forms,j)=>({input:forms[0],stage:j+1}));
     const reached={reachedStage:p,acceptedStageSteps,acceptedSteps:acceptedStageSteps.map(x=>x.input)};
     for(const forceTarget of [null,mode==='exam'?'final':id==='112203'?(p<3?3:'final'):(p<stages?p+1:'final')]){
       const extra={...reached,forceTarget};
       check(answer,required&&p<stages?'pending':'correct',required&&p<stages?null:lastStage,extra);
       for(const x of ['', 'wrong',answer+'x','(0)/(0)','-0'])check(x,'incorrect',null,extra);
       q.steps.forEach((forms,j)=>{for(const s of forms){const k=j+1;
         let expected,stage=null;
         if(s===answer&&(!required||p>=stages)){expected='correct';stage=lastStage;}
         else if(k<=p&&forceTarget!==null||k>p&&(id==='112203'||!required||k===p+1)){expected='intermediate';stage=k;}
         else if(required&&(s===answer||id==='112202'&&k>p+1)){expected='pending';}
         else expected='incorrect';
         check(s,expected,stage,extra);
       }});
       if(id==='112203'){
         const v=cancellation(q);if(v){const expected=v.text===answer&&(!required||p>=3)?'correct':required&&p<3?'pending':'intermediate';
           check(v.text,expected,expected==='correct'?5:expected==='intermediate'?4:null,extra);
           const wrong=(q.sign<0?'':'-')+v.text.replace(/^-/,'');check(wrong,'incorrect',null,extra);
         }
       }
     }
     force({...base,...reached},mode==='exam'?'final':id==='112203'?(p<3?3:'final'):(p<stages?p+1:'final'));
     if(id==='112203'&&required&&p<3){c.hints++;verify('112203 pending hint',()=>assert.equal(m.getNormalHint({...base,...reached,pending:true}),'1つの分数にまとめよう。'));}
   }
 }
 for(let r=1;r<=5;r++){const a=m.generateRound({roundNumber:r}),b=old.generateRound({roundNumber:r});verify(id+' round '+r,()=>assert.deepEqual(json(a),json(b)));c.rounds++;verify(id+' count',()=>assert.equal(a.questionOrder.length,100));for(const k of a.questionOrder){probes(a.questions[k],r,'exercise');c.exerciseQuestions++;}}
 for(let s=1;s<=100;s++){random=rng(s);const a=m.generateExam({roundNumber:5});random=rng(s);const b=examBaseline.generateExam({roundNumber:5});verify(id+' exam seed '+s,()=>assert.deepEqual(json(a),json(b)));verify(id+' 10 unique',()=>{assert.equal(a.questionOrder.length,10);assert.equal(new Set(a.questionOrder.map(k=>m.getQuestionIdentity(a.questions[k]))).size,10);});c.examSets++;for(const k of a.questionOrder){probes(a.questions[k],5,'exam');c.examQuestions++;}}
 totals[id]=c;console.log(JSON.stringify({id,...c}));
}
console.log(JSON.stringify({totals,failures:errors.length,errors:errors.slice(0,50)}));if(errors.length)process.exitCode=1;
