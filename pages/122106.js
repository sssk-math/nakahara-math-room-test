const HINT_MASTER = {
        // ① 追加：入力ルールに関するメッセージ
        rules: {
        noStartingPlus: "先頭の項に「＋」はつけないのがルールだよ！",
        noOneX: "文字の前の「1」は省略してかこう！"
        },
        // ② 追加：途中式に関するメッセージ
        intermediate: {
        correct: "途中式バッチリ！<br>その調子で答えを出そう！",
        errorDefault: "途中式が違うみたい。<br>もう一度計算してみよう！",
        errorBack: "（分子）×約分した数<br>となるよ！"
        },

        status: {
        initial: "まずはノーヒントで！",
        perfect: "全問ノーミスパーフェクト！",
        finished: "全問終了！",
        correctFirst: "一発正解！<br>『次の問題へ』を押そう。",
        correctFixed: "ナイス修正！<br>『次の問題へ』を押そう。",
        sendPrompt: "全問終了！<br>『送信』ボタンを押そう。",
        manualStep: "丁寧にいこう。<br>符号、数、文字の順に<br>どうなるかな？<br>数は（◯×◯）の形でかこう。" 
        },
        mistakes: {
        first: {
            signWrong: "計算は正解。<br>でも、中学生は符号が大事！<br>符号を初めに決める習慣を！",
            calcWrong: "符号は正解。<br>でも、計算間違いをしているよ。<br>逆数のかけ算にした？約分は？",
            charWrong: "符号も計算も正解。<br>なのに間違ってるってことは、<br>何か忘れてない？", 
            otherWrong: "何かが違うよ。<br>もう一度、丁寧に。"
        },
        stepMode: {
            stepIntro: "2回間違えたので、<br>「途中式：符号（数×逆数）文字」<br>を書いてみよう！",
            stepSuccess: "途中式バッチリ！<br>その調子で最後の答えを<br>計算しよう！",
            stepWrong: "途中式が違うようだね。<br>「符号（数×逆数）文字」の順序を<br>確かめよう！",
            giveUp: "数の計算を丁寧に。約分も。<br>符号に気を付けて。"
        }
        },
        timeout: {
        default: "時間切れ！<br>小学校で習った<br>分数×数<br>を思い出して！",
        stepMode: "時間切れ！<br>符号→（数×逆数）→文字の<br>順番で途中式を作ってみよう！"
        }
    };

