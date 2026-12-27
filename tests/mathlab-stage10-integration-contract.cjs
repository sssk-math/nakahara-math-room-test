// Independent stage10 integration contract oracle; synthetic sets only.
// node tests/mathlab-stage10-integration-contract.cjs --json report.json
'use strict';
const A=require('node:assert/strict'),fs=require('node:fs'),C=require('node:crypto'),vm=require('node:vm'),path=require('node:path');
global.window=global;require('../mathlab/mathlab_access.js');
const Engine=require('../mathlab/mathlab_engine.js');global.MathLABEngine=Engine;
const S=require('../mathlab/mathlab_storage_schema.js'),P=require('../mathlab/mathlab_exam_policy.js'),R=require('../mathlab/mathlab_records.js'),X=require('../mathlab/mathlab_exam_runtime.js'),J=require('../mathlab/mathlab_judgment.js');
const B=global.MathLabBadges??require('../mathlab/mathlab_badges.js');global.MathLabBadges=B;
const EB=global.MathLabExamBadges??require('../mathlab/mathlab_exam_badges.js');global.MathLabExamBadges=EB;
const rows=[
 ['112101','加法',4,2,[],10,20,2],['112102','減法',4,1,['112101'],10,20,2],['112103','加法・減法',9,1,['112101','112102'],8,30,3],['112104','分数の加法・減法',34,2,['112103'],6,45,2],['112201','乗法',19,1,['112103'],10,20,2],['112202','除法',10,2,['112201'],8,30,3],['112203','乗法・除法',10,1,['112201','112202'],6,45,2],['112204','分数の乗法・除法',79,1,['112203'],6,45,2]];
