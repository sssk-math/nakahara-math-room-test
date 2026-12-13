const HINT_MASTER = {
            // ② 通常時の回答状況に応じたメッセージ
            status: {
                initial: "まずはノーヒントで！",
                perfect: "全問ノーミスパーフェクト！",
                finished: "全問終了！",
                correctFirst: "一発正解！<br>『次の問題へ』を押そう。",
                correctFixed: "ナイス修正！<br>『次の問題へ』を押そう。",
                sendPrompt: "全問終了！<br>もう一回・・・[N]<br>戻る・・・[Backspace]",
                manualStep: "カッコを使って<br>係数をまとめてみよう！" 
            },
            // ③ ミスを重ねたときのアドバイス
            mistakes: {
                // 【ミス1回目】ノーマルモード時のヒント
                first: {
                    signWrong: "計算は合ってるよ！<br>符号（$+$ や $-$）が違うよ。<br>答えの符号をもう一度確認！",
                    calcWrong: "符号は合ってるよ！<br>数字の計算間違いがないか<br>もう一度確かめよう。",
                    charWrong: "符号も計算もバッチリ！<br>うしろの文字（$x$）を<br>忘れずにつけよう！", 
                    otherWrong: "何かが違うよ。<br>符号・数字・文字を<br>もう一度、丁寧に！"
                },
                
                // 【ミス2回目以降】ステップモード時のヒント
                stepMode: {
                    stepIntro: "2回間違えたので、<br>カッコでまとめた途中式<br>$(\\pm a \\pm b \\pm c)x$ を書こう！",
                    stepSuccess: "途中式バッチリ！<br>カッコの中を計算して<br>最後の答えを出そう！",
                    stepWrong: "途中式が違うよ！<br>$+(-2)$ や $-(-2)$ のように重ねず<br>$(\\pm a \\pm b \\pm c)x$ の形に整えよう！",
                    giveUp: "符号のまとめ方と<br>数字の計算をもう一度確認！<br>文字（$x$）も忘れずにね。"
                }
            },
            // ④ タイムアップ時のメッセージ
            timeout: {
                default: "時間切れ！<br>正負の数の計算を思い出して、<br>もう一度考えてみよう！",
                stepMode: "時間切れ！<br>カッコの中に数を入れて、<br>$(\\pm a \\pm b \\pm c)x$ を計算しよう！"
            }
        };

