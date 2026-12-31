FROM node:20-alpine AS builder
WORKDIR /app

# 依存インストール
COPY ./client/package.json ./client/package-lock.json ./
RUN --mount=type=cache,target=/root/.npm npm ci

# ソース
COPY ./client ./

# ビルド
# APIのURLはビルド時に埋め込まれるため、--build-arg で必ず渡す
ARG VITE_API_BASE_URL
RUN test -n "$VITE_API_BASE_URL" || { echo "VITE_API_BASE_URL is required: --build-arg VITE_API_BASE_URL=..." >&2; exit 1; }
# vite.config.ts の base はGitHub Pages用なので、ルート配信用に上書きする
ARG BASE_PATH=/
RUN VITE_API_BASE_URL="$VITE_API_BASE_URL" npm run build -- --base="$BASE_PATH"

# ---- runtime ----
FROM node:20-alpine AS runner
WORKDIR /app

# 静的配信用の最小構成（serve）
RUN npm i -g serve

# builder で作った dist を持ってくる
COPY --from=builder /app/dist ./dist

# Koyeb は 8000 を見る（スクショがそう）
EXPOSE 8000

# 0.0.0.0:8000 で待ち受け
CMD ["serve", "-s", "dist", "-l", "8000"]
