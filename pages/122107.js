const HINT_MASTER={
 rules:{noStartingPlus:"先頭の項に「＋」はつけないのがルールだよ！",noOneX:"文字の前の「1」は省略してかこう！"},
 status:{initial:"「正確に」「素早く」を<br>意識して計算しよう。",manualStep:"途中式を書いてみよう。<br>まずはかっこをはずすよ。",perfect:"全問ノーミスパーフェクト！",finished:"全問終了！",correctFirst:"一発正解！<br>『次の問題へ』を押そう。",correctFixed:"ナイス修正！<br>『次の問題へ』を押そう。",sendPrompt:"全問終了！<br>もう一回・・・[N]<br>戻る・・・[Backspace]"},
 mistakes:{first:{signWrong:"計算は合ってるよ。 <br>符号（＋や−）の間違いがないか<br>もう一度確認しよう。",calcWrong:"符号は合ってるよ。 <br>数字の計算間違いがないか、<br>もう一度確認しよう。",charWrong:"符号も計算もバッチリ。<br> 文字xを忘れているよ。",otherWrong:"何かが違うよ。<br>符号・数字・文字を<br>もう一度確認しよう。"},stepMode:{stepIntro:"2回間違えたので、<br>途中式を書こう。<br>まずはかっこをはずすよ。",stepSuccess:"途中式は正解だよ。<br>最後の答えを<br>一気に計算しよう。"}},
 timeout:{default:"時間切れ！<br>「途中式」を表示して、<br>計算の進め方を確認しよう。",stepMode:"時間切れ！<br>かっこをはずして、<br>途中式を考えよう！"}
};
function randInt(min,max){return Math.floor(Math.random()*(max-min+1))+min}
function randRangeExcludeZero(min,max){let v=0;while(v===0)v=randInt(min,max);return v}
    function generateQuizData() {
        let list = [];

        function formatTerm(coef, isFirst) {
            if (coef === 0) return "";
            let res = "";
            if (coef === 1) res = "x";
            else if (coef === -1) res = "-x";
            else res = coef + "x";

            if (!isFirst && coef > 0) return "+" + res;
            return res;
        }

        function formatNum(num, isFirst) {
            if (num === 0) return "";
            if (!isFirst && num > 0) return "+" + num;
            return String(num);
        }

        // カッコ内の文字列を生成
        function makeExprText(c1, c2, isXFirst) {
            if (isXFirst) {
                let t1 = formatTerm(c1, true);
                let t2 = formatNum(c2, t1 === "");
                return t1 + t2;
            } else {
                let t1 = formatNum(c1, true);
                let t2 = formatTerm(c2, t1 === "");
                return t1 + t2;
            }
        }

        // 引き算用：カッコを外した時の後半部分の結合（符号を反転させる）
        function makeExprIntermediateSub(c1, c2, isXFirst) {
            if (isXFirst) {
                let t1 = formatTerm(-c1, false);
                let t2 = formatNum(-c2, false);
                return t1 + t2;
            } else {
                let t1 = formatNum(-c1, false);
                let t2 = formatTerm(-c2, false);
                return t1 + t2;
            }
        }

        for (let i = 0; i < 6; i++) {
            let qText = "";
            let correctIntermediate = "";
            let correctAnswer = "";

            // 問1〜3は正の数のみ(1〜9)、問4〜6は正負の数(-9〜9、0を除く)
            let A, B, C, D;
            if (i < 3) {
                A = randInt(1, 9);
                B = randInt(1, 9);
                C = randInt(1, 9);
                D = randInt(1, 9);
            } else {
                A = randRangeExcludeZero(-9, 9);
                B = randRangeExcludeZero(-9, 9);
                C = randRangeExcludeZero(-9, 9);
                D = randRangeExcludeZero(-9, 9);
            }

            if (i === 0) {
                // 問1： M - (M + N) -> Ax - (Bx + C)
                let expr = makeExprText(B, C, true);
                qText = `${formatTerm(A, true)} - (${expr})`;
                correctIntermediate = formatTerm(A, true) + makeExprIntermediateSub(B, C, true);

                let totalX = A - B;
                let totalNum = -C;
                let tx = formatTerm(totalX, true);
                let tn = formatNum(totalNum, tx === "");
                correctAnswer = (tx + tn === "") ? "0" : tx + tn;

            } else if (i === 1) {
                // 問2： N - (M + N) -> A - (Bx + C)
                let expr = makeExprText(B, C, true);
                qText = `${formatNum(A, true)} - (${expr})`;
                correctIntermediate = formatNum(A, true) + makeExprIntermediateSub(B, C, true);

                let totalX = -B;
                let totalNum = A - C;
                let tx = formatTerm(totalX, true);
                let tn = formatNum(totalNum, tx === "");
                correctAnswer = (tx + tn === "") ? "0" : tx + tn;

            } else if (i === 2) {
                // 問3 ： (M + N) - (M + N) -> (Ax + B) - (Cx + D)
                let expr1 = makeExprText(A, B, true);
                let expr2 = makeExprText(C, D, true);
                qText = `(${expr1}) - (${expr2})`;
                correctIntermediate = expr1 + makeExprIntermediateSub(C, D, true);

                let totalX = A - C;
                let totalNum = B - D;
                let tx = formatTerm(totalX, true);
                let tn = formatNum(totalNum, tx === "");
                correctAnswer = (tx + tn === "") ? "0" : tx + tn;

            } else if (i === 3) {
                // 問4 ： (M + N) - (N + M) -> (Ax + B) - (C + Dx)
                let expr1 = makeExprText(A, B, true);
                let expr2 = makeExprText(C, D, false);
                qText = `(${expr1}) - (${expr2})`;
                correctIntermediate = expr1 + makeExprIntermediateSub(C, D, false);

                let totalX = A - D;
                let totalNum = B - C;
                let tx = formatTerm(totalX, true);
                let tn = formatNum(totalNum, tx === "");
                correctAnswer = (tx + tn === "") ? "0" : tx + tn;

            } else if (i === 4) {
                // 問5 ： (N + M) - (M + N) -> (A + Bx) - (Cx + D)
                let expr1 = makeExprText(A, B, false);
                let expr2 = makeExprText(C, D, true);
                qText = `(${expr1}) - (${expr2})`;
                correctIntermediate = expr1 + makeExprIntermediateSub(C, D, true);

                let totalX = B - C;
                let totalNum = A - D;
                let tx = formatTerm(totalX, true);
                let tn = formatNum(totalNum, tx === "");
                correctAnswer = (tx + tn === "") ? "0" : tx + tn;

            } else if (i === 5) {
                // 問6 ： (N + M) - (N + M) -> (A + Bx) - (C + Dx)
                let expr1 = makeExprText(A, B, false);
                let expr2 = makeExprText(C, D, false);
                qText = `(${expr1}) - (${expr2})`;
                correctIntermediate = expr1 + makeExprIntermediateSub(C, D, false);

                let totalX = B - D;
                let totalNum = A - C;
                let tx = formatTerm(totalX, true);
                let tn = formatNum(totalNum, tx === "");
                correctAnswer = (tx + tn === "") ? "0" : tx + tn;
            }

            list.push({
                html: `$${qText}$`,
                intermediate: correctIntermediate,
                answer: correctAnswer
            });
        }
        return list;
    }
    let FIXED_PROBLEMS=[];
    function fTerm(v,first){if(v===0)return"";const s=v===1?"x":v===-1?"-x":v+"x";return(!first&&v>0?"+":"")+s}
    function fNum(v,first){if(v===0)return"";return(!first&&v>0?"+":"")+String(v)}
    function seededShuffle(list,seed){let s=seed>>>0,a=list.slice();const rnd=()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296};for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
    function makeFixedQuestion(p,A,B,C,D){
      let L="",R="",mid="",xt=0,nt=0;
      if(p===1){L=fTerm(A,true);R=fTerm(B,true)+fNum(C,false);mid=L+fTerm(-B,false)+fNum(-C,false);xt=A-B;nt=-C}
      else if(p===2){L=fNum(A,true);R=fTerm(B,true)+fNum(C,false);mid=L+fTerm(-B,false)+fNum(-C,false);xt=-B;nt=A-C}
      else if(p===3){L=fTerm(A,true)+fNum(B,false);R=fTerm(C,true)+fNum(D,false);mid=L+fTerm(-C,false)+fNum(-D,false);xt=A-C;nt=B-D}
      else if(p===4){L=fTerm(A,true)+fNum(B,false);R=fNum(C,true)+fTerm(D,false);mid=L+fNum(-C,false)+fTerm(-D,false);xt=A-D;nt=B-C}
      else if(p===5){L=fNum(A,true)+fTerm(B,false);R=fTerm(C,true)+fNum(D,false);mid=L+fTerm(-C,false)+fNum(-D,false);xt=B-C;nt=A-D}
      else{L=fNum(A,true)+fTerm(B,false);R=fNum(C,true)+fTerm(D,false);mid=L+fNum(-C,false)+fTerm(-D,false);xt=B-D;nt=A-C}
      const tx=fTerm(xt,true),tn=fNum(nt,tx===""),answer=(tx+tn)||"0";
      return{html:`$${p<=2?L+" - ("+R+")":"("+L+") - ("+R+")"}$`,ansStep:mid,intermediate:mid,answer,pattern:String(p),coefficients:[A,B,C,D]};
    }
    function initializeFixedProblems(){
      const vals=[];
      for(let a=-9;a<=9;a++)for(let b=-9;b<=9;b++)for(let c=-9;c<=9;c++)for(let d=-9;d<=9;d++){
        if(a&&b&&c&&d)vals.push([a,b,c,d]);
      }
      const used=new Set();
      FIXED_PROBLEMS=[];
      for(let group=0;group<50;group++){
        const filter=group<5
          ? ([a,b,c,d])=>a>0&&b>0&&c>0&&d>0&&new Set([a,b,c,d]).size===4
          : group<10
            ? ([a,b,c,d])=>a>0&&b>0&&a>c&&b>d
            : group<25
              ? ([a,b,c,d])=>Math.abs(a)>Math.abs(c)&&Math.abs(b)>Math.abs(d)
              : ()=>true;
        const chosen=[];
        for(const tuple of seededShuffle(vals.filter(filter),20261212+group*7919)){
          const key=tuple.join(",");
          if(used.has(key))continue;
          used.add(key);chosen.push(tuple);
          if(chosen.length===6)break;
        }
        if(chosen.length!==6)throw Error("固定問題の係数組合せを確保できませんでした");
        const patterns=group===0?[1,2,3,4,5,6]:seededShuffle([1,2,3,4,5,6],90125+group*3571);
        const tupleByPattern=new Map();
        [1,2,3,4,5,6].forEach((pattern,index)=>tupleByPattern.set(pattern,chosen[index]));
        patterns.forEach(pattern=>FIXED_PROBLEMS.push(makeFixedQuestion(pattern,...tupleByPattern.get(pattern))));
      }
      try{
        const v=JSON.parse(localStorage.getItem(PRACTICE_PROGRESS_KEY)||"null");
        practiceProgress=Array.isArray(v)&&v.length===300?v.map(x=>x===1||x===2?x:0):new Array(300).fill(0);
      }catch(e){practiceProgress=new Array(300).fill(0)}
    }
    function savePracticeProgress(){try{localStorage.setItem(PRACTICE_PROGRESS_KEY,JSON.stringify(practiceProgress))}catch(e){}}
