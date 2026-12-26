'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'..'),read=n=>fs.readFileSync(path.join(root,'mathlab',n),'utf8'),html=read('mathlab.html');
const c={console};c.window=c;vm.createContext(c);vm.runInContext(read('mathlab_access.js'),c);vm.runInContext(read('mathlab_badges.js'),c);
function extract(name){const start=html.indexOf('function '+name+'(');assert(start>=0,name);const end=html.indexOf('\n}',start);assert(end>=0,name);return html.slice(start,end+2);}
vm.runInContext(`const QUESTIONS_PER_ROUND=100,PROBLEM_STATUS={UNTOUCHED:'untouched',ATTEMPTED:'attempted',CLEAR:'clear',NO_MISS_CLEAR:'noMissClear'};\n`+['isMaterialLatestNoMissClear','getRoundProblemStatus','isMaterialRoundAllPerfect','resolve112204ExamPhase','phaseBestTime'].map(extract).join('\n'),c);
const d0='2026-12-26T00:00:00.000Z',record={roundNumber:2,noMissClearCount:100,clearCount:0,completedAt:d0};
function fixture(stage,stars,records=[],completeDate=false){const questionOrder=Array.from({length:100},(_,i)=>'q'+(stage*100+i)),questions=Object.fromEntries(questionOrder.map(x=>[x,{}])),progress=Object.fromEntries(questionOrder.slice(0,stars).map(x=>[x,{isCleared:true,latestClearNoMiss:true,hasFirstAttemptMistake:false}]));return {round:{currentRound:{roundNumber:stage,questionOrder,questions,progress,...(completeDate?{completedAt:d0}:{})},roundRecords:records}};}
const cases=[
 ['stage1 0',fixture(1,0),'early'],['stage1 100',fixture(1,100),'early'],
 ['stage2 99 = 199',fixture(2,99),'early'],['stage2 99 with record',fixture(2,99,[record]),'early'],
 ['stage2 100 no completion evidence',fixture(2,100),'early'],['stage2 100 current complete date',fixture(2,100,[],true),'late'],
 ['stage2 100 official record',fixture(2,100,[record]),'late'],['stage3 no official record',fixture(3,0),'early'],
 ['stage3 official evidence',fixture(3,0,[record]),'late'],['stage4 official evidence',fixture(4,1,[record]),'late'],['stage5 official evidence',fixture(5,100,[record]),'late'],
 ['stage2 forged current date with 199',fixture(2,99,[],true),'early'],
 ['stage3 incomplete record',fixture(3,10,[{...record,noMissClearCount:98,clearCount:1}]),'early'],['stage3 retry completed record',fixture(3,10,[{...record,noMissClearCount:99,clearCount:1}]),'late'],
 ['stage3 missing record date',fixture(3,0,[{...record,completedAt:null}]),'early'],
 ['stage3 arbitrary saved flag',{...fixture(3,0),examPhase:'late',exam:{phase:'late'},badges:{mastery:{earnedAt:d0,starCount:500}}},'early'],
 ['invalid duplicate qid',(()=>{let d=fixture(2,100,[record]);d.round.currentRound.questionOrder[99]=d.round.currentRound.questionOrder[0];return d})(),'early'],
 ['invalid progress',(()=>{let d=fixture(3,0,[record]);d.round.currentRound.progress['q999']={isCleared:true,latestClearNoMiss:true};return d})(),'early'],
 ['invalid round',fixture(6,100,[record]),'early'],
 ['no round', {round:{currentRound:null,roundRecords:[record]}},'early']
];
const results=[];for(const [name,d,expected] of cases){const before=JSON.stringify(d),actual=c.resolve112204ExamPhase(d);assert.equal(actual,expected,name);assert.equal(JSON.stringify(d),before);results.push({name,expected,actual,pass:true});}
for(const [name,s,phase,expected] of [['old legacy only',{bestTime:100},'early',null],['early only',{bestTimeEarly:1234},'early',1234],['late absent',{bestTimeEarly:1234},'late',null],['late valid',{bestTimeEarly:1234,bestTimeLate:5678},'late',5678],['negative',{bestTimeLate:-1},'late',null],['string',{bestTimeEarly:'10'},'early',null],['zero elapsed',{bestTimeEarly:0},'early',0]]){const actual=c.phaseBestTime(s,phase);assert.equal(actual,expected,name);results.push({name,expected,actual,pass:true});}
const out=process.env.MATHLAB_ARTIFACT_DIR||'artifacts/112204-v4-state';fs.mkdirSync(out,{recursive:true});fs.writeFileSync(path.join(out,'exam-v4-state.json'),JSON.stringify({sourceSHA256:crypto.createHash('sha256').update(html).digest('hex'),results,total:results.length,passed:results.length},null,2));console.log('PASS state',results.length+'/'+results.length);
