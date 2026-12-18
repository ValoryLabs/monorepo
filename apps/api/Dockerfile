# Multi-stage build: compile a static binary, ship it on a minimal runtime.

FROM golang:1.25.1-alpine AS builder

WORKDIR /src

ENV CGO_ENABLED=0 \
    GOOS=linux

COPY go.mod go.sum ./
RUN --mount=type=cache,target=/go/pkg/mod \
    go mod download

COPY . .

RUN --mount=type=cache,target=/go/pkg/mod \
    --mount=type=cache,target=/root/.cache/go-build \
    go build -trimpath -ldflags="-s -w" -o /out/api .

FROM alpine:3.21

RUN apk add --no-cache ca-certificates tzdata \
    && addgroup -S appuser && adduser -S appuser -G appuser

WORKDIR /app

COPY --from=builder /out/api /app/api

USER appuser

ENV DOCKER_ENV=true

EXPOSE 8000

CMD ["/app/api", "serve"]
