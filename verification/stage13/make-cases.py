import json,pathlib
root=pathlib.Path('site/dist')
materials={'112101':('加法',10,20,2,2,[]),'112102':('減法',10,20,1,2,['112101']),'112103':('加法・減法',8,30,1,3,['112101','112102']),'112104':('分数の加法・減法',6,45,2,2,['112103']),'112201':('乗法',10,20,1,2,['112103']),'112202':('除法',8,30,2,3,['112201']),'112203':('乗法・除法',6,45,1,2,['112201','112202']),'112204':('分数の乗法・除法',6,45,1,2,['112203'])}
cases=[]
def add(cid,axis,title,ref,setup,steps,expected,evidence='操作前後の画面・観測値を備考／証跡に記録',**kwargs):
 cases.append(dict(id=cid,axis=axis,title=title,ref=ref,setup=setup,steps=steps,expected=expected,evidence=evidence,**kwargs))
for mat,(name,num,row,learn,late,pres) in materials.items():
 common=dict(material=mat)
 add(mat+'-A','1','入室・教材選択 '+name,'共通2章・3.1／教材1章',{'member':'1111','profile':'prerequisites','target':'empty'},['準備後に学年選択→第1学年→正負の数→対象教材。','退室し、選択位置を確認。','直接リンクから再入室。'],['前提教材の学習範囲条件に従い入室可。','教材番号・名称一致、前画面へ戻る。','他教材記録が変更されない。'],**common)
 add(mat+'-P','2','学習・途中式・手動判定 '+name,'共通4.2・6章／教材7～8章',{'member':'1111','profile':'prerequisites','target':'empty'},['問題演習→001を選択。表示番号を控える。','教材指定の途中式を入力し判定、必要な段階を経て最終正解。','次へ／戻るを操作、一覧を確認。'],['入力だけでは自動判定しない。正しい途中式・最終解答のみ受理。','ノーミス★、演習タイマー「-:--」「--.-」。','正解・入力・画面遷移が教材7章の条件に適合。'],**common)
 add(mat+'-H','2','誤答2回・強制移行・再挑戦 '+name,'共通4.3・6章／教材7～8章',{'member':'1111','profile':'prerequisites','target':'empty'},['演習で明らかな誤答を1回判定しヒント確認。','同じ強制先段階で2回不正解となるまで誤答しノート確認（強制先の誤答回数を区別）。','正しい途中式／答えで☆クリア→再挑戦し★を確認。'],['誤答履歴・強制移行先が適切。対象段階の正しい途中式／答えを表示し自動入力しない。','☆→★、初回誤答履歴と最新★が分離。','空・pendingは誤答非加算。'],**common)
 drill=3 if mat in ('112101','112202') else 2
 add(mat+'-D','2','ドリル・進級 '+name,'共通4.1～4.4／教材2～3・7章',{'member':'1111','profile':'prerequisites','target':'round99','stage':drill},['演習一覧で当該ステージの99★を確認。','最後の1問を教材ドリルの許容省略条件でノーミス正解。','進級案内を確定し次ステージの番号と記録を確認。'],['99では未完了／100★で完了日時を保存。','次ステージが100問・連続番号で開放。正解判定は教材固有条件に従う。','既存★重複加算なし。'],**common)
 add(mat+'-R','7','学習記録・活動別手動初期化 '+name,'共通7・9.5',{'member':'9999','profile':'all','target':'badges'},['学習記録と演習・検定バッジを確認。','先生用初期化画面で演習初期化を一度取消、再度実行。','検定初期化の対象内容を確認後実行。他教材も確認。'],['9999のみ操作。取消で変更なし。対象活動のみ消去し対象epoch更新。','他活動、他教材、メンバー・設定は維持。新規バッジ通知なし。','演習初期化は正式S1生成後確定。'],**common)
 phases=['early','middle','late'] if mat=='112202' else ['early','late']
 jp={'early':'前期','middle':'中期','late':'後期'}
 for phase in phases:
  stage=1 if phase=='early' else 2 if phase=='middle' else min(late+1,5)
  add(mat+'-E-'+phase,'4','生徒・'+jp[phase]+'検定 '+name,'共通5.1～5.6・9.3／教材4章',{'member':'1111','profile':'prerequisites','target':'phase','phase':phase},['検定入口を開き、自動決定区分・通知を確認。','開始し最初の問題・タイマーを確認。必須途中式／正解を判定する。','誤答・保留の挙動を確認後、正式終了まで受検し、結果・直近振り返りへ。'],[f'{jp[phase]}固定・{num}問・全体300秒・1行{row}秒・LP5/TP3累積。','誤答LP1、保留非消費、正しい途中式で行時間再設定。','正式終了後1回のみ記録。区分・実着手・答え・入力履歴が一致。'],phase=phase,**common)
  add(mat+'-T-'+phase,'6','先生選択・実Worker計測 '+jp[phase]+' '+name,'共通5.1・5.3・8章',{'member':'9999','profile':'prerequisites','target':'empty'},['先生の検定入口で指定区分を選択し開始、問題表示を確認。','中断確認を取消してから確定（受検回数を確認）。','補助ページ「Worker実計測」から同じ教材・区分で初回と再走を実測。'],[f'9999自由選択・{num}問・{row}秒。','中断は受検数・直近履歴を更新しない。','実Worker生成＋独立validator＋応答受信が各3000ms未満、計測値を記録。'],phase=phase,probe=True,**common)
