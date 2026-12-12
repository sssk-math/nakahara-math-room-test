function startQuizGame() {
            window.isAlreadySubmitted = false; 
            gameStarted = true;
            score = 0;
            currentQuestionIndex = 0;
            startTimerClock();       
            
            // ゲーム開始後に生徒番号を選択不可にし、テンキー付き吹き出しを閉じる
            if (numberField) numberField.disabled = true;
            if (tooltip) tooltip.classList.remove('show');

            loadQuestion(); 
            if (actionBtn) actionBtn.className = "key action-btn judge-mode"; 
        }

function loadQuestion() {
            isCompleted = false;
            currentQuestionWrongCount = 0; 
            lastSubmittedInput = ""; 
            resultMsgEl.textContent = ""; 
            resultMsgEl.className = "result-message";

            const gAns = document.getElementById('group-answer');
            gAns.className = "input-box-group active-focus";

            const gExpr = document.getElementById('group-expression');
            if (gExpr) {
                gExpr.className = "input-box-group";
                gExpr.style.display = 'none';
            }

            const currentEd = document.getElementById(activeEditorId);
            activeEditorId = 'math-editor-answer';
            isStepMode = false;
            currentStep = 1;

            // 途中式の枠を隠し、答えのラベルを①に戻す
            document.getElementById('label-answer-text').innerText = '答え';
            document.getElementById('badge-expression').textContent = "入力中";
            document.getElementById('badge-answer').textContent = "入力中";

            // 💡【修正点】途中式枠のエディタ（math-editor-expression）の中身を初期化
            const exprEd = document.getElementById('math-editor-expression');
            if (exprEd) {
                exprEd.innerHTML = '';
                exprEd.classList.remove('wide-fraction-mode');
                createTextBlock(exprEd, "");
            }

            // 答え枠のエディタ（math-editor-answer）の中身を初期化
            const ansEd = document.getElementById('math-editor-answer');
            if (ansEd) {
                ansEd.innerHTML = '';
                ansEd.classList.remove('wide-fraction-mode');
                createTextBlock(ansEd, "");
            }
            updateInputWidths();

            updateControlKeysState('playing');

            const q = quizData[currentQuestionIndex];
            progressEl.textContent = practiceMode
                ? `問題 ${practiceCurrentIndex + 1} / ${FIXED_PROBLEMS.length}`
                : `第 ${currentQuestionIndex + 1} 問 / 全 6 問`;
            formulaBox.innerHTML = q.html;
            updateMathJax([formulaBox]);

            // ===== 初期ヒント =====
            document.getElementById('hint-text').innerHTML = HINT_MASTER.status.initial;

            // プレビューの初期クリーンアップ
            document.getElementById('math-preview-expression').innerHTML = `<span style="color:#adb5bd; font-size:16px;">ここに途中式を入力</span>`;
            document.getElementById('math-preview-answer').innerHTML = `<span style="color:#adb5bd; font-size:16px;">ここに答えを入力</span>`;
            setTimeout(() => {
                focusDefaultNode();
                refreshMathJaxPreview();
            }, 50);

            startQuestionTimer();
        }

function getCombinedUserAnswer() {
            const ed = document.getElementById(activeEditorId);
            if (!ed) return "";
            let result = "";
            ed.childNodes.forEach(node => {
                if (node.classList && node.classList.contains('editor-fraction-node')) {
                    const top = node.querySelector('.frac-top') ? node.querySelector('.frac-top').value : "";
                    const bottom = node.querySelector('.frac-bottom') ? node.querySelector('.frac-bottom').value : "";
                    result += `${top}/${bottom}`;
                } else if (node.classList && node.classList.contains('editor-text-node')) {
                    result += node.value;
                }
            });
            return result;
        }

