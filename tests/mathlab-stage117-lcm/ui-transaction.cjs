'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm'),assert=require('node:assert/strict'),crypto=require('crypto');
const dir=path.resolve('stage117-candidate/mathlab'),html=fs.readFileSync(path.join(dir,'mathlab.html'),'utf8');
const E=require(dir+'/mathlab_engine.js'),A=require(dir+'/112104_mathlab.js'),J=require(dir+'/mathlab_judgment.js'),R=require(dir+'/mathlab_records.js'),S=require(dir+'/mathlab_storage_schema.js');
global.window=globalThis;require(dir+'/mathlab_access.js');
const sha=x=>crypto.createHash('sha256').update(fs.readFileSync(path.join(dir,x))).digest('hex');
function extract(a,b){const i=html.indexOf(a),j=html.indexOf(b,i+a.length);assert(i>=0&&j>i,a);return html.slice(i,j)}
const code=[
 extract('function escapeMathText','function mathCursorTex'),
 extract('function maxAnswerLength','function countMathNodes'),
].slice(0,2); // actual notebook helpers and refs below
code.push(extract('function mathListToMaterialText','function getMaterialAnswerText'),
 extract('function getMaterialAnswerText','function getMaterialStepText'),
 extract('function notebookEntryKey','function uniqueNotebookEntries'),
 extract('let pendingBadgeAward=null','function resetMaterialJudgment'),
 extract('function reviewExpressionMathList','function reviewAnswerMathList'),
 extract('function projectPracticeJudgment','const originalSaveMaterialProgress'));
