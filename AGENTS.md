# AGENTS.md — angular-go-ssr-media-platform

Universal operating contract for coding agents (Claude Code, OpenAI Codex, GitHub Copilot, Cursor, Antigravity).
Read this before changing anything. Scoped rules live in [`frontend/AGENTS.md`](frontend/AGENTS.md) and
[`backend/AGENTS.md`](backend/AGENTS.md).

## Architecture & Stack

- **Monorepo layout**
  - `frontend/` — Angular 22 SSR (`@angular/ssr`) on Firebase Hosting. Node.js 24.15+ (CI uses Node 24), strict
    TypeScript 6, standalone components, Vitest via `@angular/build:unit-test`, Express SSR entry `frontend/server.ts`.
  - `backend/` — Stateless Go 1.26+ (`gin-gonic/gin`) read-only REST API on Vercel Serverless, plus a digest-pinned
    multi-stage Distroless `Dockerfile`.
    - `backend/pkg/handler|middleware|model|service` — canonical Gin implementation.
    - `backend/api/*` — Vercel serverless entrypoints that duplicate the public HTTP surface; every Go handler change
      must be mirrored there and in `backend/vercel.json` (builds + routes).
  - `backend/api/openapi.yaml` — contract-first OpenAPI 3.0.3 spec for `/api/v1/*`.
  - `frontend/public/` — static agent discovery assets (`llms.txt`, `.well-known/`, `robots.txt`, `sitemap.xml`).
  - `frontend/scripts/agent-assets.mjs` — sync + drift gate for discovery assets.

- **Frontend routes** (`frontend/src/app/app.routes.ts`)
  - `/` → `LandingComponent` (public), `/login`, `/register` (public)
  - `/catalog` → `HomeComponent` (auth guard), `/video?id=<movieId>` → `VideoPlayerComponent` (auth guard)
  - Services are flat in `frontend/src/app/` (`auth.service.ts`, `movie.service.ts`, `web-mcp.service.ts`,
    `json-ld.service.ts`) — match that layout; do not introduce `core/services/` nesting.

- **API surface** (`GET` only, read-only)
  - Public: `/api/v1/health`, `/api/v1/agent` (capability manifest)
  - Bearer-protected: `/api/v1/movies`, `/api/v1/movies/{id}`, `/api/v1/movies/{id}/trailer`, `/api/v1/movies/search?q=`

- **Agent surfaces** (keep in sync when changing routes, tools, or API contracts)
  - WebMCP: `WebMcpService` tools `navigate_platform`, `search_movies`, `get_movie_details`, `open_movie_player`;
    declarative form tools `filter_media_catalog`, `sign_in_streamflow`, `register_streamflow`.
  - SSR JSON-LD block ids: `json-ld-website`, `json-ld-api`, `json-ld-catalog`, `json-ld-movie`, `json-ld-video`.
  - Static discovery: `frontend/public/llms.txt`, `frontend/public/.well-known/{openapi.yaml,agent-card.json,security.txt}`,
    `robots.txt`, `sitemap.xml`.

## Deterministic Verification Commands

Run the scoped checks for every stack you touched; run all of them before opening/updating a PR.

```bash
# Repository root
make test                      # agent:check + Vitest + go test -race -cover ./...
make lint                      # eslint + agent:check + go vet + staticcheck

# Frontend (from frontend/)
npm ci
npm run agent:check            # OpenAPI mirror + agent card + discovery files + hosting config
npx ng test --watch=false      # Vitest unit suite (CI form: npm test -- --no-watch)
npm run build                  # Angular SSR production build
npm run agent:sync             # ONLY after editing backend/api/openapi.yaml (updates public/.well-known mirror)

# Backend (from backend/)
go mod download
go vet ./...
go test -race ./...            # Linux/macOS/CI; on Windows use `go test ./...` (-race needs cgo)
gofmt -l ./pkg ./api ./cmd     # must print nothing for files you touched
```

Notes:
- `npm run build` currently emits pre-existing budget **warnings** (initial bundle and three component styles). They
  are non-fatal; do not silence them by loosening budgets in the same PR as an unrelated change.
- Never run `npm run agent:sync` without committing the resulting `frontend/public/.well-known/openapi.yaml`; CI
  fails on drift.

## Non-Negotiable DevSecOps & Security Invariants

1. **Zero-bypass Git hygiene** — Never attempt direct pushes to `main`, force-pushes, or tag rewrites. Every change
   enters `main` through a PR, with cryptographically signed commits (`git commit -S`), linear history, resolved
   review threads, and all 5 required checks green.
2. **Immutable CI actions** — Any GitHub Action added or updated in `.github/workflows/` MUST be pinned to a full
   40-character commit SHA (never `@v4`/`@main`). `actions/checkout` keeps `persist-credentials: false`; workflows
   keep least-privilege `permissions` (`contents: read` by default, job-level opt-in only).
