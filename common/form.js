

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


