---
name: kitamachi-domain
description: 西川口 北町町会HPの独自ドメイン nishikawaguchi-kitamachi.jp を お名前.com で取得し、GitHub Pages につなぐ手順。ドメインの申し込み・DNS設定・HTTPS化・URL切り替えを頼まれたときに使う。
---

# 独自ドメイン取得と切り替え手順

## 決まっていること（2026-11-29 時点）

| 項目 | 内容 |
|---|---|
| 取得するドメイン | `nishikawaguchi-kitamachi.jp` |
| 申し込み先 | お名前.com |
| 名義・支払い | サイト管理者本人（個人で契約・個人で支払い） |
| 旧URL | `https://nemotokatsumi.github.io/kitacho-hp/`（リポジトリ名変更により 2026-12-09 から 404。住民向けのリンクはすべて新URLに差し替え済み） |
| 切り替え後のURL | `https://nishikawaguchi-kitamachi.jp/` |

## 進み具合（2026-12-07 15:20 JST 時点）

別のClaude（スマホのClaude Duet）がここまで進めた。続きはこの表の「残り」から。

| 手順 | 状態 |
|---|---|
| 1. お名前.com で申し込み | 済み。12/6 申し込み、12/7 登録完了。1年・初年度1円、Whois情報公開代行あり、有料オプションなし。.jp なのでドメイン情報認証メールの対応は不要。 |
| Whois の確認 | 済み。JPRS WHOIS で登録者名は非表示、公開連絡窓口はお名前.comの公開代行。本人の住所・電話は出ていない。有効期限 2027/12/31。 |
| 2. GitHub アカウントでドメイン追加 | 済み（Settings → Pages → Add a domain）。**Verify はまだ通っていない**（12/7 15:20 に押したときは TXT が見つからなかった）。 |
| 3. お名前.com の DNS 設定 | 済み。下の表の10行を「DNSレコード設定」で保存。同時に**ネームサーバーを 01〜04.dnsv.jp に変更**（初期設定の dns1/dns2.onamae.com はパーキング用で、DNSレコード設定が効かないため）。反映は最大72時間。 |
| 4. Pages の Custom domain | 済み。`nishikawaguchi-kitamachi.jp` を保存し、GitHub が `CNAME` ファイルをコミットした（6f87ffc）。**消さないこと**。12/7 時点は「DNS Check in Progress」、証明書は未発行で Enforce HTTPS は押せない。 |

### 12/7 夜の確認（Mac の Claude Code）

- `git pull` 済み（CNAME 取り込み）。
- DNS は Google（8.8.8.8）・Cloudflare（1.1.1.1）とも反映済み：A 4つ・AAAA 4つ・NS 01〜04.dnsv.jp・www の CNAME・TXT すべて返る。
- **証明書は発行済み**（Let's Encrypt、ドメインと www の両方。GitHub が自動更新する）。`https://nishikawaguchi-kitamachi.jp/` でトップ・回覧・新着・PDF・データが 200。
- www → `https://nishikawaguchi-kitamachi.jp/` に転送 OK。
- 古い github.io は新ドメインに転送されるが、**まだ http:// への転送**（Enforce HTTPS が未チェックのため）。
- `kitamachi-upload` の公開URLを新ドメインに置き換え済み。LINE通知の文面は `CNAME` を読んで自動で新ドメインになる。

### 12/9 の状況

- LINE のリッチメニュー6つ（ごみ収集日は `#gomi-card`）・応答メッセージ・プロフィールのWebサイト欄を新URLに変更済み（本人）。あいさつメッセージは元々URLなし。
- リポジトリ名を `kitamachi-hp` に変更済み。旧 `github.io/kitacho-hp/` は 404、`github.io/kitamachi-hp/` は新ドメインへ 301。
- 下の「残り」1〜5 はすべて完了。

### 残り（12/7 時点のメモ。12/9 にすべて完了）

1. ローカルで `git pull`（`CNAME` を取り込む）。
2. DNS の反映を確認する（下の「確認コマンド」）。TXT が返ったら、GitHub の Settings → Pages → Verified domains で `nishikawaguchi-kitamachi.jp` の **Verify** を押す。
3. リポジトリの Settings → Pages で DNS チェックが通り、証明書が出たら（最大24時間ほど）**Enforce HTTPS** にチェック。
4. 4章の「確認する」を実施（新URL・www・古いURLの転送・回覧/新着/PDF/カレンダー）。
5. 5章「切り替え後にやること」。github.io の URL 置き換え、リポジトリ名の変更は本人に確認してから。LINE は本人の作業。

反映中は、古い github.io の URL も新ドメインへ転送されるため、DNS がまだ古い人には一時的にお名前.comの仮ページが見える。数時間で揃う。

### 確認コマンド（Mac のターミナル / Windows のコマンドプロンプト）

```
nslookup nishikawaguchi-kitamachi.jp 8.8.8.8
nslookup -type=TXT _github-pages-challenge-nemotokatsumi.nishikawaguchi-kitamachi.jp 8.8.8.8
nslookup -type=NS nishikawaguchi-kitamachi.jp 8.8.8.8
nslookup www.nishikawaguchi-kitamachi.jp 8.8.8.8
```

- 1行目：185.199.108〜111.153 の4つが出れば OK（12/7 15:18 時点で Google DNS は返していた）。
- 2行目：TXT の値が出れば Verify を押せる。値は GitHub の Verified domains 画面と DNS 設定画面にある（ここには書かない）。
- 3行目：01〜04.dnsv.jp になっていれば、ネームサーバー変更が反映済み。
- 4行目：nemotokatsumi.github.io を経由して同じ4つの IP が出れば OK。

