const assert=require('node:assert/strict');require('../mathlab/mathlab_exam_badges.js');const E=global.MathLabExamBadges;
let count=0;function test(name,f){f();count++;console.log('PASS',name);}
const date='2026-12-26',make=(a,c,p,b=undefined)=>({exam:{summary:{examCount:a,clearCount:c,noMistakeClearCount:p}},...(b===undefined?{}:{examBadges:b})});
for(const [series,i] of ['attempt','clear','perfect'].map((k,i)=>[k,i]))for(const t of [10,50,100])for(const delta of [-1,0,1]){
 test(series+' '+(t+delta),()=>{const n=t+delta,args=i===0?[n,0,0]:i===1?[1000,n,0]:[1000,1000,n];const r=E.evaluate(make(...args),{now:date});const b=r.examBadges[series]['sigma'+([10,50,100].indexOf(t)+1)];assert.equal(b!==null,delta>=0);assert.equal(E.inspect(make(...args,r.examBadges)).series[series].levels.length,3);});
}
test('inspect only, no mutation or retroactive award',()=>{const d=make(100,100,100);const before=JSON.stringify(d),state=E.inspect(d);assert.equal(JSON.stringify(d),before);assert.equal(state.series.attempt.highest,null);assert.equal(state.series.attempt.next.remaining,0);});
test('all nine grants and initial date preservation',()=>{const d=make(100,100,100);const r=E.evaluate(d,{now:date});assert.equal(r.awards.length,9);const n=E.evaluate(make(101,101,101,r.examBadges),{now:'2026-12-27'});assert.equal(n.awards.length,0);assert.deepEqual(n.examBadges,r.examBadges);});
test('unknown entries and invalid root preserved',()=>{const raw={attempt:{sigma1:'bad',UNKNOWN:{data:'keep'}},clear:null,other:true};const d=make(100,100,100,raw),r=E.evaluate(d,{now:date});assert.equal(r.examBadges.attempt.sigma1,'bad');assert.deepEqual(r.examBadges.attempt.UNKNOWN,{data:'keep'});assert.equal(r.examBadges.clear,null);assert.equal(r.examBadges.other,true);assert.equal(r.awards.length,5);assert.equal(E.evaluate(make(100,100,100,7),{now:date}).examBadges,7);});
test('known but undated earned record',()=>{const state=E.inspect(make(0,0,0,{attempt:{sigma1:{earnedDate:null}}}));assert.equal(state.series.attempt.levels[0].earned,true);assert.equal(state.series.attempt.levels[0].earnedDate,null);});
test('invalid date not replaced',()=>{const r=E.evaluate(make(100,100,100,{attempt:{sigma1:{earnedDate:'2026-02-30'}}}),{now:date});assert.equal(r.examBadges.attempt.sigma1.earnedDate,'2026-02-30');assert.equal(r.awards.length,8);});
for(const invalid of [-1,1.5,"100",null,{},Number.MAX_SAFE_INTEGER+1]){
 test('invalid attempt '+JSON.stringify(invalid),()=>{const r=E.evaluate(make(invalid,100,100),{now:date});assert.equal(r.awards.length,6);assert.equal(r.examBadges.attempt.sigma1,null);assert.equal(E.inspect(make(invalid,100,100)).series.attempt.count,null);});
}
test('pair violation independent continuation',()=>{assert.deepEqual(E.evaluate(make(80,100,50),{now:date}).awards.map(x=>x.series),['perfect','perfect']);assert.deepEqual(E.evaluate(make(100,50,80),{now:date}).awards.map(x=>x.series),['attempt','attempt','attempt']);assert.equal(E.evaluate(make(10,20,30),{now:date}).awards.length,0);});
test('legacy field aliases',()=>{const d={exam:{summary:{attemptCount:50,clearCount:10,noMissClearCount:10}}};assert.equal(E.evaluate(d,{now:date}).awards.length,4);});
test('prior invalid series remain stopped in same completion',()=>{const r=E.evaluate(make(100,100,100),{now:date,previous:make(99,100,99)});assert.deepEqual(r.awards.map(x=>x.series),['perfect','perfect','perfect']);});
test('calendar dates and Japan local day',()=>{assert.equal(E.validDate('2024-02-29'),true);assert.equal(E.validDate('2026-02-29'),false);assert.equal(E.dateInJapan(new Date('2026-12-25T15:00:00Z')),date);});
console.log(count+'/'+count+' cases');
