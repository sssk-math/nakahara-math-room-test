'use strict';
// Separate isolated helper-only backward compatibility regression. Does not
// modify product/real data or replace the native file-picker check.
const assert=require('assert/strict'),fs=require('fs'),{chromium,webkit,devices}=require('playwright');
const name=process.argv[2]||'chromium',engine=name==='webkit'?webkit:chromium;
(async()=>{
 const browser=await engine.launch(name==='webkit'?{headless:true}:{headless:true,args:['--no-sandbox']});
 const c=await browser.newContext(name==='webkit'?{...devices['iPad Pro 11 landscape'],viewport:{width:960,height:640},acceptDownloads:true}:{viewport:{width:960,height:640},acceptDownloads:true});
 try{
 const p=await c.newPage();p.setDefaultTimeout(10000);await p.goto('http://127.0.0.1:4173/');await p.locator('.case-row').first().waitFor();
 const inserted=await p.evaluate(()=>new Promise(resolve=>{
  const req=indexedDB.open('stage13-evidence-v1',1);req.onupgradeneeded=()=>req.result.createObjectStore('files',{keyPath:'id'});
  req.onerror=()=>resolve({ok:false,phase:'fixture-open',error:String(req.error)});
  req.onsuccess=()=>{const db=req.result,tx=db.transaction('files','readwrite'),write=tx.objectStore('files').put({id:'legacy-fixture',caseId:'112101-A',device:'PC',name:'legacy.txt',type:'text/plain',blob:new Blob(['legacy exact bytes'],{type:'text/plain'}),recordedAt:'2026-12-28T00:00:00Z'});
   tx.oncomplete=()=>{db.close();resolve({ok:true})};tx.onabort=()=>{db.close();resolve({ok:false,phase:'legacy fixture write',error:String(write.error||tx.error)})};
  }
 }));
 assert.equal(inserted.ok,true,JSON.stringify(inserted));
 await p.reload();await p.locator('#evidenceList').filter({hasText:'legacy.txt'}).waitFor();let dl=p.waitForEvent('download');await p.locator('#export').click();let d=await dl,j=JSON.parse(fs.readFileSync(await d.path()));
 assert.equal(j.evidence.length,1);assert.equal(j.evidence[0].id,'legacy-fixture');assert.equal(j.evidence[0].dataUrl.split(',')[1],Buffer.from('legacy exact bytes').toString('base64'));
 const still=await p.evaluate(()=>new Promise((resolve,reject)=>{const r=indexedDB.open('stage13-evidence-v1',1);r.onerror=()=>reject(r.error);r.onsuccess=()=>{const db=r.result,t=db.transaction('files','readonly'),g=t.objectStore('files').get('legacy-fixture');g.onsuccess=()=>resolve({hasBlob:g.result.blob instanceof Blob,dataUrl:'dataUrl' in g.result,size:g.result.blob.size});g.onerror=()=>reject(g.error);t.oncomplete=()=>db.close()}}));
 assert.deepEqual(still,{hasBlob:true,dataUrl:false,size:18});console.log('PASS',name,'legacy record retained in original Blob format; exact export');
 fs.writeFileSync('evidence/helper-legacy-'+name+'.json',JSON.stringify({name,browser:browser.version(),pass:true,record:still,format:1},null,2));
 }finally{await c.close();await browser.close()}
})().catch(e=>{console.error('FAIL',name,e);process.exitCode=1});
