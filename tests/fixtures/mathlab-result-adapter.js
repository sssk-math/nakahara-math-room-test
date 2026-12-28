/* TEST ONLY. Synthetic educational metadata and deterministic arithmetic.
 * Never loaded from product origin/data. */
(function(g){
'use strict';
const a=g.MathLabMaterial;if(!a)return;
if(g.__fixtureScenario==='oldView'){a.metadata.generationVersion=2;a.generationVersion=2;}
const baseGenerate=a.generate;
a.generate=async r=>{
 const generated=await baseGenerate(r);
 if(generated?.questions&&r.mode==='practice'&&r.phase>1){
  const offset=(r.phase-1)*100;
  generated.questions=generated.questions.map(q=>({...q,number:q.number+offset,terms:[[q.terms[0][0]+offset,1],q.terms[1]],answer:[q.answer[0]+offset,1]}));
 }
 return generated;
};
const storedLabel=(q,c)=>{if(g.stage105Audit)(g.stage105Audit.labels??=[]).push({question:structuredClone(q),context:structuredClone(c)});return q.terms.map(x=>x[0]).join('+')};
a.getQuestionLabel=storedLabel;
a.getQuestionIdentity=(q,c)=>JSON.stringify([c?.mode,c?.phase,q.terms]);
a.getIncorrectStage=c=>c.reachedStage>=1?'final':1;
a.getForcedStage=()=> 'final';
a.getForcedModel=c=>String(c.question.answer[0]);
const base=a.judgeInput;
a.judgeInput=c=>{let v=String(c.input).trim()==='99'?{result:'ignored',stage:null,reason:'fixtureIgnore'}:String(c.input).trim()==='98'?{result:'pending',stage:null,reason:'range'}:base(c);if(g.stage105Audit)(g.stage105Audit.judgments??=[]).push({context:structuredClone(c),verdict:structuredClone(v)});return v};
})(globalThis);
