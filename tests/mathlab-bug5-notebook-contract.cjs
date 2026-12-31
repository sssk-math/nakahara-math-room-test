'use strict';
// Independent expectations from the teacher's approved stage5-3 table.
// Exercise the actual HTML projection functions rather than a copied implementation.
const A=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const source=fs.readFileSync(require.resolve('../mathlab/mathlab.html'),'utf8');
const extract=(a,b)=>source.slice(source.indexOf('function '+a+'('),source.indexOf('function '+b+'('));
const context=vm.createContext({window:{MathLabReviewReasons:require('../mathlab/mathlab_review_reasons.js')},console});
vm.runInContext([
 extract('escapeMathText','mathCursorTex'),
 extract('reviewExpressionMathList','reviewAnswerMathList'),
 source.slice(source.indexOf('const reviewNeutralLabels='),source.indexOf('function showReviewReason(')),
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
test('exam review 4->3->4 keeps first wrong order, all original attempts, no display counts',()=>{
 const raw=[event('4'),event('3'),event('4')],before=json(raw),out=uniqueReviewNotebookEntries(raw);
 A.equal(out.length,2);A.deepEqual(json(out.map(x=>x.value)),['4','3']);A.deepEqual(json(out[0].errors),[raw[0],raw[2]]);A.deepEqual(json(out[1].errors),[raw[1]]);
 A.ok(out.every(x=>x.numbers===undefined&&x.number===undefined));A.deepEqual(json(raw),before);
});
test('exam review distinct surface forms retained',()=>{
 const r=uniqueReviewNotebookEntries(['4','+4','(4)','2+2'].map(x=>event(x)));A.equal(r.length,4);
});
test('exam mixed verdict same notation displays only incorrect, keeps previous positive fact in raw',()=>{
 const raw=[event('4'),event('3'),event('4','intermediate'),event('5','correct')],before=json(raw);
 const r=uniqueReviewNotebookEntries(raw);A.equal(r.length,2);A.equal(r[0].result,'incorrect');A.deepEqual(json(r[0].errors),[raw[0]]);A.ok(!r[0].outcomes&&!r[0].isCorrect&&!r[0].numbers);
 A.deepEqual(json(raw),before);A.equal(raw[2].isCorrect,true);A.equal(raw[3].isCorrect,true);
});
test('exam review timeout with same formula preserves separate neutral state, no timeout expression',()=>{
 const raw=[event('4'),event('4','rowTimeout')],before=json(raw),r=uniqueReviewNotebookEntries(raw);
 A.equal(r.length,2);A.deepEqual(json(r[0].errors),[raw[0]]);A.equal(r[1].neutralLabel,'時間切れ');A.equal(r[1].value,undefined);A.deepEqual(json(raw),before);
});
test('exam review non-expression events not discarded and neutral values not exposed',()=>{
 const raw=[event('','ignored'),event('','rowTimeout'),event('時間切れ','rowTimeout'),event('','ignored'),event('3','pending'),event('12','unsubmitted')],before=json(raw),r=uniqueReviewNotebookEntries(raw);
 A.equal(r.length,6);A.deepEqual(json(r.map(x=>x.neutralLabel)),['判定対象外','時間切れ','時間切れ','判定対象外','判定保留','未提出']);
 A.ok(r.every(x=>x.value===undefined&&x.result===undefined&&x.reason===undefined));A.deepEqual(json(raw),before);
});
test('exam earlier positive fact not erased from raw by subsequent identical incorrect attempt',()=>{
 const raw=[event('4','intermediate'),event('4')],before=json(raw),r=uniqueReviewNotebookEntries(raw);
 A.equal(r.length,1);A.equal(r[0].result,'incorrect');A.deepEqual(json(r[0].errors),[raw[1]]);A.equal(r[0].isCorrect,undefined);
 A.deepEqual(json(raw),before);A.equal(raw[0].isCorrect,true);
});
test('all correct-only rows excluded, formal final answer not supplied to review renderer',()=>{
 const raw=[event('2+2','intermediate'),event('4','correct')],before=json(raw),r=uniqueReviewNotebookEntries(raw);
 A.equal(r.length,0);A.deepEqual(json(raw),before);
 A.match(source,/renderNotebookRows\(entries,\{review:true\}\)/);
 A.doesNotMatch(source,/renderNotebookRows\(entries,\{review:true,answer:/);
 A.doesNotMatch(source,/modelNotebookRow\(/);
});
const summary={total:results.length,passed:results.filter(x=>x.pass).length,results};
if(process.env.MATHLAB_BUG5_NOTEBOOK_RESULT)fs.writeFileSync(process.env.MATHLAB_BUG5_NOTEBOOK_RESULT,JSON.stringify(summary,null,2));
console.log('notebook projections',summary.passed+'/'+summary.total);