function setHintText(html){const el=document.getElementById('hint-text');if(!el)return;el.innerHTML=html;updateMathJax([el])}
function showStartLayout(){
 window.isAlreadySubmitted=false;if(numberField)numberField.disabled=false;
 gameStarted=false;isCompleted=false;isCorrectState=false;currentQuestionWrongCount=0;currentStep=1;isStepMode=false;activeEditorId='math-editor-answer';
 progressEl.textContent="スタートボタンを押してください";
 formulaBox.innerHTML=practiceMode?'<span style="color:#aaa;font-size:24px;">【スタート】を押して挑戦しよう</span>':'<span style="color:#aaa;font-size:24px;">生徒番号を入力→【スタート】</span>';
 const eg=document.getElementById('group-expression'),ag=document.getElementById('group-answer');eg.style.display='none';eg.className='input-box-group';ag.className='input-box-group locked-disabled';
 document.getElementById('badge-expression').textContent='入力中';document.getElementById('badge-answer').textContent='ロック中';
 for(const id of ['math-editor-expression','math-editor-answer']){const ed=document.getElementById(id);ed.innerHTML='';ed.classList.remove('wide-fraction-mode');createTextBlock(ed,'')}
 document.getElementById('math-preview-expression').innerHTML='<span style="color:#adb5bd;font-size:16px;">ここに途中式を入力</span>';
 document.getElementById('math-preview-answer').innerHTML='<span style="color:#adb5bd;font-size:16px;">ここに答えを入力</span>';
 document.getElementById('hint-text').innerHTML='目指せ！パーフェクト！';document.getElementById('countdown-timer').style.display='none';
 if(!practiceMode)document.getElementById('timer-display').textContent='⏱️ 00:00.0';
 resultMsgEl.textContent='';updateControlKeysState('start');refreshMathJaxPreview();
}
function loadQuestion(){
 isCompleted=false;isCorrectState=false;currentQuestionWrongCount=0;currentStep=1;isStepMode=false;activeEditorId='math-editor-answer';
 const q=quizData[currentQuestionIndex],eg=document.getElementById('group-expression'),ag=document.getElementById('group-answer');
 eg.style.display='none';eg.className='input-box-group';ag.className='input-box-group active-focus';
 document.getElementById('badge-expression').textContent='入力中';document.getElementById('badge-answer').textContent='入力中';
 for(const id of ['math-editor-expression','math-editor-answer']){const ed=document.getElementById(id);ed.innerHTML='';ed.classList.remove('wide-fraction-mode');createTextBlock(ed,'')}
 progressEl.textContent=practiceMode?`問題 ${practiceCurrentIndex+1} / 全 300 問`:`第 ${currentQuestionIndex+1} 問 / 全 6 問`;
 formulaBox.innerHTML=q.html;updateMathJax([formulaBox]);setHintText(HINT_MASTER.status.initial);
 document.getElementById('math-preview-expression').innerHTML='<span style="color:#adb5bd;font-size:16px;">ここに途中式を入力</span>';
 document.getElementById('math-preview-answer').innerHTML='<span style="color:#adb5bd;font-size:16px;">ここに答えを入力</span>';
 updateControlKeysState('playing');setTimeout(()=>{focusDefaultNode('math-editor-answer');refreshMathJaxPreview()},30);startQuestionTimer();
}
function startQuizGame(){window.isAlreadySubmitted=false;gameStarted=true;score=0;currentQuestionIndex=0;if(numberField)numberField.disabled=true;if(tooltip)tooltip.classList.remove('show');startTimerClock();loadQuestion();if(actionBtn)actionBtn.className='key action-btn judge-mode'}
function showStepError(group){
 currentQuestionWrongCount++;
 if(!practiceMode&&correctStreakCount!==0){correctStreakCount=0;saveKenteiRecords()}
 if(group){group.classList.remove('error-shake');void group.offsetWidth;group.classList.add('error-shake')}
 startQuestionTimer();
 if(!isStepMode&&currentQuestionWrongCount>=2){
  isStepMode=true;currentStep=1;activeEditorId='math-editor-expression';
  const eg=document.getElementById('group-expression'),ag=document.getElementById('group-answer');
  eg.style.display='flex';eg.className='input-box-group active-focus error-shake';
  ag.className='input-box-group locked-disabled';
  document.getElementById('badge-expression').textContent='入力中';
  document.getElementById('badge-answer').textContent='ロック中';
  const ansEd=document.getElementById('math-editor-answer');ansEd.innerHTML='';ansEd.classList.remove('wide-fraction-mode');createTextBlock(ansEd,'');
  document.getElementById('math-preview-answer').innerHTML='<span style="color:#adb5bd;font-size:16px;">ここに答えを入力</span>';
  setHintText(HINT_MASTER.mistakes.stepMode.stepIntro);
  updateControlKeysState('expression');
  setTimeout(()=>{focusDefaultNode('math-editor-expression');refreshMathJaxPreview()},30);
 } 
}
function checkAnswer(){
 const q=quizData[currentQuestionIndex];let value=getCombinedUserAnswer().replace(/\s+/g,'').trim();if(!value||value==='/')return;
 const isExpressionStep=isStepMode&&currentStep===1;
 const group=document.getElementById(isExpressionStep?'group-expression':'group-answer');
 if(value.startsWith('+')){const wasStepMode=isStepMode;showStepError(group);if(wasStepMode)setHintText(HINT_MASTER.rules.noStartingPlus);else if(currentQuestionWrongCount===1)setHintText(HINT_MASTER.mistakes.first.otherWrong);return}
 if(/(^|[+\-*/()])-?1x/.test(value)){const wasStepMode=isStepMode;showStepError(group);if(wasStepMode)setHintText(HINT_MASTER.rules.noOneX);else if(currentQuestionWrongCount===1)setHintText(HINT_MASTER.mistakes.first.otherWrong);return}
 if(isExpressionStep){
  if(value===q.intermediate||value===q.ansStep){
   group.className='input-box-group locked-correct';document.getElementById('badge-expression').textContent='正解！';
   currentStep=2;activeEditorId='math-editor-answer';document.getElementById('group-answer').className='input-box-group active-focus';document.getElementById('badge-answer').textContent='入力中';
   setHintText('途中式は正解だよ。<br>最後の答えを<br>一気に計算しよう。');focusDefaultNode('math-editor-answer');refreshMathJaxPreview()
  }else{showStepError(group);setHintText(`途中式は<br>「$${q.intermediate}$」だよ。<br>そのまま入力しよう。`)}
  return;
 }
 if(value!==q.answer){
  const wasStepMode=isStepMode;showStepError(group);
  if(!wasStepMode&&currentQuestionWrongCount===1)setHintText(getFirstMistakeHint(value,q));
  else if(wasStepMode)setHintText(`正解は<br>「$${q.answer}$」だよ。<br>そのまま入力しよう。`);
  return;
 }
 isCompleted=true;isCorrectState=true;clearInterval(questionTimerId);document.getElementById('countdown-timer').style.display='none';group.className='input-box-group locked-correct';document.getElementById('badge-answer').textContent='正解！';
 if(isStepMode)document.getElementById('badge-expression').textContent='正解！';
 if(document.activeElement)document.activeElement.blur();
 if(currentQuestionWrongCount===0){score++;if(!practiceMode){correctStreakCount++;maxStreakCount=Math.max(maxStreakCount,correctStreakCount);saveKenteiRecords()}}
 if(practiceMode)saveCurrentPracticeResult();
 if(currentQuestionIndex===quizData.length-1){if(practiceMode){clearInterval(timerInterval);clearInterval(questionTimerId);isCorrectState=false}else{stopTimerClockAndEvaluate()}setHintText(`全 ${quizData.length} 問中 ${score} 問ノーミス正解！<br><br>${HINT_MASTER.status.sendPrompt}`);progressEl.textContent=score===quizData.length?HINT_MASTER.status.perfect:HINT_MASTER.status.finished;updateControlKeysState('finished');updateSendButtonState()}
 else{setHintText(currentQuestionWrongCount===0?HINT_MASTER.status.correctFirst:HINT_MASTER.status.correctFixed);updateControlKeysState('cleared')}
}
function handleQuestionTimeout(){clearInterval(questionTimerId);showStepError(document.getElementById(isStepMode&&currentStep===1?'group-expression':'group-answer'));if(!isStepMode)setHintText(HINT_MASTER.timeout.default);else setHintText(HINT_MASTER.timeout.stepMode)}
function handleAction(){if(!gameStarted){startQuizGame();return}if(isCompleted){if(practiceMode){advancePracticeToNext();return}if(currentControlState==='finished'){return;return}nextQuestion();return}checkAnswer()}
function saveCurrentPracticeResult(){if(!practiceMode||practiceCurrentIndex===null)return;const star=currentQuestionWrongCount>0?1:2;practiceProgress[practiceCurrentIndex]=Math.max(practiceProgress[practiceCurrentIndex]||0,star);savePracticeProgress()}
function renderMondaiGrid(){
 const wrap=document.getElementById('mondai-grid-wrap');if(!wrap)return;wrap.innerHTML='';
 FIXED_PROBLEMS.forEach((q,i)=>{const status=practiceProgress[i]||0,unlocked=i===0||practiceProgress[i-1]>=1,b=document.createElement('button');b.type='button';b.disabled=!unlocked;b.className='grid-cell '+(!unlocked?'locked':status===2?'star-perfect':status===1?'star-mistake':'available');b.innerHTML=`${status?`<span class="grid-cell-star">${status===2?'★':'☆'}</span>`:''}<span class="grid-cell-num">${i+1}</span><span class="grid-cell-formula">${q.html}</span>`;if(unlocked)b.addEventListener('click',()=>startPractice(i));wrap.appendChild(b)});
 const focus=getMondaiGridFocusIndex(),target=wrap.querySelectorAll('.grid-cell')[focus];if(target){target.focus();target.scrollIntoView({block:'nearest'})}updateMathJax([wrap]);
}
function startPractice(index){
 if(index>0&&practiceProgress[index-1]<1)return;
 if(!practiceMode){savedQuizData=quizData;savedCurrentQuestionIndex=currentQuestionIndex;const t=document.getElementById('timer-display'),b=document.getElementById('best-normal-display');savedTimerDisplayText=t?t.innerText:null;savedBestDisplayText=b?b.innerText:null;if(t)t.innerText='⏱️ --:--.-';if(b)b.innerText='ベストタイム(6問): --:--.-'}
 practiceMode=true;practiceCurrentIndex=index;quizData=[FIXED_PROBLEMS[index]];currentQuestionIndex=0;document.getElementById('timer-container-area').classList.add('practice-disabled');showScreen('screen-kentei');document.getElementById('practice-back-btn').textContent='←問題選択へ';document.getElementById('practice-back-btn').style.display='block';startQuizGame();
}
function exitPracticeMode(){clearInterval(questionTimerId);clearInterval(timerInterval);practiceMode=false;practiceCurrentIndex=null;quizData=savedQuizData||generateQuizData();currentQuestionIndex=savedCurrentQuestionIndex||0;gameStarted=false;isCompleted=false;const t=document.getElementById('timer-display'),b=document.getElementById('best-normal-display');if(t&&savedTimerDisplayText!==null)t.innerText=savedTimerDisplayText;if(b&&savedBestDisplayText!==null)b.innerText=savedBestDisplayText;document.getElementById('timer-container-area').classList.remove('practice-disabled');document.getElementById('practice-back-btn').style.display='none';showStartLayout()}
function goBackFromKentei(){if(practiceMode){exitPracticeMode();showScreen('screen-mondai');renderMondaiGrid()}else{clearInterval(questionTimerId);clearInterval(timerInterval);showScreen('screen-start')}}
initializeFixedProblems();
