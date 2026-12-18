## 基本
- 日本語で応答する

## 開発中のDev版
- UserScriptの実装やビルド処理を変更したら、作業完了前に `pnpm build` を実行し、`dist/sbi-my-assets-plus-dev.user.js` を最新のコードで更新する。ブランチの切り替えやrebase後に動作確認を依頼する場合も、対象のコードで再ビルドする
- Dev版の試し方は `README.md` を参照する。GitHub Releasesに添付するのは配布版の `dist/sbi-my-assets-plus.user.js` のみとする

## Git操作
- 後から検証できるよう、作業単位でコミットする
- 個人情報、秘密情報は絶対にGitに含めないこと。ログ、テストデータ、コミットログなどにも含めてしまわないよう注意すること
