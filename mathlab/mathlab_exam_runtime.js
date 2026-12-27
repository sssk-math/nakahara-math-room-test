/* Pure common exam state machine. No DOM, generation, storage or educational judgement. */
(function(root,factory){
  'use strict';
  const api=factory(root);
  if(typeof module==='object'&&module.exports)module.exports=api;
  else root.MathLabExamRuntime=api;
})(globalThis,function(root){
  'use strict';
  const PHASES=['early','middle','late'];
  const VERDICTS=new Set(['correct','intermediate','incorrect','pending','ignored']);
  const integer=n=>Number.isSafeInteger(n)&&n>=0;
  const positive=n=>Number.isSafeInteger(n)&&n>0;
  const clone=x=>JSON.parse(JSON.stringify(x));
  const plain=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
  function streak(x){
    if(x===undefined)return {current:0,max:0};
    if(!plain(x)||!integer(x.current)||!integer(x.max)||x.current>x.max)return null;
    return {current:x.current,max:x.max};
  }
  function create(options={}){
    const now=options.now||(()=>root.performance.now());
    if(typeof now!=='function')throw TypeError('monotonic clock required');
    let serial=0,lastAt=null,st;
    function blank(){
      return {state:'before',token:serial,phase:null,questionCount:0,rowTimeSeconds:0,totalTimeSeconds:300,
        lp:5,tp:3,rowEpoch:0,index:0,startedAt:null,deadline:null,rowDeadline:null,
        correctCount:0,incorrectCount:0,rowTimeoutCount:0,noMistakeQuestionCount:0,
        streaks:{phase:{current:0,max:0},material:{current:0,max:0}},questions:[],terminal:null,stopCode:null};
    }
    st=blank();let originalStreaks=clone(st.streaks);
    function timing(){
      const before=st.startedAt===null;
      const at=st.terminal?.endedAt??lastAt;
      const totalMs=before?st.totalTimeSeconds*1000:Math.max(0,st.deadline-at);
      const rowMs=before?st.rowTimeSeconds*1000:Math.max(0,st.rowDeadline-at);
      const elapsedMs=before?0:Math.max(0,Math.min(st.totalTimeSeconds*1000,Math.floor(at-st.startedAt)));
      return {totalRemainingMs:Math.min(st.totalTimeSeconds*1000,totalMs),rowRemainingMs:Math.min(st.rowTimeSeconds*1000,rowMs),elapsedMs};
    }
    function snapshot(){
      return clone({...st,...timing(),finished:st.terminal!==null,hadMistake:st.incorrectCount>0||st.rowTimeoutCount>0});
    }
    const result=(event,extra={},ok=true)=>({ok,event,state:snapshot(),...extra});
    const stale=()=>result('stale',{},false);
    const invalid=()=>result('invalid',{},false);
    const live=()=>st.state==='active'||st.state==='confirming';
    const tokenOK=token=>positive(token)&&token===st.token;
    function atValue(at){
      let v;
      try{v=at===undefined?now():at;}catch(_){return null;}
      if(typeof v!=='number'||!Number.isFinite(v)||v<0||(lastAt!==null&&v<lastAt))return null;
      return v;
    }
    function initQuestion(number){return {number,started:false,finalCorrect:false,hadMistake:false,hadTimeout:false,unsubmittedAtTimeUp:false,answers:[]};}
    function begin({phase,examConfig,streaks={}}={}){
      if(st.state!=='before')return stale();
      const e=examConfig;
      if(!PHASES.includes(phase)||!plain(e)||!Array.isArray(e.phases)||!e.phases.includes(phase)||
         !positive(e.questionCount)||!positive(e.rowTimeSeconds)||e.totalTimeSeconds!==300||
         e.lpLimit!==5||e.tpLimit!==3||e.rowTimeoutMode!=='cumulative'||!plain(streaks))return invalid();
      const p=streak(streaks.phase),m=streak(streaks.material);
      if(!p||!m||serial>=Number.MAX_SAFE_INTEGER)return invalid();
      // All runtime counters are in-memory and unrelated to persistent aggregates.
      serial++;lastAt=null;st=blank();
      st.state='generating';st.phase=phase;st.questionCount=e.questionCount;st.rowTimeSeconds=e.rowTimeSeconds;
      st.totalTimeSeconds=e.totalTimeSeconds;st.lp=e.lpLimit;st.tp=e.tpLimit;
      st.streaks={phase:p,material:m};originalStreaks=clone(st.streaks);
      return result('begun');
    }
    function generationSucceeded(token){
      if(!tokenOK(token)||st.state!=='generating')return stale();
      st.state='rendering';return result('generated');
    }
    function generationFailed(token,code='GENERATOR_FAILURE'){
      if(!tokenOK(token)||!['generating','rendering'].includes(st.state))return stale();
      return stop(token,code);
    }
    function stop(token,code='INTERNAL'){
      if(!tokenOK(token)||!['generating','rendering','active','confirming','ending'].includes(st.state))return stale();
      // Safe stop is not a voluntary interruption or formal termination. Do not
      // adopt counters, streak changes, answers, or even a not-yet-adopted result.
      const prev=st;
      lastAt=null;st=blank();st.state='stopped';st.phase=prev.phase;
      st.questionCount=prev.questionCount;st.rowTimeSeconds=prev.rowTimeSeconds;
      st.streaks=clone(originalStreaks);st.stopCode=typeof code==='string'?code:'INTERNAL';
      return result('stopped');
    }
    function resetRow(at){
      st.rowEpoch++;st.rowDeadline=at+st.rowTimeSeconds*1000;
    }
    function firstRendered(token,at){
      if(!tokenOK(token)||st.state!=='rendering')return stale();
      const t=atValue(at);if(t===null)return invalid();
      lastAt=t;st.startedAt=t;st.deadline=t+st.totalTimeSeconds*1000;
      try{st.questions=Array.from({length:st.questionCount},(_,i)=>initQuestion(i+1));}
      catch(_){return stop(token,'INTERNAL');}
      resetRow(t);st.state='active';return result('activated');
    }
    function breakStreak(){
      st.streaks.phase.current=0;st.streaks.material.current=0;
    }
    function raiseStreak(){
      for(const s of [st.streaks.phase,st.streaks.material]){
        s.current++;
        s.max=Math.max(s.max,s.current);
      }
    }
    function currentQuestion(){return st.questions[st.index];}
    const nonempty=v=>typeof v==='string'&&v.trim().length>0;
    function finalize(reason,at,pendingInput){
      if(!live()||st.terminal)return stale();
      if(reason==='timeUp'){
        breakStreak();
        if(nonempty(pendingInput)){
          const q=currentQuestion();
          if(q){q.started=true;q.unsubmittedAtTimeUp=true;q.answers.push({kind:'unsubmittedAtTimeUp',value:typeof pendingInput==='string'?pendingInput:'',result:'unsubmitted',stage:null});}
        }
      }
      const endedAt=reason==='timeUp'?st.deadline:at;
      const elapsedMs=Math.max(0,Math.min(st.totalTimeSeconds*1000,Math.floor(endedAt-st.startedAt)));
      st.terminal={reason,endedAt,elapsedMs,formal:true,phase:st.phase,clear:reason==='clear',
        perfect:reason==='clear'&&st.incorrectCount===0&&st.rowTimeoutCount===0,
        currentQuestionIndex:st.index,correctCount:st.correctCount,incorrectCount:st.incorrectCount,
        rowTimeoutCount:st.rowTimeoutCount,noMistakeQuestionCount:st.noMistakeQuestionCount,
        streaks:clone(st.streaks),questions:clone(st.questions)};
      if(reason==='timeUp'&&nonempty(pendingInput)&&typeof pendingInput==='string')st.terminal.unsubmittedInput=pendingInput;
      st.state='ending';return result('finished',{reason});
    }
    // All accepted events use the same monotonic clock and one priority check.
    // Stale row callbacks are discarded before expiration checks. A current
    // row/session's tick gives the whole-exam deadline priority.
    function expire(at,rowEpoch,pendingInput){
      lastAt=at;
      if(at>=st.deadline)return finalize('timeUp',at,pendingInput);
      if(rowEpoch!==undefined&&rowEpoch!==st.rowEpoch)return stale();
      if(at<st.rowDeadline)return null;
      const q=currentQuestion();q.started=true;q.hadTimeout=true;
      q.answers.push({kind:'rowTimeout',value:typeof pendingInput==='string'?pendingInput:'',result:'rowTimeout',stage:null});
      st.tp--;st.rowTimeoutCount++;breakStreak();
      if(st.tp===0){
        st.rowEpoch++;return finalize('rowTimeoutLimit',at);
      }
      // Hold current question, input and all accepted intermediate stages.
      resetRow(at);
      return result('rowTimeout',{keepInput:true,keepSteps:true});
    }
    function tick({token,rowEpoch,at,pendingInput}={}){
      if(!tokenOK(token)||!live())return stale();
      if(!positive(rowEpoch))return invalid();
      if(rowEpoch!==st.rowEpoch)return stale();
      const t=atValue(at);if(t===null)return invalid();
      return expire(t,rowEpoch,pendingInput)||result('none');
    }
    function judge({token,rowEpoch,at,verdict,input,stage}={}){
      if(!tokenOK(token)||st.state!=='active')return stale();
      if(!positive(rowEpoch))return invalid();
      if(rowEpoch!==st.rowEpoch)return stale();
      const t=atValue(at);if(t===null)return invalid();
      const expiry=expire(t,rowEpoch,input);
      if(expiry)return expiry;
      const v=plain(verdict)?verdict.result:verdict;
      const step=plain(verdict)?(verdict.stage??null):(stage??null);
      if(!VERDICTS.has(v)||(step!==null&&!integer(step))||(input!==undefined&&typeof input!=='string'))return invalid();
      // An accepted judge operation is a started question, even if ignored/pending.
      const q=currentQuestion();q.started=true;
      q.answers.push({kind:'judge',value:input??'',result:v,stage:step});
      if(v==='ignored'||v==='pending')return result(v,{keepInput:true,keepSteps:true});
      if(v==='intermediate'){resetRow(t);return result('intermediate',{resetRow:true,clearInput:true});}
      if(v==='incorrect'){
        q.hadMistake=true;st.incorrectCount++;st.lp--;breakStreak();
        if(st.lp===0)return {...finalize('mistakeLimit',t),appliedVerdict:'incorrect'};
        return result('incorrect',{keepInput:true,keepSteps:true});
      }
      // A valid stored safe integer at the boundary is not an invalid exam
      // setting. Check both cumulative counters before any final-correct increment.
      if(st.streaks.phase.current>=Number.MAX_SAFE_INTEGER||st.streaks.material.current>=Number.MAX_SAFE_INTEGER)return stop(token,'INTERNAL');
      q.finalCorrect=true;st.correctCount++;
      if(!q.hadMistake&&!q.hadTimeout)st.noMistakeQuestionCount++;
      raiseStreak();
      if(st.correctCount===st.questionCount)return {...finalize('clear',t),appliedVerdict:'correct'};
      const previousIndex=st.index;st.index++;resetRow(t);
      return result('correct',{previousIndex,nextIndex:st.index,resetRow:true,clearInput:true});
    }
    function openInterrupt({token,at,pendingInput}={}){
      if(!tokenOK(token)||st.state!=='active')return stale();
      const t=atValue(at);if(t===null)return invalid();
      const expiry=expire(t,undefined,pendingInput);if(expiry?.event==='finished')return expiry;
      st.state='confirming';return result('confirming',{timingEvent:expiry?.event||'none'});
    }
    function cancelInterrupt({token,at,pendingInput}={}){
      if(!tokenOK(token)||st.state!=='confirming')return stale();
      const t=atValue(at);if(t===null)return invalid();
      const expiry=expire(t,undefined,pendingInput);if(expiry?.event==='finished')return expiry;
      st.state='active';return result('active',{timingEvent:expiry?.event||'none'});
    }
    function confirmInterrupt({token,at,pendingInput}={}){
      if(!tokenOK(token)||st.state!=='confirming')return stale();
      const t=atValue(at);if(t===null)return invalid();
      const expiry=expire(t,undefined,pendingInput);if(expiry?.event==='finished')return expiry;
      // Interruption only requests the two current-streak resets. Runtime maximum
      // attained in an unfinished exam must NOT overwrite either stored maximum.
      st.streaks={phase:{current:0,max:originalStreaks.phase.max},material:{current:0,max:originalStreaks.material.max}};
      st.terminal={reason:'interrupted',formal:false,phase:st.phase,endedAt:t,elapsedMs:Math.max(0,Math.floor(t-st.startedAt)),
        streaks:clone(st.streaks)};
      st.state='interrupted';return result('interrupted',{timingEvent:expiry?.event||'none'});
    }
    function completeEnd(token){
      if(!tokenOK(token)||st.state!=='ending'||!st.terminal?.formal)return stale();
      st.state='result';return result('result');
    }
    function returnBefore(token){
      if(!tokenOK(token)||!['result','interrupted','stopped'].includes(st.state))return stale();
      lastAt=null;st=blank();originalStreaks=clone(st.streaks);return result('before');
    }
    return Object.freeze({snapshot,begin,generationSucceeded,generationFailed,firstRendered,tick,judge,openInterrupt,cancelInterrupt,confirmInterrupt,completeEnd,returnBefore,stop});
  }
  return Object.freeze({create});
});
