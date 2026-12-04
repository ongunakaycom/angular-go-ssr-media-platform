# Angular Go SSR Media Platform

Decoupled full-stack media discovery platform combining Angular Universal (SSR) on Firebase Hosting with a stateless Go (Golang) REST API on Vercel. Engineered for SEO, low-latency delivery, and automated split-deployment CI/CD.

## Monorepo Structure

```
angular-go-ssr-media-platform/
├── backend/                 # Go (Golang) REST API — deployed on Vercel
│   ├── cmd/server/          # Application entry point
│   ├── internal/
│   │   ├── handler/         # HTTP handlers (Gin) + httptest unit tests
│   │   ├── model/           # Domain models
│   │   └── service/         # Business logic
│   ├── api/openapi.yaml     # OpenAPI 3.0 contract
│   ├── Dockerfile           # Multi-stage container build
│   ├── go.mod / go.sum
│   └── README.md
├── frontend/                # Angular Universal (SSR) — deployed on Firebase Hosting
│   ├── src/                 # Angular application
│   ├── server.ts            # Express SSR entry point
│   ├── angular.json         # Angular CLI config
│   ├── firebase.json        # Firebase Hosting config
│   ├── package.json
│   └── ...
├── docker-compose.yml       # Local dev: backend + frontend with one command
├── Makefile                 # make dev / test / lint / docker-build / docker-up
├── CODEOWNERS               # Monorepo path-based code ownership
├── .github/
│   ├── dependabot.yml       # npm (/frontend), gomod (/backend), github-actions (/)
│   ├── CODEOWNERS
│   ├── PULL_REQUEST_TEMPLATE.md
│   └── workflows/
│       ├── ci.yml           # Root CI: path-filtered frontend + backend builds
│       ├── security.yml     # Trivy SAST, Gitleaks, npm audit, go vet/staticcheck
│       ├── firebase-hosting-merge.yml   # frontend → Firebase (main → live)
│       └── firebase-hosting-pull-request.yml  # frontend → Firebase preview
├── README.md
└── LICENSE
```

## Executive Summary

| Layer | Technology | Deployment | Directory |
|-------|-----------|------------|-----------|
| Frontend | Angular 17 + Universal SSR | Firebase Hosting + Cloud Functions | `/frontend` |
| Backend | Go (Golang) REST API (Gin) | Vercel | `/backend` |
| Auth & Data | Firebase Auth + Firestore | Firebase | — |
| CI/CD | GitHub Actions | Split pipelines | `.github/workflows/` |
| Local Dev | Docker Compose | `docker compose up` | Root |

## Getting Started

### Option 1: Docker Compose (recommended)

```bash
docker compose up --build
# Backend API: http://localhost:8080
# Frontend SSR: http://localhost:4000
```

### Option 2: Manual

**Frontend (Angular SSR):**

```bash
cd frontend
npm install
firebase login
firebase use --add   # select your Firebase project
npm run build:ssr
npm run serve:ssr
# App runs at: http://localhost:4000
```

**Backend (Go API):**

```bash
cd backend
go mod download
go run ./cmd/server
# API runs at: http://localhost:8080
# OpenAPI spec: backend/api/openapi.yaml
```

## Makefile Targets

| Target | Description |
|--------|-------------|
| `make dev` | Start both stacks locally with docker compose |
| `make test` | Run frontend + backend test suites |
| `make lint` | Run ESLint (frontend) + go vet/staticcheck (backend) |
| `make docker-build` | Build all container images |
| `make docker-up` | Start containers (detached) |
| `make docker-down` | Stop and remove containers |

## CI/CD Pipelines

| Workflow | Trigger | Scope |
|----------|---------|-------|
| `ci.yml` | push/PR to `main` | Frontend test/build + backend test/build (path-filtered) |
| `security.yml` | push/PR + weekly | Trivy FS scan (CRITICAL), Gitleaks secrets, `npm audit --audit-level=critical`, go vet |
| `firebase-hosting-merge.yml` | push to `main` | Frontend deploys to Firebase Hosting live channel |
| `firebase-hosting-pull-request.yml` | pull_request | Frontend deploys to Firebase preview channel |

### Security Scanning (no paid AI services)

All security checks use free, open-source tools — no GitHub CodeQL, no AI analysis, no paid tokens:

- **Trivy** — filesystem vulnerability scan (CRITICAL, unfixed only)
- **Gitleaks** — secret detection across full git history
- **npm audit** — frontend dependency audit (`--audit-level=critical`, report-only)
- **go vet** — Go static analysis

### Branch Protection

`main` is protected with required status checks:
- `Trivy Critical Vulnerability Scan`
- `Gitleaks Secret Detection`

Force-pushes and deletions are blocked.

## Secrets Required

| Secret | Used By |
|--------|---------|
| `FIREBASE_SERVICE_ACCOUNT_<PROJECT_ID>` | Firebase Hosting deploy |
| `GITHUB_TOKEN` | GitHub Actions (auto-provided) |

## Architectural Trade-offs

| Decision | Rationale | Trade-off |
|----------|-----------|-----------|
| Angular Universal SSR | SEO-critical media pages need server-rendered HTML | Increased build complexity and cold-start latency on Cloud Functions |
| Monorepo (frontend + backend) | Single repo, atomic changes, shared CI | Larger clone size; requires path-filtered CI to avoid wasted builds |
| Split deployment (Firebase + Vercel) | Frontend and backend teams ship independently | Two deployment surfaces to operate and monitor |
| Firestore NoSQL | Flexible schema for media catalog; real-time listeners | Eventual consistency; no complex joins |
| Stateless Go API | Horizontal scalability on serverless edge | Session state externalized to Firebase Auth |
| Open-source security scanning | No paid AI/CodeQL dependencies | Requires maintaining Trivy/Gitleaks config |

## License

MIT License — see [LICENSE](./LICENSE).

---

Built by Ongun Akay — Senior Cloud, DevSecOps & AI Systems Engineer. [info@ongunakay.com](mailto:info@ongunakay.com)
