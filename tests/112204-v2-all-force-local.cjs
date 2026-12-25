'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const dir=path.resolve(__dirname,'..'),html=fs.readFileSync(path.join(dir,'mathlab/mathlab.html'),'utf8'),src=fs.readFileSync(path.join(dir,'mathlab/112204_mathlab.js'),'utf8');
const c={console,performance};c.window=c;vm.createContext(c);vm.runInContext(src,c);
const original=c.MathLabMaterial,p=x=>JSON.parse(JSON.stringify(x));
const parts=[['hasStrictMaterialContract','\nlet materialConfig=null;'],['emptyLearningData','\n/* 先生用'],['validateGeneratedQuestions','\nfunction showGenerationFailure'],['ensureMaterialRoundSafely','\nfunction mathListToMaterialText'],['renderMaterialQuestion','\nfunction saveMaterialProgress'],['saveMaterialProgress','\nfunction startMaterialQuestion'],['startMaterialQuestion','\nfunction isMaterialRoundAllPerfect'],['isMaterialRoundAllPerfect','\nfunction updateSelectionStageNavigation'],['addCompletedRoundRecord','\nfunction getMaterialStoredStageCounts'],['examIsActive','\nfunction examShowResult'],['renderExamReviewQuestion','\nfunction exitExamReview'],['examShowAbortConfirmation','\n$(']];
const extracted=parts.map(([name,end])=>{const a=html.indexOf('function '+name+'('),b=html.indexOf(end,a);assert(a>=0&&b>a,name);return html.slice(a,b)}).join('\n');
const era=html.slice(html.indexOf('const examRuntime='),html.indexOf('function examIsActive('));
vm.runInContext(`
const ORIGINAL=window.MathLabMaterial;
let seed='integration',examSeed=0;
let materialConfig={...ORIGINAL,generateExam:x=>ORIGINAL.generateExam({...x,seed:seed+':'+(++examSeed)})};
const getMaterialAdapter=()=>hasStrictMaterialContract(materialConfig)?materialConfig:null;
const MATERIAL_DATA_KEY='mathlab_test_112204',PROBLEM_STATUS={UNTOUCHED:'untouched',ATTEMPTED:'attempted',CLEAR:'clear',NO_MISS_CLEAR:'noMissClear'};
const QUESTIONS_PER_ROUND=100,MAX_ROUNDS=5,MAX_TOTAL_QUESTIONS=500,SUPPORTS_STAGE_NAVIGATION=true,SUPPORTS_MATERIAL_EXAM=true,HAS_MATERIAL_PRACTICE=true;
const store=new Map(),localStorage={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v),clear:()=>store.clear()};
let now=1700000000000, realDate=Date;
Date=class extends realDate{constructor(...a){super(...(a.length?a:[now]));}static now(){return now;}};
let interval=null;const setInterval=f=>(interval=f,1),clearInterval=()=>{interval=null;};
let selectionRound=1,selectionIndex=0,materialQuestionIndex=-1,materialQuestionId=null,materialQuestion=null,materialIncorrectCount=0,materialQuestionLocked=false,materialJudging=false,materialRetryingClear=false,materialInputStarted=false,materialStepControlsActive=false,materialStepModeUsed=false,materialStepMode=false,materialStepCompleted=false,materialIntermediateExpression='',materialIntermediateExpressionTex='';
let acceptedSteps=[],acceptedStageSteps=[],answerHistory=[],stageIncorrectCount=0,reachedStage=0,currentStage=1,forceTarget=null,normalHintState='',forcedHintState='',operationHintState='';
let derivationStageIndex=0,derivationCompleted=false,derivationReviewVisible=false,derivationNotebookEntries=[],examReviewState=null;
let input='',failure=null,lastDialog=null,view=null;
const mathInputSides={right:{root:[],path:[0]},left:{root:[],path:[0]}},mathInputState={activeSide:'right'};
const els=new Map();
function elem(){return {textContent:'',style:{},dataset:{},children:[],attrs:{},disabled:false,classList:{add(){},remove(){},toggle(){},contains(){return false}},querySelector(sel){return $(sel)},querySelectorAll(){return []},setAttribute(k,v){this.attrs[k]=v},removeAttribute(k){delete this.attrs[k]},append(...xs){this.children.push(...xs)},replaceChildren(){this.children=[]},addEventListener(k,v){this[k]=v},blur(){},focus(){},close(){},remove(){},showModal(){}}}
function $(id){if(!els.has(id))els.set(id,elem());return els.get(id)}
const answerEditor=$('answerEditor'),leftAnswerEditor=$('leftAnswerEditor'),document={createElement:elem,body:{append(x){lastDialog=x}}};
function clearMathInput(){input='';mathInputSides.right.root=[];}
function mathListToTex(){return input}
function renderQuestionFormula(element,label){element.textContent=label;}
const getMaterialAnswerText=()=>input,notebookHasFraction=()=>false,showDerivationFeedback=x=>{$('derivationHintBody').textContent=x},typesetMathIn=()=>{},updateMaterialControls=()=>{},activateMathInput=()=>{},renderDerivationNotebook=()=>{},showView=(...x)=>{view=x},renderMathInput=()=>{},setExamEntryControls=()=>{},resetDerivation=()=>{},showGenerationFailure=e=>{failure=String(e)};
function examShowResult(result,saved,stats){lastDialog={result,saved,stats};}
${era}
${extracted}
globalThis.a={contract:()=>hasStrictMaterialContract(materialConfig),validate:validateGeneratedQuestions,reset(tag='x'){localStorage.clear();Object.assign(examRuntime,{active:false,finished:false,questions:null,questionIdentities:[],timerId:null,timerToken:0,index:0});interval=null;seed=tag;examSeed=0;now=1700000000000;failure=null;lastDialog=null;},stage(n){const d=loadLearningData();d.round.pendingRoundNumber=n;saveLearningData(d);return ensureMaterialRoundSafely()},load:loadLearningData,raw:()=>localStorage.getItem(MATERIAL_DATA_KEY),save:saveLearningData,
 open(i,retry=false){startMaterialQuestion(i,retry);return materialQuestionId},
 prep(i){const d=loadLearningData(),r=d.round.currentRound;for(let j=0;j<i;j++)r.progress[r.questionOrder[j]]={isCleared:true,latestClearNoMiss:true,hasFirstAttemptMistake:false};saveLearningData(d);},
 judge(s){input=s;return judgeMaterialAnswer()},
 state(){return {materialQuestion,materialQuestionId,materialIncorrectCount,forceTarget,reachedStage,stageIncorrectCount,currentStage,acceptedStageSteps,answerHistory,derivationNotebookEntries,normalHintState,forcedHintState,operationHintState,materialQuestionLocked}},
 status(id){return getRoundProblemStatus(loadLearningData().round.currentRound,id)},
 perfect(){return isMaterialRoundAllPerfect(loadLearningData().round.currentRound)},restore:ensureMaterialRoundSafely,
 startExam:startMaterialExam,advance(ms){now+=ms;if(interval)interval()},exam(){return examRuntime},points(){return [$('examLP').attrs['aria-label'],$('examTP').attrs['aria-label']]},dialog(){return lastDialog},failure:()=>failure,
 review(){examShowReview(loadLearningData().exam.history);return {aria:$('judgeDerivationButton').attrs['aria-disabled'],notebook:$('derivationNotebook').children,body:$('derivationHintBody').textContent}},
 abort(){examShowAbortConfirmation();const d=lastDialog;const actions=d.children.at(-1);actions.children.at(-1).click();},
 retryEntry(){resetExamEntryAfterFailure();return {active:examRuntime.active,elapsed:$('examElapsedDisplay').textContent,row:$('rowTimerDisplay').textContent}},corrupt(){const d=loadLearningData();d.round.currentRound.questionOrder.pop();saveLearningData(d);}
};
`,c);

