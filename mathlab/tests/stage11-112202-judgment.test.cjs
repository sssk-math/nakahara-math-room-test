'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const E=require('../mathlab_engine.js'),J=require('../mathlab_judgment.js');
globalThis.MathLABEngine=E;
const A=require('../112202_mathlab.js');
const gcd=(a,b)=>{a=Math.abs(a);b=Math.abs(b);while(b){[a,b]=[b,a%b]}return a;};
function q(terms,ops=['/'],number=1){
 let [n,d]=ops[0]==='recip'?[terms[0][1],terms[0][0]]:[terms[0][0]*terms[1][1],terms[0][1]*terms[1][0]];
 const g=gcd(n,d);n=n/g*Math.sign(d);d=Math.abs(d)/g;
 const id=ops[0]==='recip'?(terms[0][1]===1?3:4):terms.every(t=>t[1]===1)?(n===0?2:d===1?0:1):terms[0][1]===1?(d===1?5:6):terms[1][1]===1?7:d===1?8:9;
 return {number,id:String(id),terms,ops,answer:[n,d],attrs:{}};
}
const ctx=(question,input='',extra={})=>({question,input,mode:'practice',phase:null,roundNumber:2,acceptedSteps:[],acceptedStageSteps:[],answerHistory:[],reachedStage:0,currentStage:1,stageIncorrectCount:0,materialIncorrectCount:0,forceTarget:null,...extra});
const ex=phase=>({mode:'exam',phase,roundNumber:null});
const h=(...acceptedSteps)=>({acceptedSteps});
const eq=(x,s,result,stage,extra={})=>{const r=E.judgeInput(ctx(x,s,extra),A);assert.equal(r.result,result,JSON.stringify({x,s,extra,r}));assert.equal(r.stage,stage);if(result==='pending')assert.equal(r.reason,'requiredStep');};
const f=(n,d)=>d===1?String(n):(n<0?'-':'')+'('+Math.abs(n)+')/('+d+')';
const answer=x=>f(...x.answer);
const d=q([[3,1],[-2,5]]),f2=q([[-2,3],[-4,5]]);
const s1='3*(-(5)/(2))',s2='-(3*5)/(2)';
test('A direct integer and zero; C reciprocal direct for integer/fraction/sign',()=>{
 for(const x of [q([[12,1],[-3,1]]),q([[-12,1],[-3,1]]),q([[0,1],[-3,1]])]){
   assert.equal(E.getInitialStage(A,ctx(x)),'final');eq(x,answer(x),'correct',1);
   assert.equal(E.getForcedModel(A,ctx(x)),answer(x));eq(x,'+0','incorrect',null);eq(x,'-0','incorrect',null);
 }
 const a=q([[12,1],[-3,1]]);
 for(const phase of ['early','middle','late']){const m=ex(phase);eq(a,'-4','correct',2,m);eq(a,'-12/3','intermediate',1,m);eq(a,'-12/3','incorrect',null,{...m,...h('-12/3')});eq(a,'-4/1','incorrect',null,m);}
 eq(a,'-12/3','incorrect',null);
 for(const x of [q([[5,1]],['recip']),q([[-5,1]],['recip']),q([[2,5]],['recip']),q([[-2,5]],['recip']),q([[1,7]],['recip']),q([[-1,7]],['recip'])]){
   for(const mode of [{},ex('early'),ex('middle'),ex('late')]){eq(x,answer(x),'correct',1,mode);eq(x,'0','incorrect',null,mode);}
   assert.equal(E.getInitialStage(A,ctx(x)),'final');assert.equal(E.getForcedModel(A,ctx(x)),answer(x));
 }
});
test('B signed fraction transformation, only mathematically meaningful required step; same final not repeated',()=>{
 const x=q([[-6,1],[8,1]]),y=q([[3,1],[-4,1]]),z=q([[-48,1],[80,1]]);
 eq(x,'-3/4','pending',null);eq(x,'-6/8','intermediate',1);eq(x,'-3/4','correct',2,h('-6/8'));eq(x,'-6/8','incorrect',null,h('-6/8'));
 eq(x,'-3/4','correct',2,{roundNumber:3});eq(y,'-3/4','correct',1);assert.equal(E.getInitialStage(A,ctx(y)),'final');
 eq(z,'-24/40','pending',null);eq(z,'-48/80','intermediate',1);eq(z,'-24/40','intermediate',1,h('-48/80'));eq(z,'-48/80','incorrect',null,h('-48/80','-24/40'));
 for(const phase of ['early','middle','late']){const m=ex(phase);eq(z,'-3/5','correct',3,m);eq(z,'-24/40','intermediate',2,m);eq(z,'-48/80','incorrect',null,{...m,...h('-24/40')});}
});
test('D/E/F S1/S2 required reciprocal multiplication then combined factor product',()=>{
 for(const roundNumber of [1,2]){
   const m={roundNumber};
   eq(d,'-15/2','pending',null,m);eq(d,s1,'intermediate',1,m);eq(d,s2,'pending',null,m);
   eq(d,'-15/2','pending',null,{...m,...h(s1)});eq(d,s2,'intermediate',2,{...m,...h(s1)});eq(d,'-15/2','correct',3,{...m,...h(s1,s2)});
   eq(d,'-(5)/(2)*3','incorrect',null,m);eq(d,'3*(-(2)/(5))','incorrect',null,m);
   eq(d,s1,'incorrect',null,{...m,...h(s1,s2)});eq(d,s2,'incorrect',null,{...m,...h(s1,s2)});
   assert.equal(E.getForcedModel(A,ctx(d,'',m)),s1);assert.equal(E.getForcedModel(A,ctx(d,'',{...m,...h(s1)})),s2);
 }
 const fi=q([[2,3],[-4,1]]),first='(2)/(3)*(-(1)/(4))',second='-(2*1)/(3*4)';
 eq(fi,first,'intermediate',1);eq(fi,second,'intermediate',2,h(first));eq(fi,'-(2)/(3*4)','incorrect',null,h(first));eq(fi,'-1/6','correct',3,h(first,second));
 const unit=q([[3,1],[-1,2]]);eq(unit,'3*(-2)','intermediate',1);eq(unit,'-(3*2)/(1)','intermediate',2,h('3*(-2)'));eq(unit,'-6','correct',3,h('3*(-2)','-(3*2)/(1)'));
 for(const roundNumber of [3,4,5]){eq(d,'-15/2','correct',3,{roundNumber});eq(d,s2,'intermediate',2,{roundNumber});}
});
test('exam stages, positive/negative sign decisions and ordered reciprocal conversion',()=>{
 for(const phase of ['early','middle','late']){
  const m=ex(phase),a='-(2)/(3)*(-(5)/(4))',b='(2)/(3)*(5)/(4)',c='(2*5)/(3*4)',e='10/12';
  eq(f2,a,'intermediate',1,m);eq(f2,b,'intermediate',2,{...m,...h(a)});eq(f2,c,'intermediate',3,{...m,...h(a,b)});eq(f2,e,'intermediate',4,{...m,...h(a,b,c)});eq(f2,'5/6','correct',5,{...m,...h(a,b,c,e)});
  eq(f2,'5/6','correct',5,m);eq(f2,c,'intermediate',3,m);eq(f2,'(5*2)/(4*3)','intermediate',3,m);
  eq(f2,'-(5)/(4)*(-(2)/(3))','incorrect',null,m);eq(f2,a,'incorrect',null,{...m,...h(a,b)});
  eq(d,'-(3*(5)/(2))','intermediate',2,m);eq(d,'3*(-(5)/(2))','intermediate',1,m);eq(d,'-(3*5)/(2)','intermediate',3,m);
  eq(d,'-15/2','correct',5,m);
 }
});
test('exam valid cross cancellation before and after integration, unit factors may be present or omitted',()=>{
 const m=ex('late');
 for(const s of ['(1*5)/(3*2)','(5)/(3*2)','(5*1)/(2*3)'])eq(f2,s,'intermediate',4,m);
 eq(f2,'(5*1)/(3*2)','incorrect',null,{...m,...h('(1*5)/(3*2)')});
 eq(f2,'(2*5)/(3*4)','incorrect',null,{...m,...h('(1*5)/(3*2)')});
 eq(f2,'(7*5)/(7*6)','incorrect',null,m);eq(f2,'(1*1*5)/(3*2)','incorrect',null,m);
 eq(f2,'-(1)/(3)*(-(5)/(2))','intermediate',1,m);eq(f2,'(1)/(3)*(5)/(2)','intermediate',2,{...m,...h('-(1)/(3)*(-(5)/(2))')});
 eq(f2,'(5)/(3*2)','intermediate',3,{...m,...h('-(1)/(3)*(-(5)/(2))','(1)/(3)*(5)/(2)')});
 const x=q([[-3,8],[-9,16]]);
 eq(x,'(3*16)/(8*9)','intermediate',3,m);eq(x,'(3*2)/(9)','intermediate',4,{...m,...h('(3*16)/(8*9)')});eq(x,'6/9','intermediate',4,{...m,...h('(3*16)/(8*9)','(3*2)/(9)')});eq(x,'2/3','correct',5,{...m,...h('(3*16)/(8*9)','(3*2)/(9)','6/9')});
 eq(x,'(3*2)/(9)','incorrect',null,{...m,...h('6/9')});
});
test('strict final and negative fractions, malformed and wrong values never pending',()=>{
 for(const m of [{},ex('early'),ex('middle'),ex('late')]){
  for(const s of ['+5/6','(5/6)','05/6','5/06','5/-6','(-5)/6','5.0/6','5/6+0','1 5/18','5/6=5/6','1/0','+0','-0'])eq(f2,s,'incorrect',null,m);
  eq(d,'-14/2','incorrect',null,m);eq(d,'(-15)/(2)','incorrect',null,m);eq(d,'15/(-2)','incorrect',null,m);eq(d,'','ignored',null,m);
 }
});
test('formal hints, learning only ordinary, force progression and exam silence',()=>{
 const a=q([[12,1],[-3,1]]),b=q([[-6,1],[8,1]]),c=q([[-2,3]],['recip']);
 for(const [x,help] of [[a,'同符号なら正、異符号なら負になるよ。'],[b,'割られる数を分子、割る数を分母にしよう。'],[c,'分子と分母を入れ替えよう。符号はそのまま。'],[d,'割る数を逆数にして、乗法に直そう。']]){
  for(const roundNumber of [1,2]){assert.equal(E.getNormalHint(A,ctx(x,'',{roundNumber})),help);assert.equal(E.getOperationHint(A,ctx(x,'',{roundNumber})),help);}
  for(const roundNumber of [3,4,5])assert.equal(E.getNormalHint(A,ctx(x,'',{roundNumber})),null);
  for(const phase of ['early','middle','late']){const m=ctx(x,'',ex(phase));for(const h of ['getNormalHint','getForcedHint','getOperationHint'])assert.equal(E[h](A,m),null);assert.throws(()=>E.getForcedModel(A,m));}
 }
 assert.equal(E.getNormalHint(A,ctx(d,'',h(s1))),'符号を決めて、分子どうし、分母どうしをかけよう。');
 assert.equal(E.getForcedHint(A,ctx(d,'',h(s1,s2))),'答えをもう一度入力しよう。');
});
test('common J2 saved mistakes, two required stages, one model each, no auto award',()=>{
 const a=J.create({adapter:A,question:d,mode:'practice',roundNumber:2,token:1});
 const run=(s,saved=true)=>{const p=a.begin(s,1);assert.equal(p.ok,true);return a.finish(p,{token:1,saved})};
 assert.equal(run('-141/2',false).ok,false);assert.equal(a.snapshot().materialIncorrectCount,0);
 assert.equal(run('-142/2').model,null);let r=run('-143/2');assert.equal(r.state.forceTarget,1);assert.equal(r.state.stageIncorrectCount,0);assert.equal(r.model.input,s1);const shown1=r.model;assert.deepEqual(r.state.forcedModel,shown1);
 assert.equal(run('-15/2').result,'pending');assert.equal(run('').result,'ignored');assert.equal(run('-144/2').model,null);r=run('-145/2');assert.equal(r.model,null);assert.deepEqual(r.state.forcedModel,shown1);assert.equal(r.state.acceptedSteps.length,0);
 assert.equal(run('-146/2').model,null);r=run(s1);assert.equal(r.result,'intermediate');assert.equal(r.state.forceTarget,null);
 r=run('-147/2');assert.equal(r.state.forceTarget,2);assert.equal(r.state.stageIncorrectCount,0);assert.equal(r.model.input,s2);const shown2=r.model;assert.deepEqual(r.state.forcedModel,shown2);assert.equal(run('-148/2').model,null);const later=run('-149/2');assert.equal(later.model,null);assert.deepEqual(later.state.forcedModel,shown2);assert.equal(run(s2).result,'intermediate');
 r=run('-150/2');assert.equal(r.state.forceTarget,'final');assert.equal(r.state.stageIncorrectCount,0);assert.equal(run('-151/2').model,null);const finalWrong=run('-152/2');assert.equal(finalWrong.model,null);assert.equal(finalWrong.state.forcedModel,null);assert.equal(run('-15/2').result,'correct');
});
test('exam repeated wrong responses no forced or model',()=>{
 for(const phase of ['early','middle','late']){const a=J.create({adapter:A,question:d,mode:'exam',phase,token:1});for(let i=0;i<4;i++){const r=a.finish(a.begin('-14/2',1),{token:1,saved:true});assert.equal(r.state.forceTarget,null);assert.equal(r.model,null);assert.equal(r.state.forcedModel,null);}assert.equal(a.finish(a.begin('-15/2',1),{token:1,saved:true}).result,'correct');}
});
const stages=(x)=>{
 if(x.ops[0]==='recip')return [];
 const [a,b]=x.terms,rawN=a[0]*b[1]*Math.sign(b[0]),rawD=a[1]*Math.abs(b[0]),sign=rawN<0?'-':'';
 if(a[1]===1&&b[1]===1)return x.answer[1]!==1&&gcd(rawN,rawD)>1?[f(rawN,rawD)]:[];
 const inv=f(Math.sign(b[0])*b[1],Math.abs(b[0]));
 return [f(...a)+'*'+(b[0]<0?'('+inv+')':inv),sign+'('+Math.abs(a[0])+'*'+b[1]+')/('+(a[1]===1?Math.abs(b[0]):a[1]+'*'+Math.abs(b[0]))+')'];
};
test('actual 500 exercises, same-seed 500 replay and every required step',async()=>{
 let seen=0,probes=0,stepCount=0;const idCounts={};
 for(let roundNumber=1;roundNumber<=5;roundNumber++){
  const u=await E.generateRound({roundNumber},A),v=await E.generateRound({roundNumber},A);
  assert.equal(u.ok,true,JSON.stringify(u));assert.equal(v.ok,true,JSON.stringify(v));assert.deepEqual(u.set.questions,v.set.questions);
  for(const x of u.set.questions){seen++;idCounts[x.id]=(idCounts[x.id]??0)+1;const steps=stages(x),final=answer(x),m={roundNumber},must=roundNumber<=2&&steps.length>0;
   eq(x,final,must?'pending':'correct',must?null:steps.length+1,m);probes++;
   eq(x,'+0','incorrect',null,m);probes++;
   const history=[];
   for(let i=0;i<steps.length;i++){
     const c=ctx(x,'',{...m,...h(...history)});
     assert.equal(E.getForcedModel(A,c),steps[i]);
     eq(x,steps[i],'intermediate',i+1,{...m,...h(...history)});stepCount++;probes++;
     history.push(steps[i]);eq(x,steps[i],'incorrect',null,{...m,...h(...history)});probes++;
   }
   eq(x,final,'correct',steps.length+1,{...m,...h(...history)});probes++;
  }
 }
 assert.equal(seen,500);console.log(JSON.stringify({actualQuestions:seen,regenerated:500,actualIntermediateStages:stepCount,judgmentProbes:probes,idCounts}));
});
test('actual generated exam examples: all three phase types with optional exact final',async()=>{
 let seen=0,probes=0;
 for(const phase of ['early','middle','late'])for(let i=0;i<4;i++){
  const request={material:'112202',mode:'exam',phase,seed:(i+1).toString(16).padStart(32,'0'),count:8,previous:[]};
  const r=await E.execute(request,A);assert.equal(r.ok,true,JSON.stringify(r));
  for(const x of r.set.questions){seen++;const m=ex(phase),final=answer(x),id=Number(x.id),stage=id===3||id===4?1:id===0||id===2?2:id===1?3:5;
   eq(x,final,'correct',stage,m);eq(x,'+0','incorrect',null,m);probes+=2;
   const steps=stages(x);
   if(id>=5){eq(x,steps[0],'intermediate',1,m);eq(x,steps[1],'intermediate',3,m);eq(x,final,'correct',5,{...m,...h(...steps)});probes+=3;}
   else if(id===1&&steps.length){eq(x,steps[0],'intermediate',2,m);eq(x,final,'correct',3,{...m,...h(...steps)});probes+=2;}
  }
 }
 assert.equal(seen,96);console.log(JSON.stringify({actualExamQuestions:seen,examJudgmentProbes:probes}));
});
