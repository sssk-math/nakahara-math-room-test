/* Successor of v3 directed history + independent legacy-ten malformed checks.
   Both phases; real generators; deterministic repetition and no prior overlap.
   Old v2 source is supplied by workflow from the pinned approved baseline. */
'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm'),crypto=require('crypto'),assert=require('assert/strict');
const source=fs.readFileSync(path.join(__dirname,'../mathlab/112204_mathlab.js'),'utf8');
const plain=x=>JSON.parse(JSON.stringify(x)),keys=x=>x.questionOrder.map(k=>x.questions[k].identity);
function load(src){const c={console,performance,crypto:crypto.webcrypto};vm.createContext(c);vm.runInContext(src,c);return c.MathLabMaterial;}
const a=load(source),records=[],historyChecks=[];
const previousFile=process.env.MATHLAB_OLD_SOURCE;assert.ok(previousFile,'MATHLAB_OLD_SOURCE required for genuine legacy ten history');
const old=load(fs.readFileSync(previousFile,'utf8')),legacy=keys(plain(old.generateExam({seed:9})));assert.equal(legacy.length,10);assert.equal(new Set(legacy).size,10);
for(const phase of ['early','late']){
 for(let seed=1;seed<=12;seed++){
  const orig=plain(a.generateExam({seed,examPhase:phase})),prior=keys(orig),after=plain(a.generateExam({seed,examPhase:phase,previousQuestionIds:prior})),viaHistory=plain(a.generateExam({seed,examPhase:phase,previousExam:{questionIdentities:prior}}));
  assert.equal(prior.length,6);assert.equal(keys(after).length,6);assert.equal(new Set(keys(after)).size,6);assert.equal(keys(after).filter(k=>prior.includes(k)).length,0);
  assert.deepEqual(viaHistory,after);assert.equal(after.examPhase,phase);assert.notDeepEqual(after,orig);
  records.push({phase,seed,prior,after,overlap:0});
 }
 const seed='v3-legacy-history',base={seed,examPhase:phase},r=plain(a.generateExam({...base,previousQuestionIds:legacy})),blank=plain(a.generateExam(base));
 assert.equal(keys(r).length,6);assert.equal(keys(r).filter(k=>legacy.includes(k)).length,0);
 assert.deepEqual(plain(a.generateExam({...base,previousExam:{questionIdentities:legacy}})),r);
 for(const bad of [legacy.slice(0,5),Array(6).fill(legacy[0]),[...legacy.slice(0,9),''],null]){
  assert.deepEqual(plain(a.generateExam({...base,previousQuestionIds:bad})),blank);
  assert.deepEqual(plain(a.generateExam({...base,previousExam:{questionIdentities:bad}})),blank);
  assert.deepEqual(plain(a.generateExam({...base,previousQuestionIds:bad,previousExam:{questionIdentities:legacy}})),r);
 }
 historyChecks.push({phase,legacyTen:legacy,actual:r,malformedIgnored:true,validHistoryFallback:true});
}
const out=process.env.MATHLAB_ARTIFACT_DIR||'artifacts/exam-v4-history';fs.mkdirSync(out,{recursive:true});
fs.writeFileSync(path.join(out,'history-directed-repeat.json'),JSON.stringify({sourceSha256:crypto.createHash('sha256').update(source).digest('hex'),oldSourceSha256:crypto.createHash('sha256').update(fs.readFileSync(previousFile)).digest('hex'),records,historyChecks},null,2));
console.log('PASS directed same phase repeat 24/24 (144/144 avoidance); authentic v2 ten-key history 2/2; malformed input/history/fallback 24/24');
