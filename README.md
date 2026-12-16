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
| **OpenAPI 3.0 Contract** | [`backend/api/openapi.yaml`](./backend/api/openapi.yaml) | Versioned |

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
- **Semantic SAST** — GitHub **CodeQL** (`go` and `javascript-typescript` matrices using `security-and-quality` suites), `go vet`, and Angular strict-mode compilation.
- **Zero-Vulnerability SCA & Container Hardening** — **govulncheck** (Go call-graph CVE analysis), **Trivy** (`HIGH` and `CRITICAL` vulnerability, secret, and misconfiguration gate), `npm audit --audit-level=high`, **Dependabot**, and **GitHub Dependency Review Action** on every PR.
- **Immutable CI Supply Chain** — Every third-party GitHub Action is pinned to a full 40-character commit SHA, `actions/checkout` enforces `persist-credentials: false`, and workflows run with least-privilege `GITHUB_TOKEN` scopes (`contents: read` default).
- **SLSA Build Provenance & CycloneDX SBOM** — Tagged releases compile a stripped static Go binary, emit a CycloneDX SBOM (`sbom.cdx.json`), and attach an OIDC-backed SLSA provenance attestation verifiable via GitHub CLI:
  ```bash
  gh release download v1.0.0 --pattern "media-api-linux-amd64"
  gh attestation verify media-api-linux-amd64 --owner ongunakaycom
  ```
- **Continuous Posture Scoring** — **OpenSSF Scorecard** evaluates repository supply-chain hygiene weekly and on every `main` push, publishing public attestations to [scorecard.dev](https://scorecard.dev/viewer/?uri=github.com/ongunakaycom/angular-go-ssr-media-platform).
- **Runtime & Input Hardening** — Strict `Content-Security-Policy`, `Strict-Transport-Security`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, and `Permissions-Policy` headers are enforced on both Firebase Hosting and Go Gin (`security_headers.go`). User-controlled log inputs are sanitized against CWE-117 log injection, and route identifiers enforce strict regex allowlists.

---

## Monorepo Layout

```text
angular-go-ssr-media-platform/
├── backend/                              # Stateless Go 1.26 (Gin) REST API
│   ├── api/openapi.yaml                  # OpenAPI 3.0 specification
│   ├── cmd/server/                       # HTTP server entrypoint
│   ├── pkg/
│   │   ├── handler/                      # Route handlers & unit tests
│   │   ├── middleware/                   # Auth gate, CORS, security headers, log sanitizer
│   │   ├── model/                        # Domain models
│   │   └── service/                      # Media catalog & search business logic
│   └── Dockerfile                        # Digest-pinned multi-stage distroless build
├── frontend/                             # Angular 22 SSR (@angular/ssr) web application
│   ├── src/app/                          # Home, Video Player, Login, Register, MovieService
│   ├── src/environments/                 # Environment-specific API configuration
│   └── firebase.json                     # Firebase Hosting, SSR rewrite & security headers
├── .github/
│   ├── workflows/
│   │   ├── security.yml                  # Gitleaks, Dependency Review, Trivy, Go & Angular gates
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
cd frontend && npx ng test --watch=false   # Vitest unit test suite
cd backend  && go test -race ./...         # Go race-detector unit test suite
```

### Makefile Targets

| Target | Description |
| :--- | :--- |
| `make dev` | Build and start both stacks via Docker Compose |
| `make test` | Run Go unit tests and Angular Vitest suite |
| `make lint` | Run ESLint (`frontend`) and `go vet` / `staticcheck` (`backend`) |
| `make docker-build` | Build multi-stage container images |
| `make docker-up` | Start containers in detached mode |
| `make docker-down` | Stop and remove local containers and networks |
| `make clean` | Remove build artifacts and temporary caches |

---

## REST API Contract (`/api/v1`)

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/health` | Public | Liveness probe & service status |
| `GET` | `/api/v1/movies` | Protected | List available catalog titles |
| `GET` | `/api/v1/movies/:id` | Protected | Retrieve movie details by validated ID |
| `GET` | `/api/v1/movies/search?q=<term>` | Protected | Search catalog titles and genres |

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
