/* Test-only educational adapter. Never serves normal records or product material. */
(function(g){
'use strict';
const a=g.MathLabMaterial;if(!a)return;
const log=(method,ctx)=>{if(g.stage105Audit)(g.stage105Audit.judgment??=[]).push({method,ctx:structuredClone(ctx)})};
a.metadata.allowedInputKeys=['0','1','2','3','4','5','6','7','8','9','+','-','(',')','frac','left','right'];
a.allowedInputKeys=a.metadata.allowedInputKeys;
a.getQuestionIdentity=(q,c)=>{log('identity',c);return JSON.stringify([c?.mode,c?.phase,q.terms])};
a.getInitialStage=c=>{log('initial',c);return g.__fixtureScenario==='final'?'final':0};
a.getIncorrectStage=c=>{log('incorrectStage',c);return c.forceTarget??(c.reachedStage>=2?'final':c.currentStage)};
a.getForcedStage=c=>{log('force',c);return c.currentStage==='final'||c.reachedStage>=2?'final':g.__fixtureScenario==='same'?c.currentStage:g.__fixtureScenario==='earlier'?3:2};
a.getForcedModel=c=>{log('model',c);return (c.forceTarget??c.currentStage)==='final'?String(c.question.answer[0]):(c.forceTarget??c.currentStage)===3&&g.__fixtureScenario==='earlier'?'4':String(c.forceTarget??c.currentStage)};
a.getNormalHint=c=>{log('normalHint',c);return c.roundNumber<=a.metadata.learningStageEnd?'fixture normal hint':null};
a.getForcedHint=c=>{log('forcedHint',c);return 'fixture forced hint'};
a.getOperationHint=c=>{log('operationHint',c);return 'fixture operation hint'};
a.judgeInput=c=>{
 log('judge',c);
 const t=c.input.trim(),correct=String(c.question.answer[0]);
 if(t==='7')return {result:'pending',stage:null,reason:'range'};
 if(t==='8')return {result:'ignored',stage:null,reason:'fixtureIgnore'};
 if(t==='01')return {result:'incorrect',stage:null,reason:'format'};
 if(t==='-9')return {result:'incorrect',stage:null,reason:'math'};
 if(t==='1'&&c.reachedStage<1&&(c.forceTarget===null||c.forceTarget===1||g.__fixtureScenario==='earlier'))return {result:'intermediate',stage:1};
 if(t==='4'&&g.__fixtureScenario==='earlier'&&c.reachedStage<3)return {result:'intermediate',stage:3};
 if(t==='2'&&c.reachedStage<2)return {result:'intermediate',stage:2};
 if(t===correct){
   if(c.mode==='exam'&&c.reachedStage<2)return {result:'pending',stage:null,reason:'requiredStep'};
   return {result:'correct',stage:3};
 }
 return {result:'incorrect',stage:null,reason:'math'};
};
const actualJudge=a.judgeInput;
a.judgeInput=c=>{const result=actualJudge(c);if(g.stage105Audit){const entry=g.stage105Audit.judgment?.at(-1);if(entry?.method==='judge')entry.verdict=structuredClone(result)}return result};
})(globalThis);
