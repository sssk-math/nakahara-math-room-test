/* TEST FIXTURE ONLY. Served under an isolated localhost /fx/... route.
 * No production material is modified, and these are synthetic math structures. */
(function(root){
  'use strict';
  const id=root.__fixtureId||'112202';
  const scenario=root.__fixtureScenario||'fast';
  const configurations={'112101':[10,20,2,[],2],'112202':[8,30,2,['112201'],3],'112204':[6,45,1,['112203'],2],'999901':[3,20,1,[],2],'999902':[4,20,1,[],2],'999903':[5,20,1,[],2]};
  const [count,row,learning,pre,late]=configurations[id]||[8,30,2,[],2];
  const middle=id==='112202';
  const metadata={materialId:id,materialName:'Isolated test fixture',generationVersion:1,problemSetId:'isolated-worker-fixture',learningStageEnd:learning,learningClearRate:.8,prerequisiteMaterials:pre,allowedInputKeys:['0','1','2'],supportsExam:true,supportsStageNavigation:true,examConfig:{phases:middle?['early','middle','late']:['early','late'],questionCount:count,rowTimeSeconds:row,totalTimeSeconds:300,lpLimit:5,tpLimit:3,rowTimeoutMode:'cumulative',transitions:[...(middle?[{phase:'middle',completedStage:1,cumulativeStars:100}]:[]),{phase:'late',completedStage:late,cumulativeStars:late*100}]}};
  const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
  const spin=ms=>{const deadline=performance.now()+ms;while(performance.now()<deadline){}};
  if(scenario==='legacy'){root.MathLabMaterial={materialId:id,generateExam(){throw Error('legacy API must not be used')}};return}
  if(scenario==='importFault')throw Error('injected import error from test fixture');
  const adapter={metadata,
    async generate(r){
      if(scenario==='slowgen')await wait(550);
      if(scenario==='timeoutgen')spin(3300);
      if(scenario==='late')await wait(700);
      if(scenario==='genFail')return {ok:false,code:'EXHAUSTED_PROVEN'};
      if(scenario==='genThrow')throw Error('injected generation failure');
      const questions=Array.from({length:r.count},(_,i)=>({number:i+1,id:'0',terms:[[i+1,1],[2,1]],ops:['+'],answer:[i+3,1],attrs:{display:'fixture'}}));
      const set={material:r.material,mode:r.mode,phase:r.phase,seed:r.seed,generationVersion:metadata.generationVersion,problemSetId:metadata.problemSetId,plan:{fixture:true},questions};
      if(scenario==='badMath')questions[0].answer=[999,1];
      if(scenario==='badDuplicate'){questions[1].terms=questions[0].terms;questions[1].answer=questions[0].answer}
      if(scenario==='badId')questions[0].id='1';
      if(scenario==='badCount')questions.pop();
      if(scenario==='wrongSeed')set.seed='other-request';
      return set;
    },
    async validate(r,set){
      if(scenario==='slowval')await wait(550);
      if(scenario==='timeoutval')spin(3300);
      if(scenario==='valThrow')throw Error('injected validator failure');
      if(scenario==='valFail')return {ok:false,errors:['fixture rejection']};
      // Deliberately independent, not calling generator or engine arithmetic.
      const errors=[],keys=new Set;
      for(const q of set.questions){const a=q.terms[0],b=q.terms[1],key=JSON.stringify(q.terms);
        if(keys.has(key))errors.push('duplicate');keys.add(key);
        if(q.id!=='0'||q.ops[0]!=='+'||a[1]!==1||b[1]!==1||q.answer[1]!==1||BigInt(a[0])+BigInt(b[0])!==BigInt(q.answer[0]))errors.push('fixture classification/math');
      }
      return {ok:!errors.length,errors};
    }
  };
  if(scenario==='noGenerate')delete adapter.generate;
  if(scenario==='noValidate')delete adapter.validate;
  root.MathLabMaterial=adapter;
})(globalThis);
