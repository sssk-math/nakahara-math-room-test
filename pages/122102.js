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
{html:'$8x - (-2x)$',ansStep:'(8+2)x',answer:'10x',pattern:'pos_neg_pos'},
{html:'$-6x - x$',ansStep:'(-6-1)x',answer:'-7x',pattern:'neg_pos_neg'},
{html:'$5x - 4x$',ansStep:'(5-4)x',answer:'x',pattern:'pos_pos_pos'},
{html:'$4x - 7x$',ansStep:'(4-7)x',answer:'-3x',pattern:'pos_pos_neg'},
{html:'$-6x - (-9x)$',ansStep:'(-6+9)x',answer:'3x',pattern:'neg_neg_pos'},
{html:'$-6x - (-2x)$',ansStep:'(-6+2)x',answer:'-4x',pattern:'neg_neg_neg'},
{html:'$x - (-7x)$',ansStep:'(1+7)x',answer:'8x',pattern:'pos_neg_pos'},
{html:'$-x - 7x$',ansStep:'(-1-7)x',answer:'-8x',pattern:'neg_pos_neg'},
{html:'$6x - (-9x)$',ansStep:'(6+9)x',answer:'15x',pattern:'pos_neg_pos'},
{html:'$-2x - x$',ansStep:'(-2-1)x',answer:'-3x',pattern:'neg_pos_neg'},
{html:'$6x - 3x$',ansStep:'(6-3)x',answer:'3x',pattern:'pos_pos_pos'},
{html:'$3x - 9x$',ansStep:'(3-9)x',answer:'-6x',pattern:'pos_pos_neg'},
{html:'$-x - (-7x)$',ansStep:'(-1+7)x',answer:'6x',pattern:'neg_neg_pos'},
{html:'$2x - (-3x)$',ansStep:'(2+3)x',answer:'5x',pattern:'pos_neg_pos'},
{html:'$-5x - 2x$',ansStep:'(-5-2)x',answer:'-7x',pattern:'neg_pos_neg'},
{html:'$-8x - (-4x)$',ansStep:'(-8+4)x',answer:'-4x',pattern:'neg_neg_neg'},
{html:'$9x - (-5x)$',ansStep:'(9+5)x',answer:'14x',pattern:'pos_neg_pos'},
{html:'$-7x - x$',ansStep:'(-7-1)x',answer:'-8x',pattern:'neg_pos_neg'},
{html:'$4x - 3x$',ansStep:'(4-3)x',answer:'x',pattern:'pos_pos_pos'},
{html:'$x - 7x$',ansStep:'(1-7)x',answer:'-6x',pattern:'pos_pos_neg'},
{html:'$9x - (-9x)$',ansStep:'(9+9)x',answer:'18x',pattern:'pos_neg_pos'},
{html:'$-5x - 4x$',ansStep:'(-5-4)x',answer:'-9x',pattern:'neg_pos_neg'},
{html:'$-x - (-6x)$',ansStep:'(-1+6)x',answer:'5x',pattern:'neg_neg_pos'},
{html:'$-8x - (-6x)$',ansStep:'(-8+6)x',answer:'-2x',pattern:'neg_neg_neg'},
{html:'$7x - (-4x)$',ansStep:'(7+4)x',answer:'11x',pattern:'pos_neg_pos'},
{html:'$-6x - 4x$',ansStep:'(-6-4)x',answer:'-10x',pattern:'neg_pos_neg'},
{html:'$8x - 7x$',ansStep:'(8-7)x',answer:'x',pattern:'pos_pos_pos'},
{html:'$9x - (-7x)$',ansStep:'(9+7)x',answer:'16x',pattern:'pos_neg_pos'},
{html:'$-8x - 3x$',ansStep:'(-8-3)x',answer:'-11x',pattern:'neg_pos_neg'},
{html:'$6x - 8x$',ansStep:'(6-8)x',answer:'-2x',pattern:'pos_pos_neg'},
{html:'$-x - (-2x)$',ansStep:'(-1+2)x',answer:'x',pattern:'neg_neg_pos'},
{html:'$-7x - (-6x)$',ansStep:'(-7+6)x',answer:'-x',pattern:'neg_neg_neg'},
{html:'$7x - (-x)$',ansStep:'(7+1)x',answer:'8x',pattern:'pos_neg_pos'},
{html:'$-7x - 5x$',ansStep:'(-7-5)x',answer:'-12x',pattern:'neg_pos_neg'},
{html:'$5x - (-4x)$',ansStep:'(5+4)x',answer:'9x',pattern:'pos_neg_pos'},
{html:'$-5x - 9x$',ansStep:'(-5-9)x',answer:'-14x',pattern:'neg_pos_neg'},
{html:'$9x - 5x$',ansStep:'(9-5)x',answer:'4x',pattern:'pos_pos_pos'},
{html:'$2x - 5x$',ansStep:'(2-5)x',answer:'-3x',pattern:'pos_pos_neg'},
{html:'$-3x - (-7x)$',ansStep:'(-3+7)x',answer:'4x',pattern:'neg_neg_pos'},
{html:'$-5x - (-2x)$',ansStep:'(-5+2)x',answer:'-3x',pattern:'neg_neg_neg'},
{html:'$8x - (-4x)$',ansStep:'(8+4)x',answer:'12x',pattern:'pos_neg_pos'},
{html:'$-x - 2x$',ansStep:'(-1-2)x',answer:'-3x',pattern:'neg_pos_neg'},
{html:'$2x - (-2x)$',ansStep:'(2+2)x',answer:'4x',pattern:'pos_neg_pos'},
{html:'$-3x - 9x$',ansStep:'(-3-9)x',answer:'-12x',pattern:'neg_pos_neg'},
{html:'$7x - 5x$',ansStep:'(7-5)x',answer:'2x',pattern:'pos_pos_pos'},
{html:'$x - 9x$',ansStep:'(1-9)x',answer:'-8x',pattern:'pos_pos_neg'},
{html:'$-3x - (-6x)$',ansStep:'(-3+6)x',answer:'3x',pattern:'neg_neg_pos'},
{html:'$x - (-x)$',ansStep:'(1+1)x',answer:'2x',pattern:'pos_neg_pos'},
{html:'$-4x - 3x$',ansStep:'(-4-3)x',answer:'-7x',pattern:'neg_pos_neg'},
{html:'$-7x - (-4x)$',ansStep:'(-7+4)x',answer:'-3x',pattern:'neg_neg_neg'},
{html:'$3x - (-5x)$',ansStep:'(3+5)x',answer:'8x',pattern:'pos_neg_pos'},
{html:'$-9x - 7x$',ansStep:'(-9-7)x',answer:'-16x',pattern:'neg_pos_neg'},
{html:'$9x - 3x$',ansStep:'(9-3)x',answer:'6x',pattern:'pos_pos_pos'},
{html:'$x - 8x$',ansStep:'(1-8)x',answer:'-7x',pattern:'pos_pos_neg'},
{html:'$5x - (-7x)$',ansStep:'(5+7)x',answer:'12x',pattern:'pos_neg_pos'},
{html:'$-2x - 3x$',ansStep:'(-2-3)x',answer:'-5x',pattern:'neg_pos_neg'},
{html:'$-3x - (-5x)$',ansStep:'(-3+5)x',answer:'2x',pattern:'neg_neg_pos'},
{html:'$-8x - (-3x)$',ansStep:'(-8+3)x',answer:'-5x',pattern:'neg_neg_neg'},
{html:'$4x - (-7x)$',ansStep:'(4+7)x',answer:'11x',pattern:'pos_neg_pos'},
{html:'$-6x - 5x$',ansStep:'(-6-5)x',answer:'-11x',pattern:'neg_pos_neg'},
{html:'$8x - 5x$',ansStep:'(8-5)x',answer:'3x',pattern:'pos_pos_pos'},
{html:'$5x - (-5x)$',ansStep:'(5+5)x',answer:'10x',pattern:'pos_neg_pos'},
{html:'$-3x - 4x$',ansStep:'(-3-4)x',answer:'-7x',pattern:'neg_pos_neg'},
{html:'$3x - 7x$',ansStep:'(3-7)x',answer:'-4x',pattern:'pos_pos_neg'},
{html:'$-2x - (-4x)$',ansStep:'(-2+4)x',answer:'2x',pattern:'neg_neg_pos'},
{html:'$-6x - (-x)$',ansStep:'(-6+1)x',answer:'-5x',pattern:'neg_neg_neg'},
{html:'$3x - (-x)$',ansStep:'(3+1)x',answer:'4x',pattern:'pos_neg_pos'},
{html:'$-8x - 8x$',ansStep:'(-8-8)x',answer:'-16x',pattern:'neg_pos_neg'},
{html:'$2x - (-4x)$',ansStep:'(2+4)x',answer:'6x',pattern:'pos_neg_pos'},
{html:'$-3x - 7x$',ansStep:'(-3-7)x',answer:'-10x',pattern:'neg_pos_neg'},
{html:'$8x - 2x$',ansStep:'(8-2)x',answer:'6x',pattern:'pos_pos_pos'},
{html:'$x - 6x$',ansStep:'(1-6)x',answer:'-5x',pattern:'pos_pos_neg'},
{html:'$-x - (-8x)$',ansStep:'(-1+8)x',answer:'7x',pattern:'neg_neg_pos'},
{html:'$-7x - (-5x)$',ansStep:'(-7+5)x',answer:'-2x',pattern:'neg_neg_neg'},
{html:'$4x - (-4x)$',ansStep:'(4+4)x',answer:'8x',pattern:'pos_neg_pos'},
{html:'$-2x - 9x$',ansStep:'(-2-9)x',answer:'-11x',pattern:'neg_pos_neg'},
{html:'$3x - (-2x)$',ansStep:'(3+2)x',answer:'5x',pattern:'pos_neg_pos'},
{html:'$-3x - x$',ansStep:'(-3-1)x',answer:'-4x',pattern:'neg_pos_neg'},
{html:'$8x - 6x$',ansStep:'(8-6)x',answer:'2x',pattern:'pos_pos_pos'},
{html:'$6x - 9x$',ansStep:'(6-9)x',answer:'-3x',pattern:'pos_pos_neg'},
{html:'$-x - (-4x)$',ansStep:'(-1+4)x',answer:'3x',pattern:'neg_neg_pos'},
{html:'$7x - (-7x)$',ansStep:'(7+7)x',answer:'14x',pattern:'pos_neg_pos'},
{html:'$-8x - 6x$',ansStep:'(-8-6)x',answer:'-14x',pattern:'neg_pos_neg'},
{html:'$-7x - (-3x)$',ansStep:'(-7+3)x',answer:'-4x',pattern:'neg_neg_neg'},
{html:'$9x - (-2x)$',ansStep:'(9+2)x',answer:'11x',pattern:'pos_neg_pos'},
{html:'$-8x - 4x$',ansStep:'(-8-4)x',answer:'-12x',pattern:'neg_pos_neg'},
{html:'$9x - 4x$',ansStep:'(9-4)x',answer:'5x',pattern:'pos_pos_pos'},
{html:'$x - 2x$',ansStep:'(1-2)x',answer:'-x',pattern:'pos_pos_neg'},
{html:'$x - (-6x)$',ansStep:'(1+6)x',answer:'7x',pattern:'pos_neg_pos'},
{html:'$-9x - 3x$',ansStep:'(-9-3)x',answer:'-12x',pattern:'neg_pos_neg'},
{html:'$-x - (-9x)$',ansStep:'(-1+9)x',answer:'8x',pattern:'neg_neg_pos'},
{html:'$-8x - (-x)$',ansStep:'(-8+1)x',answer:'-7x',pattern:'neg_neg_neg'},
{html:'$7x - (-9x)$',ansStep:'(7+9)x',answer:'16x',pattern:'pos_neg_pos'},
{html:'$-4x - 6x$',ansStep:'(-4-6)x',answer:'-10x',pattern:'neg_pos_neg'},
{html:'$6x - x$',ansStep:'(6-1)x',answer:'5x',pattern:'pos_pos_pos'},
{html:'$7x - (-3x)$',ansStep:'(7+3)x',answer:'10x',pattern:'pos_neg_pos'},
{html:'$-x - 8x$',ansStep:'(-1-8)x',answer:'-9x',pattern:'neg_pos_neg'},
{html:'$4x - 6x$',ansStep:'(4-6)x',answer:'-2x',pattern:'pos_pos_neg'},
{html:'$-2x - (-3x)$',ansStep:'(-2+3)x',answer:'x',pattern:'neg_neg_pos'},
{html:'$-7x - (-2x)$',ansStep:'(-7+2)x',answer:'-5x',pattern:'neg_neg_neg'},
{html:'$x - (-4x)$',ansStep:'(1+4)x',answer:'5x',pattern:'pos_neg_pos'},
{html:'$-7x - 2x$',ansStep:'(-7-2)x',answer:'-9x',pattern:'neg_pos_neg'},
{html:'$5x - (-3x)$',ansStep:'(5+3)x',answer:'8x',pattern:'pos_neg_pos'},
{html:'$-5x - 8x$',ansStep:'(-5-8)x',answer:'-13x',pattern:'neg_pos_neg'},
{html:'$6x - 2x$',ansStep:'(6-2)x',answer:'4x',pattern:'pos_pos_pos'},
{html:'$3x - 4x$',ansStep:'(3-4)x',answer:'-x',pattern:'pos_pos_neg'},
{html:'$-4x - (-8x)$',ansStep:'(-4+8)x',answer:'4x',pattern:'neg_neg_pos'},
{html:'$-4x - (-2x)$',ansStep:'(-4+2)x',answer:'-2x',pattern:'neg_neg_neg'},
{html:'$x - (-2x)$',ansStep:'(1+2)x',answer:'3x',pattern:'pos_neg_pos'},
{html:'$-5x - 5x$',ansStep:'(-5-5)x',answer:'-10x',pattern:'neg_pos_neg'},
{html:'$3x - (-7x)$',ansStep:'(3+7)x',answer:'10x',pattern:'pos_neg_pos'},
{html:'$-4x - 2x$',ansStep:'(-4-2)x',answer:'-6x',pattern:'neg_pos_neg'},
{html:'$9x - x$',ansStep:'(9-1)x',answer:'8x',pattern:'pos_pos_pos'},
{html:'$4x - 8x$',ansStep:'(4-8)x',answer:'-4x',pattern:'pos_pos_neg'},
{html:'$-4x - (-7x)$',ansStep:'(-4+7)x',answer:'3x',pattern:'neg_neg_pos'},
{html:'$7x - (-8x)$',ansStep:'(7+8)x',answer:'15x',pattern:'pos_neg_pos'},
{html:'$-8x - x$',ansStep:'(-8-1)x',answer:'-9x',pattern:'neg_pos_neg'},
{html:'$-9x - (-8x)$',ansStep:'(-9+8)x',answer:'-x',pattern:'neg_neg_neg'},
{html:'$6x - (-5x)$',ansStep:'(6+5)x',answer:'11x',pattern:'pos_neg_pos'},
{html:'$-7x - 8x$',ansStep:'(-7-8)x',answer:'-15x',pattern:'neg_pos_neg'},
{html:'$5x - 3x$',ansStep:'(5-3)x',answer:'2x',pattern:'pos_pos_pos'},
{html:'$3x - 5x$',ansStep:'(3-5)x',answer:'-2x',pattern:'pos_pos_neg'},
{html:'$4x - (-6x)$',ansStep:'(4+6)x',answer:'10x',pattern:'pos_neg_pos'},
{html:'$-9x - 2x$',ansStep:'(-9-2)x',answer:'-11x',pattern:'neg_pos_neg'},
{html:'$-7x - (-9x)$',ansStep:'(-7+9)x',answer:'2x',pattern:'neg_neg_pos'},
{html:'$-3x - (-2x)$',ansStep:'(-3+2)x',answer:'-x',pattern:'neg_neg_neg'},
{html:'$5x - (-8x)$',ansStep:'(5+8)x',answer:'13x',pattern:'pos_neg_pos'},
{html:'$-7x - 4x$',ansStep:'(-7-4)x',answer:'-11x',pattern:'neg_pos_neg'},
{html:'$7x - 6x$',ansStep:'(7-6)x',answer:'x',pattern:'pos_pos_pos'},
{html:'$2x - (-6x)$',ansStep:'(2+6)x',answer:'8x',pattern:'pos_neg_pos'},
{html:'$-2x - 4x$',ansStep:'(-2-4)x',answer:'-6x',pattern:'neg_pos_neg'},
{html:'$4x - 9x$',ansStep:'(4-9)x',answer:'-5x',pattern:'pos_pos_neg'},
{html:'$-3x - (-8x)$',ansStep:'(-3+8)x',answer:'5x',pattern:'neg_neg_pos'},
{html:'$-8x - (-7x)$',ansStep:'(-8+7)x',answer:'-x',pattern:'neg_neg_neg'},
{html:'$3x - (-6x)$',ansStep:'(3+6)x',answer:'9x',pattern:'pos_neg_pos'},
{html:'$-8x - 9x$',ansStep:'(-8-9)x',answer:'-17x',pattern:'neg_pos_neg'},
{html:'$9x - (-x)$',ansStep:'(9+1)x',answer:'10x',pattern:'pos_neg_pos'},
{html:'$-9x - 5x$',ansStep:'(-9-5)x',answer:'-14x',pattern:'neg_pos_neg'},
{html:'$7x - 2x$',ansStep:'(7-2)x',answer:'5x',pattern:'pos_pos_pos'},
{html:'$7x - 8x$',ansStep:'(7-8)x',answer:'-x',pattern:'pos_pos_neg'},
{html:'$-2x - (-5x)$',ansStep:'(-2+5)x',answer:'3x',pattern:'neg_neg_pos'},
{html:'$-9x - (-2x)$',ansStep:'(-9+2)x',answer:'-7x',pattern:'neg_neg_neg'},
{html:'$4x - (-x)$',ansStep:'(4+1)x',answer:'5x',pattern:'pos_neg_pos'},
{html:'$-4x - x$',ansStep:'(-4-1)x',answer:'-5x',pattern:'neg_pos_neg'},
{html:'$5x - (-2x)$',ansStep:'(5+2)x',answer:'7x',pattern:'pos_neg_pos'},
{html:'$-9x - 4x$',ansStep:'(-9-4)x',answer:'-13x',pattern:'neg_pos_neg'},
{html:'$9x - 8x$',ansStep:'(9-8)x',answer:'x',pattern:'pos_pos_pos'},
{html:'$5x - 9x$',ansStep:'(5-9)x',answer:'-4x',pattern:'pos_pos_neg'},
{html:'$-6x - (-8x)$',ansStep:'(-6+8)x',answer:'2x',pattern:'neg_neg_pos'},
{html:'$5x - (-9x)$',ansStep:'(5+9)x',answer:'14x',pattern:'pos_neg_pos'},
{html:'$-9x - 9x$',ansStep:'(-9-9)x',answer:'-18x',pattern:'neg_pos_neg'},
{html:'$-5x - (-4x)$',ansStep:'(-5+4)x',answer:'-x',pattern:'neg_neg_neg'},
{html:'$8x - (-5x)$',ansStep:'(8+5)x',answer:'13x',pattern:'pos_neg_pos'},
{html:'$-2x - 8x$',ansStep:'(-2-8)x',answer:'-10x',pattern:'neg_pos_neg'},
{html:'$5x - x$',ansStep:'(5-1)x',answer:'4x',pattern:'pos_pos_pos'},
{html:'$5x - 8x$',ansStep:'(5-8)x',answer:'-3x',pattern:'pos_pos_neg'},
{html:'$4x - (-9x)$',ansStep:'(4+9)x',answer:'13x',pattern:'pos_neg_pos'},
{html:'$-2x - 2x$',ansStep:'(-2-2)x',answer:'-4x',pattern:'neg_pos_neg'},
{html:'$-4x - (-6x)$',ansStep:'(-4+6)x',answer:'2x',pattern:'neg_neg_pos'},
{html:'$-6x - (-5x)$',ansStep:'(-6+5)x',answer:'-x',pattern:'neg_neg_neg'},
{html:'$2x - (-7x)$',ansStep:'(2+7)x',answer:'9x',pattern:'pos_neg_pos'},
{html:'$-4x - 9x$',ansStep:'(-4-9)x',answer:'-13x',pattern:'neg_pos_neg'},
{html:'$8x - 4x$',ansStep:'(8-4)x',answer:'4x',pattern:'pos_pos_pos'},
{html:'$x - (-9x)$',ansStep:'(1+9)x',answer:'10x',pattern:'pos_neg_pos'},
{html:'$-4x - 4x$',ansStep:'(-4-4)x',answer:'-8x',pattern:'neg_pos_neg'},
{html:'$5x - 7x$',ansStep:'(5-7)x',answer:'-2x',pattern:'pos_pos_neg'},
{html:'$-5x - (-9x)$',ansStep:'(-5+9)x',answer:'4x',pattern:'neg_neg_pos'},
{html:'$-5x - (-3x)$',ansStep:'(-5+3)x',answer:'-2x',pattern:'neg_neg_neg'},
{html:'$2x - (-8x)$',ansStep:'(2+8)x',answer:'10x',pattern:'pos_neg_pos'},
{html:'$-5x - 7x$',ansStep:'(-5-7)x',answer:'-12x',pattern:'neg_pos_neg'},
{html:'$9x - (-3x)$',ansStep:'(9+3)x',answer:'12x',pattern:'pos_neg_pos'},
{html:'$-6x - 6x$',ansStep:'(-6-6)x',answer:'-12x',pattern:'neg_pos_neg'},
{html:'$2x - x$',ansStep:'(2-1)x',answer:'x',pattern:'pos_pos_pos'},
{html:'$7x - 9x$',ansStep:'(7-9)x',answer:'-2x',pattern:'pos_pos_neg'},
{html:'$-3x - (-9x)$',ansStep:'(-3+9)x',answer:'6x',pattern:'neg_neg_pos'},
{html:'$-8x - (-2x)$',ansStep:'(-8+2)x',answer:'-6x',pattern:'neg_neg_neg'},
{html:'$8x - (-x)$',ansStep:'(8+1)x',answer:'9x',pattern:'pos_neg_pos'},
{html:'$-x - 9x$',ansStep:'(-1-9)x',answer:'-10x',pattern:'neg_pos_neg'},
{html:'$6x - (-6x)$',ansStep:'(6+6)x',answer:'12x',pattern:'pos_neg_pos'},
{html:'$-4x - 8x$',ansStep:'(-4-8)x',answer:'-12x',pattern:'neg_pos_neg'},
{html:'$9x - 7x$',ansStep:'(9-7)x',answer:'2x',pattern:'pos_pos_pos'},
{html:'$2x - 9x$',ansStep:'(2-9)x',answer:'-7x',pattern:'pos_pos_neg'},
{html:'$-5x - (-8x)$',ansStep:'(-5+8)x',answer:'3x',pattern:'neg_neg_pos'},
{html:'$7x - (-5x)$',ansStep:'(7+5)x',answer:'12x',pattern:'pos_neg_pos'},
{html:'$-x - 5x$',ansStep:'(-1-5)x',answer:'-6x',pattern:'neg_pos_neg'},
{html:'$-9x - (-6x)$',ansStep:'(-9+6)x',answer:'-3x',pattern:'neg_neg_neg'},
{html:'$8x - (-9x)$',ansStep:'(8+9)x',answer:'17x',pattern:'pos_neg_pos'},
{html:'$-4x - 5x$',ansStep:'(-4-5)x',answer:'-9x',pattern:'neg_pos_neg'},
{html:'$6x - 4x$',ansStep:'(6-4)x',answer:'2x',pattern:'pos_pos_pos'},
{html:'$x - 3x$',ansStep:'(1-3)x',answer:'-2x',pattern:'pos_pos_neg'},
{html:'$8x - (-3x)$',ansStep:'(8+3)x',answer:'11x',pattern:'pos_neg_pos'},
{html:'$-6x - 2x$',ansStep:'(-6-2)x',answer:'-8x',pattern:'neg_pos_neg'},
{html:'$-x - (-3x)$',ansStep:'(-1+3)x',answer:'2x',pattern:'neg_neg_pos'},
{html:'$-8x - (-5x)$',ansStep:'(-8+5)x',answer:'-3x',pattern:'neg_neg_neg'},
{html:'$7x - (-2x)$',ansStep:'(7+2)x',answer:'9x',pattern:'pos_neg_pos'},
{html:'$-6x - 8x$',ansStep:'(-6-8)x',answer:'-14x',pattern:'neg_pos_neg'},
{html:'$7x - 4x$',ansStep:'(7-4)x',answer:'3x',pattern:'pos_pos_pos'},
{html:'$8x - (-7x)$',ansStep:'(8+7)x',answer:'15x',pattern:'pos_neg_pos'},
{html:'$-x - 6x$',ansStep:'(-1-6)x',answer:'-7x',pattern:'neg_pos_neg'},
{html:'$2x - 3x$',ansStep:'(2-3)x',answer:'-x',pattern:'pos_pos_neg'},
{html:'$-2x - (-9x)$',ansStep:'(-2+9)x',answer:'7x',pattern:'neg_neg_pos'},
{html:'$-9x - (-3x)$',ansStep:'(-9+3)x',answer:'-6x',pattern:'neg_neg_neg'},
{html:'$9x - (-6x)$',ansStep:'(9+6)x',answer:'15x',pattern:'pos_neg_pos'},
{html:'$-5x - x$',ansStep:'(-5-1)x',answer:'-6x',pattern:'neg_pos_neg'},
{html:'$5x - (-x)$',ansStep:'(5+1)x',answer:'6x',pattern:'pos_neg_pos'},
{html:'$-7x - 7x$',ansStep:'(-7-7)x',answer:'-14x',pattern:'neg_pos_neg'},
{html:'$3x - 2x$',ansStep:'(3-2)x',answer:'x',pattern:'pos_pos_pos'},
{html:'$3x - 8x$',ansStep:'(3-8)x',answer:'-5x',pattern:'pos_pos_neg'},
{html:'$-4x - (-9x)$',ansStep:'(-4+9)x',answer:'5x',pattern:'neg_neg_pos'},
{html:'$-3x - (-x)$',ansStep:'(-3+1)x',answer:'-2x',pattern:'neg_neg_neg'},
{html:'$2x - (-5x)$',ansStep:'(2+5)x',answer:'7x',pattern:'pos_neg_pos'},
{html:'$-x - 4x$',ansStep:'(-1-4)x',answer:'-5x',pattern:'neg_pos_neg'},
{html:'$x - (-5x)$',ansStep:'(1+5)x',answer:'6x',pattern:'pos_neg_pos'},
{html:'$-2x - 7x$',ansStep:'(-2-7)x',answer:'-9x',pattern:'neg_pos_neg'},
{html:'$9x - 6x$',ansStep:'(9-6)x',answer:'3x',pattern:'pos_pos_pos'},
{html:'$5x - 6x$',ansStep:'(5-6)x',answer:'-x',pattern:'pos_pos_neg'},
{html:'$-5x - (-7x)$',ansStep:'(-5+7)x',answer:'2x',pattern:'neg_neg_pos'},
{html:'$2x - (-9x)$',ansStep:'(2+9)x',answer:'11x',pattern:'pos_neg_pos'},
{html:'$-9x - x$',ansStep:'(-9-1)x',answer:'-10x',pattern:'neg_pos_neg'},
{html:'$-6x - (-3x)$',ansStep:'(-6+3)x',answer:'-3x',pattern:'neg_neg_neg'},
{html:'$3x - (-8x)$',ansStep:'(3+8)x',answer:'11x',pattern:'pos_neg_pos'},
{html:'$-6x - 7x$',ansStep:'(-6-7)x',answer:'-13x',pattern:'neg_pos_neg'},
{html:'$9x - 2x$',ansStep:'(9-2)x',answer:'7x',pattern:'pos_pos_pos'},
{html:'$2x - 6x$',ansStep:'(2-6)x',answer:'-4x',pattern:'pos_pos_neg'},
{html:'$8x - (-8x)$',ansStep:'(8+8)x',answer:'16x',pattern:'pos_neg_pos'},
{html:'$-6x - 9x$',ansStep:'(-6-9)x',answer:'-15x',pattern:'neg_pos_neg'},
{html:'$-2x - (-6x)$',ansStep:'(-2+6)x',answer:'4x',pattern:'neg_neg_pos'},
{html:'$-5x - (-x)$',ansStep:'(-5+1)x',answer:'-4x',pattern:'neg_neg_neg'},
{html:'$6x - (-7x)$',ansStep:'(6+7)x',answer:'13x',pattern:'pos_neg_pos'},
{html:'$-7x - 3x$',ansStep:'(-7-3)x',answer:'-10x',pattern:'neg_pos_neg'},
{html:'$8x - x$',ansStep:'(8-1)x',answer:'7x',pattern:'pos_pos_pos'},
{html:'$x - (-3x)$',ansStep:'(1+3)x',answer:'4x',pattern:'pos_neg_pos'},
{html:'$-3x - 6x$',ansStep:'(-3-6)x',answer:'-9x',pattern:'neg_pos_neg'},
{html:'$6x - 7x$',ansStep:'(6-7)x',answer:'-x',pattern:'pos_pos_neg'},
{html:'$-2x - (-8x)$',ansStep:'(-2+8)x',answer:'6x',pattern:'neg_neg_pos'},
{html:'$-9x - (-x)$',ansStep:'(-9+1)x',answer:'-8x',pattern:'neg_neg_neg'},
{html:'$6x - (-8x)$',ansStep:'(6+8)x',answer:'14x',pattern:'pos_neg_pos'},
{html:'$-7x - 6x$',ansStep:'(-7-6)x',answer:'-13x',pattern:'neg_pos_neg'},
{html:'$4x - (-3x)$',ansStep:'(4+3)x',answer:'7x',pattern:'pos_neg_pos'},
{html:'$-2x - 6x$',ansStep:'(-2-6)x',answer:'-8x',pattern:'neg_pos_neg'},
{html:'$4x - x$',ansStep:'(4-1)x',answer:'3x',pattern:'pos_pos_pos'},
{html:'$2x - 7x$',ansStep:'(2-7)x',answer:'-5x',pattern:'pos_pos_neg'},
{html:'$-4x - (-5x)$',ansStep:'(-4+5)x',answer:'x',pattern:'neg_neg_pos'},
{html:'$-9x - (-4x)$',ansStep:'(-9+4)x',answer:'-5x',pattern:'neg_neg_neg'},
{html:'$x - (-8x)$',ansStep:'(1+8)x',answer:'9x',pattern:'pos_neg_pos'},
{html:'$-x - 3x$',ansStep:'(-1-3)x',answer:'-4x',pattern:'neg_pos_neg'},
{html:'$5x - (-6x)$',ansStep:'(5+6)x',answer:'11x',pattern:'pos_neg_pos'},
{html:'$-7x - 9x$',ansStep:'(-7-9)x',answer:'-16x',pattern:'neg_pos_neg'},
{html:'$8x - 3x$',ansStep:'(8-3)x',answer:'5x',pattern:'pos_pos_pos'},
{html:'$x - 4x$',ansStep:'(1-4)x',answer:'-3x',pattern:'pos_pos_neg'},
{html:'$-7x - (-8x)$',ansStep:'(-7+8)x',answer:'x',pattern:'neg_neg_pos'},
{html:'$4x - (-2x)$',ansStep:'(4+2)x',answer:'6x',pattern:'pos_neg_pos'},
{html:'$-5x - 6x$',ansStep:'(-5-6)x',answer:'-11x',pattern:'neg_pos_neg'},
{html:'$-6x - (-4x)$',ansStep:'(-6+4)x',answer:'-2x',pattern:'neg_neg_neg'},
{html:'$9x - (-4x)$',ansStep:'(9+4)x',answer:'13x',pattern:'pos_neg_pos'},
{html:'$-x - x$',ansStep:'(-1-1)x',answer:'-2x',pattern:'neg_pos_neg'},
{html:'$4x - 2x$',ansStep:'(4-2)x',answer:'2x',pattern:'pos_pos_pos'},
{html:'$x - 5x$',ansStep:'(1-5)x',answer:'-4x',pattern:'pos_pos_neg'},
{html:'$6x - (-4x)$',ansStep:'(6+4)x',answer:'10x',pattern:'pos_neg_pos'},
{html:'$-8x - 5x$',ansStep:'(-8-5)x',answer:'-13x',pattern:'neg_pos_neg'},
{html:'$-x - (-5x)$',ansStep:'(-1+5)x',answer:'4x',pattern:'neg_neg_pos'},
{html:'$-9x - (-5x)$',ansStep:'(-9+5)x',answer:'-4x',pattern:'neg_neg_neg'},
{html:'$7x - (-6x)$',ansStep:'(7+6)x',answer:'13x',pattern:'pos_neg_pos'},
{html:'$-8x - 7x$',ansStep:'(-8-7)x',answer:'-15x',pattern:'neg_pos_neg'},
{html:'$6x - 5x$',ansStep:'(6-5)x',answer:'x',pattern:'pos_pos_pos'},
{html:'$9x - (-8x)$',ansStep:'(9+8)x',answer:'17x',pattern:'pos_neg_pos'},
{html:'$-3x - 3x$',ansStep:'(-3-3)x',answer:'-6x',pattern:'neg_pos_neg'},
{html:'$8x - 9x$',ansStep:'(8-9)x',answer:'-x',pattern:'pos_pos_neg'},
{html:'$-2x - (-7x)$',ansStep:'(-2+7)x',answer:'5x',pattern:'neg_neg_pos'},
{html:'$-7x - (-x)$',ansStep:'(-7+1)x',answer:'-6x',pattern:'neg_neg_neg'},
{html:'$4x - (-5x)$',ansStep:'(4+5)x',answer:'9x',pattern:'pos_neg_pos'},
{html:'$-6x - 3x$',ansStep:'(-6-3)x',answer:'-9x',pattern:'neg_pos_neg'},
{html:'$8x - (-6x)$',ansStep:'(8+6)x',answer:'14x',pattern:'pos_neg_pos'},
{html:'$-3x - 2x$',ansStep:'(-3-2)x',answer:'-5x',pattern:'neg_pos_neg'},
{html:'$7x - x$',ansStep:'(7-1)x',answer:'6x',pattern:'pos_pos_pos'},
{html:'$2x - 8x$',ansStep:'(2-8)x',answer:'-6x',pattern:'pos_pos_neg'},
{html:'$-5x - (-6x)$',ansStep:'(-5+6)x',answer:'x',pattern:'neg_neg_pos'},
{html:'$-4x - (-3x)$',ansStep:'(-4+3)x',answer:'-x',pattern:'neg_neg_neg'},
{html:'$3x - (-4x)$',ansStep:'(3+4)x',answer:'7x',pattern:'pos_neg_pos'},
{html:'$-3x - 8x$',ansStep:'(-3-8)x',answer:'-11x',pattern:'neg_pos_neg'},
{html:'$2x - (-x)$',ansStep:'(2+1)x',answer:'3x',pattern:'pos_neg_pos'},
{html:'$-9x - 6x$',ansStep:'(-9-6)x',answer:'-15x',pattern:'neg_pos_neg'},
{html:'$7x - 3x$',ansStep:'(7-3)x',answer:'4x',pattern:'pos_pos_pos'},
{html:'$2x - 4x$',ansStep:'(2-4)x',answer:'-2x',pattern:'pos_pos_neg'},
{html:'$-8x - (-9x)$',ansStep:'(-8+9)x',answer:'x',pattern:'neg_neg_pos'},
{html:'$4x - (-8x)$',ansStep:'(4+8)x',answer:'12x',pattern:'pos_neg_pos'},
{html:'$-5x - 3x$',ansStep:'(-5-3)x',answer:'-8x',pattern:'neg_pos_neg'},
{html:'$-2x - (-x)$',ansStep:'(-2+1)x',answer:'-x',pattern:'neg_neg_neg'},
{html:'$3x - (-9x)$',ansStep:'(3+9)x',answer:'12x',pattern:'pos_neg_pos'},
{html:'$-2x - 5x$',ansStep:'(-2-5)x',answer:'-7x',pattern:'neg_pos_neg'},
{html:'$3x - x$',ansStep:'(3-1)x',answer:'2x',pattern:'pos_pos_pos'},
{html:'$3x - 6x$',ansStep:'(3-6)x',answer:'-3x',pattern:'pos_pos_neg'},
{html:'$6x - (-x)$',ansStep:'(6+1)x',answer:'7x',pattern:'pos_neg_pos'},
{html:'$-9x - 8x$',ansStep:'(-9-8)x',answer:'-17x',pattern:'neg_pos_neg'},
{html:'$-3x - (-4x)$',ansStep:'(-3+4)x',answer:'x',pattern:'neg_neg_pos'},
{html:'$-9x - (-7x)$',ansStep:'(-9+7)x',answer:'-2x',pattern:'neg_neg_neg'},
{html:'$6x - (-3x)$',ansStep:'(6+3)x',answer:'9x',pattern:'pos_neg_pos'},
{html:'$-3x - 5x$',ansStep:'(-3-5)x',answer:'-8x',pattern:'neg_pos_neg'},
{html:'$5x - 2x$',ansStep:'(5-2)x',answer:'3x',pattern:'pos_pos_pos'},
{html:'$3x - (-3x)$',ansStep:'(3+3)x',answer:'6x',pattern:'pos_neg_pos'},
{html:'$-8x - 2x$',ansStep:'(-8-2)x',answer:'-10x',pattern:'neg_pos_neg'},
{html:'$4x - 5x$',ansStep:'(4-5)x',answer:'-x',pattern:'pos_pos_neg'},
{html:'$-6x - (-7x)$',ansStep:'(-6+7)x',answer:'x',pattern:'neg_neg_pos'},
{html:'$-4x - (-x)$',ansStep:'(-4+1)x',answer:'-3x',pattern:'neg_neg_neg'},
{html:'$6x - (-2x)$',ansStep:'(6+2)x',answer:'8x',pattern:'pos_neg_pos'},
{html:'$-4x - 7x$',ansStep:'(-4-7)x',answer:'-11x',pattern:'neg_pos_neg'},
]

