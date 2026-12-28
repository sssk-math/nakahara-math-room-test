'use strict';
const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict'),crypto=require('crypto'),path=require('path');
const dir=path.join(__dirname,'site/dist/mathlab'),schema=require(dir+'/mathlab_storage_schema.js');
const ids=['112101','112102','112103','112104','112201','112202','112203','112204'];
(async()=>{
const records={},metadata={};
for(const id of ids){
 const c=vm.createContext({console,crypto:crypto.webcrypto,performance,structuredClone,setTimeout,clearTimeout});c.window=c;
 vm.runInContext(fs.readFileSync(dir+'/mathlab_engine.js','utf8'),c);vm.runInContext(fs.readFileSync(dir+'/'+id+'_mathlab.js','utf8'),c);
 metadata[id]=JSON.parse(JSON.stringify(c.MathLabMaterial.metadata));
 assert.equal(c.MathLABEngine.metadataValid(c.MathLabMaterial.metadata),true); assert.equal(metadata[id].materialId,id);
 records[id]={}; c.fixturePrevious=[];
 for(let phase=1;phase<=5;phase++){
  const x=await vm.runInContext('MathLABEngine.execute({material:MathLabMaterial.metadata.materialId,mode:"practice",phase:'+phase+',seed:MathLABEngine.practiceSeed(MathLabMaterial.metadata,'+phase+'),count:100,previous:fixturePrevious.slice()},MathLabMaterial)',c);
  assert.equal(x.ok,true,id+':'+phase+':'+JSON.stringify(x)); const set=JSON.parse(JSON.stringify(x.set));assert.equal(set.questions.length,100);
  assert(set.questions.every(q=>{let [n,d]=q.terms[0].map(BigInt);if(q.ops[0]==='recip')[n,d]=[d,n];else for(let i=0;i<q.ops.length;i++){const [a,b]=q.terms[i+1].map(BigInt);if(q.ops[i]==='+'){n=n*b+a*d;d*=b}else if(q.ops[i]==='-'){n=n*b-a*d;d*=b}else if(q.ops[i]==='*'){n*=a;d*=b}else if(q.ops[i]==='/'){n*=b;d*=a}else return false}return d!==0n&&n*BigInt(q.answer[1])===d*BigInt(q.answer[0]);}));
  records[id][phase]=set;vm.runInContext('fixturePrevious.push(...'+JSON.stringify(set.questions)+')',c);
 }
 console.log(id,metadata[id].examConfig.phases, '500 deterministic, independent arithmetic PASS');
}
fs.writeFileSync('site/dist/fixtures.json',JSON.stringify({metadata,sets:records}));
})().catch(e=>{console.error(e);process.exit(1)})
