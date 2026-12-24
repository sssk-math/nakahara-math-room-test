import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const window={};
vm.runInNewContext(readFileSync(new URL('../mathlab/mathlab_access.js',import.meta.url),'utf8'),{window});
const access=window.MathLabAccess;
const configs={};
for(const id of ['112101','112102','112103','112201','112202','112203']){
 const w={};vm.runInNewContext(readFileSync(new URL('../mathlab/'+id+'_mathlab.js',import.meta.url),'utf8'),{window:w});configs[id]=w.MathLabMaterial;
}
const data=new Map();
const storage={getItem:k=>data.get(k)??null};
const loader=async id=>{if(!configs[id])throw Error('missing');return configs[id]};
const check=async(id,allowed,reason,custom=loader)=>{const r=await access.evaluate(id,{storage,loader:custom});assert.equal(r.allowed,allowed);assert.equal(r.reason,reason);return r};
function record(id,stage,stars,clears=100){
 const q=configs[id].generateRound({roundNumber:stage});
 const progress=Object.fromEntries(q.questionOrder.map((k,i)=>[k,{isCleared:i<clears,latestClearNoMiss:i<stars,hasFirstAttemptMistake:i>=stars}]));
 const value={round:{currentRound:{roundNumber:stage,questions:q.questions,questionOrder:q.questionOrder,progress}}};
 data.set('mathlab_test_'+id,JSON.stringify(value));return value;
}
const cases=[
 ['unregistered',()=>check('112101',false,'unregistered')],
 ['teacher',()=>{data.set('mathlab_number','9999');return check('112103',true,'teacher')}],
 ['no prerequisite',()=>{data.set('mathlab_number','1234');return check('112101',true,'allowed')}],
 ['79 stars',()=>{record('112101',2,79);return check('112102',false,'locked')}],
 ['80 stars',()=>{record('112101',2,80);return check('112102',true,'allowed')}],
 ['81 stars',()=>{record('112101',2,81);return check('112102',true,'allowed')}],
 ['99 cleared',()=>{record('112101',2,80,99);return check('112102',false,'locked')}],
 ['stage not reached',()=>{record('112101',1,100);return check('112102',false,'locked')}],
 ['multiple stages',async()=>{record('112101',2,80);const r=await check('112102',true,'allowed');assert.equal(r.prerequisites[0].stages[0].starCount,100)}],
 ['partial AND',()=>check('112103',false,'locked')],
 ['complete AND',()=>{record('112102',1,80);return check('112103',true,'allowed')}],
 ['retry star',async()=>{const v=record('112101',2,79);await check('112102',false,'locked');const p=v.round.currentRound.progress[v.round.currentRound.questionOrder[79]];p.latestClearNoMiss=true;data.set('mathlab_test_112101',JSON.stringify(v));await check('112102',true,'allowed')}],
 ['missing record',()=>{data.delete('mathlab_test_112101');return check('112102',false,'locked')}],
 ['corrupt record',()=>{data.set('mathlab_test_112101','{');return check('112102',false,'error')}],
 ['load failure',()=>check('112102',false,'error',async()=>{throw Error('load failure')})],
 ['invalid metadata',()=>check('112102',false,'error',async id=>({...configs[id],learningStageEnd:0}))]
];
let failed=0;
for(const [name,run] of cases){try{await run();console.log('PASS',name)}catch(e){failed++;console.error('FAIL',name,e)}}
if(failed)process.exitCode=1;
