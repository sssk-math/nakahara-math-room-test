function updateSendButtonState() {
            // すでに送信完了している場合は状態を上書きしない
            if (window.isAlreadySubmitted) return;

            const numVal = getStudentNumber();
            const sendBtnBottom = document.getElementById('action-btn');   

            // 生徒番号が4桁で確定(isConfirmed)しており、かつゲームクリア状態であれば送信可能
            const canSend = (isCorrectState && numVal !== "" && /^\d{4}$/.test(numVal) && isConfirmed);
            
            if (currentControlState === 'finished') {
                if (sendBtnBottom) {
                    sendBtnBottom.disabled = !canSend;
                    if (!canSend) sendBtnBottom.className = "key clear-btn"; 
                    else sendBtnBottom.className = "key action-btn judge-mode"; 
                }
            }
        }

function executeFormSubmit(num, name, timeText, stageCount) {
            const form = document.createElement('form');
            form.action = GOOGLE_FORM_URL;
            form.method = 'POST';
            form.target = 'hidden_iframe';
            
            const fields = {
                [FORM_NUM_ID]:         num,                               
                [FORM_NAME_ID]:        name,
                [FORM_TIME_ID]:        timeText,    
                [FORM_STAGE_COUNT_ID]: stageCount                  
            };
            for (const key in fields) {
                const input = document.createElement('input');
                input.type = 'hidden';
                input.name = key;
                input.value = fields[key];
                form.appendChild(input);
            }
            document.body.appendChild(form);
            try { form.submit(); } catch (e) { console.error('送信エラー', e); }
            document.body.removeChild(form);
        }

function manualSendToGoogleForm() {
            const numInput = getStudentNumber();
            if (numInput === "" || !isConfirmed || !/^\d{4}$/.test(numInput) || !isCorrectState || window.isAlreadySubmitted) {
                return;
            }
            
            const sendBtnBottom = document.getElementById('action-btn'); 
            
            if (currentControlState === 'finished' && sendBtnBottom) {
                sendBtnBottom.textContent = "送信中";
                sendBtnBottom.disabled = true;
                sendBtnBottom.className = "key clear-btn"; 
            }
            
            // データ送信
            const currentTimerText = document.getElementById('timer-display').innerText.replace('⏱️ ', '');
            const timeToSend = lastClearTimeText || currentTimerText;
            executeFormSubmit(numInput, "", timeToSend, score);
            window.isAlreadySubmitted = true;
            
            // 送信後は生徒番号をロックして変更不可にする
            if (numberField) numberField.disabled = true;
            if (tooltip) tooltip.classList.remove('show');
        
            setTimeout(() => { 
                if (currentControlState === 'finished' && sendBtnBottom) {
                    sendBtnBottom.textContent = "完了";
                    sendBtnBottom.className = "key clear-btn"; 
                }
            }, 1000);
        }
