const A=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs');
const c=path.resolve(process.argv[2]),b=path.resolve(process.argv[3]);
const ids=['112101','112102','112103','112104','112201','112202','112203','112204','122101'];
(async()=>{
 let result={labels:0,linearMathLists:0,sets:0};
 for(const id of ids){const a=require(path.join(c,id+'_mathlab.js')),o=require(path.join(b,id+'_mathlab.js')),e=require(path.join(c,'mathlab_engine.js')),f=require(path.join(b,'mathlab_engine.js'));
 for(let phase=1;phase<=5;phase++){let x=await e.generateRound({roundNumber:phase},a),y=await f.generateRound({roundNumber:phase},o);A.ok(x.ok&&y.ok);A.deepEqual(x.set,y.set);result.sets++;for(let i=0;i<x.set.questions.length;i++){let p=x.set.questions[i],q=y.set.questions[i];if(typeof a.getQuestionLabel==='function'){A.equal(a.getQuestionLabel(p),o.getQuestionLabel(q));result.labels++;}if(p.type==='linear'){const x=require(path.join(c,'mathlab_linear.js')),y=require(path.join(b,'mathlab_linear.js'));A.deepEqual(x.toMathList(p.expression),y.toMathList(q.expression));result.linearMathLists++;}}}
 }console.log(result);
})().catch(e=>{console.error(e);process.exitCode=1});
