/* Generation-only adapter. This file deliberately does not register a complete
 * MathLabMaterial: judgeInput, getForcedStage and hints belong to 9-4/9-5. */
import {generatePlacement} from './placement.js';
import {buildNumeric} from './numeric.js';
import {generateExam as generateExamRaw} from './exam.js';
import {OPS,evaluate,rngFor} from './common.js';

export const settings=Object.freeze({
  materialId:'112204', materialName:'分数の乗法、除法', materialType:'calculation',
  generationVersion:1, problemSetId:'112204-main', learningStageEnd:1,
  learningClearRate:0.8, prerequisiteMaterials:Object.freeze(['112203']),
  supportsExam:true, supportsStageNavigation:true
});

const copy=x=>JSON.parse(JSON.stringify(x));
const termTex=([n,d])=>{const v=d===1?String(Math.abs(n)):'\\frac{'+Math.abs(n)+'}{'+d+'}';return n<0?'(-'+v+')':v};
const termText=([n,d])=>{const v=d===1?String(Math.abs(n)):'('+Math.abs(n)+')/('+d+')';return n<0?'(-'+v+')':v};
function questionFromTuple(tuple,number,block=null){
  if(!Array.isArray(tuple)||!Number.isInteger(tuple[0])||!Array.isArray(tuple[1]))throw Error('112204: invalid generated tuple');
  const [id,terms,red,kind,key]=tuple, v=evaluate(id,terms);
  if(!v||Number(v.reduction)!==Number(red)||v.answerType!==['I','T','K'][kind])throw Error('112204: inconsistent generated tuple');
  if(key!==undefined&&key!==v.identity)throw Error('112204: inconsistent identity');
  const ops=OPS[id].split('');
  const inverseFactors=terms.map(([n,d],i)=>i&&ops[i-1]==='D'?[Math.sign(n)*d,Math.abs(n)]:[n,d]);
  const expression=terms.map((v,i)=>(i?(ops[i-1]==='M'?'×':'÷'):'')+termText(v)).join('');
  const expressionTex=terms.map((v,i)=>(i?(ops[i-1]==='M'?' \\times ':' \\div '):'')+termTex(v)).join('');
  return {...v,problemNumber:number,block,operators:ops,inverseFactors,expression,expressionTex};
}
export function getQuestionLabel(q){return typeof q?.expressionTex==='string'?q.expressionTex:'';}
export function getQuestionIdentity(q){return typeof q?.identity==='string'?q.identity:'';}
export function isCompatibleRound(round){return !!round&&round.generationVersion===settings.generationVersion&&round.problemSetId===settings.problemSetId&&Number.isInteger(round.roundNumber)&&round.roundNumber>=1&&round.roundNumber<=5;}
export function validateQuestion(q){
  if(!q||!Array.isArray(q.terms)||typeof q.answer!=='string'||typeof q.expressionTex!=='string'||!q.expressionTex)return false;
  const v=evaluate(q.patternId,q.terms);
  return !!v&&q.terms.some(x=>x[1]>1)&&v.identity===q.identity&&v.answer===q.answer&&v.reduction===q.reduction&&v.answerType===q.answerType;
}
function pack(tuples,rows,stage){
  const count=stage===null?10:100;
  if(!Array.isArray(tuples)||tuples.length!==count)throw Error('112204: incomplete question set');
  const questions={},questionOrder=[],keys=new Set();
  for(let i=0;i<count;i++){
    const number=(stage===null?0:(stage-1)*100)+i+1;
    const id=(stage===null?'e':'q')+String(number).padStart(3,'0');
    const q=questionFromTuple(tuples[i],number,rows?.[i]?.block??null);
    if(!validateQuestion(q)||keys.has(q.identity))throw Error('112204: invalid or duplicate question');
    keys.add(q.identity);questions[id]=q;questionOrder.push(id);
  }
  return {questions,questionOrder};
}
const exerciseCache=new Map();
const stageSeed=(n,p)=>JSON.stringify([settings.materialId,settings.problemSetId,settings.generationVersion,n,p]);
function computeStage(n,priorKeys,priorRows){
  const orderRng=rngFor(n,'placement');
  const rows=generatePlacement(n,orderRng,priorRows);
  const result=buildNumeric(rows,{stage:n,seed:stageSeed(n,'numbers'),priorKeys,
    planner:(rng)=>generatePlacement(n,rng,priorRows)});
  return {result,round:{generationVersion:settings.generationVersion,problemSetId:settings.problemSetId,roundNumber:n,...pack(result.questions,result.rows,n)}};
}
function ensureStages(n){
  if(!Number.isInteger(n)||n<1||n>5)throw Error('112204: roundNumber must be 1–5');
  const priorKeys=[],priorRows=[];
  for(let i=1;i<=n;i++){
    // Publish only complete stages, and never rely on membership or learning data.
    if(!exerciseCache.has(i))exerciseCache.set(i,computeStage(i,priorKeys,priorRows));
    const {round,result}=exerciseCache.get(i);
    priorKeys.push(...round.questionOrder.map(k=>round.questions[k].identity));
    priorRows.push(...result.rows);
  }
  return exerciseCache.get(n);
}
export function generateRound({roundNumber}={}){return copy(ensureStages(roundNumber).round);}
export function exerciseDiagnostics(roundNumber){return copy(ensureStages(roundNumber).result);}
export function resetGenerationCacheForTests(){exerciseCache.clear();}

function freshExamSeed(){
  // Independent of practice seed, member identity and saved learning data.
  if(!globalThis.crypto?.getRandomValues)throw Error('112204: secure random seed unavailable');
  return Array.from(globalThis.crypto.getRandomValues(new Uint32Array(4))).join(':');
}
function previousKeys({previousQuestionIds,previousExam}){
  if(Array.isArray(previousQuestionIds)&&previousQuestionIds.length===10&&new Set(previousQuestionIds).size===10&&previousQuestionIds.every(x=>typeof x==='string'&&x.trim()))return previousQuestionIds.slice();
  if(Array.isArray(previousExam?.questionIdentities)&&previousExam.questionIdentities.length===10&&new Set(previousExam.questionIdentities).size===10&&previousExam.questionIdentities.every(x=>typeof x==='string'&&x.trim()))return previousExam.questionIdentities.slice();
  // Old records lacking all ten identifiers: no fabricated identifiers.
  return [];
}
export function generateExam({previousQuestionIds,previousExam,seed}={}){
  const result=generateExamRaw({seed:seed??freshExamSeed(),previousQuestionIds:previousKeys({previousQuestionIds,previousExam})});
  return pack(result.questions,result.rows,null);
}
export const generationInterface=Object.freeze({...settings,generateRound,generateExam,isCompatibleRound,getQuestionLabel,getQuestionIdentity,validateQuestion});
