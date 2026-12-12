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
      if (!/^[0-9x+\\-]$/.test(character)) {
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

      // 2回目の誤答：途中式モードへ切り替わること
      await clearAnswer(page);
      await enterTextThroughApp(page, "888888");
      await page.locator("#action-btn:not([disabled])").click();
      await page.waitForFunction(() => isStepMode === true);
      await page.locator("#group-expression").waitFor({ state: "visible" });

      // 正しい途中式を入力し、答え欄へ移ること
      const expectedStep = await page.evaluate(() => quizData[currentQuestionIndex].ansStep);
      assert.ok(expectedStep, `${id}: 正しい途中式データが存在すること`);
      await enterTextThroughApp(page, expectedStep);
      await page.locator("#action-btn:not([disabled])").click();
      await page.waitForFunction(() =>
        document.querySelector("#badge-expression")?.textContent.includes("正解")
      );

      // 正しい答えを入力し、問題が完了すること
      const expectedAnswer = await page.evaluate(() => quizData[currentQuestionIndex].answer);
      assert.ok(expectedAnswer, `${id}: 正しい答えデータが存在すること`);
      await enterTextThroughApp(page, expectedAnswer);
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
