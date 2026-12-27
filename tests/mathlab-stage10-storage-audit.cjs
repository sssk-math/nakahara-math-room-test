/* Static boundary check. Only the shared gate may mutate browser storage in product files. */
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const dir=path.resolve(__dirname,'../mathlab');
const files=fs.readdirSync(dir).filter(n=>/\.(html|js)$/.test(n));const writers=[];
for(const name of files){
 const text=fs.readFileSync(path.join(dir,name),'utf8');
 const regex=/(?:\.setItem\s*\(|\.removeItem\s*\(|(?:localStorage|sessionStorage)\s*(?:\.clear\s*\(|\[[^\]]+\]\s*=))/g;
 for(const m of text.matchAll(regex))writers.push({file:name,line:text.slice(0,m.index).split('\n').length,expression:m[0]});
}
assert.ok(writers.length>0,'gate has write operation');
assert.deepEqual([...new Set(writers.map(w=>w.file))],['mathlab_storage_gate.js'],'only gate may mutate LocalStorage');
for(const name of ['index.html','mathlab.html']){
 const text=fs.readFileSync(path.join(dir,name),'utf8');
 assert.match(text,/mathlab_storage_gate\.js/);
 assert.match(text,/MathLabStorageGate/);
}
assert.ok(files.filter(n=>/^112\d{3}_mathlab\.js$/.test(n)).length===8);
console.log(JSON.stringify({scanned:files.length,writeSites:writers,unmanaged:0},null,2));
