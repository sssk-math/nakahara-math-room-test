/* Test-only adapter for actual HTML and Worker execution. Never installed as a
 * product material. The generator/validator is the isolated 10-4 fixture. */
(function(g){
'use strict';
const a=g.MathLabMaterial;if(!a)return;
const cfg={112101:[10,20,2,[],2],112102:[10,20,1,['112101'],2],112103:[8,30,1,['112101','112102'],3],112104:[6,45,2,['112103'],2],112201:[10,20,1,['112103'],2],112202:[8,30,2,['112201'],3],112203:[6,45,1,['112201','112202'],2],112204:[6,45,1,['112203'],2]};
const spec=cfg[a.metadata.materialId];
if(spec){const [n,row,stage,pre,late]=spec,mid=a.metadata.materialId==='112202';Object.assign(a.metadata,{learningStageEnd:stage,prerequisiteMaterials:pre,allowedInputKeys:['0','1','2','3','4','5','6','7','8','9','+','-','(',')'],examConfig:{phases:mid?['early','middle','late']:['early','late'],questionCount:n,rowTimeSeconds:row,totalTimeSeconds:300,lpLimit:5,tpLimit:3,rowTimeoutMode:'cumulative',transitions:[...(mid?[{phase:'middle',completedStage:1,cumulativeStars:100}]:[]),{phase:'late',completedStage:late,cumulativeStars:late*100}]}})}
const answer=q=>String(q.answer[0]/q.answer[1]);
Object.assign(a,{
  materialId:a.metadata.materialId,materialName:a.metadata.materialName,generationVersion:a.metadata.generationVersion,problemSetId:a.metadata.problemSetId,
  learningStageEnd:a.metadata.learningStageEnd,learningClearRate:a.metadata.learningClearRate,prerequisiteMaterials:a.metadata.prerequisiteMaterials,
  supportsExam:true,supportsStageNavigation:true,allowedInputKeys:['0','1','2','3','4','5','6','7','8','9','+','-','(',')'],
  getInitialStage:()=>0,getIncorrectStage:()=>0,getForcedStage:()=>'final',
  getQuestionLabel:q=>q.terms.map(x=>x[0]).join('+'),getQuestionIdentity:q=>JSON.stringify(q.terms),
  getNormalHint:()=>'',getForcedHint:()=>'',getOperationHint:()=>'',getForcedModel:q=>q?.question?answer(q.question):'',
  judgeInput(ctx){
    const t=String(ctx.input).trim();
    if(t===answer(ctx.question))return {result:'correct',stage:2};
    if(ctx.mode==='exam'&&t==='2')return {result:'pending',stage:null,reason:'requiredStep'};
    if(t==='1'&&ctx.reachedStage!==1)return {result:'intermediate',stage:1};
    return {result:'incorrect',stage:null};
  }
});
})(globalThis);
