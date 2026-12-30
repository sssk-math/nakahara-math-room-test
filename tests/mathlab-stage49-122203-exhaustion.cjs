'use strict';
// Isolated source mutation fault injection; product remains byte-identical.
const fs=require('fs'),path=require('path'),Module=require('module'),crypto=require('crypto'),assert=require('assert/strict');
const out=process.argv[2];if(!out)throw Error('Specify evidence JSON output');
const root=path.resolve(__dirname,'..'),product=path.join(root,'mathlab','122203_mathlab.js'),E=require(path.join(root,'mathlab','mathlab_engine.js')),A=require(product),source=fs.readFileSync(product,'utf8');
const sha=x=>crypto.createHash('sha256').update(x).digest('hex');
function fault(before,after){
 assert.equal(source.split(before).length,2,'one transformation site only');
 const text=source.replace(before,after),mod=new Module(product,module);mod.filename=product;mod.paths=Module._nodeModulePaths(path.dirname(product));mod._compile(text,product);return{adapter:mod.exports,before,after,sourceSHA256:sha(source),transformedSHA256:sha(text)}
}
(async()=>{
 const exhausted=fault('for(let j=0;j<attempts;j++){const q=candidate(id,s,r,phase);','for(let j=0;j<0;j++){const q=candidate(id,s,r,phase);');
 const practice=fault('for(let trial=0;trial<1600;trial++){','for(let trial=0;trial<0;trial++){');
 const outcomes=[];
 const req=(phase,previous=[],seed='122203-exhaustion-test:'+phase)=>({material:'122203',mode:'exam',phase,count:phase==='early'?6:5,seed,previous});
 for(const phase of ['early','late']){
  const r=req(phase),good=await E.execute(r,A);
  assert.equal(good.ok,true);
  const history=good.set.questions;
  const tests=[['empty-sampled-domain',req(phase),exhausted.adapter,'SEARCH_LIMIT_UNPROVEN'],['empty-sampled-domain-with-valid-history',req(phase,history),exhausted.adapter,'SEARCH_LIMIT_UNPROVEN'],['invalid-history-length',req(phase,history.slice(1)),A,'INVALID_REQUEST'],['invalid-history-math',req(phase,history.map((q,i)=>i===0?{...q,answer:{...q.answer,coefficient:[9999,1]}}:q)),A,'INVALID_REQUEST'],['invalid-count',{...r,count:r.count+1},A,'INVALID_COUNT']];
  for(const [name,request,adapter,expected]of tests){const result=await E.execute(request,adapter);assert.equal(result.ok,false);assert.equal(result.code,expected);assert.equal(result.set,undefined);outcomes.push({phase,name,expected,result,request})}
 }
 const r={material:'122203',mode:'practice',phase:1,count:100,seed:E.practiceSeed(A.metadata,1),previous:[]};
 const good=await E.execute(r,A),fail=await E.execute(r,practice.adapter);
 assert.equal(good.ok,true);assert.deepEqual(fail,{ok:false,code:'SEARCH_LIMIT_UNPROVEN'});outcomes.push({phase:1,name:'zero-practice-sampling-budget',request:r,result:fail});
 const result=await E.execute({...r,phase:2,seed:E.practiceSeed(A.metadata,2),previous:good.set.questions.slice(1)},A);
 assert.deepEqual(result,{ok:false,code:'INVALID_REQUEST'});outcomes.push({phase:2,name:'truncated-practice-history',result});
 const {adapter:e,...ep}=exhausted,{adapter:p,...pp}=practice;
 assert.equal(sha(fs.readFileSync(product)),sha(source));fs.writeFileSync(out,JSON.stringify({sourceSHA256:sha(source),transforms:[ep,pp],outcomes,passed:outcomes.length,unprovenDepletion:true,productUnchanged:true},null,2)+'\n');console.log('pass',outcomes.length)
})().catch(e=>{console.error(e);process.exitCode=1})
