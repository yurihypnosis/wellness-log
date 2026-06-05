# wellness-log アーキテクチャ

## 目的
自分の体調・メンタル・食事を記録し、AIに週次提案させる個人アプリ。

## 構成
- Frontend: React (Vercelデプロイ想定)
- Backend: Node.js + TypeScript
- DB: PostgreSQL
- AI: Anthropic API

## データフロー
1. ユーザーが記録 → Backend → Postgres
2. 週次バッチ → Postgres から1週間分取得 → Anthropic API → 提案を保存

## 非機能要件
- ユーザー1名(自分のみ)
- 同時アクセス考慮不要
- データ消失だけは避ける(週次バックアップ程度)