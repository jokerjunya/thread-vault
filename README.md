# ThreadVault

ChatGPT Web UIから対話履歴を自動取得し、Markdown形式でローカル保存するツール

## 概要

ThreadVaultは、ChatGPTの対話履歴を自動的に取得してローカルに保存するツールです。APIキー不要で、pptr-gpt互換のサーバーから対話履歴JSONを取得し、整形されたMarkdownファイルとして保存します。

## 機能

- ✅ pptr-gpt互換サーバーからの対話履歴取得
- ✅ JSON→Markdown自動変換
- ✅ タイムスタンプ付きの整形された出力
- ✅ カスタマイズ可能な保存先とファイル名
- ✅ CLIによる簡単な操作
- ✅ エラーハンドリングと詳細なログ

## 前提条件

- Node.js (v14以上)
- pptr-gpt互換のサーバー（モックサーバー付属）

## セットアップ

1. リポジトリのクローンと依存関係のインストール
```bash
git clone [repository-url]
cd thread_vault
npm install
```

2. 環境設定（オプション）
```bash
cp .env.example .env
# 必要に応じて.envファイルを編集
```

## 使用方法

### 基本的な使い方

1. **接続テスト**
```bash
node src/index.js test
```

2. **対話履歴の取得と保存**
```bash
node src/index.js fetch
```

3. **既存JSONファイルの変換**
```bash
node src/index.js convert <JSONファイル>
```

### コマンド詳細

#### `fetch` - 対話履歴の取得
```bash
node src/index.js fetch [options]
```

オプション:
- `-u, --url <url>`: サーバーURL（デフォルト: http://localhost:3000）
- `-o, --output <dir>`: 出力ディレクトリ（デフォルト: ./output）
- `-e, --endpoint <endpoint>`: APIエンドポイント（デフォルト: /chat.history）
- `--dry-run`: 実行内容の確認のみ

#### `convert` - JSONファイルの変換
```bash
node src/index.js convert <jsonFile> [options]
```

オプション:
- `-o, --output <dir>`: 出力ディレクトリ
- `-f, --filename <name>`: 出力ファイル名（拡張子なし）

#### `test` - 接続テスト
```bash
node src/index.js test [options]
```

オプション:
- `-u, --url <url>`: サーバーURL

### モックサーバーの使用

開発・テスト用のモックサーバーが付属しています：

```bash
npm run mock-server
```

別のターミナルでThreadVaultを実行：
```bash
node src/index.js fetch
```

## 出力例

生成されるMarkdownファイルの形式：

```markdown
---
date: 2025-08-01
title: ChatGPTとのプログラミング相談
---

# ChatGPTとのプログラミング相談

## User:
*2025/8/1 19:00:00*

Pythonでファイルを読み込む方法を教えてください。

---

## Assistant:
*2025/8/1 19:01:00*

Pythonでファイルを読み込む方法はいくつかあります...
```

## 実際のpptr-gptとの連携

### pptr-gptのセットアップ

注意: 現在確認されているpuppeteer-gptは対話型CLIツールのため、REST APIサーバーとしては動作しません。

1. リポジトリのクローン
```bash
git clone https://github.com/rizbud/puppeteer-gpt.git
cd puppeteer-gpt
npm install
```

2. 対話型での使用
```bash
npm start
```

### カスタムサーバーの実装

ThreadVaultと連携するには、以下のエンドポイントを提供するサーバーが必要です：

- `GET /chat.history` - 対話履歴のJSON取得
- `GET /history` - 対話履歴のJSON取得（エイリアス）
- `POST /ask` - 質問の送信

期待されるJSON形式：
```json
{
  "title": "会話のタイトル",
  "createdAt": "2025-08-01T10:00:00Z",
  "messages": [
    {
      "role": "user|assistant",
      "content": "メッセージ内容",
      "timestamp": "2025-08-01T10:00:00Z"
    }
  ]
}
```

## トラブルシューティング

### 接続エラー
```
❌ Connection failed: connect ECONNREFUSED
```
- サーバーが起動しているか確認
- ポート番号が正しいか確認（デフォルト: 3000）
- 環境変数PPTR_GPT_URLを確認

### JSONエラー
```
❌ Conversion failed: 無効なJSONファイル
```
- JSONファイルの形式が正しいか確認
- 文字エンコーディングを確認（UTF-8推奨）

### ファイル保存エラー
- 出力ディレクトリへの書き込み権限があるか確認
- ディスク容量が十分にあるか確認

## 開発状況

### フェーズ0: POC ✅
- [x] pptr-gpt調査とセットアップ手順の理解
- [x] JSON取得POCスクリプトの実装
- [x] 接続テスト機能

### フェーズ1: MVP ✅
- [x] JSON→Markdown変換機能
- [x] ローカルフォルダへの保存機能
- [x] CLIインターフェース実装
- [x] エラーハンドリング実装
- [x] 使用手順ドキュメント作成

## 利用可能なスクリプト

```bash
npm run mock-server    # モックサーバーの起動
npm run poc           # POCスクリプトの実行
npm run test-convert  # 変換機能のテスト
npm start             # CLIヘルプの表示
```

## ライセンス

MIT