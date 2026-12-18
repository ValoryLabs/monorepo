# Valory web

Use Node.js 24.15+ (24.x) or 26.x and Bun. Run `bun install` at the repository root.
From `apps/web`, copy `.env.example` to `.env` and set `APP_BACKEND` to the API origin.
The client receives this value at build time.

- `bun run dev:web` starts Nuxt on port 3005 with the checked-in API clients.
- `bun run dev` regenerates API clients first.
- `bun run build` creates the Nitro server in `.output`.
- `bun run start` starts that server. Docker sets `PORT=8080`.

Nuxt 5 is pinned to 5.0.0-alpha.0. The homepage uses SSR. The other routes run in the browser for cookie-based login, persisted settings and OBS overlays.
