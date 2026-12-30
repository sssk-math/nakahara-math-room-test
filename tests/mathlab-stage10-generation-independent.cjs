/* Stage10-4 independent, synthetic fixtures. No real教材 producer, records, or test
   hooks are added to the product. Run: node --test tests/...cjs */
const test=require('node:test'), assert=require('node:assert/strict'), fs=require('node:fs'), path=require('node:path'), vm=require('node:vm');
const E=require('../mathlab/mathlab_engine.js');
const CFG={'112101':[10,20,2,[],2,4],'112102':[10,20,1,['112101'],2,4],'112103':[8,30,1,['112101','112102'],3,9],'112104':[6,45,2,['112103'],2,34],'112201':[10,20,1,['112103'],2,19],'112202':[8,30,2,['112201'],3,10],'112203':[6,45,1,['112201','112202'],2,10],'112204':[6,45,1,['112203'],2,79]};
function fixture(materialId,count){const [n,row,s,prior,late,k]=CFG[materialId]||[count,20,1,[],2,4],middle=materialId==='112202';
 const metadata={materialId,materialName:'synthetic',generationVersion:7,problemSetId:'independent-synthetic',learningStageEnd:s,learningClearRate:.8,prerequisiteMaterials:prior,allowedInputKeys:['1','2'],supportsExam:true,supportsStageNavigation:true,examConfig:{questionCount:n,rowTimeSeconds:row,totalTimeSeconds:300,lpLimit:5,tpLimit:3,rowTimeoutMode:'cumulative',phases:middle?['early','middle','late']:['early','late'],transitions:[...(middle?[{phase:'middle',completedStage:1,cumulativeStars:100}]:[]),{phase:'late',completedStage:late,cumulativeStars:late*100}]}};
 const calls=[],verifyCalls=[];
 const key=q=>q.terms.map(t=>t.join('/')).join(':')+q.ops.join('');
 const generate=r=>{calls.push(structuredClone(r));const rng=E.rngFor(r.seed),seen=new Set(r.previous.map(key)),questions=[];
  for(let i=0;i<r.count;i++){const number=(r.mode==='practice'?(r.phase-1)*100:0)+i+1;let x,y;
   do{x=1+Math.floor(rng()*100000);y=1+Math.floor(rng()*100000)}while(seen.has(x+'/1:'+y+'/1+'));const q={number,id:String(i%k),terms:[[x,1],[y,1]],ops:['+'],attrs:{},answer:[x+y,1]};seen.add(key(q));questions.push(q);}
  return {material:r.material,mode:r.mode,phase:r.phase,seed:r.seed,generationVersion:metadata.generationVersion,problemSetId:metadata.problemSetId,plan:{},questions};
 };
 // Recompute integer sums, sequential numbers, ID and exact duplicate keys
 // independently from the fixture generator's answer and class assertions.
 const validate=(r,set)=>{verifyCalls.push(structuredClone(r));const prevKeys=new Set(r.previous.map(q=>q.terms[0][0]+','+q.terms[1][0])),errors=[];let n=r.mode==='practice'?(r.phase-1)*100:0;
 for(const q of set.questions){const x=q.terms[0][0],y=q.terms[1][0],key=x+','+y;if(q.answer[0]!==x+y||q.answer[1]!==1||q.id!==String((q.number-n-1)%k)||prevKeys.has(key))errors.push('INDEPENDENT_Q');prevKeys.add(key)}
 return {ok:errors.length===0,errors};};
 return {metadata,calls,verifyCalls,generate,validate};
}
function examReq(a,phase='early',previous=[],seed='a'.repeat(32)){return {material:a.metadata.materialId,mode:'exam',phase,seed,count:a.metadata.examConfig.questionCount,previous};}
for(const id of Object.keys(CFG))test('A synthetic '+id+' deterministic all S1–5, previous chain, order/IDs',async()=>{
 const a=fixture(id),b=fixture(id);assert(E.metadataMatchesExpected(a.metadata,b.metadata));
 const r=await E.generateRound({roundNumber:5,studentId:'A',date:'2000-01-01'},a),t=await E.generateRound({roundNumber:5,studentId:'B',date:'2099-12-31'},b);
 assert.equal(r.ok,true);assert.deepEqual(r,t);assert.deepEqual(a.calls,b.calls);assert.deepEqual(a.verifyCalls,a.calls);
 assert.deepEqual(a.calls.map(x=>x.previous.length),[0,100,200,300,400]);assert.equal(new Set(a.calls.map(x=>x.seed)).size,5);
 for(let i=0;i<5;i++){assert.equal(a.calls[i].phase,i+1);assert.equal(a.calls[i].seed,E.practiceSeed(a.metadata,i+1));assert.equal(a.calls[i].count,100);if(i)assert.deepEqual(a.calls[i].previous.slice(0,(i-1)*100),a.calls[i-1].previous)}
 assert.deepEqual(r.set.questions.map(q=>q.number),Array.from({length:100},(_,i)=>401+i));assert.equal(E.isCompatibleRound(r.set,a.metadata),true);
 // The same user-independent seed and history reproduce each earlier stage.
 for(let i=1;i<=4;i++){const direct=await E.generateRound({roundNumber:i},fixture(id));assert.equal(direct.ok,true);assert.deepEqual(direct.set.questions,a.calls[i].previous.slice((i-1)*100,i*100));}
 assert.equal(E.isCompatibleRound(r.set,{...a.metadata,generationVersion:8}),false);
 assert.equal(E.isCompatibleRound(r.set,{...a.metadata,problemSetId:'other'}),false);
});
for(const id of Object.keys(CFG))test('A synthetic '+id+' all configured exam phases, full previous input',async()=>{
 const a=fixture(id);
 for(const phase of a.metadata.examConfig.phases){const r=examReq(a,phase),first=await E.execute(r,a);assert.equal(first.ok,true);assert.equal(first.set.questions.length,r.count);
 const second=await E.execute(examReq(a,phase,first.set.questions,'b'.repeat(32)),a);assert.equal(second.ok,true);assert.notDeepEqual(first.set.questions,second.set.questions);assert.deepEqual(a.calls.at(-1).previous,first.set.questions);
 assert.equal((await E.execute({...r,previous:first.set.questions.slice(1)},a)).code,'INVALID_REQUEST');}
});
for(const n of [3,4,5])test('A future '+n+' questions generic structure only',async()=>{const a=fixture('999901',n),r=await E.execute(examReq(a),a);assert.equal(r.ok,true);assert.equal(r.set.questions.length,n);assert.equal((await E.execute({...examReq(a),count:n+1},a)).code,'INVALID_COUNT');});
test('A independent validation rejects class/duplicate/false pass and structural version/identity changes',async()=>{
 for(const mut of [s=>s.questions[0].id='999999',s=>s.questions[1]={...s.questions[0],number:2},s=>s.questions[0].answer=[0,1],s=>s.generationVersion++,s=>s.problemSetId='other',s=>s.seed='other']){const a=fixture('112104'),g=a.generate;a.generate=r=>{const s=g(r);mut(s);return s};assert.equal((await E.execute(examReq(a),a)).code,'VALIDATION_FAILURE');}
});
for(const code of ['EXHAUSTED_PROVEN','SEARCH_LIMIT_UNPROVEN','GENERATOR_FAILURE'])test('A '+code+' propagates, no automatic retry/later practice stage/validation',async()=>{const a=fixture('112104'),g=a.generate;a.generate=r=>r.phase===3?(a.calls.push(r),{ok:false,code}):g(r);const r=await E.generateRound({roundNumber:5},a);assert.deepEqual(r,{ok:false,code});assert.deepEqual(a.calls.map(x=>x.phase),[1,2,3]);assert.deepEqual(a.verifyCalls.map(x=>x.phase),[1,2]);});
test('A actual cryptographic exam seed shape, per-start uniqueness; practice seed differs by material/version/stage',()=>{
 const seeds=Array.from({length:128},()=>E.examSeed());assert.equal(new Set(seeds).size,128);assert(seeds.every(x=>/^[a-f0-9]{32}$/.test(x)));
 const a=fixture('112101'),b=fixture('112102');assert.equal(new Set([E.practiceSeed(a.metadata,1),E.practiceSeed(a.metadata,2),E.practiceSeed({...a.metadata,generationVersion:8},1),E.practiceSeed(b.metadata,1)]).size,4);
});

