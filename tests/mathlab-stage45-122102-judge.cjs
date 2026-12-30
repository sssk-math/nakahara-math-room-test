#!/usr/bin/env node
'use strict';
/* Formal 122102 product judgment acceptance; explanatory fraction
 * notation is encoded as actual UI (numerator)/(denominator) text. */
const fs=require('fs'),path=require('path'),assert=require('node:assert/strict'),crypto=require('crypto');
const root=path.resolve(__dirname,'..'),L=require(root+'/mathlab/mathlab_linear.js'),E=require(root+'/mathlab/mathlab_engine.js'),C=require(root+'/mathlab/mathlab_judgment.js');
const product=root+'/mathlab/122102_mathlab.js',sourceOnly=!!process.env.MATHLAB_122102_JUDGMENT;
const H=sourceOnly?require(path.resolve(process.env.MATHLAB_122102_JUDGMENT))(L):require(product);
const q=(s,v='x')=>{const expression=L.parseInput(s,v);return{type:'linear',number:1,id:'0',variable:v,expression,answer:L.evaluate(expression,v),attrs:{}};};
const ctx=(question,input='',over={})=>({question,input,mode:'practice',phase:null,roundNumber:1,reachedStage:0,currentStage:1,acceptedSteps:[],acceptedStageSteps:[],answerHistory:[],materialIncorrectCount:0,stageIncorrectCount:0,forceTarget:null,...over});
const results=[];
function tc(name,fn){try{fn();results.push({name,pass:true});console.log('PASS',name)}catch(e){results.push({name,pass:false,error:e.stack});console.error('FAIL',name,e.message)}}
function verify(raw,input,result,stage,over={},v='x'){
 const actual=H.judgeInput(ctx(q(raw,v),input,over));assert.equal(actual.result,result,raw+' -> '+input);if(stage!==undefined)assert.equal(actual.stage,stage);return actual;
}
const raw='(2)/(3)x-(1)/(4)+(5)/(6)x-(2)/(3)',step1='(2)/(3)x+(5)/(6)x-(1)/(4)-(2)/(3)',step2='((2)/(3)+(5)/(6))x+(-(1)/(4)-(2)/(3))',step3='(4+5)/(6)x+(-3-8)/(12)',step4='(9)/(6)x-(11)/(12)',answer='(3)/(2)x-(11)/(12)';
for(const [i,s] of [step1,step2,step3,step4,answer].entries())tc('formal standard stage '+(i+1),()=>verify(raw,s,i===4?'correct':'intermediate',i+1));
const cases=[
 [raw,'-(1)/(4)-(2)/(3)+(2)/(3)x+(5)/(6)x','intermediate',1],
 [raw,'(5)/(6)x+(2)/(3)x-(2)/(3)-(1)/(4)','intermediate',1],
 [raw,'(2)/(3)x+(5)/(6)x+(1)/(4)-(2)/(3)','incorrect',null],
 ['(2)/(3)x+(-(1)/(4))+(-(5)/(6)x)-(2)/(3)','(2)/(3)x+(-(5)/(6)x)+(-(1)/(4))-(2)/(3)','intermediate',1],
 [raw,'(2)/(3)x-(1)/(4)+(5)/(6)x-(2)/(3)','incorrect',null],
 ['-(2)/(3)x-(5)/(6)x','(-(2)/(3)-(5)/(6))x','intermediate',2],
 ['-(2)/(3)x-(5)/(6)x','-((2)/(3)+(5)/(6))x','intermediate',2],
 ['-(2)/(3)x-(5)/(6)x','x(-(2)/(3)-(5)/(6))','incorrect',null],
 ['(2)/(3)x-(1)/(4)x','(8-3)/(12)x','intermediate',3],
 ['(2)/(3)x-(1)/(4)x','((8)/(12)-(3)/(12))x','intermediate',3],
 ['(2)/(3)x-(1)/(4)x','(8)/(12)x-(3)/(12)x','intermediate',3],
 ['(2)/(3)x-(1)/(4)x','(16-6)/(24)x','incorrect',null],
 ['(2)/(3)x-(1)/(4)x','(2×4-1×3)/(12)x','incorrect',null],
 ['(1)/(2)x+(1)/(4)x','(4+2)/(8)x','intermediate',3],
 ['(1)/(2)x+(1)/(4)x','((4)/(8)+(2)/(8))x','intermediate',3],
 ['(1)/(2)x+(1)/(4)x','(12+6)/(24)x','incorrect',null],
 ['(1)/(2)x+(1)/(4)x','(6)/(8)x','intermediate',4],
 ['(1)/(2)x+(1)/(4)x','(3)/(4)x','correct',5],
 ['(1)/(2)x+(1)/(4)x','(6÷2)/(8÷2)x','incorrect',null],
 ['(1)/(2)x+(1)/(4)x','(3x)/(4)','incorrect',null],
 ['(1)/(2)x+(1)/(4)x','x(3)/(4)','incorrect',null],
 ['(1)/(2)x+(1)/(4)x','((3)/(4))x','incorrect',null],
 ['(1)/(2)x+(1)/(4)x','+(3)/(4)x','incorrect',null],
 ['(1)/(2)x+(1)/(4)x','0.75x','incorrect',null],
 ['(1)/(2)x+(1)/(4)x','(3)/(4)x+0','incorrect',null],
 ['(1)/(2)x+(1)/(4)x','(3)/(4)x+0x','incorrect',null],
 ['(1)/(5)x+(2)/(5)x','(3)/(5)x','correct',5],
 ['(1)/(5)x+(2)/(5)x','(3x)/(5)','incorrect',null],
 ['(1)/(5)x+(2)/(5)x','x(3)/(5)','incorrect',null],
 ['-(1)/(5)x-(2)/(5)x','-(3)/(5)x','correct',5],
 ['-(1)/(5)x-(2)/(5)x','(-3)/(5)x','incorrect',null],
 ['-(1)/(5)x-(2)/(5)x','(3)/(-5)x','incorrect',null],
 ['(1)/(3)x+(1)/(3)x','(2)/(3)x','correct',5],
 ['(1)/(3)x+(1)/(3)x','(4)/(6)x','intermediate',4], // formally viable unreduced numerator result, not final
 ['(1)/(2)x+(1)/(2)x','x','correct',5],
 ['(1)/(2)x+(1)/(2)x','1x','incorrect',null],
 ['-(1)/(2)x-(1)/(2)x','-x','correct',5],
 ['-(1)/(2)x-(1)/(2)x','-1x','incorrect',null],
 ['(3)/(2)x+(3)/(2)x','3x','correct',5],
 ['(3)/(2)x+(3)/(2)x','(3)/(1)x','incorrect',null],
 ['(1)/(2)x-(1)/(2)x','0','correct',5],
 ['(1)/(2)x-(1)/(2)x','0x','incorrect',null],
 ['(1)/(2)x-(1)/(2)x','+0','incorrect',null],
 ['(1)/(2)x+(1)/(2)','(1)/(2)x+(1)/(2)','correct',5], // isolated format witness; not generated structure
 ['(1)/(3)x+(4)/(3)x','(5)/(3)x','correct',5],
 ['(1)/(3)x+(4)/(3)x','1(2)/(3)x','incorrect',null],
 ['(1)/(3)x+(4)/(3)x','(5)/(3)y','incorrect',null],
 ['(1)/(3)a+(4)/(3)a','(5)/(3)a','correct',5,'a'],
 ['(1)/(3)y+(4)/(3)y','(5)/(3)y','correct',5,'y'],
 ['(1)/(3)b+(4)/(3)b','(5)/(3)b','correct',5,'b'],
 ['(1)/(2)x+2x','(1+4)/(2)x','intermediate',3],
 ['(1)/(2)x+2x','((1)/(2)+(4)/(2))x','intermediate',3],
 ['(1)/(2)x+2x','(5)/(2)x','correct',5],
 ['(1)/(2)x+2x','(1+2)/(2)x','incorrect',null],
 ['2x+(1)/(2)-3x+(1)/(3)','(2-3)/(1)x+((1)/(2)+(1)/(3))','incorrect',null],
 ['(1)/(2)x-(1)/(2)x+(2)/(3)','0x+(2)/(3)','incorrect',null],
 ['(1)/(2)x-(1)/(2)x+(2)/(3)','(0)/(2)x+(2)/(3)','intermediate',4],
];
for(const [a,b,r,s,v] of cases)tc('input '+a+' → '+b,()=>verify(a,b,r,s,{},v||'x'));
tc('first step unnecessary when types already adjacent and no sign change',()=>{
 assert.equal(H.getInitialStage(ctx(q('(2)/(3)x-(1)/(4)x'))),1);
 assert.equal(H.getInitialStage(ctx(q('(2)/(3)x+(1)/(4)-(1)/(6)x'))),0);
});
tc('force target derives from real required next stage, same denominator skips通分, no reduction skips numerator-only stage',()=>{
 assert.equal(H.getForcedStage(ctx(q('(1)/(2)x+(3)/(2)x'),'',{reachedStage:2})),4);
 assert.equal(H.getForcedStage(ctx(q('(1)/(3)x+(1)/(4)x'),'',{reachedStage:2})),3);
 assert.equal(H.getForcedStage(ctx(q('(1)/(3)x+(1)/(4)x'),'',{reachedStage:3})), 'final');
 assert.equal(H.getForcedStage(ctx(q('(1)/(2)x+(1)/(4)x'),'',{reachedStage:3,acceptedSteps:['(4+2)/(8)x']})),4);
});
tc('prior accepted common denominator cannot be increased at numerator stage',()=>{
 verify('(1)/(2)x+(1)/(4)x','(6)/(8)x','incorrect',null,{reachedStage:3,acceptedSteps:['(2+1)/(4)x']});
 verify('(1)/(2)x+(1)/(4)x','(6)/(8)x','intermediate',4,{reachedStage:3,acceptedSteps:['(4+2)/(8)x']});
});
tc('constant-first answer depends on preceding accepted expression, not wrong inputs',()=>{
 const a='(1)/(5)x-(2)/(7)+(2)/(5)x';
 verify(a,'-(2)/(7)+(3)/(5)x','incorrect',null);
 verify(a,'-(2)/(7)+(3)/(5)x','correct',5,{reachedStage:1,acceptedSteps:['-(2)/(7)+(1)/(5)x+(2)/(5)x']});
 verify(a,'(3)/(5)x-(2)/(7)','correct',5);
 verify('-(2)/(7)+(1)/(5)x+(2)/(5)x','-(2)/(7)+(3)/(5)x','correct',5);
});
tc('all forced missing stages are barriers; math wrong never pending; accepted stage permits direct final',()=>{
 for(let s=1;s<=4;s++){const base={forceTarget:s,reachedStage:s-1};verify(raw,answer,'pending',null,base);verify(raw,'(13)/(2)x-(11)/(12)','incorrect',null,base);verify(raw,[step1,step2,step3,step4][s-1],'intermediate',s,base);}
 verify(raw,step4,'pending',null,{forceTarget:2,reachedStage:1});
 verify(raw,answer,'correct',5,{reachedStage:1,acceptedSteps:[step1]});
});
tc('backward / same step not accepted',()=>{
 verify(raw,step1,'incorrect',null,{reachedStage:1,acceptedSteps:[step1]});
 verify(raw,step2,'incorrect',null,{reachedStage:3,acceptedSteps:[step3]});
 verify(raw,step3,'incorrect',null,{reachedStage:4,acceptedSteps:[step4]});
});
tc('empty ignored; exam no hints / model / forced barrier, usual correct allowed',()=>{
 verify(raw,' ','ignored',null);
 const c=ctx(q(raw),answer,{mode:'exam',phase:'early',roundNumber:null,forceTarget:1,materialIncorrectCount:5});
 assert.equal(H.judgeInput(c).result,'correct');for(const key of ['getNormalHint','getForcedHint','getOperationHint','getForcedModel'])assert.equal(H[key](c),null);
});
tc('common attempt state: wrong1 hint, distinct wrong2 immediate force model, pending no count, duplicate suppression; no automatic progress',()=>{
 const metadata=H.metadata||{materialId:'122102',materialName:'test',questionType:'linear',idCount:13,generationVersion:1,problemSetId:'fixture',learningStageEnd:2,learningClearRate:0.8,prerequisiteMaterials:[],prerequisiteStages:{},allowedInputKeys:['x'],supportsExam:true,supportsStageNavigation:true,examConfig:{phases:['early','middle','late'],phaseSettings:{early:{questionCount:8,rowTimeSeconds:30},middle:{questionCount:6,rowTimeSeconds:45},late:{questionCount:6,rowTimeSeconds:45}},totalTimeSeconds:300,lpLimit:5,tpLimit:3,rowTimeoutMode:'cumulative',transitions:[{phase:'middle',completedStage:1,cumulativeStars:100},{phase:'late',completedStage:2,cumulativeStars:200}]}};
 const adapter={...H,metadata};const state=C.create({adapter,question:q(raw),mode:'practice',phase:null,roundNumber:1,token:'t'});
 function send(input){const p=state.begin(input,'t');assert(p.ok,JSON.stringify(p));return state.finish(p,{saved:true,token:'t'});}
 assert.equal(H.getNormalHint(state.context('')),null);let r=send('1x');assert.equal(r.model,null);assert(H.getNormalHint(state.context('')));
 const first=state.snapshot();r=send('1x');assert.equal(r.result,'ignored');assert.equal(r.judged.reason,'repeatedIncorrect');assert.deepEqual(r.state,first);
 r=send('2x');assert.equal(r.forceChanged,true);assert.equal(r.state.forceTarget,1);assert.equal(r.state.stageIncorrectCount,0);assert.equal(r.state.materialIncorrectCount,2);assert.equal(r.model.input,step1);assert.deepEqual(r.state.forcedModel,r.model);const held=r.model;
 r=send(answer);assert.equal(r.result,'pending');assert.equal(r.state.materialIncorrectCount,2);assert.deepEqual(r.state.forcedModel,held);
 r=send('1x');assert.equal(r.result,'incorrect');assert.equal(r.model,null);assert.equal(r.state.materialIncorrectCount,3);assert.deepEqual(r.state.forcedModel,held);assert.deepEqual(r.state.acceptedSteps,[]);
 const afterWrong=state.snapshot();r=send('1x');assert.equal(r.result,'ignored');assert.equal(r.judged.reason,'repeatedIncorrect');assert.deepEqual(r.state,afterWrong);r=send(step1);assert.equal(r.result,'intermediate');assert.equal(r.state.forceTarget,null);assert.equal(r.state.forcedModel,null);
 r=send(answer);assert.equal(r.result,'correct');assert.equal(r.state.locked,true);
});
async function generated(){
 if(sourceOnly)return null;
 const details=[],metadata=H.metadata;let practice=0,exam=0,models=0,finals=0,examHints=0,previous=[];
 for(let phase=1;phase<=5;phase++){
  const request={material:metadata.materialId,phase,mode:'practice',seed:E.practiceSeed(metadata,phase),count:100,previous:previous.slice()};
  const out=await E.execute(request,H);assert(out.ok,JSON.stringify(out));assert.equal(out.set.questions.length,100);
  for(const question of out.set.questions){
   practice++;const base=ctx(question,'',{roundNumber:phase}),initial=H.getInitialStage(base);let reached=initial,accepted=[],acceptedStageSteps=[];
   assert.equal(H.getForcedModel(base),null);
   for(let i=0;i<5;i++){
    const c={...base,reachedStage:reached,currentStage:reached+1,acceptedSteps:accepted.slice(),acceptedStageSteps:acceptedStageSteps.slice()};
    const target=H.getForcedStage(c);if(target==='final')break;
    assert(Number.isInteger(target)&&target>reached&&target<=4);
    c.forceTarget=target;
    const input=E.getForcedModel(H,c),judge=H.judgeInput({...c,input});
    assert.deepEqual(judge,{result:'intermediate',stage:target},JSON.stringify({question,initial,reached,target,input,judge,accepted}));
    accepted.push(input);acceptedStageSteps.push({input,stage:target});reached=target;models++;
   }
   const c={...base,reachedStage:reached,currentStage:reached+1,acceptedSteps:accepted,acceptedStageSteps,forceTarget:'final'};
   const input=E.getForcedModel(H,c);assert.equal(H.judgeInput({...c,input}).result,'correct',JSON.stringify({question,input,accepted}));
   assert.equal(H.judgeInput({...base,reachedStage:initial,input}).result,'correct',JSON.stringify({question,input}));finals++;
   details.push({mode:'practice',phase,number:question.number,initial,accepted,final:input});
  }
  previous.push(...out.set.questions);
 }
 for(const phase of metadata.examConfig.phases){
  const settings=E.resolveExamConfig(metadata,phase);
  const request={material:metadata.materialId,mode:'exam',phase,seed:crypto.createHash('sha256').update('122102-judge-model-'+phase).digest('hex').slice(0,32),count:settings.questionCount,previous:[]};
  const out=await E.execute(request,H);assert(out.ok,JSON.stringify(out));assert.equal(out.set.questions.length,request.count);
  for(const question of out.set.questions){exam++;const practice=ctx(question,'',{forceTarget:'final'}),input=H.getForcedModel(practice),c=ctx(question,input,{mode:'exam',phase,roundNumber:null,materialIncorrectCount:5,stageIncorrectCount:2});
   assert.equal(H.judgeInput(c).result,'correct',JSON.stringify({question,input}));
   for(const k of ['getNormalHint','getForcedHint','getOperationHint','getForcedModel']){assert.equal(H[k](c),null);examHints++;}
   details.push({mode:'exam',phase,number:question.number,final:input});
  }
 }
 assert.equal(practice,500);assert.equal(exam,20);
 return {practice,exam,models,finals,examHints,details};
}
(async()=>{
 let generatedReport=null;
 try{generatedReport=await generated();if(generatedReport){results.push({name:'formal 500 + all exam phases generated model roundtrip',pass:true});console.log('PASS generated',generatedReport.practice,generatedReport.exam,generatedReport.models,generatedReport.finals,generatedReport.examHints);}}
 catch(e){results.push({name:'formal generated model roundtrip',pass:false,error:e.stack});console.error('FAIL generated',e.stack);}
 const report={scope:sourceOnly?'source component only; not product acceptance':'actual product 122102 hooks with formal common engine; not real browser/physical',productSHA256:sourceOnly?null:crypto.createHash('sha256').update(fs.readFileSync(product)).digest('hex'),passed:results.filter(x=>x.pass).length,total:results.length,cases:results,generated:generatedReport};
 if(process.env.JUDGE_REPORT)fs.writeFileSync(process.env.JUDGE_REPORT,JSON.stringify(report,null,2));if(report.passed!==report.total)process.exitCode=1;
})();
