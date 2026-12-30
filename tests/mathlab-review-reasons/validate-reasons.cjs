'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const fixture=JSON.parse(fs.readFileSync(path.join(__dirname,'fixtures.json')));
const product=process.argv[2];if(!product)throw Error('Pass actual mathlab_review_reasons.js');
const api=require(path.resolve(product));assert.equal(typeof api.classify,'function');
const report=[];
const clone=x=>structuredClone(x),freeze=x=>{if(x&&typeof x==='object'){for(const v of Object.values(x))freeze(v);Object.freeze(x)}return x};
function eq(a,b){assert.deepEqual(a,b);}
function execute(name,fn){try{const actual=fn();report.push({name,ok:true,...(actual===undefined?{}:{actual})});}catch(error){report.push({name,ok:false,error:error.message});}}
const context=(material='122301',variable='x')=>({materialId:material,questionType:material.startsWith('122')?'linear':'numeric',...(material.startsWith('122')?{variable}:{})});
const fallback={shortLabel:'不正解',facts:['不正解'],advice:'入力した式を見直そう。',codes:[]};
const labels={incompleteExpression:'式未完成',unbalancedParenthesis:'かっこ不整合',illegalInputSymbol:'入力形式',variableMismatch:'文字の表記',zeroDenominator:'分母が0',zeroDivisor:'0で除算',unsupportedExpression:'式の構造'};
function safeOutput(v){
 assert.ok(v&&typeof v==='object');eq(Object.keys(v).sort(),['advice','codes','facts','shortLabel']);assert.equal(typeof v.shortLabel,'string');assert.equal(typeof v.advice,'string');assert.ok(Array.isArray(v.facts)&&Array.isArray(v.codes));assert.ok(v.facts.every(x=>typeof x==='string'&&x.length<=200));assert.ok(v.codes.every(x=>Object.hasOwn(labels,x)));assert.equal(new Set(v.codes).size,v.codes.length);assert.equal(new Set(v.facts).size,v.facts.length);assert.ok(!JSON.stringify(v).includes('<img'));assert.ok(!JSON.stringify(v).includes('SECRET ANSWER'));
 if(v.codes.length===0)eq(v,fallback);else{
  assert.equal(v.shortLabel,labels[v.codes[0]]+(v.codes.length>1?' 他':''));
  assert.equal(v.facts.length,v.codes.length);
  const order=Object.keys(labels);assert.ok(v.codes.every((x,i)=>i===0||order.indexOf(v.codes[i-1])<order.indexOf(x)),'fixed priority');
 }
 return v;
}
for(const row of fixture.boundary){
 execute('V02 boundary '+row.index+' '+row.name,()=>{
  const event=freeze(clone(row.event)),c=freeze(context(row.material,row.variable)),old=JSON.stringify({event,c});
  const result=api.classify(event,c);
  assert.equal(JSON.stringify({event,c}),old,'no mutation');
  if(row.expected?.length===0){assert.equal(result,null);return {kind:event.result};}
  safeOutput(result);
  if(row.expected?.[0]==='fallback')eq(result,fallback);
  else if(row.expected)eq(result.codes,row.expected);
  else {assert.ok(row.expectedAtLeast.every(x=>result.codes.includes(x)),'independent facts missing');}
  return result;
 });
}
for(const row of fixture.phases){
 execute('V03 leakage '+row.material+' '+row.phase,()=>{
   const e=freeze(clone(row.event)),base=context(row.material,row.question.variable??'x');
   // Vary the answer while preserving the same raw incorrect input. Answer is
   // deliberately not part of the accepted context and must never be read.
   const a=freeze({...base,question:row.question,answer:row.question.answer,phase:row.phase});
   const b=freeze({...base,question:row.alternateQuestion,answer:row.alternateQuestion.answer,phase:row.phase});
   const one=api.classify(e,a),two=api.classify(e,b);safeOutput(one);safeOutput(two);eq(one,two);eq(one,fallback);return {phase:row.phase,codes:one.codes};
 });
}
// Verify the responsibility boundary through access traps, not by reading
// implementation source or comparing against the product's own dictionary.
for(const material of fixture.meta.mainPublished.concat(fixture.meta.development)){
 execute('V06 read-only answer/history/reason poison '+material,()=>{
   const e={kind:'judge',result:'incorrect',value:'-6-',stage:null};
   Object.defineProperty(e,'reason',{get(){throw Error('forbidden reason read')}});
   const c=context(material);
   for(const k of ['question','answer','history','acceptedSteps','judgeInput','getForcedModel','getNormalHint',...(material.startsWith('112')?['variable']:[])]){
     Object.defineProperty(c,k,{get(){throw Error('forbidden context field read: '+k)}});
   }
   const result=safeOutput(api.classify(Object.freeze(e),Object.freeze(c)));eq(result.codes,['incompleteExpression']);return result;
 });
}
if(typeof api.merge==='function'){
 for(const [name,expected,events] of [
   ['same-label repeated',['incompleteExpression'],['-6-','-6-','-6-']],
   ['generic does not hide actual fact',['incompleteExpression'],['4','-6-']],
   ['fixed-order all-confirmed',['incompleteExpression','variableMismatch','zeroDenominator'],['y/0','-6-','4']]
 ]){
   execute('V02 merge '+name,()=>{
    const results=events.map(value=>api.classify(freeze({kind:'judge',result:'incorrect',value,stage:null}),context()));
    const before=JSON.stringify(results);
    const v=safeOutput(api.merge(freeze(results)));
    eq(v.codes,expected);eq(JSON.stringify(results),before);
    return v;
   });
 }
}
const failed=report.filter(x=>!x.ok),result={schema:1,product:path.resolve(product),productSHA:crypto.createHash('sha256').update(fs.readFileSync(product)).digest('hex'),total:report.length,passed:report.length-failed.length,failed:failed.length,details:report};
const out=process.argv[3]||path.join(__dirname,'reason-test-results.json');fs.writeFileSync(out,JSON.stringify(result,null,2));console.log({total:result.total,passed:result.passed,failed:result.failed,errors:failed});if(failed.length)process.exitCode=1;
