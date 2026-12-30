'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),Module=require('node:module'),A=require('node:assert/strict'),test=require('node:test');
const root=path.join(__dirname,'../mathlab'),file=path.join(root,'122202_mathlab.js'),E=require(root+'/mathlab_engine.js'),G=require(file),m=G.metadata;
const r={material:'122202',mode:'practice',phase:1,count:100,seed:E.practiceSeed(m,1),previous:[]};
test('formal production seed/count/history/phase guard',async()=>{for(const req of [{...r,seed:'arbitrary-unregistered'},{...r,count:99},{...r,seed:''},{...r,previous:[{}]},{...r,phase:6}]){const v=await E.execute(req,G);A.equal(v.ok,false);A.equal('set'in v,false)}});
test('forced bounded technical search failure remains unproven despite intact finite candidates',async()=>{
 const s=fs.readFileSync(file,'utf8'),before='function select(p,seq,forbid,opt,r,caps,full){',after=before+' return null; // isolated search failure only\n';
 A.equal(s.split(before).length,2);const t=s.replace(before,after),mod=new Module(file,module);mod.filename=file;mod.paths=Module._nodeModulePaths(path.dirname(file));mod._compile(t,file);
 const sha=x=>crypto.createHash('sha256').update(x).digest('hex');console.log(JSON.stringify({sourceSHA256:sha(s),transformedSHA256:sha(t),before,after}));
 A.deepEqual(await E.execute(r,mod.exports),{ok:false,code:'SEARCH_LIMIT_UNPROVEN'});
});
