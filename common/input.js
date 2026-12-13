function updateMathJax(elements) {
            if (window.MathJax && MathJax.typesetPromise) {
                if (MathJax.typesetClear) MathJax.typesetClear(elements);
                mathjaxPromise = mathjaxPromise.then(() => MathJax.typesetPromise(elements))
                    .catch((err) => console.log("MathJax typesetting failed: " + err.message));
            }
        }

function getInputGroupId(editorId) {
            return editorId.replace('math-editor-', 'group-');
        }

function getInputPreviewId(editorId) {
            return editorId.replace('math-editor-', 'math-preview-');
        }

function getInputPlaceholder(editorId) {
            if (editorId === 'math-editor-formulation') return 'ここに立式を入力';
            if (editorId === 'math-editor-expression') return 'ここに途中式を入力';
            return 'ここに答えを入力';
        }

function refreshMathJaxPreview() {
            ['math-editor-formulation', 'math-editor-expression', 'math-editor-answer'].forEach(editorId => {
                const ed = document.getElementById(editorId);
                if (!ed) return;

                // 現在アクティブなエディタに対応するプレビュー領域を決定
                const preview = document.getElementById(getInputPreviewId(editorId));
                if (!preview) return;

                let latex = "";
                const activeNode = document.activeElement;

                ed.childNodes.forEach(node => {
                    if (!node.classList) return;
                    if (node.classList.contains('editor-fraction-node')) {
                        const topInput    = node.querySelector('.frac-top');
                        const bottomInput = node.querySelector('.frac-bottom');

                        let topVal    = topInput    ? topInput.value    : "";
                        let bottomVal = bottomInput ? bottomInput.value : "";

                        if (topVal === "" && (activeNode !== topInput || editorId !== activeEditorId)) topVal = "\\color{#ccc}{\\square}";
                        if (bottomVal === "" && (activeNode !== bottomInput || editorId !== activeEditorId)) bottomVal = "\\color{#ccc}{\\square}";

                        latex += `\\frac{${topVal}}{${bottomVal}}`;
                    } else if (node.classList.contains('editor-text-node')) {
                        let val = node.value || "";

                        if (val === "" && ed.childNodes.length === 1 && (activeNode !== node || editorId !== activeEditorId)) {
                            let placeholderText = getInputPlaceholder(editorId);
                            preview.innerHTML = `<span style="color:#adb5bd; font-size:16px;">${placeholderText}</span>`;
                            return;
                        }

                        val = val.replace(/×/g, "\\times");
                        latex += val;
                    }
                });

                if (latex !== "") {
                    preview.innerHTML = `$` + latex + `$`;
                    updateMathJax([preview]);
                } else {
                    let placeholderText = getInputPlaceholder(editorId);
                    preview.innerHTML = `<span style="color:#adb5bd; font-size:16px;">${placeholderText}</span>`;
                }

            });
        }

function handleDeleteBehavior(active) {
            const currentEd = document.getElementById(activeEditorId);
            const isFrac = active.classList.contains('editor-fraction-field');
            if (isFrac) {
                const fracNode = active.closest('.editor-fraction-node');
                const fields = fracNode.querySelectorAll('.editor-fraction-field');
                if (fields[0].value.length === 0 && fields[1].value.length === 0) {
                    let prev = fracNode.previousSibling;
                    fracNode.remove();
                    if (prev) prev.focus();
                    else createTextBlock(currentEd, "").focus();
                }
            } else {
                const allNodes = currentEd.querySelectorAll('.editor-text-node, .editor-fraction-node');
                if (allNodes.length > 1) {
                    let prev = active.previousSibling;
                    active.remove();
                    if (prev) {
                        if (prev.classList.contains('editor-fraction-node')) {
                            prev.querySelectorAll('.editor-fraction-field')[1].focus();
                        } else prev.focus();
                    }
                }
            }
            
            if (currentEd.querySelectorAll('.editor-fraction-node').length === 0) {
                currentEd.classList.remove('wide-fraction-mode');
            }
            updateInputWidths();
        }

