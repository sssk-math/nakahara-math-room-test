import { chromium } from "playwright";
import assert from "node:assert/strict";

const baseUrl = "http://127.0.0.1:4173";
const pageIds = [
  "122101", "122102", "122103", "122104",
  "122105", "122106", "122107"
];

const browser = await chromium.launch({ headless: true });
const failures = [];

async function enterTextThroughApp(page, value) {
  await page.evaluate(text => {
    for (const character of text) {
      if (!"0123456789x+-()".includes(character)) {
        throw new Error(`自動入力で未対応の文字です: ${character}`);
      }
      pressKey(character);
    }
  }, value);
}

async function clearAnswer(page) {
  await page.locator("#clear-all-btn").click();
}

try {
  for (const id of pageIds) {
    const context = await browser.newContext();
    const page = await context.newPage();
    const pageErrors = [];
    page.setDefaultTimeout(10000);
    page.on("pageerror", error => pageErrors.push(error.message));

    try {
      const response = await page.goto(`${baseUrl}/122/${id}.html`, { waitUntil: "domcontentloaded" });
      assert.equal(response?.status(), 200, `${id}: ページがHTTP 200で開くこと`);
      await page.locator("#app-container").waitFor({ state: "visible" });
      await page.getByRole("button", { name: /問題選択/ }).click();
      await page.locator("#screen-mondai").waitFor({ state: "visible" });

      const firstProblem = page.locator("#mondai-grid-wrap .grid-cell:not([disabled])").first();
      await firstProblem.waitFor({ state: "visible" });
      await firstProblem.click();
      await page.locator("#screen-kentei").waitFor({ state: "visible" });
      await page.waitForFunction(() => {
        const formula = document.querySelector("#formula-box");
        return formula && formula.textContent.trim().length > 0;
      });

      // 1回目の誤答：ヒントが更新されること
      await enterTextThroughApp(page, "999999");
      await page.locator("#action-btn:not([disabled])").click();
      await page.waitForFunction(() => currentQuestionWrongCount === 1);
      const firstHint = await page.locator("#hint-text").innerText();
      assert.ok(firstHint.trim().length > 0, `${id}: 1回目の誤答でヒントが表示されること`);

      const expected = await page.evaluate(() => ({
        formulation: quizData[currentQuestionIndex].formulation,
        intermediate: quizData[currentQuestionIndex].intermediate,
        step: quizData[currentQuestionIndex].ansStep,
        answer: quizData[currentQuestionIndex].answer
      }));

        // ほかのページは2回の誤答で途中式入力モードへ移ること
        await clearAnswer(page);
        await enterTextThroughApp(page, "888888");
        await page.locator("#action-btn:not([disabled])").click();
        await page.waitForFunction(() => isStepMode === true);
        await page.locator("#group-expression").waitFor({ state: "visible" });

        const expectedStep = expected.step;
        assert.ok(expectedStep, `${id}: 正しい途中式データが存在すること`);
        await enterTextThroughApp(page, expectedStep);
        await page.locator("#action-btn:not([disabled])").click();
        await page.waitForFunction(() =>
          document.querySelector("#badge-expression")?.textContent.includes("正解")
        );
      

      // 正しい答えを入力し、問題が完了すること
      assert.ok(expected.answer, `${id}: 正しい答えデータが存在すること`);
      await enterTextThroughApp(page, expected.answer);
      await page.locator("#action-btn:not([disabled])").click();
      await page.waitForFunction(() => isCompleted === true);
      assert.ok(
        (await page.locator("#badge-answer").innerText()).includes("正解"),
        `${id}: 正答後に答え欄が正解表示になること`
      );

      assert.deepEqual(pageErrors, [], `${id}: JavaScript実行時エラーがないこと`);
      console.log(`PASS ${id}: 起動 → 問題選択 → 誤答ヒント → 途中式 → 正答`);
    } catch (error) {
      failures.push({ id, message: error.stack || String(error) });
      console.error(`FAIL ${id}: ${error.message}`);
    } finally {
      await context.close();
    }
  }

  // Nキー関連の検証は別途実施するため、このブラウザテストでは扱わない。

  // 追加確認1：問題選択モードの★記録、次の問題への移動、再読み込み後の保持
  {
    const context = await browser.newContext();
    const page = await context.newPage();
    page.setDefaultTimeout(10000);
    try {
      await page.goto(baseUrl + '/122/122101.html', { waitUntil: 'domcontentloaded' });
      await page.evaluate(() => localStorage.clear());
      await page.reload({ waitUntil: 'domcontentloaded' });
      await page.getByRole('button', { name: /問題選択/ }).click();
      await page.locator('#mondai-grid-wrap .grid-cell:not([disabled])').first().click();
      const answer = await page.evaluate(() => quizData[currentQuestionIndex].answer);
      await enterTextThroughApp(page, answer);
      await page.locator('#action-btn:not([disabled])').click();
      await page.waitForFunction(() => isCompleted === true);
      const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('doukou_no_wa_practice_progress_v1')));
      assert.equal(saved[0], 2, 'ノーミス正解が★として保存されること');
      await page.locator('#clear-btn').click();
      await page.waitForFunction(() => practiceCurrentIndex === 1);
      assert.match(await page.locator('#progress').first().innerText().catch(() => ''), /問題\s*2/);
      await page.locator('#clear-all-btn').click();
      await page.locator('#screen-mondai').waitFor({ state: 'visible' });
      assert.ok(await page.locator('#mondai-grid-wrap .grid-cell.star-perfect').count() >= 1, '問題一覧に★が表示されること');
      await page.reload({ waitUntil: 'domcontentloaded' });
      await page.getByRole('button', { name: /問題選択/ }).click();
      await page.locator('#mondai-grid-wrap .grid-cell.star-perfect').first().waitFor({ state: 'visible' });
      console.log('PASS 追加：★保存 → 次の問題 → 再読み込み後の進捗保持');
    } finally { await context.close(); }
  }

  // 追加確認2：途中式の手動表示、☆記録、次の問題への移動
  {
    const context = await browser.newContext();
    const page = await context.newPage();
    page.setDefaultTimeout(10000);
    try {
      await page.goto(baseUrl + '/122/122101.html', { waitUntil: 'domcontentloaded' });
      await page.evaluate(() => localStorage.clear());
      await page.reload({ waitUntil: 'domcontentloaded' });
      await page.getByRole('button', { name: /問題選択/ }).click();
      await page.locator('#mondai-grid-wrap .grid-cell:not([disabled])').first().click();
      const expected = await page.evaluate(() => ({ step: quizData[currentQuestionIndex].ansStep, answer: quizData[currentQuestionIndex].answer }));
      await page.locator('#clear-btn').click();
      await page.locator('#group-expression').waitFor({ state: 'visible' });
      assert.equal(await page.evaluate(() => isStepMode), true, '途中式ボタンで途中式入力モードになること');
      await enterTextThroughApp(page, expected.step);
      await page.locator('#action-btn:not([disabled])').click();
      await page.waitForFunction(() => activeEditorId === 'math-editor-answer');
      await enterTextThroughApp(page, expected.answer);
      await page.locator('#action-btn:not([disabled])').click();
      await page.waitForFunction(() => isCompleted === true);
      const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('doukou_no_wa_practice_progress_v1')));
      assert.equal(saved[0], 1, '途中式を使ったクリアが☆として保存されること');
      await page.locator('#clear-btn').click();
      await page.waitForFunction(() => practiceCurrentIndex === 1);
      console.log('PASS 追加：途中式の手動表示 → ☆保存 → 次の問題');
    } finally { await context.close(); }
  }


  async function typeMathLabText(page, value) {
  const editor = page.locator("#answerEditor");
  await editor.focus();
  await page.keyboard.type(String(value));
}