class El{
 constructor(){this.children=[];this.dataset={};this._text='';this.className='';}
 set textContent(v){this._text=String(v);this.children=[];}
 get textContent(){return this._text+this.children.map(x=>x.textContent).join('');}
 replaceChildren(...x){this._text='';this.children=x;}
 blur(){}
}
const hostClone=x=>JSON.parse(JSON.stringify(x));
const Ebridge={...E,getQuestionIdentity:(a,q,c)=>E.getQuestionIdentity(a,hostClone(q),hostClone(c)),...Object.fromEntries(['getInitialStage','getForcedStage','getIncorrectStage','getNormalHint','getForcedHint','getOperationHint','getForcedModel'].map(k=>[k,(a,c)=>E[k](a,hostClone(c))]))};
const Jbridge={...J,create:opts=>J.create({...opts,question:hostClone(opts.question)})};
const Rbridge={...R,preparePracticeCommit:(raw,opts)=>R.preparePracticeCommit(raw,hostClone(opts))};
const pe='1'.repeat(32),ee='2'.repeat(32),q={number:1,id:'0',terms:[[1,4],[1,6]],ops:['+'],attrs:{},answer:[5,12]};
const materialId='112104';
function fixture({roundNumber=3,fail=null,retrying=false,question=q}={}){
 question={...question,number:1+(roundNumber-1)*100};
 const d=S.newRecord({materialId,practiceEpoch:pe,examEpoch:ee});
 d.round.roundRecords=Array.from({length:roundNumber-1},(_,i)=>({roundNumber:i+1,noMissClearCount:100,clearCount:0,completedAt:'2026-12-30T00:00:00Z'}));
 const order=Array.from({length:100},(_,i)=>'q'+i),questions=Object.fromEntries(order.map((id,i)=>[id,i===0?question:{number:i+1+(roundNumber-1)*100}]));
 d.round.currentRound={roundNumber,generationVersion:A.metadata.generationVersion,problemSetId:A.metadata.problemSetId,questionOrder:order,questions,progress:{},currentQuestionIndex:0,noMissClearCount:0,clearCount:0};
 if(retrying){d.round.currentRound.progress.q0={hasFirstAttemptMistake:true,isCleared:true,latestClearNoMiss:false};d.round.currentRound.clearCount=1;d.practice.problems[roundNumber+':q0']={status:'clear'};}
 let raw=JSON.stringify(d),commitLog=[],failures=[],notebookRenders=0,uiRenders=[];
 const elements=new Map();const $=k=>{if(!elements.has(k))elements.set(k,new El());return elements.get(k)};
 $('practiceScreen').dataset.mode='practice';
 const c=vm.createContext({console,window:{MathLABEngine:Ebridge,MathLabJudgment:Jbridge,MathLabRecords:Rbridge},$,document:{createElement:()=>new El()},materialQuestion:question,materialQuestionId:'q0',materialQuestionIndex:0,materialPracticeEpoch:pe,practiceJudgmentRound:roundNumber,selectionRound:roundNumber,materialConfig:A.metadata,usesGenerationContract:true,linearMaterial:false,acceptedSteps:[],acceptedStageSteps:[],answerHistory:[],reachedStage:0,currentStage:1,stageIncorrectCount:0,materialIncorrectCount:0,forceTarget:null,wrongStageCounts:{},materialQuestionLocked:false,materialJudging:false,materialRetryingClear:retrying,materialInputStarted:false,materialStepModeUsed:false,materialStepControlsActive:false,normalHintState:'',forcedHintState:'',operationHintState:'',materialId,derivationNotebookEntries:[],derivationStageIndex:0,derivationCompleted:false,derivationReviewVisible:false,mathInputSides:{right:{root:[]}},mathInputState:{activeSide:'right'},storageReady:true,storageWritePending:false,storageWriteBlocked:false,storageUncertain:null,storageRecoverable:null,practiceJudgment:null,practiceJudgmentBasis:null,practiceJudgmentIdentity:null,practiceJudgmentSequence:0,currentView:'practice',examReviewState:null,answerEditor:new El(),leftAnswerEditor:new El(),HAS_MATERIAL_PRACTICE:true,MATERIAL_DATA_KEY:'synthetic-mathlab-112104',
  examIsActive:()=>false,getMaterialAdapter:()=>A,allowActivityWrite:()=>!c.storageWriteBlocked,practiceAttemptStillCurrent:()=>true,storageContext:()=>({materialId,generationVersion:A.metadata.generationVersion,problemSetId:A.metadata.problemSetId}),generationBasis:()=>({raw,practiceEpoch:pe,materialId}),sameGenerationBasis:b=>b.raw===raw,writeAuthorityCurrent:b=>b.raw===raw,assertWriteAuthority:b=>{if(b.raw!==raw)throw Error('STALE')},rawLearningData:()=>({ok:true,raw,value:JSON.parse(raw)}),showLearningSaveFailure:msg=>failures.push(msg),typesetMathIn:els=>uiRenders.push(els.map(x=>x.textContent)),notebookHasFraction:list=>list.some(x=>x.type==='frac'),renderDerivationNotebook:()=>notebookRenders++,clearMathInput:()=>{c.mathInputSides.right.root=[]},updateMaterialControls:()=>{},activateMathInput:()=>{},showBadgeAward:()=>{},
  storageGate:{status:()=>({readOnly:false}),commit:async request=>{
   commitLog.push({before:raw,expected:request.expectedRaw,model:$('derivationHintFormula').textContent,rows:c.derivationNotebookEntries.length,miss:c.materialIncorrectCount});
   if(fail==='failure')return{ok:false,code:'UNAVAILABLE'};
   if(fail==='conflict'){raw=JSON.stringify({...JSON.parse(raw),parallel:'keep'});return{ok:false,code:'CONFLICT'};}
   if(request.expectedRaw!==raw)return{ok:false,code:'CONFLICT'};
   const result=request.build(raw);if(result.raw)raw=result.raw;if(fail==='uncertain')return{ok:false,code:'UNCERTAIN',raw};
   return {ok:true,raw};
  }}
 });
 vm.runInContext(code.join('\n'),c);
 c.initializePracticeJudgment();
 const submit=async input=>{c.mathInputSides.right.root=c.reviewExpressionMathList(input);return c.judgeNewPracticeAnswer()};
 return {c,submit,$,record:()=>JSON.parse(raw),commitLog,failures,uiRenders,get notebookRenders(){return notebookRenders},state:()=>c.practiceJudgment?.snapshot()};
}
const testResults=[];
const t=async(name,f)=>{try{await f();testResults.push({name,pass:true});console.log('PASS',name)}catch(e){testResults.push({name,pass:false,error:e.stack});console.error('FAIL',name,e.message);process.exitCode=1}};
const a='(6)/(24)+(4)/(24)',b='(9)/(36)+(6)/(36)',c='(12)/(48)+(8)/(48)',d='(15)/(60)+(10)/(60)',l='(3)/(12)+(2)/(12)',final='(5)/(12)';
(async()=>{
await t('LCM support actual projected pending, first/duplicate/second/third/save, no row/model autofill, correct review',async()=>{
 const x=fixture();assert.equal(x.c.maxAnswerLength(),24);assert.equal(await x.submit(a),'pending');assert.equal(x.state().pendingSupport.count,1);assert.match(x.$('derivationHintBody').textContent,/通分の分母を見直そう/);
 assert.equal(await x.submit(a),'pending');assert.equal(x.state().pendingSupport.count,1);
 assert.equal(await x.submit(b),'pending');assert.equal(x.state().pendingSupport.count,2);assert.match(x.$('derivationHintBody').textContent,/倍数/);assert.equal(x.commitLog.length,0);
 assert.equal(await x.submit(c),'pending');assert.equal(x.record().practice.totalIncorrect,1);assert.equal(x.commitLog.length,1);assert.equal(x.commitLog[0].model,'');assert.equal(x.commitLog[0].rows,0);assert.equal(x.state().ordinaryIncorrectCount,0);assert.equal(x.state().forceTarget,null);
 assert.equal(x.c.derivationNotebookEntries.length,0);assert.equal(x.c.getMaterialAnswerText(),c);assert.match(x.$('derivationHintFormula').textContent,/dfrac\{3\}\{12\}/);assert.match(x.$('derivationHintBody').textContent,/通分式/);assert.equal(x.$('derivationHintHeading').dataset.verdict,'pending');
 assert.equal(await x.submit(d),'pending');assert.equal(x.record().practice.totalIncorrect,1);assert.equal(await x.submit(final),'pending');assert.match(x.$('derivationHintFormula').textContent,/dfrac\{3\}\{12\}/);
 assert.equal(await x.submit(l),'intermediate');assert.equal(x.c.derivationNotebookEntries.length,1);assert.equal(x.state().pendingSupport.required,false);assert.equal(x.$('derivationHintFormula').textContent,'');assert.equal(await x.submit(final),'correct');assert.equal(x.record().practice.totalCorrect,1);assert.equal(x.record().round.currentRound.progress.q0.latestClearNoMiss,false);assert.equal(x.record().round.currentRound.progress.q0.notebookEntries.length,2);
});
for(const fail of ['failure','conflict','uncertain'])await t('rollback support third on '+fail,async()=>{
 const x=fixture({fail});assert.equal(await x.submit(a),'pending');assert.equal(await x.submit(b),'pending');const before=x.state();assert.equal(await x.submit(c),null);assert.equal(x.state().pendingSupport.count,2);assert.equal(x.c.materialIncorrectCount,0);assert.equal(x.c.derivationNotebookEntries.length,0);assert.equal(x.$('derivationHintFormula').textContent,'');assert.equal(x.c.getMaterialAnswerText(),c);assert.equal(x.record().practice.totalIncorrect,fail==='uncertain'?1:0);assert.equal(x.commitLog.length,1);assert(x.failures.length);assert.equal(await x.submit(c),null);assert.equal(x.commitLog.length,1);if(fail==='conflict')assert.equal(x.record().parallel,'keep');
});
await t('ordinary wrong after support keeps actual wrong verdict and model, not pending red row',async()=>{
 const x=fixture();for(const z of [a,b,c])assert.equal(await x.submit(z),'pending');assert.equal(await x.submit('7'),'incorrect');assert.equal(x.record().practice.totalIncorrect,2);assert.equal(x.state().ordinaryIncorrectCount,1);assert.equal(x.c.derivationNotebookEntries.length,1);assert.equal(x.c.derivationNotebookEntries[0].correct,false);assert.equal(x.$('derivationHintHeading').dataset.verdict,'incorrect');assert.match(x.$('derivationHintFormula').textContent,/dfrac\{3\}\{12\}/);assert.doesNotMatch(x.$('derivationHintHeading').textContent,/判定保留/);assert.equal(x.state().forceTarget,null);
 assert.equal(await x.submit('8'),'incorrect');assert.equal(x.record().practice.totalIncorrect,3);assert.equal(x.state().ordinaryIncorrectCount,2);assert.equal(x.state().forceTarget,'final');assert.equal(x.$('derivationHintFormula').children.length,3);assert.equal(await x.submit(l),'intermediate');assert.equal(await x.submit(final),'correct');
});
await t('learning ordinary forced stage2 and required support share one model',async()=>{
 const x=fixture({roundNumber:1});for(const z of [a,b,c])assert.equal(await x.submit(z),'pending');assert.equal(await x.submit('7'),'incorrect');assert.equal(await x.submit('8'),'incorrect');assert.equal(x.state().forceTarget,2);assert.equal(x.state().ordinaryIncorrectCount,2);assert.equal(x.$('derivationHintFormula').children.length,3);assert.match(x.$('derivationHintFormula').textContent,/dfrac\{3\}\{12\}/);assert.equal(await x.submit(l),'intermediate');assert.equal(x.state().forceTarget,null);assert.equal(x.state().pendingSupport.required,false);assert.equal(x.$('derivationHintFormula').textContent,'');assert.equal(await x.submit(final),'correct');
});
await t('UI defensive earlier stage model priority, same target single model and old child replaced on question change',async()=>{
 const x=fixture(),support={count:3,required:true,penalized:true,message:'次の通分式を入力しよう。',model:{stage:2,input:l,model:true}};
 x.c.practiceJudgment={snapshot:()=>({ordinaryIncorrectCount:2,pendingSupport:support,forcedModel:{stage:1,input:'-(1)/(4)+(1)/(6)',model:true}})};
 x.c.forceTarget=1;x.c.renderMaterialHints('',true);
 assert.match(x.$('derivationHintFormula').textContent,/dfrac\{1\}\{4\}/);assert.doesNotMatch(x.$('derivationHintFormula').textContent,/dfrac\{3\}\{12\}/);
 x.c.forceTarget=2;x.c.renderMaterialHints('',true);
 assert.match(x.$('derivationHintFormula').textContent,/dfrac\{3\}\{12\}/);assert.equal(x.$('derivationHintFormula').children.length,3);const oldChild=x.$('derivationHintFormula').children[0];
 x.c.forceTarget=null;x.c.practiceJudgment={snapshot:()=>({ordinaryIncorrectCount:0})};x.c.renderMaterialHints('',false);
 assert.equal(x.$('derivationHintFormula').textContent,'');assert(!x.$('derivationHintFormula').children.includes(oldChild));
});
await t('exam hint branch no provider and no model',async()=>{
 const x=fixture();x.$('practiceScreen').dataset.mode='exam';x.c.getMaterialAdapter=()=>{throw Error('forbidden')};x.c.practiceJudgment={snapshot(){throw Error('exam snapshot leak')}};x.$('derivationHintFormula').textContent='stale';x.c.renderMaterialHints('',true);assert.equal(x.$('derivationHintFormula').textContent,'');assert.equal(x.$('derivationHintBody').textContent,'');
});
await t('candidate retry no miss upgrade after prior saved mistake',async()=>{
 const x=fixture({retrying:true});assert.equal(await x.submit(final),'correct');assert.equal(x.record().round.currentRound.progress.q0.latestClearNoMiss,true);assert.equal(x.record().round.currentRound.progress.q0.hasFirstAttemptMistake,true);
});
const report={scope:'Exact common HTML function extraction + actual 112104, common judgment, records + VM mocks for DOM/storage authority/lock write operations; no native browser, no real record, no publication',sources:Object.fromEntries(['mathlab.html','112104_mathlab.js','mathlab_judgment.js','mathlab_engine.js','mathlab_records.js'].map(x=>[x,sha(x)])),results:testResults};
fs.writeFileSync('stage117-evidence/ui/ui-transaction.json',JSON.stringify(report,null,2));
console.log(testResults.filter(x=>x.pass).length+'/'+testResults.length);
})();
