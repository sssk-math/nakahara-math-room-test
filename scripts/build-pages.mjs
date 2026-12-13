import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

const root = process.cwd();
const order = ["core.js", "screens.js", "student.js", "input.js", "quiz.js", "timer.js", "records.js", "form.js"];
const pages = {
  "122101.html": { title: "文字式の加減（Step1：同類項の和）", subtitle: "Step1：同類項の和", practiceKey: "doukou_no_wa_practice_progress_v1", kenteiKey: "doukou_no_wa_kentei_records_v1", pageFile: "pages/122101.js" },
  "122102.html": { title: "文字式の加減（Step2：同類項の差）", subtitle: "Step2：同類項の差", practiceKey: "doukou_no_sa_practice_progress_v1", kenteiKey: "doukou_no_sa_kentei_records_v1", pageFile: "pages/122102.js" },
  "122103.html": { title: "文字式の加減（Step3：同類項の和差）", subtitle: "Step3：同類項の和差", practiceKey: "doukou_no_wasa_practice_progress_v1", kenteiKey: "doukou_no_wasa_kentei_records_v1", pageFile: "pages/122103.js" },
  "122104.html": { title: "文字式の加減（Step4：3項の同類項）", subtitle: "Step4：3項の同類項", practiceKey: "doukou_3koumoku_practice_progress_v1", kenteiKey: "doukou_3koumoku_kentei_records_v1", pageFile: "pages/122104.js" },
  "122105.html": { title: "文字式の加減（Step5：文字と数の3,4項）", subtitle: "Step5：文字と数の3,4項", practiceKey: "mojisuu_34koumoku_practice_progress_v1", kenteiKey: "mojisuu_34koumoku_kentei_records_v1", pageFile: "pages/122105.js" },
  "122106.html": { title: "文字式の加減（Step6：文字の和）", subtitle: "Step6：文字の和", practiceKey: "mojishiki_kagen_step6_practice_progress_v1", kenteiKey: "mojishiki_kagen_step6_kentei_records_v1", pageFile: "pages/122106.js" },
  "122107.html": { title: "文字式の加減（Step7：文字式の差）", subtitle: "Step7：文字式の差", practiceKey: "mojishiki_kagen_step7_practice_progress_v1", kenteiKey: "mojishiki_kagen_step7_kentei_records_v1", pageFile: "pages/122107.js" },
  "122108.html": { title: "文字式の計算（Step8【Final】：文字式の和差）", subtitle: "Step8【Final】：文字式の和差", practiceKey: "mojishiki_kagen_step8_practice_progress_v1", kenteiKey: "mojishiki_kagen_step8_kentei_records_v1", pageFile: "pages/122108.js" }
};

const template = await readFile(path.join(root, "templates/main.html"), "utf8");
const css = await readFile(path.join(root, "templates/styles.css"), "utf8");
const modules = await Promise.all(order.map(name => readFile(path.join(root, "common", name), "utf8")));
const outputs = [];
const outputDirectory = path.join(root, "122");
await mkdir(outputDirectory, { recursive: true });

for (const [outputName, config] of Object.entries(pages)) {
  const pageCode = await readFile(path.join(root, config.pageFile), "utf8");
  const inlineJs = [...modules, pageCode].join("\n\n");
  new Function(inlineJs);

  let html = template
    .replaceAll("{{PAGE_TITLE}}", config.title)
    .replaceAll("{{PAGE_SUBTITLE}}", config.subtitle)
    .replace("{{COMMON_CSS}}", () => css)
    .replace("{{INLINE_JS}}", () => inlineJs)
    .replaceAll("{{PRACTICE_PROGRESS_KEY}}", config.practiceKey)
    .replaceAll("{{KENTEI_RECORDS_KEY}}", config.kenteiKey);

  if (/\{\{[A-Z_]+\}\}/.test(html)) throw new Error(outputName + ": unresolved placeholder");
  outputs.push({ outputName, html });
}
for (const output of outputs) {
  await writeFile(path.join(outputDirectory, output.outputName), output.html, "utf8");
  console.log("Built " + output.outputName);
}
