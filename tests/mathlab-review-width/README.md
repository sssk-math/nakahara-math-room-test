# 検定振り返り表示改修 B案 独立幅検証（試験専用）

対象：先生2026-12-31 07:07:19 第8B・第9A、選択した誤答行のみ説明の明確化。製品コード・公開版・main・実学習記録を変更しない合成試験用。

## ケース32
- 旧122301で途中式として受理された466.0074 CSS px反例を、当時の原問・TeX・判定SHA・測定幅を保持し、製品editorの正規分数シリアライズ（39入力ノード）に変換。入力枠460の別工程未解消を今回合格としない。振り返り表示だけを調べるため、明示的合成incorrect履歴を置く。元intermediate歴も混ぜ誤答優先表示を検証。
- 数字42/45/47/48/49/50/52/54/55/56/58/64ノード、末尾+の42/45/47/49/51桁を、2種類の代表理由幅・単独式領域502相当の閾値周辺で測定。固定阈値をSVG値から断定せず、実CHTML可視式幅・理由文字幅・gap・枠幅で決定。58/64桁は任意の誤答式（正式生成問題ではない）の全式幅超過を明示的に観察する。実教材metadata入力上限と比較記録。
- 既存14教材（1128＋1226）各実教材loadで短式・分数・同式重複・分母0（文字違い含む）・選択切替を検証。選んだ誤答以外の詳細が残らないことを確認する。設計上の表示限界・正答表示抑止は検定生成や数学正誤の再採点と混同しない。

## 判定
MathJax 3.2.2 CHTML の可視ink（assistive MathML除外）を stage transform で正規化 CSS px。18px以上、数式1行、短式の横並び、長式のみ理由の次罫線27px追加、基本行27/54px、理由重なり0、横スクロールなし、数式と理由クリップ0（既知の任意誤答超幅のみ残存として別記）、選択唯一/aria-pressed、赤表示、回数列・正答行・模範式なし、合成localStorage前後完全一致。旧122301合法入力の入力枠幅試験はこの範囲外。

`report.pass` は規定を満たせる合成ケースと超幅監査表示のテスト条件の合格を示すだけ。`report.allInputDisplayGuaranteed` は超幅任意誤答があれば false、`residuals` に実測値と材料・viewportを保存する。全表示保証とは分け、先生の判断が必要な残存として報告する。未試験を合格としない。

## 実行
```
npm install --no-save playwright mathjax@3.2.2
npx playwright install --with-deps chromium webkit
node review-width-native.cjs --repo /path/to/candidate --browser chromium --viewport pc --handedness right --out evidence/chromium-pc
node review-width-native.cjs --repo /path/to/candidate --browser webkit --viewport ipad-landscape --handedness left --out evidence/webkit-ipad
```
`--viewport all|pc|ipad-landscape|ipad-portrait`, `--material`, `--case` (正規表現) の選択可。CIで候補html/reason module固定SHAを監査し、HTTP応答だけ閉包末尾に試験用hookを挿入、候補の製品描画関数を直接呼ぶ。候補製品ソースは書き換えない。未開放7教材はHTTP応答の当該JSONオブジェクト内statusだけテスト用にopenへ変更。実学習記録はアクセスせず、非永続ブラウザcontextを材料・viewport毎に新規作成。実ブラウザ試験は物理PC・iPad試験とは異なる。

構文確認・最新reason helper12a63に対する独立期待理由63/63照合済み。ローカルChromium起動は復旧不能のためCI実測を待つ。正式CI成功・実ブラウザ合格判定はまだ行わない。