const FIXED_PROBLEMS = [
{html:'$4x - 8x + 5x$',ansStep:'(4-8+5)x',answer:'x',pattern:'q3'},
{html:'$-x + 6x - 5x$',ansStep:'(-1+6-5)x',answer:'0',pattern:'q4'},
{html:'$7x - (-2x) - 2x$',ansStep:'(7+2-2)x',answer:'7x',pattern:'q6'},
{html:'$2x - 4x + 4x$',ansStep:'(2-4+4)x',answer:'2x',pattern:'q3'},
{html:'$-x + 6x - 6x$',ansStep:'(-1+6-6)x',answer:'-x',pattern:'q4'},
{html:'$8x - 3x + 8x$',ansStep:'(8-3+8)x',answer:'13x',pattern:'q3'},
{html:'$3x + 7x + 3x$',ansStep:'(3+7+3)x',answer:'13x',pattern:'q1'},
{html:'$-3x + 5x - 4x$',ansStep:'(-3+5-4)x',answer:'-2x',pattern:'q4'},
{html:'$4x + (-4x) + 3x$',ansStep:'(4-4+3)x',answer:'3x',pattern:'q5'},
{html:'$9x - (-4x) - 7x$',ansStep:'(9+4-7)x',answer:'6x',pattern:'q6'},
{html:'$8x + 2x + 7x$',ansStep:'(8+2+7)x',answer:'17x',pattern:'q1'},
{html:'$x - 2x + 2x$',ansStep:'(1-2+2)x',answer:'x',pattern:'q3'},
{html:'$x + 9x + 5x$',ansStep:'(1+9+5)x',answer:'15x',pattern:'q1'},
{html:'$4x - (-7x) - 5x$',ansStep:'(4+7-5)x',answer:'6x',pattern:'q6'},
{html:'$-7x + 8x - 5x$',ansStep:'(-7+8-5)x',answer:'-4x',pattern:'q4'},
{html:'$9x + 3x + 2x$',ansStep:'(9+3+2)x',answer:'14x',pattern:'q1'},
{html:'$3x - (-4x) - 8x$',ansStep:'(3+4-8)x',answer:'-x',pattern:'q6'},
{html:'$9x + (-2x) + 5x$',ansStep:'(9-2+5)x',answer:'12x',pattern:'q5'},
{html:'$-4x + 4x - x$',ansStep:'(-4+4-1)x',answer:'-x',pattern:'q4'},
{html:'$2x + (-5x) + 7x$',ansStep:'(2-5+7)x',answer:'4x',pattern:'q5'},
{html:'$8x + 4x + x$',ansStep:'(8+4+1)x',answer:'13x',pattern:'q1'},
{html:'$x - 3x - 5x$',ansStep:'(1-3-5)x',answer:'-7x',pattern:'q2'},
{html:'$-6x + 9x - 3x$',ansStep:'(-6+9-3)x',answer:'0',pattern:'q4'},
{html:'$2x + 6x + 3x$',ansStep:'(2+6+3)x',answer:'11x',pattern:'q1'},
{html:'$8x - 6x - 9x$',ansStep:'(8-6-9)x',answer:'-7x',pattern:'q2'},
{html:'$3x - x + x$',ansStep:'(3-1+1)x',answer:'3x',pattern:'q3'},
{html:'$8x + 6x + 5x$',ansStep:'(8+6+5)x',answer:'19x',pattern:'q1'},
{html:'$-x + x - 2x$',ansStep:'(-1+1-2)x',answer:'-2x',pattern:'q4'},
{html:'$8x - 2x + 5x$',ansStep:'(8-2+5)x',answer:'11x',pattern:'q3'},
{html:'$6x - (-3x) - 2x$',ansStep:'(6+3-2)x',answer:'7x',pattern:'q6'},
{html:'$2x - 8x + 9x$',ansStep:'(2-8+9)x',answer:'3x',pattern:'q3'},
{html:'$6x + (-x) + 3x$',ansStep:'(6-1+3)x',answer:'8x',pattern:'q5'},
{html:'$6x - 6x + 2x$',ansStep:'(6-6+2)x',answer:'2x',pattern:'q3'},
{html:'$x + (-8x) + x$',ansStep:'(1-8+1)x',answer:'-6x',pattern:'q5'},
{html:'$7x - 7x + x$',ansStep:'(7-7+1)x',answer:'x',pattern:'q3'},
{html:'$2x - 2x - 2x$',ansStep:'(2-2-2)x',answer:'-2x',pattern:'q2'},
{html:'$6x - (-7x) - 8x$',ansStep:'(6+7-8)x',answer:'5x',pattern:'q6'},
{html:'$8x + (-8x) + 9x$',ansStep:'(8-8+9)x',answer:'9x',pattern:'q5'},
{html:'$2x - (-9x) - 9x$',ansStep:'(2+9-9)x',answer:'2x',pattern:'q6'},
{html:'$-x + 5x - 2x$',ansStep:'(-1+5-2)x',answer:'2x',pattern:'q4'},
{html:'$8x - x - 4x$',ansStep:'(8-1-4)x',answer:'3x',pattern:'q2'},
{html:'$2x - 8x + 8x$',ansStep:'(2-8+8)x',answer:'2x',pattern:'q3'},
{html:'$5x - x - 6x$',ansStep:'(5-1-6)x',answer:'-2x',pattern:'q2'},
{html:'$5x + 3x + 4x$',ansStep:'(5+3+4)x',answer:'12x',pattern:'q1'},
{html:'$9x + (-3x) + 6x$',ansStep:'(9-3+6)x',answer:'12x',pattern:'q5'},
{html:'$8x - 8x - 4x$',ansStep:'(8-8-4)x',answer:'-4x',pattern:'q2'},
{html:'$6x - (-7x) - 5x$',ansStep:'(6+7-5)x',answer:'8x',pattern:'q6'},
{html:'$4x - 7x - 4x$',ansStep:'(4-7-4)x',answer:'-7x',pattern:'q2'},
{html:'$6x - (-4x) - 3x$',ansStep:'(6+4-3)x',answer:'7x',pattern:'q6'},
{html:'$3x + (-8x) + 6x$',ansStep:'(3-8+6)x',answer:'x',pattern:'q5'},
{html:'$x + 2x + 5x$',ansStep:'(1+2+5)x',answer:'8x',pattern:'q1'},
{html:'$3x - 2x - 8x$',ansStep:'(3-2-8)x',answer:'-7x',pattern:'q2'},
{html:'$8x - (-5x) - 4x$',ansStep:'(8+5-4)x',answer:'9x',pattern:'q6'},
{html:'$7x - 7x + 9x$',ansStep:'(7-7+9)x',answer:'9x',pattern:'q3'},
{html:'$8x - (-6x) - 8x$',ansStep:'(8+6-8)x',answer:'6x',pattern:'q6'},
{html:'$6x - 2x - x$',ansStep:'(6-2-1)x',answer:'3x',pattern:'q2'},
{html:'$5x + x + 5x$',ansStep:'(5+1+5)x',answer:'11x',pattern:'q1'},
{html:'$6x + (-5x) + x$',ansStep:'(6-5+1)x',answer:'2x',pattern:'q5'},
{html:'$-3x + 7x - 8x$',ansStep:'(-3+7-8)x',answer:'-4x',pattern:'q4'},
{html:'$4x - x - 5x$',ansStep:'(4-1-5)x',answer:'-2x',pattern:'q2'},
{html:'$4x + 3x + x$',ansStep:'(4+3+1)x',answer:'8x',pattern:'q1'},
{html:'$2x - 8x + 2x$',ansStep:'(2-8+2)x',answer:'-4x',pattern:'q3'},
{html:'$9x - (-6x) - 2x$',ansStep:'(9+6-2)x',answer:'13x',pattern:'q6'},
{html:'$4x + (-4x) + 8x$',ansStep:'(4-4+8)x',answer:'8x',pattern:'q5'},
{html:'$5x + 3x + x$',ansStep:'(5+3+1)x',answer:'9x',pattern:'q1'},
{html:'$8x - 9x + x$',ansStep:'(8-9+1)x',answer:'0',pattern:'q3'},
{html:'$3x + 4x + 5x$',ansStep:'(3+4+5)x',answer:'12x',pattern:'q1'},
{html:'$6x - 9x - 9x$',ansStep:'(6-9-9)x',answer:'-12x',pattern:'q2'},
{html:'$9x + (-3x) + 7x$',ansStep:'(9-3+7)x',answer:'13x',pattern:'q5'},
{html:'$4x - 2x - 7x$',ansStep:'(4-2-7)x',answer:'-5x',pattern:'q2'},
{html:'$-7x + 3x - 8x$',ansStep:'(-7+3-8)x',answer:'-12x',pattern:'q4'},
{html:'$7x - 9x + 9x$',ansStep:'(7-9+9)x',answer:'7x',pattern:'q3'},
{html:'$6x - 8x - 6x$',ansStep:'(6-8-6)x',answer:'-8x',pattern:'q2'},
{html:'$4x + (-2x) + 2x$',ansStep:'(4-2+2)x',answer:'4x',pattern:'q5'},
{html:'$4x + 4x + 7x$',ansStep:'(4+4+7)x',answer:'15x',pattern:'q1'},
{html:'$2x + (-5x) + 9x$',ansStep:'(2-5+9)x',answer:'6x',pattern:'q5'},
{html:'$6x - 9x - 2x$',ansStep:'(6-9-2)x',answer:'-5x',pattern:'q2'},
{html:'$-x + 8x - 6x$',ansStep:'(-1+8-6)x',answer:'x',pattern:'q4'},
{html:'$9x - 7x - 5x$',ansStep:'(9-7-5)x',answer:'-3x',pattern:'q2'},
{html:'$-2x + 7x - x$',ansStep:'(-2+7-1)x',answer:'4x',pattern:'q4'},
{html:'$3x - (-9x) - 6x$',ansStep:'(3+9-6)x',answer:'6x',pattern:'q6'},
{html:'$3x + (-8x) + 3x$',ansStep:'(3-8+3)x',answer:'-2x',pattern:'q5'},
{html:'$-9x + 9x - 8x$',ansStep:'(-9+9-8)x',answer:'-8x',pattern:'q4'},
{html:'$8x - (-2x) - 4x$',ansStep:'(8+2-4)x',answer:'6x',pattern:'q6'},
{html:'$8x - 9x + 9x$',ansStep:'(8-9+9)x',answer:'8x',pattern:'q3'},
{html:'$-5x + 9x - 3x$',ansStep:'(-5+9-3)x',answer:'x',pattern:'q4'},
{html:'$9x - (-9x) - 9x$',ansStep:'(9+9-9)x',answer:'9x',pattern:'q6'},
{html:'$-5x + 5x - 7x$',ansStep:'(-5+5-7)x',answer:'-7x',pattern:'q4'},
{html:'$4x + 5x + 3x$',ansStep:'(4+5+3)x',answer:'12x',pattern:'q1'},
{html:'$9x + (-9x) + 5x$',ansStep:'(9-9+5)x',answer:'5x',pattern:'q5'},
{html:'$28x - 13x + 25x$',ansStep:'(28-13+25)x',answer:'40x',pattern:'q3'},
{html:'$12x - 32x - 15x$',ansStep:'(12-32-15)x',answer:'-35x',pattern:'q2'},
{html:'$12x + (-27x) + 24x$',ansStep:'(12-27+24)x',answer:'9x',pattern:'q5'},
{html:'$-23x + 22x - 18x$',ansStep:'(-23+22-18)x',answer:'-19x',pattern:'q4'},
{html:'$17x + (-25x) + 25x$',ansStep:'(17-25+25)x',answer:'17x',pattern:'q5'},
{html:'$14x + 20x + 23x$',ansStep:'(14+20+23)x',answer:'57x',pattern:'q1'},
{html:'$25x - (-26x) - 20x$',ansStep:'(25+26-20)x',answer:'31x',pattern:'q6'},
{html:'$13x - 16x + 23x$',ansStep:'(13-16+23)x',answer:'20x',pattern:'q3'},
{html:'$29x - 10x - 18x$',ansStep:'(29-10-18)x',answer:'x',pattern:'q2'},
{html:'$14x - (-32x) - 10x$',ansStep:'(14+32-10)x',answer:'36x',pattern:'q6'},
{html:'$49x + 26x + 55x$',ansStep:'(49+26+55)x',answer:'130x',pattern:'q1'},
{html:'$22x - 54x + 43x$',ansStep:'(22-54+43)x',answer:'11x',pattern:'q3'},
{html:'$66x + 37x + 11x$',ansStep:'(66+37+11)x',answer:'114x',pattern:'q1'},
{html:'$34x - 50x + 36x$',ansStep:'(34-50+36)x',answer:'20x',pattern:'q3'},
{html:'$62x - (-43x) - 49x$',ansStep:'(62+43-49)x',answer:'56x',pattern:'q6'},
{html:'$20x - 44x - 23x$',ansStep:'(20-44-23)x',answer:'-47x',pattern:'q2'},
{html:'$-65x + 50x - 44x$',ansStep:'(-65+50-44)x',answer:'-59x',pattern:'q4'},
{html:'$50x + (-23x) + 43x$',ansStep:'(50-23+43)x',answer:'70x',pattern:'q5'},
{html:'$23x - (-64x) - 44x$',ansStep:'(23+64-44)x',answer:'43x',pattern:'q6'},
{html:'$-49x + 47x - 64x$',ansStep:'(-49+47-64)x',answer:'-66x',pattern:'q4'},
{html:'$63x + 79x + 26x$',ansStep:'(63+79+26)x',answer:'168x',pattern:'q1'},
{html:'$35x - (-61x) - 90x$',ansStep:'(35+61-90)x',answer:'6x',pattern:'q6'},
{html:'$-97x + 12x - 22x$',ansStep:'(-97+12-22)x',answer:'-107x',pattern:'q4'},
{html:'$35x - 82x - 97x$',ansStep:'(35-82-97)x',answer:'-144x',pattern:'q2'},
{html:'$74x + 91x + 53x$',ansStep:'(74+91+53)x',answer:'218x',pattern:'q1'},
{html:'$74x + (-97x) + 34x$',ansStep:'(74-97+34)x',answer:'11x',pattern:'q5'},
{html:'$-19x + 71x - 23x$',ansStep:'(-19+71-23)x',answer:'29x',pattern:'q4'},
{html:'$13x - 14x - 80x$',ansStep:'(13-14-80)x',answer:'-81x',pattern:'q2'},
{html:'$88x + (-75x) + 82x$',ansStep:'(88-75+82)x',answer:'95x',pattern:'q5'},
{html:'$71x - 28x + 34x$',ansStep:'(71-28+34)x',answer:'77x',pattern:'q3'},
]