function checkAnswer() {
            const q = quizData[currentQuestionIndex];
            startQuestionTimer();
            let userStr = getCombinedUserAnswer().replace(/\s+/g, "").trim();
            const targetGroup = (isStepMode && activeEditorId === 'math-editor-expression')
                ? document.getElementById('group-expression')
                : document.getElementById('group-answer');

            // 入力が空、または分数の枠だけの場合は判定を弾く
            if (!userStr || userStr === "/" || userStr.match(/^\/[0-9]+$/) || userStr.match(/^.*\/$/)) return;
            if (currentQuestionWrongCount > 0 && userStr === lastSubmittedInput) {
                targetGroup.classList.remove('error-shake');
                void targetGroup.offsetWidth; 
                targetGroup.classList.add('error-shake');
                return;
            }

            // 分数のUI構造に合わせた文字式の正規化
            userStr = userStr.replace(/([0-9]*)x\/([0-9]+)/g, (match, p1, p2) => {
                let num = (p1 === "") ? "1" : p1;
                return num + "/" + p2 + "x";
            });

            // 途中式入力モード時の厳密な判定
            if (isStepMode && activeEditorId === 'math-editor-expression') {
                if (userStr === q.ansStep || (!q.ansStep.startsWith('-') && userStr === '+' + q.ansStep)) {
                    document.getElementById('group-expression').className = "input-box-group locked-correct";
                    document.getElementById('badge-expression').textContent = "正解！";
                    
                    // 次は答えの枠にフォーカスを切り替える
                    currentStep = 2;
                    lastSubmittedInput = ""; // 👈 【追加】途中式クリア時に過去の誤答記憶をリセット！
                    activeEditorId = 'math-editor-answer';
                    document.getElementById('group-answer').className = "input-box-group active-focus";
                    document.getElementById('badge-answer').textContent = "入力中";
                    focusDefaultNode();
                    refreshMathJaxPreview();
                    updateControlKeysState('playing'); // 👈 【追加】答え入力用にボタン・キー状態を更新！

                    document.getElementById('hint-text').innerHTML = HINT_MASTER.mistakes.stepMode.stepSuccess;

                } else {
                    lastSubmittedInput = userStr;
                    const wasStepMode = isStepMode;
                    showStepError(document.getElementById('group-expression'));

                    // 新しくステップモードに移行した場合はヒントを上書きしない
                    if (!wasStepMode && isStepMode) {
                    } else {
                        updateDynamicHint(userStr, q);
                    }
                }
                return;
            }

            // 通常の答え合わせ
            if (userStr === q.answer) {
                isCompleted = true;
                // 問題選択モードでは、正解した瞬間にクリア結果を保存する
                if (practiceMode) saveCurrentPracticeResult();
                clearInterval(questionTimerId);
                document.getElementById('countdown-timer').style.display = 'none';
                document.getElementById('group-answer').className = "input-box-group locked-correct";
                document.getElementById('badge-answer').textContent = "正解！"; 
                
                if(document.getElementById('group-expression').style.display !== 'none') {
                    document.getElementById('group-expression').className = "input-box-group locked-correct";
                }

                const hintBody = document.getElementById('hint-text');
                if (currentQuestionWrongCount === 0) {
                    score++;
                    if (!practiceMode) {
                        correctStreakCount++;
                        if (correctStreakCount > maxStreakCount) maxStreakCount = correctStreakCount;
                        saveKenteiRecords();
                    }
                }
                if (document.activeElement) document.activeElement.blur();
                refreshMathJaxPreview();
                if (currentQuestionIndex === 5) {
                    stopTimerClockAndEvaluate(); 
                    resultMsgEl.textContent = `全 6 問中 ${score} 問ノーミス正解！`;
                    resultMsgEl.className = "result-message correct";

                    progressEl.textContent = (score === 6) ? HINT_MASTER.status.perfect : HINT_MASTER.status.finished;
                    hintBody.innerHTML = HINT_MASTER.status.sendPrompt;

                    updateControlKeysState('finished');
                    updateSendButtonState();
                } else {
                    resultMsgEl.textContent = "";

                    if (currentQuestionWrongCount === 0) hintBody.innerHTML = HINT_MASTER.status.correctFirst;
                    else hintBody.innerHTML = HINT_MASTER.status.correctFixed;

                    updateControlKeysState('cleared');
                }
            } else {
                lastSubmittedInput = userStr;
                const wasStepMode = isStepMode;
                showStepError(targetGroup);

                // 新しくステップモードに移行した場合はヒントを上書きしない
                if (!wasStepMode && isStepMode) {
                } else {
                    updateDynamicHint(userStr, q);
                }
            }
        }

function updateDynamicHint(userStr, q) {
            const hintBody = document.getElementById('hint-text');
            if (!hintBody) return;

            if (isStepMode) {
                // ステップモード中のミス
                if (currentStep === 1) {
                    // 途中式を入力させている最中
                    hintBody.innerHTML = `係数をまとめて<br>「$${q.ansStep}$」と入力しよう`;
                } else {
                    // 最後の答えを入力させている最中
                    hintBody.innerHTML = HINT_MASTER.mistakes.stepMode.giveUp;
                }

            } else {
                // 通常モード中のミス
                if (currentQuestionWrongCount === 1) {
                    hintBody.innerHTML = getFirstMistakeHint(userStr, q);
                } else {
                    // 万が一のフォールバック
                    hintBody.innerHTML = HINT_MASTER.mistakes.first.otherWrong;
                }
            }
            
            // MathJaxで数式を再描画
            if (typeof updateMathJax === 'function') {
                updateMathJax([hintBody]);
            }
        }

