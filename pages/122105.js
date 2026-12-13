const HINT_MASTER = {
        // ① 通常時の回答状況に応じたメッセージ
        status: {
        initial: "まずはノーヒントで！",
        perfect: "全問ノーミスパーフェクト！",
        finished: "全問終了！",
        correctFirst: "一発正解！<br>『次の問題へ』を押そう。",
        correctFixed: "ナイス修正！<br>『次の問題へ』を押そう。",
        sendPrompt: "全問終了！<br>もう一回・・・[N]<br>戻る・・・[Backspace]",
        manualStep: "「文字の項→数字の項」の順に<br>並び替えた途中式を書こう！" 
        },
        // ② ミスを重ねたときのアドバイス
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
            stepIntro: "2回間違えたので、<br>文字の項と数字の項を<br>並び替えた途中式を書こう！",
            stepSuccess: "並び替えバッチリ！<br>文字どうし、数字どうしを<br>それぞれ計算して<br>最後の答えを出そう！",
            stepWrong: "途中式が違うよ！<br>「文字の項→数字の項」の順に、<br>符号をつけたまま並び替えよう！",
            giveUp: "符号のまとめ方と<br>数字の計算をもう一度確認！<br>文字（$x$）も忘れずにね。"
        }
        },
        // ③ タイムアップ時のメッセージ
        timeout: {
        default: "時間切れ！<br>正負の数の計算を思い出して、<br>もう一度考えてみよう！",
        stepMode: "時間切れ！<br>まずは<br>$\\「文字の項→数の項」$の順<br>に並び替えて、<br>それぞれ計算してみよう！"
        }
    };

