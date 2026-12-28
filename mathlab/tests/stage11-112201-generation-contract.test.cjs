'use strict';
const test=require('node:test'),A=require('node:assert/strict'),E=require('../mathlab_engine.js'),a=require('../112201_mathlab.js'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const expected={materialId:'112201',materialName:'乗法',learningStageEnd:1,learningClearRate:0.8,prerequisiteMaterials:['112103'],supportsExam:true,supportsStageNavigation:true,examConfig:{phases:['early','late'],questionCount:10,rowTimeSeconds:20,totalTimeSeconds:300,lpLimit:5,tpLimit:3,rowTimeoutMode:'cumulative',transitions:[{phase:'late',completedStage:2,cumulativeStars:200}]}};
const practice=(phase,previous)=>({material:'112201',mode:'practice',phase,count:100,seed:E.practiceSeed(a.metadata,phase),previous});
const exam=(phase,seed='1'.repeat(32),previous=[])=>({material:'112201',mode:'exam',phase,seed,count:10,previous});
test('formal metadata, version, problemSetId, all API methods',()=>{
 A.equal(E.metadataMatchesExpected(a.metadata,expected),true);A.equal(a.metadata.materialName,expected.materialName);A.equal(a.metadata.supportsStageNavigation,true);A.equal(a.metadata.generationVersion,2);A.equal(a.metadata.problemSetId,'112201-main');
 for(const k of ['generate','validate','getQuestionIdentity','getQuestionLabel','judgeInput','getInitialStage','getIncorrectStage','getForcedStage','getNormalHint','getForcedHint','getOperationHint','getForcedModel'])A.equal(typeof a[k],'function',k);
 for(const change of [m=>m.prerequisiteMaterials=[],m=>m.learningStageEnd=2,m=>m.examConfig.questionCount=8,m=>m.examConfig.rowTimeSeconds=30,m=>m.examConfig.transitions[0].completedStage=3,m=>m.examConfig.transitions[0].cumulativeStars=100]){const m=structuredClone(a.metadata);change(m);A.equal(E.metadataMatchesExpected(m,expected),false);}
});
test('actual 500 practice, same seed repeated, exact fixed zero and negative-one constraints',async()=>{
 let previous=[],totalZero=0;
 for(let phase=1;phase<=5;phase++){
  const r=practice(phase,previous),x=await E.execute(r,a),y=await E.generateRound({roundNumber:phase},a);
  A.equal(x.ok,true,JSON.stringify(x));A.deepEqual(x,y);const qs=x.set.questions;
  A.equal(qs[0].number,(phase-1)*100+1);A.ok(E.isCompatibleRound(x.set,a.metadata));A.deepEqual(x.set.plan,{stage:phase,slots:100});
  const factors=qs.map(q=>q.terms.map(t=>t[0])),zeros=factors.filter(v=>v.includes(0)).length;
  A.equal(zeros,phase===1?4:1);totalZero+=zeros;A.ok(factors.filter(v=>v.includes(-1)).length<=5);
  A.ok(factors.every(v=>!v.includes(1)&&v.filter(n=>n===-1).length<=1&&v.filter(n=>n===0).length<=1&&!(v.includes(0)&&v.includes(-1))));
  previous=previous.concat(qs);
 }
 A.equal(previous.length,500);A.equal(totalZero,8);
});
test('S1 actual first six groups and zero positions/order, remaining 22 each',async()=>{
 const r=practice(1,[]),g=await E.execute(r,a);A.equal(g.ok,true);const qs=g.set.questions;
 const signs=q=>q.terms.map(([n])=>n===0?'0':n>0?'P':'N').join('');
 for(const [i,k] of ['PP','NN','PN','NP','PN','NP'].entries())A.ok(qs.slice(i*5,i*5+5).every(q=>signs(q)===k));
 A.deepEqual(qs.slice(30,34).map(signs),['P0','N0','0P','0N']);
 for(const k of ['NN','PN','NP'])A.equal(qs.slice(34).filter(q=>signs(q)===k).length,22);
});
test('prior version incompatible; arbitrary fixed practice seed, wrong count/phase refused',async()=>{
 const x=await E.execute(practice(1,[]),a);A.equal(x.ok,true);A.equal(E.isCompatibleRound({...x.set,generationVersion:1},a.metadata),false);A.equal(E.isCompatibleRound({...x.set,problemSetId:'other'},a.metadata),false);
 A.equal((await E.execute({...practice(1,[]),seed:'different'},a)).code,'INVALID_SETTINGS');A.equal((await E.execute({...practice(1,[]),count:99},a)).code,'INVALID_COUNT');A.equal((await E.execute({...practice(1,[]),phase:6},a)).code,'INVALID_PHASE');
});
const q=(v,display='simple')=>({number:1,id:'0',terms:v.map(x=>[x,1]),ops:Array(v.length-1).fill('*'),attrs:{display},answer:[v.reduce((a,b)=>a*b,1),1]});
test('actual ordered-insensitive signed practice key, absolute exam key, multiplicity and display',()=>{
 const p={mode:'practice',phase:1},e={mode:'exam',phase:'late'},x=q([2,-3]),y=q([-3,2],'explicit'),z=q([2,3]);
 A.equal(E.getQuestionIdentity(a,x,p),E.getQuestionIdentity(a,y,p));A.notEqual(E.getQuestionIdentity(a,x,p),E.getQuestionIdentity(a,z,p));A.equal(E.getQuestionIdentity(a,x,e),E.getQuestionIdentity(a,z,e));A.notEqual(E.getQuestionIdentity(a,q([2,2,3]),e),E.getQuestionIdentity(a,z,e));
 A.throws(()=>E.getQuestionIdentity(a,x),TypeError);A.equal(a.getQuestionLabel(x),'2\\times (-3)');A.equal(a.getQuestionLabel(q([2,3],'explicit')),'(+2)\\times (+3)');
});
test('actual exam each period, previous canonical result, unique products across blocks and keys',async()=>{
 for(const phase of ['early','late']){
  const x=await E.execute(exam(phase),a);A.equal(x.ok,true);const y=await E.execute(exam(phase,'2'.repeat(32),x.set.questions),a);A.equal(y.ok,true);const qs=y.set.questions;
  A.equal(qs.length,10);A.equal(new Set(qs.map(q=>Math.abs(q.answer[0]))).size,10);
  A.equal(new Set(qs.map(q=>E.getQuestionIdentity(a,q,{mode:'exam',phase}))).size,10);
  A.equal(qs.filter(q=>q.answer[0]>0).length,phase==='early'?4:5);
  A.ok(qs.every(q=>q.terms.every(([n])=>Math.abs(n)>=2)));
  if(phase==='late'){A.deepEqual(qs.map(q=>q.terms.length),[2,2,3,3,3,3,3,3,4,4]);A.equal(qs.filter(q=>q.terms.some(([n])=>Math.abs(n)>=10)).length,1)}
 }
});
test('direct independent validator refuses version/problemSetId mismatch',async()=>{
 const r=practice(1,[]),x=await E.execute(r,a);A.equal(x.ok,true);A.equal(a.validate(r,{...x.set,generationVersion:999}).ok,false);A.equal(a.validate(r,{...x.set,problemSetId:'bad'}).ok,false);
});
function isolated(change=x=>x){
 const engine=fs.readFileSync(path.join(__dirname,'../mathlab_engine.js'),'utf8'),raw=fs.readFileSync(path.join(__dirname,'../112201_mathlab.js'),'utf8'),ctx=vm.createContext({performance});
 const marker='return {generate,getQuestionLabel,getQuestionIdentity};';A.equal(raw.split(marker).length,2);
 vm.runInContext(engine,ctx);vm.runInContext(change(raw).replace(marker,'globalThis.__oracle={id,absPool};'+marker),ctx);
 return {ctx,run:x=>JSON.parse(vm.runInContext('JSON.stringify('+x+')',ctx))};
}
test('R02 actual classifier all 19 mathematical ID boundaries and invalid all-positive 3/4',()=>{
 const h=isolated(),expected=[[2,0,0],[2,0,1],[2,0,2],[2,1,0],[2,1,1],[3,0,1],[3,0,2],[3,0,3],[3,1,0],[3,1,1],[3,1,2],[4,0,1],[4,0,2],[4,0,3],[4,0,4],[4,1,0],[4,1,1],[4,1,2],[4,1,3]];
 expected.forEach(([n,z,k],i)=>{const v=[...Array(z).fill(0),...Array(k).fill(-2),...Array(n-z-k).fill(3)];A.equal(h.run('__oracle.id('+JSON.stringify(v)+')'),String(i))});
 A.throws(()=>h.run('__oracle.id([2,3,4])'));A.throws(()=>h.run('__oracle.id([2,3,4,5])'));
});
test('cold finite mathematical domains exact counts, products, and multiplicity boundaries',()=>{
 const h=isolated();
 for(const [n,p,d,keys,products] of [[2,'early',0,36,31],[2,'late',0,36,31],[2,'late',1,88,68],[3,'late',0,27,22],[4,'late',0,10,10]]){
  const pool=h.run(`__oracle.absPool(${n},'${p}',${d})`);A.equal(pool.length,keys);A.equal(new Set(pool.map(x=>x[1])).size,products);
  for(const [v,prod] of pool){A.equal(v.reduce((x,y)=>x*y,1),prod);A.ok(v.every(x=>v.filter(y=>y===x).length<=2));}
 }
});
test('bounded real search returns unknown, proven empty synthetic finite domain returns exhausted (isolated test copy only)',()=>{
 const r='MathLabMaterial.generate({material:"112201",mode:"exam",phase:"early",seed:"1".repeat(32),count:10,previous:[]})';
 const bounded=isolated(s=>s.replace('search(true,300000)','search(true,0)').replace('search(false,300000)','search(false,0)'));
 A.deepEqual(bounded.run(r),{ok:false,code:'SEARCH_LIMIT_UNPROVEN'});
 const empty=isolated(s=>s.replace('return p;\n}\nfunction exam','return [];\n}\nfunction exam'));
 A.deepEqual(empty.run(r),{ok:false,code:'EXHAUSTED_PROVEN'});
});
test('production no legacy API/debug entrypoint, metadata immutable',()=>{A.equal(a.generateRound,undefined);A.equal(a.generateExam,undefined);A.equal(a.discardLegacyGenerationHistory,undefined);A.equal(a.__oracle,undefined);A.ok(Object.isFrozen(a.metadata));A.ok(Object.isFrozen(a.metadata.examConfig.transitions));});
