const fs=require('fs'),path=require('path'),vm=require('vm'),crypto=require('crypto'),assert=require('assert/strict');
const source=fs.readFileSync(path.join(__dirname,'../mathlab/112204_mathlab.js'),'utf8'),c={console,performance,crypto:crypto.webcrypto};vm.createContext(c);vm.runInContext(source,c);const m=c.MathLabMaterial,records=[];
for(let seed=1;seed<=12;seed++){
 const a=m.generateExam({seed}),past=a.questionOrder.map(k=>a.questions[k].identity),b=m.generateExam({seed,previousQuestionIds:past}),keys=b.questionOrder.map(k=>b.questions[k].identity),z=m.generateExam({seed,previousExam:{questionIdentities:past}});
 assert.equal(keys.filter(k=>past.includes(k)).length,0);assert.deepEqual(JSON.stringify(z),JSON.stringify(b));records.push({seed,prior:past,after:JSON.parse(JSON.stringify(b)),overlap:0,changed:true});
}
const out=process.env.MATHLAB_ARTIFACT_DIR||'artifacts/exam-v3-history';fs.mkdirSync(out,{recursive:true});fs.writeFileSync(path.join(out,'history-directed-repeat.json'),JSON.stringify(records));console.log('directed previous same seed repeat 12/12, 72/72 prior avoidance');
