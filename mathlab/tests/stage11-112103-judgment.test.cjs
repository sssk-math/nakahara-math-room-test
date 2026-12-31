'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
const E=require('../mathlab_engine.js'),J=require('../mathlab_judgment.js');
globalThis.MathLABEngine=E;
const A=require('../112103_mathlab.js');
function q(values,ops,brackets=[]){
 const t=values.map((v,i)=>i&&ops[i-1]==='-'?-v:v),id=(values.length-3)*3+(ops.every(v=>v==='+')?0:ops.every(v=>v==='-')?1:2);
 return {number:1,id:String(id),terms:values.map(v=>[v,1]),ops,answer:[t.reduce((a,b)=>a+b,0),1],attrs:{brackets}};
}
const example=q([1,-2,-3,4],['+','-','-'],[1,2]);
const ctx=(question,input='',extra={})=>({question,input,mode:'practice',phase:null,roundNumber:1,acceptedSteps:[],acceptedStageSteps:[],answerHistory:[],reachedStage:0,currentStage:1,stageIncorrectCount:0,materialIncorrectCount:0,forceTarget:null,...extra});
const ex=phase=>({mode:'exam',phase,roundNumber:null});
const judge=(x,s,extra={})=>E.judgeInput(ctx(x,s,extra),A);
const eq=(x,s,result,stage,extra={})=>{const r=judge(x,s,extra);assert.equal(r.result,result,JSON.stringify({x,s,extra,r}));assert.equal(r.stage,stage);if(result==='pending')assert.equal(r.reason,'requiredStep');};
const reached=(stage,...acceptedSteps)=>({reachedStage:stage,currentStage:stage+1,acceptedSteps,acceptedStageSteps:acceptedSteps.map((input,i)=>({input,stage:i+1}))});
test('formal §7 examples, exact order, all four milestones',()=>{
 eq(example,'1-2+3-4','intermediate',1);
 for(const v of ['1+3-2-4','3+1-4-2','3+1-2-4'])eq(example,v,'intermediate',2);
 eq(example,'4-6','intermediate',3);eq(example,'-2','correct',4);
 for(const s of ['1-2-(-3)-4','1-2-3-4','-2-4+1+3','1+3-2','1+3-2-4+0','2+2-1-5','4-2-4','1+3-6','2-4','5-7','-6+4','4+(-6)','-02','-2.0','(-2)','-2+0','0-2','--2','4+-6','4--6','4-6=-2'])eq(example,s,'incorrect',null);
 eq(example,'','ignored',null);eq(example,' \t ','ignored',null);
});
test('early requires all meaningful steps, correct skipped inputs pending only',()=>{
 const m=ex('early');
 eq(example,'1-2+3-4','intermediate',1,m);
 for(const s of ['3+1-4-2','4-6','-2'])eq(example,s,'pending',null,m);
 eq(example,'4-5','incorrect',null,m);eq(example,'-02','incorrect',null,m);
 const s1={...m,...reached(1,'1-2+3-4')};
 eq(example,'1+3-2-4','intermediate',2,s1);eq(example,'4-6','pending',null,s1);eq(example,'-2','pending',null,s1);
 const s2={...m,...reached(2,'1-2+3-4','3+1-4-2')};
 eq(example,'4-6','intermediate',3,s2);eq(example,'-2','pending',null,s2);
 eq(example,'-2','correct',4,{...m,...reached(3,'1-2+3-4','3+1-4-2','4-6')});
});
test('late and practice allow direct and omitted stages',()=>{
 for(const mode of [ex('late'),{mode:'practice',phase:null,roundNumber:5}]){
   eq(example,'-2','correct',4,mode);eq(example,'4-6','intermediate',3,mode);eq(example,'3+1-4-2','intermediate',2,mode);
   eq(example,'-2','correct',4,{...mode,...reached(3,'4-6')});
 }
});
test('unnecessary stage skip: no bracket, already grouped, or all same sign',()=>{
 const grouped=q([2,3,4],['+','-']);const ungrouped=q([2,4,3],['-','+']);
 assert.equal(E.getInitialStage(A,ctx(grouped)),2);assert.equal(E.getInitialStage(A,ctx(ungrouped)),1);
 eq(grouped,'2+3-4','incorrect',null,ex('early'));eq(grouped,'3+2-4','incorrect',null,ex('early'));eq(grouped,'5-4','intermediate',3,ex('early'));
 eq(ungrouped,'2+3-4','intermediate',2,ex('early'));eq(ungrouped,'5-4','pending',null,ex('early'));
 const b=q([2,-3,4],['-','-'],[1]); // clean 2,3,-4, stage2 unnecessary
 assert.equal(E.getInitialStage(A,ctx(b)),0);
 eq(b,'2+3-4','intermediate',1,ex('early'));eq(b,'3+2-4','incorrect',null,ex('early'));
 eq(b,'5-4','intermediate',3,{...ex('early'),...reached(1,'2+3-4')});eq(b,'1','pending',null,{...ex('early'),...reached(1,'2+3-4')});
 assert.equal(E.getForcedStage(A,ctx(b,'',reached(1,'2+3-4'))),3);
 const plus=q([2,3,4],['+','+']),minus=q([-2,3,4],['-','-']);
 for(const x of [plus,minus]){assert.equal(E.getInitialStage(A,ctx(x)),'final');eq(x,String(x.answer[0]),'correct',4,ex('early'));eq(x,'0-9','incorrect',null,ex('early'));}
 const same=q([-2,-3,4],['+','-'],[0,1]);
 eq(same,'-2-3-4','intermediate',1,ex('early'));eq(same,'-9','pending',null,ex('early'));eq(same,'-9','correct',4,{...ex('early'),...reached(1,'-2-3-4')});
 assert.equal(E.getForcedStage(A,ctx(same,'',reached(1,'-2-3-4'))),'final');
});
test('normalized duplicate, reverse, arbitrary permutation and multiplicity',()=>{
 const u=q([2,4,3,5],['-','+','-']);
 eq(u,'3+2-5-4','intermediate',2);eq(u,'2-4+3-5','incorrect',null);
 const prev=reached(2,'2+3-4-5');
 for(const s of ['2+3-4-5','２＋３－４－５','3+2-5-4','3+2-4-5','2-4+3-5'])eq(u,s,'incorrect',null,prev);
 eq(u,'5-9','intermediate',3,prev);eq(u,'-4','correct',4,prev);
 const d=q([2,4,2,4],['-','+','-']);
 eq(d,'2+2-4-4','intermediate',2);
 for(const s of ['2+3-4-5','2+2-3-5','4-4-4','2+2-8'])eq(d,s,'incorrect',null);
});
test('integer representation in all modes; zero, no leading positive sign',()=>{
 const positive=q([2,3,4],['+','-']),negative=q([2,3,4],['-','-']),zero=q([1,3,2],['-','+']);
 for(const mode of [...[1,2,3,4,5].map(roundNumber=>({roundNumber})),ex('early'),ex('late')]){
   const c={...mode,reachedStage:3,currentStage:4};
   for(const x of [positive,negative,zero])eq(x,String(x.answer[0]),'correct',4,c);
   for(const s of ['+1','01','1.0','(1)','1+0'])eq(positive,s,'incorrect',null,c);
   for(const s of ['-05','(-5)','--5','-5.0'])eq(negative,s,'incorrect',null,c);
   for(const s of ['+0','-0','00','0.0','(0)'])eq(zero,s,'incorrect',null,c);
 }
});
test('specific stage hints, no answer leakage, zero hint, exam suppression',()=>{
 const steps=['1-2+3-4','1+3-2-4','4-6'];
 const hints=['かっこをはずそう','正の項を先に、負の項を後に並べよう','正の項、負の項をそれぞれまとめよう','絶対値の差を求め、絶対値の大きい方の符号を付けよう'];
 for(let i=0;i<4;i++){
   const c=ctx(example,'',reached(i,...steps.slice(0,i)));
   assert.equal(E.getNormalHint(A,c),hints[i]);assert.equal(E.getForcedHint(A,c),hints[i]);assert.equal(E.getOperationHint(A,c),hints[i]);
   assert.equal(E.getForcedStage(A,c),i===3?'final':i+1);
   assert.equal(E.getForcedModel(A,c),[...steps,'-2'][i]);
 }
 const z=q([1,3,2],['-','+']);
 assert.equal(E.getNormalHint(A,ctx(z,'',reached(3,'3-3'))),'正の項の和と、負の項の絶対値の和を比べてみよう。');
 for(const phase of ['early','late']){
   const c=ctx(example,'',ex(phase));for(const h of ['getNormalHint','getForcedHint','getOperationHint'])assert.equal(E[h](A,c),null);
   assert.throws(()=>E.getForcedModel(A,c));
 }
});
test('J2 actual save, forced stage zero, model at second wrong, no auto progress',()=>{
 const a=J.create({adapter:A,question:example,mode:'practice',roundNumber:1,token:1});
 const run=(s,saved=true)=>{const p=a.begin(s,1);assert.equal(p.ok,true,JSON.stringify(p));return a.finish(p,{token:1,saved});};
 assert.equal(run('-31',false).ok,false);assert.equal(a.snapshot().materialIncorrectCount,0);
 assert.equal(run('-32').model,null);let r=run('-33');assert.equal(r.forceChanged,true);assert.equal(r.state.forceTarget,1);assert.equal(r.state.stageIncorrectCount,0);assert.equal(r.model.input,'1-2+3-4');const firstModel=r.model;assert.deepEqual(r.state.forcedModel,firstModel);
 assert.equal(run('-2').result,'pending');assert.equal(run('4-6').result,'pending');assert.equal(run('').result,'ignored');
 assert.equal(run('-34').model,null);r=run('-35');assert.equal(r.model,null);assert.deepEqual(r.state.forcedModel,firstModel);assert.equal(r.state.acceptedSteps.length,0);
 assert.equal(run('-36').model,null);r=run('1-2+3-4');assert.equal(r.result,'intermediate');assert.equal(r.state.forceTarget,null);assert.equal(r.state.stageIncorrectCount,0);
 r=run('-37');assert.equal(r.state.forceTarget,2);assert.equal(r.state.stageIncorrectCount,0);assert.equal(r.model.input,'1+3-2-4');const shown2=r.model;assert.deepEqual(r.state.forcedModel,shown2);
 assert.equal(run('-38').model,null);const persisted2=run('-39');assert.equal(persisted2.model,null);assert.deepEqual(persisted2.state.forcedModel,shown2);
 assert.equal(run('3+1-4-2').result,'intermediate');
 r=run('-40');assert.equal(r.state.forceTarget,3);assert.equal(r.state.stageIncorrectCount,0);assert.equal(r.model.input,'4-6');const shown3=r.model;assert.deepEqual(r.state.forcedModel,shown3);
 assert.equal(run('-41').model,null);const persisted3=run('-42');assert.equal(persisted3.model,null);assert.deepEqual(persisted3.state.forcedModel,shown3);
 assert.equal(run('4-6').result,'intermediate');
 r=run('-43');assert.equal(r.state.forceTarget,'final');assert.equal(r.state.stageIncorrectCount,0);
 assert.equal(run('-44').model,null);const finalWrong=run('-45');assert.equal(finalWrong.model,null);assert.equal(finalWrong.state.forcedModel,null);
 r=run('-2');assert.equal(r.result,'correct');assert.equal(r.state.locked,true);assert.equal(r.state.materialIncorrectCount,14);
});
test('exam repeated errors never force or display model, early skip remains pending',()=>{
 const a=J.create({adapter:A,question:example,mode:'exam',phase:'early',token:1});
 for(let i=0;i<4;i++){const r=a.finish(a.begin('-3',1),{token:1,saved:true});assert.equal(r.model,null);assert.equal(r.state.forceTarget,null);assert.equal(r.state.forcedModel,null);}
 assert.equal(a.finish(a.begin('-2',1),{token:1,saved:true}).result,'pending');
 assert.equal(a.finish(a.begin('1-2+3-4',1),{token:1,saved:true}).result,'intermediate');
 assert.equal(a.finish(a.begin('1+3-2-4',1),{token:1,saved:true}).result,'intermediate');
 assert.equal(a.finish(a.begin('4-6',1),{token:1,saved:true}).result,'intermediate');
 assert.equal(a.finish(a.begin('-2',1),{token:1,saved:true}).result,'correct');
});
test('all 500 actual generated exercises: every needed stage and explicit skipped-stage rejection',async()=>{
 let seen=0,probes=0;const stages={1:0,2:0,3:0,4:0};
 const express=ns=>ns.map((n,i)=>i&&n>0?'+'+n:String(n)).join('');
 for(let stage=1;stage<=5;stage++){
   const result=await E.generateRound({roundNumber:stage},A);assert.equal(result.ok,true,JSON.stringify(result));assert.equal(result.set.questions.length,100);
   for(const x of result.set.questions){
     seen++;
     const signed=x.terms.map((t,i)=>i&&x.ops[i-1]==='-'?-t[0]:t[0]),positives=signed.filter(n=>n>0),negatives=signed.filter(n=>n<0);
     const p=positives.reduce((a,b)=>a+b,0),n=-negatives.reduce((a,b)=>a+b,0),total=p-n;
     const s1=express(signed),s2=express([...positives,...negatives]),s3=p+'-'+n,original=E.getQuestionLabel(A,x,{mode:'practice',phase:stage});
     const needed=[...(x.attrs.brackets.length?[[1,s1]]:[]),...(p&&n&&s1!==s2?[[2,s2]]:[]),...(p&&n?[[3,s3]]:[]),[4,String(total)]];
     const param={roundNumber:stage};
     eq(x,String(total),'correct',4,param);probes++;
     eq(x,String(total+1),'incorrect',null,param);probes++;eq(x,original,'incorrect',null,param);probes++;
     if(total>=0){eq(x,'+'+total,'incorrect',null,param);probes++;}
     const history=[];let prev=0;
     for(const [s,v]of needed){
       const c=ctx(x,v,{...param,reachedStage:prev,currentStage:prev+1,acceptedSteps:history.slice()});
       assert.equal(E.getForcedStage(A,c),s===4?'final':s);assert.equal(E.getForcedModel(A,c),v);
       const r=E.judgeInput(c,A);assert.equal(r.stage,s);assert.equal(r.result,s===4?'correct':'intermediate');stages[s]++;probes++;
       if(s<4){history.push(v);prev=s;eq(x,v,'incorrect',null,{...param,reachedStage:s,acceptedSteps:history.slice()});probes++;}
     }
   }
 }
 assert.equal(seen,500);console.log(JSON.stringify({actualQuestions:seen,requiredStages:stages,judgmentProbes:probes}));
});
