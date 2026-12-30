'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');const p=process.argv[2];
const rows=name=>fs.readFileSync(path.join(p,name+'.jsonl'),'utf8').trim().split('\n').map(JSON.parse);
const a=rows('additional'),b=rows('additional-replay'),mismatch=[];let count=0;assert.equal(a.length,3000);assert.equal(b.length,3000);
for(let i=0;i<a.length;i++){const x=a[i],y=b[i];count+=x.request.count;if(JSON.stringify([x.tag,x.request,x.result,x.labels,x.identities])!==JSON.stringify([y.tag,y.request,y.result,y.labels,y.identities])||x.result?.ok!==true)mismatch.push(i)}
assert.equal(count,20000);fs.writeFileSync(path.join(p,'additional-comparison.json'),JSON.stringify({sets:a.length,questions:count,mismatches:mismatch,pass:!mismatch.length},null,2)+'\n');assert.equal(mismatch.length,0)
