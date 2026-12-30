#!/usr/bin/env node
'use strict';
// Actual product judgment default. A source-only flag is diagnostic only.
const fs=require('fs'),path=require('path'),assert=require('node:assert/strict'),crypto=require('crypto');
const root=path.resolve(__dirname,'..'),L=require(root+'/mathlab/mathlab_linear.js'),E=require(root+'/mathlab/mathlab_engine.js'),C=require(root+'/mathlab/mathlab_judgment.js');
const product=root+'/mathlab/122103_mathlab.js',sourceOnly=!!process.env.MATHLAB_122103_JUDGMENT;
const H=sourceOnly?require(path.resolve(process.env.MATHLAB_122103_JUDGMENT))(L):require(product);
function q(s,v='x'){const expression=L.parseInput(s,v);return{type:'linear',number:1,id:'7',variable:v,expression,answer:L.evaluate(expression,v),attrs:{}};}
const ctx=(question,input='',over={})=>({question,input,mode:'practice',phase:null,roundNumber:1,reachedStage:0,currentStage:1,acceptedSteps:[],acceptedStageSteps:[],answerHistory:[],materialIncorrectCount:0,stageIncorrectCount:0,forceTarget:null,...over});
const records=[];
function tc(name,fn){try{fn();records.push({name,pass:true});console.log('PASS',name)}catch(e){records.push({name,pass:false,error:e.stack});console.error('FAIL',name,e.message)}}
function verify(raw,input,result,stage,over={},v='x'){const actual=H.judgeInput(ctx(q(raw,v),input,over));assert.equal(actual.result,result,raw+' → '+input);if(stage!==undefined)assert.equal(actual.stage,stage);return actual;}
const a='(3x+2)-(5x-4)',a1='3x+2-5x+4',a2='3x-5x+2+4',a3='(3-5)x+(2+4)',a4='-2x+6';
const b='((2)/(3)x+2)-((1)/(2)x-4)',b1='(2)/(3)x+2-(1)/(2)x+4',b2='(2)/(3)x-(1)/(2)x+2+4',b3='((2)/(3)-(1)/(2))x+(2+4)',b4='((4)/(6)-(3)/(6))x+(2+4)',b5='(1)/(6)x+6';
function after(input,reachedStage=1,over={}){return{reachedStage,acceptedSteps:[input],acceptedStageSteps:[{input,stage:1}],...over};}
for(const roundNumber of [1,2]){
 tc('S'+roundNumber+' required original-order expanded form',()=>verify(a,a1,'intermediate',1,{roundNumber}));
 for(const s of [a2,a3,'-2x+2+4',a4])tc('S'+roundNumber+' mandatory barrier '+s,()=>verify(a,s,'pending',null,{roundNumber}));
 for(const s of ['3x+2-5x-4','3x+2+5x-4','3x-2-5x+4','6x+2','3x+2-(5x-4)',a])tc('S'+roundNumber+' actual error '+s,()=>verify(a,s,'incorrect',null,{roundNumber}));
 tc('S'+roundNumber+' accept final after original step',()=>verify(a,a4,'correct',6,after(a1,1,{roundNumber})));
}
for(const roundNumber of [3,4,5])tc('S'+roundNumber+' direct final optional path',()=>verify(a,a4,'correct',6,{roundNumber}));
for(const phase of ['early','middle','late'])tc('exam '+phase+' direct final no forced barrier',()=>{
 const over={mode:'exam',phase,roundNumber:null,forceTarget:1};verify(a,a4,'correct',6,over);verify(a,a1,'intermediate',1,over);
 for(const key of ['getNormalHint','getForcedHint','getOperationHint','getForcedModel'])assert.equal(H[key](ctx(q(a),a4,{...over,materialIncorrectCount:5})),null);
});
for(const [input,stage] of [[a2,2],[a3,3],['-2x+2+4',5],[a4,6]])tc('after expanded '+input,()=>verify(a,input,stage===6?'correct':'intermediate',stage,after(a1)));
tc('after expanded same/backstep rejected',()=>{
 verify(a,a1,'incorrect',null,after(a1));verify(a,a1,'incorrect',null,{reachedStage:2,acceptedSteps:[a1,a2]});verify(a,a2,'incorrect',null,{reachedStage:3,acceptedSteps:[a1,a2,a3]});
});
tc('forged reached counter without actual original expansion does not pass required barrier',()=>verify(a,a4,'pending',null,{reachedStage:2,acceptedSteps:[a2]}));
for(const [r,input] of [
 ['(3x+2)+5x','3x+2+5x'],['(3x+2)-5x','3x+2-5x'],['5x+(3x+2)','5x+3x+2'],
 ['5x-(3x+2)','5x-3x-2'],['-(3x+2)+5x','-3x-2+5x'],['-(3x+2)-5x','-3x-2-5x'],
 ['(3x+2)+(5x-4)','3x+2+5x-4'],['(3x+2)-(5x-4)','3x+2-5x+4'],
 ['-(3x+2)+(5x-4)','-3x-2+5x-4'],['-(3x+2)-(5x-4)','-3x-2-5x+4'],
 ['5x-(3x+2)+4','5x-3x-2+4'],['(3x+2)-5x+(2x-4)','3x+2-5x+2x-4'],
 ['(3x+2)-(5x-4)+(2x-1)','3x+2-5x+4+2x-1'],
 ['-(3x+2)-(5x-4)-(2x-1)','-3x-2-5x+4-2x+1'],
 ['-(2-3x)+(-4x+1)','-2+3x-4x+1'],
 ['(x+2)-(x-2)','x+2-x+2'],
 ['(2+a)-(3a-4)','2+a-3a+4','a']
])tc('all outer sign/placement forms '+r,()=>verify(r,input,'intermediate',1,{},r.includes('a')?'a':'x'));
for(const [r,input] of [
 [a,'3x+2-5x+4+0'],[a,'3x+2-5x-(-4)'],[a,'(3x)+2-5x+4'],
 [a,'3x+2-5x+3+1'],[a,'2x+x+2-5x+4'],[a,'3x+2-5x+4x-4x+4'],
 ['-(3x+2)-(5x-4)','-3x+2-5x+4'],['(2-3x)+(4x-1)','2+3x+4x-1']
])tc('expansion not original raw structure or sign '+input,()=>verify(r,input,'incorrect',null));
for(const [input,stage] of [[b1,1],[b2,2],[b3,3],[b4,4],[b5,6]])tc('fraction formal path '+input,()=>verify(b,input,stage===6?'correct':'intermediate',stage,stage===1?{}:after(b1)));
for(const input of [b2,b3,b4,b5])tc('fraction mandatory before expansion '+input,()=>verify(b,input,'pending',null));
tc('learner valid nonminimal common denominator is not capped by generator bounds',()=>{
 verify(b,'((8)/(12)-(6)/(12))x+(2+4)','intermediate',4,after(b1));
 verify(b,'(80-60)/(120)x+(2+4)','intermediate',4,after(b1));
 verify(b,'(20)/(120)x+6','intermediate',5,after(b1));
 verify(b,'(80-60)/(121)x+(2+4)','incorrect',null,after(b1));
 verify(b,'(2×40-1×60)/(120)x+(2+4)','incorrect',null,after(b1));
});
tc('coefficient grouping with outer negative or inside signs',()=>{
 const r='-((2)/(3)x+2)-((5)/(6)x-4)',s='-(2)/(3)x-2-(5)/(6)x+4';
 verify(r,s,'intermediate',1);
 verify(r,'(-(2)/(3)-(5)/(6))x+(-2+4)','intermediate',3,after(s));
 verify(r,'-((2)/(3)+(5)/(6))x+(-2+4)','intermediate',3,after(s));
 verify(r,'x(-(2)/(3)-(5)/(6))+(-2+4)','incorrect',null,after(s));
});
const finals=[
 ['(3x+2)-(2x+2)','x',true],['(3x+2)-(2x+2)','1x',false],
 ['(2x+2)-(3x+2)','-x',true],['(2x+2)-(3x+2)','-1x',false],
 ['(3x+2)+(2x-2)','5x',true],['(3x+2)+(2x-2)','5x+0',false],
 ['(3x+2)-(3x-2)','4',true],['(3x+2)-(3x-2)','0x+4',false],
 ['(3x+2)-(3x+2)','0',true],['(3x+2)-(3x+2)','0x+0',false],
 ['(3x+2)-(3x+2)','+0',false],['((1)/(3)x+2)+((1)/(6)x-2)','(1)/(2)x',true],
 ['((1)/(3)x+2)+((1)/(6)x-2)','(2)/(4)x',false],['((1)/(3)x+2)+((1)/(6)x-2)','(1x)/(2)',false],
 ['((1)/(3)x+2)+((1)/(6)x-2)','x(1)/(2)',false],['((1)/(3)x+2)+((1)/(6)x-2)','0.5x',false],
 ['-((1)/(3)x+2)-((1)/(3)x-2)','-(2)/(3)x',true],['-((1)/(3)x+2)-((1)/(3)x-2)','(-2)/(3)x',false],
 ['-((1)/(3)x+2)-((1)/(3)x-2)','(2)/(-3)x',false],
 ['(2x+2)+(x-2)','3x',true],['(2x+2)+(x-2)','(3)/(1)x',false],
 ['(5x+2)-(2x-1)','3x+3',true],['(5x+2)-(2x-1)','+3x+3',false],
 ['(5x+2)-(2x-1)','(3x+3)',false],
 ['(5a+2)-(2a-1)','3a+3',true,'a'],['(5y+2)-(2y-1)','3y+3',true,'y'],['(5b+2)-(2b-1)','3b+3',true,'b'],
 ['(5x+2)-(2x-1)','3a+3',false]
];
for(const [r,input,good,v] of finals)tc('final '+input+' from '+r,()=>{
 const actual=H.judgeInput(ctx(q(r,v||'x'),input,{roundNumber:3}));
 assert.equal(actual.result==='correct',good);if(good)assert.equal(actual.stage,6);
 if(!good)assert.notEqual(actual.result,'pending'); // unreduced can only be real intermediate, not final
});
tc('constant first final order follows actual expanded/accepted expression',()=>{
 const r='(3x+2)+(2x-1)';
 verify(r,'1+5x','incorrect',null,{roundNumber:3});verify(r,'5x+1','correct',6,{roundNumber:3});
 verify(r,'1+5x','correct',6,{reachedStage:2,acceptedSteps:['3x+2+2x-1','2-1+3x+2x']});
 verify('(2+3x)+(2x-1)','1+5x','correct',6,{roundNumber:3});
});
tc('force target when original parentheses already accepted never returns to stage1; later direct final after forced acceptance',()=>{
 const qn=q(a);assert.equal(H.getForcedStage(ctx(qn,'',{roundNumber:4})),1);
 const over=after(a1);assert.equal(H.getForcedStage(ctx(qn,'',over)),2);
 verify(a,a4,'pending',null,{...over,forceTarget:2});verify(a,a2,'intermediate',2,{...over,forceTarget:2});
 verify(a,a4,'correct',6,{reachedStage:2,acceptedSteps:[a1,a2],forceTarget:null});
 const q2=q('(3x+2)+5');assert.equal(H.getForcedStage(ctx(q2,'',after('3x+2+5'))),3);
});
tc('same-stage catch-up is real progress only; no other-type regression',()=>{
 const m='(3-5)x+2+4',both='(3-5)x+(2+4)',n='3x-5x+(2+4)';
 verify(a,m,'intermediate',3,after(a1));
 verify(a,both,'intermediate',3,{reachedStage:3,acceptedSteps:[a1,m]});
 verify(a,n,'incorrect',null,{reachedStage:3,acceptedSteps:[a1,m]});
 verify(a,m,'incorrect',null,{reachedStage:3,acceptedSteps:[a1,m]});
 verify(a,'3x-5x+6','incorrect',null,{reachedStage:3,acceptedSteps:[a1,m]});
});
tc('forced denominator step explicitly witnessed while other group calculated',()=>{
 const over={reachedStage:3,acceptedSteps:[b1,b2,b3],forceTarget:4};
 const actual=verify(b,'(4-3)/(6)x+6','intermediate',5,over);assert.equal(actual.answerStage,4);
 verify(b,b5,'pending',null,over);
});
tc('empty ignored',()=>verify(a,' ','ignored',null));
tc('common actual attempt state: initial mandatory pending, wrong1 hint, distinct wrong2 force with immediate model, repeat suppression, no implicit acceptance',()=>{
 const metadata=H.metadata||{materialId:'122103',materialName:'test',questionType:'linear',idCount:13,generationVersion:1,problemSetId:'fixture',learningStageEnd:1,learningClearRate:0.8,prerequisiteMaterials:[],prerequisiteStages:{},allowedInputKeys:['x'],supportsExam:true,supportsStageNavigation:true,examConfig:{phases:['early','middle','late'],phaseSettings:{early:{questionCount:8,rowTimeSeconds:30},middle:{questionCount:6,rowTimeSeconds:45},late:{questionCount:6,rowTimeSeconds:45}},totalTimeSeconds:300,lpLimit:5,tpLimit:3,rowTimeoutMode:'cumulative',transitions:[{phase:'middle',completedStage:1,cumulativeStars:100},{phase:'late',completedStage:2,cumulativeStars:200}]}};
 const adapter={...H,metadata};const state=C.create({adapter,question:q(a),mode:'practice',phase:null,roundNumber:1,token:'t'});
 function send(input){const p=state.begin(input,'t');assert(p.ok,JSON.stringify(p));return state.finish(p,{saved:true,token:'t'});}
 let r=send(a4);assert.equal(r.result,'pending');assert.equal(r.state.materialIncorrectCount,0);assert.equal(H.getNormalHint(state.context('')),null);
 r=send('1x');assert.equal(r.model,null);assert(H.getNormalHint(state.context('')));
 const first=state.snapshot();r=send('1x');assert.equal(r.result,'ignored');assert.equal(r.judged.reason,'repeatedIncorrect');assert.deepEqual(r.state,first);
 r=send('2x');assert.equal(r.forceChanged,true);assert.equal(r.state.forceTarget,1);assert.equal(r.state.stageIncorrectCount,0);assert.equal(r.state.materialIncorrectCount,2);assert.equal(r.model.input,a1);assert.deepEqual(r.state.forcedModel,r.model);const held=r.model;
 r=send(a2);assert.equal(r.result,'pending');assert.equal(r.state.materialIncorrectCount,2);assert.deepEqual(r.state.forcedModel,held);
 r=send('1x');assert.equal(r.result,'incorrect');assert.equal(r.model,null);assert.equal(r.state.materialIncorrectCount,3);assert.deepEqual(r.state.forcedModel,held);assert.deepEqual(r.state.acceptedSteps,[]);
 const afterWrong=state.snapshot();r=send('1x');assert.equal(r.result,'ignored');assert.equal(r.judged.reason,'repeatedIncorrect');assert.deepEqual(r.state,afterWrong);r=send(a1);assert.equal(r.result,'intermediate');assert.equal(r.state.forceTarget,null);assert.equal(r.state.forcedModel,null);
 r=send(a4);assert.equal(r.result,'correct');assert.equal(r.state.locked,true);
});
async function generated(){
 if(sourceOnly)return null;
 const metadata=H.metadata,details=[];let practice=0,exam=0,models=0,finals=0,required=0,examHints=0,previous=[];
 for(let phase=1;phase<=5;phase++){
  const request={material:metadata.materialId,phase,mode:'practice',seed:E.practiceSeed(metadata,phase),count:100,previous:previous.slice()};
  const out=await E.execute(request,H);assert(out.ok,JSON.stringify(out));assert.equal(out.set.questions.length,100);
  for(const question of out.set.questions){
   practice++;const base=ctx(question,'',{roundNumber:phase}),initial=H.getInitialStage(base);let reached=initial,accepted=[],acceptedStageSteps=[];
   assert.equal(initial,0);assert.equal(H.getForcedModel(base),null);
   const direct=H.getForcedModel({...base,forceTarget:'final'});
   assert.equal(H.judgeInput({...base,input:direct}).result,phase<=2?'pending':'correct',JSON.stringify({question,direct,phase}));if(phase<=2)required++;
   for(let i=0;i<6;i++){
    const c={...base,reachedStage:reached,currentStage:reached+1,acceptedSteps:accepted.slice(),acceptedStageSteps:acceptedStageSteps.slice()};
    const target=H.getForcedStage(c);if(target==='final')break;
    assert(Number.isInteger(target)&&target>reached&&target<=5);
    c.forceTarget=target;
    const input=E.getForcedModel(H,c),judged=H.judgeInput({...c,input});
    assert.deepEqual(judged,{result:'intermediate',stage:target},JSON.stringify({question,phase,initial,reached,target,input,judged,accepted}));
    accepted.push(input);acceptedStageSteps.push({input,stage:target});reached=target;models++;
    if(target===1)assert.equal(H.judgeInput({...c,forceTarget:null,reachedStage:1,acceptedSteps:accepted.slice(),acceptedStageSteps:acceptedStageSteps.slice(),input:direct}).result,'correct');
   }
   const c={...base,reachedStage:reached,currentStage:reached+1,acceptedSteps:accepted,acceptedStageSteps,forceTarget:'final'};
   const input=E.getForcedModel(H,c);assert.equal(H.judgeInput({...c,input}).result,'correct',JSON.stringify({question,input,accepted}));finals++;
   details.push({mode:'practice',phase,number:question.number,initial,accepted,final:input});
  }
  previous.push(...out.set.questions);
 }
 for(const phase of metadata.examConfig.phases){
  const settings=E.resolveExamConfig(metadata,phase),request={material:metadata.materialId,mode:'exam',phase,seed:crypto.createHash('sha256').update('122103-judge-model-'+phase).digest('hex').slice(0,32),count:settings.questionCount,previous:[]};
  const out=await E.execute(request,H);assert(out.ok,JSON.stringify(out));assert.equal(out.set.questions.length,request.count);
  for(const question of out.set.questions){exam++;const input=H.getForcedModel(ctx(question,'',{forceTarget:'final'})),c=ctx(question,input,{mode:'exam',phase,roundNumber:null,materialIncorrectCount:5,stageIncorrectCount:2});
   assert.equal(H.judgeInput(c).result,'correct',JSON.stringify({question,input}));
   for(const key of ['getNormalHint','getForcedHint','getOperationHint','getForcedModel']){assert.equal(H[key](c),null);examHints++;}
   details.push({mode:'exam',phase,number:question.number,final:input});
  }
 }
 assert.equal(practice,500);assert.equal(required,200);assert.equal(exam,20);
 return {practice,exam,required,models,finals,examHints,details};
}
(async()=>{
 let result=null;try{result=await generated();if(result){records.push({name:'product all 500 + all exam phases model/direct-final roundtrip',pass:true});console.log('PASS generated',result.practice,result.exam,result.required,result.models,result.finals,result.examHints);}}
 catch(e){records.push({name:'generated product roundtrip',pass:false,error:e.stack});console.error('FAIL generated',e.stack);}
 const report={scope:sourceOnly?'source factory only; not product acceptance':'actual product 122103 with common linear/judgment; no browser/physical claim',productSHA256:sourceOnly?null:crypto.createHash('sha256').update(fs.readFileSync(product)).digest('hex'),passed:records.filter(r=>r.pass).length,total:records.length,cases:records,generated:result};
 if(process.env.JUDGE_REPORT)fs.writeFileSync(process.env.JUDGE_REPORT,JSON.stringify(report,null,2));if(report.passed!==report.total)process.exitCode=1;
})();
