'use strict';
const assert=require('assert'),fs=require('fs'),crypto=require('crypto');
const component=process.argv.includes('--component'),L=component?require('../stage301-judge-input/linear.js'):require('../mathlab/mathlab_linear.js'),J=component?require('./judgment.js')(L):require('../mathlab/122203_mathlab.js');
const Q=(id,t,v='x')=>{const exp=L.parseInput(t,v);return{type:'linear',number:1,id:String(id),variable:v,expression:exp,answer:L.evaluate(exp,v),attrs:{}}};
const rows=[];
function test(name,id,src,input,expected,ctx={}){let q=Q(id,src,ctx.variable||'x'),c={question:q,input,mode:'practice',phase:null,roundNumber:1,reachedStage:0,currentStage:1,acceptedSteps:[],acceptedStageSteps:[],forceTarget:null,...ctx};delete c.variable;const r=J.judgeInput(c);rows.push({name,id,src,input,expected,actual:r,ok:r.result===expected})}
const formulas=[
 [0,'(4x-6)/(9)×6',['((4x-6)×6)/(9)','(4x-6)/(3)×2','((4x-6)×2)/(3)','(24x-36)/(9)'],['(24x-6)/(9)','6×(4x-6)/(3)','(4x-6)/(9)×6'],'(8)/(3)x-4'],
 [1,'(4x-6)/(9)×(-6)',['((4x-6)×(-6))/(9)','(4x-6)/(3)×(-2)','((4x-6)×(-2))/(3)','(-24x+36)/(9)'],['-((4x-6)/(9)×6)','(24x-36)/(9)'],'-(8)/(3)x+4'],
 [2,'6×(4x-6)/(9)',['(6(4x-6))/(9)','2×(4x-6)/(3)','(2×(4x-6))/(3)','(2(4x-6))/(3)','(24x-36)/(9)'],['(6×(4x-6))/(9)','(4x-6)/(9)×6'],'(8)/(3)x-4'],
 [3,'-6×(4x-6)/(9)',['(-6(4x-6))/(9)','(-24x+36)/(9)','-2×(4x-6)/(3)','(-2(4x-6))/(3)'],['(-6×(4x-6))/(9)','(4x-6)/(9)×(-6)'],'-(8)/(3)x+4'],
 [4,'(6x-9)/(4)÷3',['(6x-9)/(4)×(1)/(3)','(6x-9)/(12)'],['(6x-9)/(4)÷3','(2x-9)/(12)'],'(2x-3)/(4)'],
 [5,'(6x-9)/(4)÷(-3)',['(6x-9)/(4)×(-(1)/(3))','-(6x-9)/(12)','(6x-9)/(-12)','(6x-9)/(4×(-3))','-(6x-9)/(4×3)'],['(6x-9)/(4)÷(-3)','(6x-9)/(12)'],'-(2x-3)/(4)'],
 [6,'3(2x-5)+4x',['6x-15+4x','6x+4x-15'],['4x-15+6x','6x-15+3x','3×2x-3×5+4x'],'10x-15'],
 [7,'3(2x-5)+4',['6x-15+4'],['4+6x-15','3×2x-3×5+4'],'6x-11'],
 [8,'3(2x-5)+4x+7',['6x-15+4x+7','6x+4x-15+7'],['7+4x-15+6x','10x-15+7','3×2x-3×5+4x+7'],'10x-8'],
 [8,'3(2x-5)+4x-7',['6x-15+4x-7','6x+4x-15-7'],['-7+4x-15+6x','10x-15-7','6x-15+4x+7'],'10x-22'],
 [8,'3(2x-5)-4x+7',['6x-15-4x+7','6x-4x-15+7'],['7-4x-15+6x','2x-15+7'],'2x-8'],
 [9,'3(2x-5)+2(4x+3)',['6x-15+8x+6','6x+8x-15+6'],['6x-15+2(4x+3)','6+8x-15+6x'],'14x-9'],
 [10,'3(2x-5)-2(4x+3)',['6x-15-8x-6','6x-8x-15-6'],['6x-15-2(4x+3)','-6-8x-15+6x'],'-2x-21'],
 [11,'(6x-9)÷3+4x',['2x-3+4x','2x+4x-3','(6x-9)×(1)/(3)+4x','6x×(1)/(3)-9×(1)/(3)+4x'],['6x÷3-9÷3+4x','(6x-9)/(3)+4x','4x+2x-3'],'6x-3'],
 [11,'(6x-9)÷3+4',['2x-3+4','(6x-9)×(1)/(3)+4','6x×(1)/(3)-9×(1)/(3)+4'],['4+2x-3','6x÷3-9÷3+4','(6x-9)/(3)+4'],'2x+1'],
 [11,'(6x-9)÷(-3)+4x',['-2x+3+4x','-2x+4x+3'],['-2x+3+5x'],'2x+3'],
 [11,'(6x-9)÷3-4',['2x-3-4'],['4+2x-3'],'2x-7'],
 [12,'(6x-9)÷3-(8x+4)÷(-2)',['2x-3+4x+2','2x+4x-3+2','(6x-9)×(1)/(3)-(8x+4)×(-(1)/(2))','6x×(1)/(3)-9×(1)/(3)-8x×(-(1)/(2))-4×(-(1)/(2))','6x×(1)/(3)-9×(1)/(3)+8x×(1)/(2)+4×(1)/(2)'],['2x-3-(8x+4)÷(-2)','6x÷3-9÷3-8x÷(-2)-4÷(-2)'],'6x-1'],
 [13,'-3(2x-5)-(8x+4)÷(-2)',['-6x+15+4x+2','-6x+4x+15+2','-3(2x-5)-(8x+4)×(-(1)/(2))','-3×2x+3×5-8x×(-(1)/(2))-4×(-(1)/(2))','-3×2x+3×5+8x×(1)/(2)+4×(1)/(2)'],['-6x+15-(8x+4)÷(-2)','-6x+15-(8x+4)/(-2)'],'-2x+17']
];
for(const[id,src,yes,no,final]of formulas){for(const input of yes)test('approved intermediate',id,src,input,'intermediate');for(const input of no)test('forbidden route',id,src,input,'incorrect');test('optional final S3',id,src,final,'correct',{roundNumber:3});test('optional final exam',id,src,final,'correct',{mode:'exam',phase:'late',roundNumber:null});test('reentry original',id,src,src,'incorrect');test('accepted stage → final',id,src,final,'correct',{acceptedSteps:[yes[0]],reachedStage:1,currentStage:2});}
test('ID4 simultaneous important+final',4,formulas[4][1],'(1)/(2)x-(3)/(4)','correct');
test('ID5 simultaneous negative fraction final',5,formulas[5][1],'-(2x-3)/(4)','correct');
test('ID5 simultaneous component final',5,formulas[5][1],'-(1)/(2)x+(3)/(4)','correct');
test('S1 important pending',6,formulas[6][1],'10x-15','pending');
test('forced important pending',6,formulas[6][1],'10x-15','pending',{roundNumber:4,forceTarget:1});
test('same structural step repeat',6,formulas[6][1],'6x-15+4x','incorrect',{acceptedSteps:['6x-15+4x'],reachedStage:1});
test('regroup is actual progress',6,formulas[6][1],'6x+4x-15','intermediate',{acceptedSteps:['6x-15+4x'],reachedStage:1});
test('regroup to prior order is regression',6,formulas[6][1],'6x-15+4x','incorrect',{acceptedSteps:['6x+4x-15'],reachedStage:1});
test('final unsigned leading plus',4,formulas[4][1],'+(2x-3)/(4)','incorrect',{roundNumber:3});
for(const input of ['x/(2)-(3)/(4)','(-3+2x)/(4)','-(3)/(4)+(1)/(2)x','(1)/(4)(2x-3)','0.5x-0.75','(6x-9)/(12)+0','(2x-3)/(-4)','(1)/(2)x-(6)/(8)'])test('final notation prohibited',4,formulas[4][1],input,'incorrect',{roundNumber:3});
test('negative final denominator/explicit zero',6,formulas[6][1],'10x-15+0','incorrect',{roundNumber:3});
test('empty ignored',6,formulas[6][1],'','ignored');
test('source 122301 long fraction division path 41',12,'(15x-14)÷(-(9)/(8))-(12x-11)÷(-(9)/(8))','15x×(-(8)/(9))-14×(-(8)/(9))-12x×(-(8)/(9))+11×(-(8)/(9))','intermediate',{roundNumber:5});
test('source 122301 long fraction division path 53',12,'(-15x-14)÷(-(9)/(8))-(-12x-11)÷(-(9)/(8))','(-15x)×(-(8)/(9))+(-14)×(-(8)/(9))-(-12x)×(-(8)/(9))-(-11)×(-(8)/(9))','intermediate',{roundNumber:5});
test('fractional multiplier distribution supplemental',6,'(2)/(3)(6x-9)+4x','(2)/(3)×6x-(2)/(3)×9+4x','intermediate',{roundNumber:3});
const q=Q(8,'3(2x-5)+4x-7'),ctx={question:q,mode:'practice',roundNumber:1,currentStage:1,reachedStage:0,acceptedSteps:[],forceTarget:null};
const state=[];
function check(name,ok,actual){state.push({name,ok:!!ok,actual})}
check('initial stage',J.getInitialStage(ctx)===0,J.getInitialStage(ctx));check('force important',J.getForcedStage(ctx)===1,J.getForcedStage(ctx));
let model=J.getForcedModel({...ctx,forceTarget:1});check('force model actual intermediate',typeof model==='string'&&J.judgeInput({...ctx,input:model,forceTarget:1}).result==='intermediate',model);
check('final model data final',J.isForcedModelFinalAnswer(ctx,J.getForcedModel({...ctx,forceTarget:'final'})),J.getForcedModel({...ctx,forceTarget:'final'}));
check('already reached important only final',J.getForcedStage({...ctx,reachedStage:1})==='final',J.getForcedStage({...ctx,reachedStage:1}));
check('S1 structure hint',!!J.getNormalHint(ctx),J.getNormalHint(ctx));check('S3 no initial structure hint',J.getNormalHint({...ctx,roundNumber:3})==null,J.getNormalHint({...ctx,roundNumber:3}));
const ex={...ctx,mode:'exam',phase:'late',roundNumber:null,forceTarget:1};for(const fn of ['getNormalHint','getForcedHint','getOperationHint','getForcedModel'])check('exam '+fn,J[fn](ex)==null,J[fn](ex));
check('exam no forced transition target',J.getForcedStage(ex)==='final',J.getForcedStage(ex));
const out={scope:component?'isolated component':'actual formal product',judgments:rows,state,passed:rows.filter(x=>x.ok).length,total:rows.length,statePassed:state.filter(x=>x.ok).length,stateTotal:state.length};
console.log(JSON.stringify(out,null,2));if(out.passed!==out.total||out.statePassed!==out.stateTotal)process.exitCode=1;
