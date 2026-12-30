#!/usr/bin/env node
'use strict';
const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
const root=path.resolve(__dirname,'..'),Linear=require(path.join(root,'mathlab/mathlab_linear.js')),Engine=require(path.join(root,'mathlab/mathlab_engine.js')),Common=require(path.join(root,'mathlab/mathlab_judgment.js'));
const product=path.join(root,'mathlab','122101_mathlab.js');
const sourceOnly=!!process.env.MATHLAB_122101_JUDGMENT;
const hooks=sourceOnly?require(path.resolve(process.env.MATHLAB_122101_JUDGMENT))(Linear):require(product);
const q=(text,variable='x')=>{const expression=Linear.parseInput(text,variable),answer=Linear.evaluate(expression,variable);return {type:'linear',number:1,id:'0',variable,expression,answer,attrs:{}};};
const ctx=(question,input='',over={})=>({question,input,mode:'practice',phase:null,roundNumber:1,reachedStage:0,currentStage:1,acceptedSteps:[],acceptedStageSteps:[],answerHistory:[],materialIncorrectCount:0,stageIncorrectCount:0,forceTarget:null,...over});
const record=[];
function tc(name,fn){try{fn();record.push({name,pass:true});console.log('PASS',name)}catch(e){record.push({name,pass:false,error:e.stack});console.error('FAIL',name,e.message)}}
function verify(raw,input,result,stage,over={},variable='x'){
 const actual=hooks.judgeInput(ctx(q(raw,variable),input,over));assert.equal(actual.result,result,raw+' -> '+input);if(stage!==undefined)assert.equal(actual.stage,stage);return actual;
}
const finalCases=[
 ['1+3x+2x','1+5x',true],['1+3x+2x','5x+1',true],['3x+2x+1','1+5x',false],['3x+2x+1','5x+1',true],
 ['3x-2x','x',true],['3x-2x','1x',false],['2x-3x','-x',true],['2x-3x','-1x',false],
 ['2x+2-2x','2',true],['2x+2-2x','0x+2',false],['2x-2x','0',true],['2x-2x','0x',false],['2x-2x','+0',false],
 ['2x+3x','(5x)',false],['2x+3x','+5x',false],['2x+3x','5*x',false],['2x+3x','x5',false],['2x+3x','5.0x',false],
 ['2x+3x','(10)/(2)x',false],['2x+3x','5a',false],['2x+3x','6x',false],['2x+3x','2x+3x',false],
 ['2x+3x','3x+2x',false],['2x+3x','7x-2x',false],['2x+3x','05x',false],
 ['2a+3a','5a',true,'a'],['2y+3y','5y',true,'y'],['2b+3b','5b',true,'b']
];
for(const [a,b,c,v] of finalCases)tc('final '+a+' -> '+b,()=>verify(a,b,c?'correct':'incorrect',c?3:null,{},v||'x'));
const examples=[
 ['3x-(-5x)','3x+5x','intermediate',1],['3x-(-5x)','(3+5)x','intermediate',2],
 ['(-3x)+(-5x)','-3x-5x','intermediate',1],['(-3x)+(-5x)','(-3-5)x','intermediate',2],
 ['(-3x)+(-5x)','-(3+5)x','intermediate',2],['3x+2-5x-4','3x-5x+2-4','intermediate',1],
 ['3x+2-5x-4','2-4+3x-5x','intermediate',1],['3x+2-(-5x)-4','3x+2+5x-4','intermediate',1],['3x-(-x)','3x+1x','intermediate',1],['3x+2-5x-4','(3-5)x+(2-4)','intermediate',2],
 ['3x+2-5x-4','(2-4)+(3-5)x','intermediate',2],['3x+2-5x-4','-2x+2-4','intermediate',2],
 ['3x+2-5x-4','-2+3x-5x','intermediate',2],['3x+5x-2x','8x-2x','intermediate',2],
 ['3x+2-5x-4','(4-6)x+(2-4)','incorrect',null],['3x+2-5x-4','3x+2-5x-4','incorrect',null],
 ['3x+2-5x-4','2+3x-4-5x','incorrect',null],['3x+2-5x-4','(3-5)*x+(2-4)','incorrect',null],
 ['2x+3x','(3+2)x','intermediate',2],['2x+3x','(2+3)x+0','incorrect',null],
 ['2x+3x','(2+4-1)x','incorrect',null],['2x+3x','(2+3)x+','incorrect',null]
];
for(const [a,b,res,stage] of examples)tc('step '+a+' -> '+b,()=>verify(a,b,res,stage));
tc('unnecessary first stage skipped',()=>{assert.equal(hooks.getInitialStage(ctx(q('3x+2x'))),1);assert.equal(hooks.getInitialStage(ctx(q('3x-(-2x)'))),0);assert.equal(hooks.getInitialStage(ctx(q('3x+2-4'))),1);assert.equal(hooks.getInitialStage(ctx(q('3x+2-4x'))),0)});
tc('force1 required before stage2/final, only truly correct later forms pending',()=>{
 const raw='3x-(-5x)',over={forceTarget:1};
 verify(raw,'8x','pending',null,over);verify(raw,'(3+5)x','pending',null,over);verify(raw,'9x','incorrect',null,over);verify(raw,'1x+7x','incorrect',null,over);verify(raw,'3x+5x','intermediate',1,over);
});
tc('force2 required; skip first if structurally unnecessary',()=>{const raw='2x+3x',over={forceTarget:2,reachedStage:1,currentStage:2};verify(raw,'5x','pending',null,over);verify(raw,'6x','incorrect',null,over);verify(raw,'(2+3)x','intermediate',2,over);});
tc('after accepted stage1 direct final allowed; same step and backward rejected',()=>{const raw='3x-(-5x)',over={reachedStage:1,acceptedSteps:['3x+5x']};verify(raw,'8x','correct',3,over);verify(raw,'3x+5x','incorrect',null,over);verify(raw,'(3+5)x','intermediate',2,over);verify(raw,'3x+5x','incorrect',null,{...over,reachedStage:2});});
tc('constant-first final order uses last accepted step, not given origin',()=>{
 const a='3x+2-5x-4';verify(a,'-2-2x','correct',3,{reachedStage:1,acceptedSteps:['2-4+3x-5x']});verify(a,'-2-2x','incorrect',null,{reachedStage:1,acceptedSteps:['3x-5x+2-4']});verify(a,'-2x-2','correct',3,{reachedStage:1,acceptedSteps:['2-4+3x-5x']});
});
tc('empty ignored; examination direct final, no hints/models',()=>{
 verify('2x+3x','  ','ignored',null);const c=ctx(q('2x+3x'),'5x',{mode:'exam',phase:'early',roundNumber:null,forceTarget:2,materialIncorrectCount:5});
 assert.equal(hooks.judgeInput(c).result,'correct');for(const k of ['getNormalHint','getForcedHint','getOperationHint','getForcedModel'])assert.equal(hooks[k](c),null);
});
tc('model for every generated-path stage is a valid judged step; final sign/zero cases',()=>{
 for(const raw of ['3x-(-5x)','(-3x)+(-5x)','3x+2-5x-4','2+3x-5x-4','2x-2x','2x+2-2x','2x+3x']){
  const question=q(raw);const initial=hooks.getInitialStage(ctx(question));
  for(const stage of (initial===0?[1,2,'final']:[2,'final'])){
   const c=ctx(question,'',{forceTarget:stage,reachedStage:stage===1?0:stage===2?1:2});const model=hooks.getForcedModel(c);
   assert.equal(hooks.judgeInput({...c,input:model}).result,stage==='final'?'correct':'intermediate',raw+' '+stage+' '+model);
  }
 }
});
tc('common manual state: first wrong hint, distinct second wrong triggers immediate model; duplicate suppression, no autosave or accepted step',()=>{
 const metadata={materialId:'122101',materialName:'test',questionType:'linear',idCount:13,generationVersion:1,problemSetId:'isolated',learningStageEnd:2,learningClearRate:0.8,prerequisiteMaterials:[],prerequisiteStages:{},allowedInputKeys:['x'],supportsExam:true,supportsStageNavigation:true,examConfig:{phases:['early','middle','late'],phaseSettings:{early:{questionCount:10,rowTimeSeconds:20},middle:{questionCount:8,rowTimeSeconds:30},late:{questionCount:8,rowTimeSeconds:30}},totalTimeSeconds:300,lpLimit:5,tpLimit:3,rowTimeoutMode:'cumulative',transitions:[{phase:'middle',completedStage:1,cumulativeStars:100},{phase:'late',completedStage:2,cumulativeStars:200}]}};
 const adapter={metadata,...hooks};assert(Engine.metadataValid(metadata));
 const state=Common.create({adapter,question:q('3x-(-5x)'),mode:'practice',phase:null,roundNumber:1,token:'t'});
 const submit=input=>{const plan=state.begin(input,'t');assert(plan.ok,JSON.stringify(plan));return state.finish(plan,{token:'t',saved:true});};
 assert.equal(hooks.getNormalHint(state.context('')),null);let r=submit('7x');assert.equal(r.model,null);assert(hooks.getNormalHint(state.context('')));
 const first=state.snapshot();r=submit('7x');assert.equal(r.result,'ignored');assert.equal(r.judged.reason,'repeatedIncorrect');assert.deepEqual(r.state,first);
 r=submit('6x');assert.equal(r.forceChanged,true);assert.equal(r.state.forceTarget,1);assert.equal(r.state.stageIncorrectCount,0);assert.equal(r.state.materialIncorrectCount,2);assert.equal(r.model.input,'3x+5x');assert.equal(r.model.model,true);assert.deepEqual(r.state.forcedModel,r.model);const held=r.model;
 r=submit('8x');assert.equal(r.result,'pending');assert.equal(r.state.materialIncorrectCount,2);assert.deepEqual(r.state.forcedModel,held);
 r=submit('9x');assert.equal(r.result,'incorrect');assert.equal(r.model,null);assert.equal(r.state.materialIncorrectCount,3);assert.deepEqual(r.state.forcedModel,held);assert.deepEqual(r.state.acceptedSteps,[]);
 const afterWrong=state.snapshot();r=submit('9x');assert.equal(r.result,'ignored');assert.equal(r.judged.reason,'repeatedIncorrect');assert.deepEqual(r.state,afterWrong);
 r=submit('3x+5x');assert.equal(r.result,'intermediate');assert.equal(r.state.forceTarget,null);assert.equal(r.state.stageIncorrectCount,0);
 r=submit('8x');assert.equal(r.result,'correct');assert.equal(r.state.locked,true);
});
async function runGenerated(){
 if(sourceOnly)return null;
 const metadata=hooks.metadata,crypto=require('node:crypto');
 let questions=0,modelSteps=0,finalSteps=0,examQuestions=0,examHints=0;
 const details=[];
 let previous=[];
 for(let phase=1;phase<=5;phase++){
  const request={material:metadata.materialId,mode:'practice',phase,seed:Engine.practiceSeed(metadata,phase),count:100,previous:previous.slice()};
  const run=await Engine.execute(request,hooks);assert(run.ok,JSON.stringify(run));assert.equal(run.set.questions.length,100);
  for(const question of run.set.questions){
   questions++;const base=ctx(question,'',{roundNumber:phase}),initial=hooks.getInitialStage(base);
   assert([0,1].includes(initial));assert.equal(hooks.getForcedModel(base),null);
   let accepted=[],reached=initial;
   for(const stage of (initial===0?[1,2]:[2])){
    const c={...base,forceTarget:stage,reachedStage:reached,currentStage:stage,acceptedSteps:accepted.slice(),acceptedStageSteps:accepted.map((input,i)=>({input,stage:i+1}))};
    const input=Engine.getForcedModel(hooks,c),result=hooks.judgeInput({...c,input});
    assert.deepEqual(result,{result:'intermediate',stage},JSON.stringify({question,input,result,stage}));
    accepted.push(input);reached=stage;modelSteps++;
   }
   const c={...base,forceTarget:'final',reachedStage:2,currentStage:3,acceptedSteps:accepted.slice()};const input=Engine.getForcedModel(hooks,c);
   assert.equal(hooks.judgeInput({...c,input}).result,'correct',JSON.stringify({question,input}));
   assert.equal(hooks.judgeInput({...base,reachedStage:initial,input}).result,'correct',JSON.stringify({question,input}));
   finalSteps++;details.push({mode:'practice',phase,number:question.number,initial,accepted,final:input});
  }
  previous.push(...run.set.questions);
 }
 for(const phase of metadata.examConfig.phases){
  const settings=Engine.resolveExamConfig(metadata,phase);
  const request={material:metadata.materialId,mode:'exam',phase,seed:crypto.createHash('sha256').update('122101-judge-model-'+phase).digest('hex').slice(0,32),count:settings.questionCount,previous:[]};
  const run=await Engine.execute(request,hooks);assert(run.ok,JSON.stringify(run));assert.equal(run.set.questions.length,request.count);
  for(const question of run.set.questions){
   examQuestions++;const base=ctx(question,'',{mode:'exam',phase,roundNumber:null,materialIncorrectCount:5,stageIncorrectCount:2});
   const practice=ctx(question,'',{forceTarget:'final'}),input=hooks.getForcedModel(practice);
   assert.equal(hooks.judgeInput({...base,input}).result,'correct',JSON.stringify({question,input}));
   for(const name of ['getNormalHint','getForcedHint','getOperationHint','getForcedModel']){assert.equal(hooks[name](base),null);examHints++;}
   details.push({mode:'exam',phase,number:question.number,final:input,modelAndHint:null});
  }
 }
 assert.equal(questions,500);assert.equal(examQuestions,26);return {questions,modelSteps,finalSteps,examQuestions,examHints,details};
}
(async()=>{
 let generated=null;
 try{generated=await runGenerated();if(generated){record.push({name:'product generated all 500 and 26 exam questions: model and direct-final judge roundtrip',pass:true});console.log('PASS generated practice/exams',generated.questions,generated.modelSteps,generated.finalSteps,generated.examQuestions,generated.examHints);}}
 catch(e){record.push({name:'generated product model roundtrip',pass:false,error:e.stack});console.error('FAIL generated',e.stack);}
 const report={scope:sourceOnly?'isolated source factory only; not product acceptance':'122101 formal §7/§8 product adapter, common linear & manual judgment service; no browser/physical claim',productSHA256:sourceOnly?null:require('node:crypto').createHash('sha256').update(fs.readFileSync(product)).digest('hex'),passed:record.filter(r=>r.pass).length,total:record.length,cases:record,generated};
 if(process.env.JUDGE_REPORT)fs.writeFileSync(process.env.JUDGE_REPORT,JSON.stringify(report,null,2));if(report.passed!==report.total)process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=1;});
