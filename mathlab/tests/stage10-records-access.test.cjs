const test=require('node:test'),assert=require('node:assert/strict');
globalThis.window=globalThis;
require('../mathlab_access.js');
const A=globalThis.MathLabAccess;
const ids=['112101','112102','112103','112104','112201','112202','112203','112204'];
const date='2026-12-28T00:00:00.000+09:00';
function fixture(){const questionOrder=Array.from({length:100},(_,i)=>'q'+i);
 return {schemaVersion:2,round:{currentRound:{roundNumber:2,questionOrder,questions:Object.fromEntries(questionOrder.map(k=>[k,{}])),progress:Object.fromEntries(questionOrder.map((k,i)=>[k,{isCleared:i<100,latestClearNoMiss:i<80,hasFirstAttemptMistake:i>=60}]))},roundRecords:[{roundNumber:1,noMissClearCount:100,clearCount:0,completedAt:date}]}};
}
test('version 2 stage counts are 100 only with formal evidence; current latest stars win',()=>{const d=fixture();assert.equal(A.stageCounts(d,1).starCount,100);assert.deepEqual([A.stageCounts(d,2).starCount,A.stageCounts(d,2).clearCount],[80,100]);assert.equal(A.stageCounts(d,3).starCount,0);});
for(const [name,mutate] of [
 ['missing',d=>d.round.roundRecords=[]],['invalid date',d=>d.round.roundRecords[0].completedAt='2026-02-30T00:00:00Z'],['incomplete',d=>d.round.roundRecords[0].noMissClearCount=99],['duplicated',d=>d.round.roundRecords.push({...d.round.roundRecords[0]})],['wrong stage',d=>d.round.roundRecords[0].roundNumber=2],['unknown schema',d=>d.schemaVersion=3]
])test('past stage invalid '+name+' is never inferred',()=>{const d=fixture();mutate(d);assert.throws(()=>A.stageCounts(d,1),/正式完了/);});
test('all 8 material IDs independent access contract, missing evidence blocks direct entry',async()=>{for(const id of ids){const target=id==='112101'?'112102':'112101';const d=fixture();const loader=async x=>({materialId:x,learningStageEnd:2,learningClearRate:.8,prerequisiteMaterials:x===id?[target]:[]});const storage={getItem:k=>k==='mathlab_number'?'1234':k==='mathlab_test_'+target?JSON.stringify(d):null};assert.equal((await A.evaluate(id,{storage,loader})).allowed,true);d.round.roundRecords=[];const result=await A.evaluate(id,{storage,loader});assert.equal(result.allowed,false);assert.equal(result.reason,'error');}});
test('legacy data is not silently converted; prior read contract unchanged',()=>{const d=fixture();delete d.schemaVersion;d.round.roundRecords=[];assert.equal(A.stageCounts(d,1).starCount,100);assert.equal('schemaVersion' in d,false);});
test('V2 malformed progress cannot unlock even when prior formal record exists',()=>{for(const m of [d=>d.round.currentRound.progress.q0.isCleared='true',d=>d.round.currentRound.progress.q0.hasFirstAttemptMistake=null,d=>d.round.currentRound.progress.q0.latestClearNoMiss='true',d=>{d.round.currentRound.progress.q0.isCleared=false;},d=>d.round.currentRound.progress.other={isCleared:true,hasFirstAttemptMistake:false}]){const d=fixture();m(d);assert.throws(()=>A.stageCounts(d,1),/不正/);}});
