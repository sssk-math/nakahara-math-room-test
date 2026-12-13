
        /* ==========================================================================
           JS: グローバル変数・連携用設定
           ========================================================================== */
        const GOOGLE_FORM_URL = 'https://docs.google.com/forms/d/e/1FAIpQLScDw8gZEQPZl6lp5sqvPhA2Z0keea408ECCqproxxvypl75_w/formResponse';
        const FORM_NUM_ID         = 'entry.351767117';   // 問題番号
        const FORM_NAME_ID        = 'entry.785004272';   // 名前
        const FORM_TIME_ID        = 'entry.1218861448';  // クリアタイム
        const FORM_STAGE_COUNT_ID = 'entry.2033679053';  // 正解数

        let startTime              = 0;
        let timerInterval          = null;
        let bestNormalTimeMs       = null;
        let lastClearTimeText      = "";
        let elapsedBeforeResume    = 0;

        let gameStarted            = false;
        let isCompleted            = false;
        let isCorrectState         = false;
        let quizData               = [];
        let currentQuestionIndex   = 0;
        let score                  = 0;
        let currentQuestionWrongCount = 0;

        // 💡 ステップモード用変数
        let userInput              = "";
        let lastSubmittedInput     = "";
        let userInputExpr          = "";
        let userInputAns           = "";
        let isStepMode             = false;
        let currentStep            = 1;

        // 💡 30秒タイマー用変数
        let questionTimerId        = null;
        let questionTimeLeft       = 30;
        let currentControlState    = 'start';
        let activeEditorId = 'math-editor-answer';

        const container            = document.getElementById('app-container');
        const formulaBox           = document.getElementById('formula-box');
        const actionBtn            = document.getElementById('action-btn');
        const clearBtn             = document.getElementById('clear-btn');
        const clearAllBtn          = document.getElementById('clear-all-btn');
        const resultMsgEl          = document.getElementById('result-message');
        const progressEl           = document.getElementById('progress');

        let mathjaxPromise         = Promise.resolve();

        /* --- 生徒番号テンキー用変数 --- */
        const numberField = document.getElementById('number-field');
        const tooltip = document.getElementById('number-tooltip');
        const errorDisplay = document.getElementById('error-display');
        let isConfirmed = false;
        let confirmedStudentNumber = '';
        const STUDENT_NUMBER_KEY = 'student_number';

        /* --- 生徒番号を表示用の文字列に変換する --- */
        

        /* --- 確定済みの生徒番号を4桁の数字で取得する --- */
        

        /* --- 保存済みの生徒番号を復元する --- */
        

        

        /* ==========================================================================
           JS: 画面リサイズ
           ========================================================================== */
        /* --- アプリのサイズを調整する関数 --- */
        
        window.addEventListener('resize', resizeApp);
        window.addEventListener('DOMContentLoaded', () => {
            resizeApp();
            initValidationControls();
            restoreStudentNumber();
            quizData = generateQuizData();
            loadPracticeProgress();
            loadKenteiRecords();
            if (bestNormalTimeMs !== null) {
                const bestDisplayEl = document.getElementById('best-normal-display');
                if (bestDisplayEl) bestDisplayEl.innerText = `ベストタイム(6問): ${formatMs(bestNormalTimeMs)}`;
            }
            showStartLayout();
        });

        /* ==========================================================================
           JS: リアルタイムMathJaxプレビュー処理
           ========================================================================== */
        /* --- MathJaxプレビューを更新する関数 --- */
        

        /* ==========================================================================
           JS: 初期画面レイアウト
           ========================================================================== */
        /* --- 開始レイアウトを表示する関数 --- */
        
        
        /* ==========================================================================
           JS: ゲーム進行（開始→出題）
           ========================================================================== */
        /* --- クイズゲームを開始する関数 --- */
        

        /* --- 問題データの読み込み処理 --- */
        

        /* --- 結合されたユーザー回答を取得する関数 --- */
        

        /* --- 回答を判定する関数 --- */
        

        /* --- 生徒のミスに合わせてヒントを切り替える関数 --- */
        

        /* --- 1回目のミス原因を判定してヒントを返す関数 --- */
        

        /* --- ステップのエラーを表示する関数 --- */
        

        /* --- 次の問題へ進む関数 --- */
        

        /* --- クイズを再開する関数 --- */
        

        /* --- 削除動作を制御する関数 --- */
        
        /* ==========================================================================
           JS: 30秒タイマー
           ========================================================================== */
        /* --- 問題のタイマーを開始する関数 --- */
        

        /* --- 問題のタイマーUIを更新する関数 --- */
        

        /* --- 問題のタイムアウトを処理する関数 --- */
        

        /* ==========================================================================
           JS: テンキー入力
           ========================================================================== */
        /* --- キー入力を処理する関数 --- */
        

        /* ==========================================================================
           JS: 生徒番号用ミニテンキー制御
           ========================================================================== */
        /* --- 1. 入力欄クリック・タップ時、および画面外タップ時の制御初期化 --- */
        

        /* --- 2. 数字キー押下時の処理 --- */
        

        /* --- 3. 入力完了時の確定処理 --- */
        

        /* --- 4. 「消す」キー（1文字削除）押下時の処理 --- */
        

        /* ==========================================================================
           JS: コントロールキー
           ========================================================================== */
        /* --- アクションを処理する関数 --- */
        

        /* --- コントロールキーの状態更新関数 --- */
        

        /* --- 中央ボタンの操作を処理する関数 --- */
        

        /* --- 右ボタンの操作を処理する関数 --- */
        
        /* ==========================================================================
           JS: 分数
           ========================================================================== */
        /* --- デフォルトノードにフォーカスを当てる関数 --- */
        

        /* --- 物理キーボード入力を画面テンキーと同じ処理に通す関数 --- */
        

        // 開始画面のメニュー選択と、各画面から開始画面へ戻る操作を処理
        

        document.addEventListener('keydown', (e) => {
            const visibleScreen = Array.from(document.querySelectorAll('.app-screen'))
                .find(screen => screen.style.display !== 'none');
            if (!visibleScreen) return;

            // 開始画面では上下キーでメニューを移動（初期選択は「問題選択」）
            if (visibleScreen.id === 'screen-start') {
                if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
                    const buttons = Array.from(document.querySelectorAll('#screen-start .start-menu-btn'));
                    if (!buttons.length) return;
                    e.preventDefault();
                    const currentIndex = buttons.indexOf(document.activeElement);
                    const baseIndex = currentIndex >= 0 ? currentIndex : 0;
                    const direction = e.key === 'ArrowDown' ? 1 : -1;
                    const nextIndex = (baseIndex + direction + buttons.length) % buttons.length;
                    focusStartMenu(nextIndex);
                }
                // Enterはフォーカス中のボタン本来のクリック動作に任せる
                return;
            }

            // 問題選択画面では矢印キーで問題セルのフォーカスを移動する
            if (visibleScreen.id === 'screen-mondai' &&
                ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) {
                const cells = Array.from(document.querySelectorAll('#mondai-grid-wrap .grid-cell'));
                const currentIndex = cells.indexOf(document.activeElement);
                if (currentIndex >= 0) {
                    e.preventDefault();
                    const columns = 9;
                    const offsets = {
                        ArrowUp: -columns,
                        ArrowDown: columns,
                        ArrowLeft: -1,
                        ArrowRight: 1
                    };
                    const nextIndex = currentIndex + offsets[e.key];
                    const nextCell = cells[nextIndex];

                    // 未解放の問題には移動せず、解放済みの問題だけを選択可能にする
                    if (nextCell && !nextCell.disabled) {
                        nextCell.focus();
                        nextCell.scrollIntoView({ block: 'nearest', inline: 'nearest' });
                    }
                }
                return;
            }

            // 問題選択モードの解答中はBackspaceで入力内容を削除する
            if (e.key === 'Backspace' &&
                visibleScreen.id === 'screen-kentei' &&
                practiceMode && gameStarted && !isCompleted) {
                if (!e.defaultPrevented) {
                    e.preventDefault();
                    pressKey('Backspace');
                }
                return;
            }

            // 問題選択モードでクリア後にBackspaceを押した場合は、問題選択画面へ戻る
            if (e.key === 'Backspace' &&
                visibleScreen.id === 'screen-kentei' &&
                practiceMode && isCompleted) {
                e.preventDefault();
                exitPracticeMode();
                showScreen('screen-mondai');
                renderMondaiGrid();
                return;
            }

            // 各サブ画面のBackspaceで開始画面へ戻る
            if (e.key === 'Backspace' &&
                ['screen-mondai', 'screen-kentei', 'screen-kiroku', 'screen-settei'].includes(visibleScreen.id)) {
                // 検定画面の解答欄では、既存の文字削除処理を優先する
                if (visibleScreen.id === 'screen-kentei' && e.defaultPrevented) return;
                e.preventDefault();
                if (visibleScreen.id === 'screen-kentei' && practiceMode) {
                    exitPracticeMode();
                }
                showScreen('screen-start');
                return;
            }

            // 検定終了後の操作：Nで再挑戦、Enterは何もしない
            if (visibleScreen.id === 'screen-kentei' &&
                !practiceMode && currentControlState === 'finished') {
                if (e.key.toLowerCase() === 'n') {
                    e.preventDefault();
                    restartQuiz();
                } else if (e.key === 'Enter') {
                    e.preventDefault();
                }
                return;
            }

            // 検定画面のEnterはフォーカス位置に関係なく、開始・判定・次の問題へ進む
            if (visibleScreen.id === 'screen-kentei' && e.key === 'Enter') {
                e.preventDefault();
                if (!gameStarted || isCompleted) {
                    handleAction();
                } else if (actionBtn && !actionBtn.disabled) {
                    handleAction();
                }
            }
        });

        // ページを開いた直後は「問題選択」ボタンを選択状態にする
        focusStartMenu(0);

        /* --- テキストブロックを作成する関数 --- */
        
        
        /* --- 分母を分数形式に変換する関数 --- */
        

        /* --- 入力フィールドの幅を更新する関数 --- */
        

        /* ==========================================================================
           JS: 利き手切り替え
           ========================================================================== */
        /* --- 利き手を変更する関数 --- */
        

        /* ==========================================================================
           JS: 送信フォーム・タイマー処理（安全ガード付き）
           ========================================================================== */
        /* --- 送信ボタンおよびクリアボタンのアクティブ状態の更新 --- */
        

        /* --- フォーム送信を実行する関数 --- */
        

        /* --- Googleフォームへ手動で送信する関数 --- */
        

        /* ==========================================================================
           JS: タイマー
           ========================================================================== */
        /* --- タイマーを更新する関数 --- */
        
        /* --- タイマークロックを開始する関数 --- */
        
        /* --- タイマークロックを停止し、結果を評価する関数 --- */
        

        /* ==========================================================================
           JS: 画面切り替え（開始画面／問題選択／検定／記録／設定）
           ========================================================================== */
        // 各画面から開始画面へ戻ったときに選択するメニューボタンの番号
        // 問題選択=0、検定=1、記録=2、設定=3
        let lastStartMenuIndex = 0;
        const START_MENU_INDEX_BY_SCREEN = {
            'screen-mondai': 0,
            'screen-kentei': 1,
            'screen-kiroku': 2,
            'screen-settei': 3
        };

        

        /* --- 開始画面から検定へ入る際、常に新しい6問・初期状態にリセットする --- */
        

        /* ==========================================================================
           JS: 問題選択（固定問題306問）データ・進捗・グリッド表示
           ========================================================================== */
