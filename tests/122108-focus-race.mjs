import { chromium } from "playwright";
import assert from "node:assert/strict";

const baseUrl = "http://127.0.0.1:4173";
const browser = await chromium.launch({ headless: true });

async function verifyDelayedFocusDoesNotStealAnswer(page, iteration) {
  const pageErrors = [];
  page.on("pageerror", error => pageErrors.push(error.message));
  const response = await page.goto(`${baseUrl}/122/122108.html`, {
    waitUntil: "domcontentloaded"
  });
  assert.equal(response?.status(), 200, "122108: ページがHTTP 200で開くこと");
  await page.locator("#app-container").waitFor({ state: "visible" });
  await page.getByRole("button", { name: /検定/ }).click();
  await page.locator("#screen-kentei").waitFor({ state: "visible" });

  // 40msの遅延コールバックだけを保留し、実際の順序競合を決定的に再現する。
  await page.evaluate(() => {
    window.__heldFocusCallbacks = [];
    const nativeSetTimeout = window.setTimeout.bind(window);
    window.setTimeout = (callback, delay, ...args) => {
      if (delay === 40) {
        window.__heldFocusCallbacks.push(() => callback(...args));
        return 987654;
      }
      return nativeSetTimeout(callback, delay, ...args);
    };
  });

  await page.locator("#action-btn:not([disabled])").click();
  await page.waitForFunction(() => gameStarted === true);
  const setup = await page.evaluate(() => {
    const question = quizData[currentQuestionIndex];
    // 立式を正解済みにした状態で、次の解答欄へ移った直後を再現する。
    document.getElementById("group-formulation").className =
      "input-box-group locked-correct";
    document.getElementById("badge-formulation").textContent = "正解！";
    setActivePageStep("answer");
    pressKey(question.answer);
    return {
      answer: question.answer,
      activeEditorId,
      enteredAnswer: getCombinedUserAnswer(),
      heldCallbacks: window.__heldFocusCallbacks.length
    };
  });

  assert.equal(setup.activeEditorId, "math-editor-answer",
    `反復${iteration}: 遅延処理前に解答欄へ移動していること`);
  assert.equal(setup.enteredAnswer, setup.answer,
    `反復${iteration}: 解答欄に入力が保持されていること`);
  assert.equal(setup.heldCallbacks, 1,
    `反復${iteration}: loadQuestionの40ms処理を捕捉できたこと`);

  const after = await page.evaluate(() => {
    window.__heldFocusCallbacks[0]();
    return {
      activeEditorId,
      answer: getCombinedUserAnswer(),
      formulationGroup: document.getElementById("group-formulation").className
    };
  });

  assert.equal(after.activeEditorId, "math-editor-answer",
    `反復${iteration}: 遅延処理が解答欄のフォーカスを奪わないこと`);
  assert.equal(after.answer, setup.answer,
    `反復${iteration}: 遅延処理後も解答入力が保持されること`);
  assert.deepEqual(pageErrors, [],
    `反復${iteration}: JavaScript実行時エラーがないこと`);
  console.log(`PASS 122108 focus-race: ${iteration}/5`);
}

try {
  for (let iteration = 1; iteration <= 5; iteration++) {
    const context = await browser.newContext();
    const page = await context.newPage();
    page.setDefaultTimeout(15000);
    try {
      await verifyDelayedFocusDoesNotStealAnswer(page, iteration);
    } finally {
      await context.close();
    }
  }
  console.log("PASS 122108: 40ms遅延フォーカス競合を5回検証");
} finally {
  await browser.close();
}
