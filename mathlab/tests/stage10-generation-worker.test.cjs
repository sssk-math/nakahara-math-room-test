'use strict';
const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const base=path.resolve(__dirname,'..');
const workerText=fs.readFileSync(path.join(base,'mathlab_generation_worker.js'),'utf8');
const engineText=fs.readFileSync(path.join(base,'mathlab_engine.js'),'utf8');
const goodMaterial = `
const metadata={materialId:'112101',materialName:'test fixture',generationVersion:1,problemSetId:'isolated',
 learningStageEnd:2,learningClearRate:0.8,prerequisiteMaterials:[],allowedInputKeys:[],
 supportsExam:true,supportsStageNavigation:true,examConfig:{phases:['early','late'],questionCount:10,rowTimeSeconds:20,
 totalTimeSeconds:300,lpLimit:5,tpLimit:3,rowTimeoutMode:'cumulative',
 transitions:[{phase:'late',completedStage:2,cumulativeStars:200}]}};
function generate(r){ return {material:r.material,mode:r.mode,phase:r.phase,seed:r.seed,generationVersion:metadata.generationVersion,
 problemSetId:metadata.problemSetId,questions:Array.from({length:r.count},(_,i)=>({number:i+1,id:'0',terms:[[1,1],[2,1]],ops:['+'],attrs:{},answer:[3,1]})),plan:{}}; }
function validate(r,s){ return {ok:true,errors:[]}; }
globalThis.MathLabMaterial={metadata,generate,validate};
`;
function harness(material=goodMaterial, {badEngine=false,actual=false}={}){
 let closed=0;const messages=[],imports=[];
 const ctx=vm.createContext({
  postMessage(m){messages.push(JSON.parse(JSON.stringify(m)));},
  close(){closed++;},
  importScripts(file){
   imports.push(file);
   if(file==='mathlab_engine.js'){
    if(badEngine)throw Error('no engine');
    vm.runInContext(engineText,ctx,{filename:file});return;
   }
   if(!/^\d{6}_mathlab\.js$/.test(file))throw Error('bad import path');
   if(actual){vm.runInContext(fs.readFileSync(path.join(base,file),'utf8'),ctx,{filename:file});return;}
   if(file!=='112101_mathlab.js')throw Error('not found');
   if(material===null)throw Error('network fail');
   vm.runInContext(material,ctx,{filename:file});
  }
 });
 vm.runInContext(workerText,ctx,{filename:'mathlab_generation_worker.js'});
 const handler=ctx.onmessage;
 function post(message){ctx.payloadJSON=JSON.stringify(message);return handler(vm.runInContext('({data:JSON.parse(payloadJSON)})',ctx));}
 return {messages,imports,ctx,post,closed:()=>closed};
}
const request=(over={})=>({material:'112101',mode:'exam',phase:'early',seed:'0123456789abcdef0123456789abcdef',count:10,previous:[],...over});
const msg=(r=request(),token=1)=>({type:'generate',token,request:r});
const failure=(h,code,token=1)=>assert.deepEqual(h.messages,[{type:'result',token,result:{ok:false,code}}]);
test('isolated fixture executes real common engine; response exactly correlated then closes',async()=>{
 const h=harness();await h.post(msg(request(),9));
 assert.equal(h.messages.length,1);assert.equal(h.messages[0].token,9);
 assert.deepEqual(Object.keys(h.messages[0]).sort(),['result','token','type']);
 assert.equal(h.messages[0].result.ok,true);
 assert.equal(h.messages[0].result.set.questions.length,10);
 assert.deepEqual(h.imports,['mathlab_engine.js','112101_mathlab.js']);assert.equal(h.closed(),1);
});
test('no second request/result/import, even while async generation pending',async()=>{
 const source=goodMaterial.replace('globalThis.MathLabMaterial={metadata,generate,validate};','globalThis.MathLabMaterial={metadata,generate:async r=>{await Promise.resolve();return generate(r);},validate};');
 const h=harness(source);await Promise.all([h.post(msg()),h.post(msg(request(),2))]);
 assert.equal(h.messages.length,1);assert.equal(h.messages[0].token,1);assert.equal(h.closed(),1);
 assert.deepEqual(h.imports,['mathlab_engine.js','112101_mathlab.js']);
});
test('path traversal, slash, query, non-six-digit material never imports',async()=>{
 for(const material of ['../112101','112101/','112101?x','x112101','１２１２０１','11210',112101]){
  const h=harness();await h.post(msg(request({material})));
  failure(h,'INVALID_MATERIAL');assert.deepEqual(h.imports,['mathlab_engine.js']);
 }
});
test('strict envelope and request reject extraneous person/record/fixture parameters',async()=>{
 for(const message of [{...msg(),memberId:'9999'},msg(request({memberInfo:{name:'x'}})),msg(request({optimize:true})),{type:'probe',token:1,request:request()}]){
  const h=harness();await h.post(message);failure(h,'INVALID_REQUEST');assert.deepEqual(h.imports,['mathlab_engine.js']);
 }
});
test('invalid token never reflected in response',async()=>{
 for(const token of [0,-1,1.5,'1',{},null]){
  const h=harness();await h.post(msg(request(),token));assert.deepEqual(h.messages,[]);assert.equal(h.closed(),1);assert.deepEqual(h.imports,['mathlab_engine.js']);
 }
});
test('mode, phase, seed/count and previous count validation before import',async()=>{
 for(const [r,code] of [[request({mode:'practice'}),'INVALID_MODE'],[request({phase:2}),'INVALID_PHASE'],[request({seed:''}),'INVALID_SETTINGS'],[request({count:0}),'INVALID_COUNT'],[request({previous:[{}]}),'INVALID_REQUEST']]){
  const h=harness();await h.post(msg(r));failure(h,code);assert.deepEqual(h.imports,['mathlab_engine.js']);
 }
});
test('previous must be raw mathematical Question data only',async()=>{
 const rows=Array.from({length:10},(_,i)=>({number:i+1,id:'0',terms:[[1,1],[2,1]],ops:['+'],attrs:{},answer:[3,1]}));
 const h=harness();await h.post(msg(request({previous:rows})));assert.equal(h.messages[0].result.ok,true);
 const bad=harness();rows[0].answers=[{input:'3'}];await bad.post(msg(request({previous:rows})));failure(bad,'INVALID_REQUEST');
 const math=harness();delete rows[0].answers;rows[0].answer=[4,1];await math.post(msg(request({previous:rows})));failure(math,'INVALID_REQUEST');
});
test('engine import and material import failures correlated, no throw detail',async()=>{
 for(const h of [harness(null),harness(goodMaterial,{badEngine:true})]){
  await h.post(msg());failure(h,'WORKER_FAILED');assert.equal(h.closed(),1);
 }
});
test('actual three connected formal materials succeed and five window-dependent unconnected materials fail safely; no mock adoption',async()=>{
 for(const [material,count] of [['112101',10],['112102',10],['112103',8],['112104',6],['112201',10],['112202',8],['112203',6],['112204',6]]){
  const h=harness(null,{actual:true}),r=request({material,count});await h.post(msg(r));
  assert.equal(h.messages.length,1);assert.equal(h.messages[0].token,1);assert.equal(h.closed(),1);
  assert.deepEqual(h.imports,['mathlab_engine.js',material+'_mathlab.js']);
  const result=h.messages[0].result;
  if(!['112101','112102','112103'].includes(material)){
   assert.equal(result.ok,false);assert.ok(['WORKER_FAILED','INVALID_SETTINGS'].includes(result.code));continue;
  }
  // Formal 112101/112102/112103 use actual product Worker/engine/material scripts (VM
  // transport only). Re-check independently with exact addition/subtraction, and call
  // the material's independent validator again in its own realm.
  assert.equal(result.ok,true,JSON.stringify(result));assert.equal(result.set.questions.length,count);
  assert.equal(result.set.material,material);assert.equal(result.set.mode,'exam');assert.equal(result.set.phase,'early');assert.equal(result.set.seed,r.seed);
  for(const [i,q] of result.set.questions.entries()){
   assert.equal(q.number,i+1);
   assert.ok(q.terms.every(t=>t.length===2&&t[1]===1&&Number.isSafeInteger(t[0])&&Math.abs(t[0])>=1&&Math.abs(t[0])<=9));
   if(material==='112103'){
    assert.ok([3,4].includes(q.terms.length));assert.equal(q.ops.length,q.terms.length-1);assert.ok(q.ops.every(o=>o==='+'||o==='-'));
    const terms=q.terms.map(t=>t[0]),clean=terms.map((v,j)=>j&&q.ops[j-1]==='-'?-v:v);
    assert.deepEqual(q.answer,[clean.reduce((a,b)=>a+b,0),1]);
    const fam=q.ops.every(o=>o==='+')?0:q.ops.every(o=>o==='-')?1:2;assert.equal(q.id,String((terms.length-3)*3+fam));
   }else{
    assert.deepEqual(q.ops,[material==='112101'?'+':'-']);assert.equal(q.terms.length,2);
    assert.deepEqual(q.answer,[q.terms[0][0]+(material==='112101'?q.terms[1][0]:-q.terms[1][0]),1]);
   }
  }
  h.ctx.verifyArgs=JSON.stringify([r,result.set]);assert.equal(vm.runInContext('MathLabMaterial.validate(...JSON.parse(verifyArgs)).ok',h.ctx),true);
 }
});
test('legacy registered object, material mismatch and incorrect metadata count fail',async()=>{
 const h=harness('globalThis.MathLabMaterial={generateExam(){return []}}');await h.post(msg());failure(h,'INVALID_SETTINGS');
 const other=harness(goodMaterial.replace("materialId:'112101'","materialId:'112102'"));await other.post(msg());failure(other,'INVALID_MATERIAL');
 const count=harness();await count.post(msg(request({count:8})));failure(count,'INVALID_COUNT');
});
test('real engine rejects wrong mathematics, independent validator refusal, generator exception',async()=>{
 const mathematical=harness(goodMaterial.replace("answer:[3,1]","answer:[4,1]"));await mathematical.post(msg());failure(mathematical,'VALIDATION_FAILURE');
 const invalid=harness(goodMaterial.replace("return {ok:true,errors:[]};","return {ok:false,errors:[{code:'FIXTURE_WRONG'}]};"));await invalid.post(msg());failure(invalid,'VALIDATION_FAILURE');
 const thrower=harness(goodMaterial.replace("function generate(r){ return","function generate(r){ throw Error('secret'); return"));await thrower.post(msg());failure(thrower,'GENERATOR_FAILURE');
});
test('messageerror cannot yield uncorrelated result',()=>{
 const h=harness();h.ctx.onmessageerror({data:null});assert.deepEqual(h.messages,[]);assert.equal(h.closed(),1);
});
