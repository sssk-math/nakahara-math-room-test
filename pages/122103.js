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
                    stepIntro: "2回間違えたので、<br>カッコでまとめた途中式<br>$(\\pm a \\pm b)x$ を書こう！",
                    stepSuccess: "途中式バッチリ！<br>カッコの中を計算して<br>最後の答えを出そう！",
                    stepWrong: "途中式が違うよ！<br>$+(-2)$ のように重ねず<br>$(\\pm a \\pm b)x$ の形に整えよう！",
                    giveUp: "符号のまとめ方と<br>数字の計算をもう一度確認！<br>文字（$x$）も忘れずにね。"
                }
            },
            // ④ タイムアップ時のメッセージ
            timeout: {
                default: "時間切れ！<br>正負の数の計算を思い出して、<br>もう一度考えてみよう！",
                stepMode: "時間切れ！<br>カッコの中に数を入れて、<br>$(\\pm a \\pm b)x$ を計算しよう！"
            }
        };

const FIXED_PROBLEMS = [
{html:'$-21x - 32x$',ansStep:'(-21-32)x',answer:'-53x',pattern:'sa_neg_pos'},
{html:'$-11x - (-26x)$',ansStep:'(-11-(-26))x',answer:'15x',pattern:'sa_neg_neg_pos'},
{html:'$11x - (-14x)$',ansStep:'(11-(-14))x',answer:'25x',pattern:'sa_pos_neg'},
{html:'$26x + (-16x)$',ansStep:'(26-16)x',answer:'10x',pattern:'wa_pos_neg_pos'},
{html:'$-17x + 28x$',ansStep:'(-17+28)x',answer:'11x',pattern:'wa_neg_pos_pos'},
{html:'$16x + 29x$',ansStep:'(16+29)x',answer:'45x',pattern:'wa_pos_pos'},
{html:'$-26x + 17x$',ansStep:'(-26+17)x',answer:'-9x',pattern:'wa_neg_pos_neg'},
{html:'$26x - 17x$',ansStep:'(26-17)x',answer:'9x',pattern:'sa_pos_pos_pos'},
{html:'$27x - 29x$',ansStep:'(27-29)x',answer:'-2x',pattern:'sa_pos_pos_neg'},
{html:'$25x + (-27x)$',ansStep:'(25-27)x',answer:'-2x',pattern:'wa_pos_neg_neg'},
{html:'$-24x - (-16x)$',ansStep:'(-24-(-16))x',answer:'-8x',pattern:'sa_neg_neg_neg'},
{html:'$-19x + (-22x)$',ansStep:'(-19-22)x',answer:'-41x',pattern:'wa_neg_neg'},
{html:'$29x - 21x$',ansStep:'(29-21)x',answer:'8x',pattern:'sa_pos_pos_pos'},
{html:'$33x + 22x$',ansStep:'(33+22)x',answer:'55x',pattern:'wa_pos_pos'},
{html:'$-24x + 33x$',ansStep:'(-24+33)x',answer:'9x',pattern:'wa_neg_pos_pos'},
{html:'$-23x + 22x$',ansStep:'(-23+22)x',answer:'-x',pattern:'wa_neg_pos_neg'},
{html:'$23x + (-31x)$',ansStep:'(23-31)x',answer:'-8x',pattern:'wa_pos_neg_neg'},
{html:'$-14x - (-24x)$',ansStep:'(-14-(-24))x',answer:'10x',pattern:'sa_neg_neg_pos'},
{html:'$-25x - (-10x)$',ansStep:'(-25-(-10))x',answer:'-15x',pattern:'sa_neg_neg_neg'},
{html:'$-14x - 32x$',ansStep:'(-14-32)x',answer:'-46x',pattern:'sa_neg_pos'},
{html:'$32x + (-15x)$',ansStep:'(32-15)x',answer:'17x',pattern:'wa_pos_neg_pos'},
{html:'$-16x + (-12x)$',ansStep:'(-16-12)x',answer:'-28x',pattern:'wa_neg_neg'},
{html:'$27x - 31x$',ansStep:'(27-31)x',answer:'-4x',pattern:'sa_pos_pos_neg'},
{html:'$24x - (-12x)$',ansStep:'(24-(-12))x',answer:'36x',pattern:'sa_pos_neg'},
{html:'$31x + (-32x)$',ansStep:'(31-32)x',answer:'-x',pattern:'wa_pos_neg_neg'},
{html:'$-28x + 20x$',ansStep:'(-28+20)x',answer:'-8x',pattern:'wa_neg_pos_neg'},
{html:'$14x - (-30x)$',ansStep:'(14-(-30))x',answer:'44x',pattern:'sa_pos_neg'},
{html:'$-11x - 20x$',ansStep:'(-11-20)x',answer:'-31x',pattern:'sa_neg_pos'},
{html:'$33x + (-24x)$',ansStep:'(33-24)x',answer:'9x',pattern:'wa_pos_neg_pos'},
{html:'$29x - 26x$',ansStep:'(29-26)x',answer:'3x',pattern:'sa_pos_pos_pos'},
{html:'$15x - 33x$',ansStep:'(15-33)x',answer:'-18x',pattern:'sa_pos_pos_neg'},
{html:'$-24x + (-33x)$',ansStep:'(-24-33)x',answer:'-57x',pattern:'wa_neg_neg'},
{html:'$26x + 31x$',ansStep:'(26+31)x',answer:'57x',pattern:'wa_pos_pos'},
{html:'$-14x - (-13x)$',ansStep:'(-14-(-13))x',answer:'-x',pattern:'sa_neg_neg_neg'},
{html:'$-18x + 20x$',ansStep:'(-18+20)x',answer:'2x',pattern:'wa_neg_pos_pos'},
{html:'$-16x - (-26x)$',ansStep:'(-16-(-26))x',answer:'10x',pattern:'sa_neg_neg_pos'},
{html:'$-39x + (-50x)$',ansStep:'(-39-50)x',answer:'-89x',pattern:'wa_neg_neg'},
{html:'$32x + (-34x)$',ansStep:'(32-34)x',answer:'-2x',pattern:'wa_pos_neg_neg'},
{html:'$-46x + 13x$',ansStep:'(-46+13)x',answer:'-33x',pattern:'wa_neg_pos_neg'},
{html:'$-44x - (-54x)$',ansStep:'(-44-(-54))x',answer:'10x',pattern:'sa_neg_neg_pos'},
{html:'$28x - 36x$',ansStep:'(28-36)x',answer:'-8x',pattern:'sa_pos_pos_neg'},
{html:'$-53x - 50x$',ansStep:'(-53-50)x',answer:'-103x',pattern:'sa_neg_pos'},
{html:'$-58x - (-34x)$',ansStep:'(-58-(-34))x',answer:'-24x',pattern:'sa_neg_neg_neg'},
{html:'$47x + 60x$',ansStep:'(47+60)x',answer:'107x',pattern:'wa_pos_pos'},
{html:'$64x + (-53x)$',ansStep:'(64-53)x',answer:'11x',pattern:'wa_pos_neg_pos'},
{html:'$-30x + 55x$',ansStep:'(-30+55)x',answer:'25x',pattern:'wa_neg_pos_pos'},
{html:'$61x - 60x$',ansStep:'(61-60)x',answer:'x',pattern:'sa_pos_pos_pos'},
{html:'$47x - (-56x)$',ansStep:'(47-(-56))x',answer:'103x',pattern:'sa_pos_neg'},
{html:'$-36x + 66x$',ansStep:'(-36+66)x',answer:'30x',pattern:'wa_neg_pos_pos'},
{html:'$47x - 59x$',ansStep:'(47-59)x',answer:'-12x',pattern:'sa_pos_pos_neg'},
{html:'$-46x - (-18x)$',ansStep:'(-46-(-18))x',answer:'-28x',pattern:'sa_neg_neg_neg'},
{html:'$-45x - 59x$',ansStep:'(-45-59)x',answer:'-104x',pattern:'sa_neg_pos'},
{html:'$-28x + (-45x)$',ansStep:'(-28-45)x',answer:'-73x',pattern:'wa_neg_neg'},
{html:'$10x - (-62x)$',ansStep:'(10-(-62))x',answer:'72x',pattern:'sa_pos_neg'},
{html:'$33x + 58x$',ansStep:'(33+58)x',answer:'91x',pattern:'wa_pos_pos'},
{html:'$-66x + 58x$',ansStep:'(-66+58)x',answer:'-8x',pattern:'wa_neg_pos_neg'},
{html:'$59x + (-22x)$',ansStep:'(59-22)x',answer:'37x',pattern:'wa_pos_neg_pos'},
{html:'$61x - 39x$',ansStep:'(61-39)x',answer:'22x',pattern:'sa_pos_pos_pos'},
{html:'$-50x - (-61x)$',ansStep:'(-50-(-61))x',answer:'11x',pattern:'sa_neg_neg_pos'},
{html:'$35x + (-45x)$',ansStep:'(35-45)x',answer:'-10x',pattern:'wa_pos_neg_neg'},
{html:'$23x + 43x$',ansStep:'(23+43)x',answer:'66x',pattern:'wa_pos_pos'},
{html:'$34x - 22x$',ansStep:'(34-22)x',answer:'12x',pattern:'sa_pos_pos_pos'},
{html:'$36x + (-50x)$',ansStep:'(36-50)x',answer:'-14x',pattern:'wa_pos_neg_neg'},
{html:'$-16x + (-53x)$',ansStep:'(-16-53)x',answer:'-69x',pattern:'wa_neg_neg'},
{html:'$64x + (-50x)$',ansStep:'(64-50)x',answer:'14x',pattern:'wa_pos_neg_pos'},
{html:'$-16x + 61x$',ansStep:'(-16+61)x',answer:'45x',pattern:'wa_neg_pos_pos'},
{html:'$-59x - (-50x)$',ansStep:'(-59-(-50))x',answer:'-9x',pattern:'sa_neg_neg_neg'},
{html:'$63x - (-41x)$',ansStep:'(63-(-41))x',answer:'104x',pattern:'sa_pos_neg'},
{html:'$-35x + 21x$',ansStep:'(-35+21)x',answer:'-14x',pattern:'wa_neg_pos_neg'},
{html:'$35x - 45x$',ansStep:'(35-45)x',answer:'-10x',pattern:'sa_pos_pos_neg'},
{html:'$-54x - 50x$',ansStep:'(-54-50)x',answer:'-104x',pattern:'sa_neg_pos'},
{html:'$-51x - (-61x)$',ansStep:'(-51-(-61))x',answer:'10x',pattern:'sa_neg_neg_pos'},
{html:'$80x - (-96x)$',ansStep:'(80-(-96))x',answer:'176x',pattern:'sa_pos_neg'},
{html:'$-76x + 68x$',ansStep:'(-76+68)x',answer:'-8x',pattern:'wa_neg_pos_neg'},
{html:'$-70x - (-15x)$',ansStep:'(-70-(-15))x',answer:'-55x',pattern:'sa_neg_neg_neg'},
{html:'$-92x - 55x$',ansStep:'(-92-55)x',answer:'-147x',pattern:'sa_neg_pos'},
{html:'$74x - 28x$',ansStep:'(74-28)x',answer:'46x',pattern:'sa_pos_pos_pos'},
{html:'$-19x + (-84x)$',ansStep:'(-19-84)x',answer:'-103x',pattern:'wa_neg_neg'},
{html:'$78x + 82x$',ansStep:'(78+82)x',answer:'160x',pattern:'wa_pos_pos'},
{html:'$17x + (-93x)$',ansStep:'(17-93)x',answer:'-76x',pattern:'wa_pos_neg_neg'},
{html:'$69x + (-57x)$',ansStep:'(69-57)x',answer:'12x',pattern:'wa_pos_neg_pos'},
{html:'$-77x - (-89x)$',ansStep:'(-77-(-89))x',answer:'12x',pattern:'sa_neg_neg_pos'},
{html:'$-65x + 76x$',ansStep:'(-65+76)x',answer:'11x',pattern:'wa_neg_pos_pos'},
{html:'$43x - 76x$',ansStep:'(43-76)x',answer:'-33x',pattern:'sa_pos_pos_neg'},
{html:'$68x - (-14x)$',ansStep:'(68-(-14))x',answer:'82x',pattern:'sa_pos_neg'},
{html:'$72x + (-66x)$',ansStep:'(72-66)x',answer:'6x',pattern:'wa_pos_neg_pos'},
{html:'$-30x + (-84x)$',ansStep:'(-30-84)x',answer:'-114x',pattern:'wa_neg_neg'},
{html:'$-22x + 94x$',ansStep:'(-22+94)x',answer:'72x',pattern:'wa_neg_pos_pos'},
{html:'$-97x - (-55x)$',ansStep:'(-97-(-55))x',answer:'-42x',pattern:'sa_neg_neg_neg'},
{html:'$72x + 70x$',ansStep:'(72+70)x',answer:'142x',pattern:'wa_pos_pos'},
{html:'$-71x - (-90x)$',ansStep:'(-71-(-90))x',answer:'19x',pattern:'sa_neg_neg_pos'},
{html:'$-95x + 64x$',ansStep:'(-95+64)x',answer:'-31x',pattern:'wa_neg_pos_neg'},
{html:'$74x - 51x$',ansStep:'(74-51)x',answer:'23x',pattern:'sa_pos_pos_pos'},
{html:'$-69x - 84x$',ansStep:'(-69-84)x',answer:'-153x',pattern:'sa_neg_pos'},
{html:'$39x - 97x$',ansStep:'(39-97)x',answer:'-58x',pattern:'sa_pos_pos_neg'},
{html:'$24x + (-75x)$',ansStep:'(24-75)x',answer:'-51x',pattern:'wa_pos_neg_neg'},
{html:'$-87x - (-38x)$',ansStep:'(-87-(-38))x',answer:'-49x',pattern:'sa_neg_neg_neg'},
{html:'$80x - 48x$',ansStep:'(80-48)x',answer:'32x',pattern:'sa_pos_pos_pos'},
{html:'$73x - 86x$',ansStep:'(73-86)x',answer:'-13x',pattern:'sa_pos_pos_neg'},
{html:'$92x - (-57x)$',ansStep:'(92-(-57))x',answer:'149x',pattern:'sa_pos_neg'},
{html:'$-86x + (-97x)$',ansStep:'(-86-97)x',answer:'-183x',pattern:'wa_neg_neg'},
{html:'$-22x - (-97x)$',ansStep:'(-22-(-97))x',answer:'75x',pattern:'sa_neg_neg_pos'},
{html:'$29x + (-72x)$',ansStep:'(29-72)x',answer:'-43x',pattern:'wa_pos_neg_neg'},
{html:'$-87x + 73x$',ansStep:'(-87+73)x',answer:'-14x',pattern:'wa_neg_pos_neg'},
{html:'$-96x + 99x$',ansStep:'(-96+99)x',answer:'3x',pattern:'wa_neg_pos_pos'},
{html:'$-71x - 87x$',ansStep:'(-71-87)x',answer:'-158x',pattern:'sa_neg_pos'},
{html:'$83x + (-18x)$',ansStep:'(83-18)x',answer:'65x',pattern:'wa_pos_neg_pos'},
{html:'$69x + 44x$',ansStep:'(69+44)x',answer:'113x',pattern:'wa_pos_pos'}
]