// W01: use actual Node Worker thread as independent host for the *unmodified*
// browser worker entry file. Browser-classic importScripts/postMessage/close
// bridge is test-only. Isolated synthetic adapter supplied in workerData.
// Main controller unmodified; native timers and actual worker termination.
const {Worker:Thread}=require('node:worker_threads');
const controller=require('../mathlab/mathlab_generation_control.js');
const boot=String.raw`
 const {parentPort,workerData}=require('node:worker_threads'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
 const sandbox={setTimeout,clearTimeout,postMessage:x=>parentPort.postMessage(x),close:()=>parentPort.close()};
 const box=vm.createContext(sandbox);sandbox.importScripts=(name)=>{
  if(['mathlab_engine.js?v=6.65','mathlab_linear.js?v=6.65'].includes(name))vm.runInContext(fs.readFileSync(path.join(workerData.dir,name.split('?')[0]),'utf8'),box);
  else if(name===workerData.metadata.materialId+'_mathlab.js?v=6.65'){
   const script='const metadata='+JSON.stringify(workerData.metadata)+';const scenario='+JSON.stringify(workerData.scenario)+';'+
   'globalThis.MathLabMaterial={metadata,generate:async r=>{if(scenario==="delayGenerate")await new Promise(ok=>setTimeout(ok,3200));if(scenario==="hang")while(true){};if(["EXHAUSTED_PROVEN","SEARCH_LIMIT_UNPROVEN"].includes(scenario))return {ok:false,code:scenario};return {material:r.material,mode:r.mode,phase:r.phase,seed:r.seed,generationVersion:metadata.generationVersion,problemSetId:metadata.problemSetId,plan:{},questions:Array.from({length:r.count},(_,i)=>({number:i+1,id:"0",terms:[[i+1,1],[1,1]],ops:["+"],attrs:{},answer:[i+2,1]}))}},validate:async (r,s)=>{if(scenario==="delayValidate")await new Promise(ok=>setTimeout(ok,3200));return {ok:s.questions.every((q,i)=>q.answer[0]===i+2&&q.id==="0"),errors:[]}}};';
   vm.runInContext(script,box);
  }else throw Error('unexpected import');
 };
 vm.runInContext(fs.readFileSync(path.join(workerData.dir,'mathlab_generation_worker.js'),'utf8'),box);
 parentPort.on('message',m=>{box.inputJson=JSON.stringify(m);vm.runInContext('globalThis.onmessage?.({data:JSON.parse(inputJson)})',box);});
`;
async function withWorker(scenario,fn){
 const savedW=globalThis.Worker,savedE=globalThis.MathLABEngine;const threads=[],terminated=[],metadata=fixture('112104').metadata;
 globalThis.MathLABEngine=E;
 globalThis.Worker=class {
  constructor(url){assert.equal(url,'mathlab_generation_worker.js?v=6.65');this.thread=new Thread(boot,{eval:true,workerData:{dir:path.resolve(__dirname,'../mathlab'),metadata,scenario}});threads.push(this.thread);this.thread.on('message',data=>this.onmessage?.({data}));this.thread.on('error',e=>this.onerror?.(e));}
  postMessage(m){this.thread.postMessage(m);}
  terminate(){terminated.push(this.thread);return this.thread.terminate();}
 };
 try{await fn(metadata,threads,terminated)}finally{await Promise.all(threads.map(t=>t.terminate()));globalThis.Worker=savedW;globalThis.MathLABEngine=savedE;}
}
test('W01 normal worker executes both generation and independent verification and closes; new manual seed',async()=>{await withWorker('normal',async(m,threads,terminated)=>{
 const c=controller.create();const r=controller.examRequest(m,'early'),a=await c.start(r,m);assert.equal(a.ok,true);assert.equal(a.set.questions.length,6);assert.equal(a.set.seed,r.seed);assert.equal(c.busy(),false);assert.equal(terminated.length,1);
 const s=controller.examRequest(m,'early',a.set.questions);assert.notEqual(s.seed,r.seed);assert.deepEqual(s.previous,a.set.questions);const b=await c.start(s,m);assert.equal(b.ok,true);assert.equal(threads.length,2);assert.equal(terminated.length,2);
});});
for(const scenario of ['delayGenerate','delayValidate','hang'])test('W01 '+scenario+' native-thread deadline, no adoption/retry, termination',async()=>{await withWorker(scenario,async(m,threads,terminated)=>{
 let prepares=0,settled=0;const c=controller.create({onPreparing:()=>prepares++,onSettled:()=>settled++}),r=controller.examRequest(m,'early'),start=performance.now(),p=c.start(r,m);
 assert.deepEqual(await c.start(r,m),{ok:false,code:'STALE_RESPONSE'});const a=await p,elapsed=performance.now()-start;
 assert.deepEqual(a,{ok:false,code:'TIMEOUT'});assert(elapsed>=2990&&elapsed<4500,'native scheduler elapsed '+elapsed);assert.equal(c.busy(),false);assert.equal(threads.length,1);assert.equal(terminated.length,1);assert.equal(prepares,1);assert.equal(settled,1);
 await new Promise(ok=>setTimeout(ok,350));assert.equal(settled,1);
});});
for(const code of ['EXHAUSTED_PROVEN','SEARCH_LIMIT_UNPROVEN'])test('W01 actual worker propagates '+code+' without fallback or retry',async()=>{await withWorker(code,async(m,t,terminated)=>{const c=controller.create();assert.deepEqual(await c.start(controller.examRequest(m,'early'),m),{ok:false,code});assert.equal(t.length,1);assert.equal(terminated.length,1);});});