function getFirstMistakeHint(userStr, q) {
            // ① 正解の要素を抽出
            const isCorrectNegative = q.answer.startsWith('-');
            const correctAbs = q.answer.replace('-', '');
            const correctNum = correctAbs.replace('x', '');

            // ② ユーザー入力の要素を抽出
            let userSign = "";
            let userAbs = "";
            if (userStr.startsWith("-") || userStr.startsWith("+")) {
                userSign = userStr.charAt(0);
                userAbs = userStr.substring(1).trim();
            } else {
                userAbs = userStr.trim();
            }
            
            const isUserNegative = (userSign === "-");
            const hasChar = userAbs.includes("x");
            const userNum = userAbs.replace('x', '');

            // ③ 個別の正誤判定
            const isSignWrong = (isUserNegative !== isCorrectNegative);
            const isNumWrong = (userNum !== correctNum);
            const isCharWrong = !hasChar;

            // ④ 複合ミス（2つ以上の間違い）の判定
            if (isSignWrong && isNumWrong) {
                // 「符号＋数」の間違い（otherWrong）
                return HINT_MASTER.mistakes.first.otherWrong;
            }
            if (isSignWrong && isCharWrong) {
                // 「符号＋文字」の間違い
                return HINT_MASTER.mistakes.first.signWrong + "<br>文字も忘れずに！";
            }
            if (isNumWrong && isCharWrong) {
                // 「数＋文字」の間違い
                // ※矛盾を防ぐため、calcWrongをベースにしています
                return HINT_MASTER.mistakes.first.calcWrong + "<br>文字も忘れずに！";
            }

            // ⑤ 単独ミスの判定
            if (isSignWrong) {
                return HINT_MASTER.mistakes.first.signWrong;
            }
            if (isCharWrong) {
                return HINT_MASTER.mistakes.first.charWrong;
            }
            if (isNumWrong) {
                return HINT_MASTER.mistakes.first.calcWrong;
            }

            // 予期せぬミス
            return HINT_MASTER.mistakes.first.otherWrong;
        }

function showStepError(groupEl) {
            currentQuestionWrongCount++;                           
            if (!practiceMode && correctStreakCount !== 0) {
                correctStreakCount = 0;
                saveKenteiRecords();
            }
            // 間違い回数が増えたタイミングでタイマーを再判定（2回ミスで停止）
            startQuestionTimer();
            // 2回ミスでステップモード（じっくりタイム）発動
            if (currentQuestionWrongCount >= 2 && !isStepMode) {
                isStepMode = true;
                currentStep = 1;
                activeEditorId = 'math-editor-expression'; // テンキーの入力先を「途中式」に切り替え
                // 途中式の枠を表示させ、答えのラベルを②に変更する
                document.getElementById('group-expression').style.display = 'flex';
                document.getElementById('label-answer-text').innerText = '答え';
                
                document.getElementById('group-expression').className = "input-box-group error-shake";
                document.getElementById('group-answer').className = "input-box-group locked-disabled";
                // 答えの入力枠とプレビューをリセットし、プレースホルダー化する
                const ansEd = document.getElementById('math-editor-answer');
                if (ansEd) {
                    ansEd.innerHTML = '';
                    ansEd.classList.remove('wide-fraction-mode');
                    createTextBlock(ansEd, "");
                }
                document.getElementById('math-preview-answer').innerHTML = `<span style="color:#adb5bd; font-size:16px;">ここに答えを入力</span>`;
                updateControlKeysState('expression'); 
                
                const op = currentQuestionIndex >= 3 ? '÷' : '×';
                const hintBody = document.getElementById('hint-text');

                if (hintBody) {
                    hintBody.innerHTML =
                        HINT_MASTER.mistakes.stepMode.stepIntro.replace('×', op);

                    // 画面にテキストを出した直後に、MathJaxの再変換を指示する
                    if (typeof updateMathJax === 'function') {
                        updateMathJax([hintBody]);
                    }
                }

                // 途中式エディタの中にテキストブロックを生成
                const exprEd = document.getElementById('math-editor-expression');
                if (exprEd.childNodes.length === 0) {
                    createTextBlock(exprEd, "");
                }
                // 途中式の入力枠にフォーカスを当てる
                setTimeout(() => {
                    const input = exprEd.querySelector('.editor-text-node') || exprEd.querySelector('input');
                    if (input) input.focus();
                    refreshMathJaxPreview();
                }, 50);
                return; // 2回ミス時はここで処理を終了
            }
            if (groupEl) {
                groupEl.classList.remove('error-shake');
                void groupEl.offsetWidth;
                groupEl.classList.add('error-shake');
            }
        }

function nextQuestion() {
            currentQuestionIndex++;
            if (currentQuestionIndex < quizData.length) { loadQuestion(); }
        }

function restartQuiz() {
            quizData = generateQuizData(); 
            showStartLayout(); 
        }

function handleAction() {
            if (!gameStarted) {
                startQuizGame();
                return;
            }
            if (isCompleted) {
                if (practiceMode) {
                    advancePracticeToNext();
                    return;
                }
                if (currentControlState === 'finished') {
                    manualSendToGoogleForm();
                    return;
                }
                nextQuestion();
                return;
            }

            checkAnswer(); 
        }
