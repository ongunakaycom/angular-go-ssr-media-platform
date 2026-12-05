# Angular Go SSR Media Platform

![CI](https://github.com/ongunakaycom/angular-go-ssr-media-platform/actions/workflows/ci.yml/badge.svg)
![Deploy to Firebase Hosting](https://github.com/ongunakaycom/angular-go-ssr-media-platform/actions/workflows/firebase-hosting-merge.yml/badge.svg)
![Security Scan](https://github.com/ongunakaycom/angular-go-ssr-media-platform/actions/workflows/security.yml/badge.svg)
![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)
![Angular 19](https://img.shields.io/badge/Angular-19-DD0031.svg?logo=angular)
![Go](https://img.shields.io/badge/Go-1.25-00ADD8.svg?logo=go)
![Firebase Hosting](https://img.shields.io/badge/Firebase%20Hosting-live-FFCA28.svg?logo=firebase)
![Vercel](https://img.shields.io/badge/Backend-Vercel-000000.svg?logo=vercel)

A modern, full-stack media discovery platform combining **Angular Universal (SSR)** on Firebase Hosting with a stateless **Go (Golang) REST API** on Vercel. Built for SEO, low-latency delivery, and automated split-deployment CI/CD.

## Live Demo

| Component | URL | Status |
|-----------|-----|--------|
| Frontend (Firebase Hosting) | https://angular-go-ssr-media.web.app | Production |
| Backend API (Vercel) | https://backend-wheat-ten-39.vercel.app | Production |
| Backend Health Check | https://backend-wheat-ten-39.vercel.app/api/v1/health | Active |

## Project Overview

**Angular Go SSR Media Platform** is a media catalog application where users can browse movies, search titles, and view detailed film pages with video playback. The frontend is a server-side rendered Angular 19 application optimized for search engine indexing, while the backend is a lightweight, stateless Go API using the Gin web framework.

### Key Features

- **Movie catalog** — Browse and search movies with SSR-rendered HTML for SEO
- **Video player** — Dedicated movie detail page with playback placeholders
- **Authentication** — Login and Register pages with reactive forms
- **Dark-mode UI** — Modern design system with indigo (`#6366f1`) and pink (`#f472b6`) accent colors
- **Responsive layout** — Mobile-first, card-based UI built with Angular Material
- **Split deployment** — Frontend on Firebase Hosting, backend on Vercel (independent release cycles)
- **CI/CD** — GitHub Actions with path-filtered builds, security scanning, and Firebase preview channels

## Monorepo Structure

```
angular-go-ssr-media-platform/
├── backend/                          # Go (Golang) REST API — deployed on Vercel
│   ├── cmd/server/                   # Application entry point
│   ├── internal/
│   │   ├── handler/                  # HTTP handlers (Gin) + tests
│   │   ├── model/                    # Domain models (Movie, etc.)
│   │   ├── middleware/               # CORS, rate limiting, error handling
│   │   └── service/                  # Business logic
│   ├── api/openapi.yaml              # OpenAPI 3.0 contract
│   ├── Dockerfile                    # Multi-stage distroless container build
│   ├── go.mod / go.sum               # Go module definition
│   └── README.md                     # Backend-specific documentation
├── frontend/                         # Angular Universal (SSR) — deployed on Firebase Hosting
│   ├── src/
│   │   ├── app/
│   │   │   ├── home/                 # Movie listing page
│   │   │   ├── login/                # Sign-in page
│   │   │   ├── register/             # Sign-up page
│   │   │   ├── video-player/         # Movie detail / playback page
│   │   │   ├── movie.service.ts      # API client layer
│   │   │   └── models/movie.model.ts # TypeScript domain models
│   │   ├── environments/             # dev & prod API configuration
│   │   ├── styles.css                # Global design tokens & color scheme
│   │   └── main.ts / server.ts       # Browser & SSR entry points
│   ├── firebase.json                 # Firebase Hosting configuration
│   ├── angular.json                  # Angular CLI workspace config
│   ├── package.json / package-lock.json
│   └── README.md                     # Frontend-specific documentation
├── docker-compose.yml                # Local dev: backend + frontend with one command
├── Makefile                          # make dev / test / lint / docker-build / docker-up
├── CODEOWNERS                        # Monorepo path-based code ownership
├── .github/
│   ├── dependabot.yml                # npm (/frontend), gomod (/backend), GitHub Actions
│   ├── PULL_REQUEST_TEMPLATE.md
│   └── workflows/
│       ├── ci.yml                    # Root CI: path-filtered frontend + backend builds
│       ├── security.yml              # Trivy SAST, Gitleaks, npm audit, go vet/staticcheck
│       ├── firebase-hosting-merge.yml    # frontend → Firebase Hosting live channel
│       └── firebase-hosting-pull-request.yml  # frontend → Firebase preview channel
├── README.md
└── LICENSE
```

## Tech Stack

| Layer | Technology | Deployment |
|-------|-----------|------------|
| Frontend | Angular 19 + SSR (@angular/ssr) + Angular Material | Firebase Hosting |
| Backend | Go (Golang) + Gin framework | Vercel (serverless) |
| Auth & Data | Firebase Auth + Firestore | Firebase |
| CI/CD | GitHub Actions | Split pipelines |
| Local Dev | Docker Compose | `docker compose up` |

## Getting Started

### Option 1: Docker Compose (Recommended)

Start both stacks locally with a single command:

```bash
# Clone the repository
git clone https://github.com/ongunakaycom/angular-go-ssr-media-platform.git
cd angular-go-ssr-media-platform

# Start backend (Go) + frontend (Angular SSR)
docker compose up --build

# Backend API:  http://localhost:8080
# Frontend SSR: http://localhost:4000
```

### Option 2: Manual

#### Backend (Go API)

```bash
cd backend

# Install dependencies
go mod download

# Run the server
go run ./cmd/server

# API runs at: http://localhost:8080
# OpenAPI spec: backend/api/openapi.yaml
```

#### Frontend (Angular SSR)

```bash
cd frontend

# Install dependencies
npm install

# Build for production (SSR)
npm run build

# Serve SSR locally
npm run serve:ssr

# App runs at: http://localhost:4000
```

### Makefile Targets

| Target | Description |
|--------|-------------|
| `make dev` | Start both stacks locally with Docker Compose |
| `make test` | Run frontend + backend test suites |
| `make lint` | Run ESLint (frontend) + go vet/staticcheck (backend) |
| `make docker-build` | Build all container images |
| `make docker-up` | Start containers (detached) |
| `make docker-down` | Stop and remove containers |
| `make clean` | Remove build artifacts |

## API Endpoints

All backend endpoints are prefixed with `/api/v1`.

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/v1/health` | Health check — returns service status |
| `GET` | `/api/v1/movies` | List all available movies |
| `GET` | `/api/v1/movies/:id` | Get a single movie by ID |
| `GET` | `/api/v1/movies/search?q=` | Search movies by query string |

### Example Response — `GET /api/v1/movies`

```json
[
  {
    "id": "m1",
    "title": "Inception",
    "description": "A thief who steals corporate secrets through dream-sharing technology.",
    "release_year": 2010,
    "genre": "Sci-Fi",
    "poster_url": "https://image.tmdb.org/t/p/w500/qmDpIHvmpJCLWdgh9Co9eL5dV0D.jpg",
    "created_at": "2026-12-04T16:58:33.584636116Z",
    "updated_at": "2026-12-04T16:58:33.584636116Z"
  }
]
```

### Example Response — `GET /api/v1/health`

```json
{
  "service": "media-api",
  "status": "ok"
}
```

## Environment Configuration

### Frontend — `frontend/src/environments/`

| File | Purpose |
|------|---------|
| `environment.ts` | Development configuration |
| `environment.prod.ts` | Production configuration (Firebase Hosting) |

```ts
export const environment = {
    production: true,
    apiUrl: 'https://backend-wheat-ten-39.vercel.app/api/v1'
};
```

### Backend CORS

The backend allows requests from the Firebase Hosting origin:

```
https://angular-go-ssr-media.web.app
```

Configure via the `ALLOWED_ORIGINS` environment variable on Vercel.

## CI/CD Pipelines

GitHub Actions handles build, test, security scanning, and deployment:

| Workflow | Trigger | Scope |
|----------|---------|-------|
| `ci.yml` | push / PR to `main` | Frontend test + build, backend test + build (path-filtered) |
| `security.yml` | push / PR + weekly | Trivy FS scan, Gitleaks secrets, npm audit, go vet/staticcheck |
| `firebase-hosting-merge.yml` | push to `main` | Frontend deploys to Firebase Hosting live channel |
| `firebase-hosting-pull-request.yml` | pull_request | Frontend deploys to Firebase preview channel |

### Branch Protection

`main` is protected with required status checks:
- Trivy Critical Vulnerability Scan
- Gitleaks Secret Detection

Force-pushes and deletions are blocked.

## Secrets Required

| Secret | Used By | How to Set |
|--------|---------|------------|
| `FIREBASE_SERVICE_ACCOUNT_ANGULAR_GO_SSR_MEDIA` | Firebase Hosting deploy | GitHub Settings → Secrets → Actions |
| `GITHUB_TOKEN` | GitHub Actions | Auto-provided by GitHub |

To add the Firebase service account secret:

```bash
# Using GitHub CLI (run from repo root)
gh secret set FIREBASE_SERVICE_ACCOUNT_ANGULAR_GO_SSR_MEDIA < path/to/service-account.json
```

Or via GitHub web UI: **Settings → Secrets and variables → Actions → New repository secret**

## Security

All security checks use free, open-source tools — no paid AI services or CodeQL:

- **Trivy** — Filesystem vulnerability scan (CRITICAL, unfixed only)
- **Gitleaks** — Secret detection across full git history
- **npm audit** — Frontend dependency audit (`--audit-level=critical`)
- **go vet / staticcheck** — Go static analysis

## Architectural Decisions

| Decision | Rationale | Trade-off |
|----------|-----------|-----------|
| Angular Universal SSR | SEO-critical media pages need server-rendered HTML | Increased build complexity and cold-start latency |
| Monorepo (frontend + backend) | Single repo, atomic changes, shared CI | Larger clone size; requires path-filtered CI |
| Split deployment (Firebase + Vercel) | Frontend and backend teams ship independently | Two deployment surfaces to operate |
| Firestore NoSQL | Flexible schema for media catalog; real-time listeners | Eventual consistency; no complex joins |
| Stateless Go API | Horizontal scalability on serverless edge | Session state externalized to Firebase Auth |
| Multi-stage distroless Docker | Minimal attack surface, small image size | No shell or package manager in runtime image |

## Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/your-feature`
3. Commit your changes: `git commit -m "feat: description"`
4. Push to the branch: `git push origin feature/your-feature`
5. Open a Pull Request

Please ensure:
- Frontend changes pass ESLint (`npx eslint . --max-warnings 0`)
- Backend changes pass `go vet ./...` and `staticcheck ./...`
- No secrets are committed (Gitleaks will block PRs with leaked credentials)

## License

MIT License — see [LICENSE](./LICENSE).

---

Built by **Ongun Akay** — Senior Cloud, DevSecOps & AI Systems Engineer.  
📧 [info@ongunakay.com](mailto:info@ongunakay.com)  
🌐 [https://angular-go-ssr-media.web.app](https://angular-go-ssr-media.web.app)