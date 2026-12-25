/* Independent bounded-search tests for real 112204 v2; expose module internals
   only in a VM copy so no product source is changed. Controlled contexts below
   use valid row shapes and explicit quota overrides to keep exact scans small. */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'..'),source=fs.readFileSync(path.join(root,'mathlab/112204_mathlab.js'),'utf8');
const artifact=process.env.MATHLAB_ARTIFACT_DIR||path.join(root,'report');fs.mkdirSync(artifact,{recursive:true});
let code=source.replace('root.MathLab112204Generation=modules["generation-interface"].generationInterface;', 'root.MathLab112204Generation=modules["generation-interface"].generationInterface;root.__searchTest=modules;');
assert.notEqual(code,source);
code=code.replace('return {settings:settings,getQuestionLabel:', 'return {pack:pack,settings:settings,getQuestionLabel:');
const sandbox={console,performance,crypto:crypto.webcrypto,Map,Set};sandbox.globalThis=sandbox;sandbox.window=sandbox;vm.createContext(sandbox);vm.runInContext(code,sandbox);
const common=sandbox.__searchTest.common,numeric=sandbox.__searchTest.numeric,search=sandbox.__searchTest['shortage-search'],exam=sandbox.__searchTest.exam,gen=sandbox.__searchTest['generation-interface'];
assert(common&&numeric&&search&&exam&&gen.pack);
const clone=x=>JSON.parse(JSON.stringify(x)),testResults=[];
const test=(name,fn)=>{let detail={};try{fn(detail);testResults.push({name,pass:true,detail});console.log('PASS',name,JSON.stringify(detail));}catch(e){testResults.push({name,pass:false,detail,error:String(e)});console.error('FAIL',name,String(e),JSON.stringify(detail));}};
const scan=(row,pairs,e=0,base=9,max=20,budget=new common.WorkBudget(500000))=>[...common.exactCandidates(row.id,row.types,row.signs,pairs,e,{base,max,budget})];
const legal=q=>!!common.candidate(q[0],q[1],30);
function independentUnit(q){return q[1].every(([n,d],i)=>Math.abs(n)!==1||d!==1||i===0&&common.OPS[q[0]][0]==='D')}
const proper=[[0,1]],row={id:0,types:'TI',signs:'++',index:101,block:1,red:0},negRow={...row,signs:'+-'};
const clean=(r)=>scan(r,proper).filter(legal);
const sel=(r,past,used,tier,budget=new common.WorkBudget(20000),stage=2)=>common.selectExact(r.id,r.types,r.signs,proper,past,used,common.frequency(),()=>.5,{base:9,max:20,maxTier:tier,budget,balance:false,stage});
test('S01 exact base domain excludes integer ±1 multiplier/divisor',d=>{
 const rr=[row,negRow,{...row,id:1},{...negRow,id:1},{...row,id:0,types:'IT'},{...negRow,id:0,types:'IT',signs:'-+'}];
 d.domains=rr.map(r=>{const a=scan(r,[[0,0],[0,1],[0,2],[1,0],[1,1],[1,2]]),bad=a.filter(q=>!independentUnit(q));return {row:r,generated:a.length,forbidden:bad.length,sample:clone(bad[0]||null)};});
 assert(d.domains.every(x=>x.generated>0));assert(d.domains.every(x=>x.forbidden===0),'exactCandidates emitted forbidden integer ±1');
});
test('S02 exact expanded domain excludes integer ±1',d=>{
 const rr=[row,negRow,{...row,id:1}];d.domains=rr.map(r=>{const a=scan(r,[[0,0],[0,1],[0,2],[1,0],[1,1],[1,2]],1),bad=a.filter(q=>!independentUnit(q));return {row:r,generated:a.length,forbidden:bad.length,sample:clone(bad[0]||null)};});
 assert(d.domains.every(x=>x.forbidden===0),'expanded exact layer emitted forbidden integer ±1');
});
test('S03 exact selector does not prefer prohibited fresh candidate over legal previous',d=>{
 const base=clean(row),past=new Set(base.map(q=>q[4])),q=sel(row,past,new Set(),1);
 d.legalBaseCount=base.length;d.selected=clone(q||null);d.tier=q?common.tierOf(q,past,9):null;d.valid=!!q&&legal(q);
 assert(base.length>0);assert(q&&legal(q),'selected candidate must validate');assert.equal(d.tier,1,'fresh legal domain is exhausted; legal base repeat preferred');
});
test('S04 actual immutable repair cannot emit prohibited integer ±1',d=>{
 const base=clean(row),past=base.map(q=>q[4]);
 let r;try{r=numeric.buildNumeric([row],{stage:2,seed:42,priorKeys:past,immutable:new Map(),quotaOverride:[[[0,1,0],0]],balance:false})}catch(e){d.error=String(e);throw e;}
 d.questions=clone(r.questions);d.meta=clone(r.meta);assert(r.questions.every(legal),'actual numeric repair returned illegal question');assert.equal(r.meta.tier,1);
});
test('S05 multi-row exact CSP cannot emit prohibited integer ±1',d=>{
 const second={id:0,types:'TT',signs:'-+',index:102,block:1,red:0};
 const past=new Set(clean(row).map(q=>q[4]));
 const r=search.solveExactContext([row,second],{stage:2,base:9,ext:20,prior:past,quotas:[[[0,2,0],0]],tier:0,rng:()=>.5,budget:new common.WorkBudget(20000),balance:false});
 d.result=clone(r);
 // No legal fresh candidates for row, so full search must prove exhausted.
 assert.equal(r.status,'exhausted','multi-row exact fresh tier should exhaust legally');
});
test('S06 public pack rejects illegal exact tuple (fail-closed defense)',d=>{
 const terms=[[1,2],[1,1]],bad=[0,terms,0,1,common.key(0,terms)];d.forbiddenWitness=clone(bad);assert(!legal(bad));
 assert.throws(()=>gen.pack(Array(10).fill(bad),Array(10).fill(row),null),/inconsistent generated tuple/);
 d.defense='pack refused prohibited candidate; no complete exam/round returned';
});
const leading={id:1,types:'IK',signs:'++',index:101,block:1,red:0};
test('S07 leading ±1 division remains legal, exact base/expanded outputs valid',d=>{
 const rows=[leading,{...leading,signs:'-+'}];d.domains=rows.flatMap(r=>[0,1].map(layer=>{const all=scan(r,proper,layer),units=all.filter(q=>Math.abs(q[1][0][0])===1);assert(units.length);assert(all.every(legal));return {layer,count:all.length,allowedLeadingUnit:clone(units[0])};}));
});
test('S08 tier0 fresh, tier1 previous reuse, tier2 expansion after exhaustive base',d=>{
 const all=scan(leading,proper);assert(all.length>1&&all.every(legal));
 const missing=all.at(-1),p0=new Set(all.slice(0,-1).map(q=>q[4])),p1=new Set(all.map(q=>q[4]));
 const q0=sel(leading,p0,new Set(),2),q1=sel(leading,p1,new Set(),2),q2=sel(leading,p1,p1,2);
 d.tiers=[common.tierOf(q0,p0,9),common.tierOf(q1,p1,9),common.tierOf(q2,p1,9)];d.expansion=common.expandedCount(q2[1],9);
 d.witnesses=clone([q0,q1,q2]);assert.equal(q0[4],missing[4]);assert.deepEqual(d.tiers,[0,1,2]);assert.equal(d.expansion,1);assert([q0,q1,q2].every(legal));
});
test('S09 deterministic strict cap unresolved does not fall to previous/expanded',d=>{
 const p1=new Set(scan(leading,proper).map(q=>q[4])),budget=new common.WorkBudget(1);
 assert.throws(()=>sel(leading,p1,new Set(),2,budget),e=>e.name==='SearchLimit');d.examined=budget.examined;d.truncated=budget.truncated;assert.equal(d.examined,1);assert(d.truncated);
 const r=search.solveExactContext([leading],{stage:2,prior:p1,quotas:[[[0,1,0],0]],tier:0,budget:new common.WorkBudget(1),rng:()=>.5,balance:false});d.csp=clone(r);assert.equal(r.status,'limit');assert.equal(r.proof,'not-exhausted');
});
test('S10 exercise attempted scopes/caps and fail without partial stage',d=>{
 d.stages=[];
 d.approvedSourceCaps={draws:[240,300],retryDraws:[240,300,600,900],basePerCall:2000000,expandedPerCall:10000000,stageTotal:50000000};
 assert.match(source,/draws=stage===1\?240:300/);
 assert.match(source,/draws:stage<=2\?draws:draws\*\(attempt\+1\)/);
 assert.match(source,/budget=budget\?\?new WorkBudget\(50_000_000\)/);
 assert.match(source,/baseCap:2_000_000,expandedCap:10_000_000/);
 for(const stage of [1,2,3,4,5]){
  const fixture={failure:{index:101,partial:new Map(),pools:new Map()},allowScope:-1,suppressConditional:true};
  let e;try{numeric.buildNumeric([row],{stage,seed:1,quotaOverride:[[[0,1,0],0]],testFixture:fixture});}catch(ex){e=ex;}
  assert(e&&/no partial stage adopted/.test(e.message));const counts=[0,0,0,0];e.trace.forEach(x=>counts[x.scope]++);
  d.stages.push({stage,attempts:counts,total:e.trace.length,tiers:[...new Set(e.trace.map(x=>x.tier))],fixture:'injected failed scopes for deterministic cap audit'});
  assert.deepEqual(counts,stage<=2?[1,10,1,1]:[1,3,3,3]);assert(e.trace.every(x=>x.tier===0));
 }
});
test('S11 exam scopes, caps, no partial adoption; injected empty pools',d=>{
 const caps=clone(exam.EXAM_LIMITS);d.caps=caps;
 assert.deepEqual(caps,{draws:300,base:600000,extended:2000000,total:5000000,layoutNodes:100000,current:1,multi:2,partial_layout:2,full_layout:2,regenerate:2,maxTrials:27});
 let e;try{exam.generateExam({seed:101,forceEmptyPools:true});}catch(ex){e=ex;}
 assert(e&&/exam generation failed without proof/.test(e.message));
 const trace=JSON.parse(e.message.slice(e.message.indexOf('[')));d.trace=trace;
 assert.deepEqual(trace.map(x=>x.scope),['current','multi','multi','partial_layout','partial_layout','full_layout','full_layout','regenerate','regenerate']);assert(trace.every(x=>x.tier===0));
 const out=exam.solveExamRepairContexts([{scope:'current',attempt:1,rows:[leading],fixed:new Map(),eligible:false}],new Set(),1,{maxAttempts:27});
 d.unresolved=clone(out);assert.equal(out.status,'unresolved');assert.equal(out.result,null);
 assert.throws(()=>exam.generateExam({seed:1,maxAttempts:28}),/exam trial cap/);
});
const out={sha256:crypto.createHash('sha256').update(source).digest('hex'),tests:testResults,pass:testResults.filter(x=>x.pass).length,fail:testResults.filter(x=>!x.pass).length};
fs.writeFileSync(path.join(artifact,'112204-v2-search.json'),JSON.stringify(out,null,2));console.log('SUMMARY',out.pass,'PASS',out.fail,'FAIL');
if(out.fail)process.exitCode=1;
