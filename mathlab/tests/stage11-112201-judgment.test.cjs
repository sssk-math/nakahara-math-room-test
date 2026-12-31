'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const E=require('../mathlab_engine.js'),J=require('../mathlab_judgment.js');
globalThis.MathLABEngine=E;
const A=require('../112201_mathlab.js');
function q(f,display='simple'){
 const n=f.length,z=f.includes(0),k=f.filter(v=>v<0).length;
 const id=n===2?(z?3+k:k):n===3?(z?8+k:4+k):(z?15+k:10+k);
 return {number:1,id:String(id),terms:f.map(v=>[v,1]),ops:Array(n-1).fill('*'),answer:[f.reduce((p,v)=>p*v,1),1],attrs:{display}};
}
const ctx=(question,input='',extra={})=>({question,input,mode:'practice',phase:null,roundNumber:1,acceptedSteps:[],acceptedStageSteps:[],answerHistory:[],reachedStage:0,currentStage:1,stageIncorrectCount:0,materialIncorrectCount:0,forceTarget:null,...extra});
const ex=phase=>({mode:'exam',phase,roundNumber:null});
const eq=(question,input,result,stage,extra={})=>{const r=E.judgeInput(ctx(question,input,extra),A);assert.equal(r.result,result,JSON.stringify({question,input,extra,r}));assert.equal(r.stage,stage);if(result==='pending')assert.equal(r.reason,'requiredStep');};
const examples=[
 [[-3,-4],'3×4','4×3'],[[3,-4],'-(3×4)','-(4×3)'],[[-2,3,-4],'2×3×4','4×2×3'],
 [[-2,-3,-4],'-(2×3×4)','-(4×2×3)'],[[-2,3,-4,5],'2×3×4×5','5×2×4×3'],
 [[-2,-3,4,-5],'-(2×3×4×5)','-(5×2×4×3)'],[[-2,-3,-4,-5],'2×3×4×5','5×2×4×3']
];
for(const [f,model,reverse] of examples)test(`formal ${f.join(',')}: sign, multiplicity, exchange and step order`,()=>{
 const x=q(f),d=x.answer[0],c=ctx(x);
 for(const settings of [{},ex('early'),ex('late')]){
   eq(x,model,'intermediate',1,settings);eq(x,reverse,'intermediate',1,settings);
   eq(x,String(d),'correct',2,settings);
   const source=f.map(v=>v<0?'('+v+')':String(v)).join('×');eq(x,source,'incorrect',null,settings);
   eq(x,model,'incorrect',null,{...settings,reachedStage:1,acceptedSteps:[reverse]});
   eq(x,String(d),'correct',2,{...settings,reachedStage:1,acceptedSteps:[model]});
   if(d>0){eq(x,'('+model+')','intermediate',1,settings);eq(x,'+('+model+')','intermediate',1,settings);}
   else{eq(x,model.slice(2,-1),'incorrect',null,settings);eq(x,model.slice(0,1)+model.slice(2,-1),'incorrect',null,settings);}
 }
 assert.equal(E.getInitialStage(A,c),0);assert.equal(E.getForcedStage(A,c),1);
 assert.equal(E.getForcedModel(A,c),model);assert.equal(E.getForcedModel(A,{...c,reachedStage:1,forceTarget:'final'}),String(d));
});
test('explicit positive S1 vs already bare, no cosmetic change or reorder',()=>{
 const a=q([3,4],'explicit'),b=q([3,4],'simple');
 eq(a,'3×4','intermediate',1);eq(a,'4×3','intermediate',1);eq(a,'+(3×4)','intermediate',1);
 eq(a,'(+3)×(+4)','incorrect',null);eq(a,'(3)×(4)','incorrect',null);
 eq(b,'3×4','incorrect',null);eq(b,'4×3','incorrect',null);eq(b,'+(3×4)','incorrect',null);
 assert.equal(E.getInitialStage(A,ctx(b)),'final');assert.equal(E.getForcedStage(A,ctx(b)),'final');eq(b,'12','correct',2);
});
test('zero across positions/counts: no intermediate, standard final only',()=>{
 for(const f of [[3,0],[-3,0],[0,3],[0,-3],[0,2,-3],[-2,0,3],[-2,3,0,-4]]){
   const x=q(f);assert.equal(E.getInitialStage(A,ctx(x)),'final');assert.equal(E.getForcedStage(A,ctx(x)),'final');assert.equal(E.getForcedModel(A,ctx(x)),'0');
   eq(x,'0','correct',2);for(const v of ['+0','-0','00','0/1','0.0','(0)',f.map(Math.abs).join('×')])eq(x,v,'incorrect',null);
   assert.equal(E.getNormalHint(A,ctx(x)),'0をかけると、積は0になるよ。');
 }
});
test('negative one factor is not optional; signs, partial factor replacement and invalid formats',()=>{
 const x=q([-1,-3,4]),n=q([3,-4]),p=q([-3,-4]);
 eq(x,'1×4×3','intermediate',1);for(const v of ['4×3','1×1×3×4','1×12','-1×-3×4','(1)×(3)×4'])eq(x,v,'incorrect',null);
 for(const v of ['-(12)','-(3×2×2)','-(3×4×1)','-(4×4)','-(3×4)+0','-(3×04)','-(3×-4)','-(3×4)=−12','-3×4'])eq(n,v,'incorrect',null);
 for(const v of ['+12','012','12.0','(12)','12/1','12+0','1 2','+ 12'])eq(p,v,'incorrect',null);
 eq(p,' 12 ','correct',2);eq(n,'−12','correct',2);eq(n,'-12','correct',2);
 eq(p,'３×４','intermediate',1);eq(n,'-(4 * 3)','intermediate',1);eq(n,'','ignored',null);
});
test('mode, S1/Drill hints, exact force target; no exam model',()=>{
 const s=q([-3,-4]),o=q([3,-4]),e=q([-2,3,-4]),r=q([-2,-3,-4]);
 for(const [x,h] of [[s,'同じ符号の数の積は正の数になるよ。'],[o,'異なる符号の数の積は負の数になるよ。'],[e,'負の数が偶数個あるとき、積は正の数になるよ。'],[r,'負の数が奇数個あるとき、積は負の数になるよ。']]){
   assert.equal(E.getNormalHint(A,ctx(x)),h);assert.equal(E.getOperationHint(A,ctx(x)),h);
   for(let roundNumber=2;roundNumber<=5;roundNumber++){const c=ctx(x,'',{roundNumber});assert.equal(E.getNormalHint(A,c),null);assert.equal(E.getOperationHint(A,c),null);assert.equal(E.getForcedHint(A,c),h);}
   for(const phase of ['early','late']){const c=ctx(x,'',ex(phase));for(const h of ['getNormalHint','getForcedHint','getOperationHint'])assert.equal(E[h](A,c),null);assert.throws(()=>E.getForcedModel(A,c));}
 }
 eq(o,'-12','pending',null,{forceTarget:1});eq(o,'12','incorrect',null,{forceTarget:1});eq(o,'-(4×3)','intermediate',1,{forceTarget:1});eq(o,'-(3×4)','incorrect',null,{forceTarget:'final',reachedStage:1});
});
test('J2 saved mistakes, forced-stage zero restart, single model and manual progression',()=>{
 const a=J.create({adapter:A,question:q([3,-4]),mode:'practice',roundNumber:1,token:1});
 const run=(s,saved=true)=>{const p=a.begin(s,1);assert.equal(p.ok,true);return a.finish(p,{token:1,saved});};
 assert.equal(run('111',false).ok,false);assert.equal(a.snapshot().materialIncorrectCount,0);
 assert.equal(run('112').model,null);let r=run('113');assert.equal(r.forceChanged,true);assert.equal(r.state.forceTarget,1);assert.equal(r.state.stageIncorrectCount,0);assert.equal(r.model.input,'-(3×4)');const shown=r.model;assert.deepEqual(r.state.forcedModel,shown);
 assert.equal(run('-12').result,'pending');assert.equal(run('').result,'ignored');
 assert.equal(run('114').model,null);r=run('115');assert.equal(r.model,null);assert.deepEqual(r.state.forcedModel,shown);assert.equal(r.state.acceptedSteps.length,0);
 assert.equal(run('116').model,null);r=run('-(4×3)');assert.equal(r.result,'intermediate');assert.equal(r.state.forceTarget,null);assert.equal(r.state.stageIncorrectCount,0);
 r=run('117');assert.equal(r.state.forceTarget,'final');assert.equal(r.state.stageIncorrectCount,0);assert.equal(run('118').model,null);const finalWrong=run('119');assert.equal(finalWrong.model,null);assert.equal(finalWrong.state.forcedModel,null);
 r=run('-12');assert.equal(r.result,'correct');assert.equal(r.state.locked,true);assert.equal(r.state.materialIncorrectCount,8);
});
test('J2 zero: no final model after saved actual errors; exam never forces',()=>{
 const a=J.create({adapter:A,question:q([0,-3]),mode:'practice',roundNumber:1,token:1});
 const run=s=>a.finish(a.begin(s,1),{token:1,saved:true});
 assert.equal(a.snapshot().currentStage,'final');assert.equal(run('1').model,null);const zeroWrong=run('1');assert.equal(zeroWrong.model,null);assert.equal(zeroWrong.state.forcedModel,null);assert.equal(run('1').model,null);assert.equal(run('0').result,'correct');
 for(const phase of ['early','late']){
   const b=J.create({adapter:A,question:q([3,-4]),mode:'exam',phase,token:1});
   for(let i=0;i<4;i++){const r=b.finish(b.begin('12',1),{token:1,saved:true});assert.equal(r.model,null);assert.equal(r.state.forceTarget,null);assert.equal(r.state.forcedModel,null);}
   assert.equal(b.finish(b.begin('-12',1),{token:1,saved:true}).result,'correct');
 }
});
test('500 actual exercises and 500 same seed regeneration: all mathematical stages',async()=>{
 let seen=0,zero=0,meaningful=0,probes=0;
 for(let stage=1;stage<=5;stage++){
   const u=await E.generateRound({roundNumber:stage},A),v=await E.generateRound({roundNumber:stage},A);
   assert.equal(u.ok,true,JSON.stringify(u));assert.equal(v.ok,true,JSON.stringify(v));assert.deepEqual(u.set.questions,v.set.questions);
   for(const x of u.set.questions){
     seen++;const fs=x.terms.map(t=>t[0]),d=fs.reduce((a,b)=>a*b,1),param={roundNumber:stage};
     eq(x,String(d),'correct',2,param);probes++;eq(x,String(d+1),'incorrect',null,param);probes++;
     if(d>=0){eq(x,'+'+d,'incorrect',null,param);probes++;}
     if(d===0){zero++;assert.equal(E.getInitialStage(A,ctx(x,'',param)),'final');assert.equal(E.getForcedModel(A,ctx(x,'',param)),'0');eq(x,fs.map(Math.abs).join('×'),'incorrect',null,param);probes++;}
     else{
       meaningful++;
       const magnitudes=fs.map(Math.abs),body=magnitudes.join('×'),model=d<0?'-('+body+')':body,rev=magnitudes.slice().reverse().join('×'),reverse=d<0?'-('+rev+')':rev;
       eq(x,model,'intermediate',1,param);eq(x,reverse,'intermediate',1,param);eq(x,model,'incorrect',null,{...param,reachedStage:1,acceptedSteps:[reverse]});probes+=3;
       assert.equal(E.getForcedModel(A,ctx(x,'',param)),model);
     }
   }
 }
 assert.equal(seen,500);assert.equal(zero,8);assert.equal(meaningful,492);
 console.log(JSON.stringify({actualQuestions:seen,regenerated:500,zero,meaningful,judgmentProbes:probes}));
});
test('actual generated exam examples both phases: no required step/force',async()=>{
 let count=0,probes=0;
 for(const phase of ['early','late'])for(let i=0;i<4;i++){
   const request={material:'112201',mode:'exam',phase,seed:(i+1).toString(16).padStart(32,'0'),count:10,previous:[]};
   const r=await E.execute(request,A);assert.equal(r.ok,true,JSON.stringify(r));
   for(const x of r.set.questions){
     count++;const d=x.terms.map(t=>t[0]).reduce((a,b)=>a*b,1),body=x.terms.map(t=>Math.abs(t[0])).join('×'),model=d<0?'-('+body+')':body,mode=ex(phase);
     eq(x,String(d),'correct',2,mode);eq(x,model,'intermediate',1,mode);eq(x,model,'incorrect',null,{...mode,reachedStage:1,acceptedSteps:[model]});eq(x,String(d),'correct',2,{...mode,reachedStage:1,acceptedSteps:[model]});probes+=4;
   }
 }
 assert.equal(count,80);console.log(JSON.stringify({actualExamQuestions:count,examJudgmentProbes:probes}));
});
