const L=require('../mathlab/mathlab_linear.js'),J=require('../mathlab/122201_mathlab.js'),fs=require('fs'); const rows=require('./fixtures/mathlab-stage47-122201-formal-table.json');
function q(src){const expression=L.parseInput(src,'x');return {type:'linear',number:1,id:'0',variable:'x',expression,answer:L.evaluate(expression,'x'),attrs:{}}}
const ctx=(src,input)=>({question:q(src),input,mode:'practice',roundNumber:1,reachedStage:0,currentStage:0,forceTarget:null,acceptedSteps:[],acceptedStageSteps:[],answerHistory:[],materialIncorrectCount:0,stageIncorrectCount:0});
const results=rows.map(t=>{const r=J.judgeInput(ctx(t.q,t.input)),actual=['correct','intermediate'].includes(r.result);return{...t,result:r,pass:actual===t.ok}});
console.log(results.length,results.filter(x=>x.pass).length);
for(const x of results.filter(x=>!x.pass))console.log(x.group,x.q,x.input,x.ok,x.result);
require('node:assert/strict').equal(results.filter(x=>x.pass).length,results.length);

{
const L=require('../mathlab/mathlab_linear.js'),J=require('../mathlab/122201_mathlab.js');
function q(src){const expression=L.parseInput(src,'x');return {type:'linear',number:1,id:'0',variable:'x',expression,answer:L.evaluate(expression,'x'),attrs:{}}}
const rows=[];
function run(src,input,expected,extra={}){const question=q(src),ctx={question,input,mode:'practice',roundNumber:1,reachedStage:0,currentStage:0,forceTarget:null,acceptedSteps:[],acceptedStageSteps:[],answerHistory:[],materialIncorrectCount:0,stageIncorrectCount:0,...extra};const r=J.judgeInput(ctx);rows.push({src,input,expected,actual:r,ok:r.result===expected});}
run('3x×4','12x','correct');run('3x×4','+12x','incorrect');run('3x×4','12.0x','incorrect');run('3x×4','3x×4','incorrect');run('3x×4','(4×3)x','incorrect');run('3x×4','(3×4)x','intermediate');run('3x×4','(3×4)x','incorrect',{reachedStage:1,acceptedSteps:['(3×4)x']});run('3x×4','+(3×4)x','incorrect',{reachedStage:1,acceptedSteps:['(3×4)x']});run('3x×4','12x','pending',{forceTarget:1});run('3x×4','(3×4)x','intermediate',{forceTarget:1});run('3x×4','12x','correct',{reachedStage:1,acceptedSteps:['(3×4)x']});run('3x×4','12x','correct',{mode:'exam',forceTarget:1});run('3x÷(-3)','-x','correct');run('3x÷(-3)','-1x','incorrect');run('3x÷(-3)','x','incorrect');run('0.6x÷(-4)','-(3)/(20)x','intermediate');run('0.6x÷(-4)','-0.15x','correct');run('0.6x÷(-4)','-0.150x','incorrect');run('0.6x÷(-4)','-(6)/(40)x','incorrect');run('0.6x÷(-4)','-(3)/(20)x','pending',{forceTarget:1});run('0.6x÷(-4)','-(0.6÷4)x','intermediate',{forceTarget:1});run('0.6x÷(-4)','-0.15x','correct',{reachedStage:1,acceptedSteps:['-(0.6÷4)x']});run('(2/3)x×(-5/4)','-(2×5)/(3×4)x','intermediate');run('(2/3)x×(-5/4)','-(1×5)/(3×2)x','intermediate',{reachedStage:1,acceptedSteps:['-(2×5)/(3×4)x']});run('(2/3)x×(-5/4)','-(5)/(3×2)x','intermediate',{reachedStage:1,acceptedSteps:['-(1×5)/(3×2)x']});run('(2/3)x×(-5/4)','-(2×5)/(3×4)x','incorrect',{reachedStage:1,acceptedSteps:['-(1×5)/(3×2)x']});run('(2/3)x×(-5/4)','-(5)/(6)x','correct');run('3x×4','12y','incorrect');run('3x×4','','ignored');
console.log(rows.length,rows.filter(x=>x.ok).length);for(const x of rows.filter(x=>!x.ok))console.log(x);require('node:assert/strict').ok(rows.every(x=>x.ok));
}

{
const E=require('../mathlab/mathlab_engine.js'),L=require('../mathlab/mathlab_linear.js'),G=require('../mathlab/122201_mathlab.js'),V=G,J=G;
const cases=[];let previous=[];
function base(q){return{question:q,input:'',mode:'practice',roundNumber:1,reachedStage:0,currentStage:0,forceTarget:null,acceptedSteps:[],acceptedStageSteps:[],answerHistory:[],materialIncorrectCount:0,stageIncorrectCount:0}}
function check(q,phase){const ctx=base(q), force=J.getForcedStage({...ctx,materialIncorrectCount:2}),model=J.getForcedModel({...ctx,forceTarget:force}),r=J.judgeInput({...ctx,forceTarget:force,input:model}),fin=J.getForcedModel({...ctx,forceTarget:'final'}),f=J.judgeInput({...ctx,input:fin}),pending=J.judgeInput({...ctx,forceTarget:force,input:fin}),after=J.judgeInput({...ctx,reachedStage:r.stage,acceptedSteps:[model],input:fin}),exam={...ctx,mode:'exam',phase:phase==='practice'?'early':phase,materialIncorrectCount:2,forceTarget:force};
const ok=r.result==='intermediate'&&f.result==='correct'&&pending.result==='pending'&&after.result==='correct'&&J.getNormalHint(exam)===null&&J.getForcedHint(exam)===null&&J.getForcedModel(exam)===null;
cases.push({q:L.label(q.expression),id:q.id,phase,model,r,fin,f,pending,after,ok});
}
for(let s=1;s<=5;s++){const req={material:'122201',mode:'practice',phase:s,count:100,seed:['mathlab','122201',1,s,'practice'].join(':'),previous:previous.slice()};const set=G.generate(req);let vr=V.validate(req,set);if(!vr.ok)throw Error(JSON.stringify(vr.errors));for(const q of set.questions)check(q,'practice');previous.push(...set.questions)}
for(const p of ['early','middle','late']){for(let i=0;i<2;i++){const req={material:'122201',mode:'exam',phase:p,count:p==='early'?8:6,seed:'judge-'+p+'-'+i,previous:[]};const set=G.generate(req);let vr=V.validate(req,set);if(!vr.ok)throw Error(JSON.stringify(vr.errors));for(const q of set.questions)check(q,p)}}
console.log('generated',cases.length,'pass',cases.filter(x=>x.ok).length);for(const x of cases.filter(x=>!x.ok).slice(0,40))console.log(JSON.stringify(x));require('node:assert/strict').ok(cases.every(x=>x.ok));
}
