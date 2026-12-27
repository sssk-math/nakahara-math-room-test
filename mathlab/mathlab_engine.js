/* MathLAB common engine — stage 10 foundation. */
(function(root){
"use strict";
const phases=["early","middle","late"];
const errors=new Set("INVALID_REQUEST INVALID_MATERIAL INVALID_MODE INVALID_PHASE INVALID_COUNT INVALID_SETTINGS GENERATOR_FAILURE EXHAUSTED_PROVEN SEARCH_LIMIT_UNPROVEN VALIDATION_FAILURE TIMEOUT WORKER_UNAVAILABLE WORKER_FAILED STALE_RESPONSE INTERNAL".split(" "));
const fail=code=>({ok:false,code});
const plain=x=>x!==null&&typeof x==="object"&&(Object.getPrototypeOf(x)===Object.prototype||Object.getPrototypeOf(x)===null);
const positive=x=>Number.isSafeInteger(x)&&x>0;
const dense=x=>Array.isArray(x)&&Array.from({length:x.length},(_,i)=>Object.hasOwn(x,i)).every(Boolean);
function gcd(a,b){a=a<0n?-a:a;b=b<0n?-b:b;while(b){[a,b]=[b,a%b]}return a}
function rational(x){return dense(x)&&x.length===2&&x.every(Number.isSafeInteger)&&x[1]>0&&gcd(BigInt(x[0]),BigInt(x[1]))===1n}
function json(x,seen=new Set()){if(x===null||typeof x==="string"||typeof x==="boolean")return true;if(typeof x==="number")return Number.isFinite(x);if(!dense(x)&&!plain(x)||seen.has(x))return false;seen.add(x);const ok=Object.values(x).every(v=>json(v,seen));seen.delete(x);return ok}
function question(q){if(!plain(q)||!positive(q.number)||typeof q.id!=="string"||!/^(0|[1-9][0-9]*)$/.test(q.id)||!dense(q.terms)||!q.terms.length||!q.terms.every(rational)||!dense(q.ops)||!rational(q.answer)||!plain(q.attrs)||!json(q.attrs))return false;
return q.terms.length===1?q.ops.length===1&&q.ops[0]==="recip":q.ops.length===q.terms.length-1&&(q.ops.every(o=>o==="+"||o==="-")||q.ops.every(o=>o==="*"||o==="/"))}
function exact(q){if(!question(q))return false;let [n,d]=q.terms[0].map(BigInt);if(q.ops[0]==="recip"){[n,d]=[d,n]}else for(let i=0;i<q.ops.length;i++){const [a,b]=q.terms[i+1].map(BigInt);switch(q.ops[i]){case "+":n=n*b+a*d;d*=b;break;case "-":n=n*b-a*d;d*=b;break;case "*":n*=a;d*=b;break;case "/":n*=b;d*=a;break;}if(d===0n)return false;const g=gcd(n,d);n/=g;d/=g;}return d!==0n&&n*BigInt(q.answer[1])===d*BigInt(q.answer[0])}
function rngFor(seed){if(typeof seed!=="string"||!seed.length||seed.length>1024)throw new TypeError("seed");let h=2166136261;for(let i=0;i<seed.length;i++)h=Math.imul(h^seed.charCodeAt(i),16777619);return ()=>{h=(h+0x6D2B79F5)|0;let t=Math.imul(h^(h>>>15),1|h);t^=t+Math.imul(t^(t>>>7),61|t);return ((t^(t>>>14))>>>0)/4294967296}}
function practiceSeed(m,stage){return ["mathlab",m.materialId,m.generationVersion,stage,"practice"].join(":")}
function examSeed(){const b=new Uint8Array(16);root.crypto.getRandomValues(b);return Array.from(b,x=>x.toString(16).padStart(2,"0")).join("")}
function requestError(r,m){if(!plain(r)||typeof r.seed!=="string"||!r.seed.length||r.seed.length>1024||!dense(r.previous)||!r.previous.every(q=>question(q)&&exact(q)))return "INVALID_REQUEST";if(!m||r.material!==m.materialId)return "INVALID_MATERIAL";if(!["practice","exam"].includes(r.mode))return "INVALID_MODE";if(r.mode==="practice"){if(!positive(r.phase)||r.phase>5)return "INVALID_PHASE";if(r.count!==100)return "INVALID_COUNT";}else{if(!phases.includes(r.phase)||!m.supportsExam||!m.examConfig?.phases?.includes(r.phase))return "INVALID_PHASE";if(!positive(r.count)||r.count!==m.examConfig.questionCount)return "INVALID_COUNT";}return null}
function structural(r,m,s){return plain(s)&&s.material===r.material&&s.mode===r.mode&&s.phase===r.phase&&s.seed===r.seed&&s.generationVersion===m.generationVersion&&s.problemSetId===m.problemSetId&&plain(s.plan)&&json(s.plan)&&dense(s.questions)&&s.questions.length===r.count&&s.questions.every((q,i)=>question(q)&&q.number===i+1+(r.mode==="practice"?(r.phase-1)*100:0))}
async function execute(r,adapter){try{const m=adapter?.metadata;if(!metadataValid(m))return fail("INVALID_SETTINGS");const e=requestError(r,m);if(e)return fail(e);if(!positive(m.generationVersion)||typeof m.problemSetId!=="string"||!m.problemSetId||typeof adapter.generate!=="function"||typeof adapter.validate!=="function")return fail("INVALID_SETTINGS");const request=JSON.parse(JSON.stringify(r));const s=await adapter.generate(JSON.parse(JSON.stringify(request)));if(s?.ok===false&&errors.has(s.code))return fail(s.code);if(!structural(request,m,s)||!s.questions.every(exact)||!json(s))return fail("VALIDATION_FAILURE");const snapshot=JSON.stringify(s);let v;try{v=await adapter.validate(JSON.parse(JSON.stringify(request)),JSON.parse(snapshot));}catch{return fail("VALIDATION_FAILURE");}if(v?.ok!==true||!Array.isArray(v.errors)||v.errors.length||!structural(request,m,s)||!s.questions.every(exact)||JSON.stringify(s)!==snapshot)return fail("VALIDATION_FAILURE");return {ok:true,set:JSON.parse(snapshot)};}catch(e){return fail("GENERATOR_FAILURE")}}
function metadataValid(m){
if(!plain(m)||typeof m.materialId!=="string"||!/^\d{6}$/.test(m.materialId)||typeof m.materialName!=="string"||!m.materialName.trim()||!positive(m.generationVersion)||typeof m.problemSetId!=="string"||!m.problemSetId||!Number.isInteger(m.learningStageEnd)||m.learningStageEnd<0||m.learningStageEnd>5||m.learningClearRate!==0.8||!Array.isArray(m.prerequisiteMaterials)||!Array.isArray(m.allowedInputKeys)||!m.allowedInputKeys.every(k=>typeof k==="string")||typeof m.supportsExam!=="boolean"||typeof m.supportsStageNavigation!=="boolean")return false;
const e=m.examConfig;
return !m.supportsExam||plain(e)&&Array.isArray(e.phases)&&e.phases.length>0&&e.phases.every(p=>phases.includes(p))&&new Set(e.phases).size===e.phases.length&&positive(e.questionCount)&&positive(e.rowTimeSeconds)&&e.totalTimeSeconds===300&&e.lpLimit===5&&e.tpLimit===3&&e.rowTimeoutMode==="cumulative"&&Array.isArray(e.transitions)&&e.transitions.every(t=>plain(t)&&e.phases.includes(t.phase)&&Number.isInteger(t.completedStage)&&t.completedStage>=0&&t.completedStage<=5&&Number.isSafeInteger(t.cumulativeStars)&&t.cumulativeStars>=0&&t.cumulativeStars<=500);
}
async function generateRound({roundNumber},adapter){
if(!positive(roundNumber)||roundNumber>5)return fail("INVALID_PHASE");
const m=adapter?.metadata;if(!metadataValid(m))return fail("INVALID_SETTINGS");
let previous=[],result;
for(let phase=1;phase<=roundNumber;phase++){
result=await execute({material:m.materialId,mode:"practice",phase,seed:practiceSeed(m,phase),count:100,previous:previous.slice()},adapter);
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
function judgeInput(ctx,adapter){
if(!plain(ctx)||!question(ctx.question)||typeof ctx.input!=="string"||!["practice","exam"].includes(ctx.mode))throw new TypeError("JudgeContext");
if(ctx.mode==="practice"?(ctx.phase!==null||!positive(ctx.roundNumber)||ctx.roundNumber>5):(ctx.roundNumber!==null||!phases.includes(ctx.phase)))throw new TypeError("JudgeContext phase");
if(!ctx.input.trim())return {result:"ignored",stage:null,reason:"empty"};
const r=adapter.judgeInput(ctx);
if(!plain(r)||!["correct","intermediate","incorrect","pending","ignored"].includes(r.result)||!(r.stage===null||Number.isSafeInteger(r.stage))||r.result==="pending"&&ctx.mode!=="exam")throw new TypeError("JudgeResult");
return r;
}
function stageValue(x){return x==="final"||Number.isSafeInteger(x)&&x>=0}
function stageCall(adapter,name,ctx){const x=adapter[name](ctx);if(!stageValue(x))throw new TypeError(name);return x}
function hintCall(adapter,name,ctx){const x=adapter[name](ctx);if(x!==null&&typeof x!=="string")throw new TypeError(name);return x}
function labelCall(adapter,name,q,ctx){if(!question(q))throw new TypeError("Question");const x=adapter[name](q,ctx);if(typeof x!=="string"||!x.length)throw new TypeError(name);return x}
const api=Object.freeze({getInitialStage:(a,c)=>stageCall(a,"getInitialStage",c),getForcedStage:(a,c)=>stageCall(a,"getForcedStage",c),getIncorrectStage:(a,c)=>stageCall(a,"getIncorrectStage",c),getNormalHint:(a,c)=>hintCall(a,"getNormalHint",c),getForcedHint:(a,c)=>hintCall(a,"getForcedHint",c),getOperationHint:(a,c)=>hintCall(a,"getOperationHint",c),getForcedModel:(a,c)=>hintCall(a,"getForcedModel",c),getQuestionLabel:(a,q,c)=>labelCall(a,"getQuestionLabel",q,c),getQuestionIdentity:(a,q,c)=>labelCall(a,"getQuestionIdentity",q,c),rngFor,practiceSeed,examSeed,question,exact,requestError,structural,execute,metadataValid,generateRound,isCompatibleRound,judgeInput});
if(typeof module==="object"&&module.exports)module.exports=api;else root.MathLABEngine=api;
})(globalThis);
