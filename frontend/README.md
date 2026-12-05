# Angular Go SSR Media Platform — Frontend

Angular 19 (SSR) media catalog frontend. Server-side rendered with Angular Universal and deployed to Firebase Hosting; it consumes the Go REST API hosted on Vercel.

## Tech

- Angular 19.2 + Angular Material
- Server-side rendering (SSR) via `@angular/ssr`
- Reactive forms for login / register pages
- Card-based responsive movie catalog with poster images

## Development server

```bash
npm install
npm start          # dev server at http://localhost:4200
```

The dev API URL is configured in `src/environments/environment.ts`.

## Build

```bash
npm run build      # production SSR build into dist/
npm run serve:ssr  # serve the SSR build at http://localhost:4000
```

## API configuration

| File | Purpose |
|------|---------|
| `src/environments/environment.ts` | Development (`http://localhost:8080/api/v1` style local API or remote) |
| `src/environments/environment.prod.ts` | Production — points at the Vercel backend domain |

## Structure

```
src/app/
├── home/            # Movie listing page
├── login/           # Sign-in page
├── register/        # Sign-up page
├── video-player/    # Movie detail / playback page
├── movie.service.ts # API client layer
└── models/          # TypeScript domain models
```

## Deployment

Deployed to Firebase Hosting automatically by GitHub Actions on every push to `main` (see `.github/workflows/firebase-hosting-merge.yml`). Pull requests get a preview channel deployment.
