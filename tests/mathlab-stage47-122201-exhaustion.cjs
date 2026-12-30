'use strict';
// Safety test: observe the actual product's normal candidate contract, and
// isolated instrumentation to force an empty candidate domain. The latter is
// explicitly non-production and is not a mathematical exhaustion proof.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto'),Module=require('node:module'),A=require('node:assert/strict'),test=require('node:test');
const root=path.join(__dirname,'../mathlab'),file=path.join(root,'122201_mathlab.js'),E=require(root+'/mathlab_engine.js'),G=require(file),m=G.metadata;
const req={material:'122201',mode:'practice',phase:1,count:100,seed:E.practiceSeed(m,1),previous:[]};
test('formal seed mismatch rejected by actual product E.execute; wrong count/history and malformed seed never adopt',async()=>{
 for(const r of [{...req,seed:'arbitrary-unregistered'},{...req,count:99},{...req,seed:''},{...req,previous:[{}]},{...req,phase:6}]){
  const v=await E.execute(r,G);A.equal(v.ok,false,JSON.stringify(v));A.equal('set' in v,false);
 }
});
test('isolated no-candidate injection safely refuses normal request; not a proved department-wide exhaustion',async()=>{
 const s=fs.readFileSync(file,'utf8'),before='function domain(s,ct,ot,div){',after=before+' return []; // synthetic empty candidate domain only\n';
 A.equal(s.split(before).length,2);const t=s.replace(before,after),mod=new Module(file,module);mod.filename=file;mod.paths=Module._nodeModulePaths(path.dirname(file));mod._compile(t,file);
 const hash=x=>crypto.createHash('sha256').update(x).digest('hex');
 console.log(JSON.stringify({test:'synthetic empty domain',sourceSHA256:hash(s),transformedSHA256:hash(t),before,after}));
 const v=await E.execute(req,mod.exports);A.deepEqual(v,{ok:false,code:'SEARCH_LIMIT_UNPROVEN'});
});
