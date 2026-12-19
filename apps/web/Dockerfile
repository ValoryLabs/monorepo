FROM node:24-alpine AS builder
WORKDIR /app
COPY --from=oven/bun:1.4.5-alpine /usr/local/bin/bun /usr/local/bin/bun
COPY package.json bun.lock ./
COPY apps/web/package.json apps/web/package.json
RUN bun install --frozen-lockfile
WORKDIR /app/apps/web
COPY apps/web/ ./
ENV NODE_ENV=production
RUN bun run build

FROM node:24-alpine
WORKDIR /app
ENV NODE_ENV=production PORT=8080 HOST=0.0.0.0
COPY --from=builder /app/apps/web/.output ./.output
USER node
CMD ["node", ".output/server/index.mjs"]