const FIXED_PROBLEMS = [{"html":"$2x + (3x+5)$","ansStep":"2x+3x+5","answer":"5x+9","pattern":"1"},{"html":"$3 + (6x+8)$","ansStep":"3+6x+8","answer":"13x+11","pattern":"2"},{"html":"$(3x+8) + (6x+5)$","ansStep":"3x+8+6x+5","answer":"9x+13","pattern":"3"},{"html":"$(4x+1) + (7+9x)$","ansStep":"4x+1+7+9x","answer":"13x+8","pattern":"4"},{"html":"$(1+7x) + (3x+8)$","ansStep":"1+7x+3x+8","answer":"10x+9","pattern":"5"},{"html":"$(2+8x) + (9+4x)$","ansStep":"2+8x+9+4x","answer":"12x+11","pattern":"6"},{"html":"$(6+5x) + (x+8)$","ansStep":"6+5x+x+8","answer":"6x+14","pattern":"5"},{"html":"$(1+6x) + (8+7x)$","ansStep":"1+6x+8+7x","answer":"13x+9","pattern":"6"},{"html":"$(6x+5) + (7+x)$","ansStep":"6x+5+7+x","answer":"7x+12","pattern":"4"},{"html":"$4 + (8x+6)$","ansStep":"4+8x+6","answer":"9x+10","pattern":"2"},{"html":"$x + (5x+7)$","ansStep":"x+5x+7","answer":"6x+15","pattern":"1"},{"html":"$(5x+8) + (9x+7)$","ansStep":"5x+8+9x+7","answer":"14x+15","pattern":"3"},{"html":"$(9x+8) + (3+x)$","ansStep":"9x+8+3+x","answer":"10x+11","pattern":"4"},{"html":"$(6+7x) + (3x+8)$","ansStep":"6+7x+3x+8","answer":"10x+14","pattern":"5"},{"html":"$(8x+4) + (6x+5)$","ansStep":"8x+4+6x+5","answer":"14x+9","pattern":"3"},{"html":"$(5+x) + (9+6x)$","ansStep":"5+x+9+6x","answer":"7x+14","pattern":"6"},{"html":"$9x + (7x+1)$","ansStep":"9x+7x+1","answer":"16x+7","pattern":"1"},{"html":"$2 + (7x+5)$","ansStep":"2+7x+5","answer":"8x+7","pattern":"2"},{"html":"$3x + (9x+1)$","ansStep":"3x+9x+1","answer":"12x+9","pattern":"1"},{"html":"$(8x+6) + (4x+1)$","ansStep":"8x+6+4x+1","answer":"12x+7","pattern":"3"},{"html":"$8 + (2x+5)$","ansStep":"8+2x+5","answer":"5x+13","pattern":"2"},{"html":"$(6+8x) + (5x+1)$","ansStep":"6+8x+5x+1","answer":"13x+7","pattern":"5"},{"html":"$(x+7) + (8+3x)$","ansStep":"x+7+8+3x","answer":"4x+15","pattern":"4"},{"html":"$(4+3x) + (7+8x)$","ansStep":"4+3x+7+8x","answer":"11x+11","pattern":"6"},{"html":"$x + (3x+2)$","ansStep":"x+3x+2","answer":"4x+6","pattern":"1"},{"html":"$8 + (6x+2)$","ansStep":"8+6x+2","answer":"9x+10","pattern":"2"},{"html":"$(7+2x) + (1+6x)$","ansStep":"7+2x+1+6x","answer":"8x+8","pattern":"6"},{"html":"$(4x+2) + (9+8x)$","ansStep":"4x+2+9+8x","answer":"12x+11","pattern":"4"},{"html":"$(7+5x) + (3x+9)$","ansStep":"7+5x+3x+9","answer":"8x+16","pattern":"5"},{"html":"$(6x+8) + (4x+2)$","ansStep":"6x+8+4x+2","answer":"10x+10","pattern":"3"},{"html":"$(4x+7) + (-6x+5)$","ansStep":"4x+7-6x+5","answer":"-2x+12","pattern":"3"},{"html":"$2x + (-3x-3)$","ansStep":"2x-3x-3","answer":"-x+6","pattern":"1"},{"html":"$(9+8x) + (3+3x)$","ansStep":"9+8x+3+3x","answer":"11x+12","pattern":"6"},{"html":"$(2x+6) + (-6-8x)$","ansStep":"2x+6-6-8x","answer":"-6x","pattern":"4"},{"html":"$6 + (-9x+3)$","ansStep":"6-9x+3","answer":"-5x+9","pattern":"2"},{"html":"$(8+7x) + (-8x-6)$","ansStep":"8+7x-8x-6","answer":"-x+2","pattern":"5"},{"html":"$8x + (-6x+3)$","ansStep":"8x-6x+3","answer":"2x+12","pattern":"1"},{"html":"$(4+6x) + (2x-3)$","ansStep":"4+6x+2x-3","answer":"8x+1","pattern":"5"},{"html":"$(6x+6) + (4x-4)$","ansStep":"6x+6+4x-4","answer":"10x+2","pattern":"3"},{"html":"$9 + (-x+6)$","ansStep":"9-x+6","answer":"3x+15","pattern":"2"},{"html":"$(6+8x) + (5+x)$","ansStep":"6+8x+5+x","answer":"9x+11","pattern":"6"},{"html":"$(7x+1) + (-7+5x)$","ansStep":"7x+1-7+5x","answer":"12x-6","pattern":"4"},{"html":"$(5+9x) + (5x-7)$","ansStep":"5+9x+5x-7","answer":"14x-2","pattern":"5"},{"html":"$6 + (7x-7)$","ansStep":"6+7x-7","answer":"16x-1","pattern":"2"},{"html":"$(2x+1) + (-2-x)$","ansStep":"2x+1-2-x","answer":"x-1","pattern":"4"},{"html":"$(x+8) + (-5x+2)$","ansStep":"x+8-5x+2","answer":"-4x+10","pattern":"3"},{"html":"$9x + (-9x-4)$","ansStep":"9x-9x-4","answer":"-1","pattern":"1"},{"html":"$(8+x) + (-7-5x)$","ansStep":"8+x-7-5x","answer":"-4x+1","pattern":"6"},{"html":"$(6x+8) + (5x-1)$","ansStep":"6x+8+5x-1","answer":"11x+7","pattern":"3"},{"html":"$6x + (-9x+4)$","ansStep":"6x-9x+4","answer":"-3x+12","pattern":"1"},{"html":"$9 + (-3x-2)$","ansStep":"9-3x-2","answer":"4x+7","pattern":"2"},{"html":"$(5x+9) + (5-5x)$","ansStep":"5x+9+5-5x","answer":"14","pattern":"4"},{"html":"$(1+8x) + (-4-8x)$","ansStep":"1+8x-4-8x","answer":"-3","pattern":"6"},{"html":"$(6+4x) + (-4x-9)$","ansStep":"6+4x-4x-9","answer":"-3","pattern":"5"},{"html":"$(3x+3) + (-3-5x)$","ansStep":"3x+3-3-5x","answer":"-2x","pattern":"4"},{"html":"$5x + (x-6)$","ansStep":"5x+x-6","answer":"6x-5","pattern":"1"},{"html":"$6 + (-x+2)$","ansStep":"6-x+2","answer":"8","pattern":"2"},{"html":"$(8x+8) + (5x-1)$","ansStep":"8x+8+5x-1","answer":"13x+7","pattern":"3"},{"html":"$(9+7x) + (5+5x)$","ansStep":"9+7x+5+5x","answer":"12x+14","pattern":"6"},{"html":"$(4+5x) + (-6x-5)$","ansStep":"4+5x-6x-5","answer":"-x-1","pattern":"5"},{"html":"$(-7+8x) + (4-7x)$","ansStep":"-7+8x+4-7x","answer":"x-3","pattern":"6"},{"html":"$(-8x+9) + (-6x-8)$","ansStep":"-8x+9-6x-8","answer":"-14x+1","pattern":"3"},{"html":"$-4x + (x-8)$","ansStep":"-4x+x-8","answer":"-3x-17","pattern":"1"},{"html":"$(7x+6) + (-4-5x)$","ansStep":"7x+6-4-5x","answer":"2x+2","pattern":"4"},{"html":"$(-6-7x) + (x-3)$","ansStep":"-6-7x+x-3","answer":"-6x-9","pattern":"5"},{"html":"$6 + (-6x+4)$","ansStep":"6-6x+4","answer":"2x+10","pattern":"2"},{"html":"$(2+9x) + (1+x)$","ansStep":"2+9x+1+x","answer":"10x+3","pattern":"6"},{"html":"$-6x + (-5x-1)$","ansStep":"-6x-5x-1","answer":"-11x-8","pattern":"1"},{"html":"$(-8x+8) + (2x+4)$","ansStep":"-8x+8+2x+4","answer":"-6x+12","pattern":"3"},{"html":"$(4x-6) + (-5+x)$","ansStep":"4x-6-5+x","answer":"5x-11","pattern":"4"},{"html":"$4 + (-2x-2)$","ansStep":"4-2x-2","answer":"-9x+2","pattern":"2"},{"html":"$(3-9x) + (-x-2)$","ansStep":"3-9x-x-2","answer":"-10x+1","pattern":"5"},{"html":"$(-8x-9) + (-5+6x)$","ansStep":"-8x-9-5+6x","answer":"-2x-14","pattern":"4"},{"html":"$5x + (4x+8)$","ansStep":"5x+4x+8","answer":"9x+17","pattern":"1"},{"html":"$(9-6x) + (4x-7)$","ansStep":"9-6x+4x-7","answer":"-2x+2","pattern":"5"},{"html":"$4 + (-2x+1)$","ansStep":"4-2x+1","answer":"-5x+5","pattern":"2"},{"html":"$(-8x+6) + (-x+4)$","ansStep":"-8x+6-x+4","answer":"-9x+10","pattern":"3"},{"html":"$(-9-9x) + (8+7x)$","ansStep":"-9-9x+8+7x","answer":"-2x-1","pattern":"6"},{"html":"$(-7+8x) + (-3x-2)$","ansStep":"-7+8x-3x-2","answer":"5x-9","pattern":"5"},{"html":"$(5x-5) + (-2-4x)$","ansStep":"5x-5-2-4x","answer":"x-7","pattern":"4"},{"html":"$-7 + (x-2)$","ansStep":"-7+x-2","answer":"3x-9","pattern":"2"},{"html":"$-9x + (6x+5)$","ansStep":"-9x+6x+5","answer":"-3x-1","pattern":"1"},{"html":"$(-9+8x) + (-3+5x)$","ansStep":"-9+8x-3+5x","answer":"13x-12","pattern":"6"},{"html":"$(6x+5) + (x+2)$","ansStep":"6x+5+x+2","answer":"7x+7","pattern":"3"},{"html":"$(2x+7) + (2-x)$","ansStep":"2x+7+2-x","answer":"x+9","pattern":"4"},{"html":"$(-4x-5) + (x-3)$","ansStep":"-4x-5+x-3","answer":"-3x-8","pattern":"3"},{"html":"$(6-8x) + (-1-5x)$","ansStep":"6-8x-1-5x","answer":"-13x+5","pattern":"6"},{"html":"$-7x + (x-1)$","ansStep":"-7x+x-1","answer":"-6x-4","pattern":"1"},{"html":"$6 + (-3x-2)$","ansStep":"6-3x-2","answer":"-8x+4","pattern":"2"},{"html":"$(6+5x) + (-2x+4)$","ansStep":"6+5x-2x+4","answer":"3x+10","pattern":"5"},{"html":"$(-9-6x) + (-3x+5)$","ansStep":"-9-6x-3x+5","answer":"-9x-4","pattern":"5"},{"html":"$6 + (4x+5)$","ansStep":"6+4x+5","answer":"-3x+11","pattern":"2"},{"html":"$(-3x+9) + (4+2x)$","ansStep":"-3x+9+4+2x","answer":"-x+13","pattern":"4"},{"html":"$-3x + (-x-3)$","ansStep":"-3x-x-3","answer":"-4x+3","pattern":"1"},{"html":"$(5-6x) + (-1-4x)$","ansStep":"5-6x-1-4x","answer":"-10x+4","pattern":"6"},{"html":"$(-7x-9) + (-x-1)$","ansStep":"-7x-9-x-1","answer":"-8x-10","pattern":"3"},{"html":"$(7x-5) + (-1-4x)$","ansStep":"7x-5-1-4x","answer":"3x-6","pattern":"4"},{"html":"$-7x + (4x-7)$","ansStep":"-7x+4x-7","answer":"-3x+2","pattern":"1"},{"html":"$(-6+5x) + (5-x)$","ansStep":"-6+5x+5-x","answer":"4x-1","pattern":"6"},{"html":"$-3 + (-2x+1)$","ansStep":"-3-2x+1","answer":"-5x-2","pattern":"2"},{"html":"$(7+8x) + (-5x+3)$","ansStep":"7+8x-5x+3","answer":"3x+10","pattern":"5"},{"html":"$(-6x+7) + (-x+6)$","ansStep":"-6x+7-x+6","answer":"-7x+13","pattern":"3"},{"html":"$-7x + (-3x-5)$","ansStep":"-7x-3x-5","answer":"-10x+2","pattern":"1"},{"html":"$(5+6x) + (-3+x)$","ansStep":"5+6x-3+x","answer":"7x+2","pattern":"6"},{"html":"$(-7x+8) + (-1-3x)$","ansStep":"-7x+8-1-3x","answer":"-10x+7","pattern":"4"},{"html":"$9 + (-2x+4)$","ansStep":"9-2x+4","answer":"-5x+13","pattern":"2"},{"html":"$(8-8x) + (-5x-3)$","ansStep":"8-8x-5x-3","answer":"-13x+5","pattern":"5"},{"html":"$(9x-4) + (6x+3)$","ansStep":"9x-4+6x+3","answer":"15x-1","pattern":"3"},{"html":"$4x + (-x-1)$","ansStep":"4x-x-1","answer":"3x+6","pattern":"1"},{"html":"$(8-9x) + (4x+3)$","ansStep":"8-9x+4x+3","answer":"-5x+11","pattern":"5"},{"html":"$(-8x+4) + (1+x)$","ansStep":"-8x+4+1+x","answer":"-7x+5","pattern":"4"},{"html":"$5 + (4x+2)$","ansStep":"5+4x+2","answer":"13x+7","pattern":"2"},{"html":"$(-8x+7) + (7x-6)$","ansStep":"-8x+7+7x-6","answer":"-x+1","pattern":"3"},{"html":"$(7-6x) + (3-x)$","ansStep":"7-6x+3-x","answer":"-7x+10","pattern":"6"},{"html":"$(3+4x) + (-1+x)$","ansStep":"3+4x-1+x","answer":"5x+2","pattern":"6"},{"html":"$(6x-3) + (4x-1)$","ansStep":"6x-3+4x-1","answer":"10x-4","pattern":"3"},{"html":"$-6 + (2x+5)$","ansStep":"-6+2x+5","answer":"9x-1","pattern":"2"},{"html":"$(-9x+2) + (1+3x)$","ansStep":"-9x+2+1+3x","answer":"-6x+3","pattern":"4"},{"html":"$4x + (-2x+3)$","ansStep":"4x-2x+3","answer":"2x+11","pattern":"1"},{"html":"$(6-9x) + (-2x+2)$","ansStep":"6-9x-2x+2","answer":"-11x+8","pattern":"5"},{"html":"$(-5-8x) + (-3x+3)$","ansStep":"-5-8x-3x+3","answer":"-11x-2","pattern":"5"},{"html":"$(-7-3x) + (2-2x)$","ansStep":"-7-3x+2-2x","answer":"-5x-5","pattern":"6"},{"html":"$(5x-6) + (3x+3)$","ansStep":"5x-6+3x+3","answer":"8x-3","pattern":"3"},{"html":"$(5x+9) + (1-x)$","ansStep":"5x+9+1-x","answer":"4x+10","pattern":"4"},{"html":"$6x + (-5x-3)$","ansStep":"6x-5x-3","answer":"x+6","pattern":"1"},{"html":"$-9 + (2x+8)$","ansStep":"-9+2x+8","answer":"11x-1","pattern":"2"},{"html":"$8x + (3x-2)$","ansStep":"8x+3x-2","answer":"11x+6","pattern":"1"},{"html":"$(3x+2) + (-1+2x)$","ansStep":"3x+2-1+2x","answer":"5x+1","pattern":"4"},{"html":"$(8+8x) + (6x-1)$","ansStep":"8+8x+6x-1","answer":"14x+7","pattern":"5"},{"html":"$-7 + (5x-6)$","ansStep":"-7+5x-6","answer":"12x-13","pattern":"2"},{"html":"$(-7x-7) + (x-1)$","ansStep":"-7x-7+x-1","answer":"-6x-8","pattern":"3"},{"html":"$(-7+8x) + (1-4x)$","ansStep":"-7+8x+1-4x","answer":"4x-6","pattern":"6"},{"html":"$(2-8x) + (-1+6x)$","ansStep":"2-8x-1+6x","answer":"-2x+1","pattern":"6"},{"html":"$(-3-9x) + (-7x+2)$","ansStep":"-3-9x-7x+2","answer":"-16x-1","pattern":"5"},{"html":"$(4x-7) + (-3-2x)$","ansStep":"4x-7-3-2x","answer":"2x-10","pattern":"4"},{"html":"$5x + (2x+1)$","ansStep":"5x+2x+1","answer":"7x-3","pattern":"1"},{"html":"$-8 + (3x-3)$","ansStep":"-8+3x-3","answer":"-5x-11","pattern":"2"},{"html":"$(-9x+6) + (x-4)$","ansStep":"-9x+6+x-4","answer":"-8x+2","pattern":"3"},{"html":"$(-3x+9) + (-5+x)$","ansStep":"-3x+9-5+x","answer":"-2x+4","pattern":"4"},{"html":"$-9 + (4x-6)$","ansStep":"-9+4x-6","answer":"9x-15","pattern":"2"},{"html":"$(5+9x) + (-2x+2)$","ansStep":"5+9x-2x+2","answer":"7x+7","pattern":"5"},{"html":"$(8x+3) + (5x-2)$","ansStep":"8x+3+5x-2","answer":"13x+1","pattern":"3"},{"html":"$(-9-4x) + (-3+2x)$","ansStep":"-9-4x-3+2x","answer":"-2x-12","pattern":"6"},{"html":"$-3x + (2x+3)$","ansStep":"-3x+2x+3","answer":"-x+10","pattern":"1"},{"html":"$9 + (3x+2)$","ansStep":"9+3x+2","answer":"8x+11","pattern":"2"},{"html":"$(-9x-6) + (1-3x)$","ansStep":"-9x-6+1-3x","answer":"-12x-5","pattern":"4"},{"html":"$(5+4x) + (2x+1)$","ansStep":"5+4x+2x+1","answer":"6x+6","pattern":"5"},{"html":"$-9x + (2x+2)$","ansStep":"-9x+2x+2","answer":"-7x+6","pattern":"1"},{"html":"$(-9-4x) + (-8-2x)$","ansStep":"-9-4x-8-2x","answer":"-6x-17","pattern":"6"},{"html":"$(9x-4) + (-3x+2)$","ansStep":"9x-4-3x+2","answer":"6x-2","pattern":"3"},{"html":"$5 + (2x+6)$","ansStep":"5+2x+6","answer":"-4x+11","pattern":"2"},{"html":"$(2+8x) + (-2x+4)$","ansStep":"2+8x-2x+4","answer":"6x+6","pattern":"5"},{"html":"$(-5x+5) + (-5x+9)$","ansStep":"-5x+5-5x+9","answer":"-10x+14","pattern":"3"},{"html":"$9x + (-5x-4)$","ansStep":"9x-5x-4","answer":"4x-11","pattern":"1"},{"html":"$(-1-7x) + (-4+x)$","ansStep":"-1-7x-4+x","answer":"-6x-5","pattern":"6"},{"html":"$(-4x-1) + (6-x)$","ansStep":"-4x-1+6-x","answer":"-5x+5","pattern":"4"},{"html":"$(1+4x) + (7-3x)$","ansStep":"1+4x+7-3x","answer":"x+8","pattern":"6"},{"html":"$(-9+5x) + (-9x+7)$","ansStep":"-9+5x-9x+7","answer":"-4x-2","pattern":"5"},{"html":"$-1 + (-5x+5)$","ansStep":"-1-5x+5","answer":"-11x+4","pattern":"2"},{"html":"$(9x+1) + (-4x+6)$","ansStep":"9x+1-4x+6","answer":"5x+7","pattern":"3"},{"html":"$(5x-1) + (-1-9x)$","ansStep":"5x-1-1-9x","answer":"-4x-2","pattern":"4"},{"html":"$7x + (9x+7)$","ansStep":"7x+9x+7","answer":"16x+15","pattern":"1"},{"html":"$(x-4) + (7-8x)$","ansStep":"x-4+7-8x","answer":"-7x+3","pattern":"4"},{"html":"$(1-8x) + (-9+9x)$","ansStep":"1-8x-9+9x","answer":"x-8","pattern":"6"},{"html":"$-5 + (9x-1)$","ansStep":"-5+9x-1","answer":"16x-6","pattern":"2"},{"html":"$3x + (-3x+5)$","ansStep":"3x-3x+5","answer":"2","pattern":"1"},{"html":"$(-9-9x) + (8x+6)$","ansStep":"-9-9x+8x+6","answer":"-x-3","pattern":"5"},{"html":"$(8x+7) + (-2x-2)$","ansStep":"8x+7-2x-2","answer":"6x+5","pattern":"3"},{"html":"$(5+7x) + (7x+7)$","ansStep":"5+7x+7x+7","answer":"14x+12","pattern":"5"},{"html":"$(5x-3) + (-2x-6)$","ansStep":"5x-3-2x-6","answer":"3x-9","pattern":"3"},{"html":"$(-7-5x) + (7+2x)$","ansStep":"-7-5x+7+2x","answer":"-3x","pattern":"6"},{"html":"$7 + (5x-4)$","ansStep":"7+5x-4","answer":"3","pattern":"2"},{"html":"$-9x + (-x+9)$","ansStep":"-9x-x+9","answer":"-10x+7","pattern":"1"},{"html":"$(-9x+9) + (5-x)$","ansStep":"-9x+9+5-x","answer":"-10x+14","pattern":"4"},{"html":"$-3x + (5x-1)$","ansStep":"-3x+5x-1","answer":"2x+6","pattern":"1"},{"html":"$(-5-2x) + (-6+3x)$","ansStep":"-5-2x-6+3x","answer":"x-11","pattern":"6"},{"html":"$1 + (-6x-9)$","ansStep":"1-6x-9","answer":"3x-8","pattern":"2"},{"html":"$(5x-4) + (8-9x)$","ansStep":"5x-4+8-9x","answer":"-4x+4","pattern":"4"},{"html":"$(9-5x) + (-3x+4)$","ansStep":"9-5x-3x+4","answer":"-8x+13","pattern":"5"},{"html":"$(-9x+7) + (9x-9)$","ansStep":"-9x+7+9x-9","answer":"-2","pattern":"3"},{"html":"$(-8+9x) + (-7+4x)$","ansStep":"-8+9x-7+4x","answer":"13x-15","pattern":"6"},{"html":"$(-3x+7) + (1+4x)$","ansStep":"-3x+7+1+4x","answer":"x+8","pattern":"4"},{"html":"$(9x-3) + (-6x-7)$","ansStep":"9x-3-6x-7","answer":"3x-10","pattern":"3"},{"html":"$-7 + (2x+3)$","ansStep":"-7+2x+3","answer":"-2x-4","pattern":"2"},{"html":"$(2-3x) + (4x+8)$","ansStep":"2-3x+4x+8","answer":"x+10","pattern":"5"},{"html":"$7x + (-8x-8)$","ansStep":"7x-8x-8","answer":"-x-11","pattern":"1"},{"html":"$-4 + (2x-3)$","ansStep":"-4+2x-3","answer":"10x-7","pattern":"2"},{"html":"$(-7+7x) + (-4x+2)$","ansStep":"-7+7x-4x+2","answer":"3x-5","pattern":"5"},{"html":"$7x + (9x-2)$","ansStep":"7x+9x-2","answer":"16x-4","pattern":"1"},{"html":"$(x+6) + (7-5x)$","ansStep":"x+6+7-5x","answer":"-4x+13","pattern":"4"},{"html":"$(-9+x) + (-6+4x)$","ansStep":"-9+x-6+4x","answer":"5x-15","pattern":"6"},{"html":"$(x+9) + (x+9)$","ansStep":"x+9+x+9","answer":"2x+18","pattern":"3"},{"html":"$(-4+7x) + (7-7x)$","ansStep":"-4+7x+7-7x","answer":"3","pattern":"6"},{"html":"$(-6x-5) + (8+9x)$","ansStep":"-6x-5+8+9x","answer":"3x+3","pattern":"4"},{"html":"$-8 + (6x+1)$","ansStep":"-8+6x+1","answer":"5x-7","pattern":"2"},{"html":"$-2x + (2x-1)$","ansStep":"-2x+2x-1","answer":"-9","pattern":"1"},{"html":"$(-6x-4) + (-4x+4)$","ansStep":"-6x-4-4x+4","answer":"-10x","pattern":"3"},{"html":"$(-3-6x) + (8x+9)$","ansStep":"-3-6x+8x+9","answer":"2x+6","pattern":"5"},{"html":"$(-5-2x) + (-8+7x)$","ansStep":"-5-2x-8+7x","answer":"5x-13","pattern":"6"},{"html":"$-7x + (-x+3)$","ansStep":"-7x-x+3","answer":"-8x+2","pattern":"1"},{"html":"$(9+7x) + (8x-1)$","ansStep":"9+7x+8x-1","answer":"15x+8","pattern":"5"},{"html":"$(-9x-8) + (-8-6x)$","ansStep":"-9x-8-8-6x","answer":"-15x-16","pattern":"4"},{"html":"$-8 + (-7x-5)$","ansStep":"-8-7x-5","answer":"-x-13","pattern":"2"},{"html":"$(-4x-1) + (8x-7)$","ansStep":"-4x-1+8x-7","answer":"4x-8","pattern":"3"},{"html":"$(-9+7x) + (-5-3x)$","ansStep":"-9+7x-5-3x","answer":"4x-14","pattern":"6"},{"html":"$(9-x) + (-7x+5)$","ansStep":"9-x-7x+5","answer":"-8x+14","pattern":"5"},{"html":"$-4x + (-9x-1)$","ansStep":"-4x-9x-1","answer":"-13x-9","pattern":"1"},{"html":"$8 + (3x-8)$","ansStep":"8+3x-8","answer":"0","pattern":"2"},{"html":"$(-2x-1) + (-9-7x)$","ansStep":"-2x-1-9-7x","answer":"-9x-10","pattern":"4"},{"html":"$(3x+1) + (-6x+4)$","ansStep":"3x+1-6x+4","answer":"-3x+5","pattern":"3"},{"html":"$(-4+4x) + (3x+7)$","ansStep":"-4+4x+3x+7","answer":"7x+3","pattern":"5"},{"html":"$(-9x+2) + (-3-8x)$","ansStep":"-9x+2-3-8x","answer":"-17x-1","pattern":"4"},{"html":"$(-6x+3) + (-4x+6)$","ansStep":"-6x+3-4x+6","answer":"-10x+9","pattern":"3"},{"html":"$-9x + (-4x-3)$","ansStep":"-9x-4x-3","answer":"-13x-11","pattern":"1"},{"html":"$5 + (5x-7)$","ansStep":"5+5x-7","answer":"-4x-2","pattern":"2"},{"html":"$(1+3x) + (-7+3x)$","ansStep":"1+3x-7+3x","answer":"6x-6","pattern":"6"},{"html":"$(-6+5x) + (2x+6)$","ansStep":"-6+5x+2x+6","answer":"7x","pattern":"5"},{"html":"$(4x-8) + (-8x+7)$","ansStep":"4x-8-8x+7","answer":"-4x-1","pattern":"3"},{"html":"$(-8x-9) + (1-x)$","ansStep":"-8x-9+1-x","answer":"-9x-8","pattern":"4"},{"html":"$(-8-8x) + (-8+6x)$","ansStep":"-8-8x-8+6x","answer":"-2x-16","pattern":"6"},{"html":"$9x + (2x+3)$","ansStep":"9x+2x+3","answer":"11x","pattern":"1"},{"html":"$-4 + (-2x-4)$","ansStep":"-4-2x-4","answer":"-x-8","pattern":"2"},{"html":"$(4+2x) + (5-3x)$","ansStep":"4+2x+5-3x","answer":"-x+9","pattern":"6"},{"html":"$(9x-6) + (-5-4x)$","ansStep":"9x-6-5-4x","answer":"5x-11","pattern":"4"},{"html":"$-5 + (8x-1)$","ansStep":"-5+8x-1","answer":"10x-6","pattern":"2"},{"html":"$(8+4x) + (8x+6)$","ansStep":"8+4x+8x+6","answer":"12x+14","pattern":"5"},{"html":"$-4x + (9x-9)$","ansStep":"-4x+9x-9","answer":"5x-5","pattern":"1"},{"html":"$(4x+6) + (-8x-9)$","ansStep":"4x+6-8x-9","answer":"-4x-3","pattern":"3"},{"html":"$(-2+8x) + (8x-1)$","ansStep":"-2+8x+8x-1","answer":"16x-3","pattern":"5"},{"html":"$(7x-2) + (3x-1)$","ansStep":"7x-2+3x-1","answer":"10x-3","pattern":"3"},{"html":"$(6-9x) + (5-2x)$","ansStep":"6-9x+5-2x","answer":"-11x+11","pattern":"6"},{"html":"$-9 + (-5x-2)$","ansStep":"-9-5x-2","answer":"-14x-11","pattern":"2"},{"html":"$x + (6x+3)$","ansStep":"x+6x+3","answer":"7x+10","pattern":"1"},{"html":"$(-7x+4) + (-1+4x)$","ansStep":"-7x+4-1+4x","answer":"-3x+3","pattern":"4"},{"html":"$9x + (4x+4)$","ansStep":"9x+4x+4","answer":"13x+1","pattern":"1"},{"html":"$(5x-6) + (-3-5x)$","ansStep":"5x-6-3-5x","answer":"-9","pattern":"4"},{"html":"$(2+7x) + (7x-4)$","ansStep":"2+7x+7x-4","answer":"14x-2","pattern":"5"},{"html":"$(4x+8) + (-9x-6)$","ansStep":"4x+8-9x-6","answer":"-5x+2","pattern":"3"},{"html":"$(-7-3x) + (1-x)$","ansStep":"-7-3x+1-x","answer":"-4x-6","pattern":"6"},{"html":"$-3 + (-6x+4)$","ansStep":"-3-6x+4","answer":"-15x+1","pattern":"2"},{"html":"$(8+6x) + (-2x+4)$","ansStep":"8+6x-2x+4","answer":"4x+12","pattern":"5"},{"html":"$-7x + (-3x-5)$","ansStep":"-7x-3x-5","answer":"-10x+1","pattern":"1"},{"html":"$(1-8x) + (7-8x)$","ansStep":"1-8x+7-8x","answer":"-16x+8","pattern":"6"},{"html":"$(8x-1) + (-x+6)$","ansStep":"8x-1-x+6","answer":"7x+5","pattern":"3"},{"html":"$(-4x+7) + (-5+9x)$","ansStep":"-4x+7-5+9x","answer":"5x+2","pattern":"4"},{"html":"$-9 + (9x-8)$","ansStep":"-9+9x-8","answer":"3x-17","pattern":"2"},{"html":"$(-6+6x) + (6-4x)$","ansStep":"-6+6x+6-4x","answer":"2x","pattern":"6"},{"html":"$(-6x-5) + (-3+2x)$","ansStep":"-6x-5-3+2x","answer":"-4x-8","pattern":"4"},{"html":"$(6x+9) + (-2x+3)$","ansStep":"6x+9-2x+3","answer":"4x+12","pattern":"3"},{"html":"$6x + (-x+5)$","ansStep":"6x-x+5","answer":"5x+1","pattern":"1"},{"html":"$(-7-3x) + (x-4)$","ansStep":"-7-3x+x-4","answer":"-2x-11","pattern":"5"},{"html":"$-1 + (-5x-5)$","ansStep":"-1-5x-5","answer":"x-6","pattern":"2"},{"html":"$(2x-3) + (2-8x)$","ansStep":"2x-3+2-8x","answer":"-6x-1","pattern":"4"},{"html":"$(-8+2x) + (-9x-7)$","ansStep":"-8+2x-9x-7","answer":"-7x-15","pattern":"5"},{"html":"$(-7-5x) + (2+3x)$","ansStep":"-7-5x+2+3x","answer":"-2x-5","pattern":"6"},{"html":"$-3x + (-6x-7)$","ansStep":"-3x-6x-7","answer":"-9x-11","pattern":"1"},{"html":"$(4x+2) + (2x+3)$","ansStep":"4x+2+2x+3","answer":"6x+5","pattern":"3"},{"html":"$1 + (-2x-9)$","ansStep":"1-2x-9","answer":"6x-8","pattern":"2"},{"html":"$(1-7x) + (-7x+4)$","ansStep":"1-7x-7x+4","answer":"-14x+5","pattern":"5"},{"html":"$-x + (9x-5)$","ansStep":"-x+9x-5","answer":"8x","pattern":"1"},{"html":"$(6x-6) + (-6-9x)$","ansStep":"6x-6-6-9x","answer":"-3x-12","pattern":"4"},{"html":"$(-6x+4) + (-8x-9)$","ansStep":"-6x+4-8x-9","answer":"-14x-5","pattern":"3"},{"html":"$-3 + (-x+6)$","ansStep":"-3-x+6","answer":"-3x+3","pattern":"2"},{"html":"$(7+9x) + (1-5x)$","ansStep":"7+9x+1-5x","answer":"4x+8","pattern":"6"},{"html":"$-1 + (-5x+7)$","ansStep":"-1-5x+7","answer":"-7x+6","pattern":"2"},{"html":"$(2+x) + (-6x+4)$","ansStep":"2+x-6x+4","answer":"-5x+6","pattern":"5"},{"html":"$(-8x+7) + (-4-8x)$","ansStep":"-8x+7-4-8x","answer":"-16x+3","pattern":"4"},{"html":"$(9+5x) + (-7+7x)$","ansStep":"9+5x-7+7x","answer":"12x+2","pattern":"6"},{"html":"$(x-3) + (3x-2)$","ansStep":"x-3+3x-2","answer":"4x-5","pattern":"3"},{"html":"$7x + (x+8)$","ansStep":"7x+x+8","answer":"8x+3","pattern":"1"},{"html":"$(-5-9x) + (1+5x)$","ansStep":"-5-9x+1+5x","answer":"-4x-4","pattern":"6"},{"html":"$(7-2x) + (-6x+3)$","ansStep":"7-2x-6x+3","answer":"-8x+10","pattern":"5"},{"html":"$(-2x+9) + (9x+8)$","ansStep":"-2x+9+9x+8","answer":"7x+17","pattern":"3"},{"html":"$(-8x-3) + (-5+3x)$","ansStep":"-8x-3-5+3x","answer":"-5x-8","pattern":"4"},{"html":"$-x + (4x-1)$","ansStep":"-x+4x-1","answer":"3x-10","pattern":"1"},{"html":"$-6 + (2x+1)$","ansStep":"-6+2x+1","answer":"6x-5","pattern":"2"},{"html":"$-3x + (-x+8)$","ansStep":"-3x-x+8","answer":"-4x+12","pattern":"1"},{"html":"$(6-8x) + (-3x+5)$","ansStep":"6-8x-3x+5","answer":"-11x+11","pattern":"5"},{"html":"$(-7-9x) + (6-3x)$","ansStep":"-7-9x+6-3x","answer":"-12x-1","pattern":"6"},{"html":"$9 + (x-3)$","ansStep":"9+x-3","answer":"-2x+6","pattern":"2"},{"html":"$(-2x-8) + (5+3x)$","ansStep":"-2x-8+5+3x","answer":"x-3","pattern":"4"},{"html":"$(-9x-2) + (x+7)$","ansStep":"-9x-2+x+7","answer":"-8x+5","pattern":"3"},{"html":"$(6x+2) + (-2-3x)$","ansStep":"6x+2-2-3x","answer":"3x","pattern":"4"},{"html":"$-3x + (9x+9)$","ansStep":"-3x+9x+9","answer":"6x+12","pattern":"1"},{"html":"$(2-3x) + (-4x+4)$","ansStep":"2-3x-4x+4","answer":"-7x+6","pattern":"5"},{"html":"$(4x-3) + (-8x+6)$","ansStep":"4x-3-8x+6","answer":"-4x+3","pattern":"3"},{"html":"$(4-5x) + (-2-9x)$","ansStep":"4-5x-2-9x","answer":"-14x+2","pattern":"6"},{"html":"$8 + (3x+1)$","ansStep":"8+3x+1","answer":"10x+9","pattern":"2"},{"html":"$-2 + (-3x-8)$","ansStep":"-2-3x-8","answer":"-x-10","pattern":"2"},{"html":"$(5+2x) + (-5x-9)$","ansStep":"5+2x-5x-9","answer":"-3x-4","pattern":"5"},{"html":"$(-5-5x) + (-3+x)$","ansStep":"-5-5x-3+x","answer":"-4x-8","pattern":"6"},{"html":"$-4x + (-5x-4)$","ansStep":"-4x-5x-4","answer":"-9x-9","pattern":"1"},{"html":"$(-2x+2) + (6x-9)$","ansStep":"-2x+2+6x-9","answer":"4x-7","pattern":"3"},{"html":"$(2x+6) + (-9-6x)$","ansStep":"2x+6-9-6x","answer":"-4x-3","pattern":"4"},{"html":"$(-1-7x) + (2-7x)$","ansStep":"-1-7x+2-7x","answer":"-14x+1","pattern":"6"},{"html":"$(-4-9x) + (-6x+3)$","ansStep":"-4-9x-6x+3","answer":"-15x-1","pattern":"5"},{"html":"$6 + (-7x+2)$","ansStep":"6-7x+2","answer":"-12x+8","pattern":"2"},{"html":"$(-5x+2) + (-8x-5)$","ansStep":"-5x+2-8x-5","answer":"-13x-3","pattern":"3"},{"html":"$(x+5) + (7+5x)$","ansStep":"x+5+7+5x","answer":"6x+12","pattern":"4"},{"html":"$3x + (6x-4)$","ansStep":"3x+6x-4","answer":"9x-8","pattern":"1"}];

