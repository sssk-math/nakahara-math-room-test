(function (root) {
  'use strict';

  const MATERIAL_ID = '112101';
  const MATERIAL_NAME = '正の数・負の数の加法';
  const PATTERN_IDS = Array.from({ length: 15 }, (_, i) => i);
  const clone = value => JSON.parse(JSON.stringify(value));
  const shuffle = array => {
    const result = array.slice();
    for (let i = result.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
  };

  const PATTERN_ANSWER_SIGNS = {
    0: 1, 1: 1, 2: -1, 3: 0, 4: 1, 5: -1, 6: 0, 7: -1,
    8: 1, 9: -1, 10: 0, 11: 1, 12: -1, 13: 0, 14: -1
  };

  // まとまり内は最大10,000回試行する。
  // 答えの符号3連続を優先して避け、その次に同一パターンの連続を避ける。
  // 構成を崩さずに条件を満たせない場合は、最も違反の少ない配置を返す。
  function shufflePatternGroup(ids, previousIds) {
    const prefix = Array.isArray(previousIds) ? previousIds.slice(-2) : [];
    let best = ids.slice();
    let bestScore = Infinity;
    const oneSignOnly = ids.every(id => PATTERN_ANSWER_SIGNS[id] === PATTERN_ANSWER_SIGNS[ids[0]]);
    for (let attempt = 0; attempt < 10000; attempt++) {
      const candidate = shuffle(ids);
      const sequence = prefix.concat(candidate);
      let answerRunPenalty = 0;
      let patternRunPenalty = 0;
      for (let i = 2; i < sequence.length; i++) {
        const a = sequence[i - 2], b = sequence[i - 1], c = sequence[i];
        if (PATTERN_ANSWER_SIGNS[a] === PATTERN_ANSWER_SIGNS[b] &&
            PATTERN_ANSWER_SIGNS[b] === PATTERN_ANSWER_SIGNS[c]) answerRunPenalty++;
      }
      for (let i = 1; i < candidate.length; i++) {
        if (candidate[i] === candidate[i - 1]) patternRunPenalty++;
      }
      if (prefix.length && candidate[0] === prefix[prefix.length - 1]) patternRunPenalty++;
      const score = answerRunPenalty * 100 + patternRunPenalty;
      if (score < bestScore) {
        best = candidate;
        bestScore = score;
      }
      if (score === 0 || (oneSignOnly && patternRunPenalty === 0)) return candidate;
    }
    return best;
  }
  const numberKey = n => String(n);
  const pairKey = (left, right) => `${left},${right}`;
  const emptyHistory = () => ({ version: 3, usedByPattern: {}, numberCounts: {}, cycle: 1 });

  function normalizeHistory(history, maxAbs) {
    const h = history && typeof history === 'object' ? clone(history) : emptyHistory();
    if (!h.usedByPattern || typeof h.usedByPattern !== 'object') h.usedByPattern = {};
    if (!h.numberCounts || typeof h.numberCounts !== 'object') h.numberCounts = {};
    if (!Number.isInteger(h.cycle) || h.cycle < 1) h.cycle = 1;
    for (const id of PATTERN_IDS) {
      if (!Array.isArray(h.usedByPattern[id])) h.usedByPattern[id] = [];
      h.usedByPattern[id] = [...new Set(h.usedByPattern[id].filter(v => typeof v === 'string'))];
    }
    // B案: 使用履歴・候補枯渇は出題パターンごとに独立して管理する。
    // 旧版の共有履歴 usedQuestions は移行元として各パターンへ配布しない。
    for (let n = 1; n <= maxAbs; n++) {
      const key = numberKey(n);
      if (!Number.isFinite(h.numberCounts[key]) || h.numberCounts[key] < 0) h.numberCounts[key] = 0;
    }
    h.version = 3;
    return h;
  }

  function patternSpec(patternId) {
    const specs = {
      0: ['pp', 'positive'], 1: ['pn', 'positive'], 2: ['pn', 'negative'],
      3: ['pn', 'zero'], 4: ['np', 'positive'], 5: ['np', 'negative'],
      6: ['np', 'zero'], 7: ['nn', 'negative'],
      8: ['pn', 'positive'], 9: ['pn', 'negative'], 10: ['pn', 'zero'],
      11: ['np', 'positive'], 12: ['np', 'negative'], 13: ['np', 'zero'],
      14: ['nn', 'negative']
    };
    return specs[patternId];
  }

  function allCandidates(patternId, maxAbs) {
    const [signs, answerSign] = patternSpec(patternId);
    const result = [];
    for (let a = 1; a <= maxAbs; a++) {
      for (let b = 1; b <= maxAbs; b++) {
        let left = signs[0] === 'p' ? a : -a;
        let right = signs[1] === 'p' ? b : -b;
        const answer = left + right;
        if ((answerSign === 'positive' && answer <= 0) ||
            (answerSign === 'negative' && answer >= 0) ||
            (answerSign === 'zero' && answer !== 0)) continue;
        result.push({ patternId, left, right, answer });
      }
    }
    return result;
  }

  function chooseCandidate(patternId, maxAbs, history, reserved, recentQuestions, allowReuse) {
    const all = allCandidates(patternId, maxAbs);
    const used = new Set(history.usedByPattern[patternId] || []);
    let candidates = all.filter(q => !used.has(pairKey(q.left, q.right)) && !reserved.has(pairKey(q.left, q.right)));
    // B案: このパターン固有の未使用候補が尽きた場合に限り、このパターンで再利用する。
    if (!candidates.length && allowReuse) {
      candidates = all.filter(q => !reserved.has(pairKey(q.left, q.right)));
    }
    if (!candidates.length) candidates = all;

    const violatesNumberRun = q => {
      if (recentQuestions.length < 2) return false;
      const current = new Set([Math.abs(q.left), Math.abs(q.right)]);
      const previousA = new Set([Math.abs(recentQuestions[recentQuestions.length - 1].left), Math.abs(recentQuestions[recentQuestions.length - 1].right)]);
      const previousB = new Set([Math.abs(recentQuestions[recentQuestions.length - 2].left), Math.abs(recentQuestions[recentQuestions.length - 2].right)]);
      return [...current].some(n => previousA.has(n) && previousB.has(n));
    };
    const violatesAnswerRun = q => recentQuestions.length >= 2 &&
      recentQuestions.slice(-2).every(prev => Math.sign(prev.answer) === Math.sign(q.answer));

    // 優先順位に従い、まず答え符号・数値の両方を守る。
    // 不可能な場合は数値3連続回避を先に緩和し、最後に答え符号条件も緩和する。
    let eligible = candidates.filter(q => !violatesAnswerRun(q) && !violatesNumberRun(q));
    if (!eligible.length) eligible = candidates.filter(q => !violatesAnswerRun(q));
    if (!eligible.length) eligible = candidates;

    // 数値の出現回数を候補全体で比較する。
    // 片方だけが最少の候補を無制限に優先するのではなく、
    // 2つの数値の「多い方の回数」→「合計回数」→「回数差」の順で評価する。
    // これにより、片方の数値だけが極端に多く使われる偏りを抑える。
    const scored = eligible.map(q => {
      const leftCount = history.numberCounts[numberKey(Math.abs(q.left))] || 0;
      const rightCount = history.numberCounts[numberKey(Math.abs(q.right))] || 0;
      return {
        q,
        score: [
          Math.max(leftCount, rightCount),
          leftCount + rightCount,
          Math.abs(leftCount - rightCount)
        ]
      };
    });
    scored.sort((a, b) => {
      for (let i = 0; i < a.score.length; i++) {
        if (a.score[i] !== b.score[i]) return a.score[i] - b.score[i];
      }
      return 0;
    });
    const bestScore = scored[0].score;
    const tied = scored.filter(x => x.score.every((v, i) => v === bestScore[i]));
    return tied[Math.floor(Math.random() * tied.length)].q;
  }

  function makePatternQueue(roundNumber) {
    const groups = [];
    const add = (id, count) => { for (let i = 0; i < count; i++) groups.push([id]); };
    const addGroup = ids => {
      const previousIds = groups.flat().slice(-2);
      groups.push(shufflePatternGroup(ids, previousIds));
    };
    // 5問を2パターンに分ける場合、どちらを2問・3問にするかを毎回ランダムに決める。
    const splitFive = (firstId, secondId) => {
      const firstCount = Math.random() < 0.5 ? 2 : 3;
      const secondCount = 5 - firstCount;
      addGroup([...Array(firstCount).fill(firstId), ...Array(secondCount).fill(secondId)]);
    };

    if (roundNumber === 1) {
      // 第1ブロック（1〜40問）：8パターンを指定順に各5問。
      for (const id of [0, 7, 1, 2, 3, 4, 5, 6]) add(id, 5);
      // 第2ブロック（41〜55問）：同符号、異符号・答え正、異符号・答え負。
      addGroup([0, 0, 7, 7, 7]);
      addGroup([1, 1, 4, 4, 4]);
      addGroup([2, 2, 2, 5, 5]);
      // 第3ブロック（56〜68問）：答え正6問、答え負6問、答え0が1問。
      addGroup([1, 1, 1, 4, 4, 4]);
      addGroup([2, 2, 2, 5, 5, 5]);
      addGroup([Math.random() < 0.5 ? 3 : 6]);
      // 第4ブロック（69〜100問）：8パターン各1問のセットを4回。
      for (let set = 0; set < 4; set++) addGroup([0, 1, 2, 3, 4, 5, 6, 7]);
    } else if (roundNumber === 2) {
      // 第1ブロック（1〜35問）：7パターンを指定順に各5問。
      for (const id of [8, 9, 10, 14, 11, 12, 13]) add(id, 5);
      // 第2ブロック（36〜55問）：答え正→答え負→負＋負→答え0。
      splitFive(8, 11);
      splitFive(9, 12);
      add(14, 5);
      splitFive(10, 13);
      // 第3ブロック（56〜65問）：答え正5問、答え負5問。答え0は出題しない。
      splitFive(8, 11);
      splitFive(9, 12);
      // 第4ブロック（66〜100問）：7パターン各1問のセットを5回。
      for (let set = 0; set < 5; set++) addGroup([8, 9, 10, 11, 12, 13, 14]);
    } else if (roundNumber === 3) {
      // 変更なし：15パターン各1問の15問セットを2回、その後7問セットを10回。
      const mixed15 = [0,1,2,3,4,5,6,7,8,9,10,11,12,13,14];
      addGroup(mixed15);
      addGroup(mixed15);
      for (let set = 0; set < 10; set++) addGroup([8,9,10,11,12,13,14]);
    } else {
      // 変更なし：3周目の12セットをセット単位で並べ替え、各セット内もランダム化。
      const sets = [
        [0,1,2,3,4,5,6,7,8,9,10,11,12,13,14],
        [0,1,2,3,4,5,6,7,8,9,10,11,12,13,14],
        ...Array.from({ length: 10 }, () => [8,9,10,11,12,13,14])
      ];
      for (const set of shuffle(sets)) addGroup(set);
    }
    const total = groups.reduce((sum, group) => sum + group.length, 0);
    if (total !== 100) throw new Error(`出題構成が100問ではありません: ${total}`);
    return groups;
  }

  // 問題候補を選んだ後、各まとまりの中で最大10,000回並べ替えを試す。
  // 出題パターン数・問題数は変えず、答え符号・数値・パターンの連続を減らす。
  function optimizeQuestionGroup(group, previousQuestions) {
    if (group.length < 2) return group.slice();
    const prefix = previousQuestions.slice(-2);
    const scoreOrder = candidate => {
      const sequence = prefix.concat(candidate);
      let answerRun = 0;
      let numberRun = 0;
      let patternRun = 0;
      for (let i = 2; i < sequence.length; i++) {
        if (Math.sign(sequence[i - 2].answer) === Math.sign(sequence[i - 1].answer) &&
            Math.sign(sequence[i - 1].answer) === Math.sign(sequence[i].answer)) answerRun++;
        const current = new Set([Math.abs(sequence[i].left), Math.abs(sequence[i].right)]);
        const a = new Set([Math.abs(sequence[i - 1].left), Math.abs(sequence[i - 1].right)]);
        const b = new Set([Math.abs(sequence[i - 2].left), Math.abs(sequence[i - 2].right)]);
        if ([...current].some(n => a.has(n) && b.has(n))) numberRun++;
      }
      for (let i = 1; i < sequence.length; i++) {
        if (sequence[i].patternId === sequence[i - 1].patternId) patternRun++;
      }
      return answerRun * 1000000 + numberRun * 10000 + patternRun * 100;
    };
    let best = group.slice();
    let bestScore = scoreOrder(best);
    if (bestScore === 0) return best;
    let stagnantAttempts = 0;
    for (let attempt = 0; attempt < 10000; attempt++) {
      const candidate = shuffle(group);
      const score = scoreOrder(candidate);
      if (score < bestScore) {
        best = candidate;
        bestScore = score;
        stagnantAttempts = 0;
        if (bestScore === 0) break;
      } else {
        stagnantAttempts++;
        // 改善が長く見られない場合は早期終了。最大試行回数は10,000回。
        if (stagnantAttempts >= 500) break;
      }
    }
    return best;
  }

  function buildRound(roundNumber, generationHistory) {
    const maxAbs = roundNumber >= 4 ? 20 : 9;
    let history = normalizeHistory(generationHistory, maxAbs);
    const patternGroups = makePatternQueue(roundNumber);
    const questions = {};
    const questionOrder = [];
    const reservedByPattern = {};
    PATTERN_IDS.forEach(id => reservedByPattern[id] = new Set());
    const selected = [];

    for (const patternGroup of patternGroups) {
      const groupQuestions = [];
      for (const patternId of patternGroup) {
        const q = chooseCandidate(patternId, maxAbs, history, reservedByPattern[patternId], selected.concat(groupQuestions), true);
        reservedByPattern[patternId].add(pairKey(q.left, q.right));
        groupQuestions.push(q);
        // 生成中の残り問題にも直前までの出現回数を反映する。
        history.numberCounts[numberKey(Math.abs(q.left))] = (history.numberCounts[numberKey(Math.abs(q.left))] || 0) + 1;
        history.numberCounts[numberKey(Math.abs(q.right))] = (history.numberCounts[numberKey(Math.abs(q.right))] || 0) + 1;
      }
      selected.push(...optimizeQuestionGroup(groupQuestions, selected));
    }

    selected.forEach((q, i) => {
      const id = `q${String(i + 1).padStart(3, '0')}`;
      questions[id] = q;
      questionOrder.push(id);
      const key = pairKey(q.left, q.right);
      history.usedByPattern[q.patternId].push(key);
    });
    PATTERN_IDS.forEach(id => {
      history.usedByPattern[id] = [...new Set(history.usedByPattern[id])];
    });

    // 新サイクルは、教材で使用する全パターンの候補を各パターン内で使い切った場合に開始。
    // サイクル終了は、その周で使ったパターンだけでなく15パターン全体の候補枯渇で判定する。
    const allPoolsExhausted = PATTERN_IDS.every(id => {
      const pool = allCandidates(id, maxAbs);
      const used = new Set(history.usedByPattern[id]);
      return pool.every(q => used.has(pairKey(q.left, q.right)));
    });
    if (allPoolsExhausted) {
      const nextCycle = history.cycle + 1;
      history = emptyHistory();
      history.cycle = nextCycle;
    }
    return { questions, questionOrder, generationHistory: history };
  }

  function getQuestionLabel(question) {
    if (!question || !Number.isInteger(question.left) || !Number.isInteger(question.right)) return '';
    const { patternId, left, right } = question;
    const fmt = n => n > 0 ? String(n) : `(${n})`;
    if (patternId <= 7) return `(${left > 0 ? '+' : ''}${left})+(${right > 0 ? '+' : ''}${right})`;
    return `${left < 0 ? `(${left})` : left}+${right < 0 ? `(${right})` : right}`;
  }

  function getIntermediateExpression(question) {
    if (!question) return '';
    const { patternId, left, right, answer } = question;
    if (patternId <= 7) {
      if (answer === 0) return '0';
      const sign = answer > 0 ? '+' : '-';
      const a = Math.abs(left), b = Math.abs(right);
      const sameSign = Math.sign(left) === Math.sign(right);
      const larger = Math.max(a, b);
      const smaller = Math.min(a, b);
      return sameSign ? `${sign}(${a}+${b})` : `${sign}(${larger}-${smaller})`;
    }
    const leftText = left < 0 ? String(left) : String(left);
    const rightText = right < 0 ? String(right) : `+${right}`;
    return `${leftText}${rightText}`;
  }

  function checkAnswer(question, answer) {
    if (!question || typeof answer !== 'string') return false;
    if (!/^[+-]?\d+$/.test(answer.trim())) return false;
    return Number(answer.trim()) === question.answer;
  }

  function getQuestionHint(question, incorrectCount) {
    if (!question) return '';
    if (incorrectCount <= 0) return '';
    if (incorrectCount === 1) return '正の数と負の数の符号に注目しよう。';
    return '同じ符号なら絶対値をたし、違う符号なら絶対値をひいて、大きい方の符号をつけよう。';
  }


  function generateExam({ previousExam } = {}) {
    const firstRound = generateRound({ roundNumber: 1 });
    const secondRound = generateRound({ roundNumber: 2, generationHistory: firstRound.generationHistory });
    const previousPairs = new Set();
    if (previousExam && Array.isArray(previousExam.questions)) {
      previousExam.questions.forEach(item => {
        const q = item && item.question;
        if (q && Number.isInteger(q.left) && Number.isInteger(q.right)) previousPairs.add(pairKey(q.left, q.right));
      });
    }
    const chooseByPattern = (round, patternIds) => {
      const pool = round.questionOrder.map(id => round.questions[id]);
      return patternIds.map(patternId => {
        const candidates = shuffle(pool.filter(q => q.patternId === patternId));
        if (!candidates.length) throw new Error('検定問題を生成できませんでした。patternId=' + patternId);
        return candidates.find(q => !previousPairs.has(pairKey(q.left, q.right))) || candidates[0];
      });
    };
    const firstPatterns = shuffle([1,  2, 3, 4, 5, 6, 7]).slice(0, 3);
    const ordered = chooseByPattern(firstRound, firstPatterns)
      .concat(shuffle(chooseByPattern(secondRound, [8, 9, 10, 11, 12, 13, 14])));
    const questions = {};
    const questionOrder = ordered.map((question, index) => {
      const id = 'e' + String(index + 1).padStart(3, '0');
      questions[id] = clone(question);
      return id;
    });
    return { questions, questionOrder };
  }

  function generateRound({ roundNumber, generationHistory } = {}) {
    if (!Number.isInteger(roundNumber) || roundNumber < 1) throw new Error('roundNumberは1以上の整数で指定してください。');
    return buildRound(roundNumber, generationHistory);
  }

  root.MathLabMaterial = {
    materialId: MATERIAL_ID,
    materialType: 'calculation',
    materialName: MATERIAL_NAME,
    generateRound,
    generateExam,
    getQuestionLabel,
    checkAnswer,
    getIntermediateExpression,
    getQuestionHint
  };
})(window);