;

        /* --- 設定画面：リセット確認モーダルの制御 --- */
        let pendingResetType = null;

        

        

        


        let practiceMode              = false;
        let practiceCurrentIndex      = null;
        let practiceProgress          = [];   // 0=未挑戦, 1=ミスありクリア, 2=ノーミスクリア（★）
        let savedQuizData              = null;
        let savedCurrentQuestionIndex  = 0;
        let savedTimerDisplayText      = null;
        let savedBestDisplayText       = null;

        const PRACTICE_PROGRESS_KEY = '{{PRACTICE_PROGRESS_KEY}}';

        /* --- 検定の記録(ベストタイム・連続正解記録) --- */
        let correctStreakCount = 0;
        let maxStreakCount = 0;
        const KENTEI_RECORDS_KEY = '{{KENTEI_RECORDS_KEY}}';

        

        

        

        /* --- 記録画面を描画する関数 --- */
        



        

        

        

        /* --- 問題選択画面を開いたときの初期フォーカス番号を決める --- */
        

        /* --- 問題選択画面のグリッドを描画する関数 --- */
        

        /* --- 固定問題の演習を開始する関数 --- */
        

        /* --- 問題選択モードを終了し、検定用の状態に戻す関数 --- */
        

        /* --- 検定画面下部の「戻る」ボタンの処理を振り分ける関数 --- */
        

        /* --- 現在の問題の結果(★/☆)を保存する共通処理 --- */
        

        /* --- 「戻る」：結果を保存して問題選択画面へ戻る --- */
        

        /* --- 「次へ」：結果を保存して次の固定問題へ進む --- */
        

        /* ==========================================================================
           JS: クイズデータ自動生成
           ========================================================================== */
        /* --- クイズデータを生成する関数 --- */
        

        /* ==========================================================================
           JS: ヒント文言・一括管理エリア（設定エリア）
           ========================================================================== */
        /* --- ヒント情報のマスターデータ --- */
        function resizeApp() {
            const scale = Math.min(window.innerWidth / 960, window.innerHeight / 640, 1);
            const scaledWidth = 960 * scale;
            const left = Math.max(0, (window.innerWidth - scaledWidth) / 2);
            container.style.left = `${left}px`;
            container.style.top = '0px';
            container.style.transform = `scale(${scale})`;
        }
