/* MathLAB common engine — stage 10 foundation. */
(function(root){
"use strict";
const phases=["early","middle","late"];
const errors=new Set("INVALID_REQUEST INVALID_MATERIAL INVALID_MODE INVALID_PHASE INVALID_COUNT INVALID_SETTINGS GENERATOR_FAILURE EXHAUSTED_PROVEN SEARCH_LIMIT_UNPROVEN VALIDATION_FAILURE TIMEOUT WORKER_UNAVAILABLE WORKER_FAILED STALE_RESPONSE INTERNAL".split(" "));
const fail=code=>({ok:false,code});
const plain=x=>x!==null&&typeof x==="object"&&(Object.getPrototypeOf(x)===Object.prototype||Object.getPrototypeOf(x)===null);
const positive=x=>Number.isSafeInteger(x)&&x>0;
function gcd(a,b){a=a<0n?-a:a;b=b<0n?-b:b;while(b){[a,b]=[b,a%b]}return a}
function rational(x){return Array.isArray(x)&&x.length===2&&x.every(Number.isSafeInteger)&&x[1]>0&&gcd(BigInt(x[0]),BigInt(x[1]))===1n}
function json(x,seen=new Set()){if(x===null||typeof x==="string"||typeof x==="boolean")return true;if(typeof x==="number")return Number.isFinite(x);if(!Array.isArray(x)&&!plain(x)||seen.has(x))return false;seen.add(x);const ok=Object.values(x).every(v=>json(v,seen));seen.delete(x);return ok}
function question(q){if(!plain(q)||!positive(q.number)||typeof q.id!=="string"||!/^(0|[1-9][0-9]*)$/.test(q.id)||!Array.isArray(q.terms)||!q.terms.length||!q.terms.every(rational)||!Array.isArray(q.ops)||!rational(q.answer)||!plain(q.attrs)||!json(q.attrs))return false;
return q.terms.length===1?q.ops.length===1&&q.ops[0]==="recip":q.ops.length===q.terms.length-1&&(q.ops.every(o=>o==="+"||o==="-")||q.ops.every(o=>o==="*"||o==="/"))}
function exact(q){if(!question(q))return false;let [n,d]=q.terms[0].map(BigInt);if(q.ops[0]==="recip"){[n,d]=[d,n]}else for(let i=0;i<q.ops.length;i++){const [a,b]=q.terms[i+1].map(BigInt);switch(q.ops[i]){case "+":n=n*b+a*d;d*=b;break;case "-":n=n*b-a*d;d*=b;break;case "*":n*=a;d*=b;break;case "/":n*=b;d*=a;break;}if(d===0n)return false;const g=gcd(n,d);n/=g;d/=g;}return d!==0n&&n*BigInt(q.answer[1])===d*BigInt(q.answer[0])}
function rngFor(seed){if(typeof seed!=="string"||!seed.length||seed.length>1024)throw new TypeError("seed");let h=2166136261;for(let i=0;i<seed.length;i++)h=Math.imul(h^seed.charCodeAt(i),16777619);return ()=>{h=(h+0x6D2B79F5)|0;let t=Math.imul(h^(h>>>15),1|h);t^=t+Math.imul(t^(t>>>7),61|t);return ((t^(t>>>14))>>>0)/4294967296}}
function practiceSeed(m,stage){return ["mathlab",m.materialId,m.generationVersion,stage,"practice"].join(":")}
function examSeed(){const b=new Uint8Array(16);root.crypto.getRandomValues(b);return Array.from(b,x=>x.toString(16).padStart(2,"0")).join("")}
function requestError(r,m){if(!plain(r)||typeof r.seed!=="string"||!r.seed.length||r.seed.length>1024||!Array.isArray(r.previous)||!r.previous.every(question))return "INVALID_REQUEST";if(!m||r.material!==m.materialId)return "INVALID_MATERIAL";if(!["practice","exam"].includes(r.mode))return "INVALID_MODE";if(r.mode==="practice"){if(!positive(r.phase)||r.phase>5)return "INVALID_PHASE";if(r.count!==100)return "INVALID_COUNT";}else{if(!phases.includes(r.phase)||!m.examConfig?.phases?.includes(r.phase))return "INVALID_PHASE";if(!positive(r.count)||r.count!==m.examConfig.questionCount)return "INVALID_COUNT";}return null}
function structural(r,m,s){return plain(s)&&s.material===r.material&&s.mode===r.mode&&s.phase===r.phase&&s.seed===r.seed&&s.generationVersion===m.generationVersion&&s.problemSetId===m.problemSetId&&plain(s.plan)&&json(s.plan)&&Array.isArray(s.questions)&&s.questions.length===r.count&&s.questions.every((q,i)=>question(q)&&q.number===i+1+(r.mode==="practice"?(r.phase-1)*100:0))}
async function execute(r,adapter){try{const m=adapter?.metadata;const e=requestError(r,m);if(e)return fail(e);if(!positive(m.generationVersion)||typeof m.problemSetId!=="string"||!m.problemSetId||typeof adapter.generate!=="function"||typeof adapter.validate!=="function")return fail("INVALID_SETTINGS");const s=await adapter.generate(r);if(s?.ok===false&&errors.has(s.code))return fail(s.code);if(!structural(r,m,s)||!s.questions.every(exact))return fail("VALIDATION_FAILURE");const v=await adapter.validate(r,s);if(v?.ok!==true||!Array.isArray(v.errors)||v.errors.length||!structural(r,m,s)||!s.questions.every(exact))return fail("VALIDATION_FAILURE");return {ok:true,set:s};}catch(e){return fail("GENERATOR_FAILURE")}}
const api=Object.freeze({rngFor,practiceSeed,examSeed,question,exact,requestError,structural,execute});
if(typeof module==="object"&&module.exports)module.exports=api;else root.MathLABEngine=api;
})(globalThis);
