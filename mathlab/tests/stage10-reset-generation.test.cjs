'use strict';
const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const base=path.resolve(__dirname,'..');
const code=f=>fs.readFileSync(path.join(base,f),'utf8');
const fixture=`
 const metadata={materialId:'112101',materialName:'test-only',generationVersion:7,problemSetId:'isolated',learningStageEnd:2,learningClearRate:.8,prerequisiteMaterials:[],allowedInputKeys:[],supportsExam:false,supportsStageNavigation:true};
 const question=i=>({number:i+1,id:'0',terms:[[i+1,1],[2,1]],ops:['+'],attrs:{},answer:[i+3,1]});
 function generate(r){return {...r,generationVersion:metadata.generationVersion,problemSetId:metadata.problemSetId,questions:Array.from({length:r.count},(_,i)=>question(i)),plan:{}};}
 function validate(r,s){return {ok:s.questions.length===100&&s.questions.every((q,i)=>q.number===i+1&&q.terms[0][0]===i+1),errors:[]}}
 globalThis.MathLabMaterial={metadata,generate,validate};
`;
const req={material:'112101',mode:'practice',phase:1,seed:'mathlab:112101:7:1:practice',count:100,previous:[]};
function worker(material=fixture,{actual=false}={}){
 let closed=0;const output=[],imports=[];const ctx=vm.createContext({postMessage:m=>output.push(JSON.parse(JSON.stringify(m))),close:()=>closed++,importScripts(f){imports.push(f);if(f==='mathlab_linear.js?v=6.69-122101-approved-20270102'||f==='mathlab_engine.js?v=6.69-122101-approved-20270102')vm.runInContext(code(f.split('?')[0]),ctx);else{assert.ok(/^\d{6}_mathlab\.js\?v=6\.69-122101-approved-20270102$/.test(f));if(actual)vm.runInContext(code(f.split('?')[0]),ctx);else vm.runInContext(material,ctx)}}});
 vm.runInContext(code('mathlab_generation_worker.js'),ctx);const handle=ctx.onmessage;
 return {output,imports,closed:()=>closed,async post(request=req,token=1){ctx.input=JSON.stringify({data:{type:'generate',token,request}});await handle(vm.runInContext('JSON.parse(input)',ctx));return output.at(-1)?.result}};
}
test('practice reset real Worker engine executes deterministic S1 independently twice',async()=>{
 const a=worker(),b=worker();const result=await a.post(),again=await b.post();assert.equal(result.ok,true);assert.deepEqual(result,again);assert.equal(result.set.questions.length,100);assert.deepEqual(result.set.questions.map(q=>q.number),Array.from({length:100},(_,i)=>i+1));assert.equal(a.closed(),1);
});
test('wrong independent validator refuses candidate even when math valid',async()=>{const h=worker(fixture.replace('return {ok:s.questions.length===100&&','return {ok:false&&s.questions.length===100&&'));assert.equal((await h.post()).code,'VALIDATION_FAILURE');});
test('wrong mathematics, version and seed refused',async()=>{
 for(const f of [fixture.replace('answer:[i+3,1]','answer:[i+4,1]'),fixture.replace('generationVersion:metadata.generationVersion','generationVersion:8'),fixture.replace('...r,generationVersion','...r,seed:"foreign",generationVersion')])assert.equal((await worker(f).post()).code,'VALIDATION_FAILURE');
 assert.equal((await worker().post({...req,seed:'arbitrary'})).code,'INVALID_SETTINGS');
});
test('S2, invalid count, exam-shaped practice, previous data denied before import',async()=>{
 for(const [r,c] of [[{...req,phase:2},'INVALID_PHASE'],[{...req,count:99},'INVALID_COUNT'],[{...req,phase:'early'},'INVALID_MODE'],[{...req,previous:[{}]},'INVALID_REQUEST']]){const h=worker();assert.equal((await h.post(r)).code,c);assert.deepEqual(h.imports,['mathlab_linear.js?v=6.69-122101-approved-20270102','mathlab_engine.js?v=6.69-122101-approved-20270102']);}
});
test('old real 8 material adapters fail safely; no fallback',async()=>{
 for(const id of ['112101','112102','112103','112104','112201','112202','112203','112204']){const h=worker(null,{actual:true}),r=await h.post({...req,material:id,seed:'mathlab:'+id+':1:1:practice'});assert.equal(r.ok,false);assert.ok(['WORKER_FAILED','INVALID_SETTINGS'].includes(r.code));assert.equal(h.closed(),1);}
});
function control(){
 const ctx=vm.createContext({});
 vm.runInContext(`
 let now=0,id=0,timers=new Map(),instances=[],prepared=0,settled=0,current=true;
 globalThis.performance={now:()=>now};globalThis.setTimeout=(fn,ms)=>{let k=++id;timers.set(k,{fn,at:now+ms});return k};globalThis.clearTimeout=k=>timers.delete(k);
 globalThis.Worker=class{constructor(url){this.url=url;this.terminated=0;instances.push(this)}postMessage(x){this.sent=x}terminate(){this.terminated++}};
 const tick=n=>{now=n;for(const [key,t] of [...timers])if(t.at<=now&&timers.has(key)){timers.delete(key);t.fn()}};
 `+fixture,ctx);
 for(const f of ['mathlab_engine.js','mathlab_generation_control.js'])vm.runInContext(code(f),ctx);
 vm.runInContext(`
 const ctl=MathLABGenerationControl.create({onPreparing:()=>prepared++,onSettled:()=>settled++});
 let request,p,old,msg;
 const start=(over={})=>{request={...MathLABGenerationControl.practiceResetRequest(metadata),...over};p=ctl.start(request,metadata,()=>current);return p};
 const response=(over={})=>({data:{type:'result',token:instances.at(-1).sent.token,result:{ok:true,set:{...generate(request),...over}}}});
 const respond=(over={})=>instances.at(-1).onmessage(response(over));
 `,ctx);
 return {eval:s=>vm.runInContext(s,ctx),out:async()=>JSON.parse(JSON.stringify(await vm.runInContext('p',ctx)))};
}
async function run(s,c){const h=control();h.eval(s);const r=await h.out();assert.equal(r.ok?'OK':r.code,c);assert.equal(h.eval('ctl.busy()'),false);assert.equal(h.eval('timers.size'),0);return h;}
test('request uses canonical seed, exactly 100 and no previous; no exam support necessary',()=>{const h=control(),j=h.eval('JSON.stringify(MathLABGenerationControl.practiceResetRequest(metadata))');assert.deepEqual(JSON.parse(j),req);});
test('300ms preparing; 3sec is not an exercise deadline',async()=>{const h=await run('start();tick(300);tick(3000);tick(3200);respond()','OK');assert.equal(h.eval('prepared'),1);assert.equal(h.eval('instances[0].terminated'),1);});
test('cancel after 3s invalidates late response and settles once',async()=>{const h=await run('start();old=instances[0].onmessage;msg=response();tick(4900);ctl.cancel();old(msg)','STALE_RESPONSE');assert.equal(h.eval('settled'),1);});
test('target or teacher basis invalid before or after generation',async()=>{await run('current=false;start()','STALE_RESPONSE');await run('start();current=false;respond()','STALE_RESPONSE');});
test('explicit current basis mandatory',()=>run('request=MathLABGenerationControl.practiceResetRequest(metadata);p=ctl.start(request,metadata)','STALE_RESPONSE'));
test('changed metadata invalidates adoption',()=>run('start();msg=response();metadata.problemSetId="changed";instances[0].onmessage(msg)','STALE_RESPONSE'));
test('mismatched version',()=>run('start();respond({generationVersion:8})','VALIDATION_FAILURE'));
test('mismatched problemSetId',()=>run('start();respond({problemSetId:"different"})','VALIDATION_FAILURE'));
test('mismatched seed',()=>run('start();respond({seed:"different"})','VALIDATION_FAILURE'));
test('wrong phase',()=>run('start();respond({phase:2})','VALIDATION_FAILURE'));
test('wrong count',()=>run('start();respond({questions:[question(0)]})','VALIDATION_FAILURE'));
test('wrong question number',()=>run('start();const q=generate(request).questions;q[99].number=101;respond({questions:q})','VALIDATION_FAILURE'));
test('wrong token cannot be adopted',()=>run('start();msg=response();msg.data.token++;instances[0].onmessage(msg)','STALE_RESPONSE'));
test('worker error and malformed response stop',async()=>{await run('start();instances[0].onerror()','WORKER_FAILED');await run('start();instances[0].onmessage({data:{type:"result",token:1,result:null}})','VALIDATION_FAILURE');});
test('old response cannot affect second manual operation',async()=>{const h=await run('start();old=instances[0].onmessage;msg=response();ctl.cancel();start();old(msg);respond()','OK');assert.equal(h.eval('instances.length'),2);assert.equal(h.eval('settled'),2);});
test('duplicate starts do not launch another Worker',async()=>{const h=control();const second=h.eval('start();ctl.start(request,metadata,()=>true)');assert.equal((await second).code,'STALE_RESPONSE');h.eval('respond()');assert.equal((await h.out()).ok,true);assert.equal(h.eval('instances.length'),1);});

test('manual reset accepted set is detached and deeply immutable',async()=>{
 const h=control();h.eval('start();msg=response();instances[0].onmessage(msg);msg.data.result.set.questions[0].answer[0]=999');
 assert.equal(h.eval('Object.isFrozen(msg.data.result.set)'),false);
 const result=await h.eval('p');assert.equal(result.set.questions[0].answer[0],3);assert.ok(Object.isFrozen(result.set));assert.ok(Object.isFrozen(result.set.questions[0].answer));
});
