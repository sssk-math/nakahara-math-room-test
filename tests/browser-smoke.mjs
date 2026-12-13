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
      const response = await page.goto(`${baseUrl}/${id}.html`, { waitUntil: "domcontentloaded" });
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

  // 追加確認0：検定終了後は終了表示・N再挑戦・Backspaceで開始画面へ戻る
  for (const id of pageIds) {
    const context = await browser.newContext();
    const page = await context.newPage();
    page.setDefaultTimeout(10000);
    try {
      await page.goto(`${baseUrl}/${id}.html`, { waitUntil: "domcontentloaded" });
      await page.evaluate(() => {
        showScreen("screen-kentei");
        gameStarted = true;
        isCompleted = true;
        isCorrectState = true;
        currentControlState = "finished";
        practiceMode = false;
        window.isAlreadySubmitted = true;
        actionBtn.textContent = "終了";
        actionBtn.disabled = true;
      });

      assert.equal(await page.locator("#action-btn").innerText(), "終了",
        `${id}: 終了表示になること`);
      assert.equal(await page.locator("#action-btn").isDisabled(), true,
        `${id}: 終了ボタンは操作できないこと`);

      await page.keyboard.press("Enter");
      assert.equal(await page.evaluate(() => gameStarted), true,
        `${id}: 終了後のEnterでは再スタートしないこと`);

      await page.keyboard.press("n");
      assert.equal(await page.evaluate(() => gameStarted), false,
        `${id}: Nで再スタートすること`);

      await page.evaluate(() => {
        showScreen("screen-kentei");
        gameStarted = true;
        isCompleted = true;
        currentControlState = "finished";
      });
      await page.keyboard.press("Backspace");
      assert.equal(await page.locator("#screen-start").evaluate(el => getComputedStyle(el).display !== "none"), true,
        `${id}: Backspaceで開始画面に戻ること`);
      console.log(`PASS ${id}: 終了後のN・Backspace・Enter操作`);
    } finally {
      await context.close();
    }
  }

  // 追加確認1：終了後の画面ボタンでも再挑戦・開始画面への復帰ができること
  for (const id of pageIds) {
    const context = await browser.newContext();
    const page = await context.newPage();
    page.setDefaultTimeout(10000);
    try {
      await page.goto(`${baseUrl}/${id}.html`, { waitUntil: "domcontentloaded" });
      await page.evaluate(() => {
        showScreen("screen-kentei");
        gameStarted = true;
        isCompleted = true;
        currentControlState = "finished";
        practiceMode = false;
        updateControlKeysState("finished");
      });
      await page.locator("#clear-btn").click();
      assert.equal(await page.evaluate(() => gameStarted), false,
        `${id}: もう一回ボタンで再スタートすること`);

      await page.evaluate(() => {
        showScreen("screen-kentei");
        currentControlState = "finished";
        updateControlKeysState("finished");
      });
      await page.locator("#clear-all-btn").click();
      assert.equal(await page.locator("#screen-start").evaluate(el => getComputedStyle(el).display !== "none"), true,
        `${id}: 戻るボタンで開始画面に戻ること`);
      console.log(`PASS ${id}: 終了後のボタン操作`);
    } finally {
      await context.close();
    }
  }

  // 追加確認1：問題選択モードの★記録、次の問題への移動、再読み込み後の保持
  {
    const context = await browser.newContext();
    const page = await context.newPage();
    page.setDefaultTimeout(10000);
    try {
      await page.goto(baseUrl + '/122101.html', { waitUntil: 'domcontentloaded' });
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
      await page.goto(baseUrl + '/122101.html', { waitUntil: 'domcontentloaded' });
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

  // 追加確認3：検定6問終了時の結果表示
  {
    const context = await browser.newContext();
    const page = await context.newPage();
    page.setDefaultTimeout(10000);
    try {
      await page.goto(baseUrl + '/122101.html', { waitUntil: 'domcontentloaded' });
      await page.getByRole('button', { name: /検定/ }).click();
      await page.locator('#action-btn').click();
      for (let i = 0; i < 6; i++) {
        const answer = await page.evaluate(() => quizData[currentQuestionIndex].answer);
        await enterTextThroughApp(page, answer);
        await page.locator('#action-btn:not([disabled])').click();
        await page.waitForFunction((index) => isCompleted === true && currentQuestionIndex === index, i);
        if (i < 5) {
          await page.locator('#action-btn:not([disabled])').click();
          await page.waitForFunction((index) => currentQuestionIndex === index + 1 && isCompleted === false, i);
        }
      }
      assert.match(await page.locator('#hint-text').innerText(), /全\s*6\s*問中\s*6\s*問/);
      assert.equal(await page.locator('#action-btn').innerText(), '終了');
      assert.equal(await page.locator('#action-btn').isDisabled(), true);
      assert.match(await page.locator('#hint-text').innerText(), /もう一回.*N.*戻る.*Backspace/s);
      assert.equal(await page.evaluate(() => isCorrectState), true, '6問終了時に検定が完了状態になること');

      console.log('PASS 追加：検定6問終了時の結果表示');
    } finally { await context.close(); }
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
