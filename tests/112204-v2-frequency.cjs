const fs=require('fs'),vm=require('vm'),path=require('path'),crypto=require('crypto'),assert=require('assert/strict');
const out=process.env.MATHLAB_ARTIFACT_DIR||'artifacts/v2-frequency';fs.mkdirSync(out,{recursive:true});
const src=fs.readFileSync(path.join(__dirname,'../mathlab/112204_mathlab.js'),'utf8'),old=process.env.MATHLAB_OLD_SOURCE?fs.readFileSync(process.env.MATHLAB_OLD_SOURCE,'utf8'):null;
function load(src){const m='root.MathLab112204Generation=modules["generation-interface"].generationInterface;';assert.equal(src.split(m).length,2);let c={console,performance,crypto:crypto.webcrypto};vm.createContext(c);vm.runInContext(src.replace(m,m+'root.__modules=modules;'),c);return c.__modules.exam;}
function independent(d){let freq=[Array(21).fill(0),Array(21).fill(0),Array(21).fill(0)];for(let q of d.questions)for(let [n,den] of q[1]){n=Math.abs(n);if(den===1)freq[0][n]++;else{freq[1][n]++;freq[2][den]++;}}let scores=[[1,9],[10,20]].map(([lo,hi])=>freq.reduce((s,f,i)=>{let a=f.slice(Math.max(lo,i===2?2:1),hi+1),n=a.reduce((s,v)=>s+v,0);return s+(n?a.length*a.reduce((s,v)=>s+v*v,0)/(n*n)-1:0)},0)/3);
assert.ok(scores.every((v,i)=>Math.abs(v-d.score[i])<1e-9));return {freq,scores};}
const a=load(src),b=old?load(old):null;let previous=[],records=[];
for(let seed=1;seed<=100;seed++){
 const on=a.generateExam({seed,previousQuestionIds:previous}),off=a.generateExam({seed,previousQuestionIds:previous,balance:false}),before=b?.generateExam({seed,previousQuestionIds:previous});
 const same=JSON.stringify(on.rows)===JSON.stringify(off.rows),oldSame=!before||JSON.stringify(on.rows)===JSON.stringify(before.rows);
 records.push({seed,previous,on,off,old:before,samePlacement:same,oldSamePlacement:oldSame,onStats:independent(on),offStats:independent(off),oldStats:before&&independent(before)});
 previous=on.questions.map(q=>q[4]);if(seed%10===0)console.log(seed);
}
fs.writeFileSync(path.join(out,'exam-frequency-paired.json'),JSON.stringify(records));
const avg=(mode)=>records.reduce((s,r)=>s+r[mode+'Stats'].scores[0],0)/records.length;
const summary={pairs:records.length,samePlacement:records.filter(r=>r.samePlacement).length,oldSamePlacement:records.filter(r=>r.oldSamePlacement).length,on:avg('on'),off:avg('off'),old:old?avg('old'):null,improved:records.filter(r=>r.onStats.scores[0]<r.offStats.scores[0]).length};
fs.writeFileSync(path.join(out,'summary.json'),JSON.stringify(summary,null,2));console.log(summary);
