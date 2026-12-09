---
name: kitamachi-upload
description: 西川口 北町町会HPに回覧板・配布書類・ごみカレンダーなどのPDFを載せる手順。PDFやzipを渡されて「アップして」「回覧を載せて」と頼まれたとき、新着情報・北町カレンダーの登録をするときに使う。
---

# 北町町会HP 回覧・PDFアップロード手順

サイトは GitHub Pages（main ブランチ）で公開。管理画面やスプレッドシートは使わず、データファイルを直接編集して push する。やりとりはすべて日本語で。

## 置き場所

| 種類 | ファイル |
|---|---|
| 回覧・配布書類 | `data/kairan.js` の `window.KITAMACHI_KAIRAN`（新しい月を**先頭**に追加） |
| 月のごみ収集日カレンダー | 同じ月の `gomi: { ja, zh }` → `pdfs/gomi/YYYY-MM-ja.pdf` / `-zh.pdf` |
| 年間ごみカレンダー | `data/kairan.js` 末尾の `window.KITAMACHI_GOMI_NENDO` |
| 回覧PDF本体 | `pdfs/kairan/YYYY-MM/<内容が分かる英小文字>.pdf` |
| 新着情報 | `data/news.js` の `window.KITAMACHI_NEWS`（**先頭**に追加。トップは最新5件、全件は news.html） |

## 手順

1. **受け取り**
   - zip はファイル名が Shift_JIS のことが多く、macOS の unzip では文字化け・失敗する。
     `python3 -I .claude/skills/kitamachi-upload/scripts/unzip_sjis.py <zip> <空の展開先>` で展開する（展開先は scratchpad 等の作業用フォルダ）。
   - PDF の中身は pypdf などで文字を抜くか、画像として読んで確認する。
2. **公式サイトで公開済みか確認**
   - 公開済み → `type: 'link'` で公式URL。
   - 未公開 → PDF を `pdfs/kairan/YYYY-MM/` に置いて `type: 'pdf'`。
   - 公式リンクでも `curl -sIL <URL>` で `content-disposition: attachment`（強制ダウンロード）なら PDF をサイトに置く。
     例：仲町中だより（edumap）、SPORTSかわぐち（kawaspo）。
   - 号数なしで毎月上書きされるURL（例：公民館だよりの kanpou.pdf）も PDF で保存する。
3. **`data/kairan.js` に月を追加**
   - グループは次の4つ（該当がなければ省略）：`北町町会から` / `地域の行事` / `市・公共機関から` / `学校から`
   - 項目の形：`{ title, issuer, type: 'pdf'|'link', url }`
   - 仲町小だよりは学校サイトに未掲載のため PDF で載せ、タイトルに発行日を付ける（例「仲町小だより 10月号（10/16発行）」）。月半ば発行なので翌月の回覧に入る。
4. **`data/news.js` にお知らせ追加**
   - 形：`{ date: 'YYYY.MM.DD', category: '回覧'|'ごみ'|'イベント'|'交通規制' など, content, link }`
   - link はサイト内なら相対パス（例 `kairan.html#m2026-11`）、外部は https://。
5. **北町カレンダーに行事を登録**
   - カレンダー：`nishikawaguchi.kitamachi@gmail.com` のメインのカレンダー（トップに埋め込み、一般公開）。2026-12-09 に旧 `kitacho.nishikawaguchi@gmail.com` から引っ越し済み。
   - 日付のある行事は**過去の日付でも登録**する。省いたものがあれば必ず報告で明記する（例：日付が読み取れないポスター）。
   - ICS ファイルを作り、Chrome（Claude in Chrome）で Googleカレンダーの「設定 → インポート」から、追加先を北町カレンダーにして取り込む。ICS は file_upload で作業フォルダから渡せる。
   - UID は `kitamachi-<種類>-<MMDD>-<YYYY>@kitamachi-hp` にそろえる（重複取り込み防止。2026-12-06以前に登録した分は kitacho- のまま）。
   - 取り込み後、公開表示（埋め込み）で反映を確認する。
6. **確認して commit & push**
   - 置いたPDFのパスが全部存在するか確認する（`data/kairan.js` の url を走査）。
   - push 後、公開URL（https://nishikawaguchi-kitamachi.jp/ 配下）が 200 を返すか確認する。
   - GitHub Pages はキャッシュが約10分残るので、ユーザーには ⌘+Shift+R（強制再読み込み）を案内する。
   - 大きいPDFで push が失敗したら `git config http.postBuffer 524288000`。

7. **LINEでお知らせ（本人がボタンを押す）**
   - 送信は自動ではしない。push 後、ユーザーに「GitHub の Actions → 『LINEでお知らせを送る』→ Run workflow」を案内する。
   - まず「確認だけ（送信しない）」で文面を見てもらい、良ければ「送信する」で再実行してもらう。
   - 文面は `data/news.js` の**最新日付**の新着をまとめて1通になる。1回の回覧登録で送るのは1通だけにする（無料は月200通＝友だち数×回数）。同じ日付で余計な新着を足さないこと。
   - 仕組み：`.github/workflows/line-notify.yml` と `.github/scripts/line-notify.mjs`。鍵は GitHub Secrets の `LINE_CHANNEL_ACCESS_TOKEN`（本人が登録。エージェントは扱わない）。

## 名称・掲載の決まり

- 名称は「西川口 北町町会」、発行元・グループ名は「北町町会」（「町内会」は使わない。建物名の「町内会館」はそのまま）。
- 町会資料に会長・役員の氏名が入っていても、そのまま掲載してよい（確認済み）。
- **黒塗りに注意**：PDFの黒塗りは見た目だけで、下の文字（電話番号など）が残っていることが多い。文字を抜き出して確認し、残っていたら画像化して文字データのないPDFに作り直してから載せる（pypdfium2 で 200dpi 描画 → Pillow で PDF 保存）。例：2026年12月「はたちの祝い」の携帯番号。
- それ以外で個人名・学校資料など載せて問題がありそうなものは、掲載前にユーザーに一言確認する。

## やらないこと

- LINEのトークンやパスワード、アカウント作成・支払いは扱わない（ユーザー本人が行う）。