function randInt(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }
function randRangeExcludeZero(min, max) { let val = 0; while (val === 0) val = randInt(min, max); return val; }

function generateQuizData() {
        let list = [];

        function formatTerm(coef, isFirst) {
            if (coef === 0) return "";
            let res = "";
            if (coef === 1) res = "x";
            else if (coef === -1) res = "-x";
            else res = coef + "x";

            if (!isFirst && coef > 0) return "+" + res;
            return res;
        }

        function formatNum(num, isFirst) {
            if (num === 0) return "";
            if (!isFirst && num > 0) return "+" + num;
            return String(num);
        }

        // カッコ内の文字列を生成
        function makeExprText(c1, c2, isXFirst) {
            if (isXFirst) {
                let t1 = formatTerm(c1, true);
                let t2 = formatNum(c2, t1 === "");
                return t1 + t2;
            } else {
                let t1 = formatNum(c1, true);
                let t2 = formatTerm(c2, t1 === "");
                return t1 + t2;
            }
        }

        // カッコを外した時の後半部分の結合用（先頭が正なら+を補う）
        function makeExprIntermediate(c1, c2, isXFirst) {
            if (isXFirst) {
                let t1 = formatTerm(c1, false);
                let t2 = formatNum(c2, false);
                return t1 + t2;
            } else {
                let t1 = formatNum(c1, false);
                let t2 = formatTerm(c2, false);
                return t1 + t2;
            }
        }

        for (let i = 0; i < 6; i++) {
            let qText = "";
            let correctIntermediate = "";
            let correctAnswer = "";

            // 問1〜3は正の数のみ(1〜9)、問4〜6は正負の数(-9〜9、0を除く)
            let A, B, C, D;
            if (i < 3) {
                A = randInt(1, 9);
                B = randInt(1, 9);
                C = randInt(1, 9);
                D = randInt(1, 9);
            } else {
                A = randRangeExcludeZero(-9, 9);
                B = randRangeExcludeZero(-9, 9);
                C = randRangeExcludeZero(-9, 9);
                D = randRangeExcludeZero(-9, 9);
            }

            if (i === 0) {
                // 問1： M + (M + N) -> Ax + (Bx + C)
                let expr = makeExprText(B, C, true);
                qText = `${formatTerm(A, true)} + (${expr})`;
                correctIntermediate = formatTerm(A, true) + makeExprIntermediate(B, C, true);

                let totalX = A + B;
                let totalNum = C;
                let tx = formatTerm(totalX, true);
                let tn = formatNum(totalNum, tx === "");
                correctAnswer = (tx + tn === "") ? "0" : tx + tn;

            } else if (i === 1) {
                // 問2： N + (M + N) -> A + (Bx + C)
                let expr = makeExprText(B, C, true);
                qText = `${formatNum(A, true)} + (${expr})`;
                correctIntermediate = formatNum(A, true) + makeExprIntermediate(B, C, true);

                let totalX = B;
                let totalNum = A + C;
                let tx = formatTerm(totalX, true);
                let tn = formatNum(totalNum, tx === "");
                correctAnswer = (tx + tn === "") ? "0" : tx + tn;

            } else if (i === 2) {
                // 問3 ： (M + N) + (M + N) -> (Ax + B) + (Cx + D)
                let expr1 = makeExprText(A, B, true);
                let expr2 = makeExprText(C, D, true);
                qText = `(${expr1}) + (${expr2})`;
                correctIntermediate = expr1 + makeExprIntermediate(C, D, true);

                let totalX = A + C;
                let totalNum = B + D;
                let tx = formatTerm(totalX, true);
                let tn = formatNum(totalNum, tx === "");
                correctAnswer = (tx + tn === "") ? "0" : tx + tn;

            } else if (i === 3) {
                // 問4 ： (M + N) + (N + M) -> (Ax + B) + (C + Dx)
                let expr1 = makeExprText(A, B, true);
                let expr2 = makeExprText(C, D, false);
                qText = `(${expr1}) + (${expr2})`;
                correctIntermediate = expr1 + makeExprIntermediate(C, D, false);

                let totalX = A + D;
                let totalNum = B + C;
                let tx = formatTerm(totalX, true);
                let tn = formatNum(totalNum, tx === "");
                correctAnswer = (tx + tn === "") ? "0" : tx + tn;

            } else if (i === 4) {
                // 問5 ： (N + M) + (M + N) -> (A + Bx) + (Cx + D)
                let expr1 = makeExprText(A, B, false);
                let expr2 = makeExprText(C, D, true);
                qText = `(${expr1}) + (${expr2})`;
                correctIntermediate = expr1 + makeExprIntermediate(C, D, true);

                let totalX = B + C;
                let totalNum = A + D;
                let tx = formatTerm(totalX, true);
                let tn = formatNum(totalNum, tx === "");
                correctAnswer = (tx + tn === "") ? "0" : tx + tn;

            } else if (i === 5) {
                // 問6 ： (N + M) + (N + M) -> (A + Bx) + (C + Dx)
                let expr1 = makeExprText(A, B, false);
                let expr2 = makeExprText(C, D, false);
                qText = `(${expr1}) + (${expr2})`;
                correctIntermediate = expr1 + makeExprIntermediate(C, D, false);

                let totalX = B + D;
                let totalNum = A + C;
                let tx = formatTerm(totalX, true);
                let tn = formatNum(totalNum, tx === "");
                correctAnswer = (tx + tn === "") ? "0" : tx + tn;
            }

            list.push({
                html: `$${qText}$`,
                ansStep: correctIntermediate,
                intermediate: correctIntermediate,
                answer: correctAnswer
            });
        }
        return list;
    }