function pressKey(key) {
            if (!gameStarted || isCompleted) return;
            const currentEd = document.getElementById(activeEditorId);

            if (!currentEd) return;
            let active = document.activeElement;

            if (!active || !currentEd.contains(active) || (!active.classList.contains('editor-text-node') && !active.classList.contains('editor-fraction-field'))) {
                const inputs = currentEd.querySelectorAll('input');
                active = inputs[inputs.length - 1];
                if (active) active.focus();
            }

            if (!active) return;
            // 入力を始めたら、現在対象となっている枠を赤色（error-shake）から青色（active-focus）にする
            const targetGroup = document.getElementById(getInputGroupId(activeEditorId));
            if (targetGroup && targetGroup.classList.contains('error-shake')) {
                targetGroup.classList.remove('error-shake');
                targetGroup.classList.add('active-focus');
            }
            
            if (key === 'clear') {
                currentEd.innerHTML = ''; 
                createTextBlock(currentEd, "").focus();
                currentEd.classList.remove('wide-fraction-mode');
                updateInputWidths();
                refreshMathJaxPreview(); 
                updateControlKeysState(currentControlState);
                return;
            }
            
            if (key === 'Backspace') {
                const isFrac = active.classList.contains('editor-fraction-field');
                
                // 1. 分数の中にフォーカスがある場合：分数枠を一括削除
                if (isFrac) {
                    const fracNode = active.closest('.editor-fraction-node');
                    let prev = fracNode.previousSibling;
                    fracNode.remove();
                    
                    // 削除後、直前のテキストノードにフォーカスを戻す
                    if (prev) {
                        prev.focus();
                    } else {
                        createTextBlock(currentEd, "").focus();
                    }
                    
                    // 分数がなくなったらワイドモードを解除
                    if (currentEd.querySelectorAll('.editor-fraction-node').length === 0) {
                        currentEd.classList.remove('wide-fraction-mode');
                    }
                }
                // 2. テキスト枠の先頭にフォーカスがあり、直前が分数枠の場合：直前の分数枠を一括削除
                else if (active.selectionStart === 0 && active.selectionEnd === 0 && active.previousSibling && active.previousSibling.classList.contains('editor-fraction-node')) {
                    const fracNode = active.previousSibling;
                    fracNode.remove();
                    
                    if (currentEd.querySelectorAll('.editor-fraction-node').length === 0) {
                        currentEd.classList.remove('wide-fraction-mode');
                    }
                    active.focus();
                }
                // 3. それ以外（通常の文字削除や、空のテキストノードの削除）
                else {
                    if (active.value.length === 0) { 
                        handleDeleteBehavior(active); 
                    } else {
                        const start = active.selectionStart;
                        const end = active.selectionEnd;
                        const val = active.value;
                        if (start !== end) {
                            active.value = val.substring(0, start) + val.substring(end);
                            active.selectionStart = active.selectionEnd = start;
                        } else if (start > 0) {
                            active.value = val.substring(0, start - 1) + val.substring(start);
                            active.selectionStart = active.selectionEnd = start - 1;
                        }
                    }
                }

            } else {

                // 分数の中にいる状態で、数字(0-9)以外のキーが押されたら、自動的に右側のテキスト枠へ脱出する
                if (!/^[0-9]$/.test(key) && active.classList.contains('editor-fraction-field')) {

                    const fracNode = active.closest('.editor-fraction-node');
                    if (fracNode && fracNode.nextSibling && fracNode.nextSibling.classList.contains('editor-text-node')) {
                        active = fracNode.nextSibling;
                    }
                }

                const start = active.selectionStart;
                const end = active.selectionEnd;
                const currentLength = getCombinedUserAnswer().length;
                const replacedLength = end - start;
                if (currentLength - replacedLength + key.length > 15) {
                    return;
                }
                active.value = active.value.substring(0, start) + key + active.value.substring(end);
                active.selectionStart = active.selectionEnd = start + key.length;
            }

            updateInputWidths();
            active.focus();
            
            refreshMathJaxPreview();
             // ★追加箇所(2)：入力や削除直後にボタン状態を更新
            updateControlKeysState(currentControlState);
        }

