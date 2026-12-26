(function (root) {
  'use strict';
  const MATERIAL_ID='112101', MATERIAL_NAME='正の数・負の数の加法';
  const GENERATION_VERSION=3, PROBLEM_SET_ID='112101-main';
  const PATTERN_IDS=Array.from({length:15},(_,i)=>i);
  const PATTERN_ANSWER_SIGNS={0:1,1:1,2:-1,3:0,4:1,5:-1,6:0,7:-1,8:1,9:-1,10:0,11:1,12:-1,13:0,14:-1};
  const QUOTAS={0:10,1:2,2:1,3:1,4:2,5:1,6:1,7:2,8:9,9:10,10:2,11:9,12:10,13:2,14:38};
  const POOLS=[
    {name:'pp',ids:[0]}, {name:'pn-positive',ids:[1,4,8,11]},
    {name:'pn-negative',ids:[2,5,9,12]}, {name:'pn-zero',ids:[3,6,10,13]},
    {name:'nn',ids:[7,14]}
  ];
  const clone=v=>JSON.parse(JSON.stringify(v));
  const pairKey=(a,b)=>[a,b].sort((x,y)=>x-y).join(',');
  const fnv1a=str=>{let h=0x811c9dc5;for(let i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,0x01000193);}return h>>>0;};
  function mulberry32(seed){let a=seed>>>0;return function(){a=(a+0x6D2B79F5)|0;let t=Math.imul(a^(a>>>15),1|a);t^=t+Math.imul(t^(t>>>7),61|t);return ((t^(t>>>14))>>>0)/4294967296;};}
  function streams(round){
    const master=fnv1a(JSON.stringify([MATERIAL_ID,PROBLEM_SET_ID,GENERATION_VERSION,round]));
    const make=name=>mulberry32(fnv1a(JSON.stringify([master,name])));
    return {master,pattern:make('pattern'),candidate:make('candidate'),reuse:make('reuse'),order:make('order')};
  }
  const pick=(arr,rng)=>arr[Math.floor(rng()*arr.length)];
  function shuffle(a,rng){const out=a.slice();for(let i=out.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[out[i],out[j]]=[out[j],out[i]];}return out;}
  function patternSpec(id){return ({0:['pp','positive'],1:['pn','positive'],2:['pn','negative'],3:['pn','zero'],4:['np','positive'],5:['np','negative'],6:['np','zero'],7:['nn','negative'],8:['pn','positive'],9:['pn','negative'],10:['pn','zero'],11:['np','positive'],12:['np','negative'],13:['np','zero'],14:['nn','negative']})[id];}
  function signedQuestion(id,a,b){
    const signs=patternSpec(id)[0];
    const left=signs[0]==='p'?a:-a, right=signs[1]==='p'?b:-b;
    return {patternId:id,left,right,answer:left+right};
  }
  function poolCandidates(pool,maxAbs){
    const out=[];
    if(pool.name==='pp'||pool.name==='nn'){
      for(let a=1;a<=maxAbs;a++)for(let b=a;b<=maxAbs;b++){
        const left=pool.name==='pp'?a:-a,right=pool.name==='pp'?b:-b;
        out.push({left,right,key:pairKey(left,right)});
      }
    }else{
      for(let pos=1;pos<=maxAbs;pos++)for(let neg=1;neg<=maxAbs;neg++){
        const valid=pool.name==='pn-positive'?pos>neg:pool.name==='pn-negative'?pos<neg:pos===neg;
        if(valid)out.push({left:pos,right:-neg,key:pairKey(pos,-neg)});
      }
    }
    return out.sort((x,y)=>{const a=x.key.split(',').map(Number),b=y.key.split(',').map(Number);return a[0]-b[0]||a[1]-b[1];});
  }
  function makeLegacyQueue(round,rng){
    const groups=[],add=(id,n)=>{for(let i=0;i<n;i++)groups.push(id);};
    const group=ids=>{
      let ordered=shuffle(ids,rng);
      const zeroIds=ids.filter(id=>[3,6,10,13].includes(id));
      if(ids.length>=7&&zeroIds.length>=2){
        const zeroAdjacent=seq=>seq.reduce((n,id,i)=>n+(i>0&&zeroIds.includes(seq[i-1])&&zeroIds.includes(id)?1:0),0)
          +(groups.length&&zeroIds.includes(groups[groups.length-1])&&zeroIds.includes(seq[0])?1:0);
        let best=ordered,bestScore=zeroAdjacent(ordered);
        for(let attempt=0;attempt<100&&bestScore>0;attempt++){
          const candidate=shuffle(ids,rng),score=zeroAdjacent(candidate);
          if(score<bestScore){best=candidate;bestScore=score;}
        }
        ordered=best;
      }
      groups.push(...ordered);
    };
    const split=(a,b)=>{const n=rng()<.5?2:3;group([...Array(n).fill(a),...Array(5-n).fill(b)]);};
    if(round===1){for(const id of [0,7,1,2,3,4,5,6])add(id,5);group([0,0,7,7,7]);group([1,1,4,4,4]);group([2,2,2,5,5]);group([1,1,1,4,4,4]);group([2,2,2,5,5,5]);add(rng()<.5?3:6,1);for(let i=0;i<4;i++)group([0,1,2,3,4,5,6,7]);}
    else{for(const id of [8,9,10,14,11,12,13])add(id,5);split(8,11);split(9,12);add(14,5);split(10,13);split(8,11);split(9,12);for(let i=0;i<5;i++)group([8,9,10,11,12,13,14]);}
    if(groups.length!==100)throw Error('1・2周目の出題構成が100問ではありません。');
    return groups;
  }
  function legacyCandidates(id,maxAbs){
    const [signs,ans]=patternSpec(id),out=[];
    for(let a=1;a<=maxAbs;a++)for(let b=1;b<=maxAbs;b++){
      const q=signedQuestion(id,a,b);
      if((ans==='positive'&&q.answer<=0)||(ans==='negative'&&q.answer>=0)||(ans==='zero'&&q.answer!==0))continue;
      out.push(q);
    }
    return out;
  }
  function optimizeOrder(base,rng){
    const score=seq=>{let equalSame=0,zero=0,n=0,s=0,p=0;for(let i=1;i<seq.length;i++){
      const prev=seq[i-1],cur=seq[i],a=Math.abs(prev.left),b=Math.abs(prev.right),c=Math.abs(cur.left),d=Math.abs(cur.right);
      const prevSame=Math.sign(prev.left)===Math.sign(prev.right)&&a===b;
      const curSame=Math.sign(cur.left)===Math.sign(cur.right)&&c===d;
      const prevZero=Math.sign(prev.left)!==Math.sign(prev.right)&&a===b;
      const curZero=Math.sign(cur.left)!==Math.sign(cur.right)&&c===d;
      if(prevSame&&curSame)equalSame++;
      if(prevZero&&curZero)zero++;
      if(a===c||a===d||b===c||b===d)n++;
      if(Math.sign(prev.answer)===Math.sign(cur.answer))s++;
      if(prev.patternId===cur.patternId)p++;
    }return [equalSame,zero,n,s,p];};
    const less=(a,b)=>{for(let i=0;i<5;i++){if(a[i]!==b[i])return a[i]<b[i];}return false;};
    let best=base.slice(),bestScore=score(best);
    for(let attempt=0;attempt<10000;attempt++){
      const candidate=base.slice();
      for(let i=candidate.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[candidate[i],candidate[j]]=[candidate[j],candidate[i]];}
      const value=score(candidate);if(less(value,bestScore)){best=candidate;bestScore=value;}
    }
    return {questions:best,score:bestScore};
  }
  function emptyStats(){return {uses:{},lastUsed:{},numberCounts:{}};}
  function buildAdvancedRound(roundNumber,stats,skipOrder=false){
    const rng=streams(roundNumber),maxAbs=roundNumber===3?9:20,remaining={...QUOTAS},selected=[],pools=POOLS.map(p=>({ ...p,candidates:poolCandidates(p,maxAbs)}));
    for(let i=0;i<100;i++){
      const active=pools.filter(p=>p.ids.some(id=>remaining[id]>0));
      const available=active.flatMap(p=>p.candidates.filter(c=>!stats.uses[c.key]));
      let chosen;
      if(available.length){
        let best=Infinity,ties=[];
        for(const c of available){const nums=c.key.split(',').map(Number).map(Math.abs);let score=0;for(const n of nums){const count=stats.numberCounts[n]||0;score+=(count+1)*(count+1)-count*count;}if(score<best){best=score;ties=[c];}else if(score===best)ties.push(c);}
        chosen=pick(ties,rng.candidate);
      }else{
        const reusable=active.flatMap(p=>p.candidates.map(c=>({...c,pool:p})));
        let bestUses=Infinity,bestAge=-Infinity,ties=[];
        for(const c of reusable){const uses=stats.uses[c.key]||0,age=roundNumber-(stats.lastUsed[c.key]||0);if(uses<bestUses||(uses===bestUses&&age>bestAge)){bestUses=uses;bestAge=age;ties=[c];}else if(uses===bestUses&&age===bestAge)ties.push(c);}
        chosen=pick(ties,rng.reuse);
      }
      const pool=active.find(p=>p.candidates.some(c=>c.key===chosen.key));
      const eligible=pool.ids.filter(id=>remaining[id]>0).sort((a,b)=>a-b);
      const total=eligible.reduce((s,id)=>s+remaining[id],0);let ticket=Math.floor(rng.pattern()*total),patternId=eligible[eligible.length-1];
      for(const id of eligible){ticket-=remaining[id];if(ticket<0){patternId=id;break;}}
      const q={patternId,left:chosen.left,right:chosen.right,answer:chosen.left+chosen.right};
      // 固定の左右配置規則を明示的に適用する。
      if(patternId===0){q.left=Math.max(chosen.left,chosen.right);q.right=Math.min(chosen.left,chosen.right);}
      else if(patternId===7||patternId===14){q.left=Math.min(chosen.left,chosen.right);q.right=Math.max(chosen.left,chosen.right);}
      else if([1,2,3,8,9,10].includes(patternId)){q.left=Math.max(chosen.left,chosen.right);q.right=Math.min(chosen.left,chosen.right);}
      else{q.left=Math.min(chosen.left,chosen.right);q.right=Math.max(chosen.left,chosen.right);}
      q.answer=q.left+q.right;selected.push(q);remaining[patternId]--;
      stats.uses[chosen.key]=(stats.uses[chosen.key]||0)+1;stats.lastUsed[chosen.key]=roundNumber;
      for(const n of chosen.key.split(',').map(Number).map(Math.abs))stats.numberCounts[n]=(stats.numberCounts[n]||0)+1;
    }
    if(Object.values(remaining).some(v=>v!==0))throw Error('patternId別の出題数が指定数に一致しません。');
    return skipOrder?selected:optimizeOrder(selected,rng.order).questions;
  }
  function buildLegacyRound(roundNumber){
    const rng=streams(roundNumber),queue=makeLegacyQueue(roundNumber,rng.pattern),used=new Set(),counts={},questions=[];
    const legacyKey=(a,b)=>`${a},${b}`;
    for(const id of queue){
      const all=legacyCandidates(id,9),fresh=all.filter(q=>!used.has(legacyKey(q.left,q.right)));
      const pool=fresh.length?fresh:all,previous=questions[questions.length-1]||null;
      const isSameSignEqual=q=>Math.sign(q.left)===Math.sign(q.right)&&Math.abs(q.left)===Math.abs(q.right);
      let best=null,ties=[];
      for(const q of pool){
        const a=counts[Math.abs(q.left)]||0,b=counts[Math.abs(q.right)]||0;
        const consecutiveEqualPair=previous&&isSameSignEqual(previous)&&isSameSignEqual(q)?1:0;
        const score=[consecutiveEqualPair,Math.max(a,b),a+b,Math.abs(a-b)];
        const less=!best||score.some((v,i)=>v!==best[i]&&score.slice(0,i).every((x,j)=>x===best[j])&&v<best[i]);
        const equal=best&&score.every((v,i)=>v===best[i]);
        if(less){best=score;ties=[q];}else if(equal)ties.push(q);
      }
      const q=clone(pick(ties,rng.candidate));used.add(legacyKey(q.left,q.right));counts[Math.abs(q.left)]=(counts[Math.abs(q.left)]||0)+1;counts[Math.abs(q.right)]=(counts[Math.abs(q.right)]||0)+1;questions.push(q);
    }
    return questions;
  }
  function generateRound({roundNumber}={}){
    if(!Number.isInteger(roundNumber)||roundNumber<1)throw Error('roundNumberは1以上の整数で指定してください。');
    let list;
    if(roundNumber<=2)list=buildLegacyRound(roundNumber);
    else{const stats=emptyStats();for(let r=3;r<roundNumber;r++)buildAdvancedRound(r,stats,true);list=buildAdvancedRound(roundNumber,stats,false);}
    const questions={},questionOrder=[];
    list.forEach((q,i)=>{const id=`q${String(i+1).padStart(3,'0')}`;questions[id]=q;questionOrder.push(id);});
    return {generationVersion:GENERATION_VERSION,problemSetId:PROBLEM_SET_ID,roundNumber,questions,questionOrder};
  }
  function getQuestionLabel(question) {
    if (!question || !Number.isInteger(question.left) || !Number.isInteger(question.right)) return '';
    const { patternId, left, right } = question;
    const fmt = n => n > 0 ? String(n) : `(${n})`;
    if (patternId <= 7) return `(${left > 0 ? '+' : ''}${left})+(${right > 0 ? '+' : ''}${right})`;
    return `${left < 0 ? `(${left})` : left}+${right < 0 ? `(${right})` : right}`;
  }

  function getIntermediateExpression(question) {
    if (!question) return '';
    const { patternId, left, right, answer } = question;
    if (patternId <= 7) {
      if (answer === 0) return `(${Math.abs(left)}-${Math.abs(right)})`;
      const sign = answer > 0 ? '+' : '-';
      const a = Math.abs(left), b = Math.abs(right);
      const sameSign = Math.sign(left) === Math.sign(right);
      const larger = Math.max(a, b);
      const smaller = Math.min(a, b);
      return sameSign ? `${sign}(${a}+${b})` : `${sign}(${larger}-${smaller})`;
    }
    const leftText = left < 0 ? String(left) : String(left);
    const rightText = right < 0 ? String(right) : `+${right}`;
    return `${leftText}${rightText}`;
  }

  function checkAnswer(question, answer, roundNumber=2) {
    if (!question || typeof answer !== 'string') return false;
    const value=answer.trim();
    if (!/^[+-]?\d+$/.test(value)) return false;
    if (question.answer === 0) return value === '0';
    if (question.answer > 0) {
      const pattern=roundNumber===1 ? /^\+?[1-9]\d*$/ : /^[1-9]\d*$/;
      return pattern.test(value) && Number(value) === question.answer;
    }
    return /^-[1-9]\d*$/.test(value) && Number(value) === question.answer;
  }

  // 途中式の数学的な正誤判定は教材JSに集約し、入力UIや記録処理から分離する。
  function checkIntermediateExpression(question, expression) {
    if (!question || typeof expression !== 'string') return false;
    const expected=getIntermediateExpression(question);
    return expression.replace(/\s/g,'')===expected.replace(/\s/g,'');
  }

  function getQuestionHint(question, incorrectCount) {
    if (!question) return '';
    if (incorrectCount <= 0) return '';
    if (incorrectCount === 1) return '正の数と負の数の符号に注目しよう。';
    return '同じ符号なら絶対値をたし、違う符号なら絶対値をひいて、大きい方の符号をつけよう。';
  }

  function getIntermediateExpressionHint(question) {
    if (!question) return '';
    return '符号やかっこの位置を確認しよう。';
  }



  function createExamSeed(){
    try{
      if(root.crypto&&typeof root.crypto.getRandomValues==='function'){
        const values=new Uint32Array(1);
        root.crypto.getRandomValues(values);
        return values[0]>>>0;
      }
    }catch(error){}
    const time=Date.now()>>>0;
    const perf=root.performance&&typeof root.performance.now==='function'
      ?Math.floor(root.performance.now()*1000)>>>0:0;
    return fnv1a(JSON.stringify([time,perf,Math.random(),Math.random()]));
  }
  function examStreams(){
    const master=createExamSeed();
    const make=name=>mulberry32(fnv1a(JSON.stringify([master,name])));
    return {master,pattern:make('pattern'),candidate:make('candidate'),order:make('order')};
  }
  // Choose a unique signed operand pair for each fixed exam pattern.
  // The fast greedy path retains the former candidate order where possible.
  // If it cannot finish without a repeat, exact subset matching (10 slots)
  // proves a complete assignment and minimizes previous-exam overlaps.
  function chooseUniqueExam(candidates,previous,rng){
    const selected=[],used=new Set();
    for(const pool of candidates){
      const unused=pool.filter(q=>!used.has(getQuestionIdentity(q)));
      const fresh=unused.filter(q=>!previous.has(getQuestionIdentity(q)));
      if(!unused.length)break;
      const q=pick(fresh.length?fresh:unused,rng);
      selected.push(q);used.add(getQuestionIdentity(q));
    }
    if(selected.length===candidates.length&&!selected.some(q=>previous.has(getQuestionIdentity(q))))return selected;
    const keyed=new Map();
    candidates.forEach((pool,slot)=>{
      for(const q of shuffle(pool,rng)){
        const key=getQuestionIdentity(q);
        if(!keyed.has(key))keyed.set(key,new Map());
        if(!keyed.get(key).has(slot))keyed.get(key).set(slot,q);
      }
    });
    // A subset state records the least number of preceding-exam keys used.
    // A key may fill at most one slot, so same-exam duplicates cannot occur.
    const full=(1<<candidates.length)-1, dp=Array(full+1).fill(null);
    dp[0]={cost:0,questions:[]};
    for(const key of shuffle([...keyed.keys()],rng)){
      const slots=keyed.get(key), cost=previous.has(key)?1:0;
      for(let mask=full;mask>=0;mask--){
        const state=dp[mask];if(!state)continue;
        for(const [slot,q] of slots){
          const bit=1<<slot;if(mask&bit)continue;
          const next=mask|bit, total=state.cost+cost;
          if(!dp[next]||total<dp[next].cost){
            const qs=state.questions.slice();qs[slot]=q;
            dp[next]={cost:total,questions:qs};
          }
        }
      }
    }
    if(!dp[full])throw Error('重複しない検定問題を生成できません。');
    if(selected.length===candidates.length&&selected.filter(q=>previous.has(getQuestionIdentity(q))).length===dp[full].cost)return selected;
    return dp[full].questions;
  }
  function generateExam({previousExam,previousQuestionIds}={}){
    const rng=examStreams(),r1=buildLegacyRound(1),r2=buildLegacyRound(2);
    const previous=new Set(Array.isArray(previousQuestionIds)&&previousQuestionIds.length?previousQuestionIds.filter(x=>typeof x==='string'&&x.length):(Array.isArray(previousExam?.questions)?previousExam.questions:[]).map(x=>getQuestionIdentity(x?.question)).filter(Boolean));
    const first=shuffle([1,2,4,5,7],rng.pattern).slice(0,3);
    const zeroId=pick([10,13],rng.pattern);
    const second=[8,9,zeroId,11,12,14,14];
    const pools=first.map(id=>r1.filter(q=>q.patternId===id)).concat(second.map(id=>r2.filter(q=>q.patternId===id)));
    const selected=chooseUniqueExam(pools,previous,rng.candidate).map(clone);
    const ordered=selected.slice(0,3).concat(shuffle(selected.slice(3),rng.order));
    const questions={},questionOrder=ordered.map((q,i)=>{const id='e'+String(i+1).padStart(3,'0');questions[id]=q;return id;});
    return {questions,questionOrder};
  }
function isCompatibleRound(round){return !!round&&round.generationVersion===GENERATION_VERSION&&round.problemSetId===PROBLEM_SET_ID;}
  // A stage is a mathematical milestone, not the number of submitted inputs.
function hasMeaningfulIntermediate(question){
  const expression=getIntermediateExpression(question);
  return !!expression && expression.replace(/\s/g,'')!==getQuestionLabel(question).replace(/\s/g,'');
}
function getQuestionIdentity(question){ return question&&Number.isInteger(question.left)&&Number.isInteger(question.right)?pairKey(question.left,question.right):''; }
function judgeInput({question,input,acceptedSteps=[],roundNumber,mode,reachedStage=0}={}){
  const hasIntermediate=!!getIntermediateExpression(question);
  // Exam always retains the previous signed-answer convention (round 2).
  if(checkAnswer(question,input,mode==='exam'?2:roundNumber))return {result:'correct',stage:hasIntermediate?2:1};
  if(hasIntermediate&&reachedStage<1&&acceptedSteps.length===0&&checkIntermediateExpression(question,input))return {result:'intermediate',stage:1};
  return {result:'incorrect',stage:null};
}
function getForcedStage({question,acceptedSteps=[],reachedStage=0,mode}={}){
  if(mode==='exam')return null;
  return hasMeaningfulIntermediate(question)&&reachedStage<1&&acceptedSteps.length===0?1:'final';
}
function getNormalHint({question,acceptedSteps=[],reachedStage=0,stageIncorrectCount=0,mode}={}){
  if(mode==='exam'||!question)return '';
  if(reachedStage>=1||acceptedSteps.length>0||!hasMeaningfulIntermediate(question))return '式を計算して、答えを入力しよう。';
  return getQuestionHint(question,Math.max(1,stageIncorrectCount));
}
function getForcedHint({question,forceTarget,acceptedSteps=[],reachedStage=0,mode}={}){
  if(mode==='exam'||!question)return '';
  const target=forceTarget??getForcedStage({question,acceptedSteps,reachedStage,mode});
  return target==='final'?'式を計算して、答えを入力しよう。':getIntermediateExpressionHint(question);
}
function getForcedModel(ctx={}){const q=ctx.question;if(!q||ctx.mode==='exam')return '';return ctx.forceTarget==='final'?String(q.answer):getIntermediateExpression(q);}
root.MathLabMaterial={getForcedModel,learningStageEnd:2,learningClearRate:0.8,prerequisiteMaterials:[],judgeInput,getForcedStage,getNormalHint,getForcedHint,getQuestionIdentity,materialId:MATERIAL_ID,materialType:'calculation',materialName:MATERIAL_NAME,intermediateExpressionPrompt:'符号に注意して、途中式を入力しよう。',supportsExam:true,supportsStageNavigation:true,discardLegacyGenerationHistory:true,generationVersion:GENERATION_VERSION,problemSetId:PROBLEM_SET_ID,allowedInputKeys:['0','1','2','3','4','5','6','7','8','9','+','-','(',')','left','right'],generateRound,generateExam,isCompatibleRound,getQuestionLabel,getIntermediateExpression};
})(window);
