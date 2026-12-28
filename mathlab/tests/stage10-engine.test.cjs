const test=require("node:test"),assert=require("node:assert/strict"),E=require("../mathlab_engine.js");
const q=(number=1)=>({number,id:"0",terms:[[1,2],[1,3]],ops:["+"],answer:[5,6],attrs:{}});
const approved={112101:[10,20,2,[],2],112102:[10,20,1,["112101"],2],112103:[8,30,1,["112101","112102"],3],112104:[6,45,2,["112103"],2],112201:[10,20,1,["112103"],2],112202:[8,30,2,["112201"],3],112203:[6,45,1,["112201","112202"],2],112204:[6,45,1,["112203"],2]};
function adapter(id="112101",count=10){const [n,row,stage,pre,late]=approved[id]??[count,20,1,[],2];const mid=id==="112202";const metadata={materialId:id,materialName:"synthetic",generationVersion:1,problemSetId:"test",learningStageEnd:stage,learningClearRate:.8,prerequisiteMaterials:[...pre],allowedInputKeys:[],supportsExam:true,supportsStageNavigation:true,examConfig:{phases:mid?["early","middle","late"]:["early","late"],questionCount:n,rowTimeSeconds:row,totalTimeSeconds:300,lpLimit:5,tpLimit:3,rowTimeoutMode:"cumulative",transitions:[...(mid?[{phase:"middle",completedStage:1,cumulativeStars:100}]:[]),{phase:"late",completedStage:late,cumulativeStars:late*100}]}};return {metadata,generate:r=>({...r,previous:undefined,generationVersion:1,problemSetId:"test",plan:{},questions:Array.from({length:r.count},(_,i)=>q(i+1+(r.mode==="practice"?(r.phase-1)*100:0)))}),validate:()=>({ok:true,errors:[]})}}
function fixture(id,count){const a=adapter(id,count),g=a.generate;a.generate=r=>{const s=g(r);delete s.previous;return s};return a}
const req=a=>({material:a.metadata.materialId,mode:"exam",phase:"early",seed:"test",count:a.metadata.examConfig.questionCount,previous:[]});
for(const [id,count] of [["112101",10],["112102",10],["112103",8],["112104",6],["112201",10],["112202",8],["112203",6],["112204",6],["999901",3],["999902",4],["999903",5]])test("synthetic contract "+id,async()=>{const a=fixture(id,count);assert.equal((await E.execute(req(a),a)).ok,true);const x=await E.generateRound({roundNumber:5},a),y=await E.generateRound({roundNumber:5},a);assert.equal(x.ok,true);assert.deepEqual(x,y);assert.equal(E.isCompatibleRound(x.set,a.metadata),true)});
test("exact rational",()=>{assert(E.exact(q()));assert(!E.exact({...q(),answer:[1,1]}));assert(!E.exact({...q(),terms:[[1,1],[0,1]],ops:["/"]}));assert(E.exact({...q(),terms:[[-2,3]],ops:["recip"],answer:[-3,2]}));assert(!E.question({...q(),terms:Array(2)}))});
test("deterministic RNG",()=>{const a=E.rngFor("abc"),b=E.rngFor("abc");for(let i=0;i<1000;i++){const x=a();assert.equal(x,b());assert(x>=0&&x<1)}});
for(const kind of ["wrong answer","sparse","wrong seed","validator rejection","validator throws","generator throws","missing validator"])test(kind,async()=>{const a=fixture(),g=a.generate;if(kind==="validator rejection")a.validate=()=>({ok:false,errors:[]});else if(kind==="validator throws")a.validate=()=>{throw Error()};else if(kind==="generator throws")a.generate=()=>{throw Error()};else if(kind==="missing validator")delete a.validate;else a.generate=r=>{const s=g(r);if(kind==="wrong answer")s.questions[0].answer=[1,1];if(kind==="sparse")delete s.questions[0];if(kind==="wrong seed")s.seed="other";return s};assert.equal((await E.execute(req(a),a)).ok,false)});
const context=()=>({question:q(),input:"5/6",mode:"practice",phase:null,roundNumber:1,acceptedSteps:[],acceptedStageSteps:[],answerHistory:[],reachedStage:0,currentStage:0,stageIncorrectCount:0,materialIncorrectCount:0,forceTarget:null});
test("empty input and model",()=>{const a={judgeInput:()=>{throw Error("called")},getForcedModel:()=>"5/6"};assert.equal(E.judgeInput({...context(),input:""},a).result,"ignored");assert.equal(E.getForcedModel(a,context()),"5/6")});

