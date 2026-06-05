# ファイルガイド

プロジェクト内の各ファイルの役割と位置付けを説明する。

## ルート

| ファイル | 役割 |
|---------|------|
| `docker-compose.yml` | DB・Backend・Frontend の3サービスをまとめて起動する Docker 構成ファイル |
| `.env.example` | 環境変数のテンプレート（PostgreSQL接続情報）。`.env` にコピーして使う |
| `main.tf` | Terraform 設定ファイル。GCP プロバイダの定義（インフラ構築用） |

## `.github/workflows/`

| ファイル | 役割 |
|---------|------|
| `ci.yml` | GitHub Actions CI ワークフロー。push / PR 時に backend と frontend それぞれの lint・build・test を実行 |

## `db/`

データベース関連ファイル。Docker 起動時に自動実行される。

| ファイル | 役割 |
|---------|------|
| `schema.sql` | PostgreSQL テーブル定義。`wellness_logs` テーブル（体調指数・感情指数・メモ等）とインデックスを作成 |

## `backend/`

Node.js + TypeScript + Express で構築された REST API サーバー。

### 設定ファイル

| ファイル | 役割 |
|---------|------|
| `package.json` | 依存パッケージと npm スクリプト（dev / build / lint / test）の定義 |
| `tsconfig.json` | TypeScript コンパイラ設定（出力先 `dist/`、strict モード） |
| `eslint.config.mjs` | ESLint 設定（TypeScript ルール） |
| `Dockerfile` | 本番用マルチステージビルド。ビルド → 実行用イメージを作成 |
| `.dockerignore` | Docker ビルド時に除外するファイル（`node_modules`, `dist`） |

### ソースコード (`backend/src/`)

| ファイル | 役割 |
|---------|------|
| `index.ts` | エントリーポイント。Express アプリを作成し、ルーターをマウントしてサーバーを起動 |
| `db.ts` | PostgreSQL コネクションプール。環境変数から接続情報を読み取る |
| `routes.ts` | REST API エンドポイント定義（`GET/POST/PUT/DELETE /api/logs`）。リクエスト処理とDB操作を行う |
| `schema.ts` | Zod によるリクエストバリデーションスキーマ。体調・感情の値域（0-10）やメモの最大長を定義 |
| `schema.test.ts` | `schema.ts` のユニットテスト。正常系・異常系のバリデーションを検証 |

## `frontend/`

Next.js (App Router) + TypeScript + Tailwind CSS で構築された Web フロントエンド。

### 設定ファイル

| ファイル | 役割 |
|---------|------|
| `package.json` | 依存パッケージと npm スクリプトの定義 |
| `tsconfig.json` | TypeScript コンパイラ設定（`@/*` パスエイリアス含む） |
| `next.config.ts` | Next.js 設定。`/api/*` リクエストを backend へプロキシ、`standalone` 出力モード |
| `eslint.config.mjs` | ESLint 設定（Next.js 推奨ルール） |
| `postcss.config.mjs` | PostCSS 設定（Tailwind CSS 用） |
| `next-env.d.ts` | Next.js が自動生成する TypeScript 型定義参照 |
| `Dockerfile` | 本番用マルチステージビルド。standalone モードで出力 |
| `.dockerignore` | Docker ビルド時に除外するファイル（`node_modules`, `.next`） |
| `.gitignore` | Git 追跡から除外するファイル |

### ソースコード (`frontend/src/`)

| ファイル | 役割 |
|---------|------|
| `app/layout.tsx` | ルートレイアウト。HTML の `<html>` / `<body>` タグ、フォント設定、メタデータを定義 |
| `app/page.tsx` | トップページ（`/`）。ヘッダー・記録フォーム・一覧を配置する Server Component |
| `app/globals.css` | グローバル CSS。Tailwind のインポートとカラー変数（ライト/ダークモード）を定義 |
| `app/favicon.ico` | ブラウザタブに表示されるアイコン |
| `app/components/log-form.tsx` | 記録フォーム（Client Component）。日付・体調スライダー・感情スライダー・メモを入力して POST 送信 |
| `app/components/log-list.tsx` | 記録一覧（Client Component）。API から取得したログを新しい順に表示 |
| `lib/types.ts` | TypeScript 型定義。`WellnessLog` インターフェースを定義 |

### 静的ファイル (`frontend/public/`)

| ファイル | 役割 |
|---------|------|
| `*.svg` | Next.js デフォルトのロゴ画像（未使用、削除可） |

## `docs/`

| ファイル | 役割 |
|---------|------|
| `architecture.md` | アーキテクチャ概要。目的・構成・データフロー・非機能要件を記載 |
| `file-guide.md` | 本ファイル。各ファイルの役割と位置付けの説明 |
