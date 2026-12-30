'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),vm=require('node:vm'),crypto=require('node:crypto');
const fixture=JSON.parse(fs.readFileSync(path.join(__dirname,'fixtures.json')));
if(!process.argv[2]||!process.argv[3])throw Error('Pass actual mathlab.html + actual mathlab_review_reasons.js');
const file=path.resolve(process.argv[2]),reasonFile=path.resolve(process.argv[3]),html=fs.readFileSync(file,'utf8'),api=require(reasonFile);
const between=(a,b)=>{const i=html.indexOf(a),j=html.indexOf(b,i+1);assert.ok(i>=0&&j>i,'product projection anchor missing: '+a);return html.slice(i,j);};
// The evaluated function bodies are exact production source, not a rewritten
// test implementation. Expectations are fixture literals, never projection.
const projectionCode=between('const reviewNeutralLabels=','function appendNotebookReviewRow(');
const expressionCode=between('function reviewExpressionMathList(','function reviewAnswerMathList(');
const texCode=between('function escapeMathText(','function mathCursorTex(');
const box={window:{MathLabReviewReasons:api},console,structuredClone,Map,Set,Object,Array,JSON};
box.globalThis=box;
vm.createContext(box);vm.runInContext(texCode+'\n'+expressionCode+'\n'+projectionCode+'\nthis.__project=uniqueReviewNotebookEntries;',box,{filename:'exact-product-review-projection.js'});
const copy=x=>JSON.parse(JSON.stringify(x)),freeze=x=>{if(x&&typeof x==='object'){for(const v of Object.values(x))freeze(v);Object.freeze(x)}return x};
let rows=[];
for(const f of fixture.fixtures){
 try{
  box.linearMaterial=f.material.startsWith('122');
  const input=freeze(copy(f.events)),ctx=freeze({materialId:f.material,questionType:f.material.startsWith('122')?'linear':'numeric',...(f.material.startsWith('122')?{variable:'x'}:{})}),before=JSON.stringify({input,ctx});
  const projected=box.__project(input,ctx),view=copy(projected),wrong=view.filter(r=>r.result==='incorrect');
  assert.deepEqual(wrong.map(r=>r.value),f.expectedWrong,'wrong-only rows and first-wrong order');
  assert.equal(JSON.stringify({input,ctx}),before,'history/context mutation');
  assert.equal(view.filter(x=>['correct','intermediate'].includes(x.result)).length,0,'positive-only row leakage');
  for(const x of wrong){
   assert.ok(!x.isCorrect,'wrong priority not enforced');
   if(x.reason)assert.ok(typeof x.reason.shortLabel==='string','reason contract');
  }
  const neutral=view.filter(x=>x.result!=='incorrect');
  const neutralByLabel={'判定保留':'pending','判定対象外':'ignored','時間切れ':'rowTimeout','未提出':'unsubmitted','未解答':'unanswered'};
  const neutralTypes=neutral.map(x=>x.result??neutralByLabel[x.neutralLabel]??(x.unanswered?'unanswered':undefined));
  assert.ok(neutralTypes.every(x=>['pending','ignored','rowTimeout','unsubmitted','unanswered'].includes(x)),'nonwrong result mislabeled');
  assert.deepEqual(neutralTypes,f.expectedNeutral,'neutral status projection');
  assert.ok(neutral.every(x=>!x.reason?.codes?.length),'neutral given math reason');
  // No positive/pending/unsubmitted numeric entry may be echoed as a separate
  // accepted answer; neutral markers can still remain, without these values.
  // Internal input/attempt metadata may remain read-only; separate DOM
  // assertions require that neutral values and counts are never displayed.
  const expectSelected=f.expectedSelected;assert.equal(wrong[0]?.value??null,expectSelected,'default first wrong assertion');
  rows.push({name:f.material+':'+f.name,ok:true,wrong:wrong.map(r=>r.value),neutral:neutralTypes});
 }catch(error){rows.push({name:f.material+':'+f.name,ok:false,error:error.message});}
}
// Per-approved exam phase display samples use distinct answer sentinels
// and a wrong sign input; the product must not disclose any positive or
// pending input, regardless of answer. Independent figure: 36 phases.
const phaseRows=[];
for(const f of fixture.phases){
 try{
  box.linearMaterial=f.material.startsWith('122');
  const e=freeze([f.event,{kind:'judge',result:'pending',value:'99999991',stage:null},{kind:'judge',result:'intermediate',value:'99999992',stage:1},{kind:'judge',result:'correct',value:'99999993',stage:3}].map(copy));
  const a=freeze({materialId:f.material,questionType:box.linearMaterial?'linear':'numeric',...(box.linearMaterial?{variable:'x'}:{}),phase:f.phase,question:copy(f.question)});
  const b=freeze({...a,question:copy(f.alternateQuestion)}),before=JSON.stringify({e,a,b});
  const pa=copy(box.__project(e,a)),pb=copy(box.__project(e,b));assert.deepEqual(pa,pb,'phase answer-dependent output');assert.equal(JSON.stringify({e,a,b}),before);
  const wrong=pa.filter(x=>x.result==='incorrect');assert.equal(wrong.length,1);assert.equal(wrong[0].value,f.event.value);assert.equal(wrong[0].reason.shortLabel,'不正解');
  assert.deepEqual(wrong[0].reason.codes,[]);assert.ok(!/9999999[123]/.test(JSON.stringify(pa)),'stored nonwrong value leaked');
  phaseRows.push({material:f.material,phase:f.phase,ok:true});
 }catch(error){phaseRows.push({material:f.material,phase:f.phase,ok:false,error:error.message});}
}
const phaseFailures=phaseRows.filter(x=>!x.ok);
const failures=rows.filter(x=>!x.ok),out={productSHA:crypto.createHash('sha256').update(html).digest('hex'),reasonSHA:crypto.createHash('sha256').update(fs.readFileSync(reasonFile)).digest('hex'),total:rows.length,pass:rows.length-failures.length,fail:failures.length,rows,phaseTotal:phaseRows.length,phasePass:phaseRows.length-phaseFailures.length,phaseFail:phaseFailures.length,phaseRows};
fs.writeFileSync(process.argv[4]||path.join(__dirname,'projection-test-results.json'),JSON.stringify(out,null,2));console.log({total:out.total,pass:out.pass,fail:out.fail,failures:failures.slice(0,8),phaseTotal:out.phaseTotal,phasePass:out.phasePass,phaseFail:out.phaseFail,phaseFailures:phaseFailures.slice(0,8)});if(failures.length||phaseFailures.length)process.exitCode=1;