// Additional regressions: preserve the original 21 tests above, using valid fixtures.
// Independent audit T019–T222 discrepancies are grouped by contract/responsibility.
for(const [id,config] of Object.entries(approved)){
 test("approved metadata "+id,()=>{const [n,row,stage,pre,late]=config,mid=id==="112202";const m=fixture(id,n).metadata;
 const expected={materialId:id,learningStageEnd:stage,learningClearRate:.8,prerequisiteMaterials:pre,supportsExam:true,examConfig:{phases:mid?["early","middle","late"]:["early","late"],questionCount:n,rowTimeSeconds:row,totalTimeSeconds:300,lpLimit:5,tpLimit:3,rowTimeoutMode:"cumulative",transitions:[...(mid?[{phase:"middle",completedStage:1,cumulativeStars:100}]:[]),{phase:"late",completedStage:late,cumulativeStars:late*100}]}};
 assert(E.metadataMatchesExpected(m,expected));});
}
for(const [label,mutation] of [
 ["null prerequisite",m=>m.prerequisiteMaterials=[null]],["numeric prerequisite",m=>m.prerequisiteMaterials=[112101]],
 ["short prerequisite",m=>m.prerequisiteMaterials=["123"]],["self prerequisite",m=>m.prerequisiteMaterials=[m.materialId]],
 ["duplicate prerequisite",m=>m.prerequisiteMaterials=["112101","112101"]],["sparse prerequisite",m=>m.prerequisiteMaterials=Array(1)],
 ["sparse input keys",m=>m.allowedInputKeys=Array(2)],["sparse phases",m=>m.examConfig.phases=Array(1)],
 ["sparse transitions",m=>m.examConfig.transitions=Array(1)],["reverse phases",m=>m.examConfig.phases=["late","early"]],
 ["missing transition",m=>m.examConfig.transitions=[]],["duplicate transition",m=>m.examConfig.transitions.push({...m.examConfig.transitions[0]})],
 ["early transition",m=>m.examConfig.transitions[0].phase="early"],["middle transition missing",m=>m.examConfig.phases=["early","middle","late"]],
 ["reversed transition",m=>{m.examConfig.phases=["early","middle","late"];m.examConfig.transitions=[{phase:"middle",completedStage:3,cumulativeStars:300},{phase:"late",completedStage:2,cumulativeStars:200}] }],
])test("reject metadata "+label,async()=>{const a=fixture("112102",10);mutation(a.metadata);assert(!E.metadataValid(a.metadata));assert.equal((await E.execute(req(a),a)).code,"INVALID_SETTINGS")});
for(const [label,mutation] of [
 ["precondition",m=>m.prerequisiteMaterials=[]],["question count",m=>m.examConfig.questionCount=9],["row seconds",m=>m.examConfig.rowTimeSeconds=30],
 ["transition stage",m=>m.examConfig.transitions[0].completedStage=3],["transition stars",m=>m.examConfig.transitions[0].cumulativeStars=100],
])test("approved discrepancy "+label,()=>{const a=fixture("112102",10),expected=structuredClone(a.metadata);mutation(a.metadata);assert(!E.metadataMatchesExpected(a.metadata,expected))});
test("approved discrepancy middle phase",()=>{const a=fixture("112202",8),expected=structuredClone(a.metadata);a.metadata.examConfig.phases=["early","late"];a.metadata.examConfig.transitions=a.metadata.examConfig.transitions.filter(t=>t.phase!=="middle");assert(!E.metadataMatchesExpected(a.metadata,expected))});
for(const [label,mutation] of [
 ["S1 with previous",r=>({...r,mode:"practice",phase:1,count:100,previous:[q()]})],
 ["S2 without previous",r=>({...r,mode:"practice",phase:2,count:100})],
 ["partial exam previous",r=>({...r,previous:[q()]})],
 ["duplicate exam number",r=>({...r,previous:Array.from({length:r.count},()=>q(1))})],
])test("reject history "+label,async()=>{const a=fixture();assert.equal((await E.execute(mutation(req(a)),a)).code,"INVALID_REQUEST")});
test("complete exam previous accepted",async()=>{const a=fixture();assert((await E.execute({...req(a),previous:Array.from({length:10},(_,i)=>q(i+1))},a)).ok)});
test("complete practice previous accepted",async()=>{const a=fixture();assert((await E.execute({...req(a),mode:"practice",phase:2,count:100,previous:Array.from({length:100},(_,i)=>q(i+1))},a)).ok)});
test("metadata mutation during generate",async()=>{const a=fixture(),g=a.generate;a.generate=r=>{a.metadata.generationVersion=2;return {...g(r),generationVersion:2}};assert.equal((await E.execute(req(a),a)).code,"VALIDATION_FAILURE")});
test("metadata mutation during validate",async()=>{const a=fixture();a.validate=()=>{a.metadata.problemSetId="changed";return {ok:true,errors:[]}};assert.equal((await E.execute(req(a),a)).code,"VALIDATION_FAILURE")});
test("metadata mutation during multi-stage practice",async()=>{const a=fixture(),g=a.generate;let calls=0;a.generate=r=>{calls++;if(r.phase===2)a.metadata.generationVersion=2;return {...g(r),generationVersion:a.metadata.generationVersion}};assert.equal((await E.generateRound({roundNumber:5},a)).code,"VALIDATION_FAILURE");assert.equal(calls,2)});
for(const x of [null,undefined,3,[],{}])test("invalid generateRound "+JSON.stringify(x),async()=>{const a=fixture();const o=await E.generateRound(x,a);assert.equal(o.ok,false);assert(["INVALID_REQUEST","INVALID_PHASE"].includes(o.code))});
const judgeAdapter=()=>({...fixture("112102",10),judgeInput:()=>({result:"correct",stage:null}),getInitialStage:()=>0,getForcedStage:()=>1,getIncorrectStage:()=>2,getNormalHint:()=>"hint",getForcedHint:()=>"hint",getOperationHint:()=>null,getForcedModel:()=>"5/6",getQuestionIdentity:(q,c)=>c?.mode==="exam"?c.phase:q.id});
for(const [label,mut] of [
 ["acceptedSteps missing",x=>delete x.acceptedSteps],["acceptedSteps type",x=>x.acceptedSteps=[1]],["acceptedSteps sparse",x=>x.acceptedSteps=Array(1)],
 ["acceptedStageSteps missing",x=>delete x.acceptedStageSteps],["acceptedStageSteps type",x=>x.acceptedStageSteps=[{input:1,stage:"x"}]],
 ["answerHistory missing",x=>delete x.answerHistory],["answerHistory type",x=>x.answerHistory="bad"],["reachedStage missing",x=>delete x.reachedStage],
 ["reachedStage neg",x=>x.reachedStage=-1],["currentStage type",x=>x.currentStage={}],["stageIncorrectCount negative",x=>x.stageIncorrectCount=-1],
 ["materialIncorrectCount type",x=>x.materialIncorrectCount="2"],["forceTarget missing",x=>delete x.forceTarget],["forceTarget invalid",x=>x.forceTarget=NaN],
 ["unsupported middle",x=>{x.mode="exam";x.phase="middle";x.roundNumber=null}],
])test("reject judge context "+label,()=>{const a=judgeAdapter(),c=context();mut(c);let calls=0;a.judgeInput=()=>{calls++;return {result:"correct",stage:null}};assert.throws(()=>E.judgeInput(c,a),TypeError);assert.equal(calls,0)});
for(const result of [{result:"intermediate",stage:-1},{result:"incorrect",stage:null,reason:{}},{result:"intermediate",stage:1,answerStage:"x"}])test("reject judge result "+JSON.stringify(result),()=>{const a=judgeAdapter();a.judgeInput=()=>result;assert.throws(()=>E.judgeInput(context(),a),TypeError)});
for(const method of ["getInitialStage","getForcedStage","getIncorrectStage","getNormalHint","getForcedHint","getOperationHint","getForcedModel"])test("reject support context "+method,()=>{const a=judgeAdapter();assert.throws(()=>E[method](a,null),TypeError);assert.throws(()=>E[method](a,{...context(),stageIncorrectCount:-1}),TypeError)});
test("target model with normal manual progress",()=>{const a=judgeAdapter(),c={...context(),currentStage:1,stageIncorrectCount:2,materialIncorrectCount:2};let calls=0;a.judgeInput=()=>{calls++;return {result:"correct",stage:null}};assert.equal(E.getForcedModel(a,c),"5/6");assert.equal(calls,0);assert.equal(c.stageIncorrectCount,2)});
test("phase-specific identity context valid/reject invalid supplied",()=>{const a=judgeAdapter();assert.equal(E.getQuestionIdentity(a,q(),{mode:"exam",phase:"early"}),"early");assert.throws(()=>E.getQuestionIdentity(a,q(),{mode:"exam",phase:"middle"}),TypeError)});
test("independent material validator rejects out-of-domain identifier",async()=>{const a=fixture(),g=a.generate;a.generate=r=>{const s=g(r);s.questions[0].id="999999";return s};a.validate=(_r,s)=>({ok:s.questions.every(q=>q.id==="0"),errors:s.questions.some(q=>q.id!=="0")?[{code:"id"}]:[]});assert.equal((await E.execute(req(a),a)).code,"VALIDATION_FAILURE")});
