# Angular 22 SSR + Go Stateless Media Platform

[![Security & Quality Gate](https://github.com/ongunakaycom/angular-go-ssr-media-platform/actions/workflows/security.yml/badge.svg)](https://github.com/ongunakaycom/angular-go-ssr-media-platform/actions/workflows/security.yml)
[![CodeQL SAST](https://github.com/ongunakaycom/angular-go-ssr-media-platform/actions/workflows/codeql.yml/badge.svg)](https://github.com/ongunakaycom/angular-go-ssr-media-platform/actions/workflows/codeql.yml)
[![OpenSSF Scorecard](https://api.scorecard.dev/projects/github.com/ongunakaycom/angular-go-ssr-media-platform/badge)](https://scorecard.dev/viewer/?uri=github.com/ongunakaycom/angular-go-ssr-media-platform)
[![Release](https://img.shields.io/github/v/release/ongunakaycom/angular-go-ssr-media-platform?label=Release&color=10b981)](https://github.com/ongunakaycom/angular-go-ssr-media-platform/releases/latest)
[![Go](https://img.shields.io/badge/Go-1.26-00ADD8?logo=go&logoColor=white)](./backend)
[![Angular](https://img.shields.io/badge/Angular-22_SSR-DD0031?logo=angular&logoColor=white)](./frontend)
[![License: MIT](https://img.shields.io/badge/License-MIT-6366f1.svg)](./LICENSE)

A decoupled, full-stack media discovery platform pairing **Angular 22 Server-Side Rendering (`@angular/ssr`)** on Firebase Hosting with a **stateless Go (Gin) REST API** on Vercel Serverless. Engineered for deterministic SEO indexing, strict authentication gating, split-pipeline release velocity, and SLSA-attested DevSecOps supply-chain enforcement.

---

## Live Environments

| Surface | Endpoint | Status |
| :--- | :--- | :--- |
| **Frontend Web App (Firebase SSR)** | [`https://angular-go-ssr-media.web.app`](https://angular-go-ssr-media.web.app) | Production |
| **Backend REST API (Vercel Go)** | [`https://backend-wheat-ten-39.vercel.app`](https://backend-wheat-ten-39.vercel.app) | Production |
| **Liveness Probe** | [`GET /api/v1/health`](https://backend-wheat-ten-39.vercel.app/api/v1/health) | Active |
| **Agent Capability Manifest** | [`GET /api/v1/agent`](https://backend-wheat-ten-39.vercel.app/api/v1/agent) | Discovery |
| **OpenAPI 3.0 Contract** | [`backend/api/openapi.yaml`](./backend/api/openapi.yaml) · [`/.well-known/openapi.yaml`](https://angular-go-ssr-media.web.app/.well-known/openapi.yaml) | Versioned |
| **Agent Discovery Index** | [`llms.txt`](https://angular-go-ssr-media.web.app/llms.txt) · [`agent-card.json`](https://angular-go-ssr-media.web.app/.well-known/agent-card.json) | Discovery |

---

## System Architecture

```text
                       Browser / Search Crawler
                                  │
                                  ▼  HTTPS (SSR first paint + client hydration)
        ┌───────────────────────────────────────────────────┐
        │  Firebase Hosting — Angular 22 SSR (@angular/ssr) │
        │  • Server-rendered HTML & dynamic metadata        │
        │  • High-contrast semantic dark UI + strict CSP    │
        │  • Firebase Auth identity & token lifecycle       │
        └─────────────────────────┬─────────────────────────┘
                                  │  HTTPS + strict CORS + Bearer JWT gate
                                  ▼
        ┌───────────────────────────────────────────────────┐
        │  Vercel Serverless — Stateless Go (Gin) REST API  │
        │  • Versioned handlers (/api/v1/*)                 │
        │  • Security headers, rate limiting & log hygiene  │
        │  • OpenAPI 3.0 contract-first schema              │
        └─────────────────────────┬─────────────────────────┘
                                  │
                                  ▼
        ┌───────────────────────────────────────────────────┐
        │  Firebase Auth & Cloud Firestore                  │
        │  • Externalized identity & session verification   │
        │  • NoSQL media catalog persistence                │
        └───────────────────────────────────────────────────┘
```

### Key Architectural Trade-Offs

| Decision | Engineering Rationale | Operational Trade-Off |
| :--- | :--- | :--- |
| **Angular 22 SSR (`@angular/ssr`)** | Media catalog routes require crawlable server-rendered HTML and fast First Contentful Paint (FCP). | Higher build artifact complexity and serverless cold-start budget compared to static SPA hosting. |
| **Split Deployment (Firebase + Vercel)** | Decouples frontend UI deliveries from Go API scaling and release lifecycles. | Requires strict cross-origin (`ALLOWED_ORIGINS`) and OpenAPI contract governance across two runtimes. |
| **Stateless Go REST Tier** | Zero in-memory session affinity enables instant horizontal scaling and scale-to-zero execution. | Token verification is externalized to Firebase Auth middleware on protected endpoints. |
| **Multi-Stage Distroless Container** | Compiles static Go binaries into a digest-pinned, shell-less runtime image to minimize the CVE surface. | No interactive shell (`sh`/`bash`) in production containers; debugging relies on structured telemetry. |
| **Unified Monorepo Governance** | Atomic cross-stack PRs, path-routed `CODEOWNERS`, shared `docker-compose.yml`, and centralized CI gates. | Requires path-aware workflow triggers and scoped Dependabot ecosystems. |
| **Coordinated Framework Majors** | `@angular/*`, `@angular/cli`, and TypeScript upgrade atomically through reviewed migration PRs. | Prevents broken partial major bumps from automated bots while maintaining zero unresolved advisories. |
| **Vitest Unit Test Runner** | Native Angular `@angular/build:unit-test` + Vitest eliminates the deprecated Karma stack and its transitive advisories. | Executes against `jsdom` in CI; layout and visual fidelity are verified against headless Chromium. |

---

## DevSecOps & Supply-Chain Governance

This repository enforces Tier-1 enterprise controls using open-source and native GitHub security capabilities:

- **Zero-Bypass Branch Ruleset (`main`)** — Direct pushes, force-pushes, and branch deletions are blocked for **all actors, including repository administrators**. Every change requires a Pull Request, linear history, resolved review threads, and 5 passing required checks.
- **Cryptographic Commit Signing (`required_signatures`)** — Every commit entering `main` must carry a verified SSH/GPG cryptographic signature (`Verified`).
- **Immutable Release Tags** — A dedicated tag ruleset blocks deletion, force-updates, or retargeting of `v*` release tags.
- **Multi-Layer Secret Prevention** — GitHub Secret Scanning with **Push Protection** at `git push` time, reinforced by full-history **Gitleaks** scanning in CI.
- **Semantic SAST** — GitHub **CodeQL** (`4.39.7`, SHA-pinned; `go` and `javascript-typescript` matrices using `security-and-quality` suites), `go vet`, and Angular strict-mode compilation.
- **Zero-Vulnerability SCA & Container Hardening** — **govulncheck** (Go call-graph CVE analysis), **Trivy** (`HIGH` and `CRITICAL` vulnerability, secret, and misconfiguration gate), `npm audit --audit-level=high`, **Dependabot**, and **GitHub Dependency Review Action** on every PR.
- **Immutable CI Supply Chain** — Every third-party GitHub Action is pinned to a full 40-character commit SHA, `actions/checkout` enforces `persist-credentials: false`, and workflows run with least-privilege `GITHUB_TOKEN` scopes (`contents: read` default).
- **SLSA Build Provenance & CycloneDX SBOM** — Tagged releases compile a stripped static Go binary, emit a CycloneDX SBOM (`sbom.cdx.json`), and attach an OIDC-backed SLSA provenance attestation verifiable via GitHub CLI:
  ```bash
  gh release download v1.0.0 --pattern "media-api-linux-amd64"
  gh attestation verify media-api-linux-amd64 --owner ongunakaycom
  ```
- **Continuous Posture Scoring** — **OpenSSF Scorecard** evaluates repository supply-chain hygiene weekly and on every `main` push, publishing public attestations to [scorecard.dev](https://scorecard.dev/viewer/?uri=github.com/ongunakaycom/angular-go-ssr-media-platform).
- **Runtime & Input Hardening** — Strict `Content-Security-Policy`, `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, and `Permissions-Policy` headers are enforced on both Firebase Hosting and Go Gin (`security_headers.go`). User-controlled log inputs are sanitized against CWE-117 log injection, and route identifiers enforce strict regex allowlists.

### Current Dependency Baseline

Dependency updates arrive as grouped, reviewed Dependabot PRs and are re-verified by the full gate before merge.

| Layer | Pinned baseline | Update policy |
| :--- | :--- | :--- |
| **Angular framework** | `@angular/*` `22.3.4` | Patch/minor updates grouped in the `angular-updates` Dependabot PR; majors coordinated atomically with CLI, build, SSR, and TypeScript. |
| **Angular CLI / toolchain** | `@angular/cli`, `@angular/build`, `@angular/ssr` `22.3.2` · TypeScript `6.0.3` · Vitest `5.1.2` | Same grouped `angular-updates` PR. |
| **Firebase / RxJS / YAML** | `firebase` `13.5.1` · `rxjs` `7.8.x` · `yaml` `2.9.1` (dev, offline discovery gate only) | Grouped npm Dependabot PR; zero high advisories required. |
| **CodeQL Action** | `github/codeql-action/{init,autobuild,analyze}` `4.39.7` pinned by full commit SHA | Grouped `ci-workflows` Dependabot PR; every Action remains SHA-pinned. |
| **Go API** | Go `1.26` · `gin-gonic/gin` `1.12.0` · `golang.org/x/time` `0.16.0` | Grouped `backend-deps` Dependabot PR; `go mod tidy` must stay clean. |

---

## Agent-Ready Architecture (Repo & WebMCP)

Both the **repository** (for coding/DevSecOps agents such as Claude Code, Codex, Copilot, Cursor, and Antigravity)
and the **running site** (for in-browser and HTTP AI agents) expose structured, machine-verifiable surfaces.

### Repository contract (coding agents)

- [`AGENTS.md`](./AGENTS.md) is the universal contract; [`frontend/AGENTS.md`](./frontend/AGENTS.md) and
  [`backend/AGENTS.md`](./backend/AGENTS.md) add scoped rules, and [`.github/copilot-instructions.md`](./.github/copilot-instructions.md)
  points Copilot at the same single source of truth.
- `frontend/scripts/agent-assets.mjs` is a blocking **drift gate** (`npm run agent:check`, wired into
  `security.yml` and all Firebase Hosting workflows). It validates YAML/OpenAPI shape, byte-identical mirror parity,
  the agent card schema, `llms.txt` links, `robots.txt`/sitemap/security.txt presence, `firebase.json` dotfile
  ignore rules, and the explicit `public/.well-known` entry in `angular.json`.
- After editing `backend/api/openapi.yaml`, run `cd frontend && npm run agent:sync` to refresh the public mirror.

### Browser agents: WebMCP (`navigator.modelContext`)

| Layer | Implementation |
| :--- | :--- |
| **Imperative tools** | `frontend/src/app/web-mcp.service.ts` registers JSON-Schema-typed tools through `navigator.modelContext` (`registerTool`/`unregisterTool`, with a `provideContext` fallback). SSR-safe (`isPlatformBrowser`) and feature-detected: browsers without WebMCP degrade cleanly to normal UI. |
| **Tools** | `navigate_platform` (always); `search_movies`, `get_movie_details`, `open_movie_player` (registered only while `AuthService.isAuthenticated$` is true, unregistered on sign-out). Arguments are re-validated at execution time with the same allowlists as the Go API; tool output never contains the bearer token. |
| **Declarative forms** | `filter_media_catalog` on the `/catalog` search form (`toolautosubmit` — read-only), `sign_in_streamflow` and `register_streamflow` on auth forms (**no** `toolautosubmit`; a human must confirm sign-in/registration). |
| **Policy** | `Permissions-Policy` sets `tools=(self)`; CSP stays strict (`script-src 'self'`; JSON-LD is non-executable data). |
| **Stable DOM hooks** | `data-agent-action`, `data-agent-component`, `data-agent-state`, `data-agent-movie-id`, `aria-busy`, `aria-live`, a single `<main id="main-content">`, and a skip link. |

### Machine-readable discovery

| Asset | Location | Purpose |
| :--- | :--- | :--- |
| API capability manifest | `GET /api/v1/agent` (public JSON) | Auth model, endpoint inventory with `read-only` safety hints, rate limits, discovery links |
| OpenAPI 3.0 contract | `/.well-known/openapi.yaml` (mirror of `backend/api/openapi.yaml`) | Schemas, security scheme, `x-agent-tool` hints for external agents |
| A2A-style agent card | `/.well-known/agent-card.json` | Agent identity, provider, skills, input/output modes |
| Agent discovery index | `/llms.txt` (< 80 lines) | Concise map of surfaces, auth, endpoints, pages, WebMCP tools, and agent rules |
| Crawler / trust files | `/robots.txt`, `/sitemap.xml`, `/.well-known/security.txt` | Explicit AI-crawler allowance, public routes, security contact |

### SSR metadata & deterministic rendering

- JSON-LD is emitted during SSR through `JsonLdService` (escapes `<`, `>`, `&`, U+2028, U+2029): `WebSite` +
  `SearchAction` and `WebAPI` on `/`, `CollectionPage` + `ItemList` on `/catalog` (including `?q=` deep links), and
  `Movie` + `VideoObject` on `/video?id=<id>`.
- Per-route SEO metadata via `SeoService`: title, description, `robots` (`index, follow, max-image-preview:large,
  max-snippet:-1, max-video-preview:-1`), `googlebot`/`bingbot`, canonical URL, Open Graph (`og:site_name`,
  `og:locale`, `og:type`, `og:title`, `og:description`, `og:url`, optional `og:image`), and Twitter cards.
- `src/index.html` ships baseline GEO / agent-discovery tags: `meta name="agent-discovery"`, `<link rel="alternate">`
  to `/llms.txt` and `/.well-known/agent-card.json`, `<link rel="service-desc">` to `/.well-known/openapi.yaml`,
  and `<link rel="security-policy">` to `/.well-known/security.txt`.
- Trailer keys are validated against `^[a-zA-Z0-9_-]{6,32}$` before an embed URL is trusted; invalid keys degrade to
  "Trailer not available".
- Discovery dotfiles are copied explicitly by `angular.json`, served from `server.ts` with `dotfiles: 'allow'`, and
  no longer excluded by `firebase.json`'s `ignore` list.

---

## Monorepo Layout

```text
angular-go-ssr-media-platform/
├── AGENTS.md                             # Universal coding-agent contract (repo root)
├── backend/                              # Stateless Go 1.26 (Gin) REST API
│   ├── AGENTS.md                         # Scoped backend agent rules
│   ├── api/openapi.yaml                  # OpenAPI 3.0 specification (source of truth)
│   ├── api/                              # Vercel serverless entrypoints (health, agent, movies, id, trailer)
│   ├── cmd/server/                       # HTTP server entrypoint
│   ├── pkg/
│   │   ├── handler/                      # Route handlers, agent manifest endpoint & unit tests
│   │   ├── middleware/                   # Auth gate, CORS, security headers, log sanitizer
│   │   ├── model/                        # Domain models & agent capability manifest
│   │   └── service/                      # Media catalog & search business logic
│   ├── vercel.json                       # Serverless builds & route rewrites
│   └── Dockerfile                        # Digest-pinned multi-stage distroless build
├── frontend/                             # Angular 22 SSR (@angular/ssr) web application
│   ├── AGENTS.md                         # Scoped frontend / WebMCP agent rules
│   ├── scripts/agent-assets.mjs          # OpenAPI sync + discovery asset drift gate
│   ├── public/                           # llms.txt, robots.txt, sitemap.xml, .well-known/* discovery files
│   ├── src/app/                          # Pages, MovieService, AuthService, WebMcpService, JsonLdService, SeoService
│   ├── src/environments/                 # Environment-specific API configuration
│   └── firebase.json                     # Firebase Hosting, SSR rewrite, CSP & discovery headers
├── .github/
│   ├── copilot-instructions.md           # Copilot pointer to AGENTS.md
│   ├── workflows/
│   │   ├── security.yml                  # Gitleaks, Dependency Review, Trivy, agent drift gate, Go & Angular gates
│   │   ├── codeql.yml                    # CodeQL SAST (Go + JavaScript/TypeScript)
│   │   ├── scorecard.yml                 # OpenSSF Scorecard supply-chain analysis
│   │   ├── release.yml                   # CycloneDX SBOM + SLSA build provenance release
│   │   ├── firebase-hosting-merge.yml    # Production CD to Firebase Hosting
│   │   └── firebase-hosting-pull-request.yml
│   ├── dependabot.yml                    # Grouped npm, gomod & github-actions updates
│   └── PULL_REQUEST_TEMPLATE.md
├── CODEOWNERS                            # Path-based monorepo code ownership
├── CONTRIBUTING.md                       # Zero-bypass PR & verification workflow
├── SECURITY.md                           # Coordinated vulnerability disclosure policy & SLAs
├── Makefile                              # Unified developer workflow targets
└── docker-compose.yml                    # One-command full-stack local runtime
```

---

## Quick Start

### Option 1: Docker Compose (Recommended)

```bash
git clone https://github.com/ongunakaycom/angular-go-ssr-media-platform.git
cd angular-go-ssr-media-platform
docker compose up --build
```

- **Frontend SSR:** `http://localhost:4000`
- **Backend Go API:** `http://localhost:8080/api/v1/health`

### Option 2: Native Local Tooling

```bash
# Terminal 1 — Go REST API (Go 1.26+)
cd backend
go mod download
go run ./cmd/server

# Terminal 2 — Angular 22 SSR (Node.js 24.15+)
cd frontend
npm ci
npm run build && npm run serve:ssr:AngularSSR
```

### Verification & Testing

```bash
cd frontend && npm run agent:check        # Agent assets + OpenAPI drift gate
cd frontend && npx ng test --watch=false  # Vitest unit test suite
cd frontend && npm run build              # Angular SSR production build
cd backend  && go test -race ./...        # Go race-detector unit test suite
```

### Makefile Targets

| Target | Description |
| :--- | :--- |
| `make dev` | Build and start both stacks via Docker Compose |
| `make test` | Run the agent drift gate, Angular Vitest suite, and Go unit tests |
| `make lint` | Run ESLint, agent drift gate, `go vet`, and `staticcheck` |
| `make agent-check` | Verify discovery assets and that `/.well-known/openapi.yaml` matches `backend/api/openapi.yaml` |
| `make agent-sync` | Copy `backend/api/openapi.yaml` into `frontend/public/.well-known/openapi.yaml` |
| `make docker-build` | Build multi-stage container images |
| `make docker-up` | Start containers in detached mode |
| `make docker-down` | Stop and remove local containers and networks |
| `make clean` | Remove build artifacts and temporary caches |

---

## REST API Contract (`/api/v1`)

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/health` | Public | Liveness probe & service status |
| `GET` | `/api/v1/agent` | Public | Machine-readable capability manifest for autonomous agents |
| `GET` | `/api/v1/movies` | Protected | List available catalog titles |
| `GET` | `/api/v1/movies/:id` | Protected | Retrieve movie details by validated ID |
| `GET` | `/api/v1/movies/:id/trailer` | Protected | Retrieve the YouTube trailer descriptor for a movie |
| `GET` | `/api/v1/movies/search?q=<term>` | Protected | Search catalog titles and genres |

Full schemas, error responses, the `bearerAuth` security scheme, and `x-agent-tool` safety hints live in
[`backend/api/openapi.yaml`](./backend/api/openapi.yaml) (public mirror at `/.well-known/openapi.yaml`).

---

## Environment & Credential Hygiene

- **Frontend Configuration (`frontend/src/environments/environment.prod.ts`):** Points `apiUrl` to `https://backend-wheat-ten-39.vercel.app/api/v1`.
- **Backend CORS (`ALLOWED_ORIGINS`):** Restricts cross-origin browser requests to `https://angular-go-ssr-media.web.app`.
- **Zero Local Secrets in Git:** Service account keys (`*firebase-adminsdk*.json`), `.env*` files, and `.vercel/` state are blocked via `.gitignore`, Gitleaks, and GitHub Push Protection. Store local Firebase credentials outside the repository directory and reference them via `GOOGLE_APPLICATION_CREDENTIALS`.

---

## Contributing

Because `main` enforces a zero-bypass ruleset with required commit signatures:

1. Create a feature branch: `git switch -c feat/your-change`
2. Run local checks: `make lint && make test`
3. Create a signed commit (`git commit -S`) and open a Pull Request: `gh pr create --fill`
4. Squash-merge after all 5 required security and build checks pass: `gh pr merge --squash --delete-branch`

See [`CONTRIBUTING.md`](./CONTRIBUTING.md) for complete guidelines.

---

## Security Policy

Please **do not** report security vulnerabilities through public GitHub issues. Report privately to **[info@ongunakay.com](mailto:info@ongunakay.com)** or submit an advisory via [GitHub Private Vulnerability Reporting](https://github.com/ongunakaycom/angular-go-ssr-media-platform/security/advisories/new). Full disclosure SLAs are detailed in [`SECURITY.md`](./SECURITY.md).

---

## License

Released under the [MIT License](./LICENSE) — Copyright (c) 2026 **Ongun Akay**.

---

**Ongun Akay** — Senior Cloud, DevSecOps & AI Systems Engineer  
[ongunakay.com](https://ongunakay.com) · [info@ongunakay.com](mailto:info@ongunakay.com)
