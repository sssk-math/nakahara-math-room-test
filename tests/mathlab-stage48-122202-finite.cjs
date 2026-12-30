'use strict';
// Test-only exposure of request-local finite domains, no product bytes changed.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),Module=require('node:module'),A=require('node:assert/strict');
const filename=path.join(__dirname,'../mathlab/122202_mathlab.js'),source=fs.readFileSync(filename,'utf8'),sha=x=>crypto.createHash('sha256').update(x).digest('hex');
const before='return Object.freeze({metadata,generate,getQuestionIdentity,getQuestionLabel})',after='return Object.freeze({metadata,generate,getQuestionIdentity,getQuestionLabel,_auditPools:prepare,_auditCaps:CAPS,_auditShortage:proofShortage})';
A.equal(source.split(before).length,2);const changed=source.replace(before,after);const m=new Module(filename,module);m.filename=filename;m.paths=Module._nodeModulePaths(path.dirname(filename));m._compile(changed,filename);
const adapter=m.exports;const names=['S1','S2','S3','S4','S5','early','middle','late'];const data={};const dirs=process.argv[2];fs.mkdirSync(dirs,{recursive:true});const signs=i=>{let g=Math.floor(i/4),s=i%4;return [[1,3,5,6].includes(g)?-1:1,s>=2?-1:1,s%2?-1:1]};
for(let i=0;i<8;i++){
 const p=adapter._auditPools(adapter._auditCaps[i]);const ids={},cells={},keys=new Set;
 for(let j=0;j<28;j++){const g=Math.floor(j/4),op=g<4?'M':g<6?'D':'N',arr=op==='D'?[...p.D]:[[0,p[op]]],sg=signs(j);ids[j]=0;
  for(const[t,items]of arr){ids[j]+=items.length;if(op==='D')cells[[j,Math.floor(t/9),Math.floor(t%9/3),t%3].join(',')]=items.length;for(const c of items)keys.add(JSON.stringify([op,...c.map((v,z)=>sg[z]*v)]))}
 }
 // A fully excluded valid mathematical domain proves history shortage; empty history must not.
 A.equal(adapter._auditShortage(p,i<5,i<5?i:i-5,keys),true);A.equal(adapter._auditShortage(p,i<5,i<5?i:i-5,new Set),false);
 data[names[i]]={ids,cells,keys:keys.size,rawCandidates:Object.values(ids).reduce((a,b)=>a+b,0),fullHistoryShortage:true,emptyHistoryShortage:false};
}
fs.writeFileSync(path.join(dirs,'candidate-pools.json'),JSON.stringify(data,null,2)+'\n');fs.writeFileSync(path.join(dirs,'finite-test-source-transform.json'),JSON.stringify({sourceSHA256:sha(source),transformedSHA256:sha(changed),before,after,scope:'test-only exposure of mathematical domains and necessary-deficit proof; not arbitrary full-set exhaustion proof'},null,2)+'\n');console.log('8 domain snapshots',Object.values(data).reduce((a,b)=>a+b.rawCandidates,0));
