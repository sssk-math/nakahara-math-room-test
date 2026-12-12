function startQuestionTimer() {
            clearInterval(questionTimerId);
            if (practiceMode) {
                document.getElementById('countdown-timer').style.display = 'none';
                return;
            }
            if (!gameStarted || isCompleted) {
                document.getElementById('countdown-timer').style.display = 'none';
                return;
            }

            // 3回目以降（2回ミス）はカウントダウンを停止して「じっくりタイム」にする
            if (currentQuestionWrongCount >= 2) {
                document.getElementById('countdown-timer').style.display = 'inline-block';
                document.getElementById('countdown-timer').textContent = "じっくりタイム";
                return;
            }
            questionTimeLeft = 30;
            updateQuestionTimerUI();
            document.getElementById('countdown-timer').style.display = 'inline-block';
            
            questionTimerId = setInterval(() => {
                questionTimeLeft--;
                updateQuestionTimerUI();
                if (questionTimeLeft <= 0) {
                    handleQuestionTimeout();
                }
            }, 1000);
        }

function updateQuestionTimerUI() {
            const el = document.getElementById('countdown-timer');
            if (el) el.textContent = `残り ${questionTimeLeft}秒`;
        }

function handleQuestionTimeout() {
            clearInterval(questionTimerId);
            let targetGroup;
            if (!isStepMode) {
                targetGroup = document.getElementById('group-answer');
            } else {
                targetGroup = (currentStep === 1) ? document.getElementById('group-expression') : document.getElementById('group-answer');
            }
            
            showStepError(targetGroup);
            
            // タイムアップ専用ヒント
            const hintBody = document.getElementById('hint-text');
            if (isStepMode && currentStep === 1) {

                const op = currentQuestionIndex >= 3 ? '÷' : '×';
                hintBody.innerHTML = HINT_MASTER.timeout.stepMode.replace('×', op);
                
            } else {
                hintBody.innerHTML = HINT_MASTER.timeout.default;
            }

            if (typeof updateMathJax === 'function') {
                updateMathJax([hintBody]);
            }

            startQuestionTimer();
        }

function updateTimer() {
            const diff = (Date.now() - startTime) + elapsedBeforeResume;
            const min = Math.floor(diff / 60000);
            const sec = Math.floor((diff % 60000) / 1000);
            const msec = Math.floor((diff % 1000) / 100);
            const minStr = String(min).padStart(2, '0');
            const secStr = String(sec).padStart(2, '0');
            document.getElementById('timer-display').innerText = `⏱️ ${minStr}:${secStr}.${msec}`;
        }

function startTimerClock() {
            if (practiceMode) return;
            isCorrectState = false;
            lastClearTimeText = "";
            elapsedBeforeResume = 0;
            
            startTime = Date.now();
            clearInterval(timerInterval);
            timerInterval = setInterval(updateTimer, 100);
            document.getElementById('best-update-message').innerText = "";
            if (numberField) numberField.disabled = false;
        }

function stopTimerClockAndEvaluate() {
            clearInterval(timerInterval);
            isCorrectState = true; 
            clearInterval(questionTimerId);
            document.getElementById('countdown-timer').style.display = 'none';
            const finalTimeStr = document.getElementById('timer-display').innerText.replace('⏱️ ', '');
            lastClearTimeText = finalTimeStr;
            
            const totalElapsedTimeMs = (Date.now() - startTime) + elapsedBeforeResume;
            elapsedBeforeResume = totalElapsedTimeMs;
            if (bestNormalTimeMs === null || totalElapsedTimeMs < bestNormalTimeMs) {
                bestNormalTimeMs = totalElapsedTimeMs;
                document.getElementById('best-normal-display').innerText = `ベストタイム(6問): ${finalTimeStr}`;
                document.getElementById('best-update-message').innerText = "🎉 ベスト更新！";
                saveKenteiRecords();
            }
            
            const numInput = getStudentNumber();
            const isValidNum = (isConfirmed && /^\d{4}$/.test(numInput));
            
            if (isValidNum && !window.isAlreadySubmitted) {
                // ルートA：事前に入力済みの場合 → 自動送信して完全ロック
                executeFormSubmit(numInput, "", lastClearTimeText, score);
                window.isAlreadySubmitted = true; 
                
                const sendBtnBottom = document.getElementById('action-btn');
                if (sendBtnBottom) {
                    sendBtnBottom.textContent = "完了";
                    sendBtnBottom.disabled = true;
                    sendBtnBottom.className = "key clear-btn";
                }
                if (numberField) numberField.disabled = true;
            } else {
                // ルートB：未入力の場合 → 手動入力のためにロック解除
                window.isAlreadySubmitted = false;
                if (numberField) numberField.disabled = false;
            }
            
            updateSendButtonState();
        }

function formatMs(ms) {
            const totalMs = Math.max(0, Math.round(ms));
            const min = Math.floor(totalMs / 60000);
            const sec = Math.floor((totalMs % 60000) / 1000);
            const msec = Math.floor((totalMs % 1000) / 100);
            return `${String(min).padStart(2, '0')}:${String(sec).padStart(2, '0')}.${msec}`;
        }
