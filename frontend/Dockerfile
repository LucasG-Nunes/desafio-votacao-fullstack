# ---------- Stage 1: build ----------
FROM node:22-alpine AS builder

WORKDIR /app

# Versão fixa: o package.json não declara "packageManager"
RUN corepack enable && corepack prepare pnpm@12.21.0 --activate

# pnpm-workspace.yaml contém o allowBuilds (esbuild, @parcel/watcher) usado no install
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile

# O Vite embute as variáveis VITE_* no bundle durante o build
ARG VITE_API_URL=http://localhost:8080
ENV VITE_API_URL=$VITE_API_URL

COPY . .
RUN pnpm build

# ---------- Stage 2: runtime ----------
FROM nginx:1.27-alpine

COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /app/dist /usr/share/nginx/html

EXPOSE 80
