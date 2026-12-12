function loadKenteiRecords() {
            try {
                const raw = localStorage.getItem(KENTEI_RECORDS_KEY);
                if (raw) {
                    const parsed = JSON.parse(raw);
                    bestNormalTimeMs = (typeof parsed.bestTimeMs === 'number') ? parsed.bestTimeMs : null;
                    correctStreakCount = (typeof parsed.streak === 'number') ? parsed.streak : 0;
                    maxStreakCount = (typeof parsed.maxStreak === 'number') ? parsed.maxStreak : 0;
                    return;
                }
            } catch (e) { /* 読み込み失敗時は初期化 */ }
            bestNormalTimeMs = null;
            correctStreakCount = 0;
            maxStreakCount = 0;
        }

function saveKenteiRecords() {
            try {
                localStorage.setItem(KENTEI_RECORDS_KEY, JSON.stringify({ bestTimeMs: bestNormalTimeMs, streak: correctStreakCount, maxStreak: maxStreakCount }));
            } catch (e) { /* 保存失敗時は何もしない */ }
        }

function renderKirokuScreen() {
            const perfectCount = practiceProgress.filter(s => s === 2).length;
            const mistakeCount = practiceProgress.filter(s => s === 1).length;
            const mondaiCountEl = document.getElementById('kiroku-mondai-count');
            if (mondaiCountEl) mondaiCountEl.textContent = `★：${perfectCount}問／☆：${mistakeCount}問`;

            const bestTimeEl = document.getElementById('kiroku-best-time');
            if (bestTimeEl) bestTimeEl.textContent = (bestNormalTimeMs !== null) ? formatMs(bestNormalTimeMs) : '--:--.-';

            const streakEl = document.getElementById('kiroku-streak');
            if (streakEl) streakEl.textContent = `現在：${correctStreakCount}問／最高：${maxStreakCount}問`;
        }

function loadPracticeProgress() {
            try {
                const raw = localStorage.getItem(PRACTICE_PROGRESS_KEY);
                if (raw) {
                    const parsed = JSON.parse(raw);
                    if (Array.isArray(parsed) && parsed.length === FIXED_PROBLEMS.length) {
                        practiceProgress = parsed;
                        return;
                    }
                }
            } catch (e) { /* 読み込み失敗時は初期化 */ }
            practiceProgress = new Array(FIXED_PROBLEMS.length).fill(0);
        }

function savePracticeProgress() {
            try {
                localStorage.setItem(PRACTICE_PROGRESS_KEY, JSON.stringify(practiceProgress));
            } catch (e) { /* 保存失敗時は何もしない */ }
        }

function resetPracticeProgress() {
            practiceProgress = new Array(FIXED_PROBLEMS.length).fill(0);
            savePracticeProgress();
        }

function getMondaiGridFocusIndex() {
            const allCompleted = practiceProgress.length === FIXED_PROBLEMS.length
                && practiceProgress.every(status => status >= 1);

            // 全問クリア後は、最も番号の小さい☆を優先する
            if (allCompleted) {
                const firstMistakeIndex = practiceProgress.findIndex(status => status === 1);
                return firstMistakeIndex >= 0 ? firstMistakeIndex : 0;
            }

            // 取り組める問題のうち、最も番号が大きいものを選ぶ
            let focusIndex = 0;
            for (let i = 0; i < FIXED_PROBLEMS.length; i++) {
                const unlocked = (i === 0) || (practiceProgress[i - 1] >= 1);
                if (unlocked) focusIndex = i;
            }
            return focusIndex;
        }

