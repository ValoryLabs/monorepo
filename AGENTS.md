# AGENTS.md

Guidelines for agents working in this repository.

## Tests

- Do NOT run tests while writing code, and do NOT iterate in "edit → run tests" loops.
- Run tests only **after commits** and **only when the user asks**.
- While writing code, only a single quick compilation/type check after the last edit is allowed (`go build ./...`, `go vet ./...`, `nuxt typecheck`) without running `go test`.
- Contract/integration tests (Docker harness with Postgres/Valkey) are run separately, only when explicitly requested by the user.

## Commits

- Write all commit messages **in English**.
