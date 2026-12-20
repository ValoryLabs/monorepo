# AGENTS.md

Guidelines for agents working in this repository.

## Tests

- Do NOT run tests while writing code, and do NOT iterate in "edit → run tests" loops.
- Run tests only **after commits** and **only when the user asks**.
- While writing code, only a single quick compilation/type check after the last edit is allowed (`go build ./...`, `go vet ./...`, `nuxt typecheck`) without running `go test`.
- Contract/integration tests (Docker harness with Postgres/Valkey) are run separately, only when explicitly requested by the user.

## Commits

- Write all commit messages **in English**.

## Releases

- Development happens on `dev`; pre-releases are tagged `v2.0.0-beta.1`, `v2.0.0-beta.2`, etc.
- Stable releases (`v2.0.0`+) are tagged on `main` after merging `dev`.
- Pushing a `v*` tag triggers `.github/workflows/release.yml`, which generates English release notes via `git-cliff` (`cliff.toml`), publishes a GitHub Release without assets, and syncs `CHANGELOG.md` + `apps/web/public/changelog.json` for the website.