const FIXED_PROBLEMS = [
{html:'$4 - 8x - 1$',ansStep:'-8x+4-1',answer:'-8x+3',pattern:'NMN'},
{html:'$-1 + 7x - 5$',ansStep:'7x-1-5',answer:'7x-6',pattern:'NMN'},
{html:'$5 - 6x + 4$',ansStep:'-6x+5+4',answer:'-6x+9',pattern:'NMN'},
{html:'$x - 6 - x$',ansStep:'x-x-6',answer:'-6',pattern:'MNM'},
{html:'$5x - 2 - 7x$',ansStep:'5x-7x-2',answer:'-2x-2',pattern:'MNM'},
{html:'$-4x + 9 - x$',ansStep:'-4x-x+9',answer:'-5x+9',pattern:'MNM'},
{html:'$-4 - 4x + 8$',ansStep:'-4x-4+8',answer:'-4x+4',pattern:'NMN'},
{html:'$-2 - 7x + 5$',ansStep:'-7x-2+5',answer:'-7x+3',pattern:'NMN'},
{html:'$-7x - 2 - x$',ansStep:'-7x-x-2',answer:'-8x-2',pattern:'MNM'},
{html:'$4 - 2x - 3$',ansStep:'-2x+4-3',answer:'-2x+1',pattern:'NMN'},
{html:'$-3x + 8 + 2x$',ansStep:'-3x+2x+8',answer:'-x+8',pattern:'MNM'},
{html:'$-x + 9 - 3x$',ansStep:'-x-3x+9',answer:'-4x+9',pattern:'MNM'},
{html:'$9 - 9x - 8$',ansStep:'-9x+9-8',answer:'-9x+1',pattern:'NMN'},
{html:'$6x + 1 + 4x$',ansStep:'6x+4x+1',answer:'10x+1',pattern:'MNM'},
{html:'$-7x + 5 - 8x$',ansStep:'-7x-8x+5',answer:'-15x+5',pattern:'MNM'},
{html:'$3x + 5 - 4x$',ansStep:'3x-4x+5',answer:'-x+5',pattern:'MNM'},
{html:'$-7 + 2x + 5$',ansStep:'2x-7+5',answer:'2x-2',pattern:'NMN'},
{html:'$-3 + 2x + 6$',ansStep:'2x-3+6',answer:'2x+3',pattern:'NMN'},
{html:'$-9x - 2 - 9x$',ansStep:'-9x-9x-2',answer:'-18x-2',pattern:'MNM'},
{html:'$x - 6 + 5x$',ansStep:'x+5x-6',answer:'6x-6',pattern:'MNM'},
{html:'$7 + 9x + 9$',ansStep:'9x+7+9',answer:'9x+16',pattern:'NMN'},
{html:'$3 + 3x + 6$',ansStep:'3x+3+6',answer:'3x+9',pattern:'NMN'},
{html:'$8x - 5 + x$',ansStep:'8x+x-5',answer:'9x-5',pattern:'MNM'},
{html:'$7 + 3x - 5$',ansStep:'3x+7-5',answer:'3x+2',pattern:'NMN'},
{html:'$7 - 4x - 6$',ansStep:'-4x+7-6',answer:'-4x+1',pattern:'NMN'},
{html:'$-5 + 3x - 2$',ansStep:'3x-5-2',answer:'3x-7',pattern:'NMN'},
{html:'$-7x + 9 - 2x$',ansStep:'-7x-2x+9',answer:'-9x+9',pattern:'MNM'},
{html:'$4x + 6 - x$',ansStep:'4x-x+6',answer:'3x+6',pattern:'MNM'},
{html:'$-7x + 6 + 3x$',ansStep:'-7x+3x+6',answer:'-4x+6',pattern:'MNM'},
{html:'$-2 - 8x - 6$',ansStep:'-8x-2-6',answer:'-8x-8',pattern:'NMN'},
{html:'$8x - 1 + 6x$',ansStep:'8x+6x-1',answer:'14x-1',pattern:'MNM'},
{html:'$-9 + 4x + 9$',ansStep:'4x-9+9',answer:'4x',pattern:'NMN'},
{html:'$-4 - 6x + 4$',ansStep:'-6x-4+4',answer:'-6x',pattern:'NMN'},
{html:'$4x + 5 + 7x$',ansStep:'4x+7x+5',answer:'11x+5',pattern:'MNM'},
{html:'$3 - 3x + 5$',ansStep:'-3x+3+5',answer:'-3x+8',pattern:'NMN'},
{html:'$5x - 5 - 5x$',ansStep:'5x-5x-5',answer:'-5',pattern:'MNM'},
{html:'$7 - 6x - 7$',ansStep:'-6x+7-7',answer:'-6x',pattern:'NMN'},
{html:'$2 - 3x - 6$',ansStep:'-3x+2-6',answer:'-3x-4',pattern:'NMN'},
{html:'$7x + 1 + 7x$',ansStep:'7x+7x+1',answer:'14x+1',pattern:'MNM'},
{html:'$-5 - 7x - 4$',ansStep:'-7x-5-4',answer:'-7x-9',pattern:'NMN'},
{html:'$2x - 7 - 3x$',ansStep:'2x-3x-7',answer:'-x-7',pattern:'MNM'},
{html:'$2x - 7 - 6x$',ansStep:'2x-6x-7',answer:'-4x-7',pattern:'MNM'},
{html:'$-4x + 8 - 8x$',ansStep:'-4x-8x+8',answer:'-12x+8',pattern:'MNM'},
{html:'$-7 + 5x - 2$',ansStep:'5x-7-2',answer:'5x-9',pattern:'NMN'},
{html:'$-6x + 7 + 9x$',ansStep:'-6x+9x+7',answer:'3x+7',pattern:'MNM'},
{html:'$9 + 7x + 4$',ansStep:'7x+9+4',answer:'7x+13',pattern:'NMN'},
{html:'$-3 + 5x + 2$',ansStep:'5x-3+2',answer:'5x-1',pattern:'NMN'},
{html:'$2x + 9 - 4x$',ansStep:'2x-4x+9',answer:'-2x+9',pattern:'MNM'},
{html:'$-5 - 7x + 9 + x$',ansStep:'-7x+x-5+9',answer:'-6x+4',pattern:'NMNM'},
{html:'$-x + 9 + 8x + 2$',ansStep:'-x+8x+9+2',answer:'7x+11',pattern:'MNMN'},
{html:'$-x - x + 3 + 9$',ansStep:'-x-x+3+9',answer:'-2x+12',pattern:'MMNN'},
{html:'$-3 - 9 - 9x - 3x$',ansStep:'-9x-3x-3-9',answer:'-12x-12',pattern:'NNMM'},
{html:'$4x + 6 - 5 - x$',ansStep:'4x-x+6-5',answer:'3x+1',pattern:'MNNM'},
{html:'$-6 - 2x - 5x + 8$',ansStep:'-2x-5x-6+8',answer:'-7x+2',pattern:'NMMN'},
{html:'$-2x + 3 - 4 + 6x$',ansStep:'-2x+6x+3-4',answer:'4x-1',pattern:'MNNM'},
{html:'$9x + 6 + 5x - 7$',ansStep:'9x+5x+6-7',answer:'14x-1',pattern:'MNMN'},
{html:'$1 + 7x + x + 1$',ansStep:'7x+x+1+1',answer:'8x+2',pattern:'NMMN'},
{html:'$-9 + 8 - 2x - x$',ansStep:'-2x-x-9+8',answer:'-3x-1',pattern:'NNMM'},
{html:'$-1 - 2x + 1 - 8x$',ansStep:'-2x-8x-1+1',answer:'-10x',pattern:'NMNM'},
{html:'$-7x - 9x + 4 + 8$',ansStep:'-7x-9x+4+8',answer:'-16x+12',pattern:'MMNN'},
{html:'$-6 + x - 2 + 7x$',ansStep:'x+7x-6-2',answer:'8x-8',pattern:'NMNM'},
{html:'$1 + 3 + 8x - 9x$',ansStep:'8x-9x+1+3',answer:'-x+4',pattern:'NNMM'},
{html:'$8x - 9 + 8x - 7$',ansStep:'8x+8x-9-7',answer:'16x-16',pattern:'MNMN'},
{html:'$6x + 8x - 5 - 8$',ansStep:'6x+8x-5-8',answer:'14x-13',pattern:'MMNN'},
{html:'$8x + 9 - 6 + 6x$',ansStep:'8x+6x+9-6',answer:'14x+3',pattern:'MNNM'},
{html:'$4 + 2x + 5x - 5$',ansStep:'2x+5x+4-5',answer:'7x-1',pattern:'NMMN'},
{html:'$5 + 5 + 3x + 7x$',ansStep:'3x+7x+5+5',answer:'10x+10',pattern:'NNMM'},
{html:'$4x - 8 - 5x + 8$',ansStep:'4x-5x-8+8',answer:'-x',pattern:'MNMN'},
{html:'$-6 - 8x - 9x - 8$',ansStep:'-8x-9x-6-8',answer:'-17x-14',pattern:'NMMN'},
{html:'$8 - 3x + 4 + 5x$',ansStep:'-3x+5x+8+4',answer:'2x+12',pattern:'NMNM'},
{html:'$3x - 8x - 7 + 5$',ansStep:'3x-8x-7+5',answer:'-5x-2',pattern:'MMNN'},
{html:'$7x - 8 + 4 - 8x$',ansStep:'7x-8x-8+4',answer:'-x-4',pattern:'MNNM'},
{html:'$-3x + 3 + x + 5$',ansStep:'-3x+x+3+5',answer:'-2x+8',pattern:'MNMN'},
{html:'$6 - 5x - 5 + 5x$',ansStep:'-5x+5x+6-5',answer:'1',pattern:'NMNM'},
{html:'$7 - 2x - x - 7$',ansStep:'-2x-x+7-7',answer:'-3x',pattern:'NMMN'},
{html:'$-2 - 1 + 5x + 3x$',ansStep:'5x+3x-2-1',answer:'8x-3',pattern:'NNMM'},
{html:'$-3x + 8x + 2 - 5$',ansStep:'-3x+8x+2-5',answer:'5x-3',pattern:'MMNN'},
{html:'$x + 9 - 1 + x$',ansStep:'x+x+9-1',answer:'2x+8',pattern:'MNNM'},
{html:'$7 - 4x + 5x - 1$',ansStep:'-4x+5x+7-1',answer:'x+6',pattern:'NMMN'},
{html:'$6x - 3 - 9x + 4$',ansStep:'6x-9x-3+4',answer:'-3x+1',pattern:'MNMN'},
{html:'$-5x - 3x + 5 + 2$',ansStep:'-5x-3x+5+2',answer:'-8x+7',pattern:'MMNN'},
{html:'$-1 + 7x + 8 + x$',ansStep:'7x+x-1+8',answer:'8x+7',pattern:'NMNM'},
{html:'$6x - 7 + 1 - 3x$',ansStep:'6x-3x-7+1',answer:'3x-6',pattern:'MNNM'},
{html:'$5 + 5 + 9x - 4x$',ansStep:'9x-4x+5+5',answer:'5x+10',pattern:'NNMM'},
{html:'$-8 - 9x - 3x + 3$',ansStep:'-9x-3x-8+3',answer:'-12x-5',pattern:'NMMN'},
{html:'$-x + 3 - 8 - 9x$',ansStep:'-x-9x+3-8',answer:'-10x-5',pattern:'MNNM'},
{html:'$6 + 9 - 5x + 9x$',ansStep:'-5x+9x+6+9',answer:'4x+15',pattern:'NNMM'},
{html:'$-6x + 8 - 5x - 2$',ansStep:'-6x-5x+8-2',answer:'-11x+6',pattern:'MNMN'},
{html:'$-8 - 8x + 8 + 9x$',ansStep:'-8x+9x-8+8',answer:'x',pattern:'NMNM'},
{html:'$-7x - 8x + 9 - 6$',ansStep:'-7x-8x+9-6',answer:'-15x+3',pattern:'MMNN'},
{html:'$-9x - 5 + 2 - 2x$',ansStep:'-9x-2x-5+2',answer:'-11x-3',pattern:'MNNM'},
{html:'$-7x + 7 - 2x - 5$',ansStep:'-7x-2x+7-5',answer:'-9x+2',pattern:'MNMN'},
{html:'$-1 + 2x - 2 - 7x$',ansStep:'2x-7x-1-2',answer:'-5x-3',pattern:'NMNM'},
{html:'$-8 + 3x + 4x - 1$',ansStep:'3x+4x-8-1',answer:'7x-9',pattern:'NMMN'},
{html:'$-8 + 7 - 8x - 4x$',ansStep:'-8x-4x-8+7',answer:'-12x-1',pattern:'NNMM'},
{html:'$-9x - 6x + 3 - 8$',ansStep:'-9x-6x+3-8',answer:'-15x-5',pattern:'MMNN'},
{html:'$-3 - 2 + 2x - 9x$',ansStep:'2x-9x-3-2',answer:'-7x-5',pattern:'NNMM'},
{html:'$-5x - 7 - 7x + 6$',ansStep:'-5x-7x-7+6',answer:'-12x-1',pattern:'MNMN'},
{html:'$6x - 8x + 5 - 3$',ansStep:'6x-8x+5-3',answer:'-2x+2',pattern:'MMNN'},
{html:'$-6 + 8x + 5x + 2$',ansStep:'8x+5x-6+2',answer:'13x-4',pattern:'NMMN'},
{html:'$9 + 4x + 1 + 3x$',ansStep:'4x+3x+9+1',answer:'7x+10',pattern:'NMNM'},
{html:'$4x + 8 - 6 + 4x$',ansStep:'4x+4x+8-6',answer:'8x+2',pattern:'MNNM'},
{html:'$6x - 6 + 8 + 2x$',ansStep:'6x+2x-6+8',answer:'8x+2',pattern:'MNNM'},
{html:'$7 - 5x + 8 - 5x$',ansStep:'-5x-5x+7+8',answer:'-10x+15',pattern:'NMNM'},
{html:'$-6x + 8x - 9 + 8$',ansStep:'-6x+8x-9+8',answer:'2x-1',pattern:'MMNN'},
{html:'$2 - 7x - 9x + 8$',ansStep:'-7x-9x+2+8',answer:'-16x+10',pattern:'NMMN'},
{html:'$-5x + 2 - 7x + 5$',ansStep:'-5x-7x+2+5',answer:'-12x+7',pattern:'MNMN'},
{html:'$8 - 4 + 6x - 7x$',ansStep:'6x-7x+8-4',answer:'-x+4',pattern:'NNMM'},
{html:'$x - 4 + 6x + 8$',ansStep:'x+6x-4+8',answer:'7x+4',pattern:'MNMN'},
{html:'$3x + 9 - 6 - 8x$',ansStep:'3x-8x+9-6',answer:'-5x+3',pattern:'MNNM'},
{html:'$1 - 7x + 9x - 5$',ansStep:'-7x+9x+1-5',answer:'2x-4',pattern:'NMMN'},
{html:'$2 - 7 - 3x + 3x$',ansStep:'-3x+3x+2-7',answer:'-5',pattern:'NNMM'},
{html:'$-9x - 7x - 2 + 5$',ansStep:'-9x-7x-2+5',answer:'-16x+3',pattern:'MMNN'},
{html:'$3 + 5x - 4 + 7x$',ansStep:'5x+7x+3-4',answer:'12x-1',pattern:'NMNM'},
{html:'$-5 + 3 - 9x + 6x$',ansStep:'-9x+6x-5+3',answer:'-3x-2',pattern:'NNMM'},
{html:'$6 + 6x - 7 + 3x$',ansStep:'6x+3x+6-7',answer:'9x-1',pattern:'NMNM'},
{html:'$3x - 9 - 4 + 5x$',ansStep:'3x+5x-9-4',answer:'8x-13',pattern:'MNNM'},
{html:'$-6x + 9x + 9 + 2$',ansStep:'-6x+9x+9+2',answer:'3x+11',pattern:'MMNN'},
{html:'$-9 - 9x - 3x - 6$',ansStep:'-9x-3x-9-6',answer:'-12x-15',pattern:'NMMN'},
{html:'$-2x + 6 - 3x + 6$',ansStep:'-2x-3x+6+6',answer:'-5x+12',pattern:'MNMN'},
{html:'$-7 - 8 + 2x - 8x$',ansStep:'2x-8x-7-8',answer:'-6x-15',pattern:'NNMM'},
{html:'$2x + 7 - 1 + 6x$',ansStep:'2x+6x+7-1',answer:'8x+6',pattern:'MNNM'},
{html:'$1 + 7x - 2 + 7x$',ansStep:'7x+7x+1-2',answer:'14x-1',pattern:'NMNM'},
{html:'$-5x - 9x - 6 + 3$',ansStep:'-5x-9x-6+3',answer:'-14x-3',pattern:'MMNN'},
{html:'$6 - 9x + 8x - 8$',ansStep:'-9x+8x+6-8',answer:'-x-2',pattern:'NMMN'},
{html:'$-7x + 6 - 3x - 5$',ansStep:'-7x-3x+6-5',answer:'-10x+1',pattern:'MNMN'},
{html:'$x - 3 + 9 + x$',ansStep:'x+x-3+9',answer:'2x+6',pattern:'MNNM'},
{html:'$-5 - 7x - 4x + 3$',ansStep:'-7x-4x-5+3',answer:'-11x-2',pattern:'NMMN'},
{html:'$2x - x + 3 + 7$',ansStep:'2x-x+3+7',answer:'x+10',pattern:'MMNN'},
{html:'$-x - 6 - 4x - 3$',ansStep:'-x-4x-6-3',answer:'-5x-9',pattern:'MNMN'},
{html:'$4 - 5 - 8x - 9x$',ansStep:'-8x-9x+4-5',answer:'-17x-1',pattern:'NNMM'},
{html:'$-2 + 2x + 4 - x$',ansStep:'2x-x-2+4',answer:'x+2',pattern:'NMNM'},
{html:'$2 - 7x + 5 - 8x$',ansStep:'-7x-8x+2+5',answer:'-15x+7',pattern:'NMNM'},
{html:'$2x - 5 - 8x + 6$',ansStep:'2x-8x-5+6',answer:'-6x+1',pattern:'MNMN'},
{html:'$2x - 8x - 7 - 5$',ansStep:'2x-8x-7-5',answer:'-6x-12',pattern:'MMNN'},
{html:'$-1 + 3 + x + 4x$',ansStep:'x+4x-1+3',answer:'5x+2',pattern:'NNMM'},
{html:'$6 - 3x - 2x - 9$',ansStep:'-3x-2x+6-9',answer:'-5x-3',pattern:'NMMN'},
{html:'$x - 6 + 8 + 5x$',ansStep:'x+5x-6+8',answer:'6x+2',pattern:'MNNM'},
{html:'$-6x + 9 + 2x - 2$',ansStep:'-6x+2x+9-2',answer:'-4x+7',pattern:'MNMN'},
{html:'$4 - 3 - 2x + 2x$',ansStep:'-2x+2x+4-3',answer:'1',pattern:'NNMM'},
{html:'$-1 + 2x + 8x + 3$',ansStep:'2x+8x-1+3',answer:'10x+2',pattern:'NMMN'},
{html:'$-4 + 7x + 2 + 2x$',ansStep:'7x+2x-4+2',answer:'9x-2',pattern:'NMNM'},
{html:'$-9x + x - 7 + 1$',ansStep:'-9x+x-7+1',answer:'-8x-6',pattern:'MMNN'},
{html:'$-3x - 2 + 9 + 2x$',ansStep:'-3x+2x-2+9',answer:'-x+7',pattern:'MNNM'},
{html:'$-5 - 5x + 4 + 8x$',ansStep:'-5x+8x-5+4',answer:'3x-1',pattern:'NMNM'},
{html:'$8x + 5 + 6 + 2x$',ansStep:'8x+2x+5+6',answer:'10x+11',pattern:'MNNM'},
{html:'$-9 + 4 - 3x + 7x$',ansStep:'-3x+7x-9+4',answer:'4x-5',pattern:'NNMM'},
{html:'$1 + 4x - 4x - 7$',ansStep:'4x-4x+1-7',answer:'-6',pattern:'NMMN'},
{html:'$-8x - x + 2 - 3$',ansStep:'-8x-x+2-3',answer:'-9x-1',pattern:'MMNN'},
{html:'$-2x + 1 - 8x + 7$',ansStep:'-2x-8x+1+7',answer:'-10x+8',pattern:'MNMN'},
{html:'$-4x + 9 - 8 - 5x$',ansStep:'-4x-5x+9-8',answer:'-9x+1',pattern:'MNNM'},
{html:'$9x + 1 - 6x - 2$',ansStep:'9x-6x+1-2',answer:'3x-1',pattern:'MNMN'},
{html:'$-5x + 2x - 7 - 7$',ansStep:'-5x+2x-7-7',answer:'-3x-14',pattern:'MMNN'},
{html:'$5 - 4x + x - 3$',ansStep:'-4x+x+5-3',answer:'-3x+2',pattern:'NMMN'},
{html:'$-5 + 1 + 5x + 4x$',ansStep:'5x+4x-5+1',answer:'9x-4',pattern:'NNMM'},
{html:'$6 - x + 3 + 8x$',ansStep:'-x+8x+6+3',answer:'7x+9',pattern:'NMNM'},
{html:'$-7x + 7 - 9 - 6x$',ansStep:'-7x-6x+7-9',answer:'-13x-2',pattern:'MNNM'},
{html:'$-1 + 7 - x + 9x$',ansStep:'-x+9x-1+7',answer:'8x+6',pattern:'NNMM'},
{html:'$-6 - 4x - 4x - 4$',ansStep:'-4x-4x-6-4',answer:'-8x-10',pattern:'NMMN'},
{html:'$6 + 5x - 1 - 5x$',ansStep:'5x-5x+6-1',answer:'5',pattern:'NMNM'},
{html:'$3x - 8x - 9 - 2$',ansStep:'3x-8x-9-2',answer:'-5x-11',pattern:'MMNN'},
{html:'$-4x + 9 + 4x - 3$',ansStep:'-4x+4x+9-3',answer:'6',pattern:'MNMN'},
{html:'$-2x - 2 + 7 - 8x$',ansStep:'-2x-8x-2+7',answer:'-10x+5',pattern:'MNNM'},
{html:'$8 + x - 5x - 2$',ansStep:'x-5x+8-2',answer:'-4x+6',pattern:'NMMN'},
{html:'$7x + 6x - 8 - 1$',ansStep:'7x+6x-8-1',answer:'13x-9',pattern:'MMNN'},
{html:'$4 - 5 - 3x + 6x$',ansStep:'-3x+6x+4-5',answer:'3x-1',pattern:'NNMM'},
{html:'$6 - 4x + 4 - 3x$',ansStep:'-4x-3x+6+4',answer:'-7x+10',pattern:'NMNM'},
{html:'$-8x + 9 - 2x - 7$',ansStep:'-8x-2x+9-7',answer:'-10x+2',pattern:'MNMN'},
{html:'$x - 6 + 6x + 6$',ansStep:'x+6x-6+6',answer:'7x',pattern:'MNMN'},
{html:'$-6 + 2x - 6x - 4$',ansStep:'2x-6x-6-4',answer:'-4x-10',pattern:'NMMN'},
{html:'$5 + 6 - x + 7x$',ansStep:'-x+7x+5+6',answer:'6x+11',pattern:'NNMM'},
{html:'$-8 + x + 1 + 2x$',ansStep:'x+2x-8+1',answer:'3x-7',pattern:'NMNM'},
{html:'$5x - 4x + 3 - 1$',ansStep:'5x-4x+3-1',answer:'x+2',pattern:'MMNN'},
{html:'$6x + 7 - 2 + 8x$',ansStep:'6x+8x+7-2',answer:'14x+5',pattern:'MNNM'},
{html:'$4 - 9 + 3x - 9x$',ansStep:'3x-9x+4-9',answer:'-6x-5',pattern:'NNMM'},
{html:'$7x - 4x - 7 - 6$',ansStep:'7x-4x-7-6',answer:'3x-13',pattern:'MMNN'},
{html:'$-1 + 8x + 6 - 6x$',ansStep:'8x-6x-1+6',answer:'2x+5',pattern:'NMNM'},
{html:'$-5x - 9 - 8x - 4$',ansStep:'-5x-8x-9-4',answer:'-13x-13',pattern:'MNMN'},
{html:'$7x + 9 - 4 - 6x$',ansStep:'7x-6x+9-4',answer:'x+5',pattern:'MNNM'},
{html:'$4 - 2x - x - 3$',ansStep:'-2x-x+4-3',answer:'-3x+1',pattern:'NMMN'},
{html:'$5 - 9 + 9x + 8x$',ansStep:'9x+8x+5-9',answer:'17x-4',pattern:'NNMM'},
{html:'$-2 + 8x + 8 + 3x$',ansStep:'8x+3x-2+8',answer:'11x+6',pattern:'NMNM'},
{html:'$-4x + 9 + 5 - 9x$',ansStep:'-4x-9x+9+5',answer:'-13x+14',pattern:'MNNM'},
{html:'$6 - 5x + 7x - 5$',ansStep:'-5x+7x+6-5',answer:'2x+1',pattern:'NMMN'},
{html:'$x + 4 + 2x + 9$',ansStep:'x+2x+4+9',answer:'3x+13',pattern:'MNMN'},
{html:'$5x + 6x - 3 - 4$',ansStep:'5x+6x-3-4',answer:'11x-7',pattern:'MMNN'},
{html:'$-7 + 9 + 2x - 7x$',ansStep:'2x-7x-7+9',answer:'-5x+2',pattern:'NNMM'},
{html:'$7x - 9 + 9x - 4$',ansStep:'7x+9x-9-4',answer:'16x-13',pattern:'MNMN'},
{html:'$-9x + 9 - 7 + 8x$',ansStep:'-9x+8x+9-7',answer:'-x+2',pattern:'MNNM'},
{html:'$-2 - 7x - 9 - 2x$',ansStep:'-7x-2x-2-9',answer:'-9x-11',pattern:'NMNM'},
{html:'$2 + 8x - x - 6$',ansStep:'8x-x+2-6',answer:'7x-4',pattern:'NMMN'},
{html:'$-6x + x + 4 + 6$',ansStep:'-6x+x+4+6',answer:'-5x+10',pattern:'MMNN'},
{html:'$-6 + 4x - 5 - 2x$',ansStep:'4x-2x-6-5',answer:'2x-11',pattern:'NMNM'},
{html:'$1 + x + 9x + 6$',ansStep:'x+9x+1+6',answer:'10x+7',pattern:'NMMN'},
{html:'$-5x + 2x - 6 + 4$',ansStep:'-5x+2x-6+4',answer:'-3x-2',pattern:'MMNN'},
{html:'$-4x - 3 - 4x + 3$',ansStep:'-4x-4x-3+3',answer:'-8x',pattern:'MNMN'},
{html:'$9x - 4 + 8 + 4x$',ansStep:'9x+4x-4+8',answer:'13x+4',pattern:'MNNM'},
{html:'$8 - 6 - 5x + 6x$',ansStep:'-5x+6x+8-6',answer:'x+2',pattern:'NNMM'},
{html:'$9x + 5 + 3 - 7x$',ansStep:'9x-7x+5+3',answer:'2x+8',pattern:'MNNM'},
{html:'$-x + 5x - 4 - 9$',ansStep:'-x+5x-4-9',answer:'4x-13',pattern:'MMNN'},
{html:'$-4 + 6 - 3x + 9x$',ansStep:'-3x+9x-4+6',answer:'6x+2',pattern:'NNMM'},
{html:'$1 + 6x + 2 - 9x$',ansStep:'6x-9x+1+2',answer:'-3x+3',pattern:'NMNM'},
{html:'$-2 + 7x - 9x - 1$',ansStep:'7x-9x-2-1',answer:'-2x-3',pattern:'NMMN'},
{html:'$-7x - 3 + 2x - 7$',ansStep:'-7x+2x-3-7',answer:'-5x-10',pattern:'MNMN'},
{html:'$2 + 8x + 5 + 3x$',ansStep:'8x+3x+2+5',answer:'11x+7',pattern:'NMNM'},
{html:'$9x - 9 - 8 - 8x$',ansStep:'9x-8x-9-8',answer:'x-17',pattern:'MNNM'},
{html:'$x - 1 - 5x - 3$',ansStep:'x-5x-1-3',answer:'-4x-4',pattern:'MNMN'},
{html:'$-2 + x - x + 4$',ansStep:'x-x-2+4',answer:'2',pattern:'NMMN'},
{html:'$-2x - 5x + 9 - 8$',ansStep:'-2x-5x+9-8',answer:'-7x+1',pattern:'MMNN'},
{html:'$3 + 3 + 8x + 3x$',ansStep:'8x+3x+3+3',answer:'11x+6',pattern:'NNMM'},
{html:'$-7 - 3 - 4x + 4x$',ansStep:'-4x+4x-7-3',answer:'-10',pattern:'NNMM'},
{html:'$3x - 6x - 7 + 5$',ansStep:'3x-6x-7+5',answer:'-3x-2',pattern:'MMNN'},
{html:'$-8x + 1 + 6x - 8$',ansStep:'-8x+6x+1-8',answer:'-2x-7',pattern:'MNMN'},
{html:'$-3 - 4x - 4 - 7x$',ansStep:'-4x-7x-3-4',answer:'-11x-7',pattern:'NMNM'},
{html:'$7x + 8 - 3 - 7x$',ansStep:'7x-7x+8-3',answer:'5',pattern:'MNNM'},
{html:'$-3 + 4x - 5x - 6$',ansStep:'4x-5x-3-6',answer:'-x-9',pattern:'NMMN'},
{html:'$-4x + 9x - 5 - 3$',ansStep:'-4x+9x-5-3',answer:'5x-8',pattern:'MMNN'},
{html:'$5 + 8 + 5x + 9x$',ansStep:'5x+9x+5+8',answer:'14x+13',pattern:'NNMM'},
{html:'$-7x - 6 - 9 - 7x$',ansStep:'-7x-7x-6-9',answer:'-14x-15',pattern:'MNNM'},
{html:'$8x - 6 + 3x + 5$',ansStep:'8x+3x-6+5',answer:'11x-1',pattern:'MNMN'},
{html:'$-5 + x - 7x + 9$',ansStep:'x-7x-5+9',answer:'-6x+4',pattern:'NMMN'},
{html:'$4 + 2x + 5 - 4x$',ansStep:'2x-4x+4+5',answer:'-2x+9',pattern:'NMNM'},
{html:'$-8x - 2x + 8 - 6$',ansStep:'-8x-2x+8-6',answer:'-10x+2',pattern:'MMNN'},
{html:'$1 - 9x + 9 - 3x$',ansStep:'-9x-3x+1+9',answer:'-12x+10',pattern:'NMNM'},
{html:'$2 - 6x - 2x + 3$',ansStep:'-6x-2x+2+3',answer:'-8x+5',pattern:'NMMN'},
{html:'$6 - 8 + 2x + 3x$',ansStep:'2x+3x+6-8',answer:'5x-2',pattern:'NNMM'},
{html:'$-2x - 1 + 6 - x$',ansStep:'-2x-x-1+6',answer:'-3x+5',pattern:'MNNM'},
{html:'$-7x + 5 + 6x + 1$',ansStep:'-7x+6x+5+1',answer:'-x+6',pattern:'MNMN'},
{html:'$-6 + 7x - 7 - 8x$',ansStep:'7x-8x-6-7',answer:'-x-13',pattern:'NMNM'},
{html:'$x - 9x - 1 - 8$',ansStep:'x-9x-1-8',answer:'-8x-9',pattern:'MMNN'},
{html:'$-4 + 2x - 5x + 1$',ansStep:'2x-5x-4+1',answer:'-3x-3',pattern:'NMMN'},
{html:'$7x + 7 - 2x - 3$',ansStep:'7x-2x+7-3',answer:'5x+4',pattern:'MNMN'},
{html:'$2x + 4 - 6 - 3x$',ansStep:'2x-3x+4-6',answer:'-x-2',pattern:'MNNM'},
{html:'$5 - 6 + 5x + 8x$',ansStep:'5x+8x+5-6',answer:'13x-1',pattern:'NNMM'},
{html:'$5x + 4 + 4 - 7x$',ansStep:'5x-7x+4+4',answer:'-2x+8',pattern:'MNNM'},
{html:'$-5 - 9x + 2x - 7$',ansStep:'-9x+2x-5-7',answer:'-7x-12',pattern:'NMMN'},
{html:'$-5 - 7 - 4x - 4x$',ansStep:'-4x-4x-5-7',answer:'-8x-12',pattern:'NNMM'},
{html:'$4x + 1 + 2x + 8$',ansStep:'4x+2x+1+8',answer:'6x+9',pattern:'MNMN'},
{html:'$-8 - 5x - 1 + 7x$',ansStep:'-5x+7x-8-1',answer:'2x-9',pattern:'NMNM'},
{html:'$-4x + 4x - 8 + 4$',ansStep:'-4x+4x-8+4',answer:'-4',pattern:'MMNN'},
{html:'$3x + 5x - 4 - 5$',ansStep:'3x+5x-4-5',answer:'8x-9',pattern:'MMNN'},
{html:'$-8x + 2 + 6x + 5$',ansStep:'-8x+6x+2+5',answer:'-2x+7',pattern:'MNMN'},
{html:'$8x - 1 + 7 + 6x$',ansStep:'8x+6x-1+7',answer:'14x+6',pattern:'MNNM'},
{html:'$3 + 3x + 2 + 7x$',ansStep:'3x+7x+3+2',answer:'10x+5',pattern:'NMNM'},
{html:'$2 + 5 + 2x + 8x$',ansStep:'2x+8x+2+5',answer:'10x+7',pattern:'NNMM'},
{html:'$6 + 6x - 6x - 9$',ansStep:'6x-6x+6-9',answer:'-3',pattern:'NMMN'},
{html:'$-3x + 8 - 2x - 2$',ansStep:'-3x-2x+8-2',answer:'-5x+6',pattern:'MNMN'},
{html:'$5 + 2x + x - 6$',ansStep:'2x+x+5-6',answer:'3x-1',pattern:'NMMN'},
{html:'$5x - 6 - 7 + 7x$',ansStep:'5x+7x-6-7',answer:'12x-13',pattern:'MNNM'},
{html:'$-2x - 7x + 6 + 3$',ansStep:'-2x-7x+6+3',answer:'-9x+9',pattern:'MMNN'},
{html:'$5 + 5x - 2 - 9x$',ansStep:'5x-9x+5-2',answer:'-4x+3',pattern:'NMNM'},
{html:'$-2 + 5 + 8x + 7x$',ansStep:'8x+7x-2+5',answer:'15x+3',pattern:'NNMM'},
{html:'$-5x - 5 - 3x + 9$',ansStep:'-5x-3x-5+9',answer:'-8x+4',pattern:'MNMN'},
{html:'$-9 + 5x - 6x + 4$',ansStep:'5x-6x-9+4',answer:'-x-5',pattern:'NMMN'},
{html:'$-2 + 6x + 3 + 3x$',ansStep:'6x+3x-2+3',answer:'9x+1',pattern:'NMNM'},
{html:'$-8 + 4 - 2x + 6x$',ansStep:'-2x+6x-8+4',answer:'4x-4',pattern:'NNMM'},
{html:'$x + 5 + 2 + 9x$',ansStep:'x+9x+5+2',answer:'10x+7',pattern:'MNNM'},
{html:'$-2x - 6x - 7 + 5$',ansStep:'-2x-6x-7+5',answer:'-8x-2',pattern:'MMNN'},
{html:'$-7 - 3 - 6x + 4x$',ansStep:'-6x+4x-7-3',answer:'-2x-10',pattern:'NNMM'},
{html:'$-7x + 2 + 2x + 6$',ansStep:'-7x+2x+2+6',answer:'-5x+8',pattern:'MNMN'},
{html:'$8x - 4 - 1 - 4x$',ansStep:'8x-4x-4-1',answer:'4x-5',pattern:'MNNM'},
{html:'$1 + 9x + 9x - 2$',ansStep:'9x+9x+1-2',answer:'18x-1',pattern:'NMMN'},
{html:'$-3x - 2x + 8 + 9$',ansStep:'-3x-2x+8+9',answer:'-5x+17',pattern:'MMNN'},
{html:'$-5 + 2x - 7 - 8x$',ansStep:'2x-8x-5-7',answer:'-6x-12',pattern:'NMNM'},
{html:'$3x - 7 + 3x + 7$',ansStep:'3x+3x-7+7',answer:'6x',pattern:'MNMN'},
{html:'$4 - 5x - x + 7$',ansStep:'-5x-x+4+7',answer:'-6x+11',pattern:'NMMN'},
{html:'$-3 + 2 - 6x + x$',ansStep:'-6x+x-3+2',answer:'-5x-1',pattern:'NNMM'},
{html:'$-5x - 2 + 8 - 6x$',ansStep:'-5x-6x-2+8',answer:'-11x+6',pattern:'MNNM'},
{html:'$x + 6x - 1 - 5$',ansStep:'x+6x-1-5',answer:'7x-6',pattern:'MMNN'},
{html:'$3 + 6x + 2 + 9x$',ansStep:'6x+9x+3+2',answer:'15x+5',pattern:'NMNM'},
{html:'$-4 - 3x + 1 - 2x$',ansStep:'-3x-2x-4+1',answer:'-5x-3',pattern:'NMNM'},
{html:'$2x + 5x + 3 + 2$',ansStep:'2x+5x+3+2',answer:'7x+5',pattern:'MMNN'},
{html:'$9 + 6x + 7x - 8$',ansStep:'6x+7x+9-8',answer:'13x+1',pattern:'NMMN'},
{html:'$3x + 2 - 5x + 7$',ansStep:'3x-5x+2+7',answer:'-2x+9',pattern:'MNMN'},
{html:'$-8 - 6 - 4x + 5x$',ansStep:'-4x+5x-8-6',answer:'x-14',pattern:'NNMM'},
{html:'$-6x + 5 - 7 - 7x$',ansStep:'-6x-7x+5-7',answer:'-13x-2',pattern:'MNNM'},
{html:'$4x - 9x - 6 + 1$',ansStep:'4x-9x-6+1',answer:'-5x-5',pattern:'MMNN'},
{html:'$8 + 1 - 4x - 6x$',ansStep:'-4x-6x+8+1',answer:'-10x+9',pattern:'NNMM'},
{html:'$5x + 4 - 5 + 7x$',ansStep:'5x+7x+4-5',answer:'12x-1',pattern:'MNNM'},
{html:'$-7x - 9 - 2x - 5$',ansStep:'-7x-2x-9-5',answer:'-9x-14',pattern:'MNMN'},
{html:'$4 - 8x + 7 - 2x$',ansStep:'-8x-2x+4+7',answer:'-10x+11',pattern:'NMNM'},
{html:'$-1 + 6x + 8x - 7$',ansStep:'6x+8x-1-7',answer:'14x-8',pattern:'NMMN'},
{html:'$-6x + 8 - 3x + 3$',ansStep:'-6x-3x+8+3',answer:'-9x+11',pattern:'MNMN'},
{html:'$-1 - x + 3x - 4$',ansStep:'-x+3x-1-4',answer:'2x-5',pattern:'NMMN'},
{html:'$-2x - 8 + 3 + 7x$',ansStep:'-2x+7x-8+3',answer:'5x-5',pattern:'MNNM'},
{html:'$-9 + 6 - 3x - 6x$',ansStep:'-3x-6x-9+6',answer:'-9x-3',pattern:'NNMM'},
{html:'$-9x - x + 2 + 5$',ansStep:'-9x-x+2+5',answer:'-10x+7',pattern:'MMNN'},
{html:'$-9 + x - 3 + 2x$',ansStep:'x+2x-9-3',answer:'3x-12',pattern:'NMNM'},
{html:'$-5x - 2x - 8 - 5$',ansStep:'-5x-2x-8-5',answer:'-7x-13',pattern:'MMNN'},
{html:'$-1 - 5x - 3 - 7x$',ansStep:'-5x-7x-1-3',answer:'-12x-4',pattern:'NMNM'},
{html:'$-5 - 7x - 4x - 5$',ansStep:'-7x-4x-5-5',answer:'-11x-10',pattern:'NMMN'},
{html:'$x + 8 - 1 + 3x$',ansStep:'x+3x+8-1',answer:'4x+7',pattern:'MNNM'},
{html:'$5x - 5 - 6x - 9$',ansStep:'5x-6x-5-9',answer:'-x-14',pattern:'MNMN'},
{html:'$-9 + 6 + 8x - 3x$',ansStep:'8x-3x-9+6',answer:'5x-3',pattern:'NNMM'},
{html:'$-4 + 6x - 4x + 8$',ansStep:'6x-4x-4+8',answer:'2x+4',pattern:'NMMN'},
{html:'$7x + 2x + 2 - 2$',ansStep:'7x+2x+2-2',answer:'9x',pattern:'MMNN'},
{html:'$-6 + 5x - 3 - 3x$',ansStep:'5x-3x-6-3',answer:'2x-9',pattern:'NMNM'},
{html:'$7x + 9 - 7x + 9$',ansStep:'7x-7x+9+9',answer:'18',pattern:'MNMN'},
{html:'$-1 - 4 - 4x - 5x$',ansStep:'-4x-5x-1-4',answer:'-9x-5',pattern:'NNMM'},
{html:'$-5x - 1 + 6 - 7x$',ansStep:'-5x-7x-1+6',answer:'-12x+5',pattern:'MNNM'},
]

