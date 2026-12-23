# backend/AGENTS.md — Go 1.26 + Gin REST API

Scoped rules for the backend. The root [`../AGENTS.md`](../AGENTS.md) contract applies in full.

## Layout

- `cmd/server/main.go` — local/container HTTP server (graceful shutdown, timeouts).
- `pkg/handler/` — Gin handlers (`movies.go`, `health.go`, `agent.go`), route wiring (`routes.go`), tests.
- `pkg/middleware/` — `security_headers.go`, `request_id.go`, `logging.go`, `cors.go`, `rate_limit.go`, `auth.go`.
  Middleware order in `SetupRoutes` is deliberate: SecurityHeaders → RequestID → Logging → CORS → RateLimit → Auth.
- `pkg/model/` — DTOs including the agent capability manifest (`DefaultAgentManifest`).
- `pkg/service/` — catalog service (in-memory seed or TMDB when `TMDB_API_KEY` is set).
- `api/<name>/<name>.go` — Vercel serverless entrypoints (`health`, `agent`, `movies`, `movies/id`,
  `movies/trailer`). They intentionally mirror the Gin surface without Gin; they do not share handler code.
- `api/openapi.yaml` — source of truth contract. `vercel.json` — serverless builds + routes.

## Adding or Changing an Endpoint (contract-first checklist)

1. Update handler/service/model + Gin route in `pkg/handler/routes.go`.
2. Update the matching serverless entrypoint under `api/` and add/update `builds` + `routes` in `vercel.json`.
   Keep route order: static routes (`/health`, `/agent`, `/movies/search`) before parameterized `/movies/([^/]+)`.
3. Update `api/openapi.yaml` (paths, parameters, responses, schemas, `x-agent-tool` hints, auth requirements).
4. Add/adjust Go tests in `pkg/handler/*_test.go` (table-driven where practical).
5. Sync the public mirror from the frontend: `cd frontend && npm run agent:sync` (and `npm run agent:check`).
6. Update `pkg/model/agent.go` (`DefaultAgentManifest` endpoints/discovery) and `frontend/public/llms.txt` when the
   external surface changes.

## Security Invariants

- `SecurityHeaders()` must keep HSTS, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`,
  `Referrer-Policy`, strict JSON-only CSP (`default-src 'none'; frame-ancestors 'none'; base-uri 'none';
  form-action 'none'`), `Cross-Origin-Resource-Policy`, `Cross-Origin-Opener-Policy`, and `Permissions-Policy`.
  `security_headers_test.go` asserts the exact values — update tests only with a deliberate security decision.
- `Auth()` currently accepts any non-empty `Bearer` token (portfolio mock). Do not weaken it further or remove the
  header format checks; real JWT verification is a separate, intentional change.
- Validate identifiers against `^[a-zA-Z0-9_-]{1,64}$` before use; never build URLs/filesystem paths from raw input.
- Treat third-party values (e.g. TMDB trailer keys) as untrusted; the frontend re-validates them before embedding.
- Sanitize user-controlled values before logging (CWE-117); never log tokens, `Authorization` headers, or secrets.
- `/api/v1/agent` and `/.well-known` equivalents are public discovery only: never include secrets, internal hosts,
  or environment values in manifests. `agent_test.go` asserts discovery/endpoint invariants.
- Serverless handlers echo the request `Origin` for CORS as existing files do; do not add credentials or wildcard +
  credentials. Keep methods `GET, HEAD, OPTIONS`.

## Verification (from `backend/`)

```bash
go mod download
gofmt -l ./pkg ./api ./cmd      # must print nothing for files you touched
go vet ./...
go test -race ./...             # Linux/macOS/CI; on Windows use `go test ./...`
```

`go mod tidy` must leave `go.mod`/`go.sum` unchanged unless a dependency change is intentional (CI checks this).
