const {chromium}=require('playwright');
const {spawn}=require('child_process'),fs=require('fs'),path=require('path'),crypto=require('crypto');
(async()=>{
 const base=path.resolve(__dirname,'..');
 const server=spawn('python3',['-m','http.server','18341','--bind','127.0.0.1'],{cwd:base,stdio:'ignore'});
 let browser;
 try{
   let ready=false;for(let i=0;i<25;i++){try{const r=await fetch('http://127.0.0.1:18341/tests/browser-runner.html');if(r.ok){ready=true;break;}}catch{} await new Promise(r=>setTimeout(r,200));}if(!ready)throw Error('HTTP test server not ready');
   browser=await chromium.launch({...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{}),headless:true,args:['--no-sandbox','--enable-precise-memory-info']});
   const page=await browser.newPage(),errors=[];
   page.on('pageerror',e=>errors.push(String(e)));
   const cdp=await page.context().newCDPSession(page);await cdp.send('Performance.enable');
   await page.goto('http://127.0.0.1:18341/tests/browser-runner.html');
   await page.waitForFunction(()=>window.testResult||window.testError,undefined,{timeout:240000});
   const result=await page.evaluate(()=>({result:window.testResult,error:window.testError,heap:performance.memory?.usedJSHeapSize,userAgent:navigator.userAgent}));
   if(result.error)throw Error(result.error);
   const node=JSON.parse(fs.readFileSync(path.join(base,'data/node-rounds-canonical.json'),'utf8')), br=result.result.baseline.map(JSON.parse);
   const hash=x=>crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
   const nodeExams=JSON.parse(fs.readFileSync(path.join(base,'data/node-exams-canonical.json'),'utf8')),brExams=result.result.examBaseline.map(JSON.parse);
   const examHashes=brExams.map((x,i)=>({i,node:hash(nodeExams[i]),chromium:hash(x),match:hash(x)===hash(nodeExams[i])}));
   const metrics=(await cdp.send('Performance.getMetrics')).metrics.filter(m=>['JSHeapUsedSize','JSHeapTotalSize','Nodes','Documents'].includes(m.name));
   const out={examHashes,...result.result.summary,cdpMetrics:metrics,environment:result.userAgent,heapBytes:result.heap,errors,hashes:br.map((x,i)=>({n:i+1,node:hash(node[i]),chromium:hash(x),match:hash(x)===hash(node[i])}))};
   fs.writeFileSync(path.join(base,'report/interface-chromium.json'),JSON.stringify(out,null,2));
   if(errors.length||out.hashes.some(x=>!x.match)||examHashes.some(x=>!x.match))throw Error('cross-environment mismatch');
   console.log(out);
 }finally{await browser?.close();server.kill();}
})().catch(e=>{console.error(e);process.exitCode=1;});
