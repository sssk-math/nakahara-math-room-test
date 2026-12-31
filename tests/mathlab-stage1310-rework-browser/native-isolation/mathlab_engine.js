/* MathLAB common engine — stage 10 foundation. */
(function(root){
"use strict";
const phases=["early","middle","late"];
const linear=()=>typeof module==="object"&&module.exports?require("./mathlab_linear.js"):root.MathLABLinear;
const errors=new Set("INVALID_REQUEST INVALID_MATERIAL INVALID_MODE INVALID_PHASE INVALID_COUNT INVALID_SETTINGS GENERATOR_FAILURE EXHAUSTED_PROVEN SEARCH_LIMIT_UNPROVEN VALIDATION_FAILURE TIMEOUT WORKER_UNAVAILABLE WORKER_FAILED STALE_RESPONSE INTERNAL".split(" "));
const fail=code=>({ok:false,code});
const plain=x=>x!==null&&typeof x==="object"&&(Object.getPrototypeOf(x)===Object.prototype||Object.getPrototypeOf(x)===null);
const positive=x=>Number.isSafeInteger(x)&&x>0;
const dense=x=>Array.isArray(x)&&Array.from({length:x.length},(_,i)=>Object.hasOwn(x,i)).every(Boolean);
function gcd(a,b){a=a<0n?-a:a;b=b<0n?-b:b;while(b){[a,b]=[b,a%b]}return a}
function rational(x){return dense(x)&&x.length===2&&x.every(Number.isSafeInteger)&&x[1]>0&&gcd(BigInt(x[0]),BigInt(x[1]))===1n}
function json(x,seen=new Set()){if(x===null||typeof x==="string"||typeof x==="boolean")return true;if(typeof x==="number")return Number.isFinite(x);if(!dense(x)&&!plain(x)||seen.has(x))return false;seen.add(x);const ok=Object.values(x).every(v=>json(v,seen));seen.delete(x);return ok}
function question(q){
if(q?.type==="linear")return !!linear()?.validateStructure(q);
if(!plain(q)||(Object.hasOwn(q,"type")&&q.type!=="numeric")||Object.hasOwn(q,"expression")||Object.hasOwn(q,"variable"))return false;
return numericQuestion(q);}
function numericQuestion(q){if(!plain(q)||!positive(q.number)||typeof q.id!=="string"||!/^(0|[1-9][0-9]*)$/.test(q.id)||!dense(q.terms)||!q.terms.length||!q.terms.every(rational)||!dense(q.ops)||!rational(q.answer)||!plain(q.attrs)||!json(q.attrs))return false;
return q.terms.length===1?q.ops.length===1&&q.ops[0]==="recip":q.ops.length===q.terms.length-1&&(q.ops.every(o=>o==="+"||o==="-")||q.ops.every(o=>o==="*"||o==="/"))}
function exact(q){if(q?.type==="linear")return !!linear()?.validateQuestion(q);if(!question(q))return false;let [n,d]=q.terms[0].map(BigInt);if(q.ops[0]==="recip"){[n,d]=[d,n]}else for(let i=0;i<q.ops.length;i++){const [a,b]=q.terms[i+1].map(BigInt);switch(q.ops[i]){case "+":n=n*b+a*d;d*=b;break;case "-":n=n*b-a*d;d*=b;break;case "*":n*=a;d*=b;break;case "/":n*=b;d*=a;break;}if(d===0n)return false;const g=gcd(n,d);n/=g;d/=g;}return d!==0n&&n*BigInt(q.answer[1])===d*BigInt(q.answer[0])}
function rngFor(seed){if(typeof seed!=="string"||!seed.length||seed.length>1024)throw new TypeError("seed");let h=2166136261;for(let i=0;i<seed.length;i++)h=Math.imul(h^seed.charCodeAt(i),16777619);return ()=>{h=(h+0x6D2B79F5)|0;let t=Math.imul(h^(h>>>15),1|h);t^=t+Math.imul(t^(t>>>7),61|t);return ((t^(t>>>14))>>>0)/4294967296}}
function practiceSeed(m,stage){return ["mathlab",m.materialId,m.generationVersion,stage,"practice"].join(":")}
function examSeed(){const b=new Uint8Array(16);root.crypto.getRandomValues(b);return Array.from(b,x=>x.toString(16).padStart(2,"0")).join("")}
// The common engine validates structure; callers supply approved per-material configuration.
const nonnegative=x=>Number.isSafeInteger(x)&&x>=0;
const materialId=x=>typeof x==="string"&&/^\d{6}$/.test(x);
const copy=x=>JSON.parse(JSON.stringify(x));
const typeOfMetadata=m=>m?.questionType??"numeric";
const typeOfQuestion=q=>q?.type??"numeric";
function questionFor(q,m){
 if(!question(q)||typeOfQuestion(q)!==typeOfMetadata(m))return false;
 if(typeOfQuestion(q)==="linear")return !!m&&positive(m.idCount)&&Number(q.id)<m.idCount;
 return true;
}
function immutable(x){if(x&&typeof x==="object"){Object.values(x).forEach(immutable);Object.freeze(x)}return x}
function validPrerequisiteStages(m){
 if(!Object.hasOwn(m,"prerequisiteStages"))return typeOfMetadata(m)!=="linear";
 const p=m.prerequisiteStages;
 return plain(p)&&Object.keys(p).length===m.prerequisiteMaterials.length&&
 m.prerequisiteMaterials.every(id=>Object.hasOwn(p,id)&&dense(p[id])&&p[id].length>0&&
 p[id].every((stage,i)=>positive(stage)&&stage<=5&&(i===0||stage>p[id][i-1])));
}
function validExamConfig(e){
 if(!plain(e)||!dense(e.phases)||!e.phases.length||e.phases[0]!=="early"||
    !e.phases.every((p,i)=>phases.includes(p)&&(i===0||phases.indexOf(e.phases[i-1])<phases.indexOf(p)))||
    e.totalTimeSeconds!==300||e.lpLimit!==5||e.tpLimit!==3||e.rowTimeoutMode!=="cumulative"||
    !dense(e.transitions)||e.transitions.length!==e.phases.length-1)return false;
 const pair=(v)=>plain(v)&&positive(v.questionCount)&&positive(v.rowTimeSeconds);
 if(Object.hasOwn(e,"phaseSettings")){
  const map=e.phaseSettings;
  if(!plain(map)||Object.keys(map).length!==e.phases.length||
     !e.phases.every(p=>Object.hasOwn(map,p)&&pair(map[p])))return false;
  // Compatible duplicated single values are accepted only when the pair is
  // complete and agrees with every phase; partial or conflicting values fail.
  if(Object.hasOwn(e,"questionCount")||Object.hasOwn(e,"rowTimeSeconds")){
   if(!pair(e)||!e.phases.every(p=>map[p].questionCount===e.questionCount&&map[p].rowTimeSeconds===e.rowTimeSeconds))return false;
  }
 }else if(!pair(e))return false;
 return e.transitions.every((tr,i)=>{
   if(!plain(tr)||tr.phase!==e.phases[i+1]||!nonnegative(tr.completedStage)||tr.completedStage>5||
      !nonnegative(tr.cumulativeStars)||tr.cumulativeStars>500)return false;
   const prior=i?e.transitions[i-1]:null;
   return !prior||(tr.completedStage>=prior.completedStage&&tr.cumulativeStars>=prior.cumulativeStars&&
      (tr.completedStage>prior.completedStage||tr.cumulativeStars>prior.cumulativeStars));
 });
}
// Return the selected immutable configuration with the legacy count/time
// interface. The map is not included in this memory projection: a selected
// phase can never be misinterpreted as simultaneous legacy settings.
function resolveExamConfig(metadataOrConfig,phase){
 try{
  const e=metadataOrConfig?.examConfig??metadataOrConfig;
  if(!validExamConfig(e)||!e.phases.includes(phase)||!json(e))return null;
  const c=copy(e),selected=e.phaseSettings?.[phase]??e;
  delete c.phaseSettings;
  c.questionCount=selected.questionCount;c.rowTimeSeconds=selected.rowTimeSeconds;
  return immutable(c);
 }catch{return null}
}
function resolveMaxInputNodes(m){
 if(!plain(m))return null;
 if(!Object.hasOwn(m,"maxInputNodes"))return 35;
 return positive(m.maxInputNodes)&&m.maxInputNodes<=1024?m.maxInputNodes:null;
}
function pendingSupportConfig(m){
 if(!plain(m)||!Object.hasOwn(m,"pendingSupport"))return null;
 const cfg=m.pendingSupport,keys=["reason","firstMessage","modelMessage"];
 if(!plain(cfg)||!keys.every(k=>Object.hasOwn(cfg,k)&&typeof cfg[k]==="string"&&cfg[k].trim()&&cfg[k].length<=200))return null;
 // The original ungrouped numeric policy remains exactly the three-key form.
 const grouped=Object.hasOwn(cfg,"grouped");
 return Object.keys(cfg).length===keys.length+(grouped?1:0)&&(!grouped||cfg.grouped===true)?cfg:null;
}
function groupTarget(v){return v==="M"||v==="N"||v==="MN";}
function metadataValid(m){
 if(!plain(m)||resolveMaxInputNodes(m)===null||!materialId(m.materialId)||(Object.hasOwn(m,"pendingSupport")&&!pendingSupportConfig(m))||
    (Object.hasOwn(m,"judgmentSourceMaterials")&&(!dense(m.judgmentSourceMaterials)||m.judgmentSourceMaterials.length<1||
      m.judgmentSourceMaterials.some(id=>!materialId(id)||id===m.materialId)||
      new Set(m.judgmentSourceMaterials).size!==m.judgmentSourceMaterials.length))||typeof m.materialName!=="string"||!m.materialName.trim()||
    !positive(m.generationVersion)||typeof m.problemSetId!=="string"||!m.problemSetId||
    !nonnegative(m.learningStageEnd)||m.learningStageEnd>5||m.learningClearRate!==0.8||
    !dense(m.prerequisiteMaterials)||!m.prerequisiteMaterials.every(p=>materialId(p)&&p!==m.materialId)||
    new Set(m.prerequisiteMaterials).size!==m.prerequisiteMaterials.length||
    !dense(m.allowedInputKeys)||!m.allowedInputKeys.every(k=>typeof k==="string")||
    typeof m.supportsExam!=="boolean"||typeof m.supportsStageNavigation!=="boolean")return false;
 if(!["numeric","linear"].includes(typeOfMetadata(m))||
    (Object.hasOwn(m,"questionType")&&m.questionType!==typeOfMetadata(m))||
    !validPrerequisiteStages(m)||
    ((typeOfMetadata(m)==="linear"||Object.hasOwn(m,"idCount"))&&!positive(m.idCount)))return false;
 if(!m.supportsExam)return true;
 return validExamConfig(m.examConfig)&&(typeOfMetadata(m)!=="linear"||Object.hasOwn(m.examConfig,"phaseSettings"));
}
// Expected configuration is supplied from the approved material registration, not hardcoded here.
// Comparing the key subset avoids conflating display metadata and generation-version values.
function metadataMatchesExpected(m,expected){
 if(!metadataValid(m)||!plain(expected)||!materialId(expected.materialId)||
    !dense(expected.prerequisiteMaterials)||!expected.prerequisiteMaterials.every(materialId)||
    m.materialId!==expected.materialId||m.learningStageEnd!==expected.learningStageEnd||
    (Object.hasOwn(expected,"maxInputNodes")&&resolveMaxInputNodes(m)!==resolveMaxInputNodes(expected))||
    (Object.hasOwn(expected,"judgmentSourceMaterials")&&JSON.stringify(m.judgmentSourceMaterials)!==JSON.stringify(expected.judgmentSourceMaterials))||
    m.learningClearRate!==expected.learningClearRate||m.supportsExam!==expected.supportsExam||
    typeOfMetadata(m)!==typeOfMetadata(expected)||
    (typeOfMetadata(m)==="linear"&&m.idCount!==expected.idCount)||
    !validPrerequisiteStages(expected)||
    m.prerequisiteMaterials.some(p=>JSON.stringify(m.prerequisiteStages?.[p]??null)!==JSON.stringify(expected.prerequisiteStages?.[p]??null))||
    JSON.stringify([...m.prerequisiteMaterials].sort())!==JSON.stringify([...expected.prerequisiteMaterials].sort()))return false;
 if(!m.supportsExam)return true;
 const a=m.examConfig,b=expected.examConfig;
 return validExamConfig(b)&&
   JSON.stringify(a.phases)===JSON.stringify(b.phases)&&
   a.phases.every(p=>{
    const x=resolveExamConfig(a,p),y=resolveExamConfig(b,p);
    return !!x&&!!y&&x.questionCount===y.questionCount&&x.rowTimeSeconds===y.rowTimeSeconds;
   })&&
   a.totalTimeSeconds===b.totalTimeSeconds&&a.lpLimit===b.lpLimit&&a.tpLimit===b.tpLimit&&
   a.rowTimeoutMode===b.rowTimeoutMode&&a.transitions.length===b.transitions.length&&
   a.transitions.every((x,i)=>plain(b.transitions[i])&&x.phase===b.transitions[i].phase&&
      x.completedStage===b.transitions[i].completedStage&&x.cumulativeStars===b.transitions[i].cumulativeStars);
}
function requestError(r,m){
 if(!plain(r)||typeof r.seed!=="string"||!r.seed.length||r.seed.length>1024||
    !dense(r.previous)||!r.previous.every(q=>questionFor(q,m)&&exact(q)))return "INVALID_REQUEST";
 if(!m||r.material!==m.materialId)return "INVALID_MATERIAL";
 if(!["practice","exam"].includes(r.mode))return "INVALID_MODE";
 if(r.mode==="practice"){
   if(!positive(r.phase)||r.phase>5)return "INVALID_PHASE";
   if(r.count!==100)return "INVALID_COUNT";
   if(r.previous.length!==(r.phase-1)*100)return "INVALID_REQUEST";
 }else{
   if(!phases.includes(r.phase)||!m.supportsExam||!m.examConfig?.phases?.includes(r.phase))return "INVALID_PHASE";
   const e=resolveExamConfig(m,r.phase);
   if(!e)return "INVALID_SETTINGS";
   if(!positive(r.count)||r.count!==e.questionCount)return "INVALID_COUNT";
   // Caller binds this complete previous set to a same-phase, last official exam.
   if(r.previous.length!==0&&r.previous.length!==r.count)return "INVALID_REQUEST";
 }
 if(!r.previous.every((q,i)=>q.number===i+1))return "INVALID_REQUEST";
 return null;
}
function structural(r,m,s){return plain(s)&&s.material===r.material&&s.mode===r.mode&&s.phase===r.phase&&s.seed===r.seed&&s.generationVersion===m.generationVersion&&s.problemSetId===m.problemSetId&&plain(s.plan)&&json(s.plan)&&dense(s.questions)&&s.questions.length===r.count&&s.questions.every((q,i)=>questionFor(q,m)&&q.number===i+1+(r.mode==="practice"?(r.phase-1)*100:0))}
function verify(r,m,s){try{return metadataValid(m)&&!requestError(r,m)&&structural(r,m,s)&&s.questions.every(exact)&&json(s)}catch{return false}}
function metadataSnapshot(adapter){
 const m=adapter?.metadata;
 if(!metadataValid(m)||!json(m))return null;
 const snapshot=copy(m);
 return metadataValid(snapshot)?snapshot:null;
}
const metadataUnchanged=(adapter,m)=>metadataValid(adapter?.metadata)&&json(adapter.metadata)&&JSON.stringify(adapter.metadata)===JSON.stringify(m);
async function executePinned(r,adapter,m){
 try{
   if(!metadataUnchanged(adapter,m))return fail("VALIDATION_FAILURE");
   const e=requestError(r,m);if(e)return fail(e);
   if(typeof adapter.generate!=="function"||typeof adapter.validate!=="function")return fail("INVALID_SETTINGS");
   const request=copy(r);
   const s=await adapter.generate(copy(request));
   if(!metadataUnchanged(adapter,m))return fail("VALIDATION_FAILURE");
   if(s?.ok===false&&errors.has(s.code))return fail(s.code);
   if(!structural(request,m,s)||!s.questions.every(exact)||!json(s))return fail("VALIDATION_FAILURE");
   const snapshot=JSON.stringify(s);let v;
   try{v=await adapter.validate(copy(request),JSON.parse(snapshot));}catch{return fail("VALIDATION_FAILURE")}
   if(!metadataUnchanged(adapter,m)||!plain(v)||v.ok!==true||!dense(v.errors)||v.errors.length||
      !structural(request,m,s)||!s.questions.every(exact)||JSON.stringify(s)!==snapshot)return fail("VALIDATION_FAILURE");
   return {ok:true,set:JSON.parse(snapshot)};
 }catch{return fail("GENERATOR_FAILURE")}
}
async function execute(r,adapter){
 try{const m=metadataSnapshot(adapter);return m?await executePinned(r,adapter,m):fail("INVALID_SETTINGS")}catch{return fail("INVALID_SETTINGS")}
}
async function generateRound(args,adapter){
 if(!plain(args))return fail("INVALID_REQUEST");
 const {roundNumber}=args;
 if(!positive(roundNumber)||roundNumber>5)return fail("INVALID_PHASE");
 let m;try{m=metadataSnapshot(adapter)}catch{return fail("INVALID_SETTINGS")}
 if(!m)return fail("INVALID_SETTINGS");
 let previous=[],result;
 for(let phase=1;phase<=roundNumber;phase++){
   result=await executePinned({material:m.materialId,mode:"practice",phase,seed:practiceSeed(m,phase),count:100,previous:previous.slice()},adapter,m);
   if(!result.ok)return result;
   previous.push(...result.set.questions);
 }
 return result;
}
function isCompatibleRound(round,m){
if(!plain(round)||!metadataValid(m)||round.mode!=="practice"||!positive(round.phase)||round.phase>5)return false;
const r={material:m.materialId,mode:"practice",phase:round.phase,seed:practiceSeed(m,round.phase),count:100,previous:[]};
return structural(r,m,round)&&round.questions.every(exact);
}
function stageValue(x){return x==="final"||nonnegative(x)}
// answerHistory carries serializable history; educational stage validity is checked by the material.
function judgeContextValid(ctx,adapter){
 if(!plain(ctx)||!questionFor(ctx.question,adapter?.metadata)||typeof ctx.input!=="string"||!["practice","exam"].includes(ctx.mode)||
    !dense(ctx.acceptedSteps)||!ctx.acceptedSteps.every(x=>typeof x==="string")||
    !dense(ctx.acceptedStageSteps)||!ctx.acceptedStageSteps.every(x=>plain(x)&&typeof x.input==="string"&&stageValue(x.stage))||
    !dense(ctx.answerHistory)||!json(ctx.answerHistory)||
    !stageValue(ctx.reachedStage)||!stageValue(ctx.currentStage)||
    !nonnegative(ctx.stageIncorrectCount)||!nonnegative(ctx.materialIncorrectCount)||
    !(ctx.forceTarget===null||stageValue(ctx.forceTarget))||
    (Object.hasOwn(ctx,"pendingSupportRequired")&&(ctx.mode!=="practice"||!pendingSupportConfig(adapter?.metadata)||typeof ctx.pendingSupportRequired!=="boolean"))||
    (Object.hasOwn(ctx,"pendingSupportReason")&&(ctx.mode!=="practice"||!pendingSupportConfig(adapter?.metadata)||ctx.pendingSupportReason!==pendingSupportConfig(adapter?.metadata).reason))||
    (pendingSupportConfig(adapter?.metadata)?.grouped===true&&ctx.pendingSupportRequired===true&&!groupTarget(ctx.pendingSupportTarget))||
    (Object.hasOwn(ctx,"pendingSupportTarget")&&(ctx.mode!=="practice"||pendingSupportConfig(adapter?.metadata)?.grouped!==true||
      (ctx.pendingSupportRequired===true?!groupTarget(ctx.pendingSupportTarget):ctx.pendingSupportTarget!==null))))return false;
 if(ctx.mode==="practice")return ctx.phase===null&&positive(ctx.roundNumber)&&ctx.roundNumber<=5;
 return ctx.roundNumber===null&&phases.includes(ctx.phase)&&metadataValid(adapter?.metadata)&&
    adapter.metadata.supportsExam&&adapter.metadata.examConfig.phases.includes(ctx.phase);
}
function judgeInput(ctx,adapter){
 if(!judgeContextValid(ctx,adapter))throw new TypeError("JudgeContext");
 if(!ctx.input.trim())return {result:"ignored",stage:null,reason:"empty"};
 // An optional native-only judgment contract must not be inherited by a
 // different material that delegates directly to the ordinary adapter.
 const native=adapter.judgeNativeInput;
 if(native!==undefined&&typeof native!=="function")throw new TypeError("NativeJudgeProvider");
 const r=typeof native==="function"?native.call(adapter,ctx):adapter.judgeInput(ctx);
 if(!plain(r)||!["correct","intermediate","incorrect","pending","ignored"].includes(r.result)||
    !(r.stage===null||nonnegative(r.stage))||
    (Object.hasOwn(r,"reason")&&typeof r.reason!=="string")||
    (Object.hasOwn(r,"answerStage")&&!stageValue(r.answerStage)))throw new TypeError("JudgeResult");
 if(Object.hasOwn(r,"pendingSupportAccepted")&&(ctx.mode!=="practice"||!pendingSupportConfig(adapter?.metadata)||r.result!=="intermediate"||r.pendingSupportAccepted!==true))throw new TypeError("PendingSupportAcceptance");
 if(Object.hasOwn(r,"pendingSupportAccepted")&&pendingSupportConfig(adapter?.metadata)?.grouped===true&&
    (!groupTarget(ctx.pendingSupportTarget)||ctx.pendingSupportRequired!==true))throw new TypeError("GroupedPendingSupportAcceptance");
 if(Object.hasOwn(r,"pendingSupportRemaining")||Object.hasOwn(r,"pendingSupportRemainingModel")){
  const remaining=r.pendingSupportRemaining;
  if(ctx.mode!=="practice"||pendingSupportConfig(adapter?.metadata)?.grouped!==true||
     ctx.pendingSupportRequired!==true||ctx.pendingSupportTarget!=="MN"||
     !["M","N"].includes(remaining)||r.result!=="intermediate"||!positive(r.stage)||Object.hasOwn(r,"pendingSupportAccepted")||
     typeof r.pendingSupportRemainingModel!=="string"||!r.pendingSupportRemainingModel.trim()||r.pendingSupportRemainingModel.length>4096)
    throw new TypeError("GroupedPendingSupportRemaining");
 }
 if(Object.hasOwn(r,"feedback")){
  const f=r.feedback,keys=ctx.mode==="practice"?["kind","practiceMessage"]:["kind"];
  if(r.result!=="incorrect"||!plain(f)||Object.keys(f).length!==keys.length||!keys.every(k=>Object.hasOwn(f,k))||f.kind!=="notation"||
     (ctx.mode==="practice"&&(typeof f.practiceMessage!=="string"||!f.practiceMessage.trim()||f.practiceMessage.length>200)))throw new TypeError("JudgeFeedback");
 }
 // Both modes may have a material-specific pending condition (e.g. a valid
 // but out-of-range common denominator, or a required exercise step).
 // The adapter alone determines mathematical eligibility; the common engine
 // must not reject or reinterpret a correctly structured verdict by mode.
 return r;
}
// Read-only display provider. The material has already judged the actual
// entry; this interface cannot perform a new judgment or advance a stage.
function getPendingSupport(adapter,ctx){
 if(!judgeContextValid(ctx,adapter)||ctx.mode!=="practice")return null;
 const cfg=pendingSupportConfig(adapter?.metadata);
 if(!cfg||ctx.pendingSupportReason!==cfg.reason)return null;
 if(typeof adapter.getPendingSupport!=="function")throw new TypeError("PendingSupportProvider");
 const value=adapter.getPendingSupport(copy(ctx));
 if(value===null)return null;
 const keys=["reason","hint","model","stage",...(cfg.grouped===true?["target"]:[])];
 if(!plain(value)||Object.keys(value).length!==keys.length||!keys.every(k=>Object.hasOwn(value,k))||value.reason!==cfg.reason||
    typeof value.hint!=="string"||!value.hint.trim()||value.hint.length>512||typeof value.model!=="string"||!value.model.trim()||value.model.length>4096||!positive(value.stage)||(cfg.grouped===true&&!groupTarget(value.target)))
    throw new TypeError("PendingSupportResult");
 return copy(value);
}
function stageCall(adapter,name,ctx){
 if(!judgeContextValid(ctx,adapter))throw new TypeError("JudgeContext");
 const x=adapter[name](ctx);if(!stageValue(x))throw new TypeError(name);return x;
}
function hintCall(adapter,name,ctx){
 if(!judgeContextValid(ctx,adapter))throw new TypeError("JudgeContext");
 if(ctx.mode==="exam")return null;
 const x=adapter[name](ctx);if(x!==null&&typeof x!=="string")throw new TypeError(name);return x;
}
// Explicit model requests are made only by the exercise stage/force controller.
// Neither this boundary nor a model provider performs a judgement or awards credit.
function modelCall(adapter,ctx){
 if(!judgeContextValid(ctx,adapter)||ctx.mode!=="practice")throw new TypeError("ModelContext");
 let value;
 try{
   if(typeof adapter?.getForcedModel!=="function")throw new TypeError("ModelProvider");
   const native=adapter.getNativeForcedModel;
   if(native!==undefined&&typeof native!=="function")throw new TypeError("NativeModelProvider");
   value=typeof native==="function"?native.call(adapter,copy(ctx)):adapter.getForcedModel(copy(ctx));
 }catch{throw new TypeError("ForcedModel")}
 if(typeof value!=="string"||!value.trim())throw new TypeError("ForcedModel");
 return value;
}
// An optional explicit display decision, separate from model data and
// mathematical judgement. Existing adapters retain the old display contract.
function forcedModelPresentation(adapter,ctx,model){
 if(!judgeContextValid(ctx,adapter)||ctx.mode!=="practice"||typeof model!=="string"||!model.trim())throw new TypeError("ModelPresentationContext");
 const callback=adapter.isForcedModelFinalAnswer;
 if(callback===undefined)return true;
 if(typeof callback!=="function")throw new TypeError("ModelPresentationProvider");
 const response=callback.call(adapter,copy(ctx),model);
 if(typeof response!=="boolean")throw new TypeError("ModelPresentationResult");
 return !response;
}
function identityContextValid(c,adapter){
 if(!plain(c)||!["practice","exam"].includes(c.mode))return false;
 // Identity uses the generation context, not JudgeContext's practice phase=null.
 if(c.mode==="practice")return positive(c.phase)&&c.phase<=5;
 return phases.includes(c.phase)&&metadataValid(adapter?.metadata)&&adapter.metadata.supportsExam&&adapter.metadata.examConfig.phases.includes(c.phase);
}
function labelCall(adapter,name,q,ctx){
 if(!questionFor(q,adapter?.metadata))throw new TypeError("Question");
 // Mathematical identity is mode/phase-sensitive; always supply that context.
 // UI labels remain independent of the identity context.
 if(name==="getQuestionIdentity"&&!identityContextValid(ctx,adapter))throw new TypeError("IdentityContext");
 const x=adapter[name](q,ctx);if(typeof x!=="string"||!x.length||(name==="getQuestionIdentity"&&!x.trim()))throw new TypeError(name);return x;
}
const api=Object.freeze({getInitialStage:(a,c)=>stageCall(a,"getInitialStage",c),getForcedStage:(a,c)=>stageCall(a,"getForcedStage",c),getIncorrectStage:(a,c)=>stageCall(a,"getIncorrectStage",c),getNormalHint:(a,c)=>hintCall(a,"getNormalHint",c),getForcedHint:(a,c)=>hintCall(a,"getForcedHint",c),getOperationHint:(a,c)=>hintCall(a,"getOperationHint",c),getForcedModel:modelCall,forcedModelPresentation,getPendingSupport,getQuestionLabel:(a,q,c)=>labelCall(a,"getQuestionLabel",q,c),getQuestionIdentity:(a,q,c)=>labelCall(a,"getQuestionIdentity",q,c),rngFor,practiceSeed,examSeed,question,exact,requestError,structural,verify,execute,resolveExamConfig,resolveMaxInputNodes,metadataValid,metadataMatchesExpected,generateRound,isCompatibleRound,judgeContextValid,judgeInput});
if(typeof module==="object"&&module.exports)module.exports=api;else root.MathLABEngine=api;
})(globalThis);
