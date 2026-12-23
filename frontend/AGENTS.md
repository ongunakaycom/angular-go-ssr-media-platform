# frontend/AGENTS.md — Angular 22 SSR + WebMCP

Scoped rules for the frontend. The root [`../AGENTS.md`](../AGENTS.md) contract applies in full.

## Stack & Conventions

- Angular 22, standalone components, strict TypeScript (`strict`, `noPropertyAccessFromIndexSignature`,
  `noImplicitReturns`), Vitest via `@angular/build:unit-test` (jsdom).
- Use `inject()` for new dependencies; keep existing constructor injection style untouched unless editing that file.
- With `noPropertyAccessFromIndexSignature`, read index signatures with bracket notation (`args['route']`).
- Services live flat in `src/app/` (`auth.service.ts`, `movie.service.ts`, `web-mcp.service.ts`,
  `json-ld.service.ts`). Keep new agent-facing services there.
- Theme tokens and shared utility classes (`skip-link`, `visually-hidden`) live in `src/styles.css`. Component CSS
  has a 6 kB error budget; put cross-component styles in `styles.css`.
- Keep `routerLink`/`(ngSubmit)` patterns and existing CSS class names stable; tests and browser agents depend on
  them.

## SSR Safety Rules

- Never touch `window`, `document`, `navigator`, or `localStorage` at module top level or unguarded in constructors.
  Guard with `isPlatformBrowser(PLATFORM_ID)`; use `afterNextRender` for measurement/DOM work that only makes sense
  after hydration.
- `WebMcpService` must remain a no-op on the server and in browsers without `navigator.modelContext`.
- Metadata (`Title`, `Meta`) and JSON-LD must be set from components so they are rendered into the SSR HTML response.
- `server.ts` explicitly serves `/.well-known` with `dotfiles: 'allow'`; keep that route ahead of the catch-all.

## Agent Surface Contract

### Routes (`src/app/app.routes.ts`)

| Route | Component | Access |
| --- | --- | --- |
| `/` | `LandingComponent` | public |
| `/login` | `LoginComponent` | public |
| `/register` | `RegisterComponent` | public |
| `/catalog` (supports `?q=<term>`) | `HomeComponent` | `authGuard` |
| `/video?id=<movieId>` | `VideoPlayerComponent` | `authGuard` |

### WebMCP tools (`src/app/web-mcp.service.ts`)

- `navigate_platform` — always registered (browser with `navigator.modelContext`); arg `route` ∈
  `['/', '/catalog', '/login', '/register']`.
- `search_movies`, `get_movie_details`, `open_movie_player` — registered only when `AuthService.isAuthenticated$`
  emits `true`; unregistered on sign-out. `open_movie_player` must navigate with `queryParams: { id: movieId }`
  (not a `/player/:id` route).
- `execute` always returns `{ content: [{ type: 'text', text }], isError? }` and never throws. Re-validate arguments
  at execution time: `^[a-zA-Z0-9_-]{1,64}$` for ids, trimmed search ≤ 120 chars, enum for routes.
- Support `registerTool`/`unregisterTool` and the `provideContext({ tools })` fallback; clean up on `DestroyRef`.
- Tool output must never include the bearer token (`AuthService.getToken()`).

### Declarative form tools

- `HomeComponent` search form: `toolname="filter_media_catalog"`, `toolautosubmit`, input
  `toolparamdescription` — safe read-only auto-submit.
- `LoginComponent`: `toolname="sign_in_streamflow"`; `RegisterComponent`: `toolname="register_streamflow"`.
  **Never** add `toolautosubmit` to auth/registration forms. Password inputs only carry `toolparamdescription`.

### JSON-LD

- Always write through `JsonLdService` (`src/app/json-ld.service.ts`) — it escapes script-breaking characters.
  Never inject raw HTML or bypass sanitization for structured data.
- Block ids: `json-ld-website` (Landing `WebSite` + `SearchAction` → `/catalog?q=`), `json-ld-api` (Landing
  `WebAPI` → `/api/v1/agent` + OpenAPI), `json-ld-catalog` (Home `CollectionPage` + `ItemList`), `json-ld-movie`
  (VideoPlayer `Movie`), `json-ld-video` (VideoPlayer `VideoObject`).
- VideoPlayer removes `movie`/`video` blocks on destroy and only embeds trailer keys matching
  `^[a-zA-Z0-9_-]{6,32}$`.

### SEO / Open Graph / GEO metadata

- Every routed page sets title, description, robots, canonical, Open Graph (`og:*`) and Twitter card tags through
  `SeoService` (`src/app/seo.service.ts`); during SSR these render into the first HTML response.
- `src/index.html` carries baseline SEO + GEO discovery tags: `meta name="agent-discovery"` plus
  `<link rel="alternate">` to `/llms.txt` and `/.well-known/agent-card.json`, and
  `<link rel="service-desc">` to `/.well-known/openapi.yaml` (also `security-policy` → `security.txt`).
  `npm run agent:check` fails if these baseline tags are removed. Keep `scripts/agent-assets.mjs` in sync when
  adding discovery links.

### Stable DOM hooks for browser agents

- One `<main id="main-content">` in `app.component.html`; pages must not render another `<main>`.
- `data-agent-action` on interactive controls, `data-agent-component`, `data-agent-state`, `data-agent-movie-id`.
- `aria-busy` on async regions; `aria-live`/`role="status"`/`role="alert"` on loading, empty, and error states.
- Do not rename these hooks without updating `public/llms.txt`, tests, and `README.md`.

## Discovery Assets (`public/`)

- `public/llms.txt` — keep under 80 lines; must link `/.well-known/openapi.yaml`, `/.well-known/agent-card.json`,
  and `/api/v1/agent`.
- `public/.well-known/openapi.yaml` — generated mirror of `../backend/api/openapi.yaml`. Never hand-edit; run
  `npm run agent:sync` after contract changes.
- `public/.well-known/agent-card.json` — A2A-style agent card (`name`, `description`, `url`, `version`, `skills[]`
  with `id`, `name`, `description`).
- `public/.well-known/security.txt`, `public/robots.txt`, `public/sitemap.xml`.
- `npm run agent:check` validates all of the above plus `firebase.json` ignore rules and the `angular.json`
  `public/.well-known` asset entry.
- When adding a public route, update `public/sitemap.xml` and `public/llms.txt`.

## Hosting & CSP Constraints (`firebase.json`)

- Preserve the strict CSP: `script-src 'self'` (no inline/unsafe-eval); JSON-LD is non-executable data and goes
  through `JsonLdService`. New external origins (connect/img/frame/style/font) require explicit approval and matching
  backend CORS updates.
- `Permissions-Policy` includes `tools=(self)` for same-origin WebMCP.
- `hosting.ignore` must not contain `**/.*` (it would drop `/.well-known/*`). Static discovery headers set
  `Access-Control-Allow-Origin: *` only on the public read-only files.

## Verification (from `frontend/`)

```bash
npm run agent:check
npx ng test --watch=false
npm run build
npm run agent:sync      # only after backend/api/openapi.yaml changes
```

Spec files to keep green: `web-mcp.service.spec.ts`, `json-ld.service.spec.ts`, `seo.service.spec.ts`,
`landing.component.spec.ts`, `home.component.spec.ts`, `video-player.component.spec.ts`,
`login.component.spec.ts`, `register.component.spec.ts`, `app.component.spec.ts`, `movie.service.spec.ts`.
