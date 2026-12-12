
document.getElementById("mondai-grid-wrap")?.classList.add("mondai-grid-five-columns");

let answerWrongCount = 0;
let formulationWrongCount = 0;
let intermediateRevealed = false;

const HINT_MASTER = {
  rules: { noStartingPlus: "先頭の「＋」は書きません。", noOneX: "「1x（または-1x）」の「1」は書きません。" },
  status: {
    initial: "「正確に」「素早く」を<br>意識して計算しよう。",
    perfect: "全問ノーミスパーフェクト！", finished: "全問終了！",
    correctFirst: "一発正解！<br>『次の問題へ』を押そう。",
    correctFixed: "ナイス修正！<br>『次の問題へ』を押そう。",
    sendPrompt: "全問終了！<br>『送信』ボタンを押そう。"
  },
  timeout: { stepMode: "時間切れ！<br>かっこをはずして、<br>途中式を考えよう！" }
};
function randInt(min,max){return Math.floor(Math.random()*(max-min+1))+min}
function randRangeExcludeZero(min,max){let v=0;while(v===0)v=randInt(min,max);return v}
function generateQuizData() {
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

        function makeExprIntermediateAdd(c1, c2, isXFirst) {
            if (isXFirst) {
                let t1 = formatTerm(c1, false);
                let t2 = formatNum(c2, false);
                return t1 + t2;
            } else {
                let t1 = formatNum(c1, false);
                let t2 = formatTerm(c2, false);
                return t1 + t2;
            }
        }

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

        function shuffle(array) {
            for (let i = array.length - 1; i > 0; i--) {
                let j = Math.floor(Math.random() * (i + 1));
                [array[i], array[j]] = [array[j], array[i]];
            }
            return array;
        }

        // 8パターンのうち指定されたパターンの問題を1問生成する
        function generatePattern(patternId) {
            let A, B, C, D;
            if (patternId === 1 || patternId === 5) {
                A = randInt(1, 9); B = randInt(1, 9); C = randInt(1, 9); D = randInt(1, 9);
            } else {
                A = randRangeExcludeZero(-9, 9); B = randRangeExcludeZero(-9, 9);
                C = randRangeExcludeZero(-9, 9); D = randRangeExcludeZero(-9, 9);
            }

            let expr1, expr2, qText, formulation, inter, ans, tx, tn, isAdd;
            isAdd = (patternId <= 4);

            if (patternId === 1 || patternId === 5) { // (Ax+B), (Cx+D)
                expr1 = makeExprText(A, B, true);
                expr2 = makeExprText(C, D, true);
                inter = expr1 + (isAdd ? makeExprIntermediateAdd(C, D, true) : makeExprIntermediateSub(C, D, true));
                tx = formatTerm(isAdd ? A + C : A - C, true);
                tn = formatNum(isAdd ? B + D : B - D, tx === "");
            } else if (patternId === 2 || patternId === 6) { // (Ax+B), (C+Dx)
                expr1 = makeExprText(A, B, true);
                expr2 = makeExprText(C, D, false);
                inter = expr1 + (isAdd ? makeExprIntermediateAdd(C, D, false) : makeExprIntermediateSub(C, D, false));
                tx = formatTerm(isAdd ? A + D : A - D, true);
                tn = formatNum(isAdd ? B + C : B - C, tx === "");
            } else if (patternId === 3 || patternId === 7) { // (A+Bx), (Cx+D)
                expr1 = makeExprText(A, B, false);
                expr2 = makeExprText(C, D, true);
                inter = expr1 + (isAdd ? makeExprIntermediateAdd(C, D, true) : makeExprIntermediateSub(C, D, true));
                tx = formatTerm(isAdd ? B + C : B - C, true);
                tn = formatNum(isAdd ? A + D : A - D, tx === "");
            } else if (patternId === 4 || patternId === 8) { // (A+Bx), (C+Dx)
                expr1 = makeExprText(A, B, false);
                expr2 = makeExprText(C, D, false);
                inter = expr1 + (isAdd ? makeExprIntermediateAdd(C, D, false) : makeExprIntermediateSub(C, D, false));
                tx = formatTerm(isAdd ? B + D : B - D, true);
                tn = formatNum(isAdd ? A + C : A - C, tx === "");
            }

            if (isAdd) {
                qText = `$${expr1}$ 　と　 $${expr2}$ 　をたす`;
                formulation = `(${expr1})+(${expr2})`;
            } else {
                qText = `$${expr1}$ 　から　 $${expr2}$ 　をひく`;
                formulation = `(${expr1})-(${expr2})`;
            }
            ans = (tx + tn === "") ? "0" : tx + tn;

            return { html: qText, formulation: formulation, intermediate: inter, answer: ans };
        }

        // 8パターンすべての問題を生成
        let p1 = generatePattern(1);
        let p2 = generatePattern(2);
        let p3 = generatePattern(3);
        let p4 = generatePattern(4);
        
        let p5 = generatePattern(5);
        let p6 = generatePattern(6);
        let p7 = generatePattern(7);
        let p8 = generatePattern(8);

        // 問6は⑤〜⑧の中からランダム
        let subPatterns = [p5, p6, p7, p8];
        shuffle(subPatterns);
        let q6 = subPatterns.pop();

        // 問2〜5は残ったもの（②、③、④、⑤〜⑧の残り3つ）からランダムに4つ
        let pool = [p2, p3, p4].concat(subPatterns);
        shuffle(pool);
        let middle4 = pool.slice(0, 4);

        let finalList = [];
        finalList.push(p1);     // 問1: ①
        finalList.push(...middle4); // 問2〜5: 残りからランダム
        finalList.push(q6);     // 問6: ⑤〜⑧からランダム

        return finalList;
    }

    /* ==========================================================================
       13. JS: 画面リサイズ・初期化
       ========================================================================== */
