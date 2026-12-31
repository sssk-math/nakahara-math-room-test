const assert=require('node:assert/strict');
const e=require('../mathlab/mathlab_engine.js');
const a=require('../mathlab/122101_mathlab.js');
const c=require('../mathlab/mathlab_materials.js').catalog;
function independent(q){
function walk(n){
switch(n.kind){
case 'integer':return [0,Number(n.digits)];
case 'variable':assert.equal(n.name,q.variable);return [1,0];
case 'group':return walk(n.child);
case 'unary':assert.equal(n.op,'-');return walk(n.child).map(x=>-x);
case 'binary':{const a=walk(n.left),b=walk(n.right);if(n.op==='+')return a.map((x,i)=>x+b[i]);if(n.op==='-')return a.map((x,i)=>x-b[i]);assert.equal(n.op,'*');assert.equal(a[0]*b[0],0);return [a[0]*b[1]+a[1]*b[0],a[1]*b[1]];}
default:throw Error(n.kind);
}}
const [m,n]=walk(q.expression);assert.equal(q.answer.coefficient[1],1);assert.equal(q.answer.constant[1],1);assert.ok(m===q.answer.coefficient[0]&&n===q.answer.constant[0]);
}
(async()=>{
assert.equal(e.resolveMaxInputNodes(a.metadata),22);
assert.equal(c.openMaterials.length,9);
assert.deepEqual(c.openMaterials.map(x=>x.id).sort(),['112101','112102','112103','112104','112201','112202','112203','112204','122101'].sort());
let previous=[];
for(let phase=1;phase<=5;phase++){
const r={material:'122101',mode:'practice',phase,seed:e.practiceSeed(a.metadata,phase),count:100,previous:previous.slice()};
const x=await e.execute(r,a),y=await e.execute(r,a);
assert.equal(x.ok,true,JSON.stringify(x));assert.deepEqual(x,y);
x.set.questions.forEach(independent);previous.push(...x.set.questions);
}
let n=0;
for(const phase of ['early','middle','late'])for(let i=0;i<2000;i++){
const r={material:'122101',mode:'exam',phase,seed:'isolation-'+phase+'-'+i,count:e.resolveExamConfig(a.metadata,phase).questionCount,previous:[]};
const x=await e.execute(r,a);assert.equal(x.ok,true,JSON.stringify(x));x.set.questions.forEach(independent);n+=x.set.questions.length;
}
console.log(JSON.stringify({practice:previous.length,deterministic:previous.length,exam:n,open:c.openMaterials.length,limit:22}));
})().catch(e=>{console.error(e);process.exitCode=1});
