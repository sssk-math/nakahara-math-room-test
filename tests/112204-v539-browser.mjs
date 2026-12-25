import {chromium,webkit} from 'playwright';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import {runNavigationExam} from './b01-b10-b24-b30.mjs';
import {runJudgmentRecords} from './b11-b23.mjs';
const baseURL=(process.env.BASE_URL||'http://127.0.0.1:4173').replace(/\/$/,'');
const out=process.env.MATHLAB_ARTIFACT_DIR||'artifacts/112204-v539-browser';
fs.mkdirSync(out,{recursive:true});
const result={baseURL,approvedDefinition:'1370d2ce-a59f-44dc-8c56-c22c8869353f',summaryDefinition:'2ddf66df-3b0f-4e4d-ab8d-e17b1bf36083',records:[],metrics:[],sourceHashes:{},environment:{node:process.version,desktop:'1200x800 landscape',tablet:'960x640 landscape touch emulation'},formalBrowser:true};
const filterEngine=process.env.MATHLAB_ENGINE,filterDevice=process.env.MATHLAB_DEVICE,filterCase=process.env.MATHLAB_CASE;
const digest=s=>crypto.createHash('sha256').update(s).digest('hex');
for(const f of ['mathlab.html','index.html','112204_mathlab.js','mathlab_access.js']){
 let r=await fetch(baseURL+'/mathlab/'+f);assert.ok(r.ok,'fetch '+f);result.sourceHashes[f]=digest(Buffer.from(await r.arrayBuffer()));
}
const prereq=(stars,clears=100)=>{const ids=Array.from({length:100},(_,i)=>'q'+String(i+1).padStart(3,'0'));return {round:{currentRound:{roundNumber:1,questionOrder:ids,questions:Object.fromEntries(ids.map(k=>[k,{}])),progress:Object.fromEntries(ids.slice(0,clears).map((k,i)=>[k,{isCleared:true,latestClearNoMiss:i<stars,hasFirstAttemptMistake:i>=stars}]))}}}};
for(const [engine,provider] of [['chromium',chromium],['webkit',webkit]]){
 if(filterEngine&&filterEngine!==engine)continue;
 let browser;
 try{browser=await provider.launch({headless:true,...(engine==='chromium'&&process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH,args:['--no-sandbox']}: {})});result.environment[engine]=browser.version();}
 catch(e){result.records.push({engine,device:'both',id:'ENV',status:'NOT_RUN',error:String(e)});continue}
 for(const device of ['desktop','tablet']){
  if(filterDevice&&filterDevice!==device)continue;
  const tablet=device==='tablet';const screenshotsDir=path.join(out,engine,device);fs.mkdirSync(screenshotsDir,{recursive:true});
  async function newPage(options={}){
    const context=await browser.newContext({viewport:tablet?{width:960,height:640}:{width:1200,height:800},hasTouch:tablet,deviceScaleFactor:1,isMobile:tablet,userAgent:tablet&&engine==='webkit'?'Mozilla/5.0 (iPad; CPU OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1':undefined});
    const page=await context.newPage(),errors=[],logs=[];
    page.setDefaultTimeout(20000);page.setDefaultNavigationTimeout(90000);
    page.on('pageerror',e=>errors.push(String(e.stack||e)));page.on('console',m=>{if(m.type()==='error'||m.type()==='warning')logs.push({type:m.type(),text:m.text()})});
    const member=Object.hasOwn(options,'member')?options.member:'9999';
    const data=typeof options.prereq==='number'?prereq(options.prereq):options.prereq;
    await context.addInitScript(({member,data})=>{if(!sessionStorage.getItem('__v539_case_initialized')){if(member!=null)localStorage.setItem('mathlab_number',member);if(data)localStorage.setItem('mathlab_test_112203',JSON.stringify(data));sessionStorage.setItem('__v539_case_initialized','1');}},{member,data});
    return {context,page,errors,logs};
  }
  async function runCase(id,label,fn,options={}){
    if(filterCase&&filterCase!==id)return;
    let opened,err=null,start=performance.now(),metrics=[];
    const origMap={B11:['B10'],B12:['B10'],B13:['B10'],B14:['B11'],B15:['B12'],B16:['B14'],B17:['B13'],B18:['B16'],B19:['B15'],B20:['B16','B17'],B21:['B18'],B22:['B19','B20'],B23:['B21']};
    const suffix=result.records.filter(r=>r.engine===engine&&r.device===device&&r.id===id).length;
    const basename=id+(suffix?'_'+(suffix+1):'');
    try{opened=await newPage(options);const returned=await fn(opened.page,opened.context);if(returned?.metrics)metrics=returned.metrics;assert.deepEqual(opened.errors,[],'pageerror');}
    catch(e){err=String(e.stack||e);}
    const status=err?'FAIL':'PASS';
    let screenshot=null;
    if(opened){screenshot=path.join(screenshotsDir,basename+'-'+status+'.png');try{await opened.page.screenshot({path:screenshot,timeout:15000});}catch(e){if(!err)err='Screenshot failed: '+String(e);screenshot=null;}await opened.context.close();}
    const record={engine,device,id,label,status:err?'FAIL':'PASS',error:err,ms:performance.now()-start,screenshot:screenshot&&path.relative(out,screenshot),pageErrors:opened?.errors||[],console:opened?.logs||[],metrics,latestSummaryIds:options.latestSummaryIds??[id],originalIds:options.originalIds??origMap[id]??[]};
    result.records.push(record);for(const m of metrics)result.metrics.push({engine,device,id,...m});
    console.log(record.status,engine,device,id,label,err??'');
    fs.writeFileSync(path.join(out,'browser-results.partial.json'),JSON.stringify(result,null,2));
  }
  const env={browser,engine,device,baseURL,runCase,newPage,screenshotsDir,prereq};
  await runNavigationExam(env);await runJudgmentRecords(env);
 }
 await browser.close();
}
const expected=Array.from({length:30},(_,i)=>'B'+String(i+1).padStart(2,'0'));
result.summary={pass:result.records.filter(x=>x.status==='PASS').length,fail:result.records.filter(x=>x.status==='FAIL').length,notRun:result.records.filter(x=>x.status==='NOT_RUN').length};
result.combinations={};
for(const engine of ['chromium','webkit'])for(const device of ['desktop','tablet']){
 const r=result.records.filter(x=>x.engine===engine&&x.device===device);
 result.combinations[engine+'/'+device]={pass:r.filter(x=>x.status==='PASS').length,fail:r.filter(x=>x.status==='FAIL').length,missing:expected.filter(id=>!r.some(x=>x.latestSummaryIds?.includes(id)&&x.status==='PASS')),missingOriginal:expected.filter(id=>!r.some(x=>x.originalIds?.includes(id)&&x.status==='PASS'))};
}
fs.writeFileSync(path.join(out,'browser-results.json'),JSON.stringify(result,null,2));
console.log('SUMMARY',result.summary,result.combinations);
const requiredCombos=Object.entries(result.combinations).filter(([k])=>(!filterEngine||k.startsWith(filterEngine+'/'))&&(!filterDevice||k.endsWith('/'+filterDevice)));
if(result.summary.fail||result.summary.notRun||(!filterCase&&(result.summary.pass<requiredCombos.length*30||requiredCombos.some(([,x])=>x.missing.length||x.missingOriginal.length))))process.exitCode=1;
