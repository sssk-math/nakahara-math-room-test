'use strict';
// Independent expected inputs/outputs: no generated model or production
// judgment helper is used to decide mathematical truth or expectations.
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const isolated=process.env.MATHLAB_112203_JUDGMENT_SECTION;
const dir=isolated?path.resolve(__dirname,'../../source/mathlab'):path.resolve(__dirname,'..');
const E=require(path.join(dir,'mathlab_engine.js')),J=require(path.join(dir,'mathlab_judgment.js'));
globalThis.MathLABEngine=E;
const A=isolated?{metadata:{materialId:'112203',materialName:'乗法・除法',generationVersion:2,problemSetId:'112203-main',learningStageEnd:1,learningClearRate:.8,prerequisiteMaterials:['112201','112202'],allowedInputKeys:[...'0123456789+-*()','frac','left','right'],supportsExam:true,supportsStageNavigation:true,examConfig:{phases:['early','late'],questionCount:6,rowTimeSeconds:45,totalTimeSeconds:300,lpLimit:5,tpLimit:3,rowTimeoutMode:'cumulative',transitions:[{phase:'late',completedStage:2,cumulativeStars:200}]}},...Function(fs.readFileSync(isolated,'utf8')+'\nreturn judgmentAPI;')()}:require(path.join(dir,'112203_mathlab.js'));
const abs=v=>v<0n?-v:v;
const gcd=(a,b)=>{a=abs(a);b=abs(b);while(b){let r=a%b;a=b;b=r;}return a};
const ids=['*/','/*','//','**/','*/*','/**','*//','/*/','//*','///'];
function q(values,ops,number=1){
 const terms=values.map(v=>[v,1]);let n=BigInt(values[0]),d=1n;
 for(let i=0;i<ops.length;i++){if(ops[i]==='*')n*=BigInt(values[i+1]);else d*=BigInt(values[i+1]);}
 if(d<0n){d=-d;n=-n;}const g=gcd(n,d);
 return {number,id:String(ids.indexOf(ops)),terms,ops:[...ops],answer:[Number(n/g),Number(d/g)],attrs:{}};
}
const ctx=(question,input='',extra={})=>({question,input,mode:'practice',phase:null,roundNumber:1,acceptedSteps:[],acceptedStageSteps:[],answerHistory:[],reachedStage:0,currentStage:1,stageIncorrectCount:0,materialIncorrectCount:0,forceTarget:null,...extra});
const ex=phase=>({mode:'exam',phase,roundNumber:null});
const h=(...acceptedSteps)=>({acceptedSteps});
const eq=(question,input,result,stage,extra={})=>{const r=E.judgeInput(ctx(question,input,extra),A);assert.equal(r.result,result,JSON.stringify({question,input,extra,r}));assert.equal(r.stage,stage,JSON.stringify({question,input,extra,r}));if(result==='pending')assert.equal(r.reason,'requiredStep');};
const sample=q([-12,8,6,9],'/*/'); // -1
const a='(-12)*(1)/(8)*6*(1)/(9)',b='-(12*(1)/(8)*6*(1)/(9))',c='-(12*6)/(8*9)',cReverse='-(6*12)/(9*8)',d='-(3*6)/(2*9)',e='-(1*6)/(2*3)',f='-6/6';
test('formal five stages and S1 mandatory fraction integration',()=>{
 eq(sample,a,'intermediate',1);eq(sample,b,'intermediate',2,h(a));eq(sample,c,'intermediate',3,h(a,b));
 eq(sample,d,'intermediate',4,h(a,b,c));eq(sample,e,'intermediate',4,h(a,b,c,d));eq(sample,f,'intermediate',4,h(a,b,c,d,e));eq(sample,'-1','correct',5,h(a,b,c,d,e,f));
 eq(sample,c,'intermediate',3);eq(sample,b,'intermediate',2);
 for(const stage of [d,e,f,'-1'])eq(sample,stage,'pending',null);
 eq(sample,'1','incorrect',null);eq(sample,'-7/8','incorrect',null);
 eq(sample,cReverse,'intermediate',3);eq(sample,'-1','correct',5,h(cReverse));
});
test('drill and exam allow all optional stages; exact original order for exam',()=>{
 for(const m of [{roundNumber:2},{roundNumber:5},ex('early'),ex('late')]){
  for(const [s,stage] of [[a,1],[b,2],[c,3],[d,4],[e,4],[f,4],['-1',5]])eq(sample,s,stage===5?'correct':'intermediate',stage,m);
  eq(sample,'(-12)*6*(1)/(8)*(1)/(9)','incorrect',null,m);
  eq(sample,'-(12*6*(1)/(8)*(1)/(9))','incorrect',null,m);
  eq(sample,cReverse,m.mode==='exam'?'incorrect':'intermediate',m.mode==='exam'?null:3,m);
  eq(sample,'-(6*3)/(9*2)',m.mode==='exam'?'incorrect':'intermediate',m.mode==='exam'?null:4,m);
 }
});
test('nonadjacent cross-cancellation, several simultaneous reductions, visible/omitted ones; no cosmetic rewriting',()=>{
 for(const m of [{roundNumber:2},ex('early'),ex('late')]){
  eq(sample,'-(6)/(2*3)','intermediate',4,m); // 12÷4 and then 3÷3 by cancelling denominator 9 
  eq(sample,'-(1*6)/(2*3)','intermediate',4,m);
  eq(sample,'-(1*6)/(2*3)','incorrect',null,{...m,...h('-(6)/(2*3)')});
  eq(sample,'-(1*1*6)/(2*3)','incorrect',null,m);
  eq(sample,'-(6)/(2*3)','incorrect',null,{...m,...h('-(1*6)/(2*3)')});
  eq(sample,'-3/3','intermediate',4,{...m,...h('-(6)/(2*3)')});
  eq(sample,'-1/1','intermediate',4,{...m,...h('-(6)/(2*3)','-3/3')});
  eq(sample,'-(1)/(1)','incorrect',null,{...m,...h('-1/1')});
  eq(sample,'-1','correct',5,{...m,...h('-1/1')});
  eq(sample,'-(6)/(2*3)','incorrect',null,{...m,...h('-1/1')});
  eq(sample,'-7/7','incorrect',null,m); // equal but invented factor
  eq(sample,'-9/9','intermediate',4,m); // 72/72 -> /8, admissible
  eq(sample,'-1/1','intermediate',4,m); // all cancellations
  eq(sample,'-3/3','incorrect',null,{...m,...h('-3/3')});
 }
});
test('exam ordered contiguous partial multiplication vs exercise arbitrary same-side grouping',()=>{
 const x=q([-2,3,4,7],'**/'); // numerator -24/7, no cancellation; three factors
 for(const m of [{roundNumber:2},ex('early'),ex('late')]){
  eq(x,'-(6*4)/(7)','intermediate',4,m);
  eq(x,'-(2*12)/(7)','intermediate',4,m);
  eq(x,'-(8*3)/(7)',m.mode==='exam'?'incorrect':'intermediate',m.mode==='exam'?null:4,m);
  eq(x,'-(4*6)/(7)',m.mode==='exam'?'incorrect':'intermediate',m.mode==='exam'?null:4,m);
  eq(x,'-(2*3*4)/(7)','incorrect',null,{...m,...h('-(6*4)/(7)')});
  eq(x,'-24/7','correct',5,{...m,...h('-(6*4)/(7)')});
 }
 const y=q([-4,2,3,5],'///'); // denominator triple
 eq(y,'-(4)/(6*5)','intermediate',4,ex('late'));
 eq(y,'-(4)/(2*15)','intermediate',4,ex('late'));
 eq(y,'-(4)/(3*10)','incorrect',null,ex('late'));
});
test('final strict formats and valid integer-valued fractions are not final',()=>{
 const x=q([3,-4,7],'/*'); // -21/4
 for(const m of [{roundNumber:2},ex('early'),ex('late')]){
  eq(x,'-21/4','correct',5,m);eq(x,'-(21)/(4)','correct',5,m);
  for(const invalid of ['(-21)/4','21/-4','21/(-4)','-021/4','-21/04','+21/4','(-21/4)','-((21)/(4))','-21.0/4','-21/4*1','0/0','1 2','-21/0'])eq(x,invalid,'incorrect',null,m);
 }
 const y=q([3,6,-2],'*/'); // -9
 eq(y,'-9','pending',null);eq(y,'-(3*6)/(2)','intermediate',3);
 eq(y,'-9/1','intermediate',4,h('-(3*6)/(2)'));
 eq(y,'-9','correct',5,h('-(3*6)/(2)','-9/1'));
 for(const invalid of ['-09','(-9)','+9','-0','-9.0'])eq(y,invalid,'incorrect',null,{roundNumber:2});
 const z=q([-2,-3,7],'*/'); // +6/7
 for(const invalid of ['+6/7','(6/7)','+(6)/(7)','(6)/(+7)','6/-7','06/7','6/07','+0','-0'])eq(z,invalid,'incorrect',null,{roundNumber:2});
 eq(z,'6/7','correct',5,{roundNumber:2});
});
test('negative reciprocal parentheses, positive sign stage; original -1 and positive 1 retention',()=>{
 const x=q([-3,-4,2],'/*');
 eq(x,'(-3)*(-(1)/(4))*2','intermediate',1);eq(x,'(-3)*-(1)/(4)*2','incorrect',null);
 eq(x,'3*(1)/(4)*2','intermediate',2);eq(x,'+(3*(1)/(4)*2)','intermediate',2);
 eq(x,'+(3*(1)/(4)*2)','incorrect',null,h('3*(1)/(4)*2'));
 eq(x,'(-3)*(-(1)/(4))*2','incorrect',null,h('3*(1)/(4)*2'));
 eq(x,'+(3*2)/(4)','intermediate',3);
 const all=q([3,4,2],'/*');
 eq(all,'3*(1)/(4)*2','intermediate',1);eq(all,'+(3*(1)/(4)*2)','incorrect',null,h('3*(1)/(4)*2'));
 const one=q([-1,6,2],'*/');
 eq(one,'-(1*6)/(2)','intermediate',3);eq(one,'-6/2','incorrect',null); // cannot drop original 1 as mere formatting
 eq(one,'-3','pending',null);
 eq(one,'-3','correct',5,h('-(1*6)/(2)'));
 const divisor=q([3,2,-1],'//');
 eq(divisor,'3*(1)/(2)*(-1)','intermediate',1);eq(divisor,'3*(1)/(2)*(-(1)/(1))','intermediate',1);
 eq(divisor,'-(3)/(2*1)','intermediate',3);
});
test('formal hints and stage providers, both exam phases silent',()=>{
 const expect=['わり算をかけ算になおそう','積の符号を決めよう','1つの分数にまとめよう','約分できるところを探そう','答えを求めよう'];
 assert.equal(E.getInitialStage(A,ctx(sample)),0);
 for(const [i,history] of [[0,[]],[1,[a]],[2,[a,b]],[3,[c]],[4,[c,'-1/1']]]){
  const x=ctx(sample,'',h(...history));assert.equal(E.getNormalHint(A,x),expect[i]);assert.equal(E.getOperationHint(A,x),expect[i]);
 }
 const positiveOnly=q([3,4,2],'/*'),irreducible=q([-2,3,7],'*/');
 assert.equal(E.getNormalHint(A,ctx(positiveOnly,'',h('3*(1)/(4)*2'))),expect[2]);
 assert.equal(E.getNormalHint(A,ctx(irreducible,'',h('-(2*3)/(7)'))),expect[4]);
 for(const roundNumber of [1,2,3,4,5]){
  const x=ctx(sample,'',{roundNumber});assert.equal(E.getForcedStage(A,x),3);assert.equal(E.getIncorrectStage(A,x),3);
  assert.equal(E.getForcedModel(A,x),c);assert.equal(E.getForcedHint(A,x),expect[2]);
  if(roundNumber>1)assert.equal(E.getNormalHint(A,x),null);
  assert.equal(E.getForcedStage(A,{...x,...h(c)}),'final');
  assert.equal(E.getForcedModel(A,{...x,...h(c)}),'-1');assert.equal(E.getForcedHint(A,{...x,...h(c)}),expect[4]);
 }
 for(const [i,model] of [[1,a],[2,b],[3,c],[5,'-1']])assert.equal(E.getForcedModel(A,{...ctx(sample),forceTarget:i}),model);
 const model=E.getForcedModel(A,{...ctx(sample),...h(c),forceTarget:4});eq(sample,model,'intermediate',4,h(c));
 for(const phase of ['early','late']){const x=ctx(sample,'',ex(phase));assert.equal(E.getForcedStage(A,x),'final');for(const key of ['getNormalHint','getForcedHint','getOperationHint'])assert.equal(E[key](A,x),null);assert.throws(()=>E.getForcedModel(A,x));}
});
test('forceTarget 3 blocks valid later rows, preserves exact earlier progression and rejects backwards; final lock not extra required stage',()=>{
 for(const roundNumber of [1,3]){
  const m={roundNumber,forceTarget:3};
  eq(sample,'-1','pending',null,m);eq(sample,d,'pending',null,m);eq(sample,'-2','incorrect',null,m);
  eq(sample,a,'intermediate',1,m);eq(sample,b,'intermediate',2,{...m,...h(a)});eq(sample,c,'intermediate',3,{...m,...h(a,b)});
  eq(sample,a,'incorrect',null,{...m,...h(a,b)});eq(sample,c,'incorrect',null,{roundNumber,forceTarget:'final',...h(c)});
  eq(sample,'-1','correct',5,{roundNumber,forceTarget:'final',...h(c)});
 }
});
test('J2: actual saved mistakes, forced stage zero restart, model exactly once, manual advancement and exam exclusion',()=>{
 for(const roundNumber of [1,3]){
  const a=J.create({adapter:A,question:sample,mode:'practice',roundNumber,token:1});
  const run=(input,saved=true)=>{const p=a.begin(input,1);assert.equal(p.ok,true,JSON.stringify(p));return a.finish(p,{token:1,saved});};
  assert.equal(run('21',false).ok,false);assert.equal(a.snapshot().materialIncorrectCount,0);
  assert.equal(run('22').model,null);let r=run('23');assert.equal(r.forceChanged,true);assert.equal(r.state.forceTarget,3);assert.equal(r.state.stageIncorrectCount,0);assert.equal(r.model.input,c);const shown=r.model;assert.deepEqual(r.state.forcedModel,shown);
  assert.equal(run('-1').result,'pending');assert.equal(run('').result,'ignored');assert.equal(run('24').model,null);
  r=run('25');assert.equal(r.model,null);assert.deepEqual(r.state.forcedModel,shown);assert.equal(r.state.acceptedSteps.length,0);
  assert.equal(run('26').model,null);r=run(c);assert.equal(r.result,'intermediate');assert.equal(r.state.forceTarget,null);assert.equal(r.state.stageIncorrectCount,0);
  r=run('27');assert.equal(r.state.forceTarget,'final');assert.equal(r.state.stageIncorrectCount,0);assert.equal(run('28').model,null);const finalWrong=run('29');assert.equal(finalWrong.model,null);assert.equal(finalWrong.state.forcedModel,null);
  assert.equal(run('-1').result,'correct');assert.equal(a.snapshot().locked,true);
 }
 for(const phase of ['early','late']){
  const a=J.create({adapter:A,question:sample,mode:'exam',phase,token:1}),run=s=>a.finish(a.begin(s,1),{token:1,saved:true});
  for(let i=0;i<4;i++){let r=run('30');assert.equal(r.state.forceTarget,null);assert.equal(r.model,null);assert.equal(r.state.forcedModel,null);}
  assert.equal(run('-1').result,'correct');
 }
});
test('acceptedStageSteps is authoritative and rejects malformed history',()=>{
 eq(sample,'-1','correct',5,{acceptedStageSteps:[{input:c,stage:3}],acceptedSteps:['bogus']});
 eq(sample,'-1','incorrect',null,{acceptedStageSteps:[{input:c,stage:2}]});
 eq(sample,'-1','incorrect',null,{acceptedStageSteps:[{input:'bogus',stage:3}]});
 eq(sample,'','ignored',null);
});
function expected(x){
 let n=[],d=[],signed=[],magnitudes=[],negative=0;
 for(let i=0;i<x.terms.length;i++){
  const v=x.terms[i][0],m=Math.abs(v),divide=x.ops[i-1]==='/';
  negative+=Number(v<0);(divide?d:n).push(m);
  const term=divide?(m===1?'1':'(1)/('+m+')'):String(m);
  signed.push(v<0?'(-'+term+')':term);magnitudes.push(term);
 }
 const sign=negative%2?'-':'',u=n.reduce((a,b)=>a*BigInt(b),1n),w=d.reduce((a,b)=>a*BigInt(b),1n),g=gcd(u,w);
 return {first:signed.join('*'),second:sign?'-('+magnitudes.join('*')+')':magnitudes.join('*'),third:sign+'('+n.join('*')+')/('+d.join('*')+')',raw:sign+u+'/'+w,answer:w===g?sign+u/g:sign+u/g+'/'+w/g,hasNeg:negative>0};
}
if(!isolated){
 test('actual 500 exercises and 500 replay; every stage tested from independent exact arithmetic',async()=>{
  let seen=0,probes=0,stages=0;const idCounts={};
  for(let roundNumber=1;roundNumber<=5;roundNumber++){
   const u=await E.generateRound({roundNumber},A),v=await E.generateRound({roundNumber},A);
   assert.equal(u.ok,true,JSON.stringify(u));assert.equal(v.ok,true,JSON.stringify(v));assert.deepEqual(u.set.questions,v.set.questions);
   for(const x of u.set.questions){
    seen++;idCounts[x.id]=(idCounts[x.id]??0)+1;const e=expected(x),m={roundNumber};
    eq(x,e.answer,roundNumber===1?'pending':'correct',roundNumber===1?null:5,m);probes++;
    eq(x,e.first,'intermediate',1,m);probes++;stages++;
    if(e.hasNeg){eq(x,e.second,'intermediate',2,{...m,...h(e.first)});probes++;stages++;}
    else{eq(x,e.first,'incorrect',null,{...m,...h(e.first)});probes++;}
    eq(x,e.third,'intermediate',3,m);probes++;stages++;
    eq(x,e.third,'incorrect',null,{...m,...h(e.third)});probes++;
    assert.equal(E.getForcedModel(A,ctx(x,'',m)),e.third);
    eq(x,e.answer,'correct',5,{...m,...h(e.third)});probes++;
    eq(x,'0','incorrect',null,m);probes++;
   }
  }
  assert.equal(seen,500);console.log(JSON.stringify({actualQuestions:seen,regenerated:500,actualIntermediateStages:stages,judgmentProbes:probes,idCounts}));
 });
 test('exam generated 48 questions, both phases and optional stages',async()=>{
  let seen=0,probes=0;
  for(const phase of ['early','late'])for(let i=0;i<4;i++){
   const r=await E.execute({material:'112203',mode:'exam',phase,seed:(i+1).toString(16).padStart(32,'0'),count:6,previous:[]},A);
   assert.equal(r.ok,true,JSON.stringify(r));
   for(const x of r.set.questions){seen++;const e=expected(x),m=ex(phase);eq(x,e.answer,'correct',5,m);eq(x,e.first,'intermediate',1,m);eq(x,e.second,'intermediate',2,{...m,...h(e.first)});eq(x,e.third,'intermediate',3,m);eq(x,e.third,'incorrect',null,{...m,...h(e.third)});eq(x,'0','incorrect',null,m);probes+=6;}
  }
  assert.equal(seen,48);console.log(JSON.stringify({actualExamQuestions:seen,examJudgmentProbes:probes}));
 });
}