// MathLAB 112101：教材ロード・生成バージョン・演習保存・ステージ移行
  {
    const context = await browser.newContext();
    const page = await context.newPage();
    const pageErrors = [];
    page.setDefaultTimeout(20000);
    page.on("pageerror", error => pageErrors.push(error.message));
    await context.addInitScript(() => {
      localStorage.setItem("mathlab_number", "1234");
      localStorage.setItem("mathlab_nickname", "テストメンバー");
    });
    try {
      const response = await page.goto(`${baseUrl}/mathlab/mathlab.html?material=112101`, { waitUntil: "domcontentloaded" });
      assert.equal(response?.status(), 200, "112101: MathLABページがHTTP 200で開くこと");
      await page.locator("#appTitle").waitFor({ state: "visible" });
      await page.waitForFunction(() =>
        window.MathLabMaterial?.materialId === "112101" &&
        window.MathLabMaterial?.generationVersion === 3
      );

      const startup = await page.evaluate(() => {
        const saved = JSON.parse(localStorage.getItem("mathlab_test_112101"));
        const generatedA = window.MathLabMaterial.generateRound({ roundNumber: 3 });
        const generatedB = window.MathLabMaterial.generateRound({ roundNumber: 3 });
        return {
          materialId: window.MathLabMaterial.materialId,
          generationVersion: window.MathLabMaterial.generationVersion,
          savedRound: saved?.round?.currentRound,
          generatedCount: generatedA.questionOrder.length,
          deterministic: JSON.stringify(generatedA) === JSON.stringify(generatedB),
          generatedUniqueIds: new Set(generatedA.questionOrder).size
        };
      });
      assert.equal(startup.materialId, "112101", "教材番号が112101であること");
      assert.equal(startup.generationVersion, 3, "教材JSの生成バージョンが3であること");
      assert.equal(startup.savedRound?.generationVersion, 3, "保存された周回データが生成バージョン3であること");
      assert.equal(startup.savedRound?.problemSetId, "112101-main", "保存データの問題セットIDが一致すること");
      assert.equal(startup.savedRound?.questionOrder?.length, 100, "初期ステージが100問であること");
      assert.equal(startup.generatedCount, 100, "3周目の生成問題数が100問であること");
      assert.equal(startup.generatedUniqueIds, 100, "3周目の問題IDが重複しないこと");
      assert.equal(startup.deterministic, true, "同じ条件で生成した問題順が一致すること");

      // 途中式を使った正答が保存され、再読み込み後も一覧に反映されること
      await page.locator('[data-menu="問題演習"]').click();
      await page.locator("#selectionScreen").waitFor({ state: "visible" });
      await page.locator("#selectionGrid .selection-item").first().click();
      const firstQuestion = await page.evaluate(() => {
        const data = JSON.parse(localStorage.getItem("mathlab_test_112101"));
        const round = data.round.currentRound;
        const id = round.questionOrder[0];
        const question = round.questions[id];
        return {
          answer: String(question.answer),
          intermediate: window.MathLabMaterial.getIntermediateExpression(question),
          intermediateJudgment: window.MathLabMaterial.judgeInput({question,input:window.MathLabMaterial.getIntermediateExpression(question),roundNumber:1,mode:"practice",acceptedSteps:[],reachedStage:0})
        };
      });
      assert.deepEqual(firstQuestion.intermediateJudgment,{result:"intermediate",stage:1},"112101: 新判定APIが最初の途中式を段階1として認識すること");
      await typeMathLabText(page, firstQuestion.intermediate);
      await page.locator("#judgeDerivationButton").click();
      await page.waitForFunction(() => document.getElementById("derivationHintHeading")?.textContent === "いいね！");
      await typeMathLabText(page, firstQuestion.answer);
      await page.locator("#judgeDerivationButton").click();
      await page.waitForFunction(() => document.getElementById("derivationHintHeading")?.textContent === "ノーミスクリア！★を獲得！");
      const savedAfterAnswer = await page.evaluate(() => {
        const data = JSON.parse(localStorage.getItem("mathlab_test_112101"));
        const round = data.round.currentRound;
        return {
          progress: round.progress[round.questionOrder[0]],
          totalCorrect: data.practice.totalCorrect,
          generationVersion: round.generationVersion
        };
      });
      assert.equal(savedAfterAnswer.progress?.isCleared, true, "正答した問題がクリアとして保存されること");
      assert.equal(savedAfterAnswer.totalCorrect, 1, "正答数が保存されること");
      assert.equal(savedAfterAnswer.generationVersion, 3, "演習保存後も生成バージョン3が維持されること");
      await page.locator("#backControlButton").click();
      await page.locator("#selectionScreen").waitFor({ state: "visible" });
      await page.reload({ waitUntil: "domcontentloaded" });
      await page.locator('[data-menu="問題演習"]').click();
      await page.locator("#selectionGrid .selection-item.status-clear, #selectionGrid .selection-item.status-perfect").first().waitFor({ state: "visible" });
      assert.deepEqual(pageErrors, [], "112101: 起動・演習中にJavaScript実行時エラーがないこと");
      console.log("PASS MathLAB 112101: 教材ロード → 生成バージョン3 → 途中式・正答 → 保存・再読み込み");

    } catch (error) {
      failures.push({ id: "MathLAB 112101 演習・保存", message: error.stack || String(error) });
      console.error(`FAIL MathLAB 112101 演習・保存: ${error.message}`);
    } finally {
      await context.close();
    }
  }

  // MathLAB 112101：100問をノーミスクリアした後、次ステージへ移行できること
  {
    const context = await browser.newContext();
    const page = await context.newPage();
    const pageErrors = [];
    page.setDefaultTimeout(60000);
    page.on("pageerror", error => pageErrors.push(error.message));
    await context.addInitScript(() => {
      localStorage.setItem("mathlab_number", "1234");
      localStorage.setItem("mathlab_nickname", "テストメンバー");
    });
    try {
      const response = await page.goto(`${baseUrl}/mathlab/mathlab.html?material=112101`, { waitUntil: "domcontentloaded" });
      assert.equal(response?.status(), 200, "112101: ステージ移行テストのページがHTTP 200で開くこと");
      await page.locator("#appTitle").waitFor({ state: "visible" });
      await page.locator('[data-menu="問題演習"]').click();
      await page.locator("#selectionGrid .selection-item").first().waitFor({ state: "visible" });

      const questions = await page.evaluate(() => {
        const data = JSON.parse(localStorage.getItem("mathlab_test_112101"));
        const round = data.round.currentRound;
        return round.questionOrder.map(id => {
          const question = round.questions[id];
          return {
            answer: String(question.answer),
            intermediate: window.MathLabMaterial.getIntermediateExpression(question),
            intermediateJudgment: window.MathLabMaterial.judgeInput({question,input:window.MathLabMaterial.getIntermediateExpression(question),roundNumber:1,mode:"practice",acceptedSteps:[],reachedStage:0})
          };
        });
      });
      assert.equal(questions.length, 100, "ステージ1の解答データが100問分あること");
      assert.ok(questions.every(question => question.intermediate && question.answer),
        "100問すべてに途中式と最終解答が用意されていること");
      assert.ok(questions.every(q=>q.intermediateJudgment.result==="intermediate"&&q.intermediateJudgment.stage===1),
        "100問の途中式が新APIで段階1として認識されること");

      for (let index = 0; index < questions.length; index++) {
        // 一覧から選ぶのは最初の問題だけ。以降は「次へ」で連続して進む。
        if (index === 0) {
          await page.locator(`#selectionGrid .selection-item[data-index="${index}"]`).click();
        }

        // 各問題で途中式を正解させてから、最終解答を判定する。
        await typeMathLabText(page, questions[index].intermediate);
        await page.locator("#judgeDerivationButton").click();
        await page.waitForFunction(() =>
          document.getElementById("derivationHintHeading")?.textContent === "いいね！"
        );

        await typeMathLabText(page, questions[index].answer);
        await page.locator("#judgeDerivationButton").click();
        await page.waitForFunction(() => {
          const button = document.getElementById("judgeDerivationButton");
          return button?.textContent.trim() === "終了" && button.disabled;
        });
        await page.locator("#stepControlButton").click();
        if (index < questions.length - 1) {
          await page.locator("#practiceScreen").waitFor({ state: "visible" });
          await page.waitForFunction(() =>
            document.getElementById("judgeDerivationButton")?.textContent.trim() === "判定"
          );
        }
      }

      await page.locator("#selectionScreen").waitFor({ state: "visible" });
      await page.locator("#selectionNext").click();
      await page.locator("#stageAdvanceDialog").waitFor({ state: "visible" });
      await page.locator("#stageAdvanceDialog button").click();
      await page.waitForFunction(() => {
        const data = JSON.parse(localStorage.getItem("mathlab_test_112101"));
        return data?.round?.currentRound?.roundNumber === 2;
      });
      const nextStage = await page.evaluate(() => {
        const data = JSON.parse(localStorage.getItem("mathlab_test_112101"));
        return {
          roundNumber: data.round.currentRound.roundNumber,
          questionCount: data.round.currentRound.questionOrder.length,
          generationVersion: data.round.currentRound.generationVersion,
          completedRecord: data.round.roundRecords.find(record => record.roundNumber === 1)
        };
      });
      assert.equal(nextStage.roundNumber, 2, "100問クリア後にステージ2へ移行すること");
      assert.equal(nextStage.questionCount, 100, "ステージ2も100問生成されること");
      assert.equal(nextStage.generationVersion, 3, "ステージ2も生成バージョン3であること");
      assert.equal(nextStage.completedRecord?.noMissClearCount, 100, "ステージ1のノーミスクリア記録が100問で保存されること");
      assert.equal(nextStage.completedRecord?.clearCount, 0, "ステージ1のミスありクリア記録が0問であること");
      assert.deepEqual(pageErrors, [], "112101: 100問演習・ステージ移行中にJavaScript実行時エラーがないこと");
      console.log("PASS MathLAB 112101: ステージ1を100問ノーミスクリア → 記録保存 → ステージ2へ移行");
    } catch (error) {
      failures.push({ id: "MathLAB 112101 ステージ移行", message: error.stack || String(error) });
      console.error(`FAIL MathLAB 112101 ステージ移行: ${error.message}`);
    } finally {
      await context.close();
    }
  }


  // MathLAB 112101：検定の完了・集計・履歴・直近レビュー
  {
    const context = await browser.newContext();
    const page = await context.newPage();
    const pageErrors = [];
    page.setDefaultTimeout(20000);
    page.on("pageerror", error => pageErrors.push(error.message));
    await context.addInitScript(() => {
      localStorage.setItem("mathlab_number", "1234");
      localStorage.setItem("mathlab_nickname", "検定テスト");
    });
    try {
      await page.goto(`${baseUrl}/mathlab/mathlab.html?material=112101`, { waitUntil: "domcontentloaded" });
      await page.locator("#appTitle").waitFor({ state: "visible" });
      await page.waitForFunction(() => window.MathLabMaterial?.materialId === "112101");
      await page.evaluate(() => {
        const generate = window.MathLabMaterial.generateExam.bind(window.MathLabMaterial);
        window.__capturedExam = null;
        window.MathLabMaterial.generateExam = options => {
          const result = generate(options);
          window.__capturedExam = JSON.parse(JSON.stringify(result));
          return result;
        };
      });

      await page.locator('[data-menu="検定に挑戦"]').click();
      await page.locator("#practiceScreen").waitFor({ state: "visible" });
      assert.equal(await page.locator("#judgeDerivationButton").innerText(), "開始",
        "検定開始画面に「開始」が表示されること");
      assert.equal(await page.locator("#stepControlButton").innerText(), "直近",
        "検定開始画面に「直近」が表示されること");
      await page.locator("#judgeDerivationButton").click();
      await page.waitForFunction(() => window.__capturedExam?.questionOrder?.length === 10);
      await page.waitForFunction(() =>
        document.querySelector("#practiceScreen .question-label")?.textContent.includes("第 1 問")
      );
      const examQuestions = await page.evaluate(() => {
        const exam = window.__capturedExam;
        return exam.questionOrder.map(id => {
          const question = exam.questions[id];
          return {
            answer: String(question.answer),
            intermediate: window.MathLabMaterial.getIntermediateExpression(question),
            intermediateJudgment: window.MathLabMaterial.judgeInput({question,input:window.MathLabMaterial.getIntermediateExpression(question),roundNumber:2,mode:"exam",acceptedSteps:[],reachedStage:0})
          };
        });
      });
      assert.equal(examQuestions.length, 10, "検定問題が10問生成されること");
      assert.ok(examQuestions.every(q => q.answer && q.intermediate),
        "10問すべてに最終解答と途中式があること");
      assert.ok(examQuestions.every(q=>q.intermediateJudgment.result==="intermediate"&&q.intermediateJudgment.stage===1),
        "検定10問の途中式が新APIで段階1として認識されること");
      assert.equal(await page.locator("#examElapsedDisplay").innerText(), "5:00",
        "検定開始時に制限時間が5:00であること");
      assert.equal(await page.locator("#rowTimerDisplay").innerText(), "30.0",
        "各問題の制限時間が30秒であること");

      for (let index = 0; index < examQuestions.length; index++) {
        if (index === 0) {
          // 新仕様ではミスごとにLPを1つ消費し、検定中の途中式は強制しない。
          for (const [wrong, remaining] of [["999999", 4], ["888888", 3]]) {
            await typeMathLabText(page, wrong);
            await page.locator("#judgeDerivationButton").click();
            await page.waitForFunction(() =>
              document.getElementById("derivationHintHeading")?.textContent === "違うみたいだよ。よく考えて。"
            );
            assert.equal(await page.locator("#examLP").getAttribute("aria-label"), `LP 残り${remaining}`,
              "誤答1回ごとにLPが1つ減ること");
            assert.equal(await page.locator("#examTP").getAttribute("aria-label"), "TP 残り2",
              "誤答だけではTPが減らないこと");
            await page.locator("#backControlButton").click();
          }
        }
        // 誤答後も最終解答を直接入力可能。第2問で自発的な途中式の判定も確認する。
        if (index === 1) {
          await typeMathLabText(page, examQuestions[index].intermediate);
          await page.locator("#judgeDerivationButton").click();
          await page.waitForFunction(() =>
            document.getElementById("derivationHintHeading")?.textContent === "いいね！"
          );
        }

        await typeMathLabText(page, examQuestions[index].answer);
        await page.locator("#judgeDerivationButton").click();

        if (index < examQuestions.length - 1) {
          const nextLabel = `第 ${index + 2} 問`;
          await page.waitForFunction(label =>
            document.querySelector("#practiceScreen .question-label")?.textContent.includes(label),
            nextLabel
          );
        }
      }

      await page.locator("#examResultDialog").waitFor({ state: "visible" });
      assert.equal(await page.locator("#examResultDialog h2").innerText(), "検定終了",
        "10問正解後に検定終了画面が表示されること");
      const completedExam = await page.evaluate(() => {
        const data = JSON.parse(localStorage.getItem("mathlab_test_112101"));
        return { summary: data.exam.summary, history: data.exam.history };
      });
      assert.equal(completedExam.summary.examCount, 1, "検定回数が1回として保存されること");
      assert.equal(completedExam.summary.clearCount, 1, "クリア回数が1回として保存されること");
      assert.equal(completedExam.summary.noMistakeClearCount, 0,
        "誤答を含む検定はノーミスクリアに数えないこと");
      assert.equal(completedExam.summary.averageCorrectCount, 10,
        "平均正解数が10問として保存されること");
      assert.equal(completedExam.history.result, "clear", "最新履歴がクリア結果であること");
      assert.equal(completedExam.history.questions.length, 10, "履歴に10問分の解答が保存されること");
      assert.equal(completedExam.history.questions[0].answers.filter(a => !a.isCorrect).length, 2,
        "最初の問題の2回の誤答が履歴に保存されること");
      assert.ok((await page.locator("#examResultDialog").innerText()).includes("2回"),
        "結果画面にミス回数2回が表示されること");

      await page.locator("#examResultDialog").getByRole("button", { name: "結果を見る" }).click();
      await page.waitForFunction(() => document.getElementById("practiceScreen")?.classList.contains("review-mode"));
      assert.match(await page.locator("#practiceScreen .question-label").innerText(), /第 1 問／全 10 問/,
        "結果を見るで第1問のレビューが表示されること");
      await page.locator("#stepControlButton").click();
      assert.match(await page.locator("#practiceScreen .question-label").innerText(), /第 2 問／全 10 問/,
        "レビューで次の問題へ進めること");
      await page.locator("#backControlButton").click();
      await page.locator("#examResultDialog").waitFor({ state: "visible" });
      await page.locator("#examResultDialog").getByRole("button", { name: "終了する" }).click();

      await page.locator('[data-menu="検定に挑戦"]').click();
      await page.locator("#stepControlButton").click();
      await page.waitForFunction(() => document.getElementById("practiceScreen")?.classList.contains("review-mode"));
      assert.match(await page.locator("#practiceScreen .question-label").innerText(), /第 1 問／全 10 問/,
        "検定開始画面の「直近」から最新結果を再表示できること");
      assert.deepEqual(pageErrors, [], "検定完了・レビュー中にJavaScript実行時エラーがないこと");
      console.log("PASS MathLAB 112101：検定10問完了 → 集計・履歴保存 → 結果レビュー → 直近");
    } catch (error) {
      failures.push({ id: "MathLAB 112101 検定完了・履歴", message: error.stack || String(error) });
      console.error(`FAIL MathLAB 112101 検定完了・履歴: ${error.message}`);
    } finally {
      await context.close();
    }
  }

  // MathLAB 112101：検定の中断は受検回数・最新結果に加算されないこと
  {
    const context = await browser.newContext();
    const page = await context.newPage();
    const pageErrors = [];
    page.setDefaultTimeout(15000);
    page.on("pageerror", error => pageErrors.push(error.message));
    await context.addInitScript(() => {
      localStorage.setItem("mathlab_number", "1234");
      localStorage.setItem("mathlab_nickname", "中断テスト");
    });
    try {
      await page.goto(`${baseUrl}/mathlab/mathlab.html?material=112101`, { waitUntil: "domcontentloaded" });
      await page.locator("#appTitle").waitFor({ state: "visible" });
      await page.locator('[data-menu="検定に挑戦"]').click();
      const before = await page.evaluate(() => {
        const data = JSON.parse(localStorage.getItem("mathlab_test_112101"));
        return { examCount: data.exam.summary.examCount, history: data.exam.history };
      });
      await page.locator("#judgeDerivationButton").click();
      await page.locator("#practiceScreen .question-label").waitFor({ state: "visible" });
      await page.locator("#backControlButton").click();
      await page.locator("#examAbortDialog").waitFor({ state: "visible" });
      assert.ok((await page.locator("#examAbortDialog").innerText()).includes("検定を中断しますか"),
        "中断確認ダイアログが表示されること");
      await page.locator("#examAbortDialog").getByRole("button", { name: "キャンセル" }).click();
      await page.locator("#examAbortDialog").waitFor({ state: "detached" });
      await page.locator("#backControlButton").click();
      await page.locator("#examAbortDialog").getByRole("button", { name: "中断する" }).click();
      await page.waitForFunction(() => document.getElementById("stage")?.dataset.view === "start");
      const after = await page.evaluate(() => {
        const data = JSON.parse(localStorage.getItem("mathlab_test_112101"));
        return { examCount: data.exam.summary.examCount, history: data.exam.history };
      });
      assert.equal(after.examCount, before.examCount, "中断した検定は受検回数に加算されないこと");
      assert.deepEqual(after.history, before.history, "中断した検定で直近の結果が上書きされないこと");
      assert.deepEqual(pageErrors, [], "検定中断中にJavaScript実行時エラーがないこと");
      console.log("PASS MathLAB 112101：検定中断の確認 → キャンセル → 中断、履歴・回数は不変");
    } catch (error) {
      failures.push({ id: "MathLAB 112101 検定中断", message: error.stack || String(error) });
      console.error(`FAIL MathLAB 112101 検定中断: ${error.message}`);
    } finally {
      await context.close();
    }
  }

  // MathLAB 112101：制限時間5分経過で検定を終了し、タイムアップを保存すること
  {
    const context = await browser.newContext();
    const page = await context.newPage();
    const pageErrors = [];
    page.setDefaultTimeout(15000);
    page.on("pageerror", error => pageErrors.push(error.message));
    await context.addInitScript(() => {
      localStorage.setItem("mathlab_number", "1234");
      localStorage.setItem("mathlab_nickname", "時間切れテスト");
    });
    try {
      await page.clock.install();
      await page.goto(`${baseUrl}/mathlab/mathlab.html?material=112101`, { waitUntil: "domcontentloaded" });
      await page.locator("#appTitle").waitFor({ state: "visible" });
      await page.locator('[data-menu="検定に挑戦"]').click();
      await page.locator("#judgeDerivationButton").click();
      await page.waitForFunction(() =>
        document.querySelector("#practiceScreen .question-label")?.textContent.includes("第 1 問")
      );
      await page.clock.fastForward(300100);
      await page.locator("#examResultDialog").waitFor({ state: "visible" });
      assert.equal(await page.locator("#examResultDialog h2").innerText(), "時間切れ",
        "5分経過で時間切れ画面が表示されること");
      const timeUp = await page.evaluate(() => {
        const data = JSON.parse(localStorage.getItem("mathlab_test_112101"));
        return { summary: data.exam.summary, history: data.exam.history };
      });
      assert.equal(timeUp.summary.examCount, 1, "タイムアップも受検回数に加算されること");
      assert.equal(timeUp.summary.timeUpCount, 1, "タイムアップ回数が1回として保存されること");
      assert.equal(timeUp.summary.clearCount, 0, "タイムアップはクリア回数に加算されないこと");
      assert.equal(timeUp.history.result, "timeUp", "最新履歴にタイムアップ結果が保存されること");
      assert.equal(timeUp.history.questions.length, 1, "未解答の最初の問題が振り返り履歴に残ること");
      assert.deepEqual(pageErrors, [], "タイムアップ処理中にJavaScript実行時エラーがないこと");
      console.log("PASS MathLAB 112101：5分経過 → 時間切れ → 受検回数・履歴保存");
    } catch (error) {
      failures.push({ id: "MathLAB 112101 検定タイムアップ", message: error.stack || String(error) });
      console.error(`FAIL MathLAB 112101 検定タイムアップ: ${error.message}`);
    } finally {
      await context.close();
    }
  }


  // MathLAB 112102：減法の100問生成・符号反転の途中式・ヒント・保存
  {
    const context = await browser.newContext();
    const page = await context.newPage();
    const pageErrors = [];
    page.setDefaultTimeout(20000);
    page.on("pageerror", error => pageErrors.push(error.message));
    await page.addInitScript(() => {
      localStorage.setItem("mathlab_number", "1234");
      localStorage.setItem("mathlab_nickname", "112102テスト");
      if (sessionStorage.getItem("__mathlab_112102_test_initialized") !== "1") {
        localStorage.removeItem("mathlab_test_112102");
        // 入室条件: 112101 ステージ1は全★、ステージ2は★80・☆20。
        const questionOrder = Array.from({length:100}, (_, i) => "q" + String(i+1).padStart(3,"0"));
        const questions = Object.fromEntries(questionOrder.map(id => [id, {}]));
        const progress = Object.fromEntries(questionOrder.map((id,i) => [id, {
          isCleared:true, latestClearNoMiss:i<80, hasFirstAttemptMistake:i>=80
        }]));
        localStorage.setItem("mathlab_test_112101", JSON.stringify({
          round:{currentRound:{roundNumber:2,questionOrder,questions,progress}}
        }));
        sessionStorage.setItem("__mathlab_112102_test_initialized", "1");
      }
    });
    try {
      const response = await page.goto(`${baseUrl}/mathlab/mathlab.html?material=112102`, { waitUntil: "domcontentloaded" });
      assert.equal(response?.status(), 200, "112102: MathLABページがHTTP 200で開くこと");
      await page.locator("#appTitle").waitFor({ state: "visible" });
      await page.waitForFunction(() =>
        window.MathLabMaterial?.materialId === "112102" &&
        window.MathLabMaterial?.generationVersion === 2
      );

      const generated = await page.evaluate(() => {
        const material = window.MathLabMaterial;
        const round1 = material.generateRound({ roundNumber: 1 });
        const round2a = material.generateRound({ roundNumber: 2 });
        const round2b = material.generateRound({ roundNumber: 2 });
        const round4 = material.generateRound({ roundNumber: 4 });
        const counts = round1.questionOrder.reduce((result, id) => {
          const pattern = round1.questions[id].patternId;
          result[pattern] = (result[pattern] || 0) + 1;
          return result;
        }, {});
        const q = { patternId:1, minuend: 3, subtrahend: -4, answer: 7 };
        const context={question:q,roundNumber:1,mode:"practice",acceptedSteps:[],reachedStage:0};
        return {
          round1Count: round1.questionOrder.length,
          round1UniqueIds: new Set(round1.questionOrder).size,
          round1Patterns: Object.keys(counts).length,
          patternCounts: counts,
          round2Count: round2a.questionOrder.length,
          round2Deterministic: JSON.stringify(round2a) === JSON.stringify(round2b),
          round4HasExpandedValues: round4.questionOrder.some(id =>
            Math.abs(round4.questions[id].minuend) > 9 ||
            Math.abs(round4.questions[id].subtrahend) > 9
          ),
          intermediate: material.getIntermediateExpression(q),
          intermediateAccepted: material.judgeInput({...context,input:"3+4"}),
          intermediateRejected: material.judgeInput({...context,input:"3-4"}),
          firstHint: material.getNormalHint({...context,stageIncorrectCount:1}),
          laterHint: material.getForcedHint({...context,forceTarget:1,stageIncorrectCount:2}),
          forcedStage: material.getForcedStage({...context,stageIncorrectCount:2}),
          answerAccepted: material.judgeInput({...context,input:"7"})
        };
      });
      assert.equal(generated.round1Count, 100, "112102: 1周目が100問であること");
      assert.equal(generated.round1UniqueIds, 100, "112102: 問題IDが100個すべて異なること");
      assert.equal(generated.round1Patterns, 16, "112102: 1周目に16パターンが含まれること");
      assert.equal(generated.round2Count, 100, "112102: 2周目も100問であること");
      assert.equal(generated.round2Deterministic, true, "112102: 同じ条件で問題順が再現されること");
      assert.equal(generated.round4HasExpandedValues, true, "112102: 4周目から数値範囲が1～20に拡大すること");
      assert.equal(generated.intermediate, "3+4", "112102: (+3)-(-4) の途中式が 3+4 になること");
      assert.deepEqual(generated.intermediateAccepted, {result:"intermediate",stage:1}, "112102: 正しい符号反転の途中式を段階1として受理すること");
      assert.deepEqual(generated.intermediateRejected, {result:"incorrect",stage:null}, "112102: 符号反転していない途中式を拒否すること");
      assert.equal(generated.firstHint, "ひく数の符号に注目しよう。", "112102: 1回目の誤答ヒントが正しいこと");
      assert.equal(generated.laterHint, "ひく数の符号を反対にして、かっこを外そう。", "112102: 2回目以降の誤答ヒントが正しいこと");
      assert.equal(generated.forcedStage,1,"112102: 2回誤答時の強制移行先が段階1であること");
      assert.deepEqual(generated.answerAccepted, {result:"correct",stage:2}, "112102: 正しい最終解答を段階2として受理すること");

      await page.locator('[data-menu="問題演習"]').click();
      await page.locator("#selectionScreen").waitFor({ state: "visible" });
      await page.locator("#selectionGrid .selection-item").first().click();
      const firstQuestion = await page.evaluate(() => {
        const data = JSON.parse(localStorage.getItem("mathlab_test_112102"));
        const round = data.round.currentRound;
        const id = round.questionOrder[0];
        const question = round.questions[id];
        return {
          answer: String(question.answer),
          intermediate: window.MathLabMaterial.getIntermediateExpression(question),
          intermediateJudgment: window.MathLabMaterial.judgeInput({question,input:window.MathLabMaterial.getIntermediateExpression(question),roundNumber:1,mode:"practice",acceptedSteps:[],reachedStage:0}),
          expression: window.MathLabMaterial.getQuestionLabel(question)
        };
      });
      assert.ok(firstQuestion.expression, "112102: 問題式が表示用データから生成されること");
      assert.ok(firstQuestion.intermediate, "112102: 途中式が生成されること");
      assert.deepEqual(firstQuestion.intermediateJudgment,{result:"intermediate",stage:1},"112102: 途中式が新APIで段階1として認識されること");

      await typeMathLabText(page, firstQuestion.intermediate);
      await page.locator("#judgeDerivationButton").click();
      await page.waitForFunction(() =>
        document.getElementById("derivationHintHeading")?.textContent === "いいね！"
      );
      await typeMathLabText(page, firstQuestion.answer);
      await page.locator("#judgeDerivationButton").click();
      await page.waitForFunction(() =>
        document.getElementById("derivationHintHeading")?.textContent === "ノーミスクリア！★を獲得！"
      );

      const saved = await page.evaluate(() => {
        const data = JSON.parse(localStorage.getItem("mathlab_test_112102"));
        const round = data.round.currentRound;
        return {
          progress: round.progress[round.questionOrder[0]],
          totalCorrect: data.practice.totalCorrect,
          generationVersion: round.generationVersion,
          problemSetId: round.problemSetId
        };
      });
      assert.equal(saved.progress?.isCleared, true, "112102: 正答した問題がクリアとして保存されること");
      assert.equal(saved.totalCorrect, 1, "112102: 正答数が保存されること");
      assert.equal(saved.generationVersion, 2, "112102: 保存データの生成バージョンが2であること");
      assert.equal(saved.problemSetId, "112102-main", "112102: 保存データの問題セットIDが一致すること");

      await page.locator("#backControlButton").click();
      await page.locator("#selectionScreen").waitFor({ state: "visible" });
      await page.reload({ waitUntil: "domcontentloaded" });
      await page.locator('[data-menu="問題演習"]').click();
      await page.locator("#selectionGrid .selection-item.status-clear, #selectionGrid .selection-item.status-perfect").first().waitFor({ state: "visible" });
      assert.deepEqual(pageErrors, [], "112102: 起動・演習中にJavaScript実行時エラーがないこと");
      console.log("PASS MathLAB 112102: 100問生成 → 減法の途中式・ヒント → 正答保存 → 再読み込み");
    } catch (error) {
      failures.push({ id: "MathLAB 112102 演習・保存", message: error.stack || String(error) });
      console.error(`FAIL MathLAB 112102 演習・保存: ${error.message}`);
    } finally {
      await context.close();
    }
  }


} finally {
  await browser.close();
}

if (failures.length) {
  console.error(JSON.stringify(failures, null, 2));
  process.exitCode = 1;
} else {
  console.log(`成功：${pageIds.length}ページすべてで一連の学習操作を確認しました。`);
}
