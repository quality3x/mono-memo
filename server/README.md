# 任意のプライベートバックアップサーバー

Cloudflare Workers / KV の無料枠を使う場合の実装例です。未デプロイです。アプリ本体はサーバーなしで引き続き使えます。課金契約・有料プランへの変更は不要です。無料枠の上限と提供条件はアカウント開設時に提供元で確認してください。

## 設置

1. Cloudflare の無料アカウントと Node.js を用意し、このディレクトリで `npx wrangler login` を実行します。
2. `npx wrangler kv namespace create BACKUPS` で専用保存領域を作り、返された ID を wrangler.jsonc に設定します。
3. `ALLOWED_ORIGIN` をアプリのオリジン（パスなし）にします。
4. `npx wrangler secret put BACKUP_TOKEN` に十分に長いランダムな秘密トークンを入力します。トークンをソースや GitHub に書かないでください。
5. `npx wrangler deploy` で公開します。公開 URL の `/backup` が API になります。

1つの設置は1人専用です。複数人用のアカウント・同期サービスではありません。データは暗号化バックアップ形式ではなく JSON で保存されます。アップロードは上書き方式、上限は8 MBです。KV の反映には時間がかかる場合があります。

## 接続用モジュール

アプリの公開ファイルにある server-adapter.js の `createBackupClient('https://あなたのWorker.workers.dev/', async () => token)` から `upload(backup)` / `download()` を呼べます。token はメモリ上で扱い、保存やバックアップに含めません。upload にはアプリから書き出した JSON を渡します。download の戻り値を JSON ファイルとして保存し、アプリの「ファイルから復元」で検証・確認して取り込みます。

現在の画面にはサーバー設定や自動同期は組み込んでいません。接続先確定後に利用するための API とクライアント実装です。端末内のメモが自動的に送信されることはありません。
