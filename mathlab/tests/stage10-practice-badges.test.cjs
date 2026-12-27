'use strict';
const test=require('node:test'),assert=require('node:assert/strict');
global.window=global;
require('../mathlab_access.js');
const B=require('../mathlab_badges.js');
const date='2026-12-28T08:00:00+09:00';
function record(stage=1,stars=0,{firstMistakes=0,missClear=0}={}){
 const ids=Array.from({length:100},(_,i)=>'q'+i),questions=Object.fromEntries(ids.map(id=>[id,{}])),progress={};
 for(let i=0;i<stars+missClear;i++)progress[ids[i]]={isCleared:true,latestClearNoMiss:i<stars,hasFirstAttemptMistake:i<firstMistakes||i>=stars};
 return {schemaVersion:2,practice:{resetEpoch:'a'.repeat(32)},round:{roundRecords:Array.from({length:stage-1},(_,i)=>({roundNumber:i+1,noMissClearCount:85,clearCount:15,completedAt:date})),currentRound:{roundNumber:stage,questionOrder:ids,questions,progress}},badges:B.emptyBadges()};
}
const update=(d,S,previous,now=date)=>B.evaluate(d,S,{mode:'progress',previousStarCount:previous,now});
for(let S=1;S<=5;S++)test('S'+S+' exact thresholds',()=>{
 assert.deepEqual(B.thresholdsFor(S),{learning:100*S,proficiency:100*S+(500-100*S)/2,mastery:500});
 const d=record(S,100);const a=update(d,S,100*S-1);
 assert.equal(a.notification,S===5?'mastery':'learning');assert.deepEqual(a.earned,S===5?['learning','proficiency','mastery']:['learning']);
 assert.equal(a.badges.learning.starCount,100*S);assert.equal(a.badges.learning.earnedAt,date);assert.equal(a.changed,true);assert.equal(a.writable,true);
});
test('S0 and invalid metadata cannot award; valid earned preserved',()=>{
 const d=record(5,100);d.badges.mastery={earnedAt:date,starCount:500};
 for(const S of [0,-1,6,1.5,'2',null,undefined]){const a=update(d,S,499);assert.equal(a.eligible,false);assert.equal(a.changed,false);assert.equal(a.highest,'mastery');assert.equal(a.notification,null);}
});
test('latest stars include retries with first-attempt mistakes; missed clears excluded',()=>{
 const d=record(3,60,{firstMistakes:20,missClear:15});assert.equal(B.inspect(d,1).starCount,260);
});
test('formal prior proof, no fabricated 100 from advancing stage',()=>{
 const d=record(3,100);d.round.roundRecords.pop();assert.equal(B.inspect(d,1).valid,false);assert.equal(update(d,1,299).changed,false);
});
test('duplicate record proof and future record prohibited',()=>{
 const d=record(2,99);d.round.roundRecords.push({...d.round.roundRecords[0]});assert.equal(B.inspect(d,1).valid,false);
 d.round.roundRecords=[{roundNumber:3,noMissClearCount:100,clearCount:0,completedAt:date}];assert.equal(B.inspect(d,1).valid,false);
});
test('entry retrospective awards unknown and no notification; read-only inspect does not award',()=>{
 const d=record(4,50);const old=JSON.stringify(d);assert.equal(B.inspect(d,2).highest,null);const a=B.evaluate(d,2);assert.deepEqual(a.earned,['learning','proficiency']);assert.equal(a.notification,null);assert.equal(a.changed,true);assert.deepEqual(a.badges.proficiency,{earnedAt:null,starCount:null});assert.equal(JSON.stringify(d),old);
});
test('valid earned never revoked on decreasing stars/change S',()=>{
 const d=record(1,0);d.badges.learning={earnedAt:date,starCount:100};d.badges.proficiency={earnedAt:null,starCount:null};const a=B.evaluate(d,4);
 assert.deepEqual(a.badges,d.badges);assert.equal(a.changed,false);
});
test('upper award implies lower awards; history-only correction not new notification',()=>{
 const d=record(1,0);d.badges.mastery={earnedAt:date,starCount:500};const a=B.evaluate(d,3);assert.deepEqual(a.badges.learning,{earnedAt:null,starCount:null});assert.deepEqual(a.badges.proficiency,{earnedAt:null,starCount:null});assert.deepEqual(a.earned,[]);assert.equal(a.changed,true);assert.equal(a.notification,null);
});
test('no new award when progress not increasing or time invalid',()=>{
 const d=record(1,100);for(const [previous,now] of [[100,date],[101,date],[null,date],[99,'2026-02-30T08:00:00Z'],[99,'2026-12-28T24:00:00Z'],[99,'2026-12-28T00:00:00+24:00'],[99,'0000-01-01T00:00:00Z']])assert.equal(update(d,1,previous,now).changed,false);
});
test('legacy no write even with valid old earned; unknown schema blocked',()=>{
 const d=record(5,100);delete d.schemaVersion;d.badges.learning={earnedAt:date,starCount:100};assert.equal(B.inspect(d,1).highest,'learning');assert.equal(B.evaluate(d,1).changed,false);
 d.schemaVersion=999;assert.equal(B.inspect(d,1).starCount,null);assert.equal(B.evaluate(d,1).changed,false);assert.equal(B.inspect(d,1).highest,'learning');
});
test('bad badge region invalid or missing; other valid history not lost',()=>{
 for(const invalid of [false,{}, {earnedAt:'2026-02-31T00:00:00Z',starCount:100},{earnedAt:date,starCount:0},{earnedAt:date,starCount:'500'}]){
  const d=record(5,100);d.badges.learning=invalid;d.badges.proficiency={earnedAt:date,starCount:300};const raw=JSON.stringify(d),a=B.evaluate(d,1);assert.equal(a.changed,false);assert.equal(a.writable,false);assert.equal(a.highest,'proficiency');assert.deepEqual(a.badges.proficiency,d.badges.proficiency);assert.equal(JSON.stringify(d),raw);
 }
});
test('unknown keys preserved by read-only computation and no spurious changed',()=>{
 const d=record(1,100);d.badges.learning={earnedAt:date,starCount:100,future:'x'};d.badges.extra={unknown:true};const raw=JSON.stringify(d);const a=B.evaluate(d,1);assert.equal(a.changed,false);assert.equal(JSON.stringify(d),raw);
});
test('S2 proficiency threshold 350, one highest notification',()=>{
 const d=record(4,50);d.badges.learning={earnedAt:date,starCount:200};const a=update(d,2,349);assert.equal(a.notification,'proficiency');assert.deepEqual(a.earned,['proficiency']);assert.equal(a.nextGoal.remaining,150);
});
test('threshold below, zero progress, and future stages count zero',()=>{
 const d=record(1,99);assert.equal(B.evaluate(d,1).changed,false);assert.equal(B.inspect(null,1).starCount,0);assert.equal(B.inspect(d,1).starCount,99);
});
test('invalid progress cannot award (outside schedule, impossible uncleared star)',()=>{
 const a=record(1,100);a.round.currentRound.progress.foreign={isCleared:true,latestClearNoMiss:true,hasFirstAttemptMistake:false};assert.equal(B.evaluate(a,1).changed,false);
 delete a.round.currentRound.progress.foreign;a.round.currentRound.progress.q0.isCleared=false;assert.equal(B.evaluate(a,1).changed,false);
});
test('unknown malformed values distinguished from known null; valid upper proves lower',()=>{
 const d=record(1,0);d.badges.learning={earnedAt:'bogus',starCount:100};delete d.badges.proficiency;
 let a=B.inspect(d,1);assert.deepEqual(a.known,{learning:false,proficiency:false,mastery:true});assert.equal(a.nextGoal,null);
 d.badges.mastery={earnedAt:date,starCount:500};a=B.inspect(d,1);assert.deepEqual(a.known,{learning:true,proficiency:true,mastery:true});assert.deepEqual(a.badges.learning,{earnedAt:null,starCount:null});
 assert.deepEqual(B.inspect(null,1).known,{learning:true,proficiency:true,mastery:true});
});
