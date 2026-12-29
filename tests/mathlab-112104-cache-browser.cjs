'use strict';
const A=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),http=require('node:http'),cp=require('node:child_process'),{chromium}=require('playwright');
const root=path.resolve(__dirname,'../mathlab'),repo=path.dirname(root),base='940e3b0e5e28fcc1e42e505ea898a93b55e5e75d';
const old=Object.fromEntries(['mathlab_generation_control.js','mathlab_generation_worker.js','112104_mathlab.js'].map(f=>[f,cp.execFileSync('git',['show',base+':mathlab/'+f],{cwd:repo})]));
const html=fs.readFileSync(root+'/mathlab.html','utf8');A.match(html,/name="mathlab-version" content="6\.62"/);A.match(html,/mathlab_generation_control\.js\?v=6\.62/);A.match(html,/script\.src=.*mathlab\.js\?v=.*mathlab-version/);
const requests=[];let run='old';
const server=http.createServer((req,res)=>{const u=new URL(req.url,'http://localhost'),n=u.pathname.slice(1),v=u.searchParams.get('v');requests.push({run,url:req.url});if(n==='check.html'){
 const ver=run==='old'?'6.61':'6.62',mv=run==='old'?'6.61':'6.62';
 res.writeHead(200,{'Content-Type':'text/html','Cache-Control':'no-store'});return res.end('<!doctype html><script src="mathlab_engine.js"></script><script src="mathlab_generation_control.js?v='+ver+'"></script><script src="112104_mathlab.js?v='+mv+'"></script>')
 }
 if(!['mathlab_engine.js',...Object.keys(old)].includes(n))return res.writeHead(404).end();
 res.writeHead(200,{'Content-Type':'application/javascript','Cache-Control':'public,max-age=3600,immutable'});
 return res.end((run==='old'&&old[n])||(v==='6.61'&&old[n])||(n==='112104_mathlab.js'&&v==='6.61'&&old[n])||fs.readFileSync(root+'/'+n));
});
(async()=>{let b;try{await new Promise(r=>server.listen(0,'127.0.0.1',r));b=await chromium.launch({headless:true,args:['--no-sandbox'],...(process.env.CHROMIUM_PATH?{executablePath:process.env.CHROMIUM_PATH}:{})});const c=await b.newContext(),p=await c.newPage(),url='http://127.0.0.1:'+server.address().port+'/check.html';
 const get=()=>p.evaluate(async()=>{const meta=MathLabMaterial.metadata,ctl=MathLABGenerationControl.create(),r=ctl.practiceResetRequest?ctl.practiceResetRequest(meta):MathLABGenerationControl.practiceResetRequest(meta);const set=await ctl.start(r,meta,()=>true);return {generation:meta.generationVersion,result:set}});
 await p.goto(url);const before=await get();A.equal(before.generation,3);A.equal(before.result.ok,true);A.equal(before.result.set.generationVersion,3);A.ok(requests.some(x=>x.run==='old'&&x.url==='/112104_mathlab.js?v=6.61'));
 run='new';await p.goto(url+'?reload=new');const after=await get();A.equal(after.generation,4);A.equal(after.result.ok,true);A.equal(after.result.set.generationVersion,4);A.notDeepEqual(after.result.set.questions,before.result.set.questions);A.deepEqual(after.result.set.questions.slice(8),before.result.set.questions.slice(8));
 A.equal(after.result.set.questions.slice(0,13).map(q=>q.ops[0]).join(''),'++-+--+-+-+-+');
 for(const fragment of ['/mathlab_generation_control.js?v=6.62','/mathlab_generation_worker.js?v=6.62','/112104_mathlab.js?v=6.62'])A.ok(requests.some(r=>r.run==='new'&&r.url===fragment),fragment);
 A.ok(!requests.some(r=>r.run==='new'&&/\?v=6\.61$/.test(r.url)));
 fs.writeFileSync(process.argv[2]||'cache-revision.json',JSON.stringify({browser:b.version(),requests,oldVersion:3,newVersion:4,oldFirst:before.result.set.questions[0],newFirst:after.result.set.questions[0],pass:true},null,2));console.log('Real Chromium warm old HTTP cache -> new control/worker/material, no old generation adopted');
 }finally{if(b)await b.close();server.close()}})().catch(e=>{console.error(e);process.exitCode=1});
