# Cloudflare Pages Functions のリクエスト枠

AIRONA-LAB は Cloudflare Pages（プロジェクト名 `aironalab`）で配信している。Workers Free のリクエスト上限は **アカウント全体で 1日 100,000 件**。Pages Functions の呼び出しもこの枠に入る。リセットは **UTC 0時（日本時間 09:00）**。

静的ファイルへのリクエストは、Functions を起動しないときだけ無料・無制限。Functions が先に動いたリクエストは、JS や画像でも 1 件として数えられる。

## 2026-12-27 に起きたこと

12/26 17:58 の `oogata2` で `functions/_middleware.js` を追加した。ページごとの `<title>`、sitemap、`/tabbeast0:00` のリダイレクト用だった。

ルートの `_middleware.js` があると、Cloudflare は `_routes.json` を自動生成し、内容が次になる。

```json
{
  "version": 1,
  "include": ["/*"],
  "exclude": []
}
```

この状態では HTML だけでなく、JS・CSS・画像・音声・`covers.json` まで全部 Functions を通る。middleware 内で `context.next()` しても、起動した時点で枠を消費する。

導入前は Functions の対象が `/api/*` と `/app/*` だけだった。7日間の Functions 成功件数は、12/21〜12/26 昼までほぼ横ばいで、12/26 夜から急増した。直近24時間で約 25 万件。アクセスが急に増えたのではなく、同じ閲覧でも静的ファイルまで数えられるようになった。

上限超過後は Fail open になり、Functions が飛ばされる。そのとき本番では次が起きた。

- `/api/commerce/health` や `/api/commerce/me` が JSON ではなく SPA の HTML を返す
- `/sitemap.xml` が XML ではなく HTML を返す
- ページごとの `<title>` 書き換えが止まる

COVERS 公開（`oogata`、12/26 17:06）は主因ではない。COVERS 単体では `/covers.json` も静的配信で、サムネイルは `i.ytimg.com` 側のリクエストになる。

## 再発防止

`public/_routes.json` を置き、静的パスを `exclude` する。Vite は `public/` を `dist/` にコピーするので、Pages のビルド成果物に入る。このファイルを消したり、`exclude` を空にしたりしない。

Functions を通してよいもの:

- HTML のページルート（`/`, `/covers`, `/minigames`, `/tokyo`, `/tabbeast/contact` など）
- `/sitemap.xml`
- `/api/*`
- `/app/*`

Functions を通してはいけないもの:

- `/assets/*`（Vite のハッシュ付き JS/CSS）
- 画像・音声・フォント
- `/covers.json`
- `/robots.txt`（`public/robots.txt` をそのまま返す）

`/tabbeast/*` をディレクトリごと除外してはいけない。`/tabbeast/contact` などの HTML まで middleware を通らなくなる。除外するのは `/tabbeast/*.png` のような静的ファイルだけ。

ページと同じ名前のディレクトリも同じ。`/equipments/*` は `/equipments` ページ自体にも一致し、使用機材リストのタイトルが出なくなった。`/equipments/*.webp` のように拡張子付きで除外する。

`/*.json` を除外してよい。このサイトの API は `/api/commerce/me` のように拡張子なしなので、`.json` 除外で API は止まらない。`/sitemap.xml` は middleware が生成するので、`/*.xml` は除外しない。

`functions/_middleware.js` を残す場合、`public/_routes.json` は必須。middleware を消して自動生成に戻すと、対象は再び `/api/*` と `/app/*` だけになる。SEO 用のタイトル書き換えは動かなくなる。

## 静的ファイルを増やしたとき

`public/` に新しいディレクトリや拡張子を足したら、`public/_routes.json` の `exclude` も更新する。拡張子ルール（`/*.png` など）で拾えないパスは、ディレクトリかファイル名を明示する。

確認:

1. `npm run build` のあと `dist/_routes.json` がある
2. `npx wrangler pages dev dist` で `/minigames` の HTML `<title>` がページ固有になっている
3. `/sitemap.xml` が XML、`/api/commerce/health` が JSON
4. `/assets/` の JS、`/covers.json`、`/monsterhunter/1.png` が正しい Content-Type で返る

本番反映後は、Cloudflare ダッシュボードの **Workers & Pages → aironalab → メトリクス** で Functions のリクエスト数を見る。HTML 閲覧に対して件数が桁違いに増えていたら、静的ファイルがまた Functions を通っている。

## 上限を超えたとき

- ダッシュボードの使用量は Workers & Pages 右の「今日のリクエスト」
- Fail open 中はサイトの見た目は出ても、ログイン・購入 API・sitemap・サーバー側タイトルが止まる
- 枠のリセットは翌日 09:00 JST
- 有料化（Workers Paid）は日次上限を外す手段であり、静的ファイルまで Functions に数える設定の代わりにはしない
