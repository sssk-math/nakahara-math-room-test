'use strict';
const fs=require('fs'),crypto=require('crypto'),component=process.argv.includes('--component');
const root=component?'../stage49-root/repo/mathlab/':'../mathlab/',E=require(root+'mathlab_engine.js'),L=require(root+'mathlab_linear.js');
const G=component?require('../stage49-gen/work/generator.js')(E,L):require(root+'122203_mathlab.js'),J=component?require('./judgment.js')(L):G;
let previous=[],errors=[],counts={},attempts=0,examPrevious={early:[],late:[]},sources=[];
const final=q=>{const pair=(r,v)=>{const[n,d]=r;if(!n)return'';const a=Math.abs(n);return(n<0?'-':'')+(d===1?(v&&a===1?'':String(a)):'('+a+')/('+d+')')+v};let a=pair(q.answer.coefficient,q.variable),b=pair(q.answer.constant,'');return a&&b?(a+(b[0]==='-'?'':'+')+b):a||b||'0'};
function ensure(x,msg){if(!x)throw Error(msg)}
function verify(q,mode,p){const id=q.id,key=mode+':'+p+':'+id,c={question:q,mode,phase:mode==='exam'?p:null,roundNumber:mode==='practice'?p:null,reachedStage:0,currentStage:1,acceptedSteps:[],acceptedStageSteps:[],forceTarget:null},pr={...c,mode:'practice',phase:null,roundNumber:mode==='practice'?p:4};
 counts[key]=(counts[key]||0)+1;
 try{
  let t=J.getForcedStage(pr),m=J.getForcedModel({...pr,forceTarget:t}),f=final(q);
  ensure(t===1&&typeof m==='string','important model missing');
  const r=J.judgeInput({...c,input:m,forceTarget:mode==='practice'?1:null});ensure(r.result==='intermediate','model not intermediate '+JSON.stringify(r));
  ensure(!J.isForcedModelFinalAnswer(c,m),'model leaks final');
  const f2=J.getForcedModel({...pr,forceTarget:'final'});ensure(J.isForcedModelFinalAnswer(c,f2),'final data absent');
  ensure(J.judgeInput({...c,input:f,reachedStage:1,currentStage:2,acceptedSteps:[m],acceptedStageSteps:[{input:m,stage:1}]}).result==='correct','final after important');
  ensure(J.judgeInput({...c,input:m,reachedStage:1,currentStage:2,acceptedSteps:[m],acceptedStageSteps:[{input:m,stage:1}]}).result==='incorrect','same intermediate accepted twice');
  if(mode==='exam'){ensure(J.judgeInput({...c,input:f}).result==='correct','optional exam final rejected');for(let h of ['getNormalHint','getOperationHint','getForcedHint','getForcedModel'])ensure(J[h](c)==null,'exam hint leak '+h)}
  else{const direct=J.judgeInput({...c,input:f});ensure(p>2?direct.result==='correct':['correct','pending'].includes(direct.result),'practice direct final state');ensure(J.getForcedStage({...pr,reachedStage:1})==='final','mandatory already reached');if(p>2)ensure(J.getNormalHint(c)==null,'initial drill math hint')}
  ensure(J.judgeInput({...c,input:'999999999'}).result==='incorrect','wrong math accepted');
  const ctx={...c,input:L.label(q.expression)};ensure(J.judgeInput(ctx).result==='incorrect','original reentry');
  attempts++;sources.push({mode,phase:p,id,number:q.number,label:L.label(q.expression),model:m,final:f});
 }catch(e){errors.push({mode,phase:p,id,number:q.number,label:L.label(q.expression),error:String(e)})}
}
for(let st=1;st<=5;st++){
 const r={material:'122203',mode:'practice',phase:st,count:100,seed:'mathlab:122203:1:'+st+':practice',previous};const s=G.generate(r);if(!s.questions)throw Error(JSON.stringify(s));for(const q of s.questions)verify(q,'practice',st);previous=[...previous,...s.questions]
}
for(let ph of ['early','late'])for(let ix=0;ix<20;ix++){
 const r={material:'122203',mode:'exam',phase:ph,count:ph==='early'?6:5,seed:'mathlab-stage49-judge-'+ph+':'+ix,previous:examPrevious[ph]};const s=G.generate(r);if(!s.questions){errors.push({phase:ph,seed:r.seed,error:JSON.stringify(s)});continue}for(const q of s.questions)verify(q,'exam',ph);examPrevious[ph]=s.questions
}
console.log(JSON.stringify({scope:component?'isolated components':'formal product',attempts,counts,errors,sources},null,2));if(errors.length||attempts!==720)process.exitCode=1;
