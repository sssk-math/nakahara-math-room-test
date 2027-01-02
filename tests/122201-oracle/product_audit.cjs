'use strict';
// Read official independent fixtures, actual candidate execution only; no product functions used to derive expectations.
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const here=__dirname,root=path.resolve(process.argv[2]||path.join(here,'../code/repo/mathlab'));
const E=require(root+'/mathlab_engine.js'),M=require(root+'/122201_mathlab.js'),J=require(root+'/mathlab_judgment.js');
const fixtures=JSON.parse(fs.readFileSync(path.join(here,'fixtures.json')));
const report={counts:{},failureCounts:{},failures:[],stageSHA:[],examSHA:{},metadata:M.metadata};
function ck(name,v,details){report.counts[name]=(report.counts[name]||0)+1;if(!v){report.failureCounts[name]=(report.failureCounts[name]||0)+1;if(report.failures.length<200)report.failures.push({name,details});}}
const norm=s=>s.replaceAll('−','-').replaceAll('×','*').replaceAll(' ','');
const digest=x=>crypto.createHash('sha256').update(JSON.stringify(x)).digest('hex');
function ctx(q,input='',extra={}){return {question:q,input,mode:'practice',phase:null,roundNumber:Math.ceil(q.number/100),reachedStage:0,currentStage:1,acceptedSteps:[],acceptedStageSteps:[],answerHistory:[],stageIncorrectCount:0,materialIncorrectCount:0,forceTarget:null,...extra}}
function testRoute(q,r){let attempt=J.create({adapter:M,question:q,mode:'practice',roundNumber:Math.ceil(q.number/100),token:'oracle'});
 for(let i=0;i<r.input.length;i++){
  const input=r.input[i],t=attempt.begin(input,'oracle');
  if(!t.ok){ck('all_path_actions',false,{no:q.number,r,i,t});return;}
  const f=attempt.finish(t,{saved:true,token:'oracle'});
  const end=i===r.input.length-1;ck('all_path_actions',f.ok&&f.result===(end?'correct':'intermediate'),{no:q.number,r,i,f});if(!f.ok||f.result!==(end?'correct':'intermediate'))return;
 }
 ck('full_path',attempt.snapshot().locked,{no:q.number,r});
}
async function main(){
 ck('metadata_input_cap',M.metadata.maxInputNodes===22,M.metadata.maxInputNodes);
 ck('metadata_lp_tp',M.metadata.examConfig.lpLimit===5&&M.metadata.examConfig.tpLimit===3,M.metadata.examConfig);
 let actual=[];
 for(let phase=1;phase<=5;phase++){
  const req={material:'122201',mode:'practice',phase,seed:E.practiceSeed(M.metadata,phase),count:100,previous:actual.slice()};
  const r=await E.execute(req,M),r2=await E.execute(req,M);ck('generation',r.ok, r);if(!r.ok)break;
  ck('determinism',JSON.stringify(r)===JSON.stringify(r2),phase);report.stageSHA.push(digest(r.set));
  for(const q of r.set.questions){const f=fixtures[q.number-1];
    ck('source_number_and_label',q.number===f.no&&norm(M.getQuestionLabel(q))===norm(f.q),{no:q.number,expected:f.q,got:M.getQuestionLabel(q)});
    ck('exact_answer',q.variable===f.letter&&q.answer.coefficient[0]===f.n&&q.answer.coefficient[1]===f.d&&JSON.stringify(q.answer.constant)==='[0,1]',{no:q.number,actual:q.answer,expected:f});
    actual.push(q);
  }
  const bad=structuredClone(r.set);bad.questions[0].answer.coefficient[0]++;ck('validator_invalid_answer',!M.validate(req,bad).ok,{phase});
  const badN=structuredClone(r.set);badN.questions[0].number++;ck('validator_invalid_number',!M.validate(req,badN).ok,{phase});
 }
 if(actual.length===500){
  for(const q of actual){
   const f=fixtures[q.number-1];
   for(const r of f.paths){try{testRoute(q,r)}catch(e){ck('route_exception',false,{no:q.number,r,e:String(e)})}}
   for(const bad of f.negatives){
    const got=E.judgeInput(ctx(q,bad),M);ck('negative_reject',got.result!=='correct'&&got.result!=='intermediate',{no:q.number,bad,got});
   }
   let attempt=J.create({adapter:M,question:q,mode:'practice',roundNumber:Math.ceil(q.number/100),token:'oracle'});
   const sub=input=>{const t=attempt.begin(input,'oracle');return t.ok?attempt.finish(t,{saved:true,token:'oracle'}):t}
   let a=sub('999'+q.variable),b=sub('999'+q.variable),c=sub('998'+q.variable);
   ck('first_incorrect',a.result==='incorrect'&&a.state?.materialIncorrectCount===1,{no:q.number,a});
   ck('repeated_incorrect_ignored',b.result==='ignored'&&b.state?.materialIncorrectCount===1,{no:q.number,b});
   ck('second_incorrect',c.result==='incorrect'&&c.state?.materialIncorrectCount===2,{no:q.number,c});
   const model=c.state?.forcedModel?.input;
   if(model){
    // A valid forced model must be the first row of some approved path,
    // not necessarily the standard route, and cannot be a final-only answer.
    const approved=f.paths.some(r=>r.input.length>1&&norm(r.input[0])===norm(model));
    ck('forced_model_approved',approved,{no:q.number,model,expected:f.paths.filter(r=>r.input.length>1).map(r=>r.input[0])});
    ck('forced_model_not_final',!f.answer.some(s=>norm(s)===norm(model)),{no:q.number,model});
    const simultaneous=f.paths.some(r=>r.status==='同時'&&r.input.length===1&&norm(r.input[0])===norm(f.answer[0]));
    const verdict=sub(f.answer[0]);
    if(simultaneous){
      ck('forced_simultaneous_final',verdict.result==='correct'&&verdict.state?.locked,{no:q.number,verdict});
      attempt=J.create({adapter:M,question:q,mode:'practice',roundNumber:Math.ceil(q.number/100),token:'oracle'});
      sub('999'+q.variable);sub('998'+q.variable);
    }else ck('forced_final_pending',verdict.result==='pending'&&verdict.state?.materialIncorrectCount===2,{no:q.number,verdict});
    const wrong=sub('997'+q.variable);ck('forced_model_retained',wrong.state?.forcedModel?.input===model,{no:q.number,wrong});
    const accepted=sub(model);ck('forced_manual_release',accepted.result==='intermediate'&&accepted.state?.forceTarget===null,{no:q.number,accepted});
   } else {
     ck('force_without_model_only_final',c.state?.forceTarget==='final'||c.state?.forceTarget===null,{no:q.number,c});
   }
   const end=sub(f.answer[0]);ck('final_after_force',end.result==='correct',{no:q.number,end});
  }
 }
 fs.writeFileSync(path.join(here,'exercise-actual.json'),JSON.stringify(actual));
 const num=Number(process.env.EXAM_SETS||1000),fd=fs.openSync(path.join(here,'exam-actual.ndjson'),'w');
 for(const phase of ['early','middle','late']){
  const config=E.resolveExamConfig(M.metadata,phase);
  ck('exam_counts_times',config.questionCount===(phase==='early'?8:6)&&config.rowTimeSeconds==={early:30,middle:45,late:60}[phase],{phase,config});
  let previous=[];
  for(let i=0;i<num;i++){
   const req={material:'122201',mode:'exam',phase,seed:digest(['independent-122201-stage8',phase,i]).slice(0,32),count:config.questionCount,previous};
   const r=await E.execute(req,M);
   ck('exam_generation',r.ok,{phase,i,r});if(!r.ok)continue;
   if(i%10===0){const r2=await E.execute(req,M);ck('exam_repeat',JSON.stringify(r)===JSON.stringify(r2),{phase,i});}
   fs.writeSync(fd,JSON.stringify({phase,i,seed:req.seed,questions:r.set.questions,labels:r.set.questions.map(q=>M.getQuestionLabel(q))})+'\n');
   previous=r.set.questions;
   for(const q of previous){
    const c=ctx(q,'',{mode:'exam',phase,roundNumber:null,materialIncorrectCount:2,stageIncorrectCount:2});
    ck('exam_no_support',E.getNormalHint(M,c)===null&&E.getForcedHint(M,c)===null&&E.getOperationHint(M,c)===null,{phase,q});
    ck('exam_no_forced_stage',E.getForcedStage(M,c)==='final',{phase,q});
   }
  }
 }
 fs.closeSync(fd);
}
main().catch(e=>ck('exception',false,String(e.stack))).finally(()=>{
 fs.writeFileSync(path.join(here,'product-audit.json'),JSON.stringify(report,null,2));
 console.log(JSON.stringify({counts:report.counts,fails:report.failureCounts,first:report.failures.slice(0,2)},null,2));if(Object.keys(report.failureCounts).length)process.exitCode=1;
});
