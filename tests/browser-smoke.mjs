import { chromium } from "playwright";
import assert from "node:assert/strict";

const baseUrl = "http://127.0.0.1:4173";
const pageIds = [
  "122101", "122102", "122103", "122104",
  "122105", "122106", "122107", "122108"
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

      if (id === "122108") {
        // 122108は「立式 → 答え（必要時に途中式）」の専用3段階構成
        assert.ok(expected.formulation && expected.intermediate && expected.answer,
          "122108: 立式・途中式・答えのデータがそろっていること");

        await clearAnswer(page);
        await enterTextThroughApp(page, "888888");
        await page.locator("#action-btn:not([disabled])").click();
        await page.waitForFunction(() => formulationWrongCount === 2);

        await clearAnswer(page);
        await enterTextThroughApp(page, expected.formulation);
        await page.locator("#action-btn:not([disabled])").click();
        await page.waitForFunction(() => activeEditorId === "math-editor-answer");

        // 答えを2回間違えると途中式が表示されること
        await enterTextThroughApp(page, "999999");
        await page.locator("#action-btn:not([disabled])").click();
        await clearAnswer(page);
        await enterTextThroughApp(page, "888888");
        await page.locator("#action-btn:not([disabled])").click();
        await page.locator("#group-expression").waitFor({ state: "visible" });
        await page.waitForFunction(() => activeEditorId === "math-editor-expression");

        await enterTextThroughApp(page, expected.intermediate);
        await page.locator("#action-btn:not([disabled])").click();
        await page.waitForFunction(() => activeEditorId === "math-editor-answer");
      } else {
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
      }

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
      const response = await page.goto(`${baseUrl}/mathlab.html?material=112101`, { waitUntil: "domcontentloaded" });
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
          intermediate: window.MathLabMaterial.getIntermediateExpression(question)
        };
      });
      await page.locator("#stepControlButton").click();
      await typeMathLabText(page, firstQuestion.intermediate);
      await page.locator("#judgeDerivationButton").click();
      await page.waitForFunction(() => document.getElementById("derivationHintHeading")?.textContent.includes("途中式は正解"));
      await typeMathLabText(page, firstQuestion.answer);
      await page.locator("#judgeDerivationButton").click();
      await page.waitForFunction(() => document.getElementById("derivationHintHeading")?.textContent === "正解！");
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
      const response = await page.goto(`${baseUrl}/mathlab.html?material=112101`, { waitUntil: "domcontentloaded" });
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
            intermediate: window.MathLabMaterial.getIntermediateExpression(question)
          };
        });
      });
      assert.equal(questions.length, 100, "ステージ1の解答データが100問分あること");
      assert.ok(questions.every(question => question.intermediate && question.answer),
        "100問すべてに途中式と最終解答が用意されていること");

      for (let index = 0; index < questions.length; index++) {
        // 一覧から選ぶのは最初の問題だけ。以降は「次へ」で連続して進む。
        if (index === 0) {
          await page.locator(`#selectionGrid .selection-item[data-index="${index}"]`).click();
        }

        // 各問題で途中式を正解させてから、最終解答を判定する。
        await page.locator("#stepControlButton").click();
        await typeMathLabText(page, questions[index].intermediate);
        await page.locator("#judgeDerivationButton").click();
        await page.waitForFunction(() =>
          document.getElementById("derivationHintHeading")?.textContent.includes("途中式は正解")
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


} finally {
  await browser.close();
}

if (failures.length) {
  console.error(JSON.stringify(failures, null, 2));
  process.exitCode = 1;
} else {
  console.log(`成功：${pageIds.length}ページすべてで一連の学習操作を確認しました。`);
}
