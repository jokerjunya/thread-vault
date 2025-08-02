# ThreadVault セットアップメモ

## pptr-gpt調査結果

### 候補となるツール
1. **puppeteer-gpt by rizbud** (https://github.com/rizbud/puppeteer-gpt)
   - APIキー不要
   - Puppeteerを使用してChatGPT Web UIを操作
   - TypeScriptで実装

2. **puppeteer-gpt by unconv** (https://github.com/unconv/puppeteer-gpt)
   - ChatGPT APIを使用（APIキー必要）
   - ブラウザ操作を自然言語で制御

要件定義書の「APIキー不要」という条件から、rizbud版が適していると判断。

## 次のステップ
1. rizbud/puppeteer-gptのリポジトリをクローンして詳細を調査
2. エンドポイントとJSON構造を確認
3. 実際に動作させてJSON取得を試みる

## 注意点
- 要件定義書の「pptr-gpt」は「puppeteer-gpt」の略称と推測
- REST APIのエンドポイント詳細は実際のコードを確認する必要あり