function generateQuizData() {
            const randInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

            const formatTerm = (coef) => {
                if (coef === 1) return "x";
                if (coef === -1) return "-x";
                return `${coef}x`;
            };

            // 6パターンをランダムに並び替え、そのうち1問だけ2桁(10〜99)にする
            const patterns = ['q1', 'q2', 'q3', 'q4', 'q5', 'q6'].sort(() => Math.random() - 0.5);
            const doubleDigitIndex = randInt(0, 5);

            let list = [];

            patterns.forEach((type, idx) => {
                const isDouble = (idx === doubleDigitIndex);
                const lo = isDouble ? 10 : 1;
                const hi = isDouble ? 99 : 9;

                let A, B, C, total, expr, ansStep;
                while (true) {
                    A = randInt(lo, hi);
                    B = randInt(lo, hi);
                    C = randInt(lo, hi);

                    switch (type) {
                        case 'q1':
                            total = A + B + C;
                            expr = `${formatTerm(A)} + ${formatTerm(B)} + ${formatTerm(C)}`;
                            ansStep = `(${A}+${B}+${C})x`;
                            break;
                        case 'q2':
                            total = A - B - C;
                            expr = `${formatTerm(A)} - ${formatTerm(B)} - ${formatTerm(C)}`;
                            ansStep = `(${A}-${B}-${C})x`;
                            break;
                        case 'q3':
                            total = A - B + C;
                            expr = `${formatTerm(A)} - ${formatTerm(B)} + ${formatTerm(C)}`;
                            ansStep = `(${A}-${B}+${C})x`;
                            break;
                        case 'q4':
                            total = -A + B - C;
                            expr = `${formatTerm(-A)} + ${formatTerm(B)} - ${formatTerm(C)}`;
                            ansStep = `(-${A}+${B}-${C})x`;
                            break;
                        case 'q5':
                            total = A - B + C;
                            expr = `${formatTerm(A)} + (${formatTerm(-B)}) + ${formatTerm(C)}`;
                            ansStep = `(${A}-${B}+${C})x`;
                            break;
                        case 'q6':
                            total = A + B - C;
                            expr = `${formatTerm(A)} - (${formatTerm(-B)}) - ${formatTerm(C)}`;
                            ansStep = `(${A}+${B}-${C})x`;
                            break;
                    }

                    // 1桁の場合のみ、答えが極端に大きくなりすぎないよう制御(-20〜20)
                    if (isDouble || (total >= -20 && total <= 20)) break;
                }

                let answer;
                if (total === 0) answer = "0";
                else if (total === 1) answer = "x";
                else if (total === -1) answer = "-x";
                else answer = `${total}x`;

                list.push({
                    html: `$$${expr}$$`,
                    ansStep: ansStep,
                    answer: answer
                });
            });

            return list;
        }

        /* ==========================================================================
           JS: ヒント文言・一括管理エリア（設定エリア）
           ========================================================================== */
        /* --- ヒント情報のマスターデータ --- */