## 進め方の決まり（エージェント向け）

- アカウント作成、パスワード・認証コードの入力、カード情報の入力、最後の「申し込む」ボタンは**本人が行う**。エージェントは画面の案内と、それ以外の入力・確認を手伝う。
- 申し込み前に、ドメイン名・年数・オプション・**合計金額**を本人に見せて確認をとる。
- 料金は変わるので、下の金額は目安。必ず申し込み画面の金額で確認する。

## 1. お名前.com で申し込む

1. お名前.com で `nishikawaguchi-kitamachi.jp` を検索し、空いていることを確認する。
2. 登録年数は **1年**。
   - 目安：初年度 1円前後、2年目以降の更新 約3,124円/年（2026-11 時点の表示）。
3. **Whois情報公開代行を必ず付ける**。
   - 付けないと、登録者の氏名などが Whois で誰でも見られる。
   - 申し込みと同時なら無料。後から付けると約1,078円/年かかる。
4. 次のオプションは**付けない**（チェックを外す）。
   - レンタルサーバー：GitHub Pages で公開するので不要。
   - SSL証明書：GitHub Pages が無料で HTTPS にするので不要。
   - メール、ドメインプロテクションなどの有料オプション。
5. 合計金額を本人に確認してもらい、本人が会員登録・支払い情報の入力・申し込みを行う。
6. 申し込み後に届く **ドメイン情報認証のメール**（登録者のメール確認）を、本人が期限内に承認する。承認しないとドメインが止まる。
7. 自動更新は ON を推奨。うっかり切れると、サイトとLINEのリンクがすべて止まる。

## 2. GitHub でドメインの持ち主確認（乗っ取り防止）

1. GitHub の **アカウント**の Settings → Pages → 「Add a domain」に `nishikawaguchi-kitamachi.jp` を入れる。
2. 表示された TXT レコード（`_github-pages-challenge-nemotokatsumi` の値）を控える。次の DNS 設定で一緒に入れる。
3. DNS が反映されたら「Verify」を押す。

## 3. お名前.com で DNS を設定

お名前.com Navi → ネームサーバー/DNS → ドメインDNS → 「DNSレコード設定」で次を追加する。ネームサーバーはお名前.comの DNS 用（01〜04.dnsv.jp）にする（同じ画面のチェックボックスで一緒に変更できる）。

| ホスト名 | 種類 | 値 |
|---|---|---|
| （空欄＝ドメインそのもの） | A | 185.199.108.153 |
| （空欄） | A | 185.199.109.153 |
| （空欄） | A | 185.199.110.153 |
| （空欄） | A | 185.199.111.153 |
| （空欄） | AAAA | 2606:50c0:8000::153 |
| （空欄） | AAAA | 2606:50c0:8001::153 |
| （空欄） | AAAA | 2606:50c0:8002::153 |
| （空欄） | AAAA | 2606:50c0:8003::153 |
| www | CNAME | nemotokatsumi.github.io |
| _github-pages-challenge-nemotokatsumi | TXT | 手順2で控えた値 |

反映には数十分〜数時間かかる。`dig +short nishikawaguchi-kitamachi.jp` で上の4つのIPが返ることを確認する。

## 4. GitHub Pages にドメインを設定

1. リポジトリの Settings → Pages → Custom domain に `nishikawaguchi-kitamachi.jp` を入れて保存する。
   - リポジトリ直下に `CNAME` ファイルができる。ローカルでは `git pull` する。
2. DNS チェックが通り、証明書が発行されたら（最大24時間ほど）**Enforce HTTPS** にチェックを入れる。
3. 確認する。
   - `https://nishikawaguchi-kitamachi.jp/` でトップが開く。
   - `https://www.nishikawaguchi-kitamachi.jp/` も開く（ドメインそのものに転送される）。
   - 回覧・新着・PDF・カレンダーの埋め込みが表示される（サイト内リンクは相対パスなので、そのまま動く）。
   - 古い github.io のURL（リポジトリ名変更後は `https://nemotokatsumi.github.io/kitamachi-hp/`）が新しいURLに自動で転送される。

## 5. 切り替え後にやること

| やること | 担当 |
|---|---|
| 公式LINE（@806qxhtv）のリッチメニュー6つのリンクを新URLに変更（ホームページ / #news / kairan.html / #calendar / kairan.html / #join） | 本人（LINE公式アカウントの管理画面） |
| LINEのビジネスプロフィールのWebサイト欄を新URLに変更 | 本人 |
| 友だち追加QRはLINE側のURLなので変更不要 | — |
| `.claude/skills/kitamachi-upload/SKILL.md` などに書いてある github.io のURLを新URLに置き換える | エージェント |
| GitHubのリポジトリ名を `kitacho-hp` → `kitamachi-hp` に変更（独自ドメインならURLに出ないので安全）。あわせてローカルの作業フォルダ名も変更し、`git remote set-url` で新しい名前に合わせる | **済み（2026-12-09）**。リポジトリは `nemotokatsumi/kitamachi-hp` |
| 回覧・チラシなど紙に載せるURLやQRがあれば新URLで作り直す | 相談して決める |

## つまずきやすい点

- `.jp` はドメイン情報認証メールを放置すると利用停止になる。
- お名前.com の画面には有料オプションの勧誘が多い。申し込み直前の明細を必ず確認する。
- DNS 反映前に Custom domain を入れるとエラーになることがある。時間をおいて再保存すればよい。
- Enforce HTTPS がグレーで押せないときは、証明書の発行待ち。数時間待つ。