const FIXED_PROBLEMS = [{
  html:"$2x+3$　と　$4x+5$　をたす",
  formulation:"(2x+3)+(4x+5)", intermediate:"2x+3+4x+5", answer:"6x+8", pattern:"1"
}];

function setHintText(html){const el=document.getElementById("hint-text");if(!el)return;el.innerHTML=html;updateMathJax([el])}
function resetPageEditor(id){const ed=document.getElementById(id);if(!ed)return;ed.innerHTML="";ed.classList.remove("wide-fraction-mode");createTextBlock(ed,"")}

function showStartLayout(){
  window.isAlreadySubmitted=false;gameStarted=false;isCompleted=false;isCorrectState=false;
  currentQuestionWrongCount=0;answerWrongCount=0;formulationWrongCount=0;intermediateRevealed=false;isStepMode=true;currentStep=1;activeEditorId="math-editor-formulation";
  if(numberField)numberField.disabled=false;
  clearInterval(questionTimerId);clearInterval(timerInterval);
  progressEl.textContent="第 - 問／全 6 問";
  formulaBox.innerHTML='<span style="color:#aaa;font-size:24px;">【ここに問題が出題されます】</span>';
  document.getElementById("countdown-timer").style.display="none";
  ["formulation","expression","answer"].forEach(step=>{
    const group=document.getElementById("group-"+step);group.style.display=step==="expression"?"none":"flex";group.className="input-box-group locked-disabled";
    document.getElementById("badge-"+step).textContent="ロック中";resetPageEditor("math-editor-"+step);
  });
  document.getElementById("label-answer-text").textContent="答え";
  setHintText("「正確に」「素早く」を<br>意識して計算しよう。");
  if(!practiceMode){const t=document.getElementById("timer-display");if(t)t.textContent="⏱️ 00:00.0"}
  updateControlKeysState("start");if(resultMsgEl)resultMsgEl.textContent="";
  refreshMathJaxPreview();
}

function startQuizGame(){
  window.isAlreadySubmitted=false;gameStarted=true;score=0;currentQuestionIndex=0;isStepMode=true;
  if(numberField)numberField.disabled=true;if(tooltip)tooltip.classList.remove("show");
  startTimerClock();loadQuestion();if(actionBtn)actionBtn.className="key action-btn judge-mode";
}

