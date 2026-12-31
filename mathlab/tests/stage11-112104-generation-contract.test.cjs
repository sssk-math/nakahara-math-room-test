'use strict';
const test=require('node:test'),A=require('node:assert/strict'),E=require('../mathlab_engine.js'),a=require('../112104_mathlab.js'),fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const expected={materialId:'112104',materialName:'分数の加法・減法',learningStageEnd:2,learningClearRate:0.8,prerequisiteMaterials:['112103'],supportsExam:true,supportsStageNavigation:true,maxInputNodes:24,examConfig:{phases:['early','late'],questionCount:6,rowTimeSeconds:45,totalTimeSeconds:300,lpLimit:5,tpLimit:3,rowTimeoutMode:'cumulative',transitions:[{phase:'late',completedStage:2,cumulativeStars:200}]}};
const practice=(phase,previous)=>({material:'112104',mode:'practice',phase,count:100,seed:E.practiceSeed(a.metadata,phase),previous});
const exam=(phase,seed='1'.repeat(32),previous=[])=>({material:'112104',mode:'exam',phase,seed,count:6,previous});
test('formal metadata, new version and all 12 API functions',()=>{
 A.equal(E.metadataMatchesExpected(a.metadata,expected),true);A.equal(a.metadata.materialName,expected.materialName);A.equal(a.metadata.supportsStageNavigation,true);A.equal(a.metadata.generationVersion,5);A.equal(a.metadata.problemSetId,'112104-main');A.equal(E.resolveMaxInputNodes(a.metadata),24);
 A.deepEqual(a.metadata.pendingSupport,{reason:'nonLeastCommonDenominator',firstMessage:'通分の分母を見直そう。',modelMessage:'次の通分式を入力しよう。'});A.ok(Object.isFrozen(a.metadata.pendingSupport));A.equal(typeof a.getPendingSupport,'function');
 for(const k of ['generate','validate','getQuestionIdentity','getQuestionLabel','judgeInput','getInitialStage','getIncorrectStage','getForcedStage','getNormalHint','getForcedHint','getOperationHint','getForcedModel'])A.equal(typeof a[k],'function',k);
 for(const change of [m=>m.maxInputNodes=35,m=>m.prerequisiteMaterials=[],m=>m.learningStageEnd=1,m=>m.examConfig.questionCount=8,m=>m.examConfig.rowTimeSeconds=30,m=>m.examConfig.tpLimit=2,m=>m.examConfig.transitions[0].completedStage=3]){const m=structuredClone(a.metadata);change(m);A.equal(E.metadataMatchesExpected(m,expected),false);}
});
test('actual S1..5 canonical deterministic generation and prior legitimate history; no repeated key unless proof',async()=>{
 let previous=[],used=new Set();
 for(let phase=1;phase<=5;phase++){
  const r=practice(phase,previous),x=await E.execute(r,a),y=await E.execute(r,a);A.equal(x.ok,true,JSON.stringify(x));A.deepEqual(x,y);
  A.equal(x.set.questions[0].number,(phase-1)*100+1);A.ok(E.isCompatibleRound(x.set,a.metadata));A.equal(x.set.plan.stage,phase);A.ok(x.set.questions.every(q=>q.attrs.learning===(q.number<=100||q.number>=181&&q.number<=200)));const keys=x.set.questions.map(q=>E.getQuestionIdentity(a,q,{mode:'practice',phase}));
  A.equal(new Set(keys).size,100);const reused=keys.filter(k=>used.has(k)).length;
  if(reused){A.equal(x.set.plan.reuse_fallback,true);A.equal(x.set.plan.reused,reused);A.equal(x.set.plan.exactProof.status,'infeasible')}
  else A.equal(x.set.plan.reuse_fallback,undefined);
  keys.forEach(k=>used.add(k));previous=previous.concat(x.set.questions);
 }
 A.equal(previous.length,500);
});
const gcd=(a,b)=>b?gcd(b,a%b):Math.abs(a);
const diff=q=>{const L=q.terms.map(x=>x[1]).reduce((a,b)=>a*b/gcd(a,b)),ns=q.terms.map(([n,d],i)=>(i&&q.ops[i-1]==='-'?-n:n)*L/d);return [L,Math.max(...q.terms.map(t=>t[1])),Math.max(...ns.map(Math.abs)),Math.abs(ns.reduce((a,b)=>a+b,0))]};
const cmp=(a,b)=>{for(let i=0;i<a.length;i++)if(a[i]!==b[i])return a[i]-b[i];return 0};
test('S1 12 fixed blocks, new prefix and adjacent denominator exclusion',async()=>{
 const r=practice(1,[]),g=await E.execute(r,a);A.equal(g.ok,true);const qs=g.set.questions;let start=0;
 for(const n of [13,13,13,13,7,7,7,7,7,7,3,3]){const b=qs.slice(start,start+n);A.equal(b.length,n);start+=n}A.equal(start,100);const d=q=>q.terms.map(t=>t[1]).sort((a,b)=>a-b).join(':');A.ok(qs.every((q,i)=>!i||d(qs[i-1])!==d(q)));A.equal(qs.slice(0,13).map(q=>q.ops[0]).join(''),'++-+--+-+-+-+');
});
test('old version incompatible; arbitrary practice seed and generation parameters refuse',async()=>{
 const x=await E.execute(practice(1,[]),a);A.equal(x.ok,true);A.equal(E.isCompatibleRound({...x.set,generationVersion:1},a.metadata),false);A.equal(E.isCompatibleRound({...x.set,generationVersion:2},a.metadata),false);A.equal(E.isCompatibleRound({...x.set,generationVersion:3},a.metadata),false);A.equal(E.isCompatibleRound({...x.set,generationVersion:4},a.metadata),false);A.equal(E.isCompatibleRound({...x.set,problemSetId:'other'},a.metadata),false);
 A.equal((await E.execute({...practice(1,[]),seed:'different'},a)).code,'INVALID_SETTINGS');A.equal((await E.execute({...practice(1,[]),count:99},a)).code,'INVALID_COUNT');A.equal((await E.execute({...practice(1,[]),phase:6},a)).code,'INVALID_PHASE');
});
const q=(t,o)=>({number:1,id:'0',terms:t,ops:o,attrs:{},answer:[0,1]});
test('practice math key normalized signed rational multiset, exam full reversal representative, multiplicity preserved',()=>{
 const p={mode:'practice',phase:1},e={mode:'exam',phase:'late'};
 const x=q([[1,2],[-1,3]],['+']),y=q([[-1,3],[1,2]],['+']),z=q([[1,2],[1,3]],['-']),rev=q([[-1,2],[1,3]],['+']);
 A.equal(E.getQuestionIdentity(a,x,p),E.getQuestionIdentity(a,y,p));A.equal(E.getQuestionIdentity(a,x,p),E.getQuestionIdentity(a,z,p));A.notEqual(E.getQuestionIdentity(a,x,p),E.getQuestionIdentity(a,rev,p));A.equal(E.getQuestionIdentity(a,x,e),E.getQuestionIdentity(a,rev,e));A.notEqual(E.getQuestionIdentity(a,q([[1,2],[1,2],[-1,3]],['+','+']),p),E.getQuestionIdentity(a,x,p));
 A.throws(()=>E.getQuestionIdentity(a,x),TypeError);A.equal(a.getQuestionLabel(q([[-1,2],[-2,3]],['-'])),'-\\frac{1}{2}-(-\\frac{2}{3})');
});
test('actual exam uses new request-specific index; exact absolute rational answers unique and prior canonical set',async()=>{
 for(const phase of ['early','late']){const x=await E.execute(exam(phase),a);A.equal(x.ok,true);const y=await E.execute(exam(phase,'2'.repeat(32),x.set.questions),a);A.equal(y.ok,true);
 A.equal(y.set.questions.length,6);A.ok(y.set.questions.every(q=>q.attrs.learning===false));A.equal(new Set(y.set.questions.map(q=>Math.abs(q.answer[0])+'/'+q.answer[1])).size,6);A.equal(new Set(y.set.questions.map(q=>E.getQuestionIdentity(a,q,{mode:'exam',phase}))).size,6);}
});
test('direct validator version/ID mismatch rejected',async()=>{const r=practice(1,[]),x=await E.execute(r,a);A.equal(x.ok,true);A.equal(a.validate(r,{...x.set,generationVersion:999}).ok,false);A.equal(a.validate(r,{...x.set,problemSetId:'bad'}).ok,false);});
function isolatedOracle(){
 // No product debug switch: load isolated test copy exposing only finite allocator.
 const source=fs.readFileSync(path.resolve(__dirname,'../112104_mathlab.js'),'utf8'),ctx=vm.createContext({performance});
 const marker='return {generate,getQuestionLabel,getQuestionIdentity};';A.equal(source.split(marker).length,2);
 vm.runInContext(source.replace(marker,'globalThis.__finiteAllocation=exactAllocation;'+marker),ctx);
 return (groups,bounds,maxNodes=300000)=>{ctx.input=JSON.stringify({groups,bounds,maxNodes});return JSON.parse(vm.runInContext('JSON.stringify(__finiteAllocation(JSON.parse(input).groups,JSON.parse(input).bounds,{maxNodes:JSON.parse(input).maxNodes}))',ctx));};
}
test('finite exact proof: feasible witness and Hall conflict with nonempty per-group pools',()=>{
 const run=isolatedOracle(),cat=(keys,rows=[])=>({keys,rows});
 const ok=run([{need:1,cats:[cat(['a','b'],[0])]},{need:1,cats:[cat(['a'],[])]}],[[1,1]]);
 A.equal(ok.status,'feasible');A.equal(new Set(ok.witness.map(x=>x.key)).size,2);
 const no=run([{need:1,cats:[cat(['a'],[0])]},{need:1,cats:[cat(['a'],[])]}],[[1,1]]);A.equal(no.status,'infeasible');
});
test('finite proof distinguishes quota impossibility from search limit, no reuse based on unknown',()=>{
 const run=isolatedOracle(),groups=[{need:2,cats:[{rows:[0],keys:['a','b']},{rows:[1],keys:['c','d']}]}];
 A.equal(run(groups,[[3,3],[0,2]]).status,'infeasible');const stopped=run(groups,[[1,1],[1,1]],0);A.equal(stopped.status,'unknown');A.equal(stopped.reason,'node_limit');
});
test('production adapter no legacy generation API/debug option, metadata immutable',()=>{A.equal(a.generateRound,undefined);A.equal(a.generateExam,undefined);A.equal(a.discardLegacyGenerationHistory,undefined);A.ok(Object.isFrozen(a.metadata));A.ok(Object.isFrozen(a.metadata.examConfig.transitions));});
