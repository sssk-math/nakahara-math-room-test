'use strict';
// Validation harness only; no source mutation or test switches in the product.
const fs=require('node:fs'),path=require('node:path'),os=require('node:os'),crypto=require('node:crypto'),Module=require('node:module'),{performance}=require('node:perf_hooks'),{spawnSync}=require('node:child_process');
const root=path.resolve(__dirname,'..'), product=path.join(root,'mathlab','122203_mathlab.js'), Engine=require(path.join(root,'mathlab','mathlab_engine.js'));
const args=Object.fromEntries(process.argv.slice(2).map(arg=>{const i=arg.indexOf('=');return i<0?[arg.slice(2),true]:[arg.slice(2,i),arg.slice(i+1)]}));
const id='122203', phases=['early','late'], count={early:6,late:5};
const hash=s=>crypto.createHash('sha256').update(s).digest('hex'), sha=s=>hash(JSON.stringify(s));
const opts={out:path.resolve(args.out||os.tmpdir()+'/mathlab-122203-'+process.pid),mode:args.mode||'all'};
fs.mkdirSync(opts.out,{recursive:true});
function adapter(off,allowTestSeed=false){
 const source=fs.readFileSync(product,'utf8');
 if(!off&&!allowTestSeed)return require(product);
 let changed=source;
 if(off){
  const rule=JSON.parse(fs.readFileSync(path.join(opts.out,'contrast-transform.json'),'utf8'));
  if(rule.sourceSHA256!==hash(source)||!rule.before||!rule.after||changed.split(rule.before).length!==2)throw Error('unapproved contrast transform');
  changed=changed.replace(rule.before,rule.after);
 }
 if(allowTestSeed){
  const rule=JSON.parse(fs.readFileSync(path.join(opts.out,'seed-transform.json'),'utf8'));
  if(rule.sourceSHA256!==hash(source)||!rule.before||!rule.after||changed.split(rule.before).length!==2)throw Error('unapproved seed transform');
  changed=changed.replace(rule.before,rule.after);
 }
 const mod=new Module(product,module);mod.filename=product;mod.paths=Module._nodeModulePaths(path.dirname(product));mod._compile(changed,product);
 fs.writeFileSync(path.join(opts.out,'isolated-adapter-'+(off?'off':'on')+'-'+(allowTestSeed?'test-seeds':'canonical')+'.json'),JSON.stringify({sourceSHA256:hash(source),transformedSHA256:hash(changed),off,allowTestSeed,mathConditions:'unchanged; isolated explicit whitelist of registered test seeds and/or score ablation only'},null,2)+'\n');
 return mod.exports;
}
function seedPlan(m){
 const p=[],e=[];
 for(let series=0;series<100;series++)for(let stage=1;stage<=5;stage++){
  const seed=series===0?Engine.practiceSeed(m,stage):hash(`mathlab-linear-formal-v1|${id}|practice|test-series-${String(series).padStart(3,'0')}|stage-${stage}`).slice(0,32);
  p.push({series,stage,seed});
 }
 for(const phase of phases)for(let series=0;series<1000;series++)e.push({phase,series,seed:hash(`mathlab-linear-formal-v1|${id}|exam|${phase}|series-${String(series).padStart(4,'0')}`).slice(0,32)});
 const focus=[];for(let series=100;series<120;series++)for(let stage=1;stage<=5;stage++)focus.push({series,stage,seed:hash(`mathlab-linear-formal-v1|${id}|practice|test-series-${String(series).padStart(3,'0')}|stage-${stage}`).slice(0,32)});
 const additional=[];for(const phase of phases)for(let series=1000;series<2000;series++)additional.push({phase,series,seed:hash(`mathlab-linear-formal-v1|${id}|exam|${phase}|series-${String(series).padStart(4,'0')}`).slice(0,32)});return {practice:p,exam:e,focus,additionalExam:additional};
}
function writePlan(meta){
 const data={schema:'stage49-122203-v1',material:id,metadata:meta,sourceSHA256:hash(fs.readFileSync(product)),engineSHA256:hash(fs.readFileSync(path.join(root,'mathlab','mathlab_engine.js'))),linearSHA256:hash(fs.readFileSync(path.join(root,'mathlab','mathlab_linear.js'))),seedPlan:seedPlan(meta),
  main:{practice:50000,exams:11000,total:61000,stages:500,sets:2000},focus:{practice:10000,stages:100,seriesRange:[100,119],replay:10000,contrast:10000},supplemental:{examSets:2000,total:11000,replay:11000,seriesRange:[1000,1999]},comparison:{sameProcessReplay:61000,separateProcessReplay:61000,frequencyContrast:61000,accessOrder:'5,4,3,2,1 (formal seed; separate)'},
  probability:{axes:['late draw basic/G6-8/G9-10/G12-13 marginals and 72 combinations'],unit:'exam set; counts clustered within set',test:'uniform baseline technical objective; per-set cluster bootstrap confidence intervals (fixed seed) and raw ID count distributions; not mandatory fixed quotas',seed:122203},
  isolatedSeedValidation:'canonical practice seed restriction remains in production; isolated registered whitelist permits 595 stage requests only (495 main, 100 focus); official500 and examinations use actual source',
  frequency:{axes:['scalar numerator','coefficient','constant','denominator'],weights:[1,1,1,1],m:'role-specific upper cap; denominators min2, stage/phase cap; within-stage/phase',formula:'m*sum(count^2)/N^2-1 per nonempty axis; weighted sum; paired identical seed and fixed allocations',quality:'effort goal; every worsening preserved; no hard limit'},targets:{D1:[90,60,65,70,75],questionAnswerTypes:[[60,25,15],[80,15,5],[60,25,15],[55,25,20],[50,30,20]],signBias:'raw grouped signs and scalar negatives/descriptive counts, ID8 mixed, ID11 balance',adjacency:'maximum same ID and same answer runs, official exceptions'},
  boundaries:'Worker/browser performance measured separately; Node generation elapsed diagnostic only; candidate depletion cannot be inferred from search abort'};
 const text=JSON.stringify(data,null,2)+'\n';
 const file=path.join(opts.out,'preregistered-plan.json');
 if(fs.existsSync(file)&&fs.readFileSync(file,'utf8')!==text)throw Error('pre-registration mismatch; new source requires separate evidence dir');
 fs.writeFileSync(file,text);return data;
}
async function execute(a,r,tag){
 let res,labels=[],identities=[],error=null;const t=performance.now();
 try{res=await Engine.execute(r,a);if(res?.ok){labels=res.set.questions.map(q=>Engine.getQuestionLabel(a,q));identities=res.set.questions.map(q=>Engine.getQuestionIdentity(a,q,{mode:r.mode,phase:r.phase}));}}
 catch(e){res={ok:false,code:'HARNESS_EXCEPTION'};error=String(e?.stack||e);}
 return {tag,request:r,result:res,labels,identities,elapsedMs:performance.now()-t,error};
}
function readRows(file){const fd=fs.openSync(file,'r');const buf=Buffer.alloc(65536);let carry=Buffer.alloc(0);return (function*(){try{let n;while((n=fs.readSync(fd,buf,0,buf.length,null))){carry=Buffer.concat([carry,buf.subarray(0,n)]);let i;while((i=carry.indexOf(10))>=0){if(i)yield JSON.parse(carry.subarray(0,i).toString('utf8'));carry=carry.subarray(i+1);}}if(carry.length)yield JSON.parse(carry.toString('utf8'));}finally{fs.closeSync(fd);}})()}
const key=t=>t.mode==='practice'?'p:'+t.series+':'+t.stage:'e:'+t.phase+':'+t.series;
async function run(a,plan,name,testAdapter){
 const out=path.join(opts.out,name+'.jsonl'),fd=fs.openSync(out,'w');
 let n=0,ok=0,failed=0,rows=0;

 const record=row=>{fs.writeSync(fd,JSON.stringify(row)+'\n');n+=row.request.count;rows++;if(row.result?.ok)ok+=row.result.set.questions.length;else failed++;return row;};
 try{
  let previous=[],lastSeries=-1;
  for(const x of plan.seedPlan.practice){
   if(x.series!==lastSeries){previous=[];lastSeries=x.series;}
   const tag={mode:'practice',series:x.series,stage:x.stage};
   const r={material:id,mode:'practice',phase:x.stage,count:100,seed:x.seed,previous:[...previous]};
   const row=record(await execute(x.series===0?a:testAdapter,r,tag));if(row.result?.ok)previous.push(...row.result.set.questions);
  }
  let phase='',recent=[];
  for(const x of plan.seedPlan.exam){
   if(x.phase!==phase){recent=[];phase=x.phase;}
   const tag={mode:'exam',series:x.series,phase:x.phase};
   const r={material:id,mode:'exam',phase:x.phase,count:count[x.phase],seed:x.seed,previous:recent};
   const row=record(await execute(a,r,tag));if(row.result?.ok)recent=row.result.set.questions;
  }
 }finally{fs.closeSync(fd);}
 const summary={name,expectedQuestions:n,successfulQuestions:ok,failedRequests:failed,requests:rows,sha256:hash(fs.readFileSync(out))};
 fs.writeFileSync(path.join(opts.out,name+'-run.json'),JSON.stringify(summary,null,2)+'\n');console.log(JSON.stringify(summary));return summary;
}
async function runAdditional(a,plan,name){const out=path.join(opts.out,name+'.jsonl'),fd=fs.openSync(out,'w');let n=0,ok=0,failed=0,rows=0;
 try{let phase='',recent=[];for(const x of plan.seedPlan.additionalExam){if(x.phase!==phase){recent=[];phase=x.phase;}const tag={mode:'exam',series:x.series,phase:x.phase},r={material:id,mode:'exam',phase:x.phase,count:count[x.phase],seed:x.seed,previous:recent};const row=await execute(a,r,tag);fs.writeSync(fd,JSON.stringify(row)+'\n');n+=r.count;rows++;if(row.result?.ok){ok+=row.result.set.questions.length;recent=row.result.set.questions;}else failed++;}}finally{fs.closeSync(fd);}
 const summary={name,expectedQuestions:n,successfulQuestions:ok,failedRequests:failed,requests:rows,sha256:hash(fs.readFileSync(out))};fs.writeFileSync(path.join(opts.out,name+'-run.json'),JSON.stringify(summary,null,2)+'\n');console.log(JSON.stringify(summary));return summary;}
