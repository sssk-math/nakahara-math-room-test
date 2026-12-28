const fs=require('fs'),path=require('path'),assert=require('assert/strict'),crypto=require('crypto');
const root=path.resolve(__dirname,'../..'),d=path.join(__dirname,'site/dist'),baseline=require(d+'/baseline.json');
assert.equal(baseline.commit,'c789a7d2e78fba4d1fae057ac1e895a4d940efc7');
for(const f of baseline.files){const b=fs.readFileSync(path.join(root,f.path));assert.equal(crypto.createHash('sha256').update(b).digest('hex'),f.sha256,f.path);let to=path.join(d,f.path);fs.mkdirSync(path.dirname(to),{recursive:true});fs.writeFileSync(to,b)}
const normal=fs.readFileSync(d+'/mathlab/mathlab.html','utf8');fs.writeFileSync(d+'/mathlab/fault.html',normal.replace('<head>','<head><script src="fault-inject.js"></script>',1));
console.log('fixed product 38/38 matched');
