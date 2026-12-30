'use strict';
// Independent expectations from the teacher's approved stage5-3 table.
// Exercise the actual HTML projection functions rather than a copied implementation.
const A=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync(require.resolve('../mathlab/mathlab.html'),'utf8');
const extract=(a,b)=>source.slice(source.indexOf('function '+a+'('),source.indexOf('function '+b+'('));
const context=vm.createContext({});
vm.runInContext([
 extract('escapeMathText','mathCursorTex'),
 extract('reviewExpressionMathList','reviewAnswerMathList'),
 extract('uniqueReviewNotebookEntries','appendNotebookReviewRow'),
 extract('notebookEntryKey','renderDerivationNotebook')
].join('\n'),context);
const {mergeNotebookEntry,uniqueNotebookEntries,uniqueReviewNotebookEntries,reviewExpressionMathList,mathListToTex}=context;
const json=x=>JSON.parse(JSON.stringify(x));
const row=(text,correct=false,stageIndex=1,model=false)=>({mode:'calculation',hasEquals:false,leftTex:'',rightTex:mathListToTex(reviewExpressionMathList(text)),correct,stageIndex,...(model?{model:true}:{})});
const event=(value,result='incorrect')=>({value,result,isCorrect:['correct','intermediate'].includes(result)});
const results=[];
function test(name,f){try{f();results.push({name,pass:true});}catch(e){results.push({name,pass:false,error:e.message});process.exitCode=1;console.error(name,e);}}
for(const [inputs,expected] of [
 [['4','4','4','4'],['4']],
 [['4','3','4'],['4','3']],
 [['4','+4'],['4','+4']],
 [['4','(4)'],['4','(4)']],
 [['4','2+2'],['4','2+2']],
 [['(1)/(2)','(2)/(4)','(1)/(2)'],['(1)/(2)','(2)/(4)']]
])test('practice distinct notation '+inputs.join(' -> '),()=>{
 const r=[];for(const x of inputs)mergeNotebookEntry(r,row(x));
 A.deepEqual(json(r.map(x=>x.rightTex)),expected.map(x=>row(x).rightTex));
});
test('correct after earlier wrong preserves first position and correct state',()=>{
 const r=[row('4'),row('3')];mergeNotebookEntry(r,row('4',true,2));A.equal(r.length,2);A.equal(r[0].correct,true);A.equal(r[0].stageIndex,2);A.equal(r[1].rightTex,'3');
});
test('later wrong does not erase an earlier correct fact',()=>{
 const r=[row('4',true),row('3')];mergeNotebookEntry(r,row('4',false,2));A.equal(r.length,2);A.equal(r[0].correct,true);
});
test('save-failure rollback snapshot is immutable under a replacement',()=>{
 const r=[row('4'),row('3')],before=r.slice(),initial=json(before);mergeNotebookEntry(r,row('4',true,2));A.deepEqual(json(before),initial);A.equal(r[0].correct,true);
});
test('legacy notebook replay is a read-only projection',()=>{
 const r=[row('4'),row('3'),row('4',true,2)],before=json(r),projected=uniqueNotebookEntries(r);A.deepEqual(json(r),before);A.equal(projected.length,2);A.equal(projected[0].correct,true);
});
test('new problem and retry begin with empty duplicate state',()=>{
 const r=[row('4')],next=[];mergeNotebookEntry(next,row('4'));A.equal(r.length,1);A.equal(next.length,1);
});
test('multiple wrong-stage entries retain current visibility stage',()=>{
 const r=[row('4',false,1)];mergeNotebookEntry(r,row('4',false,2));A.equal(r.length,1);A.equal(r[0].stageIndex,2);
});
test('legacy model is replaced by actual student input, not counted as student correct',()=>{
 const r=[row('4',true,1,true)];mergeNotebookEntry(r,row('4',false,1));A.equal(r.length,1);A.equal(r[0].correct,false);A.equal(r[0].model,undefined);
});
test('exam review 4->3->4 keeps attempt numbers and no lost raw audit',()=>{
 const raw=[event('4'),event('3'),event('4')],before=json(raw),out=uniqueReviewNotebookEntries(raw);A.equal(out.length,2);A.deepEqual(json(out[0].numbers),[1,3]);A.deepEqual(json(out[1].numbers),[2]);A.deepEqual(json(raw),before);
});
test('exam review distinct surface forms retained',()=>{
 const r=uniqueReviewNotebookEntries(['4','+4','(4)','2+2'].map(x=>event(x)));A.equal(r.length,4);
});
test('exam review correct state and previous incorrect status both retained',()=>{
 const r=uniqueReviewNotebookEntries([event('4'),event('3'),event('4','intermediate')]);A.equal(r.length,2);A.equal(r[0].isCorrect,true);A.deepEqual(json(r[0].outcomes),['不正解','途中式正解']);A.deepEqual(json(r[0].numbers),[1,3]);
});
test('exam review timeout with same formula preserves timeout event label',()=>{
 const r=uniqueReviewNotebookEntries([event('4'),event('4','rowTimeout')]);A.equal(r.length,1);A.deepEqual(json(r[0].outcomes),['不正解','時間切れ']);
});
test('exam review non-expression events not discarded',()=>{
 const r=uniqueReviewNotebookEntries([event('','ignored'),event('','rowTimeout'),event('時間切れ','rowTimeout'),event('','ignored')]);A.equal(r.length,4);
});
test('exam positive fact not erased by subsequent identical incorrect attempt',()=>{
 const r=uniqueReviewNotebookEntries([event('4','intermediate'),event('4')]);A.equal(r.length,1);A.equal(r[0].isCorrect,true);A.deepEqual(json(r[0].outcomes),['途中式正解','不正解']);
});
test('formal final answer remains a separate review field',()=>{
 A.match(source,/renderNotebookRows\(entries,\{review:true,answer:item\.question\.answer\}\)/);
 A.doesNotMatch(source,/modelNotebookRow\(/);
});
const summary={total:results.length,passed:results.filter(x=>x.pass).length,results};
if(process.env.MATHLAB_BUG5_NOTEBOOK_RESULT)fs.writeFileSync(process.env.MATHLAB_BUG5_NOTEBOOK_RESULT,JSON.stringify(summary,null,2));
console.log('notebook projections',summary.passed+'/'+summary.total);
