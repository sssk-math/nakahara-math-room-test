'use strict';
// Formal release collection regression: 10 opened materials against the previous 9; isolated synthetic data only.
// Usage: node tests/122101-collection-browser.cjs <candidate checkout> <df017448 baseline checkout> <evidence dir> [chromium|webkit] [pc|ipad-portrait]
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http'),crypto=require('node:crypto');
const [candArg,baseArg,outArg,engine='chromium',device='pc']=process.argv.slice(2);
assert(candArg&&baseArg&&outArg);
const roots={candidate:path.resolve(candArg,'mathlab'),baseline:path.resolve(baseArg,'mathlab')},out=path.resolve(outArg); fs.mkdirSync(out,{recursive:true});
const api=(n)=>require(path.join(roots.candidate,n)),E=api('mathlab_engine.js'),S=api('mathlab_storage_schema.js'),R=api('mathlab_records.js');
const ids=['112101','112102','112103','112104','112201','112202','112203','112204','122101','122201'],pe='1'.repeat(32),ee='2'.repeat(32),now='2026-12-31T00:00:00Z',sha=v=>crypto.createHash('sha256').update(v).digest('hex');
async function fixture(id){
 const M=api(id+'_mathlab.js'),m=M.metadata;
 if(m.questionType==='linear')assert(S.registerMaterial(m));
 const d=S.newRecord({materialId:id,practiceEpoch:pe,examEpoch:ee}),phase='early',cfg=E.resolveExamConfig(m,phase),seed='f'.repeat(32),res=await E.execute({material:id,mode:'exam',phase,seed,count:cfg.questionCount,previous:[]},M);
 assert(res.ok,JSON.stringify(res));const q=res.set.questions;
 Object.assign(d.exam.phases.early,{examCount:9,clearCount:9,noMistakeClearCount:9,totalCorrect:9*cfg.questionCount,bestTime:1200,lastExamAt:'2026-12-30T00:00:00Z'});
 const outcome={examId:'a'.repeat(32),phase,examDate:now,result:'clear',elapsedMs:999,correctCount:q.length,incorrectCount:0,rowTimeoutCount:0,noMistakeQuestionCount:q.length,configVersion:'6.72',generationVersion:m.generationVersion,...(m.questionType==='linear'?{problemSetId:m.problemSetId,examSettings:S.settingsFor(id,phase)}:{}),seed,questionIdentities:q.map(question=>E.getQuestionIdentity(M,question,{mode:'exam',phase})),questions:q.map(question=>({question,started:true,answers:[{kind:'judge',value:'synthetic',result:'correct',stage:1}],finalCorrect:true})),consecutiveCorrectCount:q.length,streaks:{phase:{current:q.length,max:q.length},material:{current:q.length,max:q.length}},clear:true,perfect:true};
 const v=R.prepareExamResult(JSON.stringify(d),{materialId:id,resetEpoch:ee,result:outcome});assert.equal(v.awards.length,3);return v.raw;
}
const mime={'.js':'application/javascript','.html':'text/html; charset=utf-8','.css':'text/css','.png':'image/png','.svg':'image/svg+xml'};
const server=http.createServer((req,res)=>{
 const u=new URL(req.url,'http://localhost'),m=/^\/(candidate|baseline)\/mathlab\/(.+)$/.exec(u.pathname);
 if(!m){res.writeHead(404);return res.end()}
 const dir=roots[m[1]],file=path.resolve(dir,m[2]);
 if(!file.startsWith(dir+path.sep)||!fs.existsSync(file)||!fs.statSync(file).isFile()){res.writeHead(404);return res.end()}
 res.writeHead(200,{'Content-Type':mime[path.extname(file)]||'application/octet-stream','Cache-Control':'no-store'});res.end(fs.readFileSync(file));
});
async function main(){
 const raw={};for(const id of ids)raw[id]=await fixture(id);
 const conflictingMeta=JSON.parse(JSON.stringify(api('122201_mathlab.js').metadata));conflictingMeta.examConfig.phaseSettings.early.rowTimeSeconds++;
 const pw=require('playwright');
 const options={headless:true};if(process.env.CHROMIUM_PATH&&engine==='chromium')Object.assign(options,{executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox','--disable-dev-shm-usage']});
 const browser=await pw[engine].launch(options);
 await new Promise(r=>server.listen(0,'127.0.0.1',r));const port=server.address().port;
 const contextOptions=device==='ipad-portrait'?{viewport:{width:810,height:1080},deviceScaleFactor:2,isMobile:engine==='webkit',hasTouch:true}:device==='ipad-landscape'?{viewport:{width:1080,height:810},deviceScaleFactor:2,isMobile:engine==='webkit',hasTouch:true}:{viewport:{width:1280,height:850}};
 async function visit(which,conflict=false){
  const context=await browser.newContext(contextOptions),page=await context.newPage(),requests=[],errors=[];
  page.on('request',r=>requests.push(r.url()));page.on('pageerror',e=>errors.push(e.message));
  await page.addInitScript(({records,conflictingMeta})=>{
   if(!sessionStorage.getItem('syntheticInitialized')){
      localStorage.setItem('mathlab_number','9999');localStorage.setItem('mathlab_nickname','Synthetic');
      Object.entries(records).forEach(([id,text])=>localStorage.setItem('mathlab_test_'+id,text));sessionStorage.setItem('syntheticInitialized','yes');
   }
   if(conflictingMeta)Object.defineProperty(window,'MathLabStorageSchema',{configurable:true,set(s){Object.defineProperty(window,'MathLabStorageSchema',{value:s,writable:true,configurable:true});window.__syntheticConflict=s.registerMaterial(conflictingMeta);}});
  },{records:raw,conflictingMeta:conflict?conflictingMeta:null});
  await page.goto('http://127.0.0.1:'+port+'/'+which+'/mathlab/index.html',{waitUntil:'load'});
  await page.waitForFunction(()=>{const el=document.querySelector('main[aria-label="数学LAB 教室一覧"]');return el&&!el.inert&&el.style.visibility==='visible';});
  await page.locator('#collectionEntry').click();
  await page.locator('#collectionView').waitFor({state:'visible'}); 
  // Date-proven sigma-I icons appear when all legitimate fixtures were read.
  await page.waitForFunction(expectedCount=>{const rows=[...document.querySelectorAll('.collection-row')];return rows.length===expectedCount&&rows.every(row=>row.querySelectorAll('.collection-summary-slot img').length>=3)},which==='candidate'?10:9);
  const rows=[];
  for(const id of (which==='candidate'?ids:ids.slice(0,9))){
   const row=page.locator('.collection-row[data-material-id="'+id+'"]');
   const warning=await row.locator('.collection-row-warning').isVisible();
   const summary=await row.innerText();await row.click();
   await page.locator('#collectionDialog').waitFor({state:'visible'});
   const detail=page.locator('#collectionDialogDetail'),text=await detail.innerText(),unknown=(text.match(/回数・残数：不明/g)||[]).length,count10=(text.match(/累積 10回/g)||[]).length;
   const dates=await detail.locator('.collection-badge-date').allTextContents();
   rows.push({id,warning,summary,text,unknown,count10,dates});
   if(id==='122201')await page.screenshot({path:path.join(out,`${which}${conflict?'-conflict':''}-${engine}-${device}.png`)});
   await page.locator('#collectionDialogClose').click();await page.locator('#collectionDialog').waitFor({state:'hidden'});
  }
  const saved=await page.evaluate(ids=>Object.fromEntries(ids.map(id=>[id,localStorage.getItem('mathlab_test_'+id)])),ids);assert.deepEqual(saved,raw);
  const registry=await page.evaluate(()=>Object.keys(MathLabStorageSchema.MATERIALS)),conflictRegistered=conflict?await page.evaluate(()=>window.__syntheticConflict):null;
  const access=conflict?await page.evaluate(()=>MathLabAccess.evaluate('122201')):null;
  assert.deepEqual(errors,[]);
  if(which==='candidate'&&!conflict){assert(requests.some(x=>x.includes('mathlab_access.js?v=6.72-122201-approved-20270102-c1')));assert(requests.some(x=>x.includes('122201_mathlab.js?v=access-6.72-122201-approved-20270102-c1')));}
  await context.close();return {rows,registry,conflictRegistered,access,errors,requests,recordsUnchanged:true};
 }
 try{
  const baseline=await visit('baseline'),candidate=await visit('candidate'),conflict=await visit('candidate',true);
  for(let i=0;i<9;i++){assert.deepEqual(candidate.rows[i],baseline.rows[i]);assert.equal(candidate.rows[i].unknown,0);assert.equal(candidate.rows[i].count10,3);assert.equal(candidate.rows[i].warning,false);assert.deepEqual(conflict.rows[i],candidate.rows[i]);}
  assert.equal(candidate.rows[9].id,'122201');assert.equal(candidate.rows[9].unknown,0);assert.equal(candidate.rows[9].count10,3);assert.equal(candidate.rows[9].warning,false);assert.equal(conflict.rows[9].warning,true);assert.equal(conflict.conflictRegistered,true);assert.equal(conflict.access.allowed,false);assert.equal(conflict.access.reason,'error');
  const report={engine,device,browser:browser.version(),countOld9Exact:9,countCandidate10Valid:10,conflictDenied:true,recordsAllUnchanged:true,baseline,candidate,conflict,fixtureSha:Object.fromEntries(Object.entries(raw).map(([id,x])=>[id,sha(x)])),sourceSha:Object.fromEntries(['mathlab_access.js','index.html','mathlab.html'].map(f=>[f,sha(fs.readFileSync(path.join(roots.candidate,f)))]))};
  fs.writeFileSync(path.join(out,`collection-${engine}-${device}.json`),JSON.stringify(report,null,2));
  console.log(JSON.stringify({engine,device,browser:report.browser,old9Exact:9,candidateValid:10,conflictDenied:true,rawRetained:true}));
 }finally{await browser.close();await new Promise(r=>server.close(r));}
}
main().catch(e=>{console.error(e);process.exit(1)});