function pressNum(num) {
            if (!numberField) return;
            let currentVal = isConfirmed ? confirmedStudentNumber : numberField.value;

            // すでに4桁入っている（エラー状態）のに新しく数字が押された場合、
            // 自動的にリセットして、その数字を1桁目にする
            if (currentVal.length === 4) {
                currentVal = '';
                errorDisplay.style.display = 'none';
            }

            currentVal += num;
            numberField.value = currentVal;
            updateSendButtonState();

            // 4桁入力された瞬間にバリデーション判定
            if (currentVal.length === 4) {
                const isValid = /^(9999|[1-3][1-5](0[1-9]|[1-2][0-9]|3[0-5]))$/.test(currentVal);

                if (isValid) {
                    completeInput(currentVal); 
                } else {
                    errorDisplay.style.display = 'block';
                }
            }
        }

function completeInput(value) {
            confirmedStudentNumber = value;
            numberField.value = formatStudentNumber(value);
            isConfirmed = true;
            try {
                localStorage.setItem(STUDENT_NUMBER_KEY, value);
            } catch (e) {
                // 保存に失敗しても、その場での入力・演習は続ける
            }
            tooltip.classList.remove('show');
            numberField.blur();
            console.log('確定した番号: ' + value);
            updateSendButtonState();
        }

function pressClear() {
            if (!numberField) return;
            try {
                localStorage.removeItem(STUDENT_NUMBER_KEY);
            } catch (e) {
                // 保存データを削除できない場合も入力操作は続ける
            }
            let currentVal = isConfirmed ? confirmedStudentNumber : numberField.value;
            confirmedStudentNumber = '';
            if (currentVal.length > 0) {
                numberField.value = currentVal.slice(0, -1);
            }
            errorDisplay.style.display = 'none';
            isConfirmed = false;
            updateSendButtonState();
        }

function updateControlKeysState(state) {
            currentControlState = state;
            actionBtn.className = "key action-btn";
            clearBtn.className = "key clear-btn";
            clearAllBtn.className = "key clear-btn";

            if (state === 'start') {
                actionBtn.textContent = "スタート";
                actionBtn.disabled = false;
                clearBtn.textContent = "消す";
                clearBtn.disabled = true;
                clearAllBtn.textContent = "戻る";
                clearAllBtn.className = "key action-btn-back";
                clearAllBtn.disabled = false;
            } else if (state === 'playing' || state === 'expression') {
                actionBtn.textContent = "判定する";
                actionBtn.className = "key action-btn judge-mode"; 

                const isEmpty = (getCombinedUserAnswer().length === 0);

                if (!isStepMode) {
                    if (isEmpty) {
                        actionBtn.disabled = true;
                        clearBtn.textContent = "途中式";
                        clearBtn.className = "key action-btn"; 
                        clearBtn.disabled = false;
                        if (practiceMode) {
                            clearAllBtn.textContent = "戻る";
                            clearAllBtn.className = "key action-btn-back";
                            clearAllBtn.disabled = false;
                        } else {
                            clearAllBtn.textContent = "全消去";
                            clearAllBtn.className = "key clear-btn";
                            clearAllBtn.disabled = true;
                        }
                    } else {
                        actionBtn.disabled = false;
                        clearBtn.textContent = "消す";
                        clearBtn.disabled = false;
                        clearAllBtn.textContent = "全消去";
                        clearAllBtn.disabled = false;
                    }
                } else {
                    clearBtn.textContent = "消す";
                    clearAllBtn.textContent = "全消去";
                    if (isEmpty) {
                        actionBtn.disabled = true;
                        clearBtn.disabled = true;
                        clearAllBtn.disabled = true;
                    } else {
                        actionBtn.disabled = false;
                        clearBtn.disabled = false;
                        clearAllBtn.disabled = false;
                    }
                }
            } else if (state === 'cleared') {
                if (practiceMode) {
                    actionBtn.textContent = "終了";
                    actionBtn.className = "key clear-btn";
                    actionBtn.disabled = true;
                    clearBtn.textContent = "次へ";
                    clearBtn.className = "key action-btn judge-mode";
                    clearBtn.disabled = false;
                    clearAllBtn.textContent = "戻る";
                    clearAllBtn.className = "key action-btn-back";
                    clearAllBtn.disabled = false;
                } else {
                    actionBtn.textContent = "次の問題";
                    actionBtn.className = "key action-btn judge-mode";
                    actionBtn.disabled = false;
                    clearBtn.textContent = "消す";
                    clearBtn.disabled = true;
                    clearAllBtn.textContent = "全消去";
                    clearAllBtn.disabled = true;
                }
            } else if (state === 'finished') {
                actionBtn.textContent = "終了";
                actionBtn.className = "key clear-btn";
                actionBtn.disabled = true;
                clearBtn.textContent = "もう一回";
                clearBtn.className = "key action-btn";
                clearBtn.disabled = false;
                clearAllBtn.textContent = "戻る";
                clearAllBtn.className = "key action-btn-back";
                clearAllBtn.disabled = false;
            }

            document.querySelectorAll('.key.paren-btn').forEach(btn => {
                if ((state === 'playing' || state === 'expression') && isStepMode && currentStep === 1) {
                    btn.disabled = false;
                } else {
                    btn.disabled = true;
                }
            });
        }

