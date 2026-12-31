'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path');
const E=require('../mathlab_engine.js'),J=require('../mathlab_judgment.js');
const scope={};scope.window=scope;scope.globalThis=scope;new Function('window','globalThis',fs.readFileSync(path.join(__dirname,'../112101_mathlab.js'),'utf8'))(scope,scope);
const A=scope.MathLabMaterial;
function q(a,b,display='basic'){return {number:1,id:String((a<0?2:0)+(b<0?1:0)),terms:[[a,1],[b,1]],ops:['+'],answer:[a+b,1],attrs:{display,answer_sign:a+b>0?'P':a+b<0?'N':'Z'}};}
const ctx=(question,input='',extra={})=>({question,input,mode:'practice',phase:null,roundNumber:1,acceptedSteps:[],acceptedStageSteps:[],answerHistory:[],reachedStage:0,currentStage:1,stageIncorrectCount:0,materialIncorrectCount:0,forceTarget:null,...extra});
const verdict=(question,input,extra)=>E.judgeInput(ctx(question,input,extra),A).result;
const eq=(question,input,expected,extra)=>assert.equal(verdict(question,input,extra),expected,JSON.stringify({question,input,extra}));
const ex=phase=>({mode:'exam',phase,roundNumber:null});
const cases=[
 [7,3,'+(7+3)','7+3'],
 [-7,-3,'-(7+3)','-7-3'],
 [7,-3,'+(7-3)','7-3'],
 [-3,7,'+(7-3)','-3+7'],
 [3,-7,'-(7-3)','3-7'],
 [-7,3,'-(7-3)','-7+3'],
 [7,-7,'(7-7)','7-7'],
 [-7,7,'(7-7)','-7+7']
];
for(const [a,b,basic,simple] of cases)test(`formal basic/simplified ${a},${b}`,()=>{
 for(const display of ['basic','simplified']){
   const x=q(a,b,display),expected=display==='basic'?basic:simple,meaningful=display==='basic'||a<0||b<0;
   assert.equal(E.getInitialStage(A,ctx(x)),meaningful?0:'final');
   eq(x,String(a+b),'correct');
   eq(x,expected,meaningful?'intermediate':'incorrect');
   eq(x,display==='basic'?`(${a>0?'+':''}${a})+(${b>0?'+':''}${b})`:`${a<0?'('+a+')':a}+${b<0?'('+b+')':b}`,'incorrect');
   eq(x,expected,'incorrect',{reachedStage:1,currentStage:2,acceptedSteps:[expected],acceptedStageSteps:[{input:expected,stage:1}]});
   eq(x,String(a+b),'correct',{reachedStage:1,currentStage:2,acceptedSteps:[expected]});
   assert.equal(E.getForcedModel(A,ctx(x,'',{forceTarget:meaningful?1:'final'})),meaningful?expected:String(a+b));
   assert.equal(E.getForcedModel(A,ctx(x,'',{reachedStage:1,currentStage:2,forceTarget:'final'})),String(a+b));
   for(const phase of ['early','late']){
      eq(x,String(a+b),'correct',ex(phase));eq(x,expected,meaningful?'intermediate':'incorrect',ex(phase));
   }
 }
});
test('exact integer syntax, phase and round',()=>{
 const p=q(7,-3),n=q(3,-7),z=q(7,-7);
 for(const s of ['4','+4','  +4  '])eq(p,s,'correct');
 for(const s of ['04','+04','4.0','4/1','(4)','+ 4','4+0','４','4=4','5','-4'])eq(p,s,'incorrect');
 for(let r=2;r<=5;r++){eq(p,'+4','incorrect',{roundNumber:r});eq(p,'4','correct',{roundNumber:r});}
 for(const phase of ['early','late']){eq(p,'+4','incorrect',ex(phase));eq(p,'4','correct',ex(phase));}
 for(const s of ['-4','−4',' -4 '])eq(n,s,'correct');
 for(const s of ['4','-04','(-4)','- 4','--4'])eq(n,s,'incorrect');
 for(const s of ['+0','-0','−0','00','0.0','0/1','(0)'])eq(z,s,'incorrect');
 eq(z,'0','correct');eq(z,'   ','ignored');
});
test('specified transformations; alternatives and reversals rejected',()=>{
 const p=q(-3,7),z=q(-7,7),s=q(-3,7,'simplified');
 eq(p,'  +(7-3)  ','intermediate');eq(p,'+(7−3)','intermediate');
 for(const v of ['+(7 - 3)','+(3-7)','-(3-7)','(7-3)','7-3','+(4)','+(7+(-3))'])eq(p,v,'incorrect');
 for(const v of ['+(7-7)','-(7-7)','7-7'])eq(z,v,'incorrect');
 eq(s,'-3+7','intermediate');for(const v of ['7-3','+(7-3)','(-3)+7'])eq(s,v,'incorrect');
});
test('mode-specific help, forced target and proper model',()=>{
 const x=q(7,-3),c=ctx(x,'',{materialIncorrectCount:1});
 assert.equal(E.getNormalHint(A,c),'正の数と負の数の符号に注目しよう。');
 assert.equal(E.getNormalHint(A,{...c,materialIncorrectCount:2}),'同じ符号なら絶対値をたし、違う符号なら絶対値をひいて、大きい方の符号をつけよう。');
 assert.equal(E.getForcedHint(A,{...c,forceTarget:1}),'符号やかっこの位置を確認しよう。');
 assert.equal(E.getOperationHint(A,c),'符号に注意して、途中式を入力しよう。');
 assert.equal(E.getNormalHint(A,{...c,reachedStage:1,currentStage:2}),'式を計算して、答えを入力しよう。');
 eq(x,'4','pending',{forceTarget:1});
 eq(x,'5','incorrect',{forceTarget:1});
 eq(x,'+(7-3)','intermediate',{forceTarget:1});
 eq(x,'+(7-3)','incorrect',{forceTarget:'final',reachedStage:1,currentStage:2});
 for(const phase of ['early','late']){const exam=ctx(x,'',ex(phase));for(const h of ['getNormalHint','getForcedHint','getOperationHint'])assert.equal(E[h](A,exam),null);assert.throws(()=>E.getForcedModel(A,exam));}
});
test('J2 state: forced stage starts at zero, repeat one model, manual progression',()=>{
 const a=J.create({adapter:A,question:q(7,-3),mode:'practice',roundNumber:1,token:1});
 const run=(s,saved=true)=>{const p=a.begin(s,1);assert.equal(p.ok,true);return a.finish(p,{token:1,saved});};
 let r=run('51',false);assert.equal(r.ok,false);assert.equal(a.snapshot().materialIncorrectCount,0);
 r=run('52');assert.equal(r.model,null);r=run('53');assert.equal(r.forceChanged,true);assert.equal(r.state.forceTarget,1);assert.equal(r.state.stageIncorrectCount,0);assert.equal(r.model.input,'+(7-3)');const shown=r.model;assert.deepEqual(r.state.forcedModel,shown);
 r=run('4');assert.equal(r.result,'pending');assert.equal(r.state.materialIncorrectCount,2);
 r=run('');assert.equal(r.result,'ignored');
 r=run('54');assert.equal(r.model,null);assert.deepEqual(r.state.forcedModel,shown);r=run('55');assert.equal(r.model,null);assert.deepEqual(r.state.forcedModel,shown);assert.equal(r.state.acceptedSteps.length,0);
 r=run('56');assert.equal(r.model,null);assert.deepEqual(r.state.forcedModel,shown);
 r=run('+(7-3)');assert.equal(r.result,'intermediate');assert.deepEqual(r.state.acceptedSteps,['+(7-3)']);assert.equal(r.state.stageIncorrectCount,0);assert.equal(r.state.forcedModel,null);
 r=run('57');assert.equal(r.state.forceTarget,'final');assert.equal(r.state.stageIncorrectCount,0);
 r=run('58');assert.equal(r.model,null);r=run('59');assert.equal(r.model,null);assert.equal(r.state.forcedModel,null);
 r=run('4');assert.equal(r.result,'correct');assert.equal(r.state.locked,true);assert.equal(r.state.materialIncorrectCount,8);
});
test('no meaningful intermediate: no model at current final stage',()=>{
 const a=J.create({adapter:A,question:q(7,3,'simplified'),mode:'practice',roundNumber:3,token:1});
 const run=s=>a.finish(a.begin(s,1),{token:1,saved:true});
 assert.equal(a.snapshot().currentStage,'final');assert.equal(run('9').model,null);const second=run('9');assert.equal(second.model,null);assert.equal(second.state.forcedModel,null);assert.equal(run('9').model,null);
 assert.equal(run('10').result,'correct');
});
test('exam never forces or provides model',()=>{
 const a=J.create({adapter:A,question:q(7,-3),mode:'exam',phase:'early',token:1});
 for(let i=0;i<4;i++){const p=a.begin('5',1),r=a.finish(p,{token:1,saved:true});assert.equal(r.model,null);assert.equal(r.state.forceTarget,null);assert.equal(r.state.forcedModel,null);}
 assert.equal(a.finish(a.begin('4',1),{token:1,saved:true}).result,'correct');
});
test('all 500 actual generated exercises: exact mathematical answer, stage and model',async()=>{
 const realAdapter=require('../112101_mathlab.js');
 globalThis.MathLABEngine=E;
 let seen=0,meaningful=0,probes=0;
 for(let stage=1;stage<=5;stage++){
   const result=await E.generateRound({roundNumber:stage},realAdapter);
   assert.equal(result.ok,true,JSON.stringify(result));
   assert.equal(result.set.questions.length,100);
   for(const x of result.set.questions){
     seen++;
     const [a,b]=x.terms.map(t=>t[0]),sum=a+b;
     const basic=x.attrs.display==='basic';
     const aa=Math.abs(a),bb=Math.abs(b);
     const step=basic?(sum===0?`(${aa}-${aa})`:(sum>0?'+':'-')+(Math.sign(a)===Math.sign(b)?`(${aa}+${bb})`:`(${Math.max(aa,bb)}-${Math.min(aa,bb)})`)):(a<0||b<0?String(a)+(b>0?'+':'')+String(b):null);
     const c=ctx(x,'',{roundNumber:stage});
     const v=input=>E.judgeInput({...c,input},realAdapter).result;
     assert.equal(v(String(sum)),'correct');probes++;
     assert.equal(v(String(sum+1)),'incorrect');probes++;
     assert.equal(v(''),'ignored');probes++;
     assert.equal(v(E.getQuestionLabel(realAdapter,x,{mode:'practice',phase:stage})),'incorrect');probes++;
     if(sum>=0){assert.equal(v('+'+sum),sum>0&&stage===1?'correct':'incorrect');probes++;}
     if(sum===0){assert.equal(v('-0'),'incorrect');assert.equal(v('00'),'incorrect');probes+=2;}
     if(step!==null){
       meaningful++;
       assert.equal(v(step),'intermediate');probes++;
       assert.equal(E.getForcedModel(realAdapter,{...c,forceTarget:1}),step);
       assert.equal(E.judgeInput({...c,input:step,reachedStage:1,currentStage:2,acceptedSteps:[step]},realAdapter).result,'incorrect');probes++;
     }else assert.equal(E.getInitialStage(realAdapter,c),'final');
     assert.equal(E.getForcedModel(realAdapter,{...c,forceTarget:'final'}),String(sum));
   }
 }
 assert.equal(seen,500);console.log(JSON.stringify({actualQuestions:seen,meaningful,judgmentProbes:probes}));
});
