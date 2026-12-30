'use strict';
// A negative-control job passes only when both actual old-product q008 UI
// scenarios independently reproduce the four reported defects. A crash,
 // timeout, missing observations or unexpected old correctness is a failure.
const A=require('node:assert/strict'),fs=require('node:fs');
const r=JSON.parse(fs.readFileSync(process.argv[2],'utf8'));
A.equal(r.fatal,null);A.equal(r.total,2);A.equal(r.passed,0);
A.deepEqual(r.cases.map(x=>x.name),['112101 fixed q008 retained 4 four enter right','112101 fixed q008 retained 4 four button left']);
for(const c of r.cases){
 A.equal(c.pass,false);const o=c.observations;A.equal(o.length,4);
 for(let i=0;i<4;i++){
  A.equal(o[i].input,'4');A.equal(o[i].wrong,i+1);
  A.equal(o[i].formulaMathJax,false);A.equal(o[i].formulaHTML,'');
 }
 A.deepEqual(o.map(v=>v.rows.length),[1,2,3,5]);
 A.equal(o[1].head,'途中式を使って考えよう');
 A.equal(o[0].head,'もう一度考えよう');A.equal(o[2].head,o[0].head);A.equal(o[3].head,o[0].head);
 for(const v of o[3].rows.slice(0,4)){A.equal(v.tex,'4');A.equal(v.correct,false);A.equal(v.model,false);}
 A.equal(o[3].rows[4].model,true);A.equal(o[3].rows[4].correct,true);A.equal(o[3].rows[4].tex,'-\\left(5+7\\right)');
}
console.log(JSON.stringify({baselineReproduction:r.engine,cases:2,wrongJudgments:8,allFourDefectsReproduced:true}));