function loadQuestion(){
  isCompleted=false;isCorrectState=false;currentQuestionWrongCount=0;answerWrongCount=0;formulationWrongCount=0;intermediateRevealed=false;currentStep=1;isStepMode=true;activeEditorId="math-editor-formulation";
  ["formulation","expression","answer"].forEach(step=>{
    const group=document.getElementById("group-"+step);group.style.display=step==="expression"?"none":"flex";group.className="input-box-group locked-disabled";
    document.getElementById("badge-"+step).textContent="ロック中";resetPageEditor("math-editor-"+step);
  });
  document.getElementById("group-formulation").className="input-box-group active-focus";
  document.getElementById("badge-formulation").textContent="入力中";
  const q=quizData[currentQuestionIndex];
  progressEl.textContent=practiceMode?`問題 ${practiceCurrentIndex+1} / 全 ${FIXED_PROBLEMS.length} 問`:`第 ${currentQuestionIndex+1} 問 / 全 6 問`;
  formulaBox.innerHTML=q.html;updateMathJax([formulaBox]);setHintText(HINT_MASTER.status.initial);
  updateControlKeysState("playing");
  setTimeout(()=>{focusDefaultNode("math-editor-formulation");refreshMathJaxPreview()},40);
  startQuestionTimer();
}

function getCombinedUserAnswer(){
  const ed=document.getElementById(activeEditorId);if(!ed)return "";let value="";
  ed.childNodes.forEach(node=>{
    if(node.classList&&node.classList.contains("editor-fraction-node")){
      value+=(node.querySelector(".frac-top")?.value||"")+"/"+(node.querySelector(".frac-bottom")?.value||"");
    }else if(node.classList&&node.classList.contains("editor-text-node"))value+=node.value;
  });
  return value;
}

function revealIntermediate(){
  if(intermediateRevealed)return;
  intermediateRevealed=true;isStepMode=true;currentStep=2;
  const eg=document.getElementById("group-expression");eg.style.display="flex";
  const ans=document.getElementById("math-editor-answer");ans.innerHTML="";ans.classList.remove("wide-fraction-mode");createTextBlock(ans,"");
  document.getElementById("math-preview-answer").innerHTML='<span style="color:#adb5bd;font-size:16px;">ここに答えを入力</span>';
  setActivePageStep("intermediate");
}

function setActivePageStep(step){
  const editor={formulation:"math-editor-formulation",intermediate:"math-editor-expression",answer:"math-editor-answer"};
  const group={formulation:"group-formulation",intermediate:"group-expression",answer:"group-answer"};
  const badge={formulation:"badge-formulation",intermediate:"badge-expression",answer:"badge-answer"};
  ["formulation","intermediate","answer"].forEach(name=>{
    const g=document.getElementById(group[name]);
    if(g&&!g.classList.contains("locked-correct"))g.className="input-box-group locked-disabled";
    const b=document.getElementById(badge[name]);if(b&&!b.textContent.includes("正解"))b.textContent="ロック中";
  });
  activeEditorId=editor[step];currentStep=["formulation","intermediate","answer"].indexOf(step)+1;
  document.getElementById(group[step]).className="input-box-group active-focus";
  document.getElementById(badge[step]).textContent="入力中";
  focusDefaultNode(activeEditorId);refreshMathJaxPreview();updateControlKeysState("playing");
}

function showStepError(groupEl,message=""){
  currentQuestionWrongCount++;
  if(activeEditorId==="math-editor-answer")answerWrongCount++;
  if(!practiceMode&&correctStreakCount!==0){correctStreakCount=0;saveKenteiRecords()}
  if(groupEl){groupEl.classList.remove("error-shake");void groupEl.offsetWidth;groupEl.classList.add("error-shake")}
  if(message)setHintText(message);
  startQuestionTimer();
  if(activeEditorId==="math-editor-answer"&&answerWrongCount>=2&&!intermediateRevealed)revealIntermediate();
}

