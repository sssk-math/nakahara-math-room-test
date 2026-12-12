
// 122108専用：320問の固定問題データを決定的に生成する
function make122108Random(seed) {
  let state = seed >>> 0;
  return function() {
    state += 0x6D2B79F5;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function shuffle122108(items, random) {
  const list = items.slice();
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}
function format122108Term(value, first) {
  if (value === 0) return "";
  const term = value === 1 ? "x" : value === -1 ? "-x" : value + "x";
  return !first && value > 0 ? "+" + term : term;
}
function format122108Number(value, first) {
  if (value === 0) return "";
  return !first && value > 0 ? "+" + value : String(value);
}
function make122108Expression(coef, constant, xFirst) {
  const first = xFirst ? format122108Term(coef, true) : format122108Number(constant, true);
  const second = xFirst ? format122108Number(constant, first === "") : format122108Term(coef, first === "");
  return first + second;
}
function make122108Intermediate(coef, constant, xFirst) {
  const first = xFirst ? format122108Term(coef, false) : format122108Number(constant, false);
  const second = xFirst ? format122108Number(constant, false) : format122108Term(coef, false);
  return first + second;
}
function build122108Question(patternId, values) {
  const [A, B, C, D] = values;
  const layout = (patternId - 1) % 4;
  const firstXFirst = layout < 2;
  const secondXFirst = layout % 2 === 0;
  const isAdd = patternId <= 4;
  const firstExpr = make122108Expression(A, B, firstXFirst);
  const secondExpr = make122108Expression(C, D, secondXFirst);
  const intermediate = firstExpr + make122108Intermediate(isAdd ? C : -C, isAdd ? D : -D, secondXFirst);
  const answerX = isAdd ? A + C : A - C;
  const answerNumber = isAdd ? B + D : B - D;
  const answerTerm = format122108Term(answerX, true);
  const answer = (answerTerm + format122108Number(answerNumber, answerTerm === "")) || "0";
  const html = isAdd
    ? "$" + firstExpr + "$　と　$" + secondExpr + "$　をたす"
    : "$" + firstExpr + "$　から　$" + secondExpr + "$　をひく";
  const formulation = "(" + firstExpr + ")" + (isAdd ? "+" : "-") + "(" + secondExpr + ")";
  return { html, formulation, intermediate, answer, pattern: String(patternId), group: 0, coefficients: { A, B, C, D } };
}
function build122108Problems() {
  const random = make122108Random(122108320);
  const used = new Set();
  const problems = [];
  function tupleFor(group) {
    for (let attempt = 0; attempt < 200000; attempt++) {
      const pick = () => Math.floor(random() * 9) + 1;
      let A, B, C, D;
      if (group <= 5) {
        A = pick(); B = pick(); C = pick(); D = pick();
        if (new Set([A, B, C, D]).size !== 4) continue;
      } else {
        const signed = () => (random() < 0.5 ? -1 : 1) * pick();
        A = signed(); B = signed(); C = signed(); D = signed();
        if (group <= 10 && !(A > 0 && A > C && B > 0 && B > D)) continue;
        if (group >= 11 && group <= 25 && !(Math.abs(A) > Math.abs(C) && Math.abs(B) > Math.abs(D))) continue;
      }
      const key = [A, B, C, D].join(",");
      if (used.has(key)) continue;
      used.add(key);
      return [A, B, C, D];
    }
    throw new Error("122108: 重複しない係数を生成できません（グループ " + group + "）");
  }
  function add(group, patternId, values) {
    const q = build122108Question(patternId, values);
    q.group = group;
    problems.push(q);
  }
  for (let group = 1; group <= 40; group++) {
    if (group === 1) {
      for (let pattern = 1; pattern <= 8; pattern++) add(group, pattern, tupleFor(group));
    } else if (group >= 2 && group <= 5) {
      const pairs = [[1,5],[2,6],[3,7],[4,8]];
      const pairTuples = pairs.map(() => tupleFor(group));
      const tupleByPattern = new Map();
      pairs.forEach((pair, i) => pair.forEach(pattern => tupleByPattern.set(pattern, pairTuples[i])));
      [1,5,2,6,3,7,4,8].forEach(pattern => add(group, pattern, tupleByPattern.get(pattern)));
    } else {
      shuffle122108([1,2,3,4,5,6,7,8], random).forEach(pattern => add(group, pattern, tupleFor(group)));
    }
  }
  if (problems.length !== 320) throw new Error("122108: 問題数が320問ではありません");
  return problems;
}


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
  const random = make122108Random(Math.floor(Math.random() * 4294967295));
  const p1 = build122108Question(1, [1,2,3,4].map(() => Math.floor(random()*9)+1));
  const candidates = shuffle122108([2,3,4,5,6,7,8].map(id => ({
    id, values: [1,2,3,4].map(() => (random()<0.5?-1:1)*(Math.floor(random()*9)+1))
  })), random);
  return [p1, ...candidates.slice(0,5).map(item => build122108Question(item.id,item.values))];
}

let FIXED_PROBLEMS = build122108Problems();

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
  progressEl.textContent=practiceMode?`問題 ${practiceCurrentIndex+1} / 全 320 問`:`第 ${currentQuestionIndex+1} 問 / 全 6 問`;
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


// 122108専用：320問の問題選択・進捗管理
function loadPracticeProgress() {
  try {
    const raw = localStorage.getItem(PRACTICE_PROGRESS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length === 320 && parsed.every(v => v === 0 || v === 1 || v === 2)) {
        practiceProgress = parsed; return;
      }
    }
  } catch (e) {}
  practiceProgress = new Array(320).fill(0);
}
function savePracticeProgress() {
  try { localStorage.setItem(PRACTICE_PROGRESS_KEY, JSON.stringify(practiceProgress)); } catch (e) {}
}
function resetPracticeProgress() {
  practiceProgress = new Array(320).fill(0);
  savePracticeProgress(); renderKirokuScreen(); renderMondaiGrid();
}
function getMondaiGridFocusIndex() {
  if (practiceProgress.every(status => status >= 1)) {
    const firstMistake = practiceProgress.findIndex(status => status === 1);
    return firstMistake >= 0 ? firstMistake : 0;
  }
  let focus = 0;
  for (let i = 0; i < 320; i++) if (i === 0 || practiceProgress[i - 1] >= 1) focus = i;
  return focus;
}
function renderMondaiGrid() {
  const wrap = document.getElementById("mondai-grid-wrap");
  if (!wrap) return;
  wrap.classList.add("mondai-grid-five-columns");
  let html = "";
  for (let group = 1; group <= 40; group++) {
    html += '<div class="mondai-group-heading">第' + group + 'グループ</div>';
    for (let offset = 0; offset < 8; offset++) {
      const index = (group - 1) * 8 + offset;
      const q = FIXED_PROBLEMS[index], status = practiceProgress[index] || 0;
      const unlocked = index === 0 || practiceProgress[index - 1] >= 1;
      let cls = "grid-cell", star = "";
      if (!unlocked) cls += " locked";
      else if (status === 2) { cls += " star-perfect"; star = '<span class="grid-cell-star star-perfect-mark">★</span>'; }
      else if (status === 1) { cls += " star-mistake"; star = '<span class="grid-cell-star star-mistake-mark">☆</span>'; }
      else cls += " available";
      html += '<button type="button" class="' + cls + '" ' + (unlocked ? 'onclick="startPractice(' + index + ')"' : "disabled") + '>';
      html += star + '<span class="grid-cell-num">' + (index + 1) + '</span><span class="grid-cell-formula">' + q.html + '</span></button>';
    }
  }
  wrap.innerHTML = html;
  const target = wrap.querySelectorAll(".grid-cell")[getMondaiGridFocusIndex()];
  if (target) { target.focus(); target.scrollIntoView({ block: "nearest" }); }
  updateMathJax([wrap]);
}
function startPractice(index) {
  if (!Number.isInteger(index) || index < 0 || index >= 320 || (index > 0 && practiceProgress[index - 1] < 1)) return;
  if (!practiceMode) {
    savedQuizData = quizData; savedCurrentQuestionIndex = currentQuestionIndex;
    const timer = document.getElementById("timer-display"), best = document.getElementById("best-normal-display");
    savedTimerDisplayText = timer ? timer.innerText : null; savedBestDisplayText = best ? best.innerText : null;
    if (timer) timer.innerText = "⏱️ --:--.-";
    if (best) best.innerText = "ベストタイム(6問): --:--.-";
  }
  practiceMode = true; practiceCurrentIndex = index; quizData = [FIXED_PROBLEMS[index]]; currentQuestionIndex = 0;
  const area = document.getElementById("timer-container-area"); if (area) area.classList.add("practice-disabled");
  showScreen("screen-kentei");
  const back = document.getElementById("practice-back-btn");
  if (back) { back.textContent = "←問題選択へ"; back.style.display = "block"; }
  startQuizGame();
}
function exitPracticeMode() {
  clearInterval(questionTimerId); clearInterval(timerInterval);
  practiceMode = false; practiceCurrentIndex = null;
  quizData = savedQuizData || generateQuizData(); currentQuestionIndex = savedCurrentQuestionIndex || 0;
  gameStarted = false; isCompleted = false;
  const timer = document.getElementById("timer-display"), best = document.getElementById("best-normal-display");
  if (timer && savedTimerDisplayText !== null) timer.innerText = savedTimerDisplayText;
  if (best && savedBestDisplayText !== null) best.innerText = savedBestDisplayText;
  const area = document.getElementById("timer-container-area"); if (area) area.classList.remove("practice-disabled");
  const back = document.getElementById("practice-back-btn"); if (back) back.style.display = "none";
  showStartLayout();
}
function saveCurrentPracticeResult() {
  if (practiceCurrentIndex === null || practiceCurrentIndex === undefined) return;
  const status = currentQuestionWrongCount > 0 ? 1 : 2;
  practiceProgress[practiceCurrentIndex] = Math.max(practiceProgress[practiceCurrentIndex] || 0, status);
  savePracticeProgress();
}
function advancePracticeToNext() {
  saveCurrentPracticeResult();
  const next = practiceCurrentIndex + 1;
  if (next < 320) startPractice(next);
  else { exitPracticeMode(); showScreen("screen-mondai"); renderMondaiGrid(); }
}
function recordPracticeResult() {
  saveCurrentPracticeResult(); exitPracticeMode(); showScreen("screen-mondai"); renderMondaiGrid();
}
function goBackFromKentei() {
  if (practiceMode) { exitPracticeMode(); showScreen("screen-mondai"); renderMondaiGrid(); }
  else { clearInterval(questionTimerId); clearInterval(timerInterval); showScreen("screen-start"); }
}