function generateQuizData() {
            const randInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

            const formatTerm = (coef) => {
                if (coef === 1) return "x";
                if (coef === -1) return "-x";
                return `${coef}x`;
            };

            // 1. 6つのひき算パターンを定義してランダムに並び替え
            const patterns = [
                'pos_pos_pos', // 正 － 正（答え正）
                'pos_pos_neg', // 正 － 正（答え負）
                'pos_neg_pos', // 正 － 負（答え常に正）
                'neg_pos_neg', // 負 － 正（答え常に負）
                'neg_neg_pos', // 負 － 負（答え正）
                'neg_neg_neg'  // 負 － 負（答え負）
            ].sort(() => Math.random() - 0.5);

            let list = [];

            for (const type of patterns) {
                let A = 0, B = 0;

                // 2. 各パターンに応じた A, B の生成
                switch (type) {
                    case 'pos_pos_pos': // A > 0, B > 0 (A - B > 0)
                        A = randInt(2, 9);
                        B = randInt(1, A - 1);
                        break;
                    case 'pos_pos_neg': // A > 0, B > 0 (A - B < 0)
                        A = randInt(1, 8);
                        B = randInt(A + 1, 9);
                        break;
                    case 'pos_neg_pos': // A > 0, B < 0 (A - B > 0)
                        A = randInt(1, 9);
                        B = -randInt(1, 9);
                        break;
                    case 'neg_pos_neg': // A < 0, B > 0 (A - B < 0)
                        A = -randInt(1, 9);
                        B = randInt(1, 9);
                        break;
                    case 'neg_neg_pos': // A < 0, B < 0 (A - B > 0)
                        A = -randInt(1, 8);
                        B = -randInt(Math.abs(A) + 1, 9);
                        break;
                    case 'neg_neg_neg': // A < 0, B < 0 (A - B < 0)
                        A = -randInt(2, 9);
                        B = -randInt(1, Math.abs(A) - 1);
                        break;
                }

                // 3. 数式文字列および途中式の作成
                const termA = formatTerm(A);
                const termB = formatTerm(B);

                // 前の数 (A) はそのまま / 後ろの数 (B) は負のみカッコあり
                const bStr = B > 0 ? `- ${termB}` : `- (${termB})`;

                const html = `$${termA} ${bStr}$`;

                // 途中式（符号処理後の形式）
                const ansStep = B > 0 ? `(${A}-${B})x` : `(${A}+${Math.abs(B)})x`;
                const answer = formatTerm(A - B);

                list.push({
                    html: html,
                    ansStep: ansStep,
                    answer: answer
                });
            }

            return list;
        }
