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
} finally {
  await browser.close();
}

if (failures.length) {
  console.error(JSON.stringify(failures, null, 2));
  process.exitCode = 1;
} else {
  console.log(`成功：${pageIds.length}ページすべてで一連の学習操作を確認しました。`);
}