function generateQuizData() {
        let list = [];

        // 内部用の安全な乱数生成（0を除外した-9〜9の整数）
        function getValidRand() {
        let v = 0;
        while (v === 0) {
            v = Math.floor(Math.random() * 19) - 9; // -9 から 9
        }
        return v;
        }

        // 4項問題用の全6パターン
        let patterns4 = [
        ["M", "M", "N", "N"], // 文字・文字・数・数
        ["M", "N", "M", "N"], // 文字・数・文字・数
        ["M", "N", "N", "M"], // 文字・数・数・文字
        ["N", "M", "M", "N"], // 数・文字・文字・数
        ["N", "M", "N", "M"], // 数・文字・数・文字
        ["N", "N", "M", "M"]  // 数・数・文字・文字
        ];

        // 4項パターンの配列をシャッフル
        for (let i = patterns4.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [patterns4[i], patterns4[j]] = [patterns4[j], patterns4[i]];
        }

        // 式の各項を綺麗につなぐヘルパー関数
        function joinTerms(terms) {
        let expr = "";
        for (let k = 0; k < terms.length; k++) {
            let term = terms[k];
            if (k === 0) {
            expr += term;
            } else {
            if (term.startsWith("-")) {
                expr += " - " + term.substring(1);
            } else {
                expr += " + " + term;
            }
            }
        }
        return expr;
        }

        // 1問ずつの生成ループ
        for (let i = 0; i < 6; i++) {
        let totalX = 0;
        let totalNum = 0;
        let problemTerms = [];
        let xTerms = [];    // 【追加】文字の項だけを一時保存する配列
        let numTerms = [];  // 【追加】数字の項だけを一時保存する配列

        if (i === 0) {
            // 【問1】M ➡ N ➡ M （3項固定）
            let A = getValidRand();
            let B = getValidRand();
            let C = getValidRand();

            totalX = A + C;
            totalNum = B;

            let termA = (A === 1) ? "x" : (A === -1) ? "-x" : A + "x";
            let termB = String(B);
            let termC = (C === 1) ? "x" : (C === -1) ? "-x" : C + "x";

            problemTerms = [termA, termB, termC];
            xTerms = [termA, termC]; // 【追加】
            numTerms = [termB];     // 【追加】

        } else if (i === 1) {
            // 【問2】N ➡ M ➡ N （3項固定）
            let A = getValidRand();
            let B = getValidRand();
            let C = getValidRand();

            totalX = B;
            totalNum = A + C;

            let termA = String(A);
            let termB = (B === 1) ? "x" : (B === -1) ? "-x" : B + "x";
            let termC = String(C);

            problemTerms = [termA, termB, termC];
            xTerms = [termB];      // 【追加】
            numTerms = [termA, termC]; // 【追加】

        } else {
            // 【問3〜6】シャッフルされた4項パターンを適用
            let currentPattern = patterns4[i - 2];
            let vals = [getValidRand(), getValidRand(), getValidRand(), getValidRand()];

            for (let k = 0; k < 4; k++) {
            let type = currentPattern[k];
            let val = vals[k];

            if (type === "M") {
                totalX += val;
                let term = (val === 1) ? "x" : (val === -1) ? "-x" : val + "x";
                problemTerms.push(term);
                xTerms.push(term); // 【追加】文字配列へ
            } else {
                totalNum += val;
                problemTerms.push(String(val));
                numTerms.push(String(val)); // 【追加】数字配列へ
            }
            }
        }

        // 問題文の文字列組み立て
        let qText = joinTerms(problemTerms);

        // 【追加】並び替えステップの文字列組み立て（文字配列と数字配列を結合して通す）
        let stepTerms = xTerms.concat(numTerms);
        let stepText = joinTerms(stepTerms);

        // 模範解答の文字列組み立て（文字 ➡ 数の順）
        let ansText = "";
        
        // 1. 文字の項の処理
        if (totalX !== 0) {
            if (totalX === 1) {
            ansText += "x";
            } else if (totalX === -1) {
            ansText += "-x";
            } else {
            ansText += totalX + "x";
            }
        }

        // 2. 数字の項の処理
        if (totalNum !== 0) {
            if (totalX !== 0) {
            if (totalNum > 0) {
                ansText += " + " + totalNum;
            } else {
                ansText += " - " + Math.abs(totalNum);
            }
            } else {
            ansText += totalNum;
            }
        } else {
            if (totalX === 0) {
            ansText = "0";
            }
        }

        // スペースを詰めて完全一致判定に対応させる
        ansText = ansText.replace(/\s+/g, "");

        // HTML側の仕様（MathJaxなどのドル記号）に合わせて ansStep を追加
        list.push({
            html: `$${qText}$`,
            answer: ansText,
            ansStep: stepText.replace(/\s+/g, "") // 【追加】
        });
        }

        return list;
    }

        /* ==========================================================================
           JS: ヒント文言・一括管理エリア（設定エリア）
           ========================================================================== */
        /* --- ヒント情報のマスターデータ --- */