3. **Contract-first API changes** — Any change to Go handlers (`backend/pkg/handler/`), DTOs (`backend/pkg/model/`),
   or serverless wrappers (`backend/api/*`) must, in the same PR:
   - update `backend/api/openapi.yaml`,
   - keep `backend/vercel.json` builds/routes in parity with Gin `SetupRoutes`,
   - add/update Go tests (`go test`),
   - regenerate `frontend/public/.well-known/openapi.yaml` via `frontend: npm run agent:sync`,
   - update `frontend/public/llms.txt` and `frontend/public/.well-known/agent-card.json` if the external surface changed.
4. **Agent tool safety** — WebMCP tools must:
   - stay SSR-safe (`isPlatformBrowser`) and feature-detected (`navigator.modelContext`),
   - register protected tools only while authenticated and unregister them on sign-out,
   - re-validate every argument at execution time against the same allowlists as the API
     (`^[a-zA-Z0-9_-]{1,64}$` ids, 120-char search bound, route enum),
   - never return bearer tokens or raw storage values,
   - never put `toolautosubmit` on auth/registration forms (human confirmation is mandatory); only the read-only
     catalog search form may auto-submit.
5. **Security headers & input hygiene**
   - Preserve strict CSP and security headers in both `frontend/firebase.json` and
     `backend/pkg/middleware/security_headers.go`; do not add `unsafe-inline`/`unsafe-eval` scripts or new external
     origins without explicit approval.
   - Keep `Permissions-Policy` at least as strict as `camera=(), microphone=(), geolocation=(), tools=(self)`.
   - Keep `firebase.json` `hosting.ignore` free of `**/.*` patterns so `/.well-known/*` is deployed, and keep the
     explicit `public/.well-known` entry in `angular.json` assets (dot-folders are skipped by default).
   - Sanitize all user-controlled values before logging (CWE-117 mitigation); validate `:id` parameters and any
     external identifiers (e.g. YouTube trailer keys) against strict regex allowlists before use.
   - JSON-LD must only be written through `JsonLdService`, which escapes `<`, `>`, `&`, U+2028, U+2029.
   - Per-route SEO/Open Graph/Twitter/canonical metadata must go through `SeoService`; keep baseline GEO
     discovery `<link>` tags (`llms.txt`, `agent-card.json`, `openapi.yaml`) in `frontend/src/index.html`.
6. **Secret hygiene** — Never commit `.env*`, `*firebase-adminsdk*.json`, `*-credentials.json`, tokens, or private
   keys. Use `GOOGLE_APPLICATION_CREDENTIALS` pointing outside the repository. Do not print secrets in logs or tests.
7. **Coordinated Angular upgrades** — Never bump individual `@angular/*`, `@angular/cli`, or `typescript` majors in
   isolation; upgrade them atomically and keep `npm audit --audit-level=high` at zero advisories.
8. **Dependency discipline** — New runtime dependencies require explicit justification in the PR body. Dev
   dependencies must be justified and must not weaken `npm audit` or Dependency Review.

## Working Rules for Coding Agents

- Do not edit generated output: `frontend/dist/`, `frontend/.angular/`, `frontend/node_modules/`, `backend/bin/`.
- Keep diffs minimal and scoped; do not reformat unrelated files. (`backend/pkg/middleware/rate_limit.go` is
  pre-existing unformatted; leave it unless your task touches it.)
- Tests mirror source placement: `foo.component.ts` ↔ `foo.component.spec.ts`; Go table tests live beside handlers.
  Never delete or weaken existing assertions to make a change pass.
- Prefer the existing design tokens/classes in `frontend/src/styles.css` and component CSS; do not hardcode new
  palettes. Keep component CSS under the 6 kB error budget.
- Frontend accessibility/DOM contract used by browser agents: one `<main id="main-content">`, visible labels, stable
  `data-agent-action`, `data-agent-component`, `data-agent-state`, `data-agent-movie-id` hooks, `aria-busy` on async
  regions, `aria-live` status/error messaging, and deterministic SSR metadata/JSON-LD.
- If a command cannot run in the current environment (e.g. Go `-race` on Windows without cgo, or `make` unavailable),
  run the closest equivalent and state clearly in the PR/summary what was not executed.

## Definition of Done (PR Checklist)

- [ ] Scoped tests added/updated and passing (Angular specs + Go tests).
- [ ] `frontend: npm run agent:check` passes with no OpenAPI drift.
- [ ] `frontend: npm run build` succeeds (warnings allowed only if pre-existing).
- [ ] `backend: go vet ./...` and `go test -race ./...` pass; touched Go files are `gofmt`-clean.
- [ ] `backend/api/openapi.yaml` updated for every API/tool surface change.
- [ ] Security invariants above preserved (CSP, headers, validation, pinned Actions, no secrets).
- [ ] README/CONTRIBUTING updated when commands, routes, or agent surfaces change.