function handleCenterBtn() {
            if (practiceMode && currentControlState === 'cleared') {
                advancePracticeToNext();
                return;
            }
            if (currentControlState === 'finished') {
                restartQuiz();
            } else if ((currentControlState === 'playing' || currentControlState === 'expression') && !isStepMode && getCombinedUserAnswer().length === 0) {
                // ステップモード（途中式モード）へ移行
                isStepMode = true;
                currentStep = 1;
                
                // ▼ここを変更（自分で「途中式」を押したときの専用ヒントを表示）
                const op = currentQuestionIndex >= 3 ? '÷' : '×';
                document.getElementById('hint-text').innerHTML = HINT_MASTER.status.manualStep.replace('×', op);
                // ▲ここまで

                // 既存の枠を表示・フォーカスする処理
                activeEditorId = 'math-editor-expression';
                
                // 途中式の枠を表示させ、答えのラベルを②に変更
                document.getElementById('group-expression').style.display = 'flex';
                document.getElementById('label-answer-text').innerText = '答え';
                document.getElementById('badge-expression').textContent = "入力中";
                document.getElementById('badge-answer').textContent = "ロック中";
                
                // 枠のデザイン（アクティブ状態）を更新
                document.getElementById('group-expression').className = "input-box-group active-focus";
                document.getElementById('group-answer').className = "input-box-group locked-disabled";
                
                // 途中式エディタのテキストブロックを準備
                const exprEd = document.getElementById('math-editor-expression');
                if (exprEd.childNodes.length === 0) {
                    createTextBlock(exprEd, "");
                }
                
               // フォーカスを当ててプレビューを更新
                focusDefaultNode('math-editor-expression');
                updateControlKeysState('expression'); 
            } else {
                pressKey('Backspace');
            }
        }

function handleRightBtn() {
            if (currentControlState === 'start') {
                goBackFromKentei();
                return;
            }
            if (practiceMode && currentControlState === 'cleared') {
                recordPracticeResult();
                return;
            }
            if (practiceMode && (currentControlState === 'playing') && !isStepMode && getCombinedUserAnswer().length === 0) {
                goBackFromKentei();
                return;
            }
            if (currentControlState === 'finished') {
                goBackFromKentei();
            } else {
                pressKey('clear');
            }
        }

function focusDefaultNode(editorId = activeEditorId) {
            if (!gameStarted || isCompleted) return;

            // 追加：対象の枠がロックされている場合は処理を中断し、選択不可にする
            const targetGroup = document.getElementById(getInputGroupId(editorId));
            if (targetGroup && targetGroup.classList.contains('locked-disabled')) {
                return; 
            }

            const ed = document.getElementById(editorId);
            if (ed) {
                activeEditorId = editorId;
                
                // 枠のアクティブクラス（見た目の強調）の切り替え
                document.querySelectorAll('#dynamic-input-container .input-box-group').forEach(group => {
                    group.classList.remove('active-focus');
                });
                if (targetGroup) targetGroup.classList.add('active-focus');
                
                // 実際の入力フォーカスを当てる
                const input = ed.querySelector('.editor-text-node') || ed.querySelector('input');
                if (input) input.focus();
                refreshMathJaxPreview();
            }
        }

