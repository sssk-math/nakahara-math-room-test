'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const dir=path.resolve(__dirname,'..'),html=fs.readFileSync(path.join(dir,'mathlab/mathlab.html'),'utf8'),src=fs.readFileSync(path.join(dir,'mathlab/112204_mathlab.js'),'utf8');
const c={console,performance,crypto:require('node:crypto').webcrypto};c.window=c;vm.createContext(c);for(const f of ['mathlab_access.js','mathlab_badges.js'])vm.runInContext(fs.readFileSync(path.join(dir,'mathlab',f),'utf8'),c);vm.runInContext(src,c);
const original=c.MathLabMaterial,p=x=>JSON.parse(JSON.stringify(x));
const parts=[['hasStrictMaterialContract','\nlet materialConfig=null;'],['emptyLearningData','\n/* 先生用'],['validateGeneratedQuestions','\nfunction showGenerationFailure'],['ensureMaterialRoundSafely','\nfunction mathListToMaterialText'],['renderMaterialQuestion','\nfunction saveMaterialProgress'],['saveMaterialProgress','\nfunction startMaterialQuestion'],['startMaterialQuestion','\nfunction isMaterialRoundAllPerfect'],['isMaterialRoundAllPerfect','\nfunction updateSelectionStageNavigation'],['addCompletedRoundRecord','\nfunction getMaterialStoredStageCounts'],['examIsActive','\nfunction examShowResult'],['renderExamReviewQuestion','\nfunction exitExamReview'],['examShowAbortConfirmation','\n$(']];
const extracted=parts.map(([name,end])=>{const a=html.indexOf('function '+name+'('),b=html.indexOf(end,a);assert(a>=0&&b>a,name);return html.slice(a,b)}).join('\n');
const era=html.slice(html.indexOf('function resolve112204ExamPhase('),html.indexOf('function examIsActive('));
vm.runInContext(`
const ORIGINAL=window.MathLabMaterial;const APP_CONFIG={materialId:ORIGINAL.materialId};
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
globalThis.a={settings:examSettings,labels:()=>({question:$('practiceScreen').querySelector('.question-label').textContent,row:$('rowTimerDisplay').textContent,total:$('examElapsedDisplay').textContent}),setAdapter(adapter){materialConfig=adapter;window.MathLabMaterial=adapter;APP_CONFIG.materialId=adapter.materialId},restoreAdapter(){APP_CONFIG.materialId=ORIGINAL.materialId;materialConfig={...ORIGINAL,generateExam:x=>ORIGINAL.generateExam({...x,seed:seed+':'+(++examSeed)})};window.MathLabMaterial=ORIGINAL;},forceFailure(){materialConfig={...ORIGINAL,generateExam(){throw Error('injected shortage')}}},contract:()=>hasStrictMaterialContract(materialConfig),validate:validateGeneratedQuestions,reset(tag='x'){localStorage.clear();Object.assign(examRuntime,{active:false,finished:false,questions:null,questionIdentities:[],timerId:null,timerToken:0,index:0});interval=null;seed=tag;examSeed=0;now=1700000000000;failure=null;lastDialog=null;},stage(n){const d=loadLearningData();d.round.pendingRoundNumber=n;saveLearningData(d);return ensureMaterialRoundSafely()},load:loadLearningData,raw:()=>localStorage.getItem(MATERIAL_DATA_KEY),save:saveLearningData,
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


const a=c.a,records=[],C=p;
const third=q=>(q.sign<0?'-':'')+'('+q.num.join('*')+')/('+q.den.join('*')+')';
function test(id,label,f){try{f();records.push({id,label,pass:true});console.log('PASS',id,label)}catch(e){records.push({id,label,pass:false,error:String(e.stack||e)});console.error('FAIL',id,label,e.stack)}}
function setup(tag){a.restoreAdapter();a.reset(tag);assert.equal(a.stage(1),true);assert.equal(a.startExam(),true);assert.equal(a.exam().questions.questionOrder.length,6);assert.equal(new Set(a.exam().questionIdentities).size,6);assert.equal(a.exam().rowDeadline-a.exam().startedAt,45000);assert.equal(a.exam().deadline-a.exam().startedAt,300000);assert.deepEqual(C(a.points()),['LP 残り5','TP 残り2']);assert.deepEqual(C(a.labels()),{question:'第 1 問／全 6 問',row:'45.0',total:'5:00'});}
test('E01','6問・5分・45秒・LP5 TP2、開始前表示',()=>{a.restoreAdapter();a.reset('pre');assert.deepEqual(C(a.settings()),{questionCount:6,totalTimeSeconds:300,rowTimeSeconds:45,rowTimeoutLimit:2,rowTimeoutMode:'consecutive'});assert.deepEqual(C(a.retryEntry()),{active:false,elapsed:'5:00',row:'45.0'});assert.equal(a.labels().question,'第 - 問／全 6 問');setup('start');});
test('E02','誤答でLP減少・TP連続数と期限を維持',()=>{setup('wrong');a.advance(45000);assert.equal(a.exam().rowTimeoutCount,1);assert.equal(a.exam().rowTimeoutStreak,1);assert.deepEqual(C(a.points()),['LP 残り5','TP 残り1']);a.advance(10000);const d=a.exam().rowDeadline;a.judge('999999');assert.equal(a.exam().rowDeadline,d);assert.equal(a.exam().rowTimeoutStreak,1);assert.deepEqual(C(a.points()),['LP 残り4','TP 残り1']);});
test('E03','正しい途中式でTP復活、時間切れ累積保持、同問継続',()=>{setup('intermediate');a.advance(45000);a.advance(10000);const deadline=a.exam().rowDeadline;const q=a.state().materialQuestion;a.judge(third(q));assert.equal(a.exam().index,0);assert.equal(a.exam().rowTimeoutCount,1);assert.equal(a.exam().rowTimeoutStreak,0);assert.equal(a.exam().correctCount,0);assert.equal(a.exam().rowDeadline,deadline+10000);assert.deepEqual(C(a.points()),['LP 残り5','TP 残り2']);a.advance(45000);assert.equal(a.exam().rowTimeoutCount,2);assert.equal(a.exam().rowTimeoutStreak,1);assert.equal(a.exam().active,true);});
test('E04','正しい最終解答でTP復活・次問、連続2回終了し累積3保存',()=>{setup('final');const keys=C(a.exam().questionIdentities);a.advance(45000);a.judge(a.state().materialQuestion.answer);assert.equal(a.exam().index,1);assert.equal(a.exam().rowTimeoutStreak,0);assert.equal(a.exam().rowTimeoutCount,1);assert.equal(a.labels().question,'第 2 問／全 6 問');a.advance(45000);assert.equal(a.exam().active,true);a.advance(45000);const d=a.load();assert.equal(d.exam.history.result,'rowTimeoutLimit');assert.equal(d.exam.history.rowTimeoutCount,3);assert.equal(d.exam.history.questions.length,2);assert.deepEqual(C(d.exam.history.questionIdentities),keys);assert.equal(d.exam.summary.examCount,1);assert.equal(d.exam.summary.averageCorrectCount,1);assert.deepEqual(C(a.points()),['LP 残り5','TP 残り0']);});
test('E05','6問ノーミスクリア・履歴6・平均6・演習保持',()=>{setup('clear');const prac=C(a.load().practice);const keys=C(a.exam().questionIdentities);for(let i=0;i<6;i++)a.judge(a.state().materialQuestion.answer);const d=a.load();assert.equal(d.exam.history.result,'clear');assert.equal(d.exam.history.questions.length,6);assert.deepEqual(C(d.exam.history.questionIdentities),keys);assert.equal(d.exam.summary.noMistakeClearCount,1);assert.equal(d.exam.summary.averageCorrectCount,6);assert.deepEqual(C(d.practice),prac);assert.deepEqual(C(a.retryEntry()),{active:false,elapsed:'5:00',row:'45.0'});assert.equal(a.startExam(),true);assert.notDeepEqual(C(a.exam().questionIdentities),keys);});
test('E06','LP5回・全体時間切れは各1回記録',()=>{setup('life');for(let i=0;i<5;i++)a.judge('999999');assert.equal(a.load().exam.history.result,'mistakeLimit');assert.equal(a.load().exam.history.incorrectCount,5);assert.equal(a.load().exam.history.questionIdentities.length,6);setup('total');a.advance(300000);assert.equal(a.load().exam.history.result,'timeUp');assert.equal(a.load().exam.history.questionIdentities.length,6);});
test('E07','中断・生成失敗で旧結果保護、設定値で開始前復帰',()=>{setup('old');a.advance(300000);const old=C(a.load().exam);assert.equal(a.startExam(),true);a.abort();assert.deepEqual(C(a.load().exam.history),old.history);assert.equal(a.load().exam.lastUpdated,old.lastUpdated);assert.equal(a.load().exam.summary.examCount,old.summary.examCount);const before=a.raw();a.forceFailure();assert.equal(a.startExam(),false);assert.equal(a.raw(),before);assert.equal(a.exam().active,false);assert.match(a.failure(),/injected shortage/);assert.deepEqual(C(a.labels()),{question:'第 - 問／全 6 問',row:'45.0',total:'5:00'});});
test('E08','既存112101は10問30秒、正答しても累積TPを維持',()=>{const w={window:{},Math,crypto:require('node:crypto').webcrypto};vm.runInNewContext(fs.readFileSync(path.join(dir,'mathlab/112101_mathlab.js'),'utf8'),w);a.reset('legacy');a.setAdapter(w.window.MathLabMaterial);assert.deepEqual(C(a.settings()),{questionCount:10,totalTimeSeconds:300,rowTimeSeconds:30,rowTimeoutLimit:2,rowTimeoutMode:'cumulative'});assert.equal(a.startExam(),true);assert.equal(a.exam().questions.questionOrder.length,10);a.advance(30000);a.judge(String(a.state().materialQuestion.answer));assert.equal(a.exam().index,1);assert.deepEqual(C(a.points()),['LP 残り5','TP 残り1']);a.advance(30000);assert.equal(a.load().exam.history.result,'rowTimeoutLimit');assert.equal(a.load().exam.history.rowTimeoutCount,2);assert.equal(a.load().exam.history.questionIdentities.length,10);});
// Execute actual examFinish via the real shared judge with exact mock clock
// values.  Each branch below independently checks the phase record and the
// display-facing new-record flag, without relying on rounded wall time.
const completedRecord=n=>({roundNumber:n,noMissClearCount:100,clearCount:0,completedAt:'2026-12-26T00:00:00.000Z'});
function phaseSetup(phase,summary){
 a.restoreAdapter();a.reset('record-'+phase);assert(a.stage(phase==='late'?3:1));
 const d=a.load();if(phase==='late')d.round.roundRecords=[completedRecord(1),completedRecord(2)];Object.assign(d.exam.summary,summary);a.save(d);
 assert(a.startExam());assert.equal(a.exam().examPhase,phase);
}
function actualClearAt(ms){a.advance(ms);const n=a.exam().questions.questionOrder.length;for(let i=0;i<n;i++)a.judge(String(a.state().materialQuestion.answer));assert.equal(a.load().exam.history.result,'clear');return {summary:a.load().exam.summary,stats:a.dialog().stats};}
for(const phase of ['early','late'])for(const [tag,prior,elapsed,wanted,newStreak] of [
 ['first',null,12345,true,true],
 ['update',12400,12399,true,false],
 ['same-displayed-tenth',12399,12301,false,false],
 ['not-update',12300,12400,false,false],
])test('NR-'+phase+'-'+tag,'phase best + common streak NEW RECORD exact tenth',()=>{
 const field=phase==='late'?'bestTimeLate':'bestTimeEarly',other=phase==='late'?'bestTimeEarly':'bestTimeLate';
 phaseSetup(phase,{bestTime:1,[field]:prior,[other]:1,consecutiveCorrectRecord:newStreak?0:1000});
 const {summary,stats}=actualClearAt(elapsed);assert.equal(stats.elapsedTime,elapsed);assert.equal(stats.newBestTime,wanted);assert.equal(stats.newStreak,newStreak);
 assert.equal(summary[field],prior==null?elapsed:Math.min(prior,elapsed));assert.equal(summary[other],1);assert.equal(summary.bestTime,1);
 assert.equal(summary.consecutiveCorrectRecord,newStreak?6:1000);
});
test('NR-timeout','uncleared result cannot tag best time; common streak can still be new',()=>{
 phaseSetup('late',{bestTime:1,bestTimeEarly:1,bestTimeLate:null,consecutiveCorrectRecord:0});a.advance(1000);a.judge(String(a.state().materialQuestion.answer));a.advance(300000);
 const h=a.load().exam.history,stats=a.dialog().stats;assert.equal(h.result,'timeUp');assert.equal(stats.newBestTime,false);assert.equal(stats.newStreak,true);assert.equal(a.load().exam.summary.bestTimeLate,null);
});
test('NR-abort','abort cannot create new record or modify completed history',()=>{
 phaseSetup('early',{bestTime:1,bestTimeEarly:1234,bestTimeLate:5678,consecutiveCorrectRecord:3});const before=C(a.load().exam);a.abort();const after=C(a.load().exam);assert.equal(after.summary.bestTimeEarly,before.summary.bestTimeEarly);assert.equal(after.summary.bestTimeLate,before.summary.bestTimeLate);assert.equal(after.summary.consecutiveCorrectRecord,before.summary.consecutiveCorrectRecord);assert.deepEqual(after.history,before.history);assert.equal(after.summary.examCount,before.summary.examCount);
});
for(const id of ['112101','112102','112103','112201','112202','112203'])test('NR-other-'+id,'other existing material single best time exact tenth and no extra phase fields',()=>{
 const w={window:{},Math,crypto:require('node:crypto').webcrypto};vm.runInNewContext(fs.readFileSync(path.join(dir,'mathlab/'+id+'_mathlab.js'),'utf8'),w);
 for(const [old,elapsed,wanted] of [[null,12345,true],[12400,12399,true],[12399,12301,false],[12300,12400,false]]){
  a.reset('nr-'+id+'-'+elapsed);a.setAdapter(w.window.MathLabMaterial);const d=a.load();Object.assign(d.exam.summary,{bestTime:old,consecutiveCorrectRecord:1000});a.save(d);assert(a.startExam());assert.equal(a.exam().examPhase,null);
  const {summary,stats}=actualClearAt(elapsed);assert.equal(stats.newBestTime,wanted);assert.equal(stats.newStreak,false);assert.equal(summary.bestTime,old==null?elapsed:Math.min(old,elapsed));assert.equal(Object.hasOwn(summary,'bestTimeEarly'),false);assert.equal(Object.hasOwn(summary,'bestTimeLate'),false);
 }
});
const out=process.env.MATHLAB_ARTIFACT_DIR||path.join(dir,'report');fs.mkdirSync(out,{recursive:true});fs.writeFileSync(path.join(out,'exam-v4-common-state.json'),JSON.stringify({scope:'Actual common HTML functions extracted; generated real questions; mock UI/clock/storage. Not real browser.',passed:records.filter(r=>r.pass).length,total:records.length,records},null,2));console.log('EXAM V4 COMMON STATE',records.filter(r=>r.pass).length,'/',records.length);if(records.some(r=>!r.pass))process.exitCode=1;
