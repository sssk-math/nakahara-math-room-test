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
  // Formal history is an immutable value, not a persistence transaction.
  // It deliberately excludes generator plans, candidate/search logs and UI state.
  const REASONS=new Set(['clear','timeUp','mistakeLimit','rowTimeoutLimit']);
  const nonemptyString=v=>typeof v==='string'&&v.trim().length>0;
  const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
  const dense=a=>Array.isArray(a)&&Array.from({length:a.length},(_,i)=>own(a,i)).every(Boolean);
  function jsonData(v,seen=new Set()){
    if(v===null||typeof v==='string'||typeof v==='boolean')return true;
    if(typeof v==='number')return Number.isFinite(v);
    if(typeof v!=='object'||(!dense(v)&&(!plain(v)||![Object.prototype,null].includes(Object.getPrototypeOf(v))))||seen.has(v))return false;
    seen.add(v);const ok=Object.values(v).every(x=>jsonData(x,seen));seen.delete(v);return ok;
  }
  function immutable(v){
    if(v&&typeof v==='object'){for(const child of Object.values(v))immutable(child);Object.freeze(v);}
    return v;
  }
  const bad=()=>{throw TypeError('InvalidExamHistory')};
  function dateOK(s){
    if(typeof s!=='string')return false;
    const m=s.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.\d{1,3})?(Z|[+-]\d{2}:\d{2})$/);
    if(!m)return false;
    const y=+m[1],month=+m[2],d=+m[3],days=[31,y%4===0&&(y%100!==0||y%400===0)?29:28,31,30,31,30,31,31,30,31,30,31];
    const offset=m[7];
    return y>=1&&month>=1&&month<=12&&d>=1&&d<=days[month-1]&&+m[4]<=23&&+m[5]<=59&&+m[6]<=59&&
      (offset==='Z'||(+offset.slice(1,3)<=23&&+offset.slice(4,6)<=59))&&Number.isFinite(Date.parse(s));
  }
  function pair(v){
    if(!dense(v)||v.length!==2||!v.every(Number.isSafeInteger)||v[1]<=0)return false;
    let a=BigInt(v[0]),b=BigInt(v[1]);if(a<0n)a=-a;
    while(b){const t=a%b;a=b;b=t;}return a===1n;
  }
  const engine=()=>root.MathLABEngine??(typeof require==='function'?require('./mathlab_engine.js'):null);
  function settingsOK(e,phase,count){
    return plain(e)&&Object.keys(e).length===7&&e.phase===phase&&positive(e.questionCount)&&e.questionCount===count&&positive(e.rowTimeSeconds)&&e.totalTimeSeconds===300&&e.lpLimit===5&&e.tpLimit===3&&e.rowTimeoutMode==='cumulative';
  }
  function questionOK(q,number){
    if(q?.type==='linear')return q.number===number&&jsonData(q)&&engine()?.question(q)===true&&engine()?.exact(q)===true;
    if(q?.type!==undefined)return false;
    if(!plain(q)||q.number!==number||typeof q.id!=='string'||!/^(0|[1-9][0-9]*)$/.test(q.id)||
       !dense(q.terms)||!q.terms.length||!q.terms.every(pair)||!dense(q.ops)||!pair(q.answer)||
       !plain(q.attrs)||!jsonData(q.attrs))return false;
    return q.terms.length===1?q.ops.length===1&&q.ops[0]==='recip':
      q.ops.length===q.terms.length-1&&(q.ops.every(x=>x==='+'||x==='-')||q.ops.every(x=>x==='*'||x==='/'));
  }
  function savedQuestion(q,i){
    if(!questionOK(q,i))bad();
    if(q.type==='linear')return clone(q);
    const attrs=clone(q.attrs);
    // selection_index is generator-only; other named diagnostic fields are not
    // mathematical/display attributes and must not enter the detail.
    for(const k of ['selection_index','candidate_count','candidateCount','searchNodes','optimizationScore','frequencyScore','diagnostic','diagnostics'])delete attrs[k];
    return {number:q.number,id:q.id,terms:clone(q.terms),ops:clone(q.ops),attrs,answer:clone(q.answer)};
  }
  function eventCopy(a){
    if(!plain(a)||typeof a.value!=='string'||!(a.stage===null||integer(a.stage)))bad();
    const ok=a.kind==='judge'?VERDICTS.has(a.result):
      a.kind==='rowTimeout'?a.result==='rowTimeout'&&a.stage===null:
      a.kind==='unsubmittedAtTimeUp'?a.result==='unsubmitted'&&a.stage===null&&nonemptyString(a.value):false;
    if(!ok)bad();
    return {kind:a.kind,value:a.value,result:a.result,stage:a.stage};
  }
  function validateRows(rows,reason){
    if(!dense(rows)||!rows.length)bad();
    let correct=0,wrong=0,timeout=0,noMistake=0,unfinished=false,unsubmitted=0,exhausted=false;
    for(let i=0;i<rows.length;i++){
      const q=rows[i];if(!plain(q)||!dense(q.answers)||typeof q.started!=='boolean'||typeof q.finalCorrect!=='boolean'||
         q.started!==(q.answers.length>0)||unfinished&&q.started)bad();
      let qc=0,qw=0,qt=0,qu=0;
      for(let j=0;j<q.answers.length;j++){
        if(exhausted)bad();
        const a=eventCopy(q.answers[j]);
        if(a.result==='correct'){qc++;if(j!==q.answers.length-1)bad();}
        if(a.result==='incorrect'){qw++;if(wrong+qw===5)exhausted=true;}
        if(a.result==='rowTimeout'){qt++;if(timeout+qt===3)exhausted=true;}
        if(a.kind==='unsubmittedAtTimeUp'){qu++;if(reason!=='timeUp'||j!==q.answers.length-1)bad();}
      }
      if(qc>1||qu>1||q.finalCorrect!==(qc===1)||qu&&q.finalCorrect)bad();
      if(own(q,'hadMistake')&&q.hadMistake!==(qw>0)||own(q,'hadTimeout')&&q.hadTimeout!==(qt>0)||
         own(q,'unsubmittedAtTimeUp')&&q.unsubmittedAtTimeUp!==(qu>0))bad();
      if(q.finalCorrect){correct++;if(!qw&&!qt)noMistake++;}
      else unfinished=true;
      wrong+=qw;timeout+=qt;unsubmitted+=qu;
    }
    if(unsubmitted>1)bad();
    return {correctCount:correct,incorrectCount:wrong,rowTimeoutCount:timeout,noMistakeQuestionCount:noMistake};
  }
  function consistentCounts(r,summary){
    return Object.keys(summary).every(k=>integer(r[k])&&r[k]===summary[k]);
  }
  function validCommonDetail(d){
    if(!plain(d)||!REASONS.has(d.result)||!PHASES.includes(d.phase)||!integer(d.elapsedMs)||d.elapsedMs>300000||
       !nonemptyString(d.examId)||!/^[0-9a-f]+$/.test(d.examId)||!dateOK(d.examDate)||!nonemptyString(d.configVersion)||
       !integer(d.generationVersion)||typeof d.seed!=='string'||!d.seed.length||d.seed.length>1024||
       !dense(d.questions)||!d.questions.length||!dense(d.questionIdentities)||d.questionIdentities.length!==d.questions.length||
       !d.questionIdentities.every(nonemptyString)||new Set(d.questionIdentities).size!==d.questions.length||
       !integer(d.consecutiveCorrectCount))bad();
    d.questions.forEach((q,i)=>{if(!plain(q)||!questionOK(q.question,i+1))bad();});
    const typed=d.questions[0]?.question?.type==='linear';
    if(d.questions.some(q=>(q.question.type==='linear')!==typed)||typed&&(!nonemptyString(d.problemSetId)||!settingsOK(d.examSettings,d.phase,d.questions.length)))bad();
    const s=validateRows(d.questions,d.result);
    if(!consistentCounts(d,s)||s.incorrectCount>5||s.rowTimeoutCount>3||
       (d.result==='clear'?s.correctCount!==d.questions.length:s.correctCount===d.questions.length)||
       (d.result==='mistakeLimit'?s.incorrectCount!==5:s.incorrectCount>=5)||
       (d.result==='rowTimeoutLimit'?s.rowTimeoutCount!==3:s.rowTimeoutCount>=3))bad();
    return s;
  }
  function freezeFormalOutcome({terminal:t,verifiedSet:set,examId,examDate,configVersion,questionIdentities}={}){
    if(!plain(t)||t.formal!==true||!REASONS.has(t.reason)||!PHASES.includes(t.phase)||!dense(t.questions)||
       !plain(set)||typeof set.material!=='string'||!/^[0-9]{6}$/.test(set.material)||!nonemptyString(set.problemSetId)||!positive(set.generationVersion)||set.mode!=='exam'||set.phase!==t.phase||!dense(set.questions)||set.questions.length!==t.questions.length||
       !plain(t.streaks)||!dense(questionIdentities))bad();
    const ps=streak(t.streaks.phase),ms=streak(t.streaks.material);
    if(!ps||!ms||!t.streaks.phase||!t.streaks.material)bad();
    const summary=validateRows(t.questions,t.reason);
    const clear=t.reason==='clear',perfect=clear&&summary.incorrectCount===0&&summary.rowTimeoutCount===0;
    if(!consistentCounts(t,summary)||t.clear!==clear||t.perfect!==perfect||t.currentQuestionIndex!==(clear?set.questions.length-1:summary.correctCount)||
       (t.reason==='timeUp'?t.elapsedMs!==300000:t.elapsedMs>=300000)||
       (!clear&&(ps.current!==0||ms.current!==0))||
       (clear&&(ps.current===0||ms.current===0)))bad();
    const detail={examId,examDate,phase:t.phase,elapsedMs:t.elapsedMs,result:t.reason,...summary,configVersion,
      generationVersion:set.generationVersion,seed:set.seed,questionIdentities:clone(questionIdentities),
      questions:set.questions.map((question,i)=>{
        const track=t.questions[i];
        if(track.number!==i+1)bad();
        return {question:savedQuestion(question,i+1),answers:track.answers.map(eventCopy),started:track.started,finalCorrect:track.finalCorrect};
      }),consecutiveCorrectCount:ms.current,...(set.questions[0]?.type==='linear'?{problemSetId:set.problemSetId,examSettings:clone(t.examSettings)}:{})};
    validCommonDetail(detail);
    return immutable({...detail,streaks:{phase:ps,material:ms},clear,perfect});
  }
  function toExamDetail(outcome,{newBestTime,newStreak}={}){
    validCommonDetail(outcome);
    if(!positive(outcome.generationVersion)||typeof newBestTime!=='boolean'||typeof newStreak!=='boolean'||
       newBestTime&&(outcome.result!=='clear'||outcome.noMistakeQuestionCount!==outcome.questions.length))bad();
    const {examId,examDate,phase,elapsedMs,result,correctCount,incorrectCount,rowTimeoutCount,noMistakeQuestionCount,
      configVersion,generationVersion,seed,questionIdentities,questions,consecutiveCorrectCount}=outcome;
    return immutable({examId,examDate,phase,elapsedMs,result,correctCount,incorrectCount,rowTimeoutCount,noMistakeQuestionCount,
      configVersion,generationVersion,seed,questionIdentities:clone(questionIdentities),
      questions:questions.map((item,i)=>({question:savedQuestion(item.question,i+1),answers:item.answers.map(eventCopy),started:item.started,finalCorrect:item.finalCorrect})),
      consecutiveCorrectCount,newBestTime,newStreak,...(questions[0]?.question?.type==='linear'?{problemSetId:outcome.problemSetId,examSettings:clone(outcome.examSettings)}:{})});
  }
  function reviewQuestions(detail){
    validCommonDetail(detail);
    // Original numbers, original saved answer, actual events only. No regeneration.
    return immutable(detail.questions.filter(q=>q.started===true).map(q=>({
      question:clone(q.question),started:true,finalCorrect:q.finalCorrect,
      answers:q.answers.map(a=>({...eventCopy(a),isCorrect:['correct','intermediate'].includes(a.result)}))
    })));
  }
  function resultStats(detail){
    validCommonDetail(detail);
    if(own(detail,'newBestTime')&&typeof detail.newBestTime!=='boolean'||own(detail,'newStreak')&&typeof detail.newStreak!=='boolean'||
       detail.newBestTime&&(detail.result!=='clear'||detail.noMistakeQuestionCount!==detail.questions.length))bad();
    const clear=detail.result==='clear',tenths=Math.floor(detail.elapsedMs/100);
    const elapsedText=clear?String(Math.floor(tenths/600))+':'+String(Math.floor(tenths%600/10)).padStart(2,'0')+'.'+String(tenths%10):'未クリア';
    // Average is integer half-up to two decimal seconds, from the saved
    // elapsed millisecond numerator and the saved correct-count denominator.
    const hundredths=clear?Math.floor((detail.elapsedMs+5*detail.correctCount)/(10*detail.correctCount)):0;
    const averageText=clear?String(Math.floor(hundredths/100))+'.'+String(hundredths%100).padStart(2,'0')+'秒':'未クリア';
    return immutable({count:detail.questions.length,correctCount:detail.correctCount,elapsedTime:detail.elapsedMs,
      mistakeCount:detail.incorrectCount,noMistakeQuestionCount:detail.noMistakeQuestionCount,
      consecutiveCorrectCount:detail.consecutiveCorrectCount,newBestTime:detail.newBestTime===true,newStreak:detail.newStreak===true,
      elapsedText,averageText});
  }
  function create(options={}){
    const now=options.now||(()=>root.performance.now());
    if(typeof now!=='function')throw TypeError('monotonic clock required');
    let serial=0,lastAt=null,st,lastJudge=null;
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
      const elapsedMs=before?0:st.terminal?.elapsedMs??Math.max(0,Math.min(st.totalTimeSeconds*1000,Math.floor(at-st.startedAt)));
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
      const hasPhaseSettings=plain(examConfig?.phaseSettings);
      const e=hasPhaseSettings?engine()?.resolveExamConfig(examConfig,phase):examConfig;
      if(!PHASES.includes(phase)||!plain(e)||!Array.isArray(examConfig?.phases)||!examConfig.phases.includes(phase)||
         !positive(e.questionCount)||!positive(e.rowTimeSeconds)||e.totalTimeSeconds!==300||
         e.lpLimit!==5||e.tpLimit!==3||e.rowTimeoutMode!=='cumulative'||!plain(streaks))return invalid();
      const p=streak(streaks.phase),m=streak(streaks.material);
      if(!p||!m||serial>=Number.MAX_SAFE_INTEGER)return invalid();
      // All runtime counters are in-memory and unrelated to persistent aggregates.
      serial++;lastAt=null;lastJudge=null;st=blank();
      st.state='generating';st.phase=phase;st.questionCount=e.questionCount;st.rowTimeSeconds=e.rowTimeSeconds;
      st.totalTimeSeconds=e.totalTimeSeconds;st.lp=e.lpLimit;st.tp=e.tpLimit;
      if(hasPhaseSettings)st.examSettings={phase,questionCount:e.questionCount,rowTimeSeconds:e.rowTimeSeconds,totalTimeSeconds:e.totalTimeSeconds,lpLimit:e.lpLimit,tpLimit:e.tpLimit,rowTimeoutMode:e.rowTimeoutMode};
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
      lastAt=null;lastJudge=null;st=blank();st.state='stopped';st.phase=prev.phase;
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
      lastAt=t;lastJudge=null;st.startedAt=t;st.deadline=t+st.totalTimeSeconds*1000;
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
    const validRevision=v=>v===undefined||integer(v);
    // Revisions are transient UI input-edit counters. A retained submitted
    // incorrect/pending/ignored value must not become another unsubmitted row.
    // After an accepted intermediate, the input is cleared by contract.
    function unsubmitted(value,revision){
      if(!nonempty(value))return false;
      if(!lastJudge||lastJudge.result==='intermediate')return true;
      if(integer(revision)&&integer(lastJudge.revision))return revision!==lastJudge.revision||value!==lastJudge.value;
      return value!==lastJudge.value;
    }
    function finalize(reason,at,pendingInput,inputRevision){
      const pending=reason==='timeUp'&&unsubmitted(pendingInput,inputRevision);

      if(!live()||st.terminal)return stale();
      if(reason==='timeUp'){
        breakStreak();
        if(pending){
          const q=currentQuestion();
          if(q){q.started=true;q.unsubmittedAtTimeUp=true;q.answers.push({kind:'unsubmittedAtTimeUp',value:typeof pendingInput==='string'?pendingInput:'',result:'unsubmitted',stage:null});}
        }
      }
      const endedAt=reason==='timeUp'?st.deadline:at;
      // A timeUp ends at the configured exact limit; binary floating-point
      // subtraction of performance.now values may be 299999.999999... .
      const elapsedMs=reason==='timeUp'?st.totalTimeSeconds*1000:
        Math.max(0,Math.min(st.totalTimeSeconds*1000-1,Math.floor(endedAt-st.startedAt)));
      st.terminal={reason,endedAt,elapsedMs,formal:true,phase:st.phase,clear:reason==='clear',
        perfect:reason==='clear'&&st.incorrectCount===0&&st.rowTimeoutCount===0,
        currentQuestionIndex:st.index,correctCount:st.correctCount,incorrectCount:st.incorrectCount,
        rowTimeoutCount:st.rowTimeoutCount,noMistakeQuestionCount:st.noMistakeQuestionCount,
        streaks:clone(st.streaks),questions:clone(st.questions)};
      if(st.examSettings)st.terminal.examSettings=clone(st.examSettings);
      if(pending)st.terminal.unsubmittedInput=pendingInput;
      st.state='ending';return result('finished',{reason});
    }
    // All accepted events use the same monotonic clock and one priority check.
    // Stale row callbacks are discarded before expiration checks. A current
    // row/session's tick gives the whole-exam deadline priority.
    function expire(at,rowEpoch,pendingInput,inputRevision){
      lastAt=at;
      if(at>=st.deadline)return finalize('timeUp',at,pendingInput,inputRevision);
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
    function tick({token,rowEpoch,at,pendingInput,inputRevision}={}){
      if(!tokenOK(token)||!live())return stale();
      if(!positive(rowEpoch)||!validRevision(inputRevision))return invalid();
      if(rowEpoch!==st.rowEpoch)return stale();
      const t=atValue(at);if(t===null)return invalid();
      return expire(t,rowEpoch,pendingInput,inputRevision)||result('none');
    }
    function judge({token,rowEpoch,at,verdict,input,stage,inputRevision}={}){
      if(!tokenOK(token)||st.state!=='active')return stale();
      if(!positive(rowEpoch)||!validRevision(inputRevision))return invalid();
      if(rowEpoch!==st.rowEpoch)return stale();
      const t=atValue(at);if(t===null)return invalid();
      const expiry=expire(t,rowEpoch,input,inputRevision);
      if(expiry)return expiry;
      const v=plain(verdict)?verdict.result:verdict;
      const step=plain(verdict)?(verdict.stage??null):(stage??null);
      if(!VERDICTS.has(v)||(step!==null&&!integer(step))||(input!==undefined&&typeof input!=='string'))return invalid();
      // An accepted judge operation is a started question, even if ignored/pending.
      const q=currentQuestion();q.started=true;
      q.answers.push({kind:'judge',value:input??'',result:v,stage:step});
      lastJudge={value:input??'',result:v,revision:inputRevision};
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
      const previousIndex=st.index;st.index++;lastJudge=null;resetRow(t);
      return result('correct',{previousIndex,nextIndex:st.index,resetRow:true,clearInput:true});
    }
    function openInterrupt({token,at,pendingInput,inputRevision}={}){
      if(!tokenOK(token)||st.state!=='active')return stale();
      const t=atValue(at);if(t===null||!validRevision(inputRevision))return invalid();
      const expiry=expire(t,undefined,pendingInput,inputRevision);if(expiry?.event==='finished')return expiry;
      st.state='confirming';return result('confirming',{timingEvent:expiry?.event||'none'});
    }
    function cancelInterrupt({token,at,pendingInput,inputRevision}={}){
      if(!tokenOK(token)||st.state!=='confirming')return stale();
      const t=atValue(at);if(t===null||!validRevision(inputRevision))return invalid();
      const expiry=expire(t,undefined,pendingInput,inputRevision);if(expiry?.event==='finished')return expiry;
      st.state='active';return result('active',{timingEvent:expiry?.event||'none'});
    }
    function confirmInterrupt({token,at,pendingInput,inputRevision}={}){
      if(!tokenOK(token)||st.state!=='confirming')return stale();
      const t=atValue(at);if(t===null||!validRevision(inputRevision))return invalid();
      const expiry=expire(t,undefined,pendingInput,inputRevision);if(expiry?.event==='finished')return expiry;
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
      lastAt=null;lastJudge=null;st=blank();originalStreaks=clone(st.streaks);return result('before');
    }
    return Object.freeze({snapshot,begin,generationSucceeded,generationFailed,firstRendered,tick,judge,openInterrupt,cancelInterrupt,confirmInterrupt,completeEnd,returnBefore,stop});
  }
  return Object.freeze({create,freezeFormalOutcome,toExamDetail,reviewQuestions,resultStats});
});
