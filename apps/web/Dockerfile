FROM node:24-alpine AS builder
WORKDIR /app
COPY --from=oven/bun:1-alpine /usr/local/bin/bun /usr/local/bin/bun
COPY package.json ./
RUN bun install
COPY . .
ARG APP_BACKEND
ENV NODE_ENV=production APP_BACKEND=$APP_BACKEND
RUN bun run build

FROM node:24-alpine
WORKDIR /app
ENV NODE_ENV=production PORT=8080 HOST=0.0.0.0
COPY --from=builder /app/.output ./.output
USER node
CMD ["node", ".output/server/index.mjs"]
