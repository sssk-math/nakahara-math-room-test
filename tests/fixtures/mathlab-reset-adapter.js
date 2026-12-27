/* TEST ONLY. Synthetic S1 reset generation faults. Never served from product. */
(function(g){
'use strict';const a=g.MathLabMaterial;if(!a)return;
const baseGenerate=a.generate,baseValidate=a.validate;
a.generate=async r=>{
 if(r.mode==='practice'){
  if(g.__fixtureScenario==='resetNever')return new Promise(()=>{});
  if(g.__fixtureScenario==='resetSlow')await new Promise(resolve=>setTimeout(resolve,600));
  if(g.__fixtureScenario==='resetBeyondExamLimit')await new Promise(resolve=>setTimeout(resolve,3300));
  if(g.__fixtureScenario==='resetThrown')throw Error('injected synthetic reset generation failure');
 }
 return baseGenerate(r);
};
a.validate=async(r,set)=>{
 if(r.mode==='practice'&&g.__fixtureScenario==='resetValidatorReject')return {ok:false,errors:['injected independent reset rejection']};
 if(r.mode==='practice'&&g.__fixtureScenario==='resetValidatorThrow')throw Error('injected independent reset validator exception');
 return baseValidate(r,set);
};
})(globalThis);