const a=c.a,records=[],third=q=>(q.sign<0?'-':'')+'('+q.num.join('*')+')/('+q.den.join('*')+')';
function test(kind,stage,i,fn){try{fn();records.push({kind,stage,index:i,pass:true})}catch(e){records.push({kind,stage,index:i,pass:false,error:String(e.stack||e)});console.error('FAIL',kind,stage,i+1,e.message)}}
for(let stage=1;stage<=5;stage++)for(let i=0;i<100;i++){
 test('direct',stage,i,()=>{
 a.reset('direct'+stage+'-'+i);assert.equal(a.stage(stage),true);a.prep(i);const id=a.open(i),q=a.state().materialQuestion;
 const required=stage===1&&((i>=40&&i<50)||(i>=90));
 const before=a.raw();assert.equal(a.judge(q.answer),required?'pending':'correct');
 if(required){assert.equal(a.raw(),before);assert.equal(a.judge(third(q)),'intermediate');assert.equal(a.judge(q.answer),'correct');}
 assert.equal(a.status(id),'noMissClear');assert.equal(a.load().practice.totalIncorrect,0);
 });
 test('force-then-clear',stage,i,()=>{
 a.reset('force'+stage+'-'+i);assert.equal(a.stage(stage),true);a.prep(i);const id=a.open(i),q=a.state().materialQuestion;
 assert.equal(a.judge('999999'),'incorrect');assert.equal(a.judge('999998'),'incorrect');let st=a.state();assert.equal(st.forceTarget,3);assert.equal(st.materialIncorrectCount,2);assert.equal(st.stageIncorrectCount,2);
 const before=a.raw();assert.equal(a.judge(q.answer),'pending');assert.equal(a.raw(),before);
 assert.equal(a.judge(third(q)),'intermediate');st=a.state();assert.equal(st.forceTarget,null);assert.equal(st.materialIncorrectCount,2);assert.equal(st.stageIncorrectCount,0);
 assert.equal(a.judge(q.answer),'correct');assert.equal(a.status(id),'clear');const d=a.load();assert.equal(d.practice.totalIncorrect,2);assert.equal(d.practice.totalCorrect,1);assert.equal(d.round.currentRound.progress[id].isCleared,true);assert.equal(d.round.currentRound.progress[id].latestClearNoMiss,false);
 });
}
const out=process.env.MATHLAB_ARTIFACT_DIR||path.join(dir,'report');fs.mkdirSync(out,{recursive:true});const result={scope:'Extracted actual common HTML judge/save functions with synthetic localStorage and UI mocks; 500 actual questions, direct and forced scenario per question. Not counted as real browser.',total:records.length,passed:records.filter(r=>r.pass).length,records};fs.writeFileSync(path.join(out,'all-500-force-state.json'),JSON.stringify(result,null,2));console.log('ALL FORCE STATE',result.passed,'/',result.total);if(result.total!==result.passed)process.exitCode=1;