function checkCurrentStep(){
  const q=quizData[currentQuestionIndex],value=getCombinedUserAnswer().replace(/\s+/g,"").trim();
  const stage=activeEditorId==="math-editor-formulation"?1:activeEditorId==="math-editor-expression"?2:3;
  const group=document.getElementById(stage===1?"group-formulation":stage===2?"group-expression":"group-answer");
  if(!value||value==="/")return;
  if(stage!==1&&value.startsWith("+")){showStepError(group,HINT_MASTER.rules.noStartingPlus);return}
  if(/(^|[+\-*/()])-?1x/.test(value)){showStepError(group,HINT_MASTER.rules.noOneX);return}
  if(stage===1){
    if(value===q.formulation){group.className="input-box-group locked-correct";document.getElementById("badge-formulation").textContent="正解！";isStepMode=false;currentStep=3;setHintText("立式は正解だよ。<br>続けて答えを入力しよう。");setActivePageStep("answer")}
    else {formulationWrongCount++;showStepError(group,formulationWrongCount===1?"問題文通りに、<br>かっこをつけて立式しよう。":"立式は<br>「$"+q.formulation+"$」だよ<br>そのまま入力しよう。");}
    return;
  }
  if(stage===2){
    if(value===q.intermediate){group.className="input-box-group locked-correct";document.getElementById("badge-expression").textContent="正解！";isStepMode=false;currentStep=3;setHintText("途中式は正解だよ。<br>続けて答えを入力しよう。");setActivePageStep("answer")}
    else showStepError(group,`途中式は<br>「$${q.intermediate}$」だよ。<br>そのまま入力しよう。`);
    return;
  }
  if(value!==q.answer){showStepError(group,`正解は<br>「$${q.answer}$」だよ。<br>そのまま入力しよう。`);return}
  isCompleted=true;isCorrectState=!practiceMode;group.className="input-box-group locked-correct";document.getElementById("badge-answer").textContent="正解！";
  if(currentQuestionWrongCount===0){
    score++;
    if(!practiceMode){correctStreakCount++;maxStreakCount=Math.max(maxStreakCount,correctStreakCount);saveKenteiRecords()}
  }
  refreshMathJaxPreview();
  if(practiceMode){
    saveCurrentPracticeResult();progressEl.textContent="問題クリア！";
    setHintText(currentQuestionWrongCount===0?HINT_MASTER.status.correctFirst:HINT_MASTER.status.correctFixed);
    updateControlKeysState("cleared");return;
  }
  if(currentQuestionIndex===quizData.length-1){
    stopTimerClockAndEvaluate();progressEl.textContent=score===6?HINT_MASTER.status.perfect:HINT_MASTER.status.finished;
    setHintText(`全 6 問中 ${score} 問ノーミス正解！<br><br>${HINT_MASTER.status.sendPrompt}`);
    updateControlKeysState("finished");updateSendButtonState();
  }else{
    setHintText(currentQuestionWrongCount===0?HINT_MASTER.status.correctFirst:HINT_MASTER.status.correctFixed);
    updateControlKeysState("cleared");
  }
}

function handleAction(){
  if(!gameStarted){startQuizGame();return}
  if(isCompleted){
    if(practiceMode)advancePracticeToNext();
    else if(currentControlState==="finished")manualSendToGoogleForm();
    else nextQuestion();
    return;
  }
  checkCurrentStep();
}
function nextQuestion(){currentQuestionIndex++;if(currentQuestionIndex<quizData.length)loadQuestion()}
function restartQuiz(){
  if(practiceMode){exitPracticeMode();showScreen("screen-mondai");renderMondaiGrid();return}
  quizData=generateQuizData();showStartLayout();
}
function handleQuestionTimeout(){
  clearInterval(questionTimerId);
  const id=activeEditorId==="math-editor-formulation"?"group-formulation":activeEditorId==="math-editor-expression"?"group-expression":"group-answer";
  showStepError(document.getElementById(id),HINT_MASTER.timeout.stepMode);startQuestionTimer();
}

function handleCenterBtn(){
  if(practiceMode&&currentControlState==="cleared"){advancePracticeToNext();return;}
  if(currentControlState==="finished"){restartQuiz();return;}
  if((currentControlState==="playing"||currentControlState==="expression")&&activeEditorId==="math-editor-answer"&&!intermediateRevealed&&getCombinedUserAnswer().length===0){
    revealIntermediate();
    return;
  }
  pressKey("Backspace");
}
function saveCurrentPracticeResult(){
  const i=practiceCurrentIndex;if(i===null||i===undefined)return;
  const status=currentQuestionWrongCount>0?1:2;practiceProgress[i]=Math.max(practiceProgress[i]||0,status);savePracticeProgress();
}
