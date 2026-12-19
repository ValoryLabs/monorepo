# Valory web

Use Node.js 24.15+ (24.x) or 26.x and Bun 1.4.5. Run `bun install --frozen-lockfile` at the repository root.
Build the Docker image from the root with `docker compose build frontend` so it uses the workspace lockfile.
From `apps/web`, copy `.env.example` to `.env` and set `NUXT_PUBLIC_BACKEND_URL` to the API origin.
The Nitro server reads this variable at runtime. `APP_BACKEND` remains a fallback for
local development, Compose and code generation. Only public values belong in `runtimeConfig.public`.

- `bun run dev:web` starts Nuxt on port 3005 with the checked-in API clients.
- `bun run dev` regenerates API clients first.
- `bun run build` creates the Nitro server in `.output`.
- `bun run start` starts that server. Docker sets `PORT=8080`.

Nuxt 5 is pinned to 5.0.0-alpha.0. `/` and `/overlay/demo` use SSR. Other routes run in the browser.

## Nuxt structure

`app/app.vue` wraps the router in `NuxtLayout`. Public pages use `app/layouts/default.vue`
with the landing header and footer. `app/pages/configurator.vue` sets the shared
`configurator` layout and authentication requirement for its child routes.
Standalone pages such as OBS overlays opt out with `definePageMeta({ layout: false })`.

- `app/pages/`, `app/layouts/` and `app/middleware/` handle routes, shared shells and access control.
- `app/plugins/` registers i18n and client-only Pinia, Motion and Foresight integrations.
- `app/composables/` and `app/utils/` are auto-imported by Nuxt.
- `app/stores/` holds Pinia stores. `app/services/` contains the backend and HenrikDev clients.
- `app/assets/css/`, `app/constants/` and `app/i18n/` hold styles, application data and translations.
- `shared/api/` contains generated OpenAPI clients. Regenerate with `bun run codegen` from `apps/web`.
- `scripts/` contains tooling outside the application bundle. `public/` is served as-is.

Nuxt discovers Vue files in `app/components/` using path-prefixed names:

- `landing/` contains the homepage and footer.
- `configurator/` contains the editor, settings, sidebars and previews.
- `overlays/` contains the Spotify and Valorant renderers used by previews and OBS.
- `ui/` contains reusable controls and effects; `icons/` holds icons.

Run `bun run knip` from the repository root to report unused files, exports and dependencies. The root lint script also runs Knip.
The dialog library is intentionally retained as a public UI entry point.
Use `@/` for `app/` and `#shared/` for shared contracts. Keep explicit imports for grouped UI exports and dynamic component selection.
