'use strict';
const {test}=require('node:test');
const A=require('node:assert/strict');
const vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const base=path.resolve(__dirname,'..'),code=f=>fs.readFileSync(path.join(base,f),'utf8');
const E=require('../mathlab_engine.js');
const S=require('../mathlab_storage_schema.js');
const P=require('../mathlab_exam_policy.js');
const dep1='112101',dep2='112102',id='990001';
const cfg={phases:['early','late'],phaseSettings:{early:{questionCount:6,rowTimeSeconds:30},late:{questionCount:5,rowTimeSeconds:45}},totalTimeSeconds:300,lpLimit:5,tpLimit:3,rowTimeoutMode:'cumulative',transitions:[{phase:'late',completedStage:2,cumulativeStars:200}]};
const metadata={materialId:id,materialName:'isolated fixture only',generationVersion:1,problemSetId:'test-fixture',questionType:'linear',idCount:1,learningStageEnd:2,learningClearRate:.8,prerequisiteMaterials:[dep1],prerequisiteStages:{[dep1]:[2]},allowedInputKeys:['x'],supportsExam:true,supportsStageNavigation:true,examConfig:cfg};
const linear=i=>({type:'linear',number:i,id:'0',variable:'x',expression:{kind:'binary',op:'+',left:{kind:'variable',name:'x'},right:{kind:'group',child:{kind:'decimal',whole:String(i),fractional:'00'}}},answer:{variable:'x',coefficient:[1,1],constant:[i,1]},attrs:{}});
const numeric=i=>({number:i,id:'0',terms:[[i,1],[1,1]],ops:['+'],answer:[i+1,1],attrs:{}});
const request=(over={})=>({material:id,mode:'exam',phase:'late',count:5,seed:'0123456789abcdef0123456789abcdef',previous:[],...over});
const fixtureSource=`
const metadata=${JSON.stringify(metadata)};
const linear=${linear.toString()};
function generate(r){
 return {material:r.material,mode:r.mode,phase:r.phase,seed:r.seed,generationVersion:metadata.generationVersion,problemSetId:metadata.problemSetId,questions:Array.from({length:r.count},(_,i)=>linear(i+1)),plan:{}};
}
function validate(r,s){
 const ok=s.questions.length===r.count && s.questions.every((q,i)=>q.number===i+1&&q.expression.right.child.whole===String(i+1)&&q.answer.coefficient[0]===1&&q.answer.coefficient[1]===1&&q.answer.constant[0]===i+1&&q.answer.constant[1]===1);
 return {ok,errors:ok?[]:['fixture math']};
}
globalThis.MathLabMaterial={metadata,generate,validate};`;
function worker(){
 let closed=0;const messages=[],imports=[];
 const ctx=vm.createContext({
  postMessage:m=>messages.push(JSON.parse(JSON.stringify(m))),close:()=>closed++,
  importScripts(f){imports.push(f);if(f==='mathlab_linear.js?v=6.65'||f==='mathlab_engine.js?v=6.69')vm.runInContext(code(f.split('?')[0]),ctx);
    else if(f===id+'_mathlab.js?v=6.69')vm.runInContext(fixtureSource,ctx);else throw Error('unexpected import');}
 });
 vm.runInContext(code('mathlab_generation_worker.js'),ctx);const on=ctx.onmessage;
 return {messages,imports,closed:()=>closed,async post(r){ctx.p=JSON.stringify({type:'generate',token:9,request:r});await on(vm.runInContext('({data:JSON.parse(p)})',ctx));return messages[0]?.result;}};
}
const imports=['mathlab_linear.js?v=6.65','mathlab_engine.js?v=6.69'];
test('linear Worker receives raw prior expressions and accepts correct late count; cache order exact',async()=>{
 const h=worker(),r=await h.post(request({previous:Array.from({length:5},(_,i)=>linear(i+1))}));
 A.equal(r.ok,true,JSON.stringify(r));A.equal(r.set.questions.length,5);A.deepEqual(r.set.questions[0],linear(1));A.deepEqual(h.imports,[...imports,id+'_mathlab.js?v=6.69']);A.equal(h.closed(),1);
});
test('linear Worker early count differs from late and absent middle safely rejected',async()=>{
 const early=await worker().post(request({phase:'early',count:6}));A.equal(early.ok,true);A.equal(early.set.questions.length,6);
 A.equal((await worker().post(request({phase:'late',count:6}))).code,'INVALID_COUNT');
 A.equal((await worker().post(request({phase:'middle'}))).code,'INVALID_PHASE');
});
test('Worker forbids personal/history field and mathematical wrong answer before material import',async()=>{
 for(const replacement of [{...linear(1),answers:[]},{...linear(1),answer:{...linear(1).answer,constant:[2,1]}},{...linear(1),type:'unknown'}]){
  const h=worker(),r=await h.post(request({previous:[replacement,...[2,3,4,5].map(linear)]}));
  A.equal(r.ok,false);A.deepEqual(h.imports,imports);
 }
});
test('Worker rejects numeric previous under a linear contract, no mixed-type adoption',async()=>{
 const h=worker(),r=await h.post(request({previous:[1,2,3,4,5].map(numeric)}));
 A.equal(r.ok,false);A.deepEqual(h.imports,[...imports,id+'_mathlab.js?v=6.69']);
});
test('same Worker can return only one correlated outcome',async()=>{
 const h=worker();await h.post(request());await h.post(request({phase:'early',count:6}));A.equal(h.messages.length,1);A.equal(h.messages[0].token,9);A.equal(h.closed(),1);
});
function control(){
 const ctx=vm.createContext({});
 vm.runInContext(`
 let now=0, prepared=0, seq=0, timers=new Map(),instances=[],current=true;
 globalThis.performance={now:()=>now};
 globalThis.setTimeout=(f,d)=>{const k=++seq;timers.set(k,{f,at:now+d});return k};
 globalThis.clearTimeout=k=>timers.delete(k);
 globalThis.crypto={getRandomValues:a=>{a.fill(7);return a}};
 globalThis.Worker=class{constructor(url){this.url=url;instances.push(this)}postMessage(x){this.sent=x}terminate(){this.terminated=true}};
 const meta=${JSON.stringify(metadata)},linear=${linear.toString()},previous=Array.from({length:5},(_,i)=>linear(i+1));
 const tick=t=>{now=t;for(const [k,x] of [...timers])if(x.at<=t&&timers.has(k)){timers.delete(k);x.f()}};
 `,ctx);
 for(const f of ['mathlab_linear.js','mathlab_engine.js','mathlab_generation_control.js'])vm.runInContext(code(f),ctx);
 vm.runInContext(`
 const ctl=MathLABGenerationControl.create({onPreparing:()=>prepared++});
 let req,p;
 const start=()=>{req=MathLABGenerationControl.examRequest(meta,'late',previous);p=ctl.start(req,meta,()=>current)};
 const response=()=>({data:{type:'result',token:instances.at(-1).sent.token,result:{ok:true,set:{material:req.material,mode:req.mode,phase:req.phase,seed:req.seed,generationVersion:meta.generationVersion,problemSetId:meta.problemSetId,plan:{},questions:Array.from({length:req.count},(_,i)=>linear(i+1))}}}});
 const respond=()=>instances.at(-1).onmessage(response());
 `,ctx);
 return {eval:s=>vm.runInContext(s,ctx),out:async()=>JSON.parse(JSON.stringify(await vm.runInContext('p',ctx)))};
}
test('control preserves typed history token, literal decimals and grouping, strips only derived label',async()=>{
 const h=control();
 h.eval("previous[0].label='display';start();");
 const sent=JSON.parse(h.eval('JSON.stringify(instances[0].sent.request)'));
 A.equal(sent.count,5);A.deepEqual(sent.previous,[1,2,3,4,5].map(linear));A.equal(h.eval('instances[0].url'),'mathlab_generation_worker.js?v=6.69');
 h.eval('respond()');A.equal((await h.out()).ok,true);
});
test('control resolves each phase from metadata, absent phase refused',()=>{
 const h=control();A.equal(h.eval("MathLABGenerationControl.examRequest(meta,'early').count"),6);
 A.throws(()=>h.eval("MathLABGenerationControl.examRequest(meta,'middle')"),/INVALID_PHASE/);
});
for(const [time,ok] of [[2999,true],[3000,false],[3001,false]]){
 test('linear receipt deadline '+time+'ms',async()=>{
  const h=control();h.eval('start();now='+time+';respond()');const result=await h.out();
  A.equal(result.ok,ok);if(!ok)A.equal(result.code,'TIMEOUT');A.equal(h.eval('instances[0].terminated'),true);
 });
}
test('linear preparation is visible exactly at 300ms and late cancel cannot adopt',async()=>{
 const h=control();h.eval('start();tick(299)');A.equal(h.eval('prepared'),0);
 h.eval('tick(300)');A.equal(h.eval('prepared'),1);h.eval('const old=instances[0].onmessage;const late=response();ctl.cancel();old(late)');
 A.equal((await h.out()).code,'STALE_RESPONSE');
});
test('control response checks type and count independent of worker assertion',async()=>{
 const h=control();h.eval('start();const m=response();m.data.result.set.questions[0].type="unknown";instances[0].onmessage(m)');
 A.equal((await h.out()).code,'VALIDATION_FAILURE');
});
test('controller refuses adoption if permitted metadata changes during request',async()=>{
 const h=control();h.eval('start();meta.examConfig.phaseSettings.late.rowTimeSeconds=46;respond()');
 A.equal((await h.out()).code,'STALE_RESPONSE');
});
function accessFixture(){
 const ctx=vm.createContext({});vm.runInContext('globalThis.window=globalThis;',ctx);
 for(const f of ['mathlab_linear.js','mathlab_engine.js','mathlab_access.js'])vm.runInContext(code(f),ctx);
 ctx.metaJson=JSON.stringify(metadata);
 vm.runInContext(`
 const target=JSON.parse(metaJson), legacy=(materialId,learningStageEnd,prerequisiteMaterials=[])=>({materialId,materialName:'fixture',learningStageEnd,learningClearRate:.8,prerequisiteMaterials});
 const pre=legacy('${dep1}',1),pre2=legacy('${dep2}',1);
 let member='1101',records={};const store={getItem(k){return k==='mathlab_number'?member:records[k]??null}};
 function record(n,clear,stars){
  const questionOrder=Array.from({length:100},(_,i)=>String(i+1));
  const questions=Object.fromEntries(questionOrder.map(k=>[k,{}]));
  const progress=Object.fromEntries(questionOrder.slice(0,clear).map((k,i)=>[k,{isCleared:true,hasFirstAttemptMistake:i>=stars,latestClearNoMiss:i<stars}]));
  return JSON.stringify({round:{currentRound:{roundNumber:n,questionOrder,questions,progress}}});
 }
 let t=target;
 const run=()=>MathLabAccess.evaluate(t.materialId,{storage:store,loader:async id=>id===t.materialId?t:id===pre.materialId?pre:pre2});
 `,ctx);return {eval:s=>vm.runInContext(s,ctx),out:async()=>JSON.parse(JSON.stringify(await vm.runInContext('run()',ctx)))};
}
for(const [clear,stars,allowed] of [[100,80,true],[99,80,false],[100,79,false]]){
 test('explicit prerequisite stage (not end) '+clear+'/'+stars,async()=>{
  const h=accessFixture();h.eval(`records.mathlab_test_${dep1}=record(2,${clear},${stars});`);const r=await h.out();
  A.equal(r.allowed,allowed);A.equal(r.prerequisites[0].stages[0].stage,2);
 });
}
test('explicit prerequisite rejects missing and malformed data, legacy prerequisite still derives end',async()=>{
 const h=accessFixture();let r=await h.out();A.equal(r.allowed,false);
 h.eval("t=legacy('990001',1,['"+dep1+"']);records.mathlab_test_"+dep1+"=record(2,1,1)");
 r=await h.out();A.equal(r.allowed,true);A.equal(r.prerequisites[0].stages[0].stage,1);
});
test('explicit AND stages across two prerequisite materials',async()=>{
 const h=accessFixture();h.eval(`target.prerequisiteMaterials.push('${dep2}');target.prerequisiteStages['${dep2}']=[1];records.mathlab_test_${dep1}=record(2,100,80);records.mathlab_test_${dep2}=record(1,100,79);`);
 let r=await h.out();A.equal(r.allowed,false);A.equal(r.prerequisites.length,2);
 h.eval(`records.mathlab_test_${dep2}=record(1,100,80)`);r=await h.out();A.equal(r.allowed,true);
});
test('malformed explicit prerequisite maps never pass even teacher path',async()=>{
 for(const change of ["delete target.prerequisiteStages","target.prerequisiteStages={};","target.prerequisiteStages['"+dep1+"']=[2,2];","target.prerequisiteStages['"+dep1+"']=[0];","target.prerequisiteStages['"+dep1+"']=[6];","target.prerequisiteStages['"+dep2+"']=[1];"]){
  const h=accessFixture();h.eval(change+";member='9999'");A.equal((await h.out()).allowed,false);
 }
});
test('valid teacher bypasses achievement only; special IDs use prerequisite boundary',async()=>{
 for(const member of ['6113','1013','0201','9999']){
  const h=accessFixture();h.eval("member='"+member+"'");A.equal((await h.out()).allowed,member==='9999');
 }
});
test('exam policy per-phase settings, type and count validation via actual synthetic schema registration',()=>{
 A.equal(S.registerMaterial(metadata),true);A.equal(P.configurationValid(metadata),true);
 for(const mutate of [
 m=>m.idCount=2,
 m=>m.examConfig.phaseSettings.late.questionCount=6,
 m=>m.examConfig.phaseSettings.late.rowTimeSeconds=40,
 m=>delete m.examConfig.phaseSettings.late,
 m=>m.examConfig.phaseSettings.middle={questionCount:5,rowTimeSeconds:45},
 m=>{delete m.questionType;delete m.prerequisiteStages;}
 ]){const m=JSON.parse(JSON.stringify(metadata));mutate(m);A.equal(P.configurationValid(m),false);}
});
