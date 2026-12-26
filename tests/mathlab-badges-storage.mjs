import fs from 'node:fs';import vm from 'node:vm';import assert from 'node:assert/strict';import path from 'node:path';import {fileURLToPath} from 'node:url';
const __dirname=path.dirname(fileURLToPath(import.meta.url));
const root=path.resolve(__dirname,'../mathlab'),html=fs.readFileSync(path.join(root,'mathlab.html'),'utf8');
const cut=(a,b)=>{const i=html.indexOf(a),j=html.indexOf(b,i+1);assert(i>=0&&j>i,a);return html.slice(i,j)};
const c={console};c.window=c;vm.createContext(c);
for(const f of ['mathlab_access.js','mathlab_badges.js','mathlab_exam_badges.js','112101_mathlab.js'])vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),c);
const scripts=[
cut('function emptyLearningData()','/* 先生用'),
cut('function isUsableMaterialRound(','function ensureMaterialRound('),
''
];
const a=html.indexOf('function isMaterialLatestNoMissClear('),b=html.indexOf('function getRoundProblemStatus(',a);const finish=html.indexOf('\n}',b)+2;scripts[2]=html.slice(a,finish);
scripts.push(cut('let pendingBadgeAward=null;','function materialJudgeContext('),cut('function isMaterialRoundAllPerfect(','function createMaterialPastStageRound('),cut('function addCompletedRoundRecord(','function getMaterialStoredStageCounts('));
vm.runInContext(`
const MATERIAL_DATA_KEY='mathlab_test_112101',QUESTIONS_PER_ROUND=100;
const PROBLEM_STATUS={UNTOUCHED:'untouched',ATTEMPTED:'attempted',CLEAR:'clear',NO_MISS_CLEAR:'noMissClear'};
const materialConfig=window.MathLabMaterial;
const getMaterialAdapter=()=>materialConfig;
let stored=null,readFail=false,writeFail=false,warnings=0;
const localStorage={getItem:k=>{if(readFail)throw Error('read');return stored},setItem:(k,v)=>{if(writeFail)throw Error('quota');stored=v}};
let materialQuestionId=null,materialRetryingClear=false,materialIncorrectCount=0,derivationNotebookEntries=[];
${scripts.join('\n')}
showLearningSaveFailure=()=>warnings++;
globalThis.t={load:loadLearningData,save:saveLearningData,raw:()=>stored,set:x=>{stored=x},readFail:x=>readFail=x,writeFail:x=>writeFail=x,warnings:()=>warnings,entry:reconcileMaterialBadgesOnEntry,progress(id){materialQuestionId=id;return saveMaterialProgress(true)},award:()=>pendingBadgeAward};
`,c);
const t=c.t,clean=x=>JSON.parse(JSON.stringify(x)),old=c.MathLabMaterial.generateRound({roundNumber:2});
const round=clean(old);round.progress={};round.questionOrder.slice(0,99).forEach(id=>round.progress[id]={isCleared:true,latestClearNoMiss:true,hasFirstAttemptMistake:false});round.currentQuestionIndex=99;round.noMissClearCount=99;round.clearCount=0;
const base={practice:{problems:{},totalCorrect:99,totalIncorrect:0,lastUpdated:null},round:{currentRound:round,roundRecords:[{roundNumber:1,noMissClearCount:100,clearCount:0,completedAt:'2026-01-01T00:00:00.000Z'}],lastUpdated:null},exam:{history:{marker:'keep'},summary:{examCount:1},lastUpdated:null}};
let pass=0;
function test(n,f){f();pass++;console.log('PASS',n)}
test('malformed original protected',()=>{t.set('{bad');let d=t.load();assert.equal(t.save(d),false);assert.equal(t.raw(),'{bad');assert.equal(t.entry(),false);assert.equal(t.raw(),'{bad')});
test('transient read failure provenance protects original',()=>{let raw=JSON.stringify(base);t.set(raw);t.readFail(true);let d=t.load();t.readFail(false);assert.equal(t.save(d),false);assert.equal(t.raw(),raw)});
test('entry absent award adds empty fields, preserves existing data',()=>{t.set(JSON.stringify(base));assert.equal(t.entry(),true);const d=JSON.parse(t.raw());assert.deepEqual({...d,badges:undefined},{...base,badges:undefined});assert.equal(d.badges.learning,null)});
test('write failure leaves original raw, no award',()=>{const raw=t.raw();t.writeFail(true);assert.equal(t.progress(round.questionOrder[99]),false);assert.equal(t.raw(),raw);assert.equal(t.award(),null);t.writeFail(false)});
test('200th star + completion + award single save',()=>{assert.equal(t.progress(round.questionOrder[99]),true);const d=JSON.parse(t.raw());assert.equal(d.badges.learning.starCount,200);assert.ok(d.badges.learning.earnedAt);assert.equal(d.round.roundRecords.length,2);assert.equal(d.round.currentRound.progress[round.questionOrder[99]].latestClearNoMiss,true);assert.equal(t.award().notification,'learning');assert.equal(t.award().completedStage,2);assert.equal(d.exam.history.marker,'keep')});
test('duplicate correct preserves initial badge date',()=>{const first=JSON.parse(t.raw()).badges.learning;assert.equal(t.progress(round.questionOrder[99]),true);assert.deepEqual(JSON.parse(t.raw()).badges.learning,first);assert.equal(t.award(),null)});
test('entry retrospective silent, unknown date & count',()=>{const r=clean(c.MathLabMaterial.generateRound({roundNumber:5}));r.progress={};t.set(JSON.stringify({...base,round:{...base.round,currentRound:r}}));assert.equal(t.entry(),true);const b=JSON.parse(t.raw()).badges;assert.deepEqual(b.learning,{earnedAt:null,starCount:null});assert.deepEqual(b.proficiency,{earnedAt:null,starCount:null});assert.equal(b.mastery,null);});
test('unknown fields and stale snapshots protected',()=>{let raw=JSON.stringify({...base,unknown:'retain'});t.set(raw);const before=t.load();const next={...JSON.parse(raw),badges:{learning:{earnedAt:null,starCount:null},proficiency:null,mastery:null}};t.set(JSON.stringify(next));assert.equal(t.save(before),false);assert.equal(JSON.parse(t.raw()).badges.learning.earnedAt,null);const fresh=t.load();fresh.practice.totalCorrect++;assert.equal(t.save(fresh),true);assert.equal(JSON.parse(t.raw()).unknown,'retain');});
test('raw earned history wins over stale untracked badge object',()=>{const d=t.load();d.badges={learning:null,proficiency:null,mastery:null};assert.equal(t.save(d),true);assert.deepEqual(JSON.parse(t.raw()).badges.learning,{earnedAt:null,starCount:null});});
test('explicit practice reset flag removes badge',()=>{const d=t.load();d.badges={learning:null,proficiency:null,mastery:null};assert.equal(t.save(d,{resetBadges:true}),true);assert.deepEqual(JSON.parse(t.raw()).badges,{learning:null,proficiency:null,mastery:null});});
test('incompatible generation record remains byte-identical and no award',()=>{const r={...round,generationVersion:999};const original=JSON.stringify({...base,round:{...base.round,currentRound:r}});t.set(original);assert.equal(t.entry(),true);assert.equal(t.raw(),original);assert.equal(JSON.parse(t.raw()).badges,undefined);});
test('malformed existing round left unchanged by retrospective reconciliation',()=>{const original=JSON.stringify({...base,round:{...base.round,currentRound:{}}});t.set(original);assert.equal(t.entry(),true);assert.equal(t.raw(),original);});
const result={total:12,pass,fail:12-pass,warnings:t.warnings()};if(process.env.MATHLAB_ARTIFACT_DIR){fs.mkdirSync(process.env.MATHLAB_ARTIFACT_DIR,{recursive:true});fs.writeFileSync(path.join(process.env.MATHLAB_ARTIFACT_DIR,'mathlab-badges-storage.json'),JSON.stringify(result,null,2));}console.log('TOTAL',pass,'/',12,'warnings',t.warnings());