function generateQuizData() {
            const randInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

            const formatTerm = (coef) => {
                if (coef === 1) return "x";
                if (coef === -1) return "-x";
                return `${coef}x`;
            };

            // 1. 和6パターン・差6パターンから、それぞれ3パターンずつランダムに選び、
            //    合計6パターンをシャッフルして出題順にする
            const waPatterns = ['wa_pos_pos', 'wa_pos_neg_pos', 'wa_pos_neg_neg', 'wa_neg_pos_pos', 'wa_neg_pos_neg', 'wa_neg_neg'];
            const saPatterns = ['sa_pos_pos_pos', 'sa_pos_pos_neg', 'sa_pos_neg', 'sa_neg_pos', 'sa_neg_neg_pos', 'sa_neg_neg_neg'];
            const pickThree = (arr) => arr.slice().sort(() => Math.random() - 0.5).slice(0, 3);
            const patterns = [...pickThree(waPatterns), ...pickThree(saPatterns)].sort(() => Math.random() - 0.5);

            // 2. 6問を「10〜33」「10〜66」「10〜99」の範囲に2問ずつ割り当てる
            const ranges = [[10, 33], [10, 33], [10, 66], [10, 66], [10, 99], [10, 99]];

            let list = [];

            patterns.forEach((type, i) => {
                const [lo, hi] = ranges[i];
                let A = 0, B = 0;
                const isWa = type.startsWith('wa_');

                // 3. 各パターンに応じた A, B の生成（2桁・答えが 0 にならない範囲設定）
                switch (type) {
                    // --- 和（A + B）---
                    case 'wa_pos_pos':
                        A = randInt(lo, hi);
                        B = randInt(lo, hi);
                        break;
                    case 'wa_pos_neg_pos': // A > 0, B < 0 (A + B > 0)
                        A = randInt(lo + 1, hi);
                        B = -randInt(lo, A - 1);
                        break;
                    case 'wa_pos_neg_neg': // A > 0, B < 0 (A + B < 0)
                        A = randInt(lo, hi - 1);
                        B = -randInt(A + 1, hi);
                        break;
                    case 'wa_neg_pos_pos': // A < 0, B > 0 (A + B > 0)
                        A = -randInt(lo, hi - 1);
                        B = randInt(Math.abs(A) + 1, hi);
                        break;
                    case 'wa_neg_pos_neg': // A < 0, B > 0 (A + B < 0)
                        A = -randInt(lo + 1, hi);
                        B = randInt(lo, Math.abs(A) - 1);
                        break;
                    case 'wa_neg_neg':
                        A = -randInt(lo, hi);
                        B = -randInt(lo, hi);
                        break;
                    // --- 差（A − B）---
                    case 'sa_pos_pos_pos': // A > 0, B > 0 (A > B)
                        A = randInt(lo + 1, hi);
                        B = randInt(lo, A - 1);
                        break;
                    case 'sa_pos_pos_neg': // A > 0, B > 0 (A < B)
                        A = randInt(lo, hi - 1);
                        B = randInt(A + 1, hi);
                        break;
                    case 'sa_pos_neg': // A > 0, B < 0
                        A = randInt(lo, hi);
                        B = -randInt(lo, hi);
                        break;
                    case 'sa_neg_pos': // A < 0, B > 0
                        A = -randInt(lo, hi);
                        B = randInt(lo, hi);
                        break;
                    case 'sa_neg_neg_pos': { // A < 0, B < 0 (|A| < |B|)
                        const a = randInt(lo, hi - 1);
                        const b = randInt(a + 1, hi);
                        A = -a; B = -b;
                        break;
                    }
                    case 'sa_neg_neg_neg': { // A < 0, B < 0 (|A| > |B|)
                        const a = randInt(lo + 1, hi);
                        const b = randInt(lo, a - 1);
                        A = -a; B = -b;
                        break;
                    }
                }

                // 4. 数式文字列の作成
                // 前の数 (A) は常にカッコなし / 後ろの数 (B) は負のみカッコあり
                const termA = formatTerm(A);
                const termB = formatTerm(B);
                let html, ansStep, answer;

                if (isWa) {
                    const bStr = B > 0 ? `+ ${termB}` : `+ (${termB})`;
                    html = `$${termA} ${bStr}$`;
                    ansStep = `(${A}${B > 0 ? '+' : ''}${B})x`;
                    answer = formatTerm(A + B);
                } else {
                    const bStr = B >= 0 ? `- ${termB}` : `- (${termB})`;
                    html = `$${termA} ${bStr}$`;
                    const bStepPart = B < 0 ? `(${B})` : `${B}`;
                    ansStep = `(${A}-${bStepPart})x`;
                    answer = formatTerm(A - B);
                }

                list.push({
                    html: html,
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
