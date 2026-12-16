# Angular Universal (SSR) + Go Stateless Media Platform

[![Security & Quality Gate](https://github.com/ongunakaycom/angular-go-ssr-media-platform/actions/workflows/security.yml/badge.svg)](https://github.com/ongunakaycom/angular-go-ssr-media-platform/actions/workflows/security.yml)
[![CodeQL SAST](https://github.com/ongunakaycom/angular-go-ssr-media-platform/actions/workflows/codeql.yml/badge.svg)](https://github.com/ongunakaycom/angular-go-ssr-media-platform/actions/workflows/codeql.yml)
[![OpenSSF Scorecard](https://api.scorecard.dev/projects/github.com/ongunakaycom/angular-go-ssr-media-platform/badge)](https://scorecard.dev/viewer/?uri=github.com/ongunakaycom/angular-go-ssr-media-platform)
[![License: MIT](https://img.shields.io/badge/License-MIT-indigo.svg)](./LICENSE)
[![Go](https://img.shields.io/badge/Go-1.26-00ADD8.svg?logo=go&logoColor=white)](./backend)
[![Angular](https://img.shields.io/badge/Angular-19_SSR-DD0031.svg?logo=angular&logoColor=white)](./frontend)

A decoupled, full-stack media discovery platform pairing **Angular 22 Server-Side Rendering (`@angular/ssr`)** on
Firebase Hosting with a **stateless Go (Gin) REST API** on Vercel Serverless. Engineered for deterministic SEO
indexing, strict authentication gating, split-pipeline release velocity, and automated DevSecOps supply-chain
enforcement.

---

## Live Environments

| Surface | Endpoint | Status |
| :--- | :--- | :--- |
| **Frontend Web App (Firebase SSR)** | [`https://angular-go-ssr-media.web.app`](https://angular-go-ssr-media.web.app) | Production |
| **Backend REST API (Vercel Go)** | [`https://backend-wheat-ten-39.vercel.app`](https://backend-wheat-ten-39.vercel.app) | Production |
| **Liveness Probe** | [`GET /api/v1/health`](https://backend-wheat-ten-39.vercel.app/api/v1/health) | Active |
| **OpenAPI 3.0 Contract** | [`backend/api/openapi.yaml`](./backend/api/openapi.yaml) | Versioned |

---

## System Architecture

```text
  Browser / Search Crawler
            │
            ▼  HTTPS (SSR first paint + hydration)
┌───────────────────────────────────────────┐
│  Firebase Hosting + Angular 22 SSR        │
│  • Server-rendered HTML & dynamic meta    │
│  • Token-driven high-contrast dark UI     │
│  • Firebase Auth identity flow            │
└─────────────────────┬─────────────────────┘
                      │  HTTPS + strict CORS + Bearer auth gate
                      ▼
┌───────────────────────────────────────────┐
│  Vercel Edge / Serverless — Go (Gin) API  │
│  • Stateless handlers (/api/v1/*)         │
│  • Rate limiting, CORS & auth middleware  │
│  • OpenAPI 3.0 contract-first design      │
└─────────────────────┬─────────────────────┘
                      │
                      ▼
┌───────────────────────────────────────────┐
│  Firebase Auth & Cloud Firestore          │
│  • Externalized session & identity state  │
│  • NoSQL media catalog persistence        │
└───────────────────────────────────────────┘
```

### Key Architectural Trade-Offs

| Decision | Engineering Rationale | Operational Trade-Off |
| --- | --- | --- |
| **Angular 22 SSR (`@angular/ssr`)** | Media catalog routes need crawlable server-rendered HTML and a fast First Contentful Paint. | Higher build artifact complexity and a serverless cold-start budget vs. static SPA hosting. |
| **Split deployment (Firebase + Vercel)** | Decouples frontend UI releases from Go API scaling and deployment lifecycles. | Requires strict cross-origin (`ALLOWED_ORIGINS`) and API contract governance across two runtimes. |
| **Stateless Go REST tier** | No in-memory session affinity, so the API scales horizontally and to zero on serverless. | Authentication verification is externalized to Firebase Auth tokens on protected routes. |
| **Multi-stage distroless container** | Compiles static Go binaries into a shell-less runtime image to minimize the CVE surface. | No interactive shell (`sh`/`bash`) in production containers; debugging relies on structured logs. |
| **Single monorepo governance** | Atomic cross-stack PRs, unified `CODEOWNERS`, shared `docker-compose.yml`, centralized SAST/SCA gates. | Requires path-aware CI triggers and Dependabot directory scoping. |
| **Angular majors move as one unit** | `@angular/*`, `@angular/cli` and TypeScript must upgrade together, so Dependabot ignores majors and a scheduled migration PR performs the coordinated bump. | Major upgrades are deliberate, reviewed events rather than automatic merges; the repo is currently on Angular 22 / TypeScript 6. |
| **Vitest unit tests** | The Angular 21+ `unit-test` builder with the Vitest runner replaces the deprecated Karma stack, removing its transitive `glob`/`rimraf` advisories. | Tests run under jsdom rather than a real browser, so browser-specific behaviour needs manual verification. |

---

## DevSecOps & Repository Governance

This repository enforces enterprise paved-road controls using open-source and native GitHub security tooling:

- **Zero-bypass branch ruleset (`main`)** — direct pushes, force-pushes, and branch deletions are blocked for **all
  actors, including repository administrators**. Every change enters through a pull request with passing status checks
  and a linear history.
- **Multi-layer secret prevention** — GitHub Secret Scanning with **Push Protection** at `git push` time, backed by
  full-history **Gitleaks** scanning in CI.
- **SAST** — GitHub **CodeQL** (`go` and `javascript-typescript` matrices with `security-and-quality` queries), `go vet`,
  and Angular strict-mode compilation.
- **SCA & container/filesystem hardening** — **govulncheck** (Go call-graph vulnerability detection), **Trivy**
  (critical vulnerabilities and secrets), `npm audit`, **Dependabot**, and the **GitHub Dependency Review Action**
  blocking vulnerable dependency additions at PR time.
- **Least-privilege CI tokens** — every workflow declares explicit `GITHUB_TOKEN` permissions (`contents: read` by
  default; jobs opt in only to what they need).
- **Pinned supply chain** — every GitHub Action is pinned to a full 40-character commit SHA (with a version comment),
  and `actions/checkout` runs with `persist-credentials: false`.
- **Continuous posture scoring** — OpenSSF Scorecard runs weekly and on every push to `main`, publishing results to
  [scorecard.dev](https://scorecard.dev/viewer/?uri=github.com/ongunakaycom/angular-go-ssr-media-platform) and keeping
  the SARIF report as a workflow artifact. Code scanning is reserved for CodeQL, so posture scores never masquerade as
  code vulnerabilities.
- **Provenance & SBOM** — tagged releases build a hardened static Go binary, emit a CycloneDX SBOM, and publish a
  SLSA build provenance attestation (`gh attestation verify`) alongside the GitHub Release.
- **Runtime hardening** — HSTS, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`,
  `Permissions-Policy` and a strict CSP are enforced both in `frontend/firebase.json` (hosting) and in the Go Gin
  middleware (`backend/pkg/middleware/security_headers.go`).
- **Input hardening** — request-derived log fields are sanitized against CWE-117 log injection, and media identifiers
  are regex-validated before being interpolated into API URLs.
- **Coordinated vulnerability disclosure** — documented in [`SECURITY.md`](./SECURITY.md) with an email channel and
  GitHub Private Vulnerability Reporting.
- **Signed commits enforced (`required_signatures`)** — every commit merged into `main` must be SSH-signed with a
  GitHub-registered signing key; GitHub marks each commit `Verified` and the `main-enterprise-zero-bypass` branch
  ruleset rejects unsigned commits.

---

## Monorepo Layout

```text
angular-go-ssr-media-platform/
├── backend/                          # Stateless Go (Gin) REST API
│   ├── api/openapi.yaml              # OpenAPI 3.0 specification
│   ├── cmd/server/                   # HTTP server entrypoint
│   ├── pkg/
│   │   ├── handler/                  # Gin route handlers & unit tests
│   │   ├── middleware/               # Auth gating, CORS, rate limiting, error recovery
│   │   ├── model/                    # Domain structs
│   │   └── service/                  # Catalog & search business logic
│   └── Dockerfile                    # Multi-stage distroless image build
├── frontend/                         # Angular 22 SSR web client
│   ├── src/app/                      # Home, video player, login/register, API service
│   ├── src/environments/             # Environment-specific API targets
│   └── firebase.json                 # Firebase Hosting & SSR rewrite config
├── .github/
│   ├── workflows/                    # CodeQL, Security Gate, Firebase live & preview CD
│   ├── dependabot.yml                # Automated npm, gomod & github-actions updates
│   └── PULL_REQUEST_TEMPLATE.md
├── CODEOWNERS                        # Path-based ownership routing
├── CONTRIBUTING.md                   # Branch, review and verification workflow
├── SECURITY.md                       # Vulnerability disclosure policy & SLAs
├── Makefile                          # Unified developer workflow targets
└── docker-compose.yml                # One-command full-stack local environment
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

### Option 2: Local Native Tooling

```bash
# Terminal 1 — Go API (Go 1.26+)
cd backend
go mod download
go run ./cmd/server

# Terminal 2 — Angular SSR (Node.js 24.15+)
cd frontend
npm ci
npm run build && npm run serve:ssr:AngularSSR
```

### Testing

```bash
cd frontend && npm test -- --no-watch   # Vitest unit suite (jsdom)
cd backend  && go test -race ./...      # Go race-enabled unit tests
```

### Makefile Targets

| Command | Action |
| --- | --- |
| `make dev` | Build and start the full stack via Docker Compose |
| `make test` | Execute Go race-enabled unit tests + Angular test suite |
| `make lint` | Run ESLint (`frontend`) + `go vet` / `staticcheck` (`backend`) |
| `make docker-build` | Build production container images |
| `make docker-up` | Start containers detached |
| `make docker-down` | Tear down local containers and networks |
| `make clean` | Purge local build artifacts |

---

## REST API Contract (`/api/v1`)

| Method | Path | Auth | Description |
| --- | --- | --- | --- |
| `GET` | `/api/v1/health` | Public | Service health & uptime status |
| `GET` | `/api/v1/movies` | Protected | List catalog titles |
| `GET` | `/api/v1/movies/:id` | Protected | Retrieve movie metadata & playback details |
| `GET` | `/api/v1/movies/search?q=<term>` | Protected | Full-text query across movie titles & genres |

Configure cross-origin access on the backend with
`ALLOWED_ORIGINS=https://angular-go-ssr-media.web.app`.

---

## Environment Configuration

### Frontend — `frontend/src/environments/`

| File | Purpose |
| --- | --- |
| `environment.ts` | Development configuration |
| `environment.prod.ts` | Production configuration (Firebase Hosting) |

```ts
export const environment = {
  production: true,
  apiUrl: 'https://backend-wheat-ten-39.vercel.app/api/v1'
};
```

### Backend CORS

The backend allows requests from the Firebase Hosting origin
(`https://angular-go-ssr-media.web.app`), configured through the `ALLOWED_ORIGINS` environment variable on Vercel.

### Local secrets

Firebase Admin SDK keys, `.env*` files, and `.vercel/` project state are **never** committed. `.gitignore` blocks
these patterns and GitHub Push Protection rejects them at push time. Keep the service account JSON outside the
working tree and reference it through `GOOGLE_APPLICATION_CREDENTIALS`.

---

## Contributing Workflow

Because `main` enforces a zero-bypass ruleset (including for administrators):

1. Create a short-lived branch: `git switch -c feat/your-change`
2. Run local verification: `make lint && make test`
3. Push the branch and open a pull request: `gh pr create --fill`
4. Wait for **Security Checks**, **Backend Go Security & Tests**, **Frontend Angular Build & Audit**, and **CodeQL**
   to pass, then squash-merge with `gh pr merge --squash --delete-branch`.

See [`CONTRIBUTING.md`](./CONTRIBUTING.md) for the full workflow.

---

## Security

Found a security issue? Please **do not** open a public issue. Report it privately to
[info@ongunakay.com](mailto:info@ongunakay.com) or via
[GitHub Security Advisories](https://github.com/ongunakaycom/angular-go-ssr-media-platform/security/advisories/new).
See [`SECURITY.md`](./SECURITY.md) for response SLAs.

---

## License

Released under the [MIT License](./LICENSE) — Copyright (c) 2026 **Ongun Akay**.

---

**Ongun Akay** — Senior Cloud, DevSecOps & AI Systems Engineer

[ongunakay.com](https://ongunakay.com) · [info@ongunakay.com](mailto:info@ongunakay.com)