function handleEditorKeydown(e) {
            const key = e.key;
            if (!gameStarted || isCompleted) return;

            // Backspaceは解答入力中の文字削除に使用
            if (key === 'Backspace') {
                e.preventDefault();
                pressKey('Backspace');
                return;
            }

            let inputKey = null;
            if (/^[0-9]$/.test(key) || key === '+' || key === '-' || key === 'x' || key === 'X') {
                inputKey = key === 'X' ? 'x' : key;
            } else if ((key === '(' || key === ')') &&
                       document.querySelector('.key.paren-btn:not(:disabled)')) {
                inputKey = key;
            }

            if (inputKey !== null) {
                e.preventDefault();
                pressKey(inputKey);
            }
        }

function createTextBlock(containerEl, initialValue = "") {
            const input = document.createElement('input');
            input.type = 'text';
            input.className = 'editor-text-node';
            input.value = initialValue;
            input.autocomplete = 'off';
            input.inputMode = 'none'; 
            input.readOnly = true;
            if (containerEl.childNodes.length === 0) {
                input.placeholder = getInputPlaceholder(containerEl.id);
            }
                
            input.addEventListener('keydown', handleEditorKeydown);
            containerEl.appendChild(input);
            return input;
        }

function convertDenominatorToFraction() {
                if (!gameStarted || isCompleted) return;
                const currentEd = document.getElementById(activeEditorId);
                let currentInputNode = document.activeElement;
                if (!currentInputNode || !currentEd.contains(currentInputNode) || !currentInputNode.classList.contains('editor-text-node')) {
                        const inputs = currentEd.querySelectorAll('.editor-text-node');
                        currentInputNode = inputs[inputs.length - 1];
                }
                if (!currentInputNode) return;
                const currentText = currentInputNode.value || "";
                // 分数化すると表示上の「/」が1文字増えるため、15文字を超える場合は変換しない
                if (getCombinedUserAnswer().length + 1 > 15) return;
                
                // 末尾の連続する数字だけを抽出し、手前の記号と切り分ける
                const match = currentText.match(/^(.*?)(\d+)$/);
                let keepText = currentText; 
                let denValue = "";          
                if (match) {
                        keepText = match[1];
                        denValue = match[2];
                }
                const fractionNode = document.createElement("div");
                fractionNode.className = "editor-fraction-node";
                const numInput = document.createElement("input");
                numInput.type = "text";
                numInput.className = "editor-fraction-field frac-top";
                numInput.inputMode = "none";
                numInput.readOnly = true; 
                const line = document.createElement("div");
                line.className = "editor-fraction-line";
                const denInput = document.createElement("input");
                denInput.type = "text";
                denInput.className = "editor-fraction-field frac-bottom";
                denInput.inputMode = "none";
                denInput.readOnly = true; 

                // 切り分けた数字を分母にセット
                denInput.value = denValue;
                numInput.addEventListener('keydown', handleEditorKeydown);
                denInput.addEventListener('keydown', handleEditorKeydown);
                fractionNode.appendChild(numInput);
                fractionNode.appendChild(line);
                fractionNode.appendChild(denInput);

                // 手前の記号だけを残し、その直後に分数を挿入する
                currentInputNode.value = keepText;
            currentInputNode.parentNode.insertBefore(fractionNode, currentInputNode.nextSibling);
            const nextTextNode = createTextBlock(currentEd, "");
            currentEd.insertBefore(nextTextNode, fractionNode.nextSibling);
            currentEd.classList.add('wide-fraction-mode'); 
            updateInputWidths();
            
            numInput.focus();
            refreshMathJaxPreview();
            updateControlKeysState(currentControlState);
        }

function updateInputWidths() {
                const ed = document.getElementById(activeEditorId);
                if (!ed) return;
                ed.querySelectorAll('.editor-text-node').forEach(node => {
                        let displayStr = node.value || "";
                        let w = displayStr.length * 15 + 12;
                        
                        if (displayStr === "" && node.placeholder) w = 220;
                        
                        node.style.width = `${Math.max(20, w)}px`;
                });
        }

function changeHandedness(hand) {
            const workspace = document.querySelector('.game-layout');
            const rightBtn = document.getElementById('hand-right-btn');
            const leftBtn = document.getElementById('hand-left-btn');
            if (hand === 'left') {
                workspace.classList.add('left-handed');
                leftBtn.classList.add('active');
                rightBtn.classList.remove('active');
            } else {
                workspace.classList.remove('left-handed');
                rightBtn.classList.add('active');
                leftBtn.classList.remove('active');
            }
        }
