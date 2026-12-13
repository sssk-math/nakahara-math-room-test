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
        sendPrompt: "全問終了！<br>もう一回・・・[N]<br>戻る・・・[Backspace]",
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

function seededShuffle(list,seed){
  let s=seed>>>0,a=list.slice();
  const rnd=()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296};
  for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
  return a;
}
function fixedTerm(v,first){
  if(v===0)return "";
  const t=v===1?"x":v===-1?"-x":v+"x";
  return !first&&v>0?"+"+t:t;
}
function fixedNum(v,first){
  if(v===0)return "";
  return !first&&v>0?"+"+String(v):String(v);
}
function makeFixedQuestion(p,A,B,C,D){
  let L="",R="",mid="",x=0,n=0;
  if(p===1){
    L=fixedTerm(A,true);R=fixedTerm(B,true)+fixedNum(C,false);
    mid=L+fixedTerm(B,false)+fixedNum(C,false);x=A+B;n=C;
  }else if(p===2){
    L=fixedNum(A,true);R=fixedTerm(B,true)+fixedNum(C,false);
    mid=L+fixedTerm(B,false)+fixedNum(C,false);x=B;n=A+C;
  }else if(p===3){
    L=fixedTerm(A,true)+fixedNum(B,false);R=fixedTerm(C,true)+fixedNum(D,false);
    mid=L+fixedTerm(C,false)+fixedNum(D,false);x=A+C;n=B+D;
  }else if(p===4){
    L=fixedTerm(A,true)+fixedNum(B,false);R=fixedNum(C,true)+fixedTerm(D,false);
    mid=L+fixedNum(C,false)+fixedTerm(D,false);x=A+D;n=B+C;
  }else if(p===5){
    L=fixedNum(A,true)+fixedTerm(B,false);R=fixedTerm(C,true)+fixedNum(D,false);
    mid=L+fixedTerm(C,false)+fixedNum(D,false);x=B+C;n=A+D;
  }else{
    L=fixedNum(A,true)+fixedTerm(B,false);R=fixedNum(C,true)+fixedTerm(D,false);
    mid=L+fixedNum(C,false)+fixedTerm(D,false);x=B+D;n=A+C;
  }
  const tx=fixedTerm(x,true),tn=fixedNum(n,tx===""),answer=(tx+tn)||"0";
  const question=p<=2?L+" + ("+R+")":"("+L+") + ("+R+")";
  return {html:`$${question}$`,ansStep:mid,intermediate:mid,answer,pattern:String(p),coefficients:[A,B,C,D]};
}
let FIXED_PROBLEMS=[];
function initializeFixedProblems(){
  const values=[];
  for(let a=-9;a<=9;a++)for(let b=-9;b<=9;b++)for(let c=-9;c<=9;c++)for(let d=-9;d<=9;d++){
    if(a&&b&&c&&d)values.push([a,b,c,d]);
  }
  const used=new Set();
  FIXED_PROBLEMS=[];
  for(let group=0;group<50;group++){
    const filter=group<5
      ? ([a,b,c,d])=>a>0&&b>0&&c>0&&d>0&&new Set([a,b,c,d]).size===4
      : group<10
        ? ([a,b,c,d])=>a>0&&b>0&&a>c&&b>d
        : group<25
          ? ([a,b,c,d])=>Math.abs(a)>Math.abs(c)&&Math.abs(b)>Math.abs(d)
          : ()=>true;
    const chosen=[];
    for(const tuple of seededShuffle(values.filter(filter),20261212+group*7919)){
      const key=tuple.join(",");
      if(used.has(key))continue;
      used.add(key);chosen.push(tuple);
      if(chosen.length===6)break;
    }
    if(chosen.length!==6)throw Error("固定問題の係数組合せを確保できませんでした");
    const patterns=group===0?[1,2,3,4,5,6]:seededShuffle([1,2,3,4,5,6],90125+group*3571);
    const tupleByPattern=new Map();
    [1,2,3,4,5,6].forEach((pattern,index)=>tupleByPattern.set(pattern,chosen[index]));
    patterns.forEach(pattern=>FIXED_PROBLEMS.push(makeFixedQuestion(pattern,...tupleByPattern.get(pattern))));
  }
  try{
    const v=JSON.parse(localStorage.getItem(PRACTICE_PROGRESS_KEY)||"null");
    practiceProgress=Array.isArray(v)&&v.length===300?v.map(x=>x===1||x===2?x:0):new Array(300).fill(0);
  }catch(e){practiceProgress=new Array(300).fill(0)}
}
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
initializeFixedProblems();
