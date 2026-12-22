import { chromium } from "playwright";
import assert from "node:assert/strict";

const baseUrl = "http://127.0.0.1:4173";
const browser = await chromium.launch({ headless: true });
const pageErrors = [];

async function enterTextThroughApp(page, value) {
  await page.evaluate(text => {
    for (const character of String(text)) {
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

async function snapshot(page) {
  return page.evaluate(() => {
    const question = quizData?.[currentQuestionIndex] ?? null;
    const readEditor = id => {
      const editor = document.getElementById(id);
      if (!editor) return null;
      return [...editor.childNodes].map(node => {
        if (node.classList?.contains("editor-text-node")) return node.value ?? "";
        if (node.classList?.contains("editor-fraction-node")) {
          return (node.querySelector(".frac-top")?.value ?? "") + "/" +
            (node.querySelector(".frac-bottom")?.value ?? "");
        }
        return node.textContent ?? "";
      }).join("");
    };
    return {
      problemNumber: currentQuestionIndex + 1,
      questionCount: quizData?.length ?? null,
      question,
      patternId: question?.pattern ?? null,
      coefficients: question?.coefficients ?? null,
      formulation: question?.formulation ?? null,
      intermediate: question?.intermediate ?? null,
      correctAnswer: question?.answer ?? null,
      actualFormulation: readEditor("math-editor-formulation"),
      actualIntermediate: readEditor("math-editor-expression"),
      actualAnswer: readEditor("math-editor-answer"),
      activeEditorId,
      currentQuestionWrongCount,
      formulationWrongCount,
      answerWrongCount,
      gameStarted,
      isCompleted,
      currentControlState,
      visibleScreen: [...document.querySelectorAll(".app-screen")]
        .find(el => getComputedStyle(el).display !== "none")?.id ?? null,
      actionText: document.getElementById("action-btn")?.innerText ?? null
    };
  });
}

try {
  const context = await browser.newContext();
  const page = await context.newPage();
  page.setDefaultTimeout(15000);
  page.on("pageerror", error => pageErrors.push(error.message));

  try {
    const response = await page.goto(`${baseUrl}/122/122108.html`, {
      waitUntil: "domcontentloaded"
    });
    assert.equal(response?.status(), 200, "122108: ページがHTTP 200で開くこと");
    await page.locator("#app-container").waitFor({ state: "visible" });
    await page.getByRole("button", { name: /検定/ }).click();
    await page.locator("#screen-kentei").waitFor({ state: "visible" });
    await page.locator("#action-btn:not([disabled])").click();
    await page.waitForFunction(() => gameStarted === true);

    const questionCount = await page.evaluate(() => quizData.length);
    assert.equal(questionCount, 6, "122108: 検定が6問で構成されること");

    for (let index = 0; index < questionCount; index++) {
      const current = await page.evaluate(() => ({
        formulation: quizData[currentQuestionIndex]?.formulation,
        answer: quizData[currentQuestionIndex]?.answer,
        activeEditorId
      }));
      assert.ok(current.formulation, `第${index + 1}問: 立式データが存在すること`);
      assert.ok(current.answer, `第${index + 1}問: 正解データが存在すること`);

      if (current.activeEditorId === "math-editor-formulation") {
        await enterTextThroughApp(page, current.formulation);
        const actualFormulation = await page.evaluate(() => getCombinedUserAnswer());
        assert.equal(
          actualFormulation.replace(/\s+/g, ""),
          current.formulation.replace(/\s+/g, ""),
          `第${index + 1}問: 判定前の立式入力が正解データと一致すること`
        );
        await page.locator("#action-btn:not([disabled])").click();
        await page.waitForFunction(() => activeEditorId === "math-editor-answer");
      }

      const expectedAnswer = await page.evaluate(() => quizData[currentQuestionIndex]?.answer);
      await enterTextThroughApp(page, expectedAnswer);
      const actualAnswer = await page.evaluate(() => getCombinedUserAnswer());
      assert.equal(
        actualAnswer.replace(/\s+/g, ""),
        expectedAnswer.replace(/\s+/g, ""),
        `第${index + 1}問: 判定前の答え入力が正解データと一致すること`
      );

      await page.locator("#action-btn:not([disabled])").click();
      try {
        await page.waitForFunction(() => isCompleted === true);
      } catch (error) {
        const details = await snapshot(page);
        console.error("DIAG 122108 completion-wait failure " + JSON.stringify(details));
        throw error;
      }

      assert.ok(
        (await page.locator("#badge-answer").innerText()).includes("正解"),
        `第${index + 1}問: 正答後に答え欄が正解表示になること`
      );
      console.log(`PASS 122108: 検定 ${index + 1}/${questionCount} 問`);

      if (index < questionCount - 1) {
        await page.locator("#action-btn:not([disabled])").click();
        await page.waitForFunction(
          expectedIndex => currentQuestionIndex === expectedIndex && isCompleted === false,
          index + 1
        );
      }
    }

    await page.waitForFunction(() => currentControlState === "finished");
    assert.equal(await page.locator("#action-btn").innerText(), "終了",
      "6問終了後に終了表示になること");

    // 終了画面でNキーを押したときのイベント到達と状態変化を記録する。
    await page.evaluate(() => {
      document.activeElement?.blur();
      window.__nKeyDiagnostics = [];
      const snapshotEvent = (phase, event) => window.__nKeyDiagnostics.push({
        phase,
        key: event?.key ?? null,
        target: event?.target?.tagName ?? null,
        defaultPrevented: event?.defaultPrevented ?? null,
        gameStarted,
        isCompleted,
        currentControlState,
        actionText: document.getElementById("action-btn")?.innerText ?? null
      });
      window.addEventListener("keydown", event => snapshotEvent("window-capture", event), true);
      window.addEventListener("keydown", event => snapshotEvent("window-bubble", event));
    });

    const beforeN = await snapshot(page);
    await page.keyboard.press("n");
    await page.waitForTimeout(300);
    const afterN = await page.evaluate(() => ({
      diagnostics: window.__nKeyDiagnostics,
      gameStarted,
      isCompleted,
      currentControlState,
      visibleScreen: [...document.querySelectorAll(".app-screen")]
        .find(el => getComputedStyle(el).display !== "none")?.id ?? null,
      actionText: document.getElementById("action-btn")?.innerText ?? null
    }));
    console.log("DIAG 122108 N-key before=" + JSON.stringify(beforeN) +
      " after=" + JSON.stringify(afterN));

    assert.equal(afterN.gameStarted, false, "Nキー後にgameStartedがfalseになること");
    assert.equal(afterN.isCompleted, false, "Nキー後にisCompletedがfalseになること");
    assert.equal(afterN.currentControlState, "start",
      "Nキー後にcurrentControlStateがstartになること");
    assert.match(afterN.actionText ?? "", /スタート/,
      "Nキー後に再スタート待ちの表示になること");

    await page.locator("#action-btn:not([disabled])").click();
    await page.waitForFunction(() => gameStarted === true);
    assert.equal(await page.evaluate(() => currentQuestionIndex), 0,
      "Nキー後は第1問から再開すること");

    await page.evaluate(() => document.activeElement?.blur());
    await page.keyboard.press("Backspace");
    await page.locator("#screen-start").waitFor({ state: "visible" });
    assert.deepEqual(pageErrors, [], "122108: JavaScript実行時エラーがないこと");
    console.log("PASS 122108: 検定6問完了 → N再挑戦 → 再開始 → Backspace");
  } catch (error) {
    const details = await snapshot(page).catch(snapshotError => ({
      snapshotError: snapshotError.message
    }));
    console.error("FAIL 122108 N-key test: " + error.stack);
    console.error("DIAG 122108 failure snapshot=" + JSON.stringify(details));
    throw error;
  } finally {
    await context.close();
  }
} finally {
  await browser.close();
}
