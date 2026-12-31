'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const E=require('../mathlab_engine.js'),J=require('../mathlab_judgment.js');
globalThis.MathLABEngine=E;
const A=require('../112102_mathlab.js');
function q(a,b,display='basic'){return {number:1,id:String((a<0?2:0)+(b<0?1:0)),terms:[[a,1],[b,1]],ops:['-'],answer:[a-b,1],attrs:{display,answer_sign:a-b>0?'P':a-b<0?'N':'Z'}};}
const ctx=(question,input='',extra={})=>({question,input,mode:'practice',phase:null,roundNumber:1,acceptedSteps:[],acceptedStageSteps:[],answerHistory:[],reachedStage:0,currentStage:1,stageIncorrectCount:0,materialIncorrectCount:0,forceTarget:null,...extra});
const verdict=(question,input,extra)=>E.judgeInput(ctx(question,input,extra),A).result;
const eq=(question,input,expected,extra)=>assert.equal(verdict(question,input,extra),expected,JSON.stringify({question,input,extra}));
const ex=phase=>({mode:'exam',phase,roundNumber:null});
// Independent expected examples from formal Table §7.1 and §2.1.
const examples=[
 [8,3,'basic','(+8)-(+3)','8-3'],
 [3,8,'basic','(+3)-(+8)','3-8'],
 [3,-4,'basic','(+3)-(-4)','3+4'],
 [-4,6,'basic','(-4)-(+6)','-4-6'],
 [-7,-4,'basic','(-7)-(-4)','-7+4'],
 [-4,-7,'basic','(-4)-(-7)','-4+7'],
 [-5,-5,'basic','(-5)-(-5)','-5+5'],
 [5,5,'basic','(+5)-(+5)','5-5'],
 [3,8,'simplified','3-8',null],
 [3,-4,'simplified','3-(-4)','3+4'],
 [-4,6,'left_bare','-4-(+6)','-4-6'],
 [-4,6,'right_bare','(-4)-6','-4-6'],
 [-4,6,'both_bare','-4-6',null],
 [-7,-4,'simplified','-7-(-4)','-7+4'],
 [-4,-7,'simplified','-4-(-7)','-4+7'],
 [-5,-5,'simplified','-5-(-5)','-5+5']
];
for(const [a,b,display,original,model] of examples)test(`formal ${a},${b},${display}`,()=>{
 const x=q(a,b,display),c=ctx(x),expected=String(a-b);
 assert.equal(E.getQuestionLabel(A,x,{mode:'practice',phase:1}),original);
 assert.equal(E.getInitialStage(A,c),model===null?'final':0);
 eq(x,expected,'correct');
 eq(x,original,'incorrect');
 assert.equal(E.getForcedModel(A,{...c,forceTarget:model===null?'final':1}),model??expected);
 if(model!==null){
   eq(x,model,'intermediate');eq(x,model.replace(/([+-])/g,' $1 '),'intermediate');
   eq(x,model,'incorrect',{reachedStage:1,currentStage:2,acceptedSteps:[model],acceptedStageSteps:[{input:model,stage:1}]});
   eq(x,expected,'correct',{reachedStage:1,currentStage:2,acceptedSteps:[model]});
 }else assert.equal(E.getForcedStage(A,c),'final');
 assert.equal(E.getForcedModel(A,{...c,reachedStage:1,currentStage:2,forceTarget:'final'}),expected);
 for(const phase of ['early','late']){
   eq(x,expected,'correct',ex(phase));eq(x,original,'incorrect',ex(phase));
   if(model!==null)eq(x,model,'intermediate',ex(phase));
 }
});
test('all stages and phases strict integer form, zero and signs',()=>{
 const positive=q(8,3),negative=q(3,8),zero=q(-5,-5);
 for(const settings of [...[1,2,3,4,5].map(roundNumber=>({roundNumber})),ex('early'),ex('late')]){
   eq(positive,'5','correct',settings);eq(positive,' 5 ','correct',settings);
   for(const v of ['+5','05','+05','5.0','5/1','(5)','５','5=5','-5','6'])eq(positive,v,'incorrect',settings);
   eq(negative,'-5','correct',settings);eq(negative,'−5','correct',settings);
   for(const v of ['5','-05','(-5)','- 5','--5'])eq(negative,v,'incorrect',settings);
   eq(zero,'0','correct',settings);eq(zero,'   ','ignored',settings);
   for(const v of ['+0','-0','−0','00','0.0','(0)','0/1'])eq(zero,v,'incorrect',settings);
 }
});
test('wrong sign reversal, unnecessary rearrangement and equivalent display are not progress',()=>{
 const x=q(-7,-4),y=q(3,-4),z=q(3,8,'simplified');
 for(const v of ['7+4','-7-4','4-7','(-7)+(+4)','-(7-4)','-7+(-4)','(-7)-(-4)'])eq(x,v,'incorrect');
 eq(x,'-7 + 4','intermediate');eq(x,'−7 + 4','intermediate');
 for(const v of ['4+3','+(3+4)','3-4','3+(-4)','3-(-4)','+3+4'])eq(y,v,'incorrect');
 eq(y,'3+4','intermediate');eq(z,'3-8','incorrect');eq(z,'-(8-3)','incorrect');
});
test('material-specific help, exact forced target and exam silence',()=>{
 const x=q(3,-4),c=ctx(x);
 assert.equal(E.getNormalHint(A,c),'ひく数の符号に注目しよう。');
 assert.equal(E.getOperationHint(A,c),'ひく数の符号を反対にして、かっこを外そう。');
 assert.equal(E.getForcedHint(A,{...c,forceTarget:1}),'ひく数の符号を反対にして、かっこを外そう。');
 assert.equal(E.getNormalHint(A,{...c,reachedStage:1,currentStage:2}),'式を計算して、答えを入力しよう。');
 eq(x,'7','pending',{forceTarget:1});eq(x,'+7','incorrect',{forceTarget:1});
 eq(x,'8','incorrect',{forceTarget:1});eq(x,'3+4','intermediate',{forceTarget:1});
 eq(x,'3+4','incorrect',{forceTarget:'final',reachedStage:1,currentStage:2});
 for(const phase of ['early','late']){const exam=ctx(x,'',ex(phase));for(const h of ['getNormalHint','getForcedHint','getOperationHint'])assert.equal(E[h](A,exam),null);assert.throws(()=>E.getForcedModel(A,exam));}
});
test('J2 actual saved errors, reset forced count, one model, manual progression',()=>{
 const a=J.create({adapter:A,question:q(3,-4),mode:'practice',roundNumber:1,token:1});
 const run=(s,saved=true)=>{const p=a.begin(s,1);assert.equal(p.ok,true);return a.finish(p,{token:1,saved});};
 let r=run('81',false);assert.equal(r.ok,false);assert.equal(a.snapshot().materialIncorrectCount,0);
 r=run('82');assert.equal(r.model,null);r=run('83');assert.equal(r.forceChanged,true);assert.equal(r.state.forceTarget,1);assert.equal(r.state.stageIncorrectCount,0);assert.equal(r.model.input,'3+4');const shown=r.model;assert.deepEqual(r.state.forcedModel,shown);
 r=run('7');assert.equal(r.result,'pending');assert.equal(r.state.materialIncorrectCount,2);
 r=run('');assert.equal(r.result,'ignored');
 r=run('84');assert.equal(r.model,null);assert.deepEqual(r.state.forcedModel,shown);r=run('85');assert.equal(r.model,null);assert.deepEqual(r.state.forcedModel,shown);assert.equal(r.state.acceptedSteps.length,0);
 r=run('86');assert.equal(r.model,null);assert.deepEqual(r.state.forcedModel,shown);
 r=run('3+4');assert.equal(r.result,'intermediate');assert.deepEqual(r.state.acceptedSteps,['3+4']);assert.equal(r.state.stageIncorrectCount,0);assert.equal(r.state.forcedModel,null);
 r=run('87');assert.equal(r.state.forceTarget,'final');assert.equal(r.state.stageIncorrectCount,0);
 r=run('88');assert.equal(r.model,null);r=run('89');assert.equal(r.model,null);assert.equal(r.state.forcedModel,null);
 r=run('7');assert.equal(r.result,'correct');assert.equal(r.state.locked,true);assert.equal(r.state.materialIncorrectCount,8);
});
test('no meaningful intermediate: final answer never auto displayed',()=>{
 const a=J.create({adapter:A,question:q(-4,6,'both_bare'),mode:'practice',roundNumber:3,token:1});
 const run=s=>a.finish(a.begin(s,1),{token:1,saved:true});
 assert.equal(a.snapshot().currentStage,'final');assert.equal(run('-9').model,null);const second=run('-9');assert.equal(second.model,null);assert.equal(second.state.forcedModel,null);assert.equal(run('-9').model,null);assert.equal(run('-10').result,'correct');
});
test('exam repeated wrong answers cannot force, model or present hint',()=>{
 const a=J.create({adapter:A,question:q(3,-4),mode:'exam',phase:'early',token:1});
 for(let i=0;i<4;i++){const p=a.begin('8',1),r=a.finish(p,{token:1,saved:true});assert.equal(r.model,null);assert.equal(r.state.forceTarget,null);assert.equal(r.state.forcedModel,null);}
 assert.equal(a.finish(a.begin('7',1),{token:1,saved:true}).result,'correct');
});
test('all 500 actual generated exercises: exact math, original order, stage and model',async()=>{
 let seen=0,meaningful=0,probes=0;
 for(let stage=1;stage<=5;stage++){
   const result=await E.generateRound({roundNumber:stage},A);
   assert.equal(result.ok,true,JSON.stringify(result));assert.equal(result.set.questions.length,100);
   for(const x of result.set.questions){
     seen++;
     const [a,b]=x.terms.map(t=>t[0]),difference=a-b;
     const label=E.getQuestionLabel(A,x,{mode:'practice',phase:stage});
     const target=String(a)+(b>0?'-':'+')+Math.abs(b);
     const step=target!==label?target:null;
     const c=ctx(x,'',{roundNumber:stage});
     const v=input=>E.judgeInput({...c,input},A).result;
     assert.equal(v(String(difference)),'correct');probes++;
     assert.equal(v(String(difference+1)),'incorrect');probes++;
     assert.equal(v(''),'ignored');probes++;
     assert.equal(v(label),'incorrect');probes++;
     if(difference>=0){assert.equal(v('+'+difference),'incorrect');probes++;}
     if(difference===0){assert.equal(v('-0'),'incorrect');assert.equal(v('00'),'incorrect');probes+=2;}
     if(step!==null){meaningful++;assert.equal(v(step),'intermediate');probes++;assert.equal(E.getForcedModel(A,{...c,forceTarget:1}),step);assert.equal(E.judgeInput({...c,input:step,reachedStage:1,currentStage:2,acceptedSteps:[step]},A).result,'incorrect');probes++;}
     else assert.equal(E.getInitialStage(A,c),'final');
     assert.equal(E.getForcedModel(A,{...c,forceTarget:'final'}),String(difference));
   }
 }
 assert.equal(seen,500);console.log(JSON.stringify({actualQuestions:seen,meaningful,judgmentProbes:probes}));
});