function renderMondaiGrid() {
            const wrap = document.getElementById('mondai-grid-wrap');
            if (!wrap) return;

            let html = '';
            for (let i = 0; i < FIXED_PROBLEMS.length; i++) {
                const status = practiceProgress[i] || 0;
                const unlocked = (i === 0) || (practiceProgress[i - 1] >= 1);

                let cellClass = 'grid-cell';
                let starHtml = '';
                if (!unlocked) {
                    cellClass += ' locked';
                } else if (status === 2) {
                    cellClass += ' star-perfect';
                    starHtml = '<span class="grid-cell-star star-perfect-mark">★</span>';
                } else if (status === 1) {
                    cellClass += ' star-mistake';
                    starHtml = '<span class="grid-cell-star star-mistake-mark">☆</span>';
                } else {
                    cellClass += ' available';
                }

                const disabledAttr = unlocked ? '' : 'disabled';
                const onclickAttr = unlocked ? `onclick="startPractice(${i})"` : '';

                html += `<button type="button" class="${cellClass}" ${onclickAttr} ${disabledAttr}>`
                      +   `${starHtml}<span class="grid-cell-num">${i + 1}</span>`
                      +   `<span class="grid-cell-formula">${FIXED_PROBLEMS[i].html}</span>`
                      + `</button>`;
            }
            wrap.innerHTML = html;

            const focusIndex = getMondaiGridFocusIndex();
            const focusTarget = wrap.querySelectorAll('.grid-cell')[focusIndex];
            if (focusTarget) {
                focusTarget.focus();
                focusTarget.scrollIntoView({ block: 'nearest' });
            }

            updateMathJax([wrap]);
        }

function startPractice(index) {
            if (!practiceMode) {
                savedQuizData = quizData;
                savedCurrentQuestionIndex = currentQuestionIndex;

                const timerDisplayEl = document.getElementById('timer-display');
                const bestDisplayEl = document.getElementById('best-normal-display');
                savedTimerDisplayText = timerDisplayEl ? timerDisplayEl.innerText : null;
                savedBestDisplayText = bestDisplayEl ? bestDisplayEl.innerText : null;
                if (timerDisplayEl) timerDisplayEl.innerText = '⏱️ --:--.-';
                if (bestDisplayEl) bestDisplayEl.innerText = 'ベストタイム(6問): --:--.-';
            }
            practiceMode = true;
            practiceCurrentIndex = index;
            quizData = [FIXED_PROBLEMS[index]];
            currentQuestionIndex = 0;

            const timerArea = document.getElementById('timer-container-area');
            if (timerArea) timerArea.classList.add('practice-disabled');

            showScreen('screen-kentei');
            startQuizGame();
        }

function exitPracticeMode() {
            practiceMode = false;
            practiceCurrentIndex = null;
            quizData = savedQuizData || generateQuizData();
            currentQuestionIndex = savedCurrentQuestionIndex || 0;
            gameStarted = false;
            isCompleted = false;

            const timerDisplayEl = document.getElementById('timer-display');
            const bestDisplayEl = document.getElementById('best-normal-display');
            if (timerDisplayEl && savedTimerDisplayText !== null) timerDisplayEl.innerText = savedTimerDisplayText;
            if (bestDisplayEl && savedBestDisplayText !== null) bestDisplayEl.innerText = savedBestDisplayText;

            const timerArea = document.getElementById('timer-container-area');
            if (timerArea) timerArea.classList.remove('practice-disabled');

            showStartLayout();
        }

function saveCurrentPracticeResult() {
            const idx = practiceCurrentIndex;
            if (idx === null || idx === undefined) return;
            const star = (currentQuestionWrongCount > 0 || isStepMode) ? 1 : 2;
            const prev = practiceProgress[idx] || 0;
            practiceProgress[idx] = Math.max(prev, star);
            savePracticeProgress();
        }

function recordPracticeResult() {
            saveCurrentPracticeResult();
            exitPracticeMode();
            showScreen('screen-mondai');
            renderMondaiGrid();
        }

function advancePracticeToNext() {
            saveCurrentPracticeResult();
            const nextIndex = practiceCurrentIndex + 1;
            if (nextIndex < FIXED_PROBLEMS.length) {
                startPractice(nextIndex);
            } else {
                exitPracticeMode();
                showScreen('screen-mondai');
                renderMondaiGrid();
            }
        }