function compare(base,replay,name){const mismatches=[];let n=0,i=0;
 for(const r of base){const t=replay.next(),s=t.value;if(t.done||sha([r.tag,r.request,r.result,r.labels,r.identities])!==sha([s.tag,s.request,s.result,s.labels,s.identities]))mismatches.push({index:i,tag:r.tag,base:sha([r.tag,r.request,r.result,r.labels,r.identities]),other:s?sha([s.tag,s.request,s.result,s.labels,s.identities]):null});i++;n+=r.request.count;}
 if(!replay.next().done)mismatches.push({extraReplay:true});const q={name,setsCompared:i,questionsCompared:n,mismatchedSets:mismatches,passed:!mismatches.length};fs.writeFileSync(path.join(opts.out,name+'-comparison.json'),JSON.stringify(q,null,2)+'\n');return q.passed;}
async function accessOrder(a,base){
 const official=base.filter(r=>r.tag.mode==='practice'&&r.tag.series===0);let fail=0;const data=[];
 for(const stage of [5,4,3,2,1]){
  const t=performance.now(),actual=await Engine.generateRound({roundNumber:stage},a),expected=official.find(r=>r.tag.stage===stage);
  const passed=sha(actual)===sha(expected.result);fail+=Number(!passed);data.push({stage,seed:expected.request.seed,passed,elapsedMs:performance.now()-t,expected:sha(expected.result),actual:sha(actual),result:actual});
 }
 fs.writeFileSync(path.join(opts.out,'formal-access-order.json'),JSON.stringify({failed:fail,requests:5,questions:500,data},null,2)+'\n');return !fail;
}
async function main(){
 if(opts.mode==='all'||opts.mode==='primary'){
  const src=fs.readFileSync(product,'utf8'), before='/* frequency-cost */', after='/* frequency-cost */ return 0;';
  if(src.split(before).length!==2)throw Error('frequency-cost marker must be unique');
  fs.writeFileSync(path.join(opts.out,'contrast-transform.json'),JSON.stringify({sourceSHA256:hash(src),before,after,reason:'isolated frequency score ablation only; no product file change or injected test flags'},null,2)+'\n');
 }
 const off=['contrast','focus-contrast'].includes(opts.mode);const a=adapter(off);if(!a?.metadata||a.metadata.materialId!==id||!Engine.metadataValid(a.metadata))throw Error('invalid formal metadata');
 const plan=writePlan(a.metadata);
 if(opts.mode==='all'||opts.mode==='primary'){
  const src=fs.readFileSync(product,'utf8'),before="!practiceMode||r.seed===['mathlab','122203',1,p,'practice'].join(':')";
  const map=Object.fromEntries(Array.from({length:5},(_,i)=>[i+1,[...plan.seedPlan.practice,...plan.seedPlan.focus].filter(x=>x.stage===i+1&&x.series>0).map(x=>x.seed)]));
  const after=before+'||('+JSON.stringify(map)+')[p]?.includes(r.seed)';
  if(src.split(before).length!==2)throw Error('canonical seed validation marker must be unique');
  fs.writeFileSync(path.join(opts.out,'seed-transform.json'),JSON.stringify({sourceSHA256:hash(src),before,after,seedCount:595,reason:'test-only registered whitelist; production canonical restriction retained'},null,2)+'\n');
 }
 if(args['plan-only']){console.log('pre-registered');return;}
 if(opts.mode==='additional'||opts.mode==='additional-replay'){const n=opts.mode==='additional'?'additional':'additional-replay';const d=await runAdditional(a,plan,n);if(d.failedRequests)process.exitCode=1;return;}
 const testAdapter=adapter(off,true);
 const child=mode=>{const r=spawnSync(process.execPath,[__filename,'--out='+opts.out,'--mode='+mode],{stdio:'inherit'});return r.status===0;};
 let ok=true;
 if(opts.mode==='all'){
  const badSeed={material:id,mode:'practice',phase:1,count:100,seed:'arbitrary-unregistered-test-seed',previous:[]};
  const negative=await Engine.execute(badSeed,a);const rejected=negative?.ok===false;
  fs.writeFileSync(path.join(opts.out,'production-seed-negative.json'),JSON.stringify({passed:rejected,negative,request:badSeed},null,2)+'\n');ok=rejected&&ok;
  const primary=await run(a,plan,'primary',testAdapter);
  const baseRows=()=>readRows(path.join(opts.out,'primary.jsonl'));const rows=[];for(const r of baseRows()){if(r.tag.mode==='practice'&&r.tag.series===0)rows.push(r);else break;}
  ok=(!primary.failedRequests)&&ok;
  const replay=await run(a,plan,'same-process-replay',testAdapter);ok=compare(baseRows(),readRows(path.join(opts.out,'same-process-replay.jsonl')),'same-process')&&(!replay.failedRequests)&&ok;
  ok=await accessOrder(a,rows)&&ok;
  const replayOK=child('replay');ok=compare(baseRows(),readRows(path.join(opts.out,'separate-process-replay.jsonl')),'separate-process')&&replayOK&&ok;
  if(fs.existsSync(path.join(opts.out,'contrast-transform.json'))){ok=child('contrast')&&ok;}
  else {console.error('Frequency contrast transform missing');ok=false;}
 }else if(opts.mode==='primary'){ok=!(await run(a,plan,'primary',testAdapter)).failedRequests;}
 else if(opts.mode==='replay'){ok=!(await run(a,plan,'separate-process-replay',testAdapter)).failedRequests;}
 else if(opts.mode==='contrast'){ok=!(await run(a,plan,'frequency-contrast',testAdapter)).failedRequests;}
 else if(['focus','focus-replay','focus-contrast'].includes(opts.mode)){
  const p={...plan,seedPlan:{...plan.seedPlan,practice:plan.seedPlan.focus,exam:[]}};
  ok=!(await run(a,p,opts.mode,testAdapter)).failedRequests;
  if(opts.mode==='focus-replay')ok=compare(readRows(path.join(opts.out,'focus.jsonl')),readRows(path.join(opts.out,'focus-replay.jsonl')),'focus-replay')&&ok;
 }
 else throw Error('unknown mode');
 if(!ok)process.exitCode=1;
}
main().catch(e=>{console.error(e);process.exitCode=1;});
