'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const dir=path.resolve(__dirname,'..'),html=fs.readFileSync(path.join(dir,'mathlab/mathlab.html'),'utf8'),src=fs.readFileSync(path.join(dir,'mathlab/112204_mathlab.js'),'utf8');
const c={console,performance};c.window=c;vm.createContext(c);vm.runInContext(src,c);
const original=c.MathLabMaterial,p=x=>JSON.parse(JSON.stringify(x));
const parts=[['hasStrictMaterialContract','\nlet materialConfig=null;'],['emptyLearningData','\n/* 先生用'],['validateGeneratedQuestions','\nfunction showGenerationFailure'],['ensureMaterialRoundSafely','\nfunction mathListToMaterialText'],['renderMaterialQuestion','\nfunction saveMaterialProgress'],['saveMaterialProgress','\n\nfunction startMaterialQuestion'],['startMaterialQuestion','\nfunction isMaterialRoundAllPerfect'],['isMaterialRoundAllPerfect','\nfunction updateSelectionStageNavigation'],['addCompletedRoundRecord','\nfunction getMaterialStoredStageCounts'],['examIsActive','\nfunction examShowResult'],['renderExamReviewQuestion','\nfunction exitExamReview'],['examShowAbortConfirmation','\n$(']];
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
const a=c.a, records=[];
function check(kind,label,ids,fn){let err=null;try{fn()}catch(e){err=String(e.stack||e)}records.push({kind,label,ids,pass:!err,error:err});if(err)console.log('FAIL '+kind+' '+label+' '+err.split('\n')[0]);}
const U=(l,i,f)=>check('unit_integration',l,i,f), S=(l,i,f)=>check('state_transition',l,i,f);
const C=x=>p(x),H3='1つの分数にまとめよう。',H5='答えを求めよう。';
function third(q){const ns=q.inverseFactors.map(x=>Math.abs(x[0])),ds=q.inverseFactors.map(x=>x[1]);return (q.inverseFactors.filter(x=>x[0]<0).length%2?'-':'')+'('+ns.join('*')+')/('+ds.join('*')+')'}
const rounds=[1,2,3,4,5].map(roundNumber=>original.generateRound({roundNumber})),exams=Array.from({length:8},(_,i)=>original.generateExam({seed:'validator-'+i}));
U('public settings',['I01','I02'],()=>{assert.equal(a.contract(),true);assert.equal(original.materialId,'112204');assert.equal(original.materialName,'分数の乗法、除法');assert.deepEqual(C(original.prerequisiteMaterials),['112203']);assert.equal(original.learningStageEnd,1);assert.equal(original.learningClearRate,.8)});
for(const r of rounds){U('stage validator '+r.roundNumber,['I02','I12'],()=>assert.equal(a.validate(r,100,false,r.roundNumber).length,100));for(const i of [0,14,29,49,69,89,99]){
 const id=r.questionOrder[i],q=r.questions[id];
 for(const [name,mutate] of [['answer',x=>x.questions[id].answer='999999'],['identity',x=>x.questions[id].identity='invalid'],['label',x=>x.questions[id].expressionTex=''],['missing',x=>delete x.questions[id]],['order duplicate',x=>x.questionOrder[i]=x.questionOrder[(i+1)%100]],['round mismatch',x=>x.roundNumber=99]]){
 U('reject '+r.roundNumber+' '+id+' '+name,['I21','I02'],()=>{const b=C(r);mutate(b);assert.throws(()=>a.validate(b,100,false,r.roundNumber));});
 }
 U('generated valid '+r.roundNumber+' '+id,['I05','I12'],()=>{assert.equal(original.validateQuestion(q),true);assert.equal(q.problemNumber,(r.roundNumber-1)*100+i+1);assert.equal(original.getQuestionIdentity(q),q.identity);});
}}
for(let i=0;i<exams.length;i++){let e=exams[i];U('exam valid '+i,['I02','I21'],()=>assert.equal(a.validate(e,10,true).length,10));for(let j=0;j<3;j++)U('exam duplicate '+i+'/'+j,['I21'],()=>{const b=C(e);b.questions[b.questionOrder[j]]=C(b.questions[b.questionOrder[j+1]]);assert.throws(()=>a.validate(b,10,true));});}
for(let stage=1;stage<=5;stage++)for(let i=0;i<20;i++){
 S('actual stage'+stage+' generated #'+i+(i%2?' with force':' no misses'),['I05','I06',...(stage===1||i%2?['I07']:[]),...(i%2?['I08']:[]),stage===1?'I09':'I10','I11','I12','I13'],()=>{
  a.reset('practice-'+stage+'-'+i);assert.equal(a.stage(stage),true);a.prep(i);const id=a.open(i),q=a.state().materialQuestion,old=a.raw();
  if(i%2){assert.equal(a.judge('999999'),'incorrect');assert.equal(a.judge('999998'),'incorrect');assert.equal(a.state().forceTarget,3);let raw=a.raw();assert.equal(a.judge(q.answer),'pending');assert.equal(a.raw(),raw);}
  else if(stage===1){const before=a.raw();const trial=a.judge(q.answer);if(trial==='pending')assert.equal(a.raw(),before);else assert.equal(trial,'intermediate');}
  if(a.state().reachedStage<3&&(stage===1||i%2)){assert.equal(a.judge(third(q)),'intermediate');assert.equal(a.state().forceTarget,null);}
  if(stage>1&&i%2===0)assert.equal(a.state().normalHintState,'');
  assert.equal(a.judge(q.answer),'correct');assert.equal(a.status(id),i%2?'clear':'noMissClear');const d=a.load();assert.equal(d.practice.totalCorrect,1);assert.equal(d.practice.totalIncorrect,i%2?2:0);assert.equal(d.round.currentRound.progress[id].isCleared,true);assert.equal(d.round.currentRound.progress[id].notebookEntries.at(-1).correct,true);const saved=a.raw();assert.equal(a.restore(),true);assert.equal(a.raw(),saved);assert.equal(a.status(id),i%2?'clear':'noMissClear');assert.notEqual(a.raw(),old);
 });
}
for(let i=0;i<4;i++)for(const type of ['clear','timeUp','mistakeLimit','rowTimeoutLimit']){
 S('exam actual '+type+' seed'+i,['I15','I16','I18','I19','I20','I13'],()=>{
 a.reset('exam-'+i+'-'+type);assert.equal(a.stage(1),true);const practice=C(a.load().practice);assert.equal(a.startExam(),true);let keys=C(a.exam().questionIdentities);assert.deepEqual(C(a.points()),['LP 残り5','TP 残り2']);
 if(type==='clear'){for(let n=0;n<10;n++)a.judge(a.state().materialQuestion.answer);}
 else if(type==='timeUp'){a.advance(300000);}
 else if(type==='mistakeLimit'){for(let n=0;n<5;n++)a.judge('999999');}
 else{a.advance(30000);assert.equal(a.exam().rowTimeoutCount,1);assert.equal(a.exam().active,true);a.advance(30000)}
 const d=a.load(),h=d.exam.history;assert.equal(h.result,type);assert.equal(d.exam.summary.examCount,1);assert.deepEqual(C(h.questionIdentities),keys);assert.deepEqual(C(d.practice),practice);assert.equal(a.exam().finished,true);assert.equal(a.exam().active,false);assert.equal(h.questions.length,type==='clear'?10:1);
 if(type==='clear'){assert.equal(d.exam.summary.noMistakeClearCount,1);assert.equal(d.exam.summary.currentConsecutiveCorrectCount,10);assert.equal(h.questions[0].answers.at(-1).isCorrect,true)}
 if(type==='mistakeLimit'){assert.equal(h.incorrectCount,5);assert.deepEqual(C(a.points()),['LP 残り0','TP 残り2']);}if(type==='rowTimeoutLimit'){assert.equal(h.rowTimeoutCount,2);assert.deepEqual(C(a.points()),['LP 残り5','TP 残り0']);}if(type==='timeUp')assert.equal(d.exam.summary.timeUpCount,1);
 let rv=a.review();assert.equal(rv.aria,'true');assert.equal(rv.body,'自分の解き方を振り返ろう。');let prev=a.raw();assert.deepEqual(C(a.retryEntry()),{active:false,elapsed:'5:00',row:'30.0'});assert.equal(a.raw(),prev);
 assert.equal(a.startExam(),true);assert.notDeepEqual(C(a.exam().questionIdentities),keys);assert.equal(a.exam().index,0);
 });
}
for(let i=0;i<3;i++)S('exam interrupt with preserved previous history '+i,['I17','I18','I20'],()=>{a.reset('abort-'+i);a.stage(1);assert.equal(a.startExam(),true);a.advance(300000);const h=C(a.load().exam.history),base=C(a.load().exam.summary);assert.equal(a.startExam(),true);a.judge(a.state().materialQuestion.answer);a.abort();assert.deepEqual(C(a.load().exam.history),h);assert.equal(a.load().exam.summary.examCount,base.examCount);assert.equal(a.load().exam.summary.currentConsecutiveCorrectCount,0);assert.equal(a.exam().active,false);assert.equal(a.startExam(),true);assert.equal(a.exam().index,0)});
S('stage completion real saved record then stage2',['I11','I12','I13'],()=>{a.reset('stage-final');a.stage(1);a.prep(99);let id=a.open(99),q=a.state().materialQuestion;a.judge(third(q));a.judge(q.answer);assert.equal(a.perfect(),true);assert.equal(a.load().round.roundRecords[0].roundNumber,1);assert.ok(a.load().round.roundRecords[0].completedAt);assert.equal(a.stage(2),true);assert.equal(a.load().round.currentRound.questionOrder[0],'q101');assert.equal(a.load().round.roundRecords.length,1)});
S('corrupt persisted round must fail closed',['I13','I21'],()=>{a.reset();a.stage(1);a.corrupt();let before=a.raw();assert.equal(a.restore(),false);assert.equal(a.raw(),before);assert.match(a.failure(),/不完全/)});
const byKind={},byId={};for(const r of records){for(let [map,key] of [[byKind,r.kind],...r.ids.map(id=>[byId,id])]){map[key]??={count:0,passed:0};map[key].count++;map[key].passed+=r.pass?1:0;}}
const result={scope:'Actual extracted HTML generation validation, learning persistence, state transition, exam engine/interval callback/abort/review with in-memory LocalStorage, synthetic clock, mock DOM/UI, no live browser; separate from 9-4/5 fixture runs.',byKind,byId,total:records.length,passed:records.filter(x=>x.pass).length,records};
fs.writeFileSync(path.join(dir,'report/integration-state-results.json'),JSON.stringify(result,null,2));console.log(JSON.stringify({byKind,byId,total:result.total,passed:result.passed}));if(result.total!==result.passed)process.exitCode=1;
