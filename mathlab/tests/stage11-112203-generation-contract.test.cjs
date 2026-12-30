'use strict';
const test=require('node:test'),A=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path'),crypto=require('node:crypto'),{performance}=require('node:perf_hooks');
const base=fs.existsSync(path.join(__dirname,'../112203_mathlab.js'))?path.resolve(__dirname,'..'):path.resolve(__dirname,'../../source/mathlab');
const E=require(base+'/mathlab_engine.js'),M=require(base+'/112203_mathlab.js'),source=fs.readFileSync(base+'/112203_mathlab.js','utf8'),plain=x=>JSON.parse(JSON.stringify(x)),meta=M.metadata,sha=x=>crypto.createHash('sha256').update(x).digest('hex');
const marker='return {generate,getQuestionLabel,getQuestionIdentity};';
function isolated(change=x=>x,expose=true){
 let body=change(source);
 if(expose){A.equal(body.split(marker).length,2);body=body.replace(marker,'globalThis.__generationProbe={practiceDomain,practiceMagnitudes,minReuse,eligibleParts,examPool,draw,layout,identity,groupKey};'+marker);}
 // Load the production engine in the same realm as the isolated material,
 // as in a real Worker/browser, and pass request data over a JSON boundary.
 // A host engine injected into this VM would classify its foreign-realm
 // metadata as non-plain. Keep the generated results and injected probes intact.
 const ctx=vm.createContext({performance});vm.runInContext(fs.readFileSync(base+'/mathlab_engine.js','utf8'),ctx);vm.runInContext(body,ctx);
 const M={generate(req){ctx.__probeRequest=JSON.stringify(req);return vm.runInContext('MathLabMaterial.generate(JSON.parse(__probeRequest))',ctx);}};
 return {M,p:ctx.__generationProbe,ctx,sha:sha(body)};
}
const IDS=['*/','/*','//','**/','*/*','/**','*//','/*/','//*','///'],COUNTS=[[46,47,7,0],[45,45,7,3],[35,45,10,10],[25,45,15,15],[20,40,20,20]],top=[[5,3],[5,3],[6,4],[7,5],[9,6]],count=(arr,f)=>arr.filter(f).length;
const prod=a=>a.reduce((s,x)=>s*x,1),gcd=(a,b)=>{a=Math.abs(a);b=Math.abs(b);while(b)[a,b]=[b,a%b];return a;},sort=a=>a.slice().sort((x,y)=>x-y);
function parts(v,op){const ns=[],ds=[];v.forEach((x,i)=>(!i||op[i-1]==='*'?ns:ds).push(x));return [ns,ds];}
function k(v,op){return JSON.stringify(parts(v,op).map(sort));}
function* tuples(lo,hi,n,prefix=[]){if(!n){yield prefix;return;}for(let x=lo;x<=hi;x++)yield*tuples(lo,hi,n-1,[...prefix,x]);}
function request(mode,phase,seed,previous=[]){return {material:'112203',mode,phase,count:mode==='practice'?100:6,seed,previous:plain(previous)};}
function math(v,op){const [a,b]=parts(v,op),p=prod(a),q=prod(b),h=gcd(p,q);return {raw:[p*Math.sign(q),Math.abs(q)],answer:[p*Math.sign(q)/h,Math.abs(q)/h],red:h>1};}
function auditMath(q,mode,phase,index){
 A(q.terms.every(t=>t[1]===1&&t[0]!==0));const v=q.terms.map(t=>t[0]),op=q.ops.join(''),m=math(v,op),id=IDS.indexOf(op);A(id>=0);A.equal(q.id,String(id));A.deepEqual(q.answer,m.answer);A.deepEqual(q.attrs.raw,m.raw);A.equal(q.attrs.reduction_required,m.red);A.equal(q.attrs.negative_count,count(v,x=>x<0));A.equal(q.attrs.result_kind,m.answer[1]===1?'I':'F');A.equal(q.number,mode==='practice'?(phase-1)*100+index+1:index+1);return {v,op,key:k(v,op),answer:m.answer};}
