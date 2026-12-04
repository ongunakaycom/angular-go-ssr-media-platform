# Angular Go SSR Media Platform

Decoupled full-stack media discovery platform combining Angular Universal (SSR) on Firebase Hosting with a stateless Go (Golang) REST API on Vercel. Engineered for SEO, low-latency delivery, and automated split-deployment CI/CD.

## Monorepo Structure

```
angular-go-ssr-media-platform/
├── backend/                 # Go (Golang) REST API — deployed on Vercel
│   ├── cmd/server/          # Application entry point
│   ├── internal/
│   │   ├── handler/         # HTTP handlers (Gin)
│   │   ├── model/           # Domain models
│   │   └── service/         # Business logic
│   ├── api/openapi.yaml     # OpenAPI 3.0 contract
│   ├── Dockerfile           # Multi-stage container build
│   └── go.mod / go.sum
├── frontend/                # Angular Universal (SSR) — deployed on Firebase Hosting
│   ├── src/                 # Angular application
│   ├── server.ts            # Express SSR entry point
│   ├── angular.json         # Angular CLI config
│   ├── firebase.json        # Firebase Hosting config
│   ├── package.json
│   └── ...
├── .github/
│   ├── dependabot.yml       # npm (frontend), gomod (backend), github-actions
│   └── workflows/
│       ├── ci.yml           # Root CI: frontend test/build + backend test/build
│       ├── security.yml     # CodeQL SAST, Gitleaks, npm audit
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

## Getting Started

### Prerequisites

- Node.js 18+
- Go 1.21+
- Firebase CLI
- Angular CLI

### Frontend (Angular SSR)

```bash
cd frontend
npm install
firebase login
firebase use --add   # select your Firebase project
npm run build:ssr
npm run serve:ssr
# App runs at: http://localhost:4000
```

### Backend (Go API)

```bash
cd backend
go mod download
go run ./cmd/server
# API runs at: http://localhost:8080
# OpenAPI spec: backend/api/openapi.yaml
```

## CI/CD Pipelines

| Workflow | Trigger | Scope |
|----------|---------|-------|
| `ci.yml` | push/PR to `main` | Frontend test/build + backend test/build (path-filtered) |
| `security.yml` | push/PR + weekly | CodeQL SAST (TS/JS), Gitleaks secrets, `npm audit --audit-level=high` |
| `firebase-hosting-merge.yml` | push to `main` | Frontend deploys to Firebase Hosting live channel |
| `firebase-hosting-pull-request.yml` | pull_request | Frontend deploys to Firebase preview channel |

### Branch Protection

`main` is protected with required status checks:
- `CodeQL SAST (TypeScript/JS)`
- `Gitleaks Secret Detection`

Force-pushes and deletions are blocked.

## Secrets Required

| Secret | Used By |
|--------|---------|
| `FIREBASE_SERVICE_ACCOUNT_GPT_500EF` | Firebase Hosting deploy |
| `GITHUB_TOKEN` | GitHub Actions (auto-provided) |

## Architectural Trade-offs

| Decision | Rationale | Trade-off |
|----------|-----------|-----------|
| Angular Universal SSR | SEO-critical media pages need server-rendered HTML | Increased build complexity and cold-start latency on Cloud Functions |
| Monorepo (frontend + backend) | Single repo, atomic changes, shared CI | Larger clone size; requires path-filtered CI to avoid wasted builds |
| Split deployment (Firebase + Vercel) | Frontend and backend teams ship independently | Two deployment surfaces to operate and monitor |
| Firestore NoSQL | Flexible schema for media catalog; real-time listeners | Eventual consistency; no complex joins |
| Stateless Go API | Horizontal scalability on serverless edge | Session state externalized to Firebase Auth |

## License

MIT License — see [LICENSE](./LICENSE).

---

Built by Ongun Akay — Senior Cloud, DevSecOps & AI Systems Engineer. [info@ongunakay.com](mailto:info@ongunakay.com)
