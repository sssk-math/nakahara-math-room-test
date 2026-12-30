#!/usr/bin/env node
'use strict';
/* Actual Common.create/begin/finish and actual generated questions.
 * Candidate source is loaded into a test-only Module with each baseline's
 * engine resolution; there is no production source edit or real record. */
const fs=require('fs'),path=require('path'),Module=require('module'),crypto=require('crypto'),A=require('assert/strict');
const opts=Object.fromEntries(process.argv.slice(2).map(s=>s.split(/=(.*)/s).slice(0,2)));
const source=opts['--candidate']?fs.readFileSync(opts['--candidate']):null;
const sha=x=>crypto.createHash('sha256').update(x).digest('hex');
const root=path.resolve(opts['--root']||path.join(__dirname,'baseline/mathlab'));
const devroot=path.resolve(opts['--dev-root']||path.join(__dirname,'dev-baseline/mathlab'));
const result={scope:'Actual generated 112/122 material contracts and common attempt transaction only; UI/DOM/no record mutation tested separately',candidate:source?sha(source):null,groups:[],cases:[],audit:[],fatal:null};
function commonFor(r){
 const file=path.join(r,'mathlab_judgment.js');
 if(!source)return require(file);
 const m=new Module(file,module);m.filename=file;m.paths=Module._nodeModulePaths(r);m._compile(source.toString(),file);return m.exports;
}
const wrongPatterns=['4','0','1','-1','999','11+17','(11)/(13)+(7)/(11)','(11+17)/(13)','(11)/(13)','999x','bad'];
const clone=x=>JSON.parse(JSON.stringify(x));
async function tc(name,fn){try{const observed=await fn();result.cases.push({name,pass:true,observed});console.log('PASS',name)}catch(e){result.cases.push({name,pass:false,error:e.stack||String(e)});console.error('FAIL',name,e.message)}}
function tracedAdapter(a){let calls={model:[],force:[],judge:[],wrong:[]};const wrapped={...a};
 for(const [name,key] of [['getForcedModel','model'],['getForcedStage','force'],['judgeInput','judge'],['getIncorrectStage','wrong']])if(typeof a[name]==='function')wrapped[name]=c=>{calls[key].push({input:c.input,forceTarget:c.forceTarget,currentStage:c.currentStage,reachedStage:c.reachedStage,materialIncorrectCount:c.materialIncorrectCount,stageIncorrectCount:c.stageIncorrectCount,mode:c.mode});return a[name](c);};
 return{a:wrapped,calls};
}
function commit(u,input,token='t',saved=true){const p=u.begin(input,token);A.equal(p.ok,true,p.reason||p.code);const q=u.finish(p,{saved,token});if(saved)A.equal(q.ok,true,q.reason||q.code);return q;}
function state(C,a,q,roundNumber=1,mode='practice',phase=null){return C.create({adapter:a,question:q,mode,roundNumber:mode==='practice'?roundNumber:null,phase,token:'t'});}
function wrongFor(E,a,u,preferred=wrongPatterns){for(const input of preferred){try{if(E.judgeInput(u.context(input),a).result==='incorrect')return input}catch{}}throw Error('wrong input not found');}
function checkModel(E,a,u,input,target){
 const c=u.context(input);const context={...c,forceTarget:target,currentStage:target};
 const v=E.judgeInput(context,a);
 A.equal(v.result,'intermediate','model itself cannot be final or wrong: '+JSON.stringify({input,v,target}));
 A.ok(v.stage===target||v.answerStage===target&&v.stage>=target,JSON.stringify(v));return v;
}
function supportSecond(E,C,a,q,round,wrong,expectedTarget,{keepGoing=false}={}){
 const {a:w,calls}=tracedAdapter(a),u=state(C,w,q,round),initial=u.snapshot();
 const one=commit(u,wrong);A.equal(one.result,'incorrect');A.equal(one.state.materialIncorrectCount,1);A.equal(one.model,null);A.equal(calls.model.length,0);
 const second=commit(u,wrong);A.equal(second.result,'incorrect');A.equal(second.state.materialIncorrectCount,2);A.deepEqual(second.state.acceptedSteps,[]);A.equal(second.state.locked,false);
 if(Number.isInteger(expectedTarget)){
  A.equal(second.state.forceTarget,expectedTarget);
  A.equal(second.state.stageIncorrectCount,0);A.equal(calls.model.length,1);
  A.ok(second.model&&typeof second.model.input==='string');
  A.deepEqual(second.model,second.state.forcedModel);A.equal(second.model.stage,expectedTarget);
  A.equal(second.state.modelShown[expectedTarget],true);
  checkModel(E,a,u,second.model.input,expectedTarget);
  const expectedModel=clone(second.model);
  for(let n=3;n<=4;n++){
   const next=commit(u,wrong);A.equal(next.result,'incorrect');A.equal(next.state.materialIncorrectCount,n);
   A.equal(next.state.forceTarget,expectedTarget);A.deepEqual(next.state.forcedModel,expectedModel);A.equal(next.model,null);
   A.deepEqual(next.state.acceptedSteps,[]);A.equal(next.state.locked,false);A.equal(calls.model.length,1);
  }
  A.equal(u.snapshot().answerHistory.length,4);A.ok(u.snapshot().answerHistory.every(x=>x.result==='incorrect'&&x.input===wrong));
  const accepted=commit(u,expectedModel.input);A.equal(accepted.result,'intermediate');
  A.equal(accepted.state.forceTarget,null);A.equal(accepted.state.forcedModel,null);A.equal(accepted.state.materialIncorrectCount,4);
  A.equal(accepted.state.acceptedSteps.length,1);A.equal(accepted.state.acceptedSteps[0],expectedModel.input);
  if(keepGoing){
   const nextWrong=wrongFor(E,a,u);
   const next=E.getForcedStage(a,u.context(nextWrong));
   const more=commit(u,nextWrong);A.equal(more.state.materialIncorrectCount,5);
   if(Number.isInteger(next)){
    A.equal(more.state.forceTarget,next);A.equal(calls.model.length,2);A.equal(more.state.stageIncorrectCount,0);
    A.ok(more.model);A.equal(more.model.stage,next);A.deepEqual(more.model,more.state.forcedModel);checkModel(E,a,u,more.model.input,next);
   }else{
    A.equal(calls.model.length,1);A.equal(more.state.forcedModel,null);A.equal(more.model,null);
    const six=commit(u,nextWrong);A.equal(six.state.materialIncorrectCount,6);A.equal(six.model,null);A.equal(calls.model.length,1);
   }
  }
  return{expectedTarget,model:expectedModel,finalState:u.snapshot(),calls};
 }
 A.equal(second.model,null);A.equal(second.state.forcedModel,null);A.equal(calls.model.length,0);
 // Final and no-intermediate cases preserve wrong counting, do not obtain
 // provider output. The UI separately uses the ordinary method hint.
 for(let n=3;n<=4;n++){const x=commit(u,wrong);A.equal(x.state.materialIncorrectCount,n);A.equal(x.model,null);A.equal(x.state.forcedModel,null);A.equal(calls.model.length,0);}
 A.equal(u.snapshot().answerHistory.length,4);A.equal(u.snapshot().locked,false);
 return{expectedTarget,initial,current:u.snapshot(),calls};
}
async function generate(E,a,rounds=5){
 let past=[],sets=[];
 for(let phase=1;phase<=rounds;phase++){
  const req={material:a.metadata.materialId,mode:'practice',phase,count:100,seed:E.practiceSeed(a.metadata,phase),previous:past.slice()};
  const ex=await E.execute(req,a);A.equal(ex.ok,true,JSON.stringify(ex));A.equal(ex.set.questions.length,100);
  sets.push({phase,questions:ex.set.questions});past.push(...ex.set.questions);
 }
 return sets;
}
async function inspect(r,ids,kind){
 const E=require(path.join(r,'mathlab_engine.js')),C=commonFor(r);
 result.groups.push({kind,path:r,engine:sha(fs.readFileSync(path.join(r,'mathlab_engine.js'))),judgment:source?sha(source):sha(fs.readFileSync(path.join(r,'mathlab_judgment.js'))),adapters:Object.fromEntries(ids.map(id=>[id,sha(fs.readFileSync(path.join(r,id+'_mathlab.js')))]))});
 for(const id of ids){
  const a=require(path.join(r,id+'_mathlab.js')),sets=await generate(E,a),seen=new Map(),audit={material:id,questions:0,initialTargets:{},modelValidated:0,modelFailures:[],wrongForms:0,routeCounts:{},examCases:0};
  for(const {phase,questions} of sets)for(const q of questions){
   audit.questions++;
   const u=state(C,a,q,phase),options=[];
   // Compare deliberately selected integer and several non-final forms;
   // the input-specific 112104 target must not be replaced by a hard-coded stage.
   for(const input of wrongPatterns){
    let verdict;try{verdict=E.judgeInput(u.context(input),a)}catch{continue;}
    if(verdict.result!=='incorrect')continue;
    audit.wrongForms++;
    const target=E.getForcedStage(a,u.context(input)),t=String(target);audit.initialTargets[t]=(audit.initialTargets[t]||0)+1;
    if(!options.some(x=>x.target===target))options.push({q,phase,input,target});
   }
   for(const f of options){
    if(!seen.has(String(f.target)))seen.set(String(f.target),f);
    if(Number.isInteger(f.target)){
     // Independent of the common model transaction: ask the actual provider
     // of this actual adapter and judge raw mathematical representation.
     try{
      const context={...u.context(''),forceTarget:f.target,currentStage:f.target};
      const model=E.getForcedModel(a,context);checkModel(E,a,u,model,f.target);audit.modelValidated++;
     }catch(e){audit.modelFailures.push({phase,number:q.number,target:f.target,question:q,error:e.message});}
    }
   }
  }
  result.audit.push(audit);
  await tc(kind+' '+id+' all formal 500 question model provider contract',()=>{A.equal(audit.questions,500);A.equal(audit.modelFailures.length,0,JSON.stringify(audit.modelFailures.slice(0,3)));return {targets:audit.initialTargets,validated:audit.modelValidated,wrongForms:audit.wrongForms};});
  for(const [target,f] of seen)await tc(kind+' '+id+' actual attempt target '+target,()=>supportSecond(E,C,a,f.q,f.phase,f.input,f.target,{keepGoing:true}));
  // Every exam phase: genuine question, real wrong attempts, no provider call
  // and no forced-model state. Actual LP/TP/time controller/UI covered separately.
  for(const phase of a.metadata.examConfig.phases){
   const count=a.metadata.examConfig.phaseSettings?.[phase]?.questionCount??a.metadata.examConfig.questionCount;
   const req={material:id,mode:'exam',phase,count,seed:sha('bug5-judge-'+id+'-'+phase).slice(0,32),previous:[]};
   const ex=await E.execute(req,a);A.equal(ex.ok,true,JSON.stringify(ex));
   await tc(kind+' '+id+' exam '+phase+' no model/force',()=>{
    const {a:w,calls}=tracedAdapter(a),u=state(C,w,ex.set.questions[0],null,'exam',phase);
    const wrong=wrongFor(E,a,u);
    for(let n=1;n<=4;n++){const x=commit(u,wrong);A.equal(x.state.materialIncorrectCount,n);A.equal(x.state.forceTarget,null);A.equal(x.state.forcedModel,null);A.equal(x.model,null);}
    A.equal(calls.model.length,0);A.equal(calls.force.length,0);audit.examCases++;return{phase,wrong,history:u.snapshot().answerHistory.length};
   });
  }
  if(kind==='published'&&id==='112101'){
   const q=sets[0].questions[7];A.deepEqual(q.terms,[[-5,1],[-7,1]]);A.deepEqual(q.answer,[-12,1]);
   await tc('user exact q008 4 Enter x4, mandatory model on second entry',()=>{const p=supportSecond(E,C,a,q,1,'4',1,{keepGoing:true});A.equal(p.model.input,'-(5+7)');return p;});
  }
 }
}
async function synthetic(){
 const E=require(root+'/mathlab_engine.js'),C=commonFor(root);
 const original=require(root+'/112101_mathlab.js'),q=(await E.generateRound({roundNumber:1},original)).set.questions[7];
 const fixture=()=>({...original,getInitialStage:()=>0,getForcedStage:c=>c.reachedStage<3?3:'final',getIncorrectStage:()=>3,getForcedModel:()=> 'target-model',
   judgeInput:c=>c.input==='earlier'?{result:'intermediate',stage:1}:c.input==='middle'?{result:'intermediate',stage:2}:c.input==='target-model'?{result:'intermediate',stage:3}:c.input==='final'?{result:'correct',stage:4}:c.input==='pending'?{result:'pending',stage:null,reason:'requiredStep'}:c.input===''?{result:'ignored',stage:null}:{result:'incorrect',stage:null}});
 await tc('synthetic partial earlier stage retains current forced model only until specified stage accepted',()=>{
  const {a,calls}=tracedAdapter(fixture()),u=state(C,a,q);commit(u,'bad');const two=commit(u,'bad');
  A.equal(two.state.forceTarget,3);A.deepEqual(two.state.forcedModel,{input:'target-model',stage:3,model:true});
  let r=commit(u,'earlier');A.equal(r.result,'intermediate');A.deepEqual(r.state.forcedModel,two.state.forcedModel);A.equal(r.state.forceTarget,3);
  r=commit(u,'middle');A.deepEqual(r.state.forcedModel,two.state.forcedModel);A.equal(r.state.forceTarget,3);
  r=commit(u,'bad');A.deepEqual(r.state.forcedModel,two.state.forcedModel);A.equal(calls.model.length,1);
  r=commit(u,'target-model');A.equal(r.state.forceTarget,null);A.equal(r.state.forcedModel,null);A.deepEqual(r.state.acceptedSteps,['earlier','middle','target-model']);return calls;
 });
 await tc('synthetic failed save and pending/ignored preserve forced model or absence',()=>{
  const {a,calls}=tracedAdapter(fixture()),u=state(C,a,q);
  commit(u,'bad');const before=u.snapshot(),failed=commit(u,'bad','t',false);A.equal(failed.code,'SAVE_FAILED');A.deepEqual(u.snapshot(),before);A.equal(calls.model.length,0);
  const two=commit(u,'bad'),active=two.state.forcedModel;A.ok(active);
  const beforePending=u.snapshot();for(const input of ['', 'pending']){const next=commit(u,input);A.deepEqual(next.state,beforePending);}
  const attempted=commit(u,'target-model','t',false);A.equal(attempted.code,'SAVE_FAILED');A.deepEqual(u.snapshot().forcedModel,active);
  return{calls,active};
 });
 await tc('synthetic no-intermediate/final model provider must never be called',()=>{
  const f=fixture();f.getInitialStage=()=> 'final';f.getForcedStage=()=> 'final';f.getIncorrectStage=()=> 'final';f.getForcedModel=()=>'-12';
  const {a,calls}=tracedAdapter(f),u=state(C,a,q);
  for(let n=1;n<=4;n++){const x=commit(u,'bad');A.equal(x.state.materialIncorrectCount,n);A.equal(x.model,null);A.equal(x.state.forcedModel,null);}
  A.equal(calls.model.length,0);return calls;
 });
 await tc('synthetic missing optional legacy force/model provider leaves method hint path, no force/model',()=>{
  const f=fixture();f.getForcedStage=()=>null;delete f.getForcedModel;const {a,calls}=tracedAdapter(f);
  const u=C.create({adapter:a,question:q,mode:'practice',roundNumber:1,token:'t',legacy:true});
  for(let n=1;n<=4;n++){const x=commit(u,'bad');A.equal(x.state.materialIncorrectCount,n);A.equal(x.state.forceTarget,null);A.equal(x.model,null);A.equal(x.state.forcedModel,null);}
  A.equal(calls.model.length,0);return calls;
 });
 await tc('synthetic invalid numeric-target model provider failure does not undo the real wrong answer',()=>{
  const f=fixture();f.getForcedModel=()=>null;const {a,calls}=tracedAdapter(f),u=state(C,a,q);
  commit(u,'bad');const x=commit(u,'bad');A.equal(x.state.materialIncorrectCount,2);A.deepEqual(x.state.acceptedSteps,[]);A.equal(x.state.locked,false);A.equal(x.model,null);A.equal(x.state.forcedModel,null);A.equal(x.state.forceTarget,3);A.equal(calls.model.length,1);return{x,calls};
 });
}
(async()=>{try{
 await inspect(root,['112101','112102','112103','112104','112201','112202','112203','112204'],'published');
 if(opts['--published-only']!=='1')await inspect(devroot,['122101','122102','122103'],'development');
 await synthetic();
}catch(e){result.fatal=e.stack||String(e);console.error(result.fatal);}
 finally{result.passed=result.cases.filter(x=>x.pass).length;result.total=result.cases.length;console.log('TOTAL',result.passed,result.total,'fatal',!!result.fatal);if(opts['--out'])fs.writeFileSync(opts['--out'],JSON.stringify(result,null,2));if(result.passed!==result.total||result.fatal)process.exitCode=1;}
})();
