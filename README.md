# World Heritage Explorer（フロントエンド） / World Heritage Explorer (Frontend)

ユネスコ世界遺産を検索アプリのフロントエンドの内容です。  
A SPA to search UNESCO World Heritage sites.

---

## 主な機能 / Highlights

- **地域 / カテゴリ / キーワード**によるフィルタリング
  Filter by **Region / Category / Keyword** (single "travel-style" search bar)

- 画像を押下することで、一覧→詳細へ遷移
  Clean list-to-detail navigation with image-first layout

---

## 技術スタック / Tech Stack

- React + TypeScript + Vite
- React Router
- TailwindCSS
- （任意 / Optional）Jest + Testing Library

---

## アーキテクチャ / Architecture Notes

- コンテナコンポーネントがデータ取得・状態管理を担当  
  Container components handle data fetching/state.

- プレゼンテーションコンポーネントはUIレンダリングに専念  
  Presentational components focus on UI rendering.

- 検索パラメータは単一の `SearchQuery` 型で管理  
  Search parameters are handled as a single `SearchQuery` type.

---

## セットアップ手順 / Getting Started
```bash
# リポジトリ直下で実行 / Run from the repository root
docker compose -f infra/local/docker-compose.yml up -d
docker compose -f infra/local/docker-compose.yml exec frontend npm ci   # 初回のみ / first time only
docker compose -f infra/local/docker-compose.yml exec frontend npm run dev -- --host 0.0.0.0 --port 3876
```

> `client/.env.local` に `VITE_API_BASE_URL` の設定が必要です  
> `VITE_API_BASE_URL` must be set in `client/.env.local`

> アプリは http://localhost:3876 で起動します  
> App runs at http://localhost:3876

### ビルド済みイメージ / Production build image
```bash
docker build -f infra/local/Dockerfile --build-arg VITE_API_BASE_URL=http://localhost:8700 -t world-heritage-frontend .
docker run --rm -p 3876:8000 world-heritage-frontend
```
