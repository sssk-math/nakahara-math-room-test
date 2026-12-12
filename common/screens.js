function showStartLayout() {
            // 【追加】「もう一回」押下時のロック解除・初期化処理
            window.isAlreadySubmitted = false;
            if (numberField) {
                numberField.disabled = false;
            }

            gameStarted = false;
            isCompleted = false;
            progressEl.textContent = "スタートボタンを押してください";
            formulaBox.innerHTML = practiceMode
                ? `<span style="color:#aaa; font-size:24px;">【スタート】を押して挑戦しよう</span>`
                : `<span style="color:#aaa; font-size:24px;">生徒番号を入力→【スタート】</span>`;
            document.getElementById('hint-text').innerHTML = "目指せ！パーフェクト！";

            // 途中式枠・ステップモードのリセット
            const gExpr = document.getElementById('group-expression');
            if (gExpr) {
                gExpr.className = "input-box-group";
                gExpr.style.display = 'none';
            }
            isStepMode = false;
            currentStep = 1;
            activeEditorId = 'math-editor-answer';
            document.getElementById('label-answer-text').innerText = '答え';
            const badgeExpr = document.getElementById('badge-expression');
            const badgeAns = document.getElementById('badge-answer');
            if (badgeExpr) badgeExpr.textContent = "入力中";
            if (badgeAns) badgeAns.textContent = "入力中";
            const exprEd = document.getElementById('math-editor-expression');
            if (exprEd) {
                exprEd.innerHTML = '';
                exprEd.classList.remove('wide-fraction-mode');
                createTextBlock(exprEd, "");
            }

            // タイマー表示のリセット（問題選択モード中は「--:--.-」表示のまま維持）
            if (!practiceMode) {
                const timerDisplayEl = document.getElementById('timer-display');
                if (timerDisplayEl) timerDisplayEl.innerText = '⏱️ 00:00.0';
            }

            const currentEd = document.getElementById(activeEditorId);
            if (currentEd) {
                currentEd.innerHTML = '';
                currentEd.classList.remove('wide-fraction-mode');
                createTextBlock(currentEd, "");
                updateInputWidths();
            }
        
            document.getElementById('group-answer').className = "input-box-group locked-disabled";
            updateControlKeysState('start');
            resultMsgEl.textContent = "";
            
            refreshMathJaxPreview();
        }

function showScreen(screenId) {
            // 開始画面以外へ移動するとき、移動元画面に対応するメニュー位置を記録する
            if (screenId !== 'screen-start' &&
                Object.prototype.hasOwnProperty.call(START_MENU_INDEX_BY_SCREEN, screenId)) {
                lastStartMenuIndex = START_MENU_INDEX_BY_SCREEN[screenId];
            }

            document.querySelectorAll('.app-screen').forEach(el => {
                el.style.display = 'none';
            });
            const target = document.getElementById(screenId);
            if (target) {
                target.style.display = 'flex';
                if (screenId === 'screen-start') {
                    focusStartMenu(lastStartMenuIndex);
                }
            }
        }

function focusStartMenu(index = 0) {
            const buttons = Array.from(document.querySelectorAll('#screen-start .start-menu-btn'));
            if (!buttons.length) return;
            const safeIndex = Math.max(0, Math.min(index, buttons.length - 1));
            buttons[safeIndex].focus();
        }

function enterKenteiScreen() {
            restartQuiz();
            showScreen('screen-kentei');
        }

function openResetConfirm(type) {
            pendingResetType = type;
            const msgEl = document.getElementById('reset-confirm-message');
            if (msgEl) {
                msgEl.textContent = (type === 'mondai')
                    ? '問題選択の取り組み（★/☆の記録）がすべてリセットされます。よろしいですか？'
                    : '検定のベストタイム・連続正解記録がリセットされます。よろしいですか？';
            }
            const modal = document.getElementById('reset-confirm-modal');
            if (modal) modal.style.display = 'flex';
        }

function closeResetConfirm() {
            pendingResetType = null;
            const modal = document.getElementById('reset-confirm-modal');
            if (modal) modal.style.display = 'none';
        }

function confirmReset() {
            if (pendingResetType === 'mondai') {
                resetPracticeProgress();
            } else if (pendingResetType === 'kiroku') {
                bestNormalTimeMs = null;
                correctStreakCount = 0;
                maxStreakCount = 0;
                saveKenteiRecords();
                if (!practiceMode) {
                    const bestDisplayEl = document.getElementById('best-normal-display');
                    if (bestDisplayEl) bestDisplayEl.innerText = 'ベストタイム(6問): --:--.-';
                }
            }
            closeResetConfirm();
        }

function goBackFromKentei() {
            if (practiceMode) {
                exitPracticeMode();
                showScreen('screen-mondai');
                renderMondaiGrid();
            } else {
                showScreen('screen-start');
            }
        }
