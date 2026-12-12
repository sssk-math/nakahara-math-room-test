function formatStudentNumber(value) {
            if (value === '9999') return '先生用';
            if (/^[1-3][1-5](0[1-9]|[1-2][0-9]|3[0-5])$/.test(value)) {
                return `${value[0]}年${value[1]}組${Number(value.slice(2))}番`;
            }
            return value;
        }

function getStudentNumber() {
            return confirmedStudentNumber || (numberField ? numberField.value.trim() : '');
        }

function restoreStudentNumber() {
            if (!numberField) return;
            try {
                const savedNumber = localStorage.getItem(STUDENT_NUMBER_KEY);
                if (savedNumber && /^(9999|[1-3][1-5](0[1-9]|[1-2][0-9]|3[0-5]))$/.test(savedNumber)) {
                    confirmedStudentNumber = savedNumber;
                    numberField.value = formatStudentNumber(savedNumber);
                    isConfirmed = true;
                } else if (savedNumber) {
                    localStorage.removeItem(STUDENT_NUMBER_KEY);
                }
            } catch (e) {
                // 保存データを利用できない場合は、通常の入力を続ける
            }
        }

function initValidationControls() {
            if (!numberField) return;

            // 入力欄クリック時の処理
            numberField.addEventListener('click', (e) => {
                e.stopPropagation();
                try {
                    localStorage.removeItem(STUDENT_NUMBER_KEY);
                } catch (e) {
                    // 保存データを削除できない場合も入力操作は続ける
                }
                if (isConfirmed || numberField.value !== '') {
                    numberField.value = '';
                    confirmedStudentNumber = '';
                    isConfirmed = false;
                    errorDisplay.style.display = 'none';
                    updateSendButtonState();
                }
                tooltip.classList.add('show');
                numberField.focus();
            });

            tooltip.addEventListener('click', (e) => {
                e.stopPropagation();
            });

            // 枠外（画面の別の場所）をタップしたときに未確定ならリセットして閉じる
            document.addEventListener('click', (e) => {
                if (tooltip.classList.contains('show') && !isConfirmed) {
                    numberField.value = '';
                    confirmedStudentNumber = '';
                    errorDisplay.style.display = 'none';
                    tooltip.classList.remove('show');
                    numberField.blur();
                    updateSendButtonState();
                }
            });
        }
