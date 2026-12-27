'use strict';
// Independent reference model of common 5.4/7.2: deliberately does not import
// implementation helpers, use derived result codes, or know UI implementation.
const assert=require('node:assert/strict');
const {test}=require('node:test');
const R=require('../mathlab/mathlab_exam_runtime.js');
function prng(seed){let a=seed>>>0;return n=>{a=(Math.imul(1664525,a)+1013904223)>>>0;return a%n}}
const rows=[[20,10],[30,8],[45,6]];
const stats={scenarios:0,events:0,terminal:{},stale:0};
for(const [rowSeconds,count] of rows){
 test('independent 64 deterministic mixed event traces, row '+rowSeconds+'s',()=>{
  for(let s=0;s<64;s++){
   const pick=prng(1337+s*31+rowSeconds*101);let clock=1000;
   const runtime=R.create({now:()=>clock});
   const config={phases:['early','late'],questionCount:count,rowTimeSeconds:rowSeconds,totalTimeSeconds:300,lpLimit:5,tpLimit:3,rowTimeoutMode:'cumulative',transitions:[{phase:'late',completedStage:2,cumulativeStars:200}]};
   runtime.begin({phase:'early',examConfig:config,streaks:{phase:{current:3,max:6},material:{current:8,max:10}}});
   const token=runtime.snapshot().token;
   runtime.generationSucceeded(token);clock+=pick(100000);runtime.firstRendered(token);
   let model={lp:5,tp:3,correct:0,incorrect:0,timedout:0,clean:0,rowEpoch:1,idx:0,phaseStreak:3,phaseMax:6,materialStreak:8,materialMax:10,hadMistake:false,rowAt:clock+rowSeconds*1000,end:clock+300000,terminal:null};
   const breakStreak=()=>{model.phaseStreak=0;model.materialStreak=0};
   const reset=()=>{model.rowEpoch++;model.rowAt=clock+rowSeconds*1000};
   const compare=()=>{
    const a=runtime.snapshot();
    const fields={lp:a.lp,tp:a.tp,correct:a.correctCount,incorrect:a.incorrectCount,timedout:a.rowTimeoutCount,clean:a.noMistakeQuestionCount,idx:a.index,rowEpoch:a.rowEpoch,rowAt:a.rowDeadline,end:a.deadline,phaseStreak:a.streaks.phase.current,phaseMax:a.streaks.phase.max,materialStreak:a.streaks.material.current,materialMax:a.streaks.material.max,terminal:a.terminal?.reason??null};
    for(const [k,v] of Object.entries(fields))assert.equal(v,model[k],`trace ${s}, ${k} at ${clock}`);
   };
   const choices=['tick','correct','intermediate','incorrect','pending','ignored'];
   for(let i=0;i<128&&!model.terminal;i++){
    const rowGap=Math.max(0,model.rowAt-clock),totalGap=Math.max(0,model.end-clock);
    const delays=[0,1,Math.max(0,rowGap-1),rowGap,rowGap+1,pick(5000),Math.max(0,totalGap-1),totalGap];
    const how=pick(10),family=s%4;
    clock+=family===1||family===2?pick(500):family===3?((i%5===4)?rowGap:pick(1500)):(how<6?delays[pick(6)]:how===6?delays[6]:how===7?delays[7]:pick(2000));
    const type=family===1?'correct':family===2?(i%3===2?'pending':'incorrect'):choices[pick(choices.length)],epoch=model.rowEpoch;
    const opts={token,rowEpoch:epoch,at:clock,input:'fixture'};
    if(type==='tick')runtime.tick(opts);else runtime.judge({...opts,verdict:type});
    if(clock>=model.end){model.terminal='timeUp';breakStreak()}
    else if(clock>=model.rowAt){model.tp--;model.timedout++;model.hadMistake=true;breakStreak();if(!model.tp){model.rowEpoch++;model.terminal='rowTimeoutLimit'}else reset()}
    else if(type==='intermediate')reset()
    else if(type==='incorrect'){model.lp--;model.incorrect++;model.hadMistake=true;breakStreak();if(!model.lp)model.terminal='mistakeLimit'}
    else if(type==='correct'){model.correct++;if(!model.hadMistake)model.clean++;model.phaseStreak++;model.materialStreak++;model.phaseMax=Math.max(model.phaseMax,model.phaseStreak);model.materialMax=Math.max(model.materialMax,model.materialStreak);if(model.correct===count)model.terminal='clear';else{model.idx++;model.hadMistake=false;reset()}}
    compare();stats.events++;
    if(!model.terminal&&epoch!==model.rowEpoch){
     const snapshot=runtime.snapshot();runtime.tick({token,rowEpoch:epoch,at:clock});assert.deepEqual(runtime.snapshot(),snapshot,'stale row callback must be inert');stats.stale++;
    }
   }
   assert.ok(model.terminal,'trace did not terminate');
   const terminal=runtime.snapshot();
   runtime.judge({token,rowEpoch:model.rowEpoch,at:clock,verdict:'incorrect'});
   assert.deepEqual(runtime.snapshot(),terminal,'terminal rejects more input');
   runtime.completeEnd(token);runtime.returnBefore(token);
   runtime.begin({phase:'early',examConfig:config});
   const newState=runtime.snapshot();
   runtime.tick({token,rowEpoch:model.rowEpoch,at:clock+900000});
   assert.deepEqual(runtime.snapshot(),newState,'old token cannot mutate new session');
   stats.scenarios++;stats.terminal[model.terminal]=(stats.terminal[model.terminal]||0)+1;
  }
 });
}
test('trace statistics',()=>{assert.equal(stats.scenarios,192);for(const code of ['clear','timeUp','mistakeLimit','rowTimeoutLimit'])assert.ok(stats.terminal[code]>0,code);console.log('ORACLE_STATS',JSON.stringify(stats))});
