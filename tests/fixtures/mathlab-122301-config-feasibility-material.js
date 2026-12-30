/* Isolated test fixture only. Never installed in product registration. */
(function(g){
'use strict';
const materialId=g.__fixtureId||'122301',scenario=g.__fixtureScenario||'fast';
const metadata={materialId,materialName:'isolated linear fixture',generationVersion:1,problemSetId:'isolated-linear-fixture',questionType:'linear',idCount:10,learningStageEnd:0,learningClearRate:0.8,prerequisiteMaterials:[],prerequisiteStages:{},allowedInputKeys:['0','1','2','3','4','5','6','7','8','9','+','-','*','÷','/','frac','x','y','a','b','.','(',')','left','right'],supportsExam:true,supportsStageNavigation:true,examConfig:{phases:['early','middle','late'],phaseSettings:{early:{questionCount:8,rowTimeSeconds:30},middle:{questionCount:6,rowTimeSeconds:45},late:{questionCount:5,rowTimeSeconds:60}},totalTimeSeconds:300,lpLimit:5,tpLimit:3,rowTimeoutMode:'cumulative',transitions:[{phase:'middle',completedStage:1,cumulativeStars:100},{phase:'late',completedStage:2,cumulativeStars:200}]}};
if(!scenario.startsWith("default"))metadata.maxInputNodes=64;
const integer=n=>({kind:'integer',digits:String(n)}), variable=()=>({kind:'variable',name:'x'}), binary=(op,left,right,multiplicationStyle)=>({kind:'binary',op,left,right,...(multiplicationStyle?{multiplicationStyle}:{})});
const question=(n,k)=>({type:'linear',number:n,id:'0',variable:'x',expression:binary('+',binary('*',integer(k),variable(),'implicit'),integer(1)),answer:{variable:'x',coefficient:[k,1],constant:[1,1]},attrs:{}});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const spin=ms=>{const end=performance.now()+ms;while(performance.now()<end){}};
const adapter={metadata,
async generate(r){
if(scenario==='slow')await sleep(550);
if(scenario==='timeout')spin(3300);
const base=r.previous.length?Math.max(...r.previous.map(q=>q.answer.coefficient[0])):0;
const start=r.mode==='practice'?(r.phase-1)*100:0;
const questions=Array.from({length:r.count},(_,i)=>question(start+i+1,base+i+2));
const L=globalThis.MathLABLinear||globalThis.MathLabLinear;
const examples={three38:'(2x+3)/(4)-(3x+4)/(6)+(5x+5)/(9)',three41:'(-2x-2)/(9)+(-2x-3)/(9)-(-2x-3)/(6)',five:'9×2x-8×3x+4x-3x+5'};
const selected=examples[scenario.replace(/^default-/,'')];
if(selected){
 const expression=L.parseInput(selected,'x');
 questions[0]={type:'linear',number:start+1,id:scenario==='five'?'6':'9',variable:'x',expression,answer:L.evaluate(expression,'x'),attrs:{}};
}
if(scenario==='badmath')questions[0].answer.coefficient=[999,1];
if(scenario==='badtype')questions[0].terms=[[1,1],[2,1]];
if(scenario==='badvariable')questions[0].answer.variable='y';
if(scenario==='badcount')questions.pop();
if(scenario==='badid')questions[0].id='1';
if(scenario==='badanswer')questions[0].answer.coefficient=[4,2];
if(scenario==='validator-reject')questions[0].id='1';
return {material:r.material,mode:r.mode,phase:r.phase,seed:r.seed,generationVersion:metadata.generationVersion,problemSetId:metadata.problemSetId,plan:{fixture:true},questions};
},
async validate(r,set){
if(scenario==='validator-timeout')spin(3300);
if(scenario==='validator-throw')throw Error('fixture validator throw');
const L=globalThis.MathLABLinear||globalThis.MathLabLinear;
return {ok:set.questions.every(q=>L.validateQuestion(q)),errors:[]};
},
getQuestionLabel:q=>(globalThis.MathLABLinear||globalThis.MathLabLinear).label(q.expression),
getQuestionIdentity:q=>JSON.stringify(q.expression),
getInitialStage:()=>0,getIncorrectStage:()=>0,getForcedStage:()=>1,
getNormalHint:()=>'SYNTHETIC_METHOD_HINT',getForcedHint:()=>'SYNTHETIC_FORCED_HINT',getOperationHint:()=>'SYNTHETIC_OPERATION_HINT',getForcedModel:()=>'SYNTHETIC_MODEL',
judgeInput(ctx){
const t=String(ctx.input).trim(),a=ctx.question.answer.coefficient[0];
if(t===a+'x+1')return {result:'correct',stage:2};
if(t==='x+x+1'&&a===2&&ctx.reachedStage!==1)return {result:'intermediate',stage:1};
if(!t)return {result:'ignored',stage:null};
return {result:'incorrect',stage:null,reason:'mathMismatch'};
}
};
g.MathLabMaterial=adapter;
})(globalThis);