# specific cases
add('OPEN-99','1','検定開放 99クリア','共通5.1',{'member':'1111','profile':'prerequisites','target':'custom','stars':80,'clear':99},['検定を押す。'],['未開放、100問クリア条件と現在値99を案内。'],material='112101')
add('OPEN-79','1','検定開放 79★','共通5.1',{'member':'1111','profile':'prerequisites','target':'custom','stars':79,'clear':100},['検定を押す。'],['未開放、80★条件と現在79を案内。'],material='112101')
add('OPEN-80','1','検定開放 100／80','共通5.1',{'member':'1111','profile':'prerequisites','target':'custom','stars':80,'clear':100},['検定を押す。'],['前期開始前画面に入れる。'],material='112101')
for ix,(a,b) in enumerate([(False,False),(False,True),(True,False),(True,True)],1):
 add(f'AND-{ix}','1',f'112203 前提AND {int(a)}/{int(b)}','共通2章／112203 1章',{'member':'1111','profile':'prerequisites','target':'empty','and':[a,b]},['学年→単元→112203、続けて直接リンク。'],['両方成立時のみ入室。' if a and b else '未成立の前提を案内し直接リンクも拒否。'],material='112203')
add('ID-6113','1','6113 生徒扱い','共通2・5.1',{'member':'6113','profile':'empty','target':'empty'},['学年選択から第1学年。112101を入室し検定を押す。'],['6年1組13番表示、一般生徒として検定未開放・先生初期化なし。'],material='112101')
add('ID-INVALID','1','未登録・異常ID','共通2・5.1',{'member':'invalid','profile':'empty','target':'empty'},['直接教材へアクセス。'],['登録画面へ戻り、検定／初期化に入らない。'],material='112101')
for mat in ['112104','112202','112203','112204']:
 add(mat+'-F','3','分数入力・数式安定 '+materials[mat][0],'共通3.2～3.3／教材7章',{'member':'9999','profile':'prerequisites','target':'phase','phase':'late'},['演習一覧で分数を含む問題を選択。','分母→分の→分子、矢印移動、消す、全消去、負符号・括弧を操作。','途中式を判定しMathJax描画・ノート・振り返りを確認。'],['分数構造・カーソル同一、分母0／不完全入力は正式判定に従う。','正式数式の範囲で18～24px、自動縮小、枠外なし。','描画後の一時ちらつき・キー操作不整合なし。'],material=mat)
for mat,row in [('112101',20),('112103',30),('112204',45)]:
 add('TIME-'+str(row),'5',f'実時計 {row}.0→{row-0.1:.1f}秒','共通5.3～5.5',{'member':'9999','profile':'prerequisites','target':'empty'},['前期検定を開始し可能なら動画で初期表示と100ms後を確認。','正答途中式・誤答・空・保留の時間リセットを確認。','画面をバックグラウンドに移し数秒後復帰、実経過と比較。'],[f'正式開始時300秒・{row}.0秒、100ms経過後の理論値{row-0.1:.1f}秒。動画時刻の精度不足は保留。','途中式正解のみ再設定。バックグラウンドで時間延長なし。','LP/TP二重消費・全体期限延長なし。'],material=mat)
