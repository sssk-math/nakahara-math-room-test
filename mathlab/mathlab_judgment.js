/* MathLAB shared manual-judgment attempt state. No DOM, storage, recursive
 * grading, automatic input or exam timing. Candidates commit after caller's
 * existing save succeeds; the mathematical adapter remains authoritative. */
(function(root,factory){
 'use strict';
 const node=typeof module==='object'&&module.exports;
 const api=factory(node?require('./mathlab_engine.js'):root.MathLABEngine);
 if(node)module.exports=api;else root.MathLabJudgment=api;
})(typeof globalThis==='object'?globalThis:this,function(E){
 'use strict';
 const uint=n=>Number.isSafeInteger(n)&&n>=0,stage=v=>v==='final'||uint(v);
 const plain=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
 const clone=x=>JSON.parse(JSON.stringify(x));
 const fail=code=>({ok:false,code});
 const deepFreeze=x=>{if(x&&typeof x==='object'){Object.values(x).forEach(deepFreeze);Object.freeze(x);}return x;};
 const verdicts=['correct','intermediate','incorrect','pending','ignored'];
 function classify(adapter,ctx,{legacy=false}={}){
  if(!plain(ctx)||typeof ctx.input!=='string')throw TypeError('JudgeContext');
  let v;
  if(legacy){
   // Explicit compatibility path for unconverted stage11教材 only.
   if(!ctx.input.trim())return {result:'ignored',stage:null,reason:'empty'};
   v=adapter.judgeInput(clone(ctx));
   if(!plain(v)||!verdicts.includes(v.result)||!(v.stage===null||uint(v.stage))||
      (['intermediate','correct'].includes(v.result)&&!uint(v.stage)))throw TypeError('JudgeResult');
  }else {if(!E.judgeContextValid(ctx,adapter)||!E.exact(ctx.question))throw TypeError('JudgeContext');v=E.judgeInput(clone(ctx),adapter);}
  if(v.result==='intermediate'&&!uint(v.stage)||['incorrect','pending','ignored'].includes(v.result)&&v.stage!==null)throw TypeError('JudgeResult stage');
  // Existing forced-target barrier. New adapter decides mathematical stage
  // validity; do not infer ordering violations from arbitrary numeric IDs.
  if(ctx.mode==='practice'&&ctx.forceTarget!==null&&ctx.forceTarget!=='final'&&
     (v.result==='correct'&&!(!legacy&&v.answerStage===ctx.forceTarget&&uint(v.answerStage)&&uint(v.stage)&&v.stage>=ctx.forceTarget)||legacy&&v.result==='intermediate'&&v.stage>ctx.forceTarget))
    return {result:'pending',stage:null,reason:'requiredStep'};
  return clone(v);
 }
 function isRepeatedIncorrect(input,history){
  const last=history.at(-1);return last?.result==='incorrect'&&last.input===input;
 }
 function create({adapter,question,mode='practice',phase=null,roundNumber=null,token,legacy=false}={}){
  if(!adapter||typeof adapter.judgeInput!=='function'||typeof token==='undefined'||token===null||!['practice','exam'].includes(mode))throw TypeError('attempt');
  if(!legacy&&(!E.question(question)||!E.exact(question)))throw TypeError('Question');
  const q=clone(question),base={question:q,mode,phase,roundNumber};
  let state={acceptedSteps:[],acceptedStageSteps:[],answerHistory:[],reachedStage:0,currentStage:1,
   stageIncorrectCount:0,materialIncorrectCount:0,forceTarget:null,wrongStageCounts:{},modelShown:{},forcedModel:null,locked:false};
  const optedIn=!legacy&&mode==='practice'&&plain(adapter.metadata)&&Object.hasOwn(adapter.metadata,'pendingSupport');
  if(optedIn&&(!E.metadataValid(adapter.metadata)||typeof adapter.getPendingSupport!=='function'))throw TypeError('PendingSupportRegistration');
  const supportCfg=optedIn?clone(adapter.metadata.pendingSupport):null;
  if(supportCfg){
   state.ordinaryIncorrectCount=0;
   state.pendingSupport={count:0,penalized:false,required:false,message:null,model:null,lastDisplayKey:null,...(supportCfg.grouped===true?{target:null}:{})};
  }
  let active=null,cancelled=false;
  function context(input='',s=state){return {...clone(base),input,acceptedSteps:clone(s.acceptedSteps),acceptedStageSteps:clone(s.acceptedStageSteps),answerHistory:clone(s.answerHistory),reachedStage:s.reachedStage,currentStage:s.currentStage,stageIncorrectCount:s.stageIncorrectCount,materialIncorrectCount:s.ordinaryIncorrectCount??s.materialIncorrectCount,forceTarget:s.forceTarget,...(supportCfg?{pendingSupportRequired:s.pendingSupport.required,...(supportCfg.grouped===true?{pendingSupportTarget:s.pendingSupport.target}:{})}:{})};}
  function callStage(name,ctx,{optional=false}={}){
   if(typeof adapter[name]!=='function'){if(optional)return null;throw TypeError(name);}
   const v=legacy?adapter[name](clone(ctx)):E[name](adapter,clone(ctx));
   if(legacy&&v===null&&optional)return null;
   if(!stage(v))throw TypeError(name);
   return v;
  }
  const initial=callStage('getInitialStage',context(),{optional:legacy});
  if(uint(initial)){state.reachedStage=initial;state.currentStage=initial+1;}
  else if(initial==='final')state.currentStage='final';
  if(!legacy&&!E.judgeContextValid(context(),adapter))throw TypeError('JudgeContext');
  function begin(input,requestToken,{displayKey}={}){
   if(cancelled||requestToken!==token||state.locked)return fail('STALE_RESPONSE');
   if(active)return fail('PENDING_JUDGMENT');
   try{
    const ctx=context(input),duplicate=isRepeatedIncorrect(input,state.answerHistory),judged=duplicate?{result:'ignored',stage:null,reason:'repeatedIncorrect'}:classify(adapter,ctx,{legacy}),result=judged.result,next=clone(state);
    let wrongTarget=null,wrongCount=0,pendingSupportPenalty=false;
    if(supportCfg){
     const p=next.pendingSupport;
     if(result==='pending'&&judged.reason===supportCfg.reason){
      const data=E.getPendingSupport(adapter,{...ctx,pendingSupportReason:judged.reason});
      // A previous mandatory educational destination takes precedence. The
      // provider can also mark the step ineligible for this support policy.
      const earlierForce=uint(ctx.forceTarget)&&data&&ctx.forceTarget<data.stage;
      if(data&&!earlierForce){
       const key=typeof displayKey==='string'&&displayKey.trim()?displayKey:input.trim().replace(/\s+/g,'');
       if(p.lastDisplayKey!==key){
        p.lastDisplayKey=key;p.count=Math.min(3,p.count+1);
        if(!p.penalized&&p.count>=3){
         if(!uint(next.materialIncorrectCount+1))throw Error('counter overflow');
         next.materialIncorrectCount++;pendingSupportPenalty=true;
         p.penalized=true;p.required=true;p.model={input:data.model,stage:data.stage,model:true};
         if(supportCfg.grouped===true)p.target=data.target;
        }else if(supportCfg.grouped===true&&p.penalized&&!p.required&&p.count>=3){
         // Later groups can still receive the learning support, without
         // another miss-equivalent or an automatic answer/stage transition.
         p.required=true;p.target=data.target;p.model={input:data.model,stage:data.stage,model:true};
        }
       }
       p.message=p.required?supportCfg.modelMessage:p.count===1?supportCfg.firstMessage:p.count===2?data.hint:null;
      }else{p.count=0;p.lastDisplayKey=null;p.message=p.required?supportCfg.modelMessage:null;}
     }else if(result!=='ignored'){
      p.count=0;p.lastDisplayKey=null;p.message=p.required?supportCfg.modelMessage:null;
      if(result==='intermediate'&&judged.pendingSupportAccepted===true){
       p.required=false;p.model=null;p.message=null;
       if(supportCfg.grouped===true)p.target=null;
      }else if(result==='intermediate'&&supportCfg.grouped===true&&judged.pendingSupportRemaining){
       // A submitted, accepted real step narrowed the requirement from MN
       // to M or N. Keep the other group's model until manually completed.
       p.target=judged.pendingSupportRemaining;
       p.model={input:judged.pendingSupportRemainingModel,stage:judged.stage,model:true};
       p.message=supportCfg.modelMessage;
      }else if(result==='correct'&&p.required){
       // An adapter opted into a mandatory manual support step cannot
       // report final success while the stage is still outstanding.
       throw Error('PendingSupportRequired');
      }
     }
    }
    // A real exam judge invocation is recorded even when ignored/pending.
    if(!duplicate&&(mode==='exam'||!['ignored','pending'].includes(result)))next.answerHistory.push({input,result,stage:judged.stage});
    if(result==='intermediate'){
     next.acceptedSteps.push(input);next.acceptedStageSteps.push({input,stage:judged.stage});
     const advanced=uint(next.reachedStage)&&judged.stage>next.reachedStage;
     const forcedAccepted=next.forceTarget===judged.stage||(!legacy&&uint(next.forceTarget)&&judged.answerStage===next.forceTarget&&judged.stage>=next.forceTarget);
     if(advanced){next.reachedStage=judged.stage;next.currentStage=judged.stage+1;}
     if(forcedAccepted)next.forceTarget=null;
     if(advanced||forcedAccepted){
      // A permitted intermediate before the mandatory destination is real
      // progress but not acceptance of that destination. Keep its own count
      // and display marker; discard only old, completed-stage state.
      const ongoing=next.forceTarget;
      const count=ongoing===null?0:(next.wrongStageCounts[ongoing]||0);
      const shown=ongoing!==null&&next.modelShown[ongoing]===true;
      next.stageIncorrectCount=count;
      next.wrongStageCounts=count?{[ongoing]:count}:{};
      next.modelShown=shown?{[ongoing]:true}:{};
      if(ongoing===null||next.forcedModel?.stage!==ongoing)next.forcedModel=null;
     }
    }else if(result==='correct'){
     if(uint(judged.stage)&&uint(next.reachedStage))next.reachedStage=Math.max(next.reachedStage,judged.stage);
     next.currentStage=next.reachedStage;next.forceTarget=null;next.stageIncorrectCount=0;next.wrongStageCounts={};next.modelShown={};next.forcedModel=null;next.locked=true;
    }else if(result==='incorrect'){
     if(!uint(next.materialIncorrectCount+1)||!uint(next.stageIncorrectCount+1))throw Error('counter overflow');
     next.materialIncorrectCount++;
     if(supportCfg){if(!uint(next.ordinaryIncorrectCount+1))throw Error('counter overflow');next.ordinaryIncorrectCount++;}
     if(mode==='exam'){next.stageIncorrectCount++;}else{
      // The current mandatory forced target takes precedence. Otherwise ask
      // the material to classify the *actual* wrong expression.
      const target=next.forceTarget??(next.currentStage==='final'?'final':callStage('getIncorrectStage',ctx,{optional:legacy})??next.currentStage);
      const count=(next.wrongStageCounts[target]||0)+1;
      if(!uint(count))throw Error('counter overflow');
      next.wrongStageCounts[target]=count;next.stageIncorrectCount=count;
      wrongTarget=target;wrongCount=count;
     }
    }
    const plan=deepFreeze({ok:true,result,judged:clone(judged),candidate:next,
     requiresSave:mode==='practice'&&(['correct','incorrect'].includes(result)||pendingSupportPenalty),...(supportCfg?{pendingSupportPenalty}:{}),model:null,forceChanged:false});
    active={plan,wrongTarget,wrongCount};return plan;
   }catch(error){return {ok:false,code:'JUDGMENT_FAILED',reason:String(error?.message||error)};}
  }
  function finish(plan,{saved=true,token:requestToken}={}){
   if(cancelled||requestToken!==token||!active||active.plan!==plan)return fail('STALE_RESPONSE');
   const pending=active;active=null;
   if(saved!==true)return fail('SAVE_FAILED');
   state=clone(plan.candidate);
   let model=null,forceChanged=false,supportError=null;
   if(mode==='practice'&&plan.result==='incorrect'){
    const target=pending.wrongTarget,count=pending.wrongCount;
    // No educational follow-up provider is invoked until the actual mistaken
    // input's save succeeded. The committed wrong answer can never be
    // rolled back by a failed optional display/model provider.
    try{
     if(state.forceTarget===null&&(legacy?count>=2:(state.ordinaryIncorrectCount??state.materialIncorrectCount)>=2)){
      const lastInput=state.answerHistory.at(-1)?.input??'';
      const force=callStage('getForcedStage',context(lastInput),{optional:legacy});
      if(force!==null&&!(force==='final'&&state.currentStage==='final')){
       state.forceTarget=force;state.stageIncorrectCount=0;state.wrongStageCounts={};state.modelShown={};state.forcedModel=null;forceChanged=true;
      }
     }
     // Show the actual required intermediate immediately on entry and retain
     // it until that destination is accepted. The final answer is never a
     // display model. No model is submitted, graded or recorded as an input.
     const required=state.forceTarget;
     if(uint(required)&&!state.forcedModel&&!state.modelShown[required]){
      const modelCtx={...context(''),forceTarget:required,currentStage:required};
      const value=legacy?adapter.getForcedModel?.(clone(modelCtx)):E.getForcedModel(adapter,clone(modelCtx));
      if(typeof value!=='string'||!value.trim())throw Error('MODEL_UNAVAILABLE');
      const suppressed=!legacy&&E.forcedModelPresentation(adapter,clone(modelCtx),value)===false;
      if(!suppressed){model={input:value,stage:required,model:true};state.forcedModel=clone(model);}
      state.modelShown[required]=true;
     }
    }catch(error){supportError=String(error?.message||error);}
   }
   return {ok:true,result:plan.result,judged:clone(plan.judged),state:clone(state),candidate:clone(state),model:clone(model),forceChanged,...(supportError?{supportError}:{})};
  }
  return Object.freeze({snapshot:()=>clone(state),context:input=>context(input),begin,finish,cancel(){active=null;cancelled=true;},busy:()=>active!==null});
 }
 return Object.freeze({create,classify,isRepeatedIncorrect});
});
