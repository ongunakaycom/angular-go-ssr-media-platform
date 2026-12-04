# Angular Go SSR Media Platform

A decoupled, full-stack media discovery platform combining Angular Universal (SSR) on Firebase Hosting with a stateless Go (Golang) REST API on Vercel. Engineered for SEO, low-latency delivery, and automated split-deployment CI/CD.

## Executive Summary

- **Frontend:** Angular 17 + Angular Universal (SSR), served via Firebase Hosting
- **Backend:** Stateless Go (Golang) REST API, deployed independently on Vercel
- **Authentication & Database:** Firebase Auth + Firestore
- **CI/CD:** GitHub Actions — separate pipelines for PR previews and main-branch production deploys
- **Deployment model:** Split deployment — frontend and backend ship independently

## Architecture

```mermaid
flowchart TD
    subgraph Client["Client Layer"]
        Browser["Browser / Mobile"]
    end

    subgraph Edge["Edge — Firebase Hosting (Frontend)"]
        CDN["Global CDN / SSR edge cache"]
        Functions["Cloud Functions (SSR render)"]
    end

    subgraph API["API — Vercel (Backend)"]
        GoAPI["Go REST API (stateless)"]
    end

    subgraph Data["Data & Auth — Firebase"]
        Auth["Firebase Authentication"]
        DB["Firestore (NoSQL)"]
    end

    Browser -->|HTTPS| CDN
    CDN -->|SSR request| Functions
    Functions -->|API call| GoAPI
    GoAPI -->|read/write| DB
    Functions -->|auth check| Auth
    GoAPI -->|auth verify| Auth
```

### Deployment boundary

| Layer | Location | Target |
|---|---|---|
| Frontend (Angular SSR) | `GoogleFlix/` | Firebase Hosting + Cloud Functions, project `gpt-500ef` |
| Backend (Go API) | stateless, versioned independently | Vercel |

## CI/CD Pipelines

Two GitHub Actions workflows live in `GoogleFlix/.github/workflows/`:

| Workflow | Trigger | Purpose |
|---|---|---|
| `firebase-hosting-pull-request.yml` | `pull_request` | Builds + deploys a preview channel on every PR |
| `firebase-hosting-merge.yml` | `push` to `main` | Builds + deploys to the live `channelId: live` |

Both run `npm ci` → `npm run build`, then deploy via `FirebaseExtended/action-hosting-deploy@v0` using `FIREBASE_SERVICE_ACCOUNT_GPT_500EF`.

### Secrets required

- `FIREBASE_SERVICE_ACCOUNT_GPT_500EF` — Firebase service account key for the `gpt-500ef` project
- `GITHUB_TOKEN` — provided automatically by GitHub Actions

## Getting Started

### Prerequisites

- Node.js 18+
- Angular CLI
- Firebase CLI
- Go 1.21+

### Install & run locally

```bash
# Clone
git clone https://github.com/ongunakaycom/angular-go-ssr-media-platform.git
cd angular-go-ssr-media-platform/GoogleFlix

# Install dependencies
npm install

# Firebase setup
firebase login
firebase use --add   # select your Firebase project

# Build & serve Angular Universal SSR
npm run build:ssr
npm run serve:ssr

# App runs at: http://localhost:4000
```

### Deployment

**Frontend (Firebase Hosting):**

```bash
firebase deploy --only hosting,functions
```

**Backend (Go API on Vercel):**

```bash
vercel deploy   # from the Go backend directory
```

## Testing

```bash
# Angular unit tests (Karma + Jasmine)
npm test

# Go backend tests (if backend present)
go test ./...
```

## Architectural Trade-offs

| Decision | Rationale | Trade-off |
|---|---|---|
| Angular Universal SSR | SEO-critical media pages need server-rendered HTML | Increased build complexity and cold-start latency on Cloud Functions |
| Split deployment (Firebase + Vercel) | Frontend and backend teams can ship independently | Two deployment surfaces to operate and monitor |
| Firestore NoSQL | Flexible schema for media catalog; real-time listeners | Eventual consistency; no complex joins |
| Stateless Go API | Horizontal scalability on serverless edge | Must externalize session state to Firebase Auth |

## Project Structure

```
angular-go-ssr-media-platform/
├── README.md
├── LICENSE
└── GoogleFlix/                 # Angular Universal SSR frontend
    ├── .github/
    │   └── workflows/
    │       ├── firebase-hosting-merge.yml      # main → live
    │       └── firebase-hosting-pull-request.yml # PR → preview
    ├── .firebaserc
    ├── firebase.json           # Firebase Hosting + Functions config
    ├── angular.json            # Angular CLI configuration
    ├── package.json
    ├── server.ts               # Express SSR entry point
    ├── tsconfig.json
    ├── src/
    │   ├── main.ts             # Browser bootstrap
    │   ├── main.server.ts      # SSR bootstrap
    │   ├── index.html
    │   ├── app/
    │   │   ├── app.component.ts
    │   │   ├── app.config.ts
    │   │   ├── app.config.server.ts
    │   │   ├── app.routes.ts
    │   │   ├── home/
    │   │   ├── login/
    │   │   ├── register/
    │   │   ├── video-player/
    │   │   ├── movie.service.ts
    │   │   └── models/movie.model.ts
    │   └── assets/
    └── src/environments/environment.prod.ts
```

## License

MIT License — see [LICENSE](./LICENSE).

---

Built by Ongun Akay — Senior Cloud, DevSecOps & AI Systems Engineer. [info@ongunakay.com](mailto:info@ongunakay.com)
