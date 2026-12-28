'use strict';
const test=require('node:test'),A=require('node:assert/strict'),E=require('../mathlab_engine.js'),a=require('../112202_mathlab.js'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const expected={materialId:'112202',materialName:'除法',learningStageEnd:2,learningClearRate:0.8,prerequisiteMaterials:['112201'],supportsExam:true,supportsStageNavigation:true,examConfig:{phases:['early','middle','late'],questionCount:8,rowTimeSeconds:30,totalTimeSeconds:300,lpLimit:5,tpLimit:3,rowTimeoutMode:'cumulative',transitions:[{phase:'middle',completedStage:1,cumulativeStars:100},{phase:'late',completedStage:3,cumulativeStars:300}]}};
const practice=(phase,previous)=>({material:'112202',mode:'practice',phase,count:100,seed:E.practiceSeed(a.metadata,phase),previous}),exam=(phase,seed='1'.repeat(32),previous=[])=>({material:'112202',mode:'exam',phase,seed,count:8,previous});
test('formal metadata version4, all API functions, M04 T065 missing middle rejected',()=>{
 A.equal(E.metadataMatchesExpected(a.metadata,expected),true);A.equal(a.metadata.materialName,'除法');A.equal(a.metadata.supportsStageNavigation,true);A.equal(a.metadata.generationVersion,4);A.equal(a.metadata.problemSetId,'112202-main');
 for(const k of ['generate','validate','getQuestionIdentity','getQuestionLabel','judgeInput','getInitialStage','getIncorrectStage','getForcedStage','getNormalHint','getForcedHint','getOperationHint','getForcedModel'])A.equal(typeof a[k],'function',k);
 const m=structuredClone(a.metadata);m.examConfig.phases=['early','late'];m.examConfig.transitions=m.examConfig.transitions.filter(x=>x.phase==='late');A.equal(E.metadataValid(m),true);A.equal(E.metadataMatchesExpected(m,expected),false);
});
test('actual 500 practice deterministic, unique within stage, past-key proof only if reuse, divisor -1 cap',async()=>{
 let previous=[],history=new Set();
 for(let phase=1;phase<=5;phase++){
  const r=practice(phase,previous),x=await E.execute(r,a),y=await E.execute(r,a);A.equal(x.ok,true,JSON.stringify(x));A.deepEqual(x,y);const qs=x.set.questions;
  A.equal(qs[0].number,(phase-1)*100+1);A.ok(E.isCompatibleRound(x.set,a.metadata));A.equal(x.set.plan.stage,phase);
  const keys=qs.map(q=>E.getQuestionIdentity(a,q,{mode:'practice',phase}));A.equal(new Set(keys).size,100);
  const reused=keys.filter(k=>history.has(k)).length;if(reused){A.equal(x.set.plan.reused,reused);A.equal(x.set.plan.proof.status,'infeasible')}else A.equal(x.set.plan.reuse_fallback,undefined);
  const div=qs.filter(q=>q.ops[0]==='/');A.ok(div.every(q=>q.terms[1][0]!==0&&!(q.terms[1][0]===1&&q.terms[1][1]===1)));
  A.ok(div.filter(q=>q.terms[1][0]===-1&&q.terms[1][1]===1).length<=1);keys.forEach(k=>history.add(k));previous=previous.concat(qs);
 }
 A.equal(previous.length,500);
});
test('old version incompatible, arbitrary seed/practice phase and count rejected',async()=>{
 const x=await E.execute(practice(1,[]),a);A.equal(x.ok,true);A.equal(E.isCompatibleRound({...x.set,generationVersion:3},a.metadata),false);A.equal(E.isCompatibleRound({...x.set,problemSetId:'other'},a.metadata),false);
 A.equal((await E.execute({...practice(1,[]),seed:'different'},a)).code,'INVALID_SETTINGS');A.equal((await E.execute({...practice(1,[]),count:99},a)).code,'INVALID_COUNT');A.equal((await E.execute({...practice(1,[]),phase:6},a)).code,'INVALID_PHASE');
});
const q=(terms,op='/')=>({number:1,id:'0',terms,ops:[op],answer:[1,1],attrs:{display:'normal'}});
test('math identity ordered signed practice, dual D/M exam keys, reciprocal equivalence and zero display',()=>{
 const p={mode:'practice',phase:1},e={mode:'exam',phase:'late'},x=q([[2,1],[-3,1]]),y=q([[-3,1],[2,1]]);
 A.equal(E.getQuestionIdentity(a,x,p),'D|2/1|-3/1');A.notEqual(E.getQuestionIdentity(a,x,p),E.getQuestionIdentity(a,y,p));
 const key=E.getQuestionIdentity(a,x,e);A.ok(key.includes('D|'));A.ok(key.includes(';M|'));A.equal(key.split(';')[0],E.getQuestionIdentity(a,y,e).split(';')[0]);
 const z=q([[0,1],[2,1]]),zz={...z,attrs:{display:'explicit_plus'}};A.equal(E.getQuestionIdentity(a,z,p),E.getQuestionIdentity(a,zz,p));
 A.equal(E.getQuestionIdentity(a,q([[1,2]],'recip'),e),E.getQuestionIdentity(a,q([[2,1]],'recip'),e));
 A.throws(()=>E.getQuestionIdentity(a,x));
 A.equal(a.getQuestionLabel(q([[-2,3]],'recip'),{mode:'exam',phase:'middle'}),'\\text{逆数を答えなさい。}\\quad -\\frac{2}{3}');
});
test('actual three exam phases, prior canonical result, all absolute rational answer keys unique, middle order',async()=>{
 for(const phase of ['early','middle','late']){
  const x=await E.execute(exam(phase),a);A.equal(x.ok,true);const y=await E.execute(exam(phase,'2'.repeat(32),x.set.questions),a);A.equal(y.ok,true);const qs=y.set.questions;
  A.equal(qs.length,8);A.equal(new Set(qs.map(q=>Math.abs(q.answer[0])+'/'+q.answer[1])).size,8);
  const keys=qs.filter(q=>q.ops[0]==='/').map(q=>E.getQuestionIdentity(a,q,{mode:'exam',phase}).split(';'));for(const j of [0,1])A.equal(new Set(keys.map(k=>k[j])).size,keys.length);
  if(phase==='middle')A.deepEqual(qs.map(q=>q.ops[0]),['recip','recip','/','/','/','/','/','/']);
 }
});
test('direct validator version/problemSetId tamper hard refuse',async()=>{const r=practice(1,[]),x=await E.execute(r,a);A.equal(x.ok,true);A.equal(a.validate(r,{...x.set,generationVersion:999}).ok,false);A.equal(a.validate(r,{...x.set,problemSetId:'bad'}).ok,false);});
function isolated(change=x=>x){
 const raw=fs.readFileSync(path.join(__dirname,'../112202_mathlab.js'),'utf8'),ctx=vm.createContext({performance}),marker='return {generate,getQuestionLabel,getQuestionIdentity};';A.equal(raw.split(marker).length,2);
 vm.runInContext(fs.readFileSync(path.join(__dirname,'../mathlab_engine.js'),'utf8'),ctx);
 vm.runInContext(change(raw).replace(marker,'globalThis.__proof={PC,practiceGroups,layerProof,minReuse,eligibleParts,practice,model};'+marker),ctx);
 return {ctx,run:x=>JSON.parse(vm.runInContext('JSON.stringify('+x+')',ctx))};
}
test('all 10 ID classes realized in canonical 500, R02 exact mathematical types',async()=>{
 let prev=[];for(let phase=1;phase<=5;phase++){const x=await E.execute(practice(phase,prev),a);A.equal(x.ok,true);prev.push(...x.set.questions)}
 const derive=q=>{const [a,b]=q.terms,n=q.answer[0],integer=q.answer[1]===1;if(q.ops[0]==='recip')return a[1]===1?'3':'4';if(a[1]===1&&b[1]===1)return n===0?'2':integer?'0':'1';if(a[1]===1)return integer?'5':'6';if(b[1]===1)return'7';return integer?'8':'9'};
 A.ok(prev.every(q=>q.id===derive(q)));A.equal(new Set(prev.map(q=>q.id)).size,10);
});
test('actual finite complete groups capacities match independent cardinalities; group split proof',()=>{
 const h=isolated();
 for(const [stage,n] of [[1,425],[2,9310],[3,425],[4,191095],[5,192010]]){
  const r=h.run(`(()=>{let g=__proof.practiceGroups(${stage},__proof.PC[${stage-1}],[]);return {keys:g.reduce((s,x)=>s+x.capacity.reduce((a,b)=>a+b,0),0),proof:__proof.layerProof(g),min:__proof.minReuse(g,1)}})()`);
  A.equal(r.keys,n);A.equal(r.proof.status,'feasible');A.equal(r.min,0);
 }
});
test('finite exact minReuse agrees with brute force on small domains, including global rare capacity',()=>{
 const h=isolated();let state=1,rng=()=>{state=(Math.imul(1664525,state)+1013904223)>>>0;return state};
 function brute(groups,budget,i=0){if(i===groups.length)return 0;let best=Infinity,{q,capacity:c}=groups[i];
  for(let f=0;f<=c[0];f++)for(let fr=0;fr<=c[1];fr++)for(let o=0;o<=c[2];o++)for(let or=0;or<=c[3];or++)if(f+fr+o+or===q&&fr+or<=budget)best=Math.min(best,o+or+brute(groups,budget-fr-or,i+1));return best;
 }
 for(let z=0;z<160;z++){
  const groups=Array.from({length:1+rng()%3},(_,i)=>({group:String(i),q:rng()%4,capacity:Array.from({length:4},()=>rng()%3)}));h.ctx.groups=JSON.stringify(groups);
  for(const b of [0,1]){h.ctx.b=b;const got=h.run('(()=>{let x=__proof.minReuse(JSON.parse(groups),b);return Number.isFinite(x)?x:null})()'),want=brute(groups,b);A.equal(got,Number.isFinite(want)?want:null)}
 }
});
test('synthetic exhaustion of complete A_PN upper group authorizes exactly 16 reuse, not stage duplicate',()=>{
 const h=isolated(),r=h.run(`(()=>{const g=__proof.practiceGroups(3,__proof.PC[2],[]).find(x=>x.group==='A_PN');let previous=g.parts.flat().map((x,i)=>({...__proof.model(x.q),number:i+1}));return __proof.practice(3,MathLABEngine.practiceSeed(MathLabMaterial.metadata,3),previous)})()`);
 A.equal(r.questions.length,100);A.equal(r.plan.reuse_fallback,true);A.equal(r.plan.reused,16);A.equal(r.plan.proof.status,'infeasible');A.equal(r.plan.proof.reason,'group_deficit');
 A.ok(r.plan.proof.groups.some(x=>x.group==='A_PN'&&x.q===16&&x.n===0&&x.u===0));
 A.equal(new Set(r.questions.map(q=>E.getQuestionIdentity(a,q,{mode:'practice',phase:3}))).size,100);
});
test('isolated injected exam exploration cap is unknown, never proven exhaustion or partial acceptance',()=>{
 const h=isolated(s=>s.replace('di={count:0,limit:300000}','di={count:0,limit:0}'));
 A.deepEqual(h.run('MathLabMaterial.generate({material:"112202",mode:"exam",phase:"late",seed:"1".repeat(32),count:8,previous:[]})'),{ok:false,code:'SEARCH_LIMIT_UNPROVEN'});
});
test('production no legacy APIs, no debug hook, immutable metadata',()=>{A.equal(a.generateRound,undefined);A.equal(a.generateExam,undefined);A.equal(a.__proof,undefined);A.ok(Object.isFrozen(a.metadata));A.ok(Object.isFrozen(a.metadata.examConfig.transitions));});
