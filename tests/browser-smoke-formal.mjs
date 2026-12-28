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



  // Formal MathLAB v7.00 successor checks. The original 6 MathLAB smoke
  // blocks stay unchanged in tests/browser-smoke.mjs for historic evidence.
  // Their old API/record/TP20-era expectations are superseded by the approved
  // formal specs; enforce the complete current suites without a test filter.
  const {spawnSync}=await import('node:child_process');
  const {mkdtempSync,readFileSync}=await import('node:fs');
  const {tmpdir}=await import('node:os');
  const {join}=await import('node:path');
  const tmp=mkdtempSync(join(tmpdir(),'mathlab-formal-smoke-'));
  const suites=[
    ['mathlab-stage11-112101-browser.cjs',23,'browser'],
    ['mathlab-stage11-112102-browser.cjs',34,'browser'],
    ['mathlab-stage10-exam-browser.cjs',32,'browser'],
    ['mathlab-stage10-result-browser.cjs',28,'browser'],
    // 20 exam sets per phase here; the formal 2,000-set evidence remains
    // independent. All contract axes/tampering checks run in smoke mode.
    ['mathlab-stage11-112101-contract.cjs',null,'contract'],
    ['mathlab-stage11-112102-contract.cjs',null,'contract']
  ];
  for(const [name,expected,kind] of suites){
    try{
      const outfile=join(tmp,name+'.json');
      const result=spawnSync(process.execPath,['tests/'+name,...(kind==='contract'?['--smoke']:[]),'--json',outfile],{stdio:'inherit',timeout:300000});
      assert.equal(result.status,0,name+' successful exit: '+String(result.error??result.signal??''));
      const report=JSON.parse(readFileSync(outfile,'utf8'));
      assert.equal(report.fatal??null,null);
      assert.ok(report.total>0);
      if(expected!==null)assert.equal(report.total,expected);
      assert.equal(kind==='browser'?report.passed:report.pass,report.total,name+' all cases pass');
      if(kind==='contract')assert.equal(report.fail,0);
      console.log('PASS formal replacement '+name+' '+report.total+'/'+report.total);
    }catch(error){failures.push({id:name,message:error.stack||String(error)});console.error('FAIL '+name,error.message)}
  }
  // Keep the old version-and-set-ID checking purpose. This is the exact
  // approved metadata at the formal product baseline, not old pilot values.
  try{
    const {createContext,runInContext}=await import('node:vm');
    const {webcrypto}=await import('node:crypto');
    const expected={112101:4,112102:3};
    for(const id of ['112101','112102']){
      const ctx=createContext({console,structuredClone,crypto:webcrypto,performance,setTimeout,clearTimeout});
      ctx.window=ctx;
      runInContext(readFileSync('mathlab/mathlab_engine.js','utf8'),ctx);
      runInContext(readFileSync('mathlab/'+id+'_mathlab.js','utf8'),ctx);
      const meta=JSON.parse(JSON.stringify(ctx.MathLabMaterial.metadata));
      assert.equal(meta.materialId,id);assert.equal(meta.generationVersion,expected[id]);assert.equal(meta.problemSetId,id+'-main');
      assert.deepEqual(meta.examConfig.phases,['early','late']);assert.equal(meta.examConfig.questionCount,10);assert.equal(meta.examConfig.rowTimeSeconds,20);assert.equal(meta.examConfig.totalTimeSeconds,300);assert.equal(meta.examConfig.lpLimit,5);assert.equal(meta.examConfig.tpLimit,3);
      const round=await runInContext('MathLABEngine.generateRound({roundNumber:1},MathLabMaterial)',ctx);assert.equal(round.ok,true);assert.equal(round.set.questions.length,100);assert.equal(round.set.generationVersion,expected[id]);assert.equal(round.set.problemSetId,id+'-main');
      console.log('PASS formal version and saved-set identity '+id);
    }
  }catch(error){failures.push({id:'formal metadata',message:error.stack||String(error)});console.error('FAIL formal metadata',error.message)}

} finally {
  await browser.close();
}

if (failures.length) {
  console.error(JSON.stringify(failures, null, 2));
  process.exitCode = 1;
} else {
  console.log(`成功：${pageIds.length}ページすべてで一連の学習操作を確認しました。`);
}
