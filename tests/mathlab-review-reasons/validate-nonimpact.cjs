'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto');
const fixture=JSON.parse(fs.readFileSync(path.join(__dirname,'fixtures.json')));
if(!process.argv[2]||!process.argv[3])throw Error('Pass immutable baseline mathlab/ directory and candidate mathlab/ directory');
const old=path.resolve(process.argv[2]),neo=path.resolve(process.argv[3]),out=process.argv[4]||path.join(__dirname,'nonimpact-results.json');
const ids=fixture.meta.mainPublished.concat(fixture.meta.development);
const files=['mathlab_engine.js','mathlab_judgment.js','mathlab_exam_runtime.js','mathlab_exam_policy.js','mathlab_storage_schema.js','mathlab_storage_gate.js','mathlab_records.js','mathlab_badges.js','mathlab_exam_badges.js','mathlab_generation_worker.js','mathlab_generation_control.js','mathlab_linear.js',...ids.map(id=>id+'_mathlab.js')];
const sha=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex'),clone=x=>structuredClone(x);
const result={filePreservation:[],phaseTest:[],practiceTest:[],unverified:[]};let fails=0;
const check=(name,r,fn)=>{try{fn();r.push({name,ok:true})}catch(e){fails++;r.push({name,ok:false,error:e.message})}};
for(const fn of files){const a=path.join(old,fn),b=path.join(neo,fn);if(!fs.existsSync(a)||!fs.existsSync(b)){result.unverified.push({scope:'byte-preservation',file:fn,reason:'missing in one of baselines'});continue}const x=sha(a),y=sha(b),same=x===y;result.filePreservation.push({file:fn,old:x,new:y,same});if(!same)fails++;}
const adapters=d=>Object.fromEntries(ids.filter(x=>fs.existsSync(path.join(d,x+'_mathlab.js'))).map(id=>[id,require(path.join(d,id+'_mathlab.js'))]));
const A=adapters(old),B=adapters(neo),E0=require(old+'/mathlab_engine.js'),E1=require(neo+'/mathlab_engine.js');
const bound=new Set();for(const a of [A,B])if(a['122301']&&typeof a['122301'].bindSourceJudgments==='function'&&!bound.has(a['122301'])){assert.ok(a['122301'].bindSourceJudgments(ids.slice(8,14).map(id=>a[id])));bound.add(a['122301']);}
const rt0=fs.existsSync(old+'/mathlab_exam_runtime.js')?require(old+'/mathlab_exam_runtime.js'):null,rt1=fs.existsSync(neo+'/mathlab_exam_runtime.js')?require(neo+'/mathlab_exam_runtime.js'):null;
function context(q,a,mode,phase,round){
 const c={question:q,input:'',mode,phase,roundNumber:round,acceptedSteps:[],acceptedStageSteps:[],answerHistory:[],reachedStage:0,currentStage:1,stageIncorrectCount:0,materialIncorrectCount:0,forceTarget:null};
 const x=a.getInitialStage(c);if(x==='final')c.currentStage='final';else if(Number.isInteger(x)){c.reachedStage=x;c.currentStage=x+1}return c;
}
const rat=(n,d)=>d===1?String(n):(n<0?'-':'')+'('+Math.abs(n)+')/('+d+')';
function answer(q,flip=false){if(Array.isArray(q.answer))return rat(q.answer[0]*(flip?-1:1),q.answer[1]);const z=flip?-1:1,[a,b]=q.answer.coefficient,[c,d]=q.answer.constant,v=q.variable,coef=z*a,con=z*c;const t=coef===0?'':b===1&&Math.abs(coef)===1?(coef<0?'-':'')+v:rat(coef,b)+v,n=con===0?'':(t&&con>0?'+':'')+rat(con,d);return t+n||'0';}
function compareVerdicts(q,id,mode,phase,round){
 const a=A[id],b=B[id],x=context(q,a,mode,phase,round),y=context(q,b,mode,phase,round);
 assert.deepEqual(x,y,'initial stage mismatch');
 let inputs=['','-6-','(3+2','3/0','03','+5','4','2+2','99','-99',answer(q),answer(q,true)];
 if(q.variable)inputs.push(q.variable==='x'?'y':'x',q.variable+'×'+q.variable);
 if(mode==='practice'){
  let t=a.getForcedStage(x);if(Number.isInteger(t)){let m=a.getForcedModel({...x,forceTarget:t});if(typeof m==='string'&&m)inputs.push(m);}
  for(const provider of ['getNormalHint','getForcedHint','getOperationHint','getForcedStage','getIncorrectStage']){
   if(typeof a[provider]==='function')assert.deepEqual(a[provider](clone(x)),b[provider](clone(y)),'hint/target delta '+provider);
  }
 }else{
  for(const provider of ['getNormalHint','getForcedHint','getOperationHint'])if(typeof a[provider]==='function')assert.deepEqual(a[provider](clone(x)),b[provider](clone(y)),'exam hint delta '+provider);
 }
 for(const input of inputs){const p=E0.judgeInput({...clone(x),input},a),r=E1.judgeInput({...clone(y),input},b);assert.deepEqual(r,p,'old/new verdict delta '+JSON.stringify({id,mode,phase,input}));}
 return inputs.length;
}
function workflow(rt,metadata,phase){
 const r=rt.create(),b=r.begin({phase,examConfig:metadata.examConfig,streaks:{phase:{current:2,max:4},material:{current:6,max:8}}}),token=b.state.token,records=[b.state];
 records.push(r.generationSucceeded(token).state);let z=r.firstRendered(token,1000).state;records.push(z);
 const rowTime=z.rowDeadline-1000;
 for(const [at,verdict,input]of [[1001,'ignored',''],[1002,'pending','1'],[1003,'intermediate','2'],[1004,'incorrect','3'],[1005,'incorrect','5']]){
  let e=r.judge({token,rowEpoch:z.rowEpoch,at,verdict,input});z=e.state;records.push({event:e.event,state:z});
 }
 let e=r.judge({token,rowEpoch:z.rowEpoch,at:1003+rowTime,verdict:'correct',input:'4'});z=e.state;records.push({event:e.event,state:z});
 e=r.judge({token,rowEpoch:z.rowEpoch,at:1004+rowTime,verdict:'correct',input:'4'});z=e.state;records.push({event:e.event,state:z});
 e=r.tick({token,rowEpoch:z.rowEpoch,at:301000,pendingInput:'unfinished'});records.push({event:e.event,state:e.state});
 return records;
}
(async()=>{
 for(const row of fixture.phases){const {material:id,phase}=row;if(!A[id]||!B[id]){result.unverified.push({scope:'phase',id,phase,reason:'not implemented/available on both sides'});continue}
  try{
   const a=A[id],b=B[id],meta=E0.resolveExamConfig(a.metadata,phase),m1=E1.resolveExamConfig(b.metadata,phase);assert.deepEqual(m1,meta,'exam config change');
   if(rt0&&rt1)assert.deepEqual(workflow(rt0,a.metadata,phase),workflow(rt1,b.metadata,phase),'runtime/LP/TP/history delta');
   const req={material:id,mode:'exam',phase,count:meta.questionCount,seed:'review-independence-'+id+'-'+phase,previous:[]};
   let x=await E0.execute(clone(req),a),y=await E1.execute(clone(req),b);assert.deepEqual(y,x,'same fixed seed generation mismatch');
   if(!x.ok){fails++;result.phaseTest.push({id,phase,ok:false,generationFailure:true,baselineCode:x.code,candidateCode:y.code,identicalBaselineCandidateFailure:true,runtimeCompare:!!(rt0&&rt1),error:'generation failed in both baselines '+x.code});continue;}
   const n=compareVerdicts(x.set.questions[0],id,'exam',phase,null);
   result.phaseTest.push({id,phase,ok:true,generated:x.set.questions.length,verdicts:n,runtimeCompare:!!(rt0&&rt1)});
  }catch(e){fails++;result.phaseTest.push({id,phase,ok:false,error:e.message});}
 }
 // Test one real baseline practice generator question for each material,
 // including legacy+new materials and actual forcedModel callback.
 for(const id of ids){if(!A[id]||!B[id]){result.unverified.push({scope:'practice',id,reason:'missing material on both sides'});continue}
  try{let x=await E0.generateRound({roundNumber:1},A[id]),y=await E1.generateRound({roundNumber:1},B[id]);assert.deepEqual(y,x,'same stage1 seed mismatch');assert.ok(x.ok,'stage1 generation failure '+x.code);
   const n=compareVerdicts(x.set.questions[0],id,'practice',null,1);result.practiceTest.push({id,ok:true,generated:x.set.questions.length,verdicts:n});
  }catch(e){fails++;result.practiceTest.push({id,ok:false,error:e.message});}
 }
 const summary={filePreserved:result.filePreservation.filter(x=>x.same).length,fileCount:result.filePreservation.length,phasePass:result.phaseTest.filter(x=>x.ok).length,phaseCount:result.phaseTest.length,phaseGenerated:result.phaseTest.reduce((n,x)=>n+(x.generated||0),0),phaseVerdicts:result.phaseTest.reduce((n,x)=>n+(x.verdicts||0),0),runtimeCompared:result.phaseTest.filter(x=>x.runtimeCompare).length,identicalExistingGenerationFailure:result.phaseTest.filter(x=>x.identicalBaselineCandidateFailure).length,practicePass:result.practiceTest.filter(x=>x.ok).length,practiceCount:result.practiceTest.length,practiceVerdicts:result.practiceTest.reduce((n,x)=>n+(x.verdicts||0),0),failures:fails,unverified:result.unverified.length};
 fs.writeFileSync(out,JSON.stringify({baseline:old,candidate:neo,summary,...result},null,2));console.log(summary);if(fails)process.exitCode=1;
})().catch(e=>{console.error(e);process.exitCode=1});
