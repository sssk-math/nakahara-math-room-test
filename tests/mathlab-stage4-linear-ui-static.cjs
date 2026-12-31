#!/usr/bin/env node
'use strict';
// Execute exact functions extracted from the actual HTML source. This is
// integration-contract verification in a VM, NOT browser/MathJax acceptance.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'../mathlab'),html=fs.readFileSync(path.join(root,'mathlab.html'),'utf8');
const Linear=require(path.join(root,'mathlab_linear.js')),Engine=require(path.join(root,'mathlab_engine.js'));
const ctx=vm.createContext({linearMaterial:true,usesGenerationContract:true,window:{MathLABLinear:Linear,MathLABEngine:Engine},materialConfig:null,examRuntime:{},pendingExamPreparation:null,selectedExamPhase:null,console}),result=[];
function extract(a,b){const i=html.indexOf(a),j=html.indexOf(b,i+a.length);assert(i>=0&&j>i,a);return html.slice(i,j)}
const src=[
 extract('function escapeMathText','function mathCursorTex'),
 extract('function fractionDenominatorRange','function insertMathFractionFromPrevious'),
 extract('function mathListToMaterialText','function getMaterialAnswerText'),
 extract('function reviewExpressionMathList','async function startMaterialQuestion'),
 extract('function examSettings','function examResetTimerDisplays'),
 extract('function linearInputIncomplete','async function judgeNewPracticeAnswer'),
 extract('function savedReviewFormula','let examReviewState'),
 extract('function isMathInputKeyAllowed','function materialCanEdit')
].join('\n');
vm.runInContext(src,ctx);
function tc(name,fn){try{fn();result.push({name,pass:true});console.log('PASS',name)}catch(e){result.push({name,pass:false,error:e.stack});console.error('FAIL',name,e.message)}}
function p(x){return JSON.parse(JSON.stringify(x))}
const chars=s=>Array.from(s,value=>({type:'char',value})),frac=(n,d)=>({type:'frac',num:chars(n),den:chars(d)});
tc('B key positions and legacy blank-slot count',()=>{
 const b=extract('id="keypadBPage"','<section class="actions">');
 assert.deepEqual([...b.matchAll(/data-(?:math|linear)-key="([^"]+)"/g)].map(m=>m[1]),['a','b','c','y','.','÷']);
 assert.equal([...b.matchAll(/class="key /g)].length,24);assert.equal([...b.matchAll(/is-unavailable/g)].length,20);
});
tc('division sign and fraction slot encode distinct raw syntax',()=>{
 const raw=ctx.mathListToMaterialText([...chars('2.5÷'),frac('1','3')]);assert.equal(raw,'2.5÷(1)/(3)');
 assert.equal(ctx.mathListToTex([...chars('2.5÷'),frac('1','3')]),'2.5\\div \\dfrac{1}{3}');
 assert.equal(ctx.mathListToTex(chars('2×x')),'2\\times x');assert.equal(ctx.mathListToTex(chars('2÷x')),'2\\div x');
 const expression=Linear.parseInput(raw,'x');assert.deepEqual(Linear.evaluate(expression,'x'),{variable:'x',coefficient:[0,1],constant:[15,2]});
});
tc('decimal previous-denominator span, malformed decimals rejected and ordinary number unaffected',()=>{
 for(const [s,r] of [['2.5',{start:0,wrapped:false}],['1+2.5',{start:2,wrapped:false}],['1+(2.5)',{start:2,wrapped:true}],['1.2.3',null],['2.',null],['.5',null],['11',{start:0,wrapped:false}]]){
  assert.deepEqual(p(ctx.fractionDenominatorRange(chars(s),s.length)),r,s);
 }
 ctx.linearMaterial=false;assert.equal(ctx.fractionDenominatorRange(chars('2.5'),3).start,2);ctx.linearMaterial=true;
});
tc('incomplete fraction/parenthesis/operand distinguished from complete invalid input',()=>{
 for(const s of ['', '2+', '2÷','(2','2.'])assert.equal(ctx.linearInputIncomplete(chars(s)),true,s);
 for(const s of ['2','2x+1','2x*x','1.2.3','2)'])assert.equal(ctx.linearInputIncomplete(chars(s)),false,s);
 assert.equal(ctx.linearInputIncomplete([frac('','2')]),true);assert.equal(ctx.linearInputIncomplete([frac('1','')]),true);assert.equal(ctx.linearInputIncomplete([frac('1','2')]),false);
});
tc('typed review zero, unit coefficient, negative fraction, old rational',()=>{
 for(const [a,t] of [[{variable:'x',coefficient:[0,1],constant:[0,1]},'0'],[{variable:'x',coefficient:[-1,1],constant:[0,1]},'-x'],[{variable:'y',coefficient:[-2,3],constant:[1,2]},'-(2)/(3)y+(1)/(2)'],[[-1,2],'-(1)/(2)']]){
  assert.equal(ctx.mathListToMaterialText(ctx.reviewAnswerMathList(a)),t);
 }
 assert.throws(()=>ctx.reviewAnswerMathList({variable:'x',coefficient:[1,0],constant:[0,1]}));
});
tc('phase selection resolves actual count and row time, saved result overrides current configuration',()=>{
 const phases=['early','middle','late'],phaseSettings={early:{questionCount:8,rowTimeSeconds:30},middle:{questionCount:6,rowTimeSeconds:45},late:{questionCount:5,rowTimeSeconds:60}};
 ctx.materialConfig={examConfig:{phases,phaseSettings,totalTimeSeconds:300,lpLimit:5,tpLimit:3,rowTimeoutMode:'cumulative',transitions:[{phase:'middle',completedStage:1,cumulativeStars:100},{phase:'late',completedStage:2,cumulativeStars:200}]}};
 for(const phase of phases){ctx.selectedExamPhase=phase;const e=ctx.examSettings();assert.equal(e.questionCount,phaseSettings[phase].questionCount);assert.equal(e.rowTimeSeconds,phaseSettings[phase].rowTimeSeconds);assert.equal(e.rowTimeoutLimit,3);}
 assert.equal(ctx.examSettings('middle',{questionCount:9,rowTimeSeconds:20,totalTimeSeconds:300,lpLimit:5,tpLimit:3,rowTimeoutMode:'cumulative'}).questionCount,9);
 ctx.examRuntime={examPhase:'early',settings:Engine.resolveExamConfig(ctx.materialConfig,'early')};assert.equal(ctx.examSettings().rowTimeSeconds,30);ctx.examRuntime={};
 ctx.materialConfig={examConfig:{phases:['early','late'],questionCount:10,rowTimeSeconds:20,totalTimeSeconds:300,lpLimit:5,tpLimit:3,rowTimeoutMode:'cumulative',transitions:[{phase:'late',completedStage:2,cumulativeStars:200}]}};
 assert.equal(ctx.examSettings().rowTimeSeconds,20);assert.equal(ctx.examSettings().questionCount,10);
});
tc('allowed keys gate new input and preserve legacy key permission',()=>{
 ctx.materialConfig={allowedInputKeys:['x','y','.','÷','frac','left','right']};for(const k of ['y','Y','.','÷','frac','ArrowLeft','ArrowRight'])assert(ctx.isMathInputKeyAllowed(k));assert(!ctx.isMathInputKeyAllowed('/'));assert(!ctx.isMathInputKeyAllowed('z'));
 ctx.materialConfig={allowedInputKeys:['1','2','+','-','frac','left','right']};for(const k of ['y','.','÷'])assert(!ctx.isMathInputKeyAllowed(k));
});
tc('cache dependency order and single release candidate version',()=>{
 assert.match(html,/<meta name="mathlab-version" content="6\.69">/);
 const tags=[...html.matchAll(/<script src="\.\/(mathlab_\w+\.js)(?:\?v=([^"]+))?"/g)].map(m=>[m[1],m[2]]);
 const ids=tags.map(x=>x[0]);assert(ids.indexOf('mathlab_linear.js')<ids.indexOf('mathlab_engine.js'));assert(ids.indexOf('mathlab_engine.js')<ids.indexOf('mathlab_exam_policy.js'));
 for(const n of ['linear','storage_schema','exam_runtime','exam_policy','records'])assert.deepEqual(tags.find(t=>t[0]==='mathlab_'+n+'.js'),['mathlab_'+n+'.js','6.65']);
 for(const n of ['engine','generation_control'])assert.deepEqual(tags.find(t=>t[0]==='mathlab_'+n+'.js'),['mathlab_'+n+'.js','6.69']);
 assert.deepEqual(tags.find(t=>t[0]==='mathlab_judgment.js'),['mathlab_judgment.js','6.69']);
});
tc('exam hint branch precedes all adapter calls; no force path in exam judgment',()=>{
 const hints=extract('function renderMaterialHints','function resetMaterialJudgment');
 assert(hints.indexOf("dataset.mode==='exam'")<hints.indexOf('getMaterialAdapter()'));
 const judge=extract('judgeMaterialAnswer=async function(){','function examShowResult');
 assert(!judge.includes('getForcedModel'));assert(!judge.includes('getForcedStage'));assert(!judge.includes('getNormalHint'));
});
const report={scope:'isolated VM and static contract; no native browser/MathJax or physical acceptance',passed:result.filter(x=>x.pass).length,total:result.length,cases:result};
if(process.env.UI_REPORT)fs.writeFileSync(process.env.UI_REPORT,JSON.stringify(report,null,2));if(report.passed!==report.total)process.exitCode=1;
