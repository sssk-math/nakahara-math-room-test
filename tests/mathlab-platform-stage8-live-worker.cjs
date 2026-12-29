'use strict';
const A=require('node:assert/strict'),{chromium}=require('playwright'),crypto=require('node:crypto'),fs=require('node:fs'),path=require('node:path');
const base=process.env.BASE_URL, root=path.join(__dirname,'../mathlab'),E=require(root+'/mathlab_engine.js');
global.MathLABEngine=E;
const ids=['112101','112102','112103','112104','112201','112202','112203','112204'];
(async()=>{
 const b=await chromium.launch({headless:true,args:['--no-sandbox']}); const rows=[], requests=[];
 try {
 for(const id of ids){
  const c=await b.newContext(),p=await c.newPage();
  try {
   await c.addInitScript(()=>{if(!sessionStorage.getItem('stage8-synthetic-init')){localStorage.setItem('mathlab_number','9999');localStorage.setItem('mathlab_nickname','合成検証専用');sessionStorage.setItem('stage8-synthetic-init','1')}});
   p.on('request',r=>requests.push(r.url()));p.on('worker',w=>requests.push(w.url()));
   await p.goto(base+'/mathlab/mathlab.html?material='+id);
   await p.locator('#startMaterialNumber').waitFor({state:'visible',timeout:30000});
   await p.waitForFunction(()=>document.querySelector('#versionLabel')?.textContent==='ver.7.09');
   const M=require(root+'/'+id+'_mathlab.js'),meta=M.metadata;
   A.deepEqual(await p.evaluate(()=>MathLabMaterial.metadata),JSON.parse(JSON.stringify(meta)));
   const before=await p.evaluate(()=>Object.fromEntries(Object.entries(localStorage)));
   for(const phase of meta.examConfig.phases){
    const seed=crypto.createHash('sha256').update('stage8-live|'+id+'|'+phase).digest('hex').slice(0,32);
    const request={material:id,mode:'exam',phase,seed,count:meta.examConfig.questionCount,previous:[]};
    const actual=await p.evaluate(async({request,meta})=>{const ctl=MathLABGenerationControl.create();const start=performance.now(),result=await ctl.start(request,meta,()=>true);return {result,ms:performance.now()-start}},{request,meta});
    A.ok(actual.result.ok,JSON.stringify(actual));A.ok(actual.ms<3000,JSON.stringify(actual));const replay=await E.execute(request,M); A.deepEqual(actual.result,replay);
    rows.push({id,phase,mode:'exam',ms:actual.ms,questions:actual.result.set.questions.length,exact:true});console.log('PASS',id,phase,actual.ms);
   }
   const request={material:id,mode:'practice',phase:1,seed:E.practiceSeed(meta,1),count:100,previous:[]};
   const actual=await p.evaluate(async({request,meta})=>{const ctl=MathLABGenerationControl.create();const start=performance.now(),result=await ctl.start(request,meta,()=>true);return {result,ms:performance.now()-start}},{request,meta});
   A.ok(actual.result.ok,JSON.stringify(actual));A.ok(actual.ms<3000);A.deepEqual(actual.result,await E.execute(request,M));
   rows.push({id,phase:1,mode:'practice',ms:actual.ms,questions:100,exact:true});console.log('PASS',id,'practice',actual.ms);
   A.deepEqual(await p.evaluate(()=>Object.fromEntries(Object.entries(localStorage))),before);
   await p.reload();await p.locator('#startMaterialNumber').waitFor({state:'visible',timeout:30000});A.deepEqual(await p.evaluate(()=>Object.fromEntries(Object.entries(localStorage))),before);
  }finally{await c.close()}
 }
 A.equal(rows.filter(x=>x.mode==='exam').length,17);A.equal(rows.filter(x=>x.mode==='practice').length,8);
 A.ok(requests.some(x=>x.endsWith('mathlab_generation_worker.js?v=6.64')));A.ok(requests.some(x=>x.endsWith('mathlab_generation_control.js?v=6.64')));
 fs.writeFileSync('evidence/live-worker.json',JSON.stringify({browser:b.version(),rows,requests},null,2));console.log(JSON.stringify({passed:rows.length,questions:rows.reduce((s,x)=>s+x.questions,0),max:Math.max(...rows.map(x=>x.ms))}));
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
