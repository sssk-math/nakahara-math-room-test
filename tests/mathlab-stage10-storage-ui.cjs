/* Independent isolated product-UI regression: actual pages, fresh browser contexts, no user records. */
const {chromium}=require('playwright'),assert=require('node:assert/strict'),http=require('node:http'),fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const types={'.html':'text/html','.js':'text/javascript','.css':'text/css','.svg':'image/svg+xml','.png':'image/png','.woff2':'font/woff2'};
const server=http.createServer((req,res)=>{const rel=decodeURIComponent(new URL(req.url,'http://localhost').pathname);const f=path.resolve(root,'.'+rel);if(!f.startsWith(root+path.sep)||!fs.existsSync(f)||!fs.statSync(f).isFile()){res.writeHead(404).end();return}res.setHeader('Content-Type',types[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(res)});
const ids=['112101','112102','112103','112104','112201','112202','112203','112204'];const out=[];async function run(name,fn){try{await fn();out.push({name,pass:true});console.log('PASS',name)}catch(e){out.push({name,pass:false,issue:String(e)});console.error('FAIL',name,e)}}
(async()=>{
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const base='http://127.0.0.1:'+server.address().port;
 const browser=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{})});
 try{
 for(const id of ids)await run('legacy protection and record display '+id,async()=>{
  const c=await browser.newContext();try{
   const p=await c.newPage();p.setDefaultTimeout(20000);
   const key='mathlab_test_'+id,other='mathlab_test_999999',prod='mathlab_'+id;
   const old=JSON.stringify({practice:{problems:{},totalCorrect:0,totalIncorrect:0},round:{currentRound:null,roundRecords:[]},exam:{summary:{attemptCount:4},history:null},unknown:{unique:'keep-'+id}});
   await p.addInitScript(({key,other,prod,old})=>{if(!sessionStorage.getItem('storage-ui-fixture')){localStorage.setItem('mathlab_number','9999');localStorage.setItem('mathlab_nickname','MathLAB MASTER');localStorage.setItem(key,old);localStorage.setItem(other,'other-material');localStorage.setItem(prod,'production-sentinel');sessionStorage.setItem('storage-ui-fixture','1')}},{key,other,prod,old});
   await p.goto(base+'/mathlab/mathlab.html?material='+id,{waitUntil:'domcontentloaded'});await p.locator('#appTitle').waitFor({state:'visible'});
   await p.waitForFunction(()=>typeof window.MathLabStorageGate==='object');
   await p.waitForTimeout(350);
   const sample=()=>p.evaluate(({key,other,prod})=>[localStorage.getItem(key),localStorage.getItem(other),localStorage.getItem(prod),localStorage.getItem('mathlab_number')],{key,other,prod});
   assert.deepEqual(await sample(),[old,'other-material','production-sentinel','9999']);
   const failure=p.locator('#learningSaveFailureDialog button');if(await failure.isVisible())await failure.click();
   const record=p.locator('[data-menu="学習記録"]');await record.click();await p.locator('#recordScreen').waitFor({state:'visible'});await p.waitForTimeout(150);assert.deepEqual(await sample(),[old,'other-material','production-sentinel','9999']);
  }finally{await c.close()}
 });
 for(const id of ids)await run('fresh schema v2 and practice entry '+id,async()=>{
  const c=await browser.newContext();try{
   const p=await c.newPage();p.setDefaultTimeout(30000);
   const key='mathlab_test_'+id,prod='mathlab_'+id;
   await p.addInitScript(({key,prod})=>{if(!sessionStorage.getItem('storage-ui-fresh')){localStorage.setItem('mathlab_number','9999');localStorage.setItem(prod,'production-sentinel');sessionStorage.setItem('storage-ui-fresh','1')}},{key,prod});
   await p.goto(base+'/mathlab/mathlab.html?material='+id,{waitUntil:'domcontentloaded'});await p.locator('#appTitle').waitFor({state:'visible'});
   await p.waitForFunction(k=>{const r=localStorage.getItem(k);try{return JSON.parse(r)?.schemaVersion===2&&JSON.parse(r)?.round?.currentRound?.questionOrder?.length===100}catch{return false}},key);
   const before=await p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);
   assert.match(before.practice.resetEpoch,/^[0-9a-f]{32}$/);assert.match(before.exam.resetEpoch,/^[0-9a-f]{32}$/);
   assert.equal(before.exam.phases.early.examCount,0);
   await p.locator('[data-menu="問題演習"]').click();await p.locator('#selectionScreen').waitFor({state:'visible'});
   await p.locator('#selectionGrid button').first().click();await p.locator('#practiceScreen').waitFor({state:'visible'});
   assert.equal(await p.evaluate(k=>localStorage.getItem(k),prod),'production-sentinel');
   const after=await p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);assert.equal(after.practice.resetEpoch,before.practice.resetEpoch);assert.deepEqual(after.exam,before.exam);
   if(id==='112101'){
    const firstId=before.round.currentRound.questionOrder[0],q=before.round.currentRound.questions[firstId];
    // 112101 is now the formal adapter: exact reduced pair, independently
    // check integer addition from the generated statement before UI entry.
    assert(Array.isArray(q.answer)&&q.answer.length===2&&Number.isInteger(q.answer[0])&&q.answer[1]===1,'formal integer answer pair');
    assert.equal(q.terms.length,2);assert.deepEqual(q.ops,['+']);
    assert.ok(q.terms.every(t=>Array.isArray(t)&&t.length===2&&Number.isInteger(t[0])&&t[1]===1));
    const numericAnswer=q.terms[0][0]+q.terms[1][0];assert.deepEqual(q.answer,[numericAnswer,1]);
    for(const digit of String(numericAnswer))await p.locator('[data-math-key='+JSON.stringify(digit)+']').first().click();
    await p.locator('#judgeDerivationButton').click();
    await p.waitForFunction(({key,firstId})=>JSON.parse(localStorage.getItem(key))?.round?.currentRound?.progress?.[firstId]?.isCleared===true,{key,firstId});
    const completed=await p.evaluate(k=>JSON.parse(localStorage.getItem(k)),key);assert.equal(completed.practice.resetEpoch,before.practice.resetEpoch);assert.deepEqual(completed.exam,before.exam);
   }

  }finally{await c.close()}
 });
 await run('registration refuses unavailable IndexedDB',async()=>{
  const c=await browser.newContext();try{
   const p=await c.newPage();
   await p.addInitScript(()=>{Object.defineProperty(window,'indexedDB',{configurable:true,get:()=>undefined})});
   await p.goto(base+'/mathlab/index.html',{waitUntil:'domcontentloaded'});await p.locator('#registration').waitFor({state:'visible'});
   await p.locator('#studentNo').fill('1234');await p.locator('#regForm button[type="submit"]').click();await p.waitForTimeout(350);
   assert.equal(await p.evaluate(()=>localStorage.getItem('mathlab_number')),null);assert.equal(await p.evaluate(()=>localStorage.getItem('mathlab_nickname')),null);assert.equal(await p.locator('#registration').isVisible(),true);
  }finally{await c.close()}
 });
 }finally{await browser.close();server.close();}
 fs.writeFileSync('stage10-storage-ui.json',JSON.stringify(out,null,2));console.log('UI total',out.length,'pass',out.filter(x=>x.pass).length);if(out.some(x=>!x.pass))process.exitCode=1;
})().catch(e=>{console.error(e);server.close();process.exitCode=1});