const raw=JSON.stringify,clone=structuredClone,pe='1'.repeat(32),ee='2'.repeat(32),ne='3'.repeat(32),iso='2026-12-28T00:01:02+09:00',day='2026-12-28';
const results=[],classes={},mats={},totals={ids:0,sections:0,recordFields:0,badges:0,resetScopes:0,practiceSets:0,examSets:0,examQuestions:0,exerciseQuestions:0};
async function t(name,f){try{await f();results.push({name,pass:true})}catch(e){results.push({name,pass:false,error:e.message});console.error('FAIL',name,e.stack);process.exitCode=1}}
function config(r){
 const [materialId,materialName,idCount,learningStageEnd,prerequisiteMaterials,questionCount,rowTimeSeconds,late]=r,mid=materialId==='112202';
 return {materialId,materialName,generationVersion:7,problemSetId:materialId+'-synthetic',learningStageEnd,learningClearRate:.8,prerequisiteMaterials:[...prerequisiteMaterials],allowedInputKeys:['1','2','3'],supportsExam:true,supportsStageNavigation:true,examConfig:{questionCount,rowTimeSeconds,totalTimeSeconds:300,lpLimit:5,tpLimit:3,rowTimeoutMode:'cumulative',phases:mid?['early','middle','late']:['early','late'],transitions:[...(mid?[{phase:'middle',completedStage:1,cumulativeStars:100}]:[]),{phase:'late',completedStage:late,cumulativeStars:late*100}]}};
}
function gcd(a,b){a=a<0n?-a:a;b=b<0n?-b:b;while(b)[a,b]=[b,a%b];return a}
function answer(terms,ops){
 let [a,b]=terms[0].map(BigInt);
 if(ops[0]==='recip')[a,b]=[b,a];
 else for(let i=0;i<ops.length;i++){const [c,d]=terms[i+1].map(BigInt);switch(ops[i]){case '+':[a,b]=[a*d+b*c,b*d];break;case '-':[a,b]=[a*d-b*c,b*d];break;case '*':[a,b]=[a*c,b*d];break;case '/':[a,b]=[a*d,b*c];break;}}
 if(b<0n){a=-a;b=-b}const g=gcd(a,b);return [Number(a/g),Number(b/g)];
}
function question(terms,ops,id,number=1){return {number,id:String(id),terms:terms.map(x=>Array.isArray(x)?x:[x,1]),ops,answer:answer(terms.map(x=>Array.isArray(x)?x:[x,1]),ops),attrs:{}}}
function witnesses(id){
 const out=[],add=(label,terms,ops)=>out.push({label,q:question(terms,ops,out.length)});
 if(id==='112101'||id==='112102')for(const [i,a,b] of [[0,8,3],[1,8,-3],[2,-8,3],[3,-8,-3]])add(['正正','正負','負正','負負'][i],[a,b],[id==='112101'?'+':'-']);
 if(id==='112103')for(const n of [3,4,5])for(const [k,ops] of [['＋のみ',Array(n-1).fill('+')],['−のみ',Array(n-1).fill('-')],['＋・−混在',Array.from({length:n-1},(_,i)=>i%2===0?'+':'-')]])add(n+'|'+k,Array.from({length:n},(_,i)=>i%2?-i-2:i+2),ops);
 if(id==='112104')for(const type of ['FF','IF','FI','FFF','IFF','FIF','FFI','IIF','IFI','FII'])for(const ops of type.length===2?['+','-']:['++','+-','-+','--'])add(type+'|'+ops,...[Array.from(type,(x,i)=>x==='I'?i+2:[1,i+2]),Array.from(ops)]);
 if(id==='112201')for(const n of [2,3,4])for(const z of [false,true])for(let neg=z||n===2?0:1;neg<=n-Number(z);neg++)add(n+'|'+(z?'有':'無')+'|'+neg,Array.from({length:n},(_,i)=>z&&i===n-1?0:i<neg?-i-2:i+2),Array(n-1).fill('*'));
 if(id==='112202')for(const [label,terms,ops] of [['II整数非零',[6,3],['/']],['II分数',[5,3],['/']],['II零',[0,3],['/']],['RI',[4],['recip']],['RF',[[2,3]],['recip']],['IF整数',[3,[1,2]],['/']],['IF分数',[3,[2,5]],['/']],['FI分数',[[1,2],3],['/']],['FF整数',[[2,3],[1,3]],['/']],['FF分数',[[2,3],[3,5]],['/']]])add(label,terms,ops);
 if(id==='112203')for(const ops of ['*/','/*','//','**/','*/*','/**','*//','/*/','//*','///'])add(ops.length+1+'|'+ops,Array.from({length:ops.length+1},(_,i)=>i%2===0?i+2:-i-2),Array.from(ops));
 if(id==='112204')for(const ops of ['*','/','**','*/','/*','//','***','**/','*/*','/**','*//','/*/','//*','///']){
  const d=Array.from(ops).filter(x=>x==='/').length,m=ops.length+1-d;
  for(let mf=0;mf<=m;mf++)for(let df=0;df<=d;df++){if(mf+df===0)continue;let mi=0,di=0;
   const terms=Array.from({length:ops.length+1},(_,i)=>{const useF=i===0||ops[i-1]==='*'?mi++<mf:di++<df;return useF?[1,i+2]:i+2});
   add(ops+'|'+mf+'|'+df,terms,Array.from(ops));
  }
 }
 return out;
}
// Independent reclassification from terms+operators, never trusts q.id.
function classify(id,q){const {terms,ops}=q,n=terms.length,a=answer(terms,ops),fs=terms.map(x=>x[1]===1?'I':'F').join('');
 const op=ops.join('');
 if(id==='112101'||id==='112102')return (terms[0][0]<0?'負':'正')+(terms[1][0]<0?'負':'正');
 if(id==='112103')return n+'|'+(ops.every(x=>x==='+')?'＋のみ':ops.every(x=>x==='-')?'−のみ':'＋・−混在');
 if(id==='112104')return fs+'|'+op;
 if(id==='112201')return n+'|'+(terms.some(x=>x[0]===0)?'有':'無')+'|'+terms.filter(x=>x[0]<0).length;
 if(id==='112202')return ops[0]==='recip'?'R'+fs:fs+(a[0]===0?'零':a[1]===1?'整数'+(fs==='II'?'非零':''):'分数');
 if(id==='112203')return n+'|'+op;
 if(id==='112204')return op+'|'+terms.filter((x,i)=>x[1]!==1&&(i===0||ops[i-1]==='*')).length+'|'+terms.filter((x,i)=>x[1]!==1&&i>0&&ops[i-1]==='/').length;
}
function fixture(r){
 const metadata=config(r),id=r[0],k=r[2];let generated=0,validated=0;
 // Deliberately synthetic, class-independent integer additions; not formal
 // material generation. The 169 formal structural witnesses are separate.
 const seedNum=s=>Array.from(s).reduce((n,x)=>(n*33+x.charCodeAt(0))%1000003,5381);
 const mathkey=q=>q.terms.map(([a,b])=>a+'/'+b).join(',')+'|'+q.ops.join('');
 const generate=req=>{generated++;const off=seedNum(req.seed),start=req.mode==='practice'?(req.phase-1)*100:0;return {material:id,mode:req.mode,phase:req.phase,seed:req.seed,generationVersion:metadata.generationVersion,problemSetId:metadata.problemSetId,plan:{synthetic:true},questions:Array.from({length:req.count},(_,i)=>question([1+off+i+start,2+i+start],['+'],i%k,start+i+1))}};
 const validate=(req,set)=>{validated++;const keys=new Set(req.previous.map(mathkey));const errors=[];for(const q of set.questions){if(q.answer[1]!==1||q.answer[0]!==q.terms[0][0]+q.terms[1][0]||q.id!==(String((q.number-1)%100%k))||keys.has(mathkey(q)))errors.push('synthetic-independent');keys.add(mathkey(q))}return {ok:!errors.length,errors}};
 return {metadata,generate,validate,getQuestionIdentity:mathkey,getQuestionLabel:q=>q.terms.map(x=>x[0]).join('+'),getInitialStage:()=>0,getIncorrectStage:()=>1,getForcedStage:()=>2,getNormalHint:()=>null,getForcedHint:()=>null,getOperationHint:()=>null,getForcedModel:c=>c.currentStage==='final'?String(c.question.answer[0]):'synthetic intermediate',judgeInput:c=>c.input===String(c.question.answer[0])?{result:'correct',stage:3}:c.input==='step'?{result:'intermediate',stage:2}:c.input==='pending'?{result:'pending',stage:null,reason:'requiredStep'}:{result:'incorrect',stage:null},counts:()=>({generated,validated})};
}
function project(set){const questionOrder=set.questions.map(q=>'q'+String(q.number).padStart(3,'0'));return {roundNumber:set.phase,questions:Object.fromEntries(set.questions.map((q,i)=>[questionOrder[i],clone(q)])),questionOrder,progress:{},currentQuestionIndex:0,noMissClearCount:0,clearCount:0,generationVersion:set.generationVersion,problemSetId:set.problemSetId,seed:set.seed,plan:clone(set.plan)}}
function record(r,round){const d=S.newRecord({materialId:r[0],practiceEpoch:pe,examEpoch:ee});d.round.currentRound=round;d.unknown={preserve:[1,null]};return d}
const lookup=(a,phase)=>({material:a.metadata.materialId,mode:'exam',phase,seed:'a'.repeat(32),count:a.metadata.examConfig.questionCount,previous:[]});
const policy=(m,d,member='1234')=>P.evaluate({metadata:m,raw:raw(d),member,storageWritable:true});
async function accessFixture(code,shape){
 const ctx={URL,console};ctx.window=ctx;
 const inputAdapters=Object.fromEntries(rows.map(r=>[r[0],shape==='nested'?{metadata:config(r)}:config(r)]));
 ctx.adapterJson=raw(inputAdapters);
 ctx.document={baseURI:'https://invalid.example/mathlab/index.html',currentScript:{src:'https://invalid.example/mathlab/mathlab_access.js'},createElement(){return {remove(){}}},head:{appendChild(script){const id=script.src.match(/(\d{6})_mathlab/)[1];ctx.MathLabMaterial=adapters[id];script.onload();}}};
 vm.createContext(ctx);
 const adapters=vm.runInContext('JSON.parse(adapterJson)',ctx);
 vm.runInContext(fs.readFileSync(__dirname+'/../mathlab/mathlab_engine.js','utf8'),ctx);vm.runInContext(code,ctx);
 // current global adapter fast path as well as script loader of other IDs.
 ctx.MathLabMaterial=adapters['112101'];return {api:ctx.MathLabAccess,ctx,adapters};
}
async function main(){
 const code=fs.readFileSync(process.env.MATHLAB_INTEGRATION_ACCESS_OVERRIDE??__dirname+'/../mathlab/mathlab_access.js','utf8');
 for(const shape of ['legacy','nested'])await t('access actual module '+shape+' metadata loader across all eight + prerequisite check',async()=>{
  const {api,ctx,adapters}=await accessFixture(code,shape);const cache=new Map();
  for(const r of rows){const m=await api.loadMaterial(r[0]);A.equal(m.materialId,r[0]);A.equal(m.learningStageEnd,r[3]);A.deepEqual(Array.from(m.prerequisiteMaterials),r[4]);cache.set(r[0],m)}
  A.strictEqual(ctx.MathLabMaterial,adapters['112101']);
  const storage={getItem:key=>key==='mathlab_number'?'1234':null};
  A.equal((await api.evaluate('112101',{storage})).allowed,true);const locked=await api.evaluate('112104',{storage});A.equal(locked.reason,'locked');
 });
 await t('access nested metadata invalid or conflicting ID cannot fallback to flat fields',async()=>{
  for(const broken of ['null','wrong ID','bad TP']){
   const {api,ctx,adapters}=await accessFixture(code,'nested');
   if(broken==='null')adapters['112104'].metadata=null;
   else if(broken==='wrong ID')adapters['112104'].metadata.materialId='112105';
   else adapters['112104'].metadata.examConfig.tpLimit=2;
   Object.assign(adapters['112104'],config(rows[3]));
   await A.rejects(()=>api.loadMaterial('112104'));
   A.strictEqual(ctx.MathLabMaterial,adapters['112101']);
  }
 });
 for(const r of rows){const [id,name,n,s,prereq,count,row,late]=r,m=config(r);mats[id]=m;
  await t(id+' metadata exact, common schema expected and mismatch rejection',()=>{
   A.equal(Engine.metadataValid(m),true);A.equal(Engine.metadataMatchesExpected(m,config(r)),true);A.equal(P.configurationValid(m,config(r)),true);
   A.deepEqual(S.MATERIALS[id],{questionCount:count,idCount:n,phases:m.examConfig.phases});
   for(const mut of [v=>v.generationVersion=0,v=>v.problemSetId='',v=>v.learningStageEnd=6,v=>v.examConfig.tpLimit=2,v=>v.examConfig.rowTimeoutMode='consecutive']){const x=clone(m);mut(x);A.equal(Engine.metadataValid(x),false)}
   for(const mut of [v=>v.examConfig.questionCount++,v=>v.examConfig.rowTimeSeconds++,v=>v.prerequisiteMaterials=['999999'],v=>v.learningStageEnd=m.learningStageEnd===1?2:1]){const x=clone(m);mut(x);A.equal(Engine.metadataMatchesExpected(x,config(r)),false)}
  });
  await t(id+' formal ID registry, unique structural classes, exact mathematical witnesses (not production distribution)',()=>{
   const ws=witnesses(id);A.equal(ws.length,n);A.equal(new Set(ws.map(x=>x.label)).size,n);A.deepEqual(ws.map(x=>x.q.id),Array.from({length:n},(_,i)=>String(i)));
   for(const v of ws){A.equal(classify(id,v.q),v.label);A.deepEqual(v.q.answer,answer(v.q.terms,v.q.ops));A.equal(Engine.exact(v.q),true);const bad=clone(v.q);bad.answer=[(v.q.answer[0]+v.q.answer[1])*2+1,1];if(raw(bad.answer)===raw(v.q.answer))bad.answer=[99999,1];A.equal(Engine.exact(bad),false)}
   totals.ids+=ws.length;classes[id]=ws.map(x=>({id:x.q.id,classification:x.label,witness:x.q}));
  });
  const a=fixture(r);let practice;
  await t(id+' S1..5 deterministic generation with independent validator and earlier-stage input',async()=>{
   for(let phase=1;phase<=5;phase++){
    const first=await Engine.generateRound({roundNumber:phase,studentId:'A'},a),second=await Engine.generateRound({roundNumber:phase,studentId:'B',date:'2099'},fixture(r));
    A.equal(first.ok,true);A.deepEqual(first,second);A.equal(first.set.seed,'mathlab:'+id+':7:'+phase+':practice');A.deepEqual(first.set.questions.map(q=>q.number),Array.from({length:100},(_,i)=>100*(phase-1)+i+1));A.equal(Engine.isCompatibleRound(first.set,m),true);
    totals.practiceSets++;totals.exerciseQuestions+=100;if(phase===1)practice=first.set;
   }
   A.equal(a.counts().generated,a.counts().validated);
   for(const mutate of [s=>s.seed='wrong',s=>s.questions[0].answer=[0,1],s=>s.questions[0].id='10000']){const b=fixture(r),g=b.generate;b.generate=req=>{const set=g(req);mutate(set);return set};A.equal((await Engine.generateRound({roundNumber:1},b)).ok,false)}
   const no=fixture(r);delete no.validate;A.equal((await Engine.generateRound({roundNumber:1},no)).code,'INVALID_SETTINGS');
  });
  let data=practice?record(r,project(practice)):null;
  await t(id+' combined judgment -> ☆ saved -> retry ★ -> first/latest separation -> completion -> next stage',async()=>{
   A.ok(data);const key=data.round.currentRound.questionOrder[0],q=data.round.currentRound.questions[key],input=String(q.answer[0]),attempt=J.create({adapter:a,question:q,mode:'practice',roundNumber:1,token:'t'});
   const args={materialId:id,resetEpoch:pe,generationVersion:7,problemSetId:m.problemSetId,roundNumber:1,questionId:key,materialIncorrectCount:1,now:iso,learningStageEnd:s};
   const wrong=attempt.begin('wrong','t');A.equal(wrong.ok,true);const rawBefore=raw(data),failed=attempt.finish(wrong,{saved:false,token:'t'});A.equal(failed.code,'SAVE_FAILED');A.equal(raw(data),rawBefore);
   const one=attempt.begin('wrong','t');const candidate=R.preparePracticeCommit(raw(data),{...args,correct:false});data=JSON.parse(candidate.raw);attempt.finish(one,{saved:true,token:'t'});
   const good=attempt.begin(input,'t');const finished=R.preparePracticeCommit(raw(data),{...args,correct:true});data=JSON.parse(finished.raw);attempt.finish(good,{saved:true,token:'t'});
   A.equal(data.round.currentRound.progress[key].hasFirstAttemptMistake,true);A.equal(data.round.currentRound.progress[key].latestClearNoMiss,false);
   const retry=R.preparePracticeCommit(raw(data),{...args,correct:true,materialIncorrectCount:0,retryingClear:true});data=JSON.parse(retry.raw);A.equal(data.round.currentRound.noMissClearCount,0);A.equal(data.round.currentRound.clearCount,1);A.equal(data.round.currentRound.progress[key].latestClearNoMiss,true);
   for(const k of data.round.currentRound.questionOrder.slice(1))data=JSON.parse(R.preparePracticeCommit(raw(data),{...args,questionId:k,correct:true,materialIncorrectCount:0}).raw);
   A.equal(data.round.currentRound.noMissClearCount,99);A.equal(data.round.currentRound.clearCount,1);A.equal(data.round.currentRound.completedAt,iso);A.equal(global.MathLabAccess.stageCounts(data,1).starCount,100);A.equal(policy(m,data).allowed,true);
   const next=await Engine.generateRound({roundNumber:2},a);A.equal(next.ok,true);
   const old=raw(data);const fail=fixture(r);fail.generate=()=>({ok:false,code:'SEARCH_LIMIT_UNPROVEN'});A.equal((await Engine.generateRound({roundNumber:2},fail)).ok,false);A.equal(raw(data),old);
   const advance=R.prepareStageAdvance(raw(data),{...args,currentStage:1,verifiedRound:project(next.set)});data=JSON.parse(advance.raw);A.equal(data.round.currentRound.roundNumber,2);A.equal(data.round.roundRecords[0].noMissClearCount,99);A.equal(data.round.roundRecords[0].clearCount,1);A.equal(data.round.currentRound.progress[key],undefined);A.equal(global.MathLabAccess.stageCounts(data,1).starCount,100);
  });
  await t(id+' all five stage completion, progress award exact boundary, 500 maximum and phase progression',async()=>{
   A.ok(data);A.equal(data.round.currentRound.roundNumber,2);
   const thresholds={learning:100*s,proficiency:100*s+(500-100*s)/2,mastery:500};
   for(let stage=2;stage<=5;stage++){
    A.equal(data.round.currentRound.roundNumber,stage);
    const args={materialId:id,resetEpoch:pe,generationVersion:7,problemSetId:m.problemSetId,roundNumber:stage,materialIncorrectCount:0,now:iso,learningStageEnd:s,correct:true};
    for(const [i,key] of data.round.currentRound.questionOrder.entries()){
     const cumulative=(stage-1)*100+i+1,prior=raw(data),commit=R.preparePracticeCommit(prior,{...args,questionId:key});A.equal(raw(data),prior);data=JSON.parse(commit.raw);
     const award=Object.keys(thresholds).filter(k=>thresholds[k]===cumulative);
     if(award.length)A.equal(commit.award?.notification,award.at(-1));else A.equal(commit.award?.notification??null,null);
     for(const [kind,threshold] of Object.entries(thresholds))A.equal(data.badges[kind]!==null,cumulative>=threshold);
    }
    A.equal(data.round.currentRound.completedAt,iso);A.equal(data.round.roundRecords.at(-1).roundNumber,stage);A.equal(B.inspect(data,s).starCount,stage*100);
    const expectedPhase=m.examConfig.transitions.filter(x=>x.completedStage<=stage).at(-1)?.phase??'early';A.equal(policy(m,data).phase,expectedPhase);
    if(stage<5){const next=await Engine.generateRound({roundNumber:stage+1},fixture(r));A.equal(next.ok,true);data=JSON.parse(R.prepareStageAdvance(raw(data),{...args,currentStage:stage,verifiedRound:project(next.set)}).raw);}
   }
   A.equal(B.inspect(data,s).starCount,500);A.equal(data.round.roundRecords.length,5);A.throws(()=>R.prepareStageAdvance(raw(data),{materialId:id,resetEpoch:pe,generationVersion:7,problemSetId:m.problemSetId,currentStage:5,verifiedRound:{},now:iso}));
  });
  for(const phase of m.examConfig.phases)await t(id+' '+phase+' generated -> runtime -> immutable formal result -> combined record/badge -> review',async()=>{
   const set=await Engine.execute(lookup(a,phase),a);A.equal(set.ok,true);const b=record(r,project(practice));const v=b.exam.phases[phase];
   Object.assign(v,{examCount:9,clearCount:9,noMistakeClearCount:9,totalCorrect:9*count,bestTime:2000,lastExamAt:iso,currentConsecutiveCorrectCount:0,consecutiveCorrectRecord:count});
   b.exam.summary.consecutiveCorrectRecord=count;
   const run=X.create({now:()=>0}),begin=run.begin({phase,examConfig:m.examConfig,streaks:{phase:{current:0,max:count},material:{current:0,max:count}}}),token=begin.state.token;
   A.equal(run.generationSucceeded(token).ok,true);A.equal(run.firstRendered(token,0).ok,true);
   for(let i=0;i<count;i++){
    const q=set.set.questions[i],state=run.snapshot();
    const verdict=Engine.judgeInput({question:q,input:String(q.answer[0]),mode:'exam',phase,roundNumber:null,acceptedSteps:[],acceptedStageSteps:[],answerHistory:[],reachedStage:0,currentStage:0,stageIncorrectCount:0,materialIncorrectCount:0,forceTarget:null},a);A.equal(verdict.result,'correct');
    const res=run.judge({token,rowEpoch:state.rowEpoch,at:(i+1)*100,verdict,input:String(q.answer[0]),inputRevision:i+1});A.equal(res.ok,true);
   }
   const end=run.snapshot().terminal;A.equal(end.reason,'clear');A.equal(end.perfect,true);A.equal(end.elapsedMs,count*100);
   const o=X.freezeFormalOutcome({terminal:end,verifiedSet:set.set,examId:C.createHash('md5').update(id+phase).digest('hex'),examDate:iso,configVersion:'synthetic',questionIdentities:set.set.questions.map(q=>Engine.getQuestionIdentity(a,q,{mode:'exam',phase}))});
   A.equal(Object.isFrozen(o),true);const before=raw(b);const save=R.prepareExamResult(before,{materialId:id,resetEpoch:ee,result:o});const d=JSON.parse(save.raw);
   A.equal(raw(b),before);A.deepEqual(d.exam.phases[phase],{examCount:10,clearCount:10,noMistakeClearCount:10,totalCorrect:10*count,bestTime:count*100,lastExamAt:iso,currentConsecutiveCorrectCount:count,consecutiveCorrectRecord:count});
   A.deepEqual(d.exam.summary,{currentConsecutiveCorrectCount:count,consecutiveCorrectRecord:count});A.deepEqual(d.practice,b.practice);A.deepEqual(d.round,b.round);A.deepEqual(d.badges,b.badges);
   A.deepEqual(d.examBadges,{attempt:[day,null,null],clear:[day,null,null],perfect:[day,null,null]});A.equal(save.awards.length,3);A.equal(X.reviewQuestions(d.exam.history).length,count);A.equal(R.prepareExamResult(save.raw,{materialId:id,resetEpoch:ee,result:o}).alreadySaved,true);
   A.equal(R.inspectExam(save.raw,{materialId:id,phase}).totals.examCount,10);
   const e=S.prepareResetCommit(save.raw,{materialId:id,activity:'exam',expectedRaw:save.raw,member:'9999',expectedPracticeEpoch:pe,expectedExamEpoch:ee,metadata:m,epoch:ne});A.throws(()=>R.prepareExamResult(e.raw,{materialId:id,resetEpoch:ee,result:o}));
   totals.sections++;totals.recordFields+=8;totals.examSets++;totals.examQuestions+=count;
  });
  await t(id+' 12 badge definitions + 2 material streak fields, both manual resets and read-only inspect',()=>{
   const d=record(r,project(practice)),before=raw(d),badge=B.inspect(d,s),exam=EB.inspect(d,{materialId:id});
   A.deepEqual(badge.thresholds,{learning:100*s,proficiency:100*s+(500-100*s)/2,mastery:500});
   A.equal(Object.keys(badge.badges).length,3);A.equal(Object.values(exam.series).reduce((n,x)=>n+x.levels.length,0),9);A.equal(Object.keys(d.exam.summary).length,2);A.equal(raw(d),before);totals.badges+=12;totals.recordFields+=2;
   for(const activity of ['practice','exam']){
    const z=S.prepareResetCommit(before,{materialId:id,activity,expectedRaw:before,member:'9999',expectedPracticeEpoch:pe,expectedExamEpoch:ee,metadata:m,...(activity==='practice'?{verifiedSet:practice}:{}),epoch:ne}),next=JSON.parse(z.raw);
    const keep=activity==='practice'?['exam','examBadges']:['practice','round','badges'];for(const key of [...keep,'unknown'])A.deepEqual(next[key],d[key]);A.equal(next[activity].resetEpoch,ne);A.equal(raw(d),before);totals.resetScopes++;
   }
  });
 }
 await t('exact integration coverage totals',()=>{A.deepEqual(totals,{ids:169,sections:17,recordFields:152,badges:96,resetScopes:16,practiceSets:40,examSets:17,examQuestions:136,exerciseQuestions:4000})});
 const files=['mathlab_engine.js','mathlab_access.js','mathlab_storage_schema.js','mathlab_exam_policy.js','mathlab_records.js','mathlab_judgment.js','mathlab_exam_runtime.js','mathlab_badges.js','mathlab_exam_badges.js'];
 const sources=Object.fromEntries(files.map(n=>[n,C.createHash('sha256').update(fs.readFileSync(__dirname+'/../mathlab/'+n)).digest('hex')]));
 sources['mathlab_access.js']=C.createHash('sha256').update(code).digest('hex');
 const out={total:results.length,pass:results.filter(x=>x.pass).length,fail:results.filter(x=>!x.pass).length,totals,sources,classes,metadata:mats,cases:results};console.log(JSON.stringify({total:out.total,pass:out.pass,fail:out.fail,totals}));
 const i=process.argv.indexOf('--json');if(i>=0)fs.writeFileSync(process.argv[i+1],JSON.stringify(out,null,2)+'\n');
}
main().catch(e=>{console.error(e);process.exitCode=1});
