const {test}=require('node:test');
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs'),path=require('node:path');
const dir=path.resolve(__dirname,'..');
const scripts=['mathlab_engine.js','mathlab_generation_control.js'].map(f=>fs.readFileSync(path.join(dir,f),'utf8'));
function fixture(){
 const ctx=vm.createContext({});
 vm.runInContext(`
 let now=0, id=0, timers=new Map(), instances=[], prepared=0, settled=0, current=true, ctorDelay=0, constructorFails=false, postFails=false;
 globalThis.performance={now:()=>now};
 globalThis.setTimeout=(fn,ms)=>{let k=++id;timers.set(k,{fn,at:now+ms});return k};
 globalThis.clearTimeout=k=>timers.delete(k);
 globalThis.crypto={getRandomValues:a=>{a.fill(++id);return a}};
 globalThis.Worker=class {
  constructor(url){if(constructorFails)throw Error('construction');now+=ctorDelay;this.url=url;this.terminated=0;instances.push(this)}
  postMessage(x){if(postFails)throw Error('post');this.sent=x}
  terminate(){this.terminated++}
 };
 const tick=n=>{now=n;for(const [key,t] of [...timers])if(t.at<=now&&timers.has(key)){timers.delete(key);t.fn()}};
 const meta={materialId:"112101",materialName:"加法",generationVersion:2,problemSetId:"test",learningStageEnd:2,learningClearRate:.8,prerequisiteMaterials:[],allowedInputKeys:[],supportsExam:true,supportsStageNavigation:true,examConfig:{phases:["early","late"],questionCount:10,rowTimeSeconds:20,totalTimeSeconds:300,lpLimit:5,tpLimit:3,rowTimeoutMode:"cumulative",transitions:[{phase:"late",completedStage:2,cumulativeStars:200}]}};
 const question=i=>({number:i+1,id:"0",terms:[[1,1],[2,1]],ops:["+"],answer:[3,1],attrs:{}});
 `,ctx);
 for(const code of scripts)vm.runInContext(code,ctx);
 vm.runInContext(`
 const ctl=MathLABGenerationControl.create({onPreparing:()=>prepared++,onSettled:()=>settled++});
 let request,p,old,first;
 const start=()=>{request=MathLABGenerationControl.examRequest(meta,'early');p=ctl.start(request,meta,()=>current);return p};
 const result=()=>({ok:true,set:{material:request.material,mode:request.mode,phase:request.phase,seed:request.seed,generationVersion:meta.generationVersion,problemSetId:meta.problemSetId,plan:{},questions:Array.from({length:request.count},(_,i)=>question(i))}});
 const msg=(r=result(),token=instances.at(-1).sent.token)=>({data:{type:"result",token,result:r}});
 const respond=(r=result(),token=instances.at(-1).sent.token)=>instances.at(-1).onmessage(msg(r,token));
 `,ctx);
 return {eval:s=>vm.runInContext(s,ctx),async outcome(){return JSON.parse(JSON.stringify(await vm.runInContext('p',ctx)))}};
}
async function run(action,expected,{prep,term=1,settled=1}={}){
 const f=fixture();f.eval(action);
 const result=await f.outcome();assert.equal(result.ok ? 'OK':result.code,expected);
 assert.equal(f.eval('ctl.busy()'),false);
 if(term!==null)assert.equal(f.eval('instances.reduce((n,w)=>n+w.terminated,0)'),term);
 if(prep!==undefined)assert.equal(f.eval('prepared'),prep);
 assert.equal(f.eval('settled'),settled);
 return f;
}
test('299ms receipt without preparing',()=>run('start();tick(299);respond()', 'OK',{prep:0}));
test('300ms preparing boundary',()=>run('start();tick(300);respond()', 'OK',{prep:1}));
test('301ms preparing boundary',()=>run('start();tick(301);respond()', 'OK',{prep:1}));
test('2999ms accepted even delayed timer',()=>run('start();now=2999;respond()', 'OK',{prep:0}));
test('3000ms receipt refused before timer callback',()=>run('start();now=3000;respond()', 'TIMEOUT'));
test('3001ms receipt refused before timer callback',()=>run('start();now=3001;respond()', 'TIMEOUT'));
test('deadline timer disposal, late captured handler ignored',()=>run('start();old=instances[0].onmessage;tick(3000);old(msg());', 'TIMEOUT'));
test('constructor time included before post',()=>run('ctorDelay=3000;start()', 'TIMEOUT'));
test('constructor delay but timely receipt',()=>run('ctorDelay=2999;start();respond()', 'OK'));
test('constructor fails',()=>run('constructorFails=true;start()', 'WORKER_FAILED',{term:0}));
test('post fails',()=>run('postFails=true;start()', 'WORKER_FAILED'));
test('worker unavailable',()=>run('Worker=undefined;start()', 'WORKER_UNAVAILABLE',{term:0,settled:0}));
test('worker error',()=>run('start();instances[0].onerror()', 'WORKER_FAILED'));
test('messageerror',()=>run('start();instances[0].onmessageerror()', 'WORKER_FAILED'));
test('wrong token discarded with disposal',()=>run('start();respond(result(),999)', 'STALE_RESPONSE'));
test('malformed envelope discarded',()=>run('start();instances[0].onmessage({data:{}})', 'STALE_RESPONSE'));
test('cancel discards captured late handler',()=>run('start();old=instances[0].onmessage;ctl.cancel();old(msg())', 'STALE_RESPONSE'));
test('fresh start; old response ignored; tokens monotone',async()=>{
 const f=fixture();f.eval('start();old=instances[0].onmessage;first=msg();ctl.cancel();start();old(first);respond()');
 assert.equal((await f.outcome()).ok,true);assert.equal(f.eval('instances.length'),2);
 assert.equal(f.eval('instances[0].sent.token+1===instances[1].sent.token'),true);
 assert.equal(f.eval('instances.every(w=>w.terminated===1)'),true);assert.equal(f.eval('settled'),2);
});
test('duplicate start never opens worker or consumes initial job',async()=>{
 const f=fixture();let second=f.eval('start();ctl.start(request,meta,()=>true)');
 assert.equal((await second).code,'STALE_RESPONSE');f.eval('respond()');assert.equal((await f.outcome()).ok,true);
 assert.equal(f.eval('instances.length'),1);
});
test('duplicate response never settles twice',()=>run('start();old=instances[0].onmessage;old(msg());old(msg())','OK'));
test('storage basis invalid after generation',()=>run('start();current=false;respond()', 'STALE_RESPONSE'));
test('storage basis invalid before start',()=>run('current=false;start()', 'STALE_RESPONSE',{term:0,settled:0}));
test('storage check exception safe',()=>run('request=MathLABGenerationControl.examRequest(meta,"early");p=ctl.start(request,meta,()=>{throw Error()})','STALE_RESPONSE',{term:0,settled:0}));
test('metadata mutated after start',()=>run('start();meta.materialName="other";respond()','STALE_RESPONSE'));
for (const [field,value] of [['material','112102'],['mode','practice'],['phase','late'],['seed','wrong'],['generationVersion',99],['problemSetId','other']]){
 test('mismatched response '+field,()=>run(`start();let r=result();r.set[${JSON.stringify(field)}]=${JSON.stringify(value)};respond(r)`,'VALIDATION_FAILURE'));
}
test('missing question rejected',()=>run('start();let r=result();r.set.questions.pop();respond(r)','VALIDATION_FAILURE'));
test('wrong question numbering rejected',()=>run('start();let r=result();r.set.questions[0].number=9;respond(r)','VALIDATION_FAILURE'));
test('unknown error code rejected',()=>run('start();respond({ok:false,code:"UNKNOWN"})','VALIDATION_FAILURE'));
for(const code of ['EXHAUSTED_PROVEN','SEARCH_LIMIT_UNPROVEN','GENERATOR_FAILURE','VALIDATION_FAILURE']){
 test('worker failure '+code+' preserved',()=>run(`start();respond({ok:false,code:${JSON.stringify(code)}})`,code));
}
test('no seed injection noncryptographic seed format',()=>run('request=MathLABGenerationControl.examRequest(meta,"early");request.seed="test";p=ctl.start(request,meta)','INVALID_REQUEST',{term:0,settled:0}));
test('exam seed new 128-bit hex; history projected to raw question fields',()=>{
 const f=fixture();assert.equal(f.eval('let q=Array.from({length:10},(_,i)=>({...question(i),member:"9999"}));let a=MathLABGenerationControl.examRequest(meta,"early",q);let b=MathLABGenerationControl.examRequest(meta,"early",q);/^[0-9a-f]{32}$/.test(a.seed)&&a.seed!==b.seed&&a.previous.length===10&&!Object.hasOwn(a.previous[0],"member")'),true);
});
test('adoption callback can consume remaining time, deadline rechecked',()=>run('request=MathLABGenerationControl.examRequest(meta,"early");let checks=0;p=ctl.start(request,meta,()=>{if(++checks===2)now=3000;return true});respond()','TIMEOUT'));
