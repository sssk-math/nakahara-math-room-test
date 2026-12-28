import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
import legacy204 from './fixtures/legacy-112204.cjs';
// Match a real browser script realm: window and globalThis are one object.
// The formal nested metadata must be normalized by the actual common engine.
const context=vm.createContext({});
vm.runInContext('globalThis.window=globalThis',context);
const script=name=>vm.runInContext(readFileSync(new URL('../mathlab/'+name,import.meta.url),'utf8'),context);
script('mathlab_engine.js');script('mathlab_access.js');
const access=context.MathLabAccess;
const configs={};
for(const id of ['112101','112102','112103','112201','112202','112203','112204']){
 script(id+'_mathlab.js');configs[id]=context.MathLabMaterial;
 assert.equal(configs[id].metadata?.materialId??configs[id].materialId,id);
}
const data=new Map();
const storage={getItem:k=>data.get(k)??null};
const loader=async id=>{if(!configs[id])throw Error('missing');return configs[id]};
const check=async(id,allowed,reason,custom=loader)=>{const r=await access.evaluate(id,{storage,loader:custom});assert.equal(r.allowed,allowed);assert.equal(r.reason,reason);return r};
async function record(id,stage,stars,clears=100){
 let q;
 if(['112101','112102'].includes(id)){
  context.formalFixtureAdapter=configs[id];context.formalFixtureStage=stage;
  const generated=await vm.runInContext('MathLABEngine.generateRound({roundNumber:formalFixtureStage},formalFixtureAdapter)',context);
  assert.equal(generated.ok,true,JSON.stringify(generated));assert.equal(generated.set.questions.length,100);
  const questionOrder=generated.set.questions.map(x=>'q'+String(x.number).padStart(3,'0'));
  q={questionOrder,questions:Object.fromEntries(generated.set.questions.map((x,i)=>[questionOrder[i],x]))};
 }else q=configs[id].generateRound({roundNumber:stage});
 const progress=Object.fromEntries(q.questionOrder.map((k,i)=>[k,{isCleared:i<clears,latestClearNoMiss:i<stars,hasFirstAttemptMistake:i>=stars}]));
 const value={round:{currentRound:{roundNumber:stage,questions:q.questions,questionOrder:q.questionOrder,progress}}};
 data.set('mathlab_test_'+id,JSON.stringify(value));return value;
}
const cases=[
 ['unregistered',()=>check('112101',false,'unregistered')],
 ['teacher',()=>{data.set('mathlab_number','9999');return check('112103',true,'teacher')}],
 ['no prerequisite',()=>{data.set('mathlab_number','1234');return check('112101',true,'allowed')}],
 ['79 stars',async()=>{await record('112101',2,79);return check('112102',false,'locked')}],
 ['80 stars',async()=>{await record('112101',2,80);return check('112102',true,'allowed')}],
 ['81 stars',async()=>{await record('112101',2,81);return check('112102',true,'allowed')}],
 ['99 cleared',async()=>{await record('112101',2,80,99);return check('112102',false,'locked')}],
 ['stage not reached',async()=>{await record('112101',1,100);return check('112102',false,'locked')}],
 ['multiple stages',async()=>{await record('112101',2,80);const r=await check('112102',true,'allowed');assert.equal(r.prerequisites[0].stages[0].starCount,100)}],
 ['partial AND',()=>check('112103',false,'locked')],
 ['complete AND',async()=>{await record('112102',1,80);return check('112103',true,'allowed')}],
 ['retry star',async()=>{const v=await record('112101',2,79);await check('112102',false,'locked');const p=v.round.currentRound.progress[v.round.currentRound.questionOrder[79]];p.latestClearNoMiss=true;data.set('mathlab_test_112101',JSON.stringify(v));await check('112102',true,'allowed')}],
 ['missing record',()=>{data.delete('mathlab_test_112101');return check('112102',false,'locked')}],
 ['corrupt record',()=>{data.set('mathlab_test_112101','{');return check('112102',false,'error')}],
 ['load failure',()=>check('112102',false,'error',async()=>{throw Error('load failure')})],
 ['invalid metadata',async()=>{
  // Isolate metadata rejection from the preceding deliberately corrupted
  // prerequisite raw. Formal nested metadata is authoritative; mutate it
  // in the original VM realm, with a valid nested control of the same shape.
  data.delete('mathlab_test_112101');
  context.metadataFixture=configs['112102'];
  const valid=vm.runInContext('({...metadataFixture,metadata:{...metadataFixture.metadata}})',context);
  const invalid=vm.runInContext('({...metadataFixture,metadata:{...metadataFixture.metadata,learningStageEnd:6}})',context);
  await check('112102',false,'locked',async id=>id==='112102'?valid:configs[id]);
  await check('112102',false,'error',async id=>id==='112102'?invalid:configs[id]);
  // 112203 is now formal nested metadata. Its valid/invalid control
  // is independently kept; the old top-level legacy negative control moves
  // to the previous 112204 adapter bytes, isolated from all formal product paths.
  data.delete('mathlab_test_112202');data.delete('mathlab_test_112203');
  context.metadataFixture=configs['112203'];
  const valid203=vm.runInContext('({...metadataFixture,metadata:{...metadataFixture.metadata}})',context);
  const invalid203=vm.runInContext('({...metadataFixture,metadata:{...metadataFixture.metadata,learningStageEnd:6}})',context);
  await check('112203',false,'locked',async id=>id==='112203'?valid203:configs[id]);
  await check('112203',false,'error',async id=>id==='112203'?invalid203:configs[id]);
  context.metadataFixture=configs['112204'];
  const valid204=vm.runInContext('({...metadataFixture,metadata:{...metadataFixture.metadata}})',context);
  const invalid204=vm.runInContext('({...metadataFixture,metadata:{...metadataFixture.metadata,learningStageEnd:6}})',context);
  await check('112204',false,'locked',async id=>id==='112204'?valid204:configs[id]);
  await check('112204',false,'error',async id=>id==='112204'?invalid204:configs[id]);
  vm.runInContext(legacy204.source,context,{filename:'previous-112204_mathlab.js'});
  context.metadataFixture=context.MathLabMaterial;
  const legacyValid=vm.runInContext('({...metadataFixture})',context);
  const legacyInvalid=vm.runInContext('({...metadataFixture,learningStageEnd:0})',context);
  await check('112204',false,'locked',async id=>id==='112204'?legacyValid:configs[id]);
  await check('112204',false,'error',async id=>id==='112204'?legacyInvalid:configs[id]);
 }]
];
let failed=0;
for(const [name,run] of cases){try{await run();console.log('PASS',name)}catch(e){failed++;console.error('FAIL',name,e)}}
if(failed)process.exitCode=1;