add('TP3','5','行タイムアウト累積3回','共通5.4',{'member':'9999','profile':'prerequisites','target':'empty'},['前期検定開始、行時間切れを待つ。','正答を挟んでさらに2回行時間切れ。'],['TP3→2→1→0、正答で回復しない。同じ問題・入力保持、3回目で正式終了。'],material='112101')
add('LP5','5','誤答5回・全体期限','共通5.4～5.5',{'member':'9999','profile':'prerequisites','target':'empty'},['検定開始、空入力・保留と実誤答を区別し誤答5回。','再挑戦し別試行で実時間300秒期限を観測（行残を維持する途中式／正答を適宜行う）。'],['空/保留非消費、誤答5回で終了。別試行で全体時間優先、タイマー停止と終了一回性。'],material='112104')
add('BADGE','7','獲得通知・集約・コレクション','共通2.4・7章',{'member':'9999','profile':'all','target':'badgecross'},['学習記録、コレクションで既得と未獲得を確認。','前期検定1回を正式終了（受検9→10）。通知後結果画面へ。','コレクションで詳細12種を確認、再読込。'],['保存成功後ΣⅠ通知、複数獲得は集約。閲覧のみで授与・書込なし。','一覧・詳細の表示／フォーカス復元。'],material='112101')
add('CONFLICT','8','複数タブ競合','共通9.1～9.4',{'member':'9999','profile':'prerequisites','target':'custom','stars':80,'clear':100},['同じ教材を2タブで開く。Aで演習を更新。Bの古い状態から更新を試す。','Bを再読込し記録確認。'],['古いrawから上書きしない、安全停止又は再読込案内。Aの記録保護。'],material='112101')
add('EPOCH','8','旧epochの書込拒否','共通9.4～9.5',{'member':'9999','profile':'prerequisites','target':'custom','stars':80,'clear':100},['同教材を2タブで開く。Aで演習開始、Bで先生操作の演習初期化。','Aで古い問題を確定しようとする。'],['旧候補拒否、新epoch・新記録維持、他活動・教材不変。'],material='112101')
for name,mode,steps,expected in [
 ('DELAY','delay',['模擬ページで前期検定を開始。300ms後案内を確認し正常応答を待つ。'],['準備中表示→正常開始、準備中は時間・LP/TP非消費。']),
 ('TIMEOUT','timeout',['模擬ページで検定開始。3秒超過後に画面と記録確認。'],['3秒以上の応答を採用しない。開始前へ復帰、記録不変。']),
 ('STALE','stale',['模擬ページで検定開始。異なるtokenの応答を受ける。'],['古い応答拒否・安全停止、未検証問題の採用なし。']),
 ('WORKER','workerfail',['模擬ページで検定開始。Worker生成例外を確認。'],['開始前に安全復帰、記録・連続正解不変。']),
 ('QUOTA','quota',['模擬ページでステージ3の未クリア問（300）を開く。右下「模擬書込失敗を有効」を押してから正解し、保存失敗案内を確認。'],['既存raw保護、未保存の★・バッジを確定しない。']),
 ('IDB','idb',['模擬ページで検定開始を試す。'],['IDB利用不可時は読取専用・開始拒否。'])
]:
 add('FAULT-'+name,'6' if mode in ['delay','timeout','stale','workerfail'] else '8',f'異常系模擬：{name}','共通5.3・8・9章',({'member':'9999','profile':'prerequisites','target':'round99','stage':3} if mode=='quota' else {'member':'9999','profile':'prerequisites','target':'custom','stars':80,'clear':100}),steps,expected,material='112101',fault=mode)
add('LAYOUT','9','3:2・横画面・表示倍率','共通3.1～3.3',{'member':'9999','profile':'all','target':'phase','phase':'late'},['演習で2～4因子の正式問題、長い分数入力・ノートを表示。','横画面・回転・ピンチで拡大後復帰。','入力枠とノートが重ならず、表示倍率を記録。'],['960×640基準の縦横同比例fit、18px下限。正式範囲で欠けなし、MathJax安定。'],material='112204')
add('KEYS','10','既存タッチ・物理キー操作','共通3.3～3.4',{'member':'9999','profile':'all','target':'empty'},['メニューの矢印／Enter、テンキーA/B、入力の移動・削除、確定後Enter/Backspaceを確認。','中断確認No/Yes、背景操作、戻る後フォーカスを確認。'],['選択・入力・削除・画面遷移が正式状態に従う。判定は明示操作のみ。'],material='112104')
add('EXTREME17','9','別観測：未提出17因子','共通3.3（正式範囲外・観測）',{'member':'9999','profile':'all','target':'empty'},['入力可能な範囲で長い未提出17因子相当の式を入力。送信／判定しない。','18px到達と枠外の有無を記録し消去。'],['正式問題2～4因子の合否へ計上しない。発生状況を記録。'],material='112204',optional=True)
root.joinpath('cases.json').write_text(json.dumps(cases,ensure_ascii=False,indent=2))
print(len(cases),'cases / device',len([c for c in cases if not c.get('optional')]), 'mandatory; ids',len(set(c['id'] for c in cases)))
