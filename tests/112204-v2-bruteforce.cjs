/* Independent exhaustive Cartesian reference for fixed operand layouts.
   Only a VM copy exposes internals. No production file is modified. */
'use strict';
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'..'),source=fs.readFileSync(path.join(root,'mathlab/112204_mathlab.js'),'utf8');
const artifact=process.env.MATHLAB_ARTIFACT_DIR||path.join(root,'report');fs.mkdirSync(artifact,{recursive:true});
const code=source.replace('root.MathLab112204Generation=modules["generation-interface"].generationInterface;', 'root.MathLab112204Generation=modules["generation-interface"].generationInterface;root.__searchTest=modules;');
assert.notEqual(code,source);
const box={console,performance,crypto:crypto.webcrypto,Map,Set};box.window=box;box.globalThis=box;vm.createContext(box);vm.runInContext(code,box);
const common=box.__searchTest.common,numeric=box.__searchTest.numeric,exam=box.__searchTest.exam;
const clone=x=>JSON.parse(JSON.stringify(x)),tests=[],OPS=['M','D','MM','MD','DM','DD','MMM','MMD','MDM','DMM','MDD','DMD','DDM','DDD'];
const test=(name,fn)=>{const detail={};try{fn(detail);tests.push({name,pass:true,detail});console.log('PASS',name,JSON.stringify(detail));}catch(e){tests.push({name,pass:false,detail,error:String(e)});console.error('FAIL',name,String(e),JSON.stringify(detail));}};
const gcd=(a,b)=>{while(b)[a,b]=[b,a%b];return a};
const abs=Math.abs;
const cmp=(a,b)=>a[0]-b[0]||a[1]-b[1];
const expansion=(v,base)=>v.reduce((n,[a,b])=>n+Number(abs(a)>base)+Number(b>base),0);
const allPairs=Array.from({length:6},(_,i)=>[i%2,Math.floor(i/2)]);
function refEval(id,terms,max){
 const op=OPS[id];if(!op||terms.length!==op.length+1||terms.every(x=>x[1]===1))return null;
 let n=1,d=1;const m=[],v=[];
 for(let i=0;i<terms.length;i++){
  const [a,b]=terms[i],x=abs(a),isDiv=i>0&&op[i-1]==='D';
  if(!Number.isInteger(a)||!Number.isInteger(b)||!a||x>max||b<1||b>max||gcd(x,b)!==1||x===1&&b===1&&!(i===0&&op[0]==='D'))return null;
  n*=isDiv?b:x;d*=isDiv?x:b;(isDiv?v:m).push([a,b]);
 }
 const g=gcd(n,d),nn=n/g,dd=d/g,k=dd===1?0:nn<dd?1:2;if(nn>99||dd>99)return null;
 return [id,terms,Number(g>1),k,JSON.stringify([m.sort(cmp),v.sort(cmp)])];
}
function refDomain(type,sign,max){
 const out=[];for(let n=1;n<=max;n++)for(let d=1;d<=max;d++){
  const t=d===1?'I':n<d?'T':'K';
  if(t===type&&gcd(n,d)===1)out.push([sign==='-'?-n:n,d]);
 }return out;
}
function reference(r,base,max,pairs=allPairs){
 const ds=[...r.types].map((t,i)=>refDomain(t,r.signs[i],max));
 const groups=new Map(),want=new Set(pairs.map(x=>x.join(',')));let raw=0;
 function dfs(i,terms){
  if(i===ds.length){raw++;const q=refEval(r.id,terms,max);if(!q||!want.has(q.slice(2,4).join(',')))return;
   const e=expansion(terms,base);if(!groups.has(e))groups.set(e,new Map());groups.get(e).set(q[4],q);return;
  }
  for(const v of ds[i])dfs(i+1,[...terms,v]);
 }
 dfs(0,[]);
 return {groups,raw};
}
function compare(r,base,max,pairs=allPairs){
 const ref=reference(r,base,max,pairs),detail={row:r,base,max,raw:ref.raw,layers:[]};
 for(let e=0;e<=[...r.types].reduce((n,t)=>n+(t==='I'?1:2),0);e++){
  const expected=ref.groups.get(e)||new Map(),actual=new Map();let duplicates=0,forbidden=0,wrongLayout=0,wrongLayer=0,wrongArithmetic=0;
  const budget=new common.WorkBudget(2_000_000);
  for(const q of common.exactCandidates(r.id,r.types,r.signs,pairs,e,{base,max,budget})){
   const t=q[1].map(([a,b])=>b===1?'I':abs(a)<b?'T':'K').join(''),sg=q[1].map(([a])=>a<0?'-':'+').join('');
   if(t!==r.types||sg!==r.signs)wrongLayout++;
   if(expansion(q[1],base)!==e)wrongLayer++;
   const truth=refEval(q[0],q[1],max);if(!truth)forbidden++;
   else if(JSON.stringify(truth)!==JSON.stringify(q))wrongArithmetic++;
   if(actual.has(q[4]))duplicates++;actual.set(q[4],q);
  }
  const missing=[...expected.keys()].filter(k=>!actual.has(k)),unexpected=[...actual.keys()].filter(k=>!expected.has(k));
  detail.layers.push({e,expected:expected.size,actual:actual.size,duplicates,examined:budget.examined,missing:missing.length,unexpected:unexpected.length,forbidden,wrongLayout,wrongLayer,wrongArithmetic,missingWitness:missing[0]||null,extraWitness:unexpected[0]||null});
 }
 return detail;
}
const row=(id,types,signs,index=101,block=1,red=0)=>({id,types,signs,index,block,red});
test('B01 independent Cartesian candidate identity coverage / 2-operand base+expanded',d=>{
 d.cases=[];
 for(const id of [0,1])for(const types of ['IT','TI','IK','KI','TT','TK','KK'])for(const signs of ['++','--','+-','-+'])d.cases.push(compare(row(id,types,signs),9,20));
 assert(d.cases.every(c=>c.layers.every(x=>!x.missing&&!x.unexpected&&!x.forbidden&&!x.wrongLayout&&!x.wrongLayer&&!x.wrongArithmetic)));
});
test('B02 mixed role/domain permutation completeness for 3/4 operands',d=>{
 d.cases=[];
 // Id4 DM: leading integer may be ±1 but final integer may not, even if signs match.
 for(const id of [2,3,4,5])for(const signs of ['+++','---','-+-','++-'])d.cases.push(compare(row(id,'ITI',signs),9,20));
 for(const id of [8,9,11,12])for(const signs of ['++++','----','-+--','+++-'])d.cases.push(compare(row(id,'ITII',signs),4,8));
 assert(d.cases.every(c=>c.layers.every(x=>!x.missing&&!x.unexpected&&!x.forbidden&&!x.wrongLayout&&!x.wrongLayer&&!x.wrongArithmetic)));
});
test('B03 20/30 stage4–5 exact candidate boundary and reduced/unreduced filter coverage',d=>{
 d.cases=[];
 for(const signs of ['+++','---','-+-'])for(const pairs of [[[0,0],[0,1],[0,2]],[[1,0],[1,1],[1,2]]])d.cases.push(compare(row(4,'ITI',signs),20,30,pairs));
 assert(d.cases.every(c=>c.layers.every(x=>!x.missing&&!x.unexpected&&!x.forbidden&&!x.wrongLayout&&!x.wrongLayer&&!x.wrongArithmetic)));
 const witnesses=[[[1,1],[1,2],[2,1]],[[-1,1],[1,2],[-2,1]]];
 for(const terms of witnesses){const r=row(4,'ITI',terms.map(([a])=>a<0?'-':'+').join(''));const q=refEval(4,terms,20);assert(q);assert([...common.exactCandidates(r.id,r.types,r.signs,[[q[2],q[3]]],0,{base:20,max:30})].some(x=>x[4]===q[4]));}
 d.roleWitnesses=witnesses;
});
test('B04 integrated numeric multi-row pinned context: all scopes, tier recovery, no illegality',d=>{
 d.cases=[];
 for(const [blocks,scope] of [[[1,1],1],[[1,2],2],[[1,4],3]]){
  const first=row(0,'TI','++',101,blocks[0]),second=row(4,'IKI','-+-',102,blocks[1],0);
  const rs=[first,second],targetPairs=[[0,1]];
  const legalFirst=reference(first,9,9,targetPairs).groups.get(0),legalSecond=reference(second,9,9,targetPairs).groups.get(0);
  assert(legalFirst?.size&&legalSecond?.size);
  const prior=[...legalFirst.keys()];
  const quota=scope===1?[[[0,2,0],0]]:[[[0,1,0],0],[[0,1,0],0]];
  const r=numeric.buildNumeric(rs,{stage:2,seed:17,priorKeys:prior,immutable:new Map(),quotaOverride:quota,balance:false});
  assert.equal(r.meta.tier,1);assert.equal(r.questions.length,2);assert.equal(new Set(r.questions.map(q=>q[4])).size,2);
  assert(r.questions.every(q=>JSON.stringify(refEval(q[0],q[1],20))===JSON.stringify(q)));
  assert(r.meta.trace.some(t=>t.scope===scope&&t.tier===0&&t.exactExhaustion));
  assert(r.meta.trace.some(t=>t.scope===scope&&t.tier===1&&t.success));
  assert.equal(r.meta.expanded,0);assert.equal(r.meta.reuse,1);
  d.cases.push({blocks,scope,prior:prior.length,questions:clone(r.questions),meta:clone(r.meta)});
 }
});
test('B05 actual public exam entry: independent valid questions and deterministic regeneration',d=>{
 const api=box.MathLab112204Generation;
 const a=api.generateExam({seed:123456}),b=api.generateExam({seed:123456});
 assert.equal(JSON.stringify(a),JSON.stringify(b));const ids=a.questionOrder.map(k=>a.questions[k].identity);
 const c=api.generateExam({seed:987654,previousQuestionIds:ids}),e=api.generateExam({seed:987654,previousQuestionIds:ids});
 assert.equal(JSON.stringify(c),JSON.stringify(e));
 d.exams=[];
 for(const x of [a,c]){
  const rows=x.questionOrder.map(k=>x.questions[k]);assert.equal(rows.length,10);
  assert.equal(new Set(rows.map(q=>q.identity)).size,10);
  for(const q of rows){const expected=refEval(q.patternId,q.terms,20);assert(expected);assert.equal(expected[4],q.identity);}
  d.exams.push({ids:rows.map(q=>q.identity),hash:crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex')});
 }
 assert.equal(d.exams[1].ids.filter(id=>ids.includes(id)).length,0);
});
const out={sourceSha256:crypto.createHash('sha256').update(source).digest('hex'),tests,pass:tests.filter(x=>x.pass).length,fail:tests.filter(x=>!x.pass).length};
fs.writeFileSync(path.join(artifact,'112204-v2-bruteforce.json'),JSON.stringify(out,null,2));console.log('SUMMARY',out.pass,'PASS',out.fail,'FAIL');if(out.fail)process.exitCode=1;