function practiceKeys(stage,op,kind){
 const n=op.length+1,hi=top[stage-1][n-3],found=new Set;
 for(const tail of tuples(1,hi,n-1)){
  if(count(tail,v=>v===1)>1)continue;
  const [a,b]=parts([1,...tail],op),step=prod(b)/gcd(prod(a),prod(b)),m=count(tail,x=>x===1);
  let xs=[];
  if(kind==='I'){for(let x=step;x<=81;x+=step){if(x===1&&m)continue;if(x>hi&&xs.some(z=>z<=hi))break;xs.push(x);}}
  else for(let x=1;x<=hi;x++)if(!(x===1&&m)&&x%step)xs.push(x);
  for(const x of xs){const v=[x,...tail];for(let mask=0;mask<(1<<n);mask++){const w=v.map((a,i)=>mask>>i&1?-a:a);if(w.includes(1))continue;found.add(k(w,op));}}
 }
 return found;
}
function testPool(phase,op){
 const n=op.length+1,hi=n===3?(phase==='early'?9:20):(phase==='early'?6:9),rawCap=phase==='early'&&n===3?81:180,final=phase==='early'?81:99,found=new Set(),signature=new Set();
 for(const v of tuples(2,hi,n)){
  const t=count(v,x=>x>=10);if(t>1||v.some(x=>count(v,y=>x===y)>2))continue;
  const [a,b]=parts(v,op);let aa=a.slice(),bb=b.slice(),direct=0;for(const x of aa){const i=bb.indexOf(x);if(i>=0){direct++;bb.splice(i,1);}}if(direct>1)continue;
  const m=math(v,op),[an,ad]=m.answer;if(m.raw.some(x=>x>rawCap)||Math.max(...m.answer)>final)continue;
  const typ=ad===1?'I':'F';if(typ==='I'&&!m.red||phase==='early'&&n===4&&typ!=='I'||phase==='late'&&op==='///'&&an>=ad)continue;
  const kind=typ==='I'?null:an===1?'U':an<ad?'T':'K',band=typ==='I'?(an<=5?0:an<=10?1:an<=20?2:3):(Math.max(an,ad)<=9?0:Math.max(an,ad)<=20?1:2);
  found.add(v.join(','));signature.add(JSON.stringify([typ,m.red,t,kind,band]));
 }
 return {found,signature};
}
test('formal metadata and prior interface',()=>{
 A.equal(meta.materialId,'112203');A.equal(meta.materialName,'乗法・除法');A.equal(meta.generationVersion,2);A.equal(meta.problemSetId,'112203-main');A.equal(meta.learningStageEnd,1);A.deepEqual(meta.prerequisiteMaterials,['112201','112202']);A.deepEqual(meta.examConfig.phases,['early','late']);A.equal(meta.examConfig.questionCount,6);A.equal(meta.examConfig.rowTimeSeconds,45);A.deepEqual(meta.examConfig.transitions,[{phase:'late',completedStage:2,cumulativeStars:200}]);A(Object.isFrozen(meta));A(!('generateRound' in M));A(!('generateExam' in M));
});
test('500 practice: complete fixed quotas, signed mathematical uniqueness, replay and all 10 IDs',async()=>{
 let prior=[],given=new Set;
 for(let s=1;s<=5;s++){
  const req=request('practice',s,E.practiceSeed(meta,s),prior),g=await E.execute(req,M);A(g.ok,JSON.stringify(g));const r=g.set,rep=await E.execute(req,M);A(rep.ok);A.deepEqual(rep.set,r);A.equal(r.questions.length,100);
  const facts=r.questions.map((q,i)=>auditMath(q,'practice',s,i));A.equal(new Set(facts.map(f=>f.key)).size,100);A(facts.every(f=>!given.has(f.key)));
  A(count(facts,f=>f.v.includes(-1))<=5);A(facts.every(f=>!f.v.includes(1)&&count(f.v,x=>x===-1)<=1));
  const observed=[count(facts,f=>f.v.length===3&&f.answer[1]===1),count(facts,f=>f.v.length===3&&f.answer[1]!==1),count(facts,f=>f.v.length===4&&f.answer[1]===1),count(facts,f=>f.v.length===4&&f.answer[1]!==1)];A.deepEqual(observed,COUNTS[s-1]);
  facts.forEach(f=>given.add(f.key));prior.push(...r.questions);
 }
 A.equal(prior.length,500);A.deepEqual(sort([...new Set(prior.map(q=>Number(q.id)))]),[0,1,2,3,4,5,6,7,8,9]);
});
test('practice complete finite signed domain: every ID and result type, representative permutation equality (100 scopes)',()=>{
 const {p}=isolated();const scopes=[];let keys=0;
 for(let s=1;s<=5;s++)for(const op of IDS)for(const type of ['I','F']){
  const expected=practiceKeys(s,op,type),actual=new Set(p.practiceDomain(s,op,type).map(x=>x.key));
  A.equal(actual.size,expected.size,[s,op,type]);A([...expected].every(x=>actual.has(x)),[s,op,type]);keys+=actual.size;scopes.push({stage:s,id:IDS.indexOf(op),type,keys:actual.size});
 }
 console.log('practice-domain',JSON.stringify({scopes:scopes.length,totalKeysAcrossSlots:keys,counts:scopes}));
});
test('exact residual minimum reuse of complete groups and shared -1 budget versus brute force',()=>{
 const {p}=isolated();let tested=0;
 function brute(gs,budget){
  let ans=Infinity;
  function visit(i,b,cost){if(i===gs.length){ans=Math.min(ans,cost);return;}
   const g=gs[i],[fn,fr,on,or]=g.capacity;
   for(let a=0;a<=fn;a++)for(let z=0;z<=fr;z++)for(let c=0;c<=on;c++)for(let d=0;d<=or;d++)if(a+z+c+d===g.q&&b+z+d<=budget)visit(i+1,b+z+d,cost+c+d);
  }visit(0,0,0);return ans;
 }
 let r=E.rngFor('112203-finite-group-oracle');const n=k=>Math.floor(r()*k);
 for(let i=0;i<350;i++){
  const gs=Array.from({length:1+n(3)},()=>({capacity:Array.from({length:4},()=>n(4)),q:n(8)}));
  for(let budget=0;budget<=5;budget++){A.equal(p.minReuse(gs,budget),brute(gs,budget));tested++;}
 }
 A.equal(tested,2100);
});
test('exam full finite candidate domain and signatures independently enumerated by operation (19 scopes)',()=>{
 const {p}=isolated();let n=0,cs=0;const rows=[];
 for(const phase of ['early','late'])for(const op of IDS.filter(x=>phase==='late'||x!=='///')){
  const expected=testPool(phase,op),groups=p.examPool(phase).get(op),actual=new Set(groups.flatMap(g=>g.qs.map(q=>q.ns.join(',')))),actualSig=new Set(groups.map(g=>JSON.stringify(g.cl)));
  A.equal(actual.size,expected.found.size,[phase,op]);A([...expected.found].every(x=>actual.has(x)),[phase,op]);A.equal(actualSig.size,expected.signature.size);A([...expected.signature].every(x=>actualSig.has(x)));n++;cs+=actualSig.size;rows.push({phase,id:IDS.indexOf(op),candidates:actual.size,signatures:actualSig.size});
 }
 A.equal(n,19);console.log('exam-domain',JSON.stringify({scopes:n,totalSignatures:cs,rows}));
});
test('deterministic 80 exam draw samples per phase: fixed construction and 3s through engine',async()=>{
 const {p}=isolated(),seen={early:new Set,late:new Set};
 let attempts={early:0,late:0};
 for(const phase of ['early','late']){
  let prev=[];
  for(let i=0;i<80;i++){
   const seed=sha('112203-unit-exam|'+phase+'|'+i).slice(0,32),req=request('exam',phase,seed,prev),t=performance.now(),g=await E.execute(req,M),ms=performance.now()-t;A(g.ok,JSON.stringify(g));A(ms<3000,ms);const sq=g.set;
   sq.questions.forEach((q,j)=>auditMath(q,'exam',phase,j));A.deepEqual(sq.plan.goal.integer_band,phase==='early'?[1,1,1,1]:[1,0,1,1]);A.deepEqual(sq.plan.goal.fraction_band,phase==='early'?[1,1,0]:[1,1,1]);A.deepEqual(sq.plan.goal.fraction_kind,phase==='early'?[0,1,1]:[1,1,1]);A.equal(sq.plan.goal.total,Number(phase==='late'&&sq.plan.reduction_plan===1&&sq.plan.frac3_target==='U'));A.equal(M.validate(req,sq).metrics.previous_overlap,0);
   const plan=plain(p.draw(phase,E.rngFor(seed+'|draw'))[0]),actual={...sq.plan};delete actual.goal;A.deepEqual(actual,plan);seen[phase].add(JSON.stringify(plan));prev=sq.questions;attempts[phase]++;
  }
 }
 A.equal(attempts.early,80);A.equal(attempts.late,80);console.log('unit draw cases',JSON.stringify({attempts,draws:{early:seen.early.size,late:seen.late.size}}));
});
test('complete 72 early and 648 late independent draw combinations feasible at upper target priority',async()=>{
 const all={early:new Map(),late:new Map()},need={early:72,late:648},op3=['*/','/*','//'],op4=[['**/','*/*','/**'],['*//','/*/','//*']];
 function plan(phase,seed){const r=E.rngFor(seed+'|draw'),pick=a=>a[Math.floor(r()*a.length)];
  if(phase==='early'){const single3=pick(op3),group4=pick([1,2]),neg1_3=pick([1,2]),neg4=pick([2,4]),ops4=[pick(op4[group4-1])];return {single3,group4,neg1_3,neg4,ops4};}
  const negodd4=pick([1,3]),x=r(),sign_plan=x<.5?1:x<.75?2:3,reduction_plan=pick([1,2]),twod3=pick([1,2]),frac3_target=pick(['U','T','K']),ops4=[pick(op4[0]),pick(op4[1]),'///'];return {negodd4,sign_plan,reduction_plan,twod3,frac3_target,ops4};
 }
 for(const phase of ['early','late']){
  let draws=0;for(;draws<30000&&all[phase].size<need[phase];draws++){const seed=sha('112203-complete-draw-v1|'+phase+'|'+draws).slice(0,32),expected=plan(phase,seed),key=JSON.stringify(expected);if(!all[phase].has(key))all[phase].set(key,{seed,expected});}
  A.equal(all[phase].size,need[phase]);let adjusted=0,max=0;
  for(const {seed,expected} of all[phase].values()){
   const req=request('exam',phase,seed),t=performance.now(),g=await E.execute(req,M),ms=performance.now()-t;A(g.ok,JSON.stringify(g));A(ms<3000,ms);max=Math.max(max,ms);
   const actual={...g.set.plan};delete actual.goal;A.deepEqual(actual,expected);
   A.deepEqual(g.set.plan.goal.integer_band,phase==='early'?[1,1,1,1]:[1,0,1,1]);A.deepEqual(g.set.plan.goal.fraction_band,phase==='early'?[1,1,0]:[1,1,1]);A.deepEqual(g.set.plan.goal.fraction_kind,phase==='early'?[0,1,1]:[1,1,1]);
   const local=Number(phase==='late'&&expected.reduction_plan===1&&expected.frac3_target==='U');A.equal(g.set.plan.goal.total,local);adjusted+=local;
  }
  A.equal(adjusted,phase==='early'?0:108);console.log('complete-draw',JSON.stringify({phase,drawsEnumerated:draws,combinations:all[phase].size,globalExact:all[phase].size,localAdjusted:adjusted,maxMs:max,seeds:[...all[phase].values()].map(x=>x.seed)}));
 }
});
test('math key signed practice vs absolute exam, same-side permutation',()=>{
 const q=(terms,op)=>({terms:terms.map(v=>[v,1]),ops:[...op]});
 const a=q([-2,3,4],'*/'),b=q([3,4,-2],'/*'),c=q([2,-3,4],'*/');
 A.equal(M.getQuestionIdentity(a,{mode:'practice'}),M.getQuestionIdentity(b,{mode:'practice'}));A.notEqual(M.getQuestionIdentity(a,{mode:'practice'}),M.getQuestionIdentity(c,{mode:'practice'}));A.equal(M.getQuestionIdentity(a,{mode:'exam'}),M.getQuestionIdentity(c,{mode:'exam'}));A.equal(M.getQuestionLabel(a),'(-2)\\times 3\\div 4');
});
test('actual quick-seed history repair reassigns attributes at same global target; shared limit safely stops',async()=>{
 // This previous set was generated by the normal quick-seed chain,
 // then independently captured. Only the test contains a fixed fixture.
 const old=[[[9,-4,-3],'*/'],[[-9,-7,-3],'*/'],[[-8,-8,-5],'/*'],[[6,-2,2],'//'],[[-7,4,-5],'//'],[[6,-2,6,-3],'/*/']];
 const previous=old.map(([v,op],i)=>({number:i+1,terms:v.map(x=>[x,1]),ops:[...op],id:String(IDS.indexOf(op)),answer:math(v,op).answer,attrs:{}}));
 const req=request('exam','early','794fe3ac5fd4e40fbae542d7ef149005',previous),result=await E.execute(req,M);A(result.ok,JSON.stringify(result));A.equal(M.validate(req,result.set).metrics.previous_overlap,0);A.equal(result.set.plan.goal.total,0);
 const branch='if(fresh){res=fresh;rows=fresh.rows;}',enter='const fresh=layout(phase,slots,plan,pool,hr,di,prev,';
 A.equal(source.split(branch).length,2);A.equal(source.split(enter).length,2);
 const probe=isolated(s=>s.replace(branch,'globalThis.__repair={found:!!fresh,oldRank:res.rank,newRank:fresh?.rank??null,count:di.count};'+branch),false);
 const probed=plain(probe.M.generate(req));A.deepEqual(probed,result.set);A.equal(probe.ctx.__repair.found,true);A.equal(probe.ctx.__repair.oldRank,0);A.equal(probe.ctx.__repair.newRank,0);A(probe.ctx.__repair.count<300000);
 const stopped=isolated(s=>s.replace(enter,'di.limit=di.count;'+enter),false);
 A.deepEqual(plain(stopped.M.generate(req)),{ok:false,code:'SEARCH_LIMIT_UNPROVEN'});
 console.log('history-repair',JSON.stringify({seed:req.seed,trace:probe.ctx.__repair,scope:'actual normal seed and previous from quick chain; limit injection test-only'}));
});
test('unproven search limit distinct from complete finite empty domain',()=>{
 const req=request('exam','late','112203-unit-boundary'),limit='di={count:0,limit:300000}',pool='ecache.set(phase,p);return p;';
 A.equal(source.split(limit).length,2);A.equal(source.split(pool).length,2);
 const lim=isolated(s=>s.replace(limit,'di={count:0,limit:0}'),false),empty=isolated(s=>s.replace(pool,'ecache.set(phase,p);return new Map([...p].map(([k,v])=>[k,[]]));'),false);
 A.deepEqual(plain(lim.M.generate(req)),{ok:false,code:'SEARCH_LIMIT_UNPROVEN'});A.deepEqual(plain(empty.M.generate(req)),{ok:false,code:'EXHAUSTED_PROVEN'});
});
test('malformed history rejected and deterministic practice seed protected',()=>{
 const s=E.practiceSeed(meta,1),r=request('practice',1,s);A.deepEqual(M.generate({...r,seed:'wrong'}),{ok:false,code:'INVALID_SETTINGS'});
 const bad=[{terms:[[1,1],[0,1],[2,1]],ops:['/','*']},...Array(5).fill({terms:[[2,1],[3,1],[4,1]],ops:['*','/']})];const ans=M.generate(request('exam','early','bad-history',bad));A.equal(ans.ok,false);A.equal(ans.code,'INVALID_REQUEST');
});
