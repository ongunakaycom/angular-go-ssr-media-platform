# Backend — Go Media API

Stateless Go (Golang) REST API for the media discovery platform. Deployed independently on Vercel.

## Structure

```
backend/
├── cmd/server/          # Application entry point
├── internal/
│   ├── handler/         # HTTP handlers (Gin)
│   ├── model/           # Domain models
│   └── service/         # Business logic
├── api/openapi.yaml     # API contract (OpenAPI 3.0)
├── Dockerfile           # Multi-stage container build
└── go.mod / go.sum      # Go module definition
```

## Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/v1/health` | Health check |
| GET | `/api/v1/movies` | List all movies |
| GET | `/api/v1/movies/:id` | Get a movie by ID |
| GET | `/api/v1/movies/search?q=` | Search movies |

## Run locally

```bash
cd backend
go mod download
go run ./cmd/server
# Server runs at: http://localhost:8080
```

## Build container

```bash
docker build -t media-api ./backend
docker run -p 8080:8080 media-api
```
