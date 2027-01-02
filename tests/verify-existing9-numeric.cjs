const assert=require('node:assert/strict'),path=require('node:path');
const current=path.resolve(process.env.REPO||path.resolve(__dirname,'..'),'mathlab'),baseline=process.argv[2];
(async()=>{let n=0,exam=0;for(const id of ['112101','112102','112103','112104','112201','112202','112203','112204','122101']){
const a=require(path.join(current,id+'_mathlab.js')),b=require(path.join(baseline,id+'_mathlab.js')),e=require(path.join(current,'mathlab_engine.js')),f=require(path.join(baseline,'mathlab_engine.js'));
for(let phase=1;phase<=5;phase++){const x=await e.generateRound({roundNumber:phase},a),y=await f.generateRound({roundNumber:phase},b);assert.equal(x.ok,true,JSON.stringify(x));assert.equal(y.ok,true,JSON.stringify(y));assert.deepEqual(x.set,y.set);n+=x.set.questions.length;}
for(const phase of a.metadata.examConfig.phases){for(let i=0;i<100;i++){const req={material:id,mode:'exam',phase,seed:'regression-'+id+'-'+phase+'-'+i,count:e.resolveExamConfig(a.metadata,phase).questionCount,previous:[]};const x=await e.execute(req,a),y=await f.execute(req,b);assert.equal(x.ok,true,JSON.stringify(x));assert.equal(y.ok,true,JSON.stringify(y));assert.deepEqual(x.set,y.set);exam+=x.set.questions.length;}}
console.log('PASS',id);
}console.log('practice regression',n,'exam regression',exam);})().catch(e=>{console.error(e);process.exitCode=1});
