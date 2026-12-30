'use strict';
// Finite *cell* comparison, independently audited by the Python oracle. This
// exact source instrumentation is test-only and does not alter product bytes,
// and does not claim a full stage-level mathematical exhaustion proof.
const fs=require('node:fs'),path=require('node:path'),Module=require('node:module'),crypto=require('node:crypto'),A=require('node:assert/strict');
const filename=path.join(__dirname,'../mathlab/122201_mathlab.js'),src=fs.readFileSync(filename,'utf8'),hash=x=>crypto.createHash('sha256').update(x).digest('hex');
const before='return Object.freeze({metadata,generate,getQuestionIdentity,getQuestionLabel})';
const expose=before.replace('getQuestionLabel}','getQuestionLabel,_finiteDomain:domain}');
A.equal(src.split(before).length,2);const changed=src.replace(before,expose);
const mod=new Module(filename,module);mod.filename=filename;mod.paths=Module._nodeModulePaths(path.dirname(filename));mod._compile(changed,filename);
const G=mod.exports,A_S=[[1,1],[1,-1],[-1,1],[-1,-1]],kinds=['I','F','D'],out=[];const cmp=(a,b)=>a[0]-b[0]||a[1]-b[1];
for(let stage=0;stage<5;stage++)for(let id=0;id<9;id++)for(let ot=0;ot<3;ot++){
 const ct=id%3,div=id>=6;if(stage===0&&(ct===1&&ot===2||ct===2&&ot===1))continue;
 const groups=G._finiteDomain(stage,ct,ot,div);
 for(const [sign,[cs,os]]of A_S.entries()){
  const keys=new Set(),features={};let candidates=0;
  for(const[feat,arr]of groups){features['('+(feat>>1)+', '+(feat%2)+')']=arr.length;candidates+=arr.length;
    for(const x of arr){const c=[x.ca[0]*cs,x.ca[1]],o=[x.oa[0]*os,x.oa[1]];keys.add(JSON.stringify(div?['Q',c,o]:['M',...[c,o].sort(cmp)]))}
  }out.push({stage:stage+1,id,other:kinds[ot],sign,candidates,distinct_keys:keys.size,features})
 }
}
A.equal(out.length,516);A.ok(out.every(x=>x.candidates>0));
const dir=process.argv[2];fs.mkdirSync(dir,{recursive:true});
fs.writeFileSync(path.join(dir,'candidate-pools.json'),JSON.stringify(out,null,2)+'\n');
fs.writeFileSync(path.join(dir,'finite-test-source-transform.json'),JSON.stringify({sourceSHA256:hash(src),transformedSHA256:hash(changed),before,after:expose,scope:'test-only finite request-local generator domain; compare conservative approved subset and do not infer complete-stage exhaustion'},null,2)+'\n');
console.log(JSON.stringify({cells:out.length,rawCandidates:out.reduce((n,x)=>n+x.candidates,0),productSHA:hash(src)}));
