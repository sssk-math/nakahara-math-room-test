#!/usr/bin/env node
'use strict';
// Independent common formal §6.3 expectations, not product-side deduction.
// All material adapters real; synthetic isolated MathLabJudgment attempt/commit only.
const fs=require('node:fs'),path=require('node:path'),A=require('node:assert/strict'),crypto=require('node:crypto');
const args=process.argv.slice(2),arg=(k,v)=>args.includes(k)?args[args.indexOf(k)+1]:v;
const dir=path.resolve(arg('--mathlab',path.resolve(__dirname,'../mathlab'))),output=arg('--json',null),scope=arg('--scope','all15');
const ids=['112101','112102','112103','112104','112201','112202','112203','112204','122101','122102','122103','122201','122202','122203','122301'].slice(0,scope==='published8'?8:scope==='base14'?14:15);
const E=require(dir+'/mathlab_engine.js'),J=require(dir+'/mathlab_judgment.js');
const sha=p=>crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');
const R={scope:'Formal §6.3 & §6.1; isolated synthetic attempt state; no storage/UI assertions counted as unit; real material math; old pre-approval failure is not product candidate pass',ids,cases:[],fatal:null,hashes:Object.fromEntries(['mathlab_engine.js','mathlab_judgment.js',...ids.map(id=>id+'_mathlab.js')].map(f=>[f,sha(dir+'/'+f)]))};
const adapters=Object.fromEntries(ids.map(id=>[id,require(dir+'/'+id+'_mathlab.js')]));
if(adapters['122301']?.bindSourceJudgments){const bound=adapters['122301'].bindSourceJudgments(adapters['122301'].metadata.judgmentSourceMaterials.map(id=>adapters[id]));A.equal(bound,true,'source judgment dependency binding');}
async function tc(name,f){try{const evidence=await f();R.cases.push({name,pass:true,evidence});console.log('PASS',name)}catch(e){R.cases.push({name,pass:false,error:e.stack||String(e)});console.error('FAIL',name,e.message)}}
function spyAdapter(a){
 const counts={judgeInput:0,getIncorrectStage:0,getForcedStage:0,getForcedModel:0,getNormalHint:0,getForcedHint:0,getOperationHint:0,isForcedModelFinalAnswer:0};
 const proxy={...a};for(const k of Object.keys(counts))if(typeof a[k]==='function')proxy[k]=(...z)=>{counts[k]++;return a[k](...z);};
 return{adapter:proxy,counts};
}
function make(sp,q,mode='practice',token='s72-1',phase=mode==='exam'?'early':null){return J.create({adapter:sp.adapter,question:q,mode,phase,roundNumber:mode==='practice'?1:null,token});}
const clone=x=>JSON.parse(JSON.stringify(x));
function applied(u,input,mode,sp,token='s72-1',duplicate=false,saved=true){
 const before=u.snapshot(),counts=clone(sp.counts),p=u.begin(input,token);
 A.equal(p.ok,true,p.reason||p.code);
 if(duplicate){
  A.equal(p.result,'ignored');A.equal(p.judged.reason,'repeatedIncorrect');A.equal(p.judged.stage,null);A.equal(p.requiresSave,false);
  A.deepEqual(p.candidate,before);A.deepEqual(sp.counts,counts,'repeat: mathematical and model providers were called');
 }else if(p.result==='incorrect'){
  A.equal(sp.counts.judgeInput,counts.judgeInput+1);A.equal(p.requiresSave,mode==='practice');
 }
 const f=u.finish(p,{saved,token});
 if(duplicate){
  A.equal(f.ok,true);A.equal(f.result,'ignored');A.deepEqual(u.snapshot(),before);A.equal(f.model,null);A.equal(f.forceChanged,false);A.deepEqual(sp.counts,counts);
 }else if(saved)A.equal(f.ok,true);
 return {p,f,before};
}
function inputPair(mat,q,mode,phase){
 const sp=spyAdapter(mat),u=make(sp,q,mode,'s72-1',phase);
 const forms=['999','+999','(999)','998','-999','-998','999+0','999+1','999-1','0','1','-1'];
 const found=forms.filter(s=>{try{return J.classify(mat,u.context(s),{legacy:false}).result==='incorrect'}catch{return false}});
 const a=found.find(x=>x==='999')||found[0],d=found.find(x=>x!==a&&x==='998')||found.find(x=>x!==a);
 A.ok(a&&d,'no distinct mathematical errors in chosen test question');return[a,d];
}
async function runMaterial(id){
 const mat=adapters[id],phase=mat.metadata.examConfig.phases[0];
 const p=await E.generateRound({roundNumber:1},mat);A.equal(p.ok,true,p.code);
 const meta=mat.metadata, count=E.resolveExamConfig?E.resolveExamConfig(meta,phase).questionCount:(meta.examConfig.phaseSettings?.[phase]?.questionCount??meta.examConfig.questionCount),req={material:id,mode:'exam',phase,count,seed:'stage72-repeat-'+id,previous:[]},ex=await E.execute(req,mat);
 A.equal(ex.ok,true,ex.code);
 for(const [mode,q,ph]of [['practice',p.set.questions[0],null],['exam',ex.set.questions[0],phase]]){
  await tc(id+' '+mode+' direct J transaction exact sequence and reset',()=>{
   const sp=spyAdapter(mat),u=make(sp,q,mode,'s72-1',ph);const [a,b]=inputPair(mat,q,mode,ph);
   const seq=[a,a,b,b,a,a],dups=[false,true,false,true,false,true],observed=[];
   for(let i=0;i<seq.length;i++){
    const oldCount=u.snapshot().materialIncorrectCount,r=applied(u,seq[i],mode,sp,'s72-1',dups[i]);
    if(!dups[i])A.equal(r.p.result,'incorrect');A.equal(u.snapshot().materialIncorrectCount,oldCount+(dups[i]?0:1));
    observed.push({input:seq[i],result:r.f.result,save:r.p.requiresSave,count:u.snapshot().materialIncorrectCount,stageCount:u.snapshot().stageIncorrectCount,force:u.snapshot().forceTarget,model:u.snapshot().forcedModel??null});
   }
   A.deepEqual(u.snapshot().answerHistory.map(x=>x.input),[a,b,a]);A.equal(sp.counts.judgeInput,3);
   if(mode==='exam'){A.equal(u.snapshot().forceTarget,null);A.equal(sp.counts.getForcedStage,0);A.equal(sp.counts.getForcedModel,0);}
   const reset=make(sp,q,mode,'s72-2',ph);A.equal(reset.snapshot().answerHistory.length,0);A.equal(applied(reset,a,mode,sp,'s72-2').p.result,'incorrect');A.equal(reset.snapshot().materialIncorrectCount,1);
   return{q: q.number,observed,reset:reset.snapshot().materialIncorrectCount,counts:sp.counts};
  });
  await tc(id+' '+mode+' exact text distinction; +/group not mathematical equivalence test',()=>{
   // Independently test the exact textual rule, irrespective of whether this
   // adapter permits these raw strings as actual wrong notations.
   A.equal(typeof J.isRepeatedIncorrect,'function');A.equal(J.isRepeatedIncorrect('4',[{input:'4',result:'incorrect'}]),true);
   for(const s of ['+4','(4)','2+2','4 ','４'])A.equal(J.isRepeatedIncorrect(s,[{input:'4',result:'incorrect'}]),false);
   A.equal(J.isRepeatedIncorrect('4',[{input:'4',result:'incorrect'},{input:'3',result:'incorrect'}]),false);
   for(const result of ['correct','intermediate','pending','ignored'])A.equal(J.isRepeatedIncorrect('4',[{input:'4',result:'incorrect'},{input:'4',result}]),false);
   A.equal(J.isRepeatedIncorrect('4',[]),false);return{basis:'strict raw string equality; last history only'};
  });
 }
 await tc(id+' failed first-save does not arm suppression / distinct second-save failure stays uncommitted',()=>{
  const sp=spyAdapter(mat),q=p.set.questions[0],u=make(sp,q),[a,b]=inputPair(mat,q,'practice',null);
  const start=u.snapshot(),r=applied(u,a,'practice',sp,'s72-1',false,false);A.equal(r.f.code,'SAVE_FAILED');A.deepEqual(u.snapshot(),start);
  const good=applied(u,a,'practice',sp);A.equal(good.p.result,'incorrect'); const saved=u.snapshot();
  const failed=applied(u,b,'practice',sp,'s72-1',false,false);A.equal(failed.f.code,'SAVE_FAILED');A.deepEqual(u.snapshot(),saved);
  applied(u,a,'practice',sp,'s72-1',true);A.equal(applied(u,b,'practice',sp).p.result,'incorrect');
  A.deepEqual(u.snapshot().answerHistory.map(x=>x.input),[a,b]);return{firstSaveFailed:false,history:u.snapshot().answerHistory};
 });
}
async function synthetic(){
 // Scripted exact state machine verifies pending vs ignored history semantics;
 // practice unsuccessful/pending invocations are absent from history; exam
 // real pending/ignored invocations are present and therefore break repetition.
 const mat=adapters[ids[0]],s=await E.generateRound({roundNumber:1},mat),q=s.set.questions[0];
 for(const mode of ['practice','exam'])await tc('synthetic '+mode+' ignored and pending history distinction',()=>{
  const a={...mat,judgeInput:c=>c.input==='p'?{result:'pending',stage:null,reason:'range'}:{result:'incorrect',stage:null},getInitialStage:()=>0,getIncorrectStage:()=>1,getForcedStage:()=>1,getForcedModel:()=>'(2+3)'},sp=spyAdapter(a),u=make(sp,q,mode,'s72-1',mode==='exam'?a.metadata.examConfig.phases[0]:null);
  applied(u,'wrong',mode,sp);A.equal(applied(u,'p',mode,sp).p.result,'pending');
  A.equal(u.snapshot().answerHistory.at(-1).result,mode==='practice'?'incorrect':'pending');
  applied(u,'wrong',mode,sp,'s72-1',mode==='practice');
  A.equal(applied(u,'',mode,sp).p.result,'ignored');A.equal(u.snapshot().answerHistory.at(-1).result,mode==='practice'?'incorrect':'ignored');
  applied(u,'wrong',mode,sp,'s72-1',mode==='practice');
  return{history:u.snapshot().answerHistory,counters:u.snapshot().materialIncorrectCount};
 });
}
(async()=>{try{for(const id of ids)await runMaterial(id);await synthetic()}catch(e){R.fatal=e.stack||String(e);console.error(R.fatal)}finally{
 R.total=R.cases.length;R.passed=R.cases.filter(x=>x.pass).length;if(output){fs.mkdirSync(path.dirname(path.resolve(output)),{recursive:true});fs.writeFileSync(output,JSON.stringify(R,null,2)+'\n')}console.log(JSON.stringify({total:R.total,passed:R.passed,fatal:R.fatal}));if(R.fatal||R.total!==R.passed||R.total!==ids.length*5+2)process.exitCode=1;
}})();
