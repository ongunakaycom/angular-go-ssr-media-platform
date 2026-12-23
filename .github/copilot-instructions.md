# GitHub Copilot Instructions

The single source of truth for coding agents in this repository is [`../AGENTS.md`](../AGENTS.md), with scoped rules
in [`../frontend/AGENTS.md`](../frontend/AGENTS.md) and [`../backend/AGENTS.md`](../backend/AGENTS.md). Read them
before proposing changes.

Critical rules (summary only — defer to `AGENTS.md`):

1. Never push to `main`; all changes land via signed-commit PRs with all required checks.
2. Pin every GitHub Action to a full 40-char commit SHA; keep `persist-credentials: false` and least-privilege `permissions`.
3. Any API/handler/model change requires same-PR updates to `backend/api/openapi.yaml`, serverless `backend/api/*`
   parity + `backend/vercel.json`, Go tests, and `cd frontend && npm run agent:sync` (mirror at
   `frontend/public/.well-known/openapi.yaml`).
4. Preserve strict CSP/security headers in `frontend/firebase.json` and `backend/pkg/middleware/security_headers.go`.
   Never add `toolautosubmit` to login/registration forms; re-validate WebMCP tool arguments at execution time.
5. No secrets in the repo; never edit `frontend/dist/`, `node_modules/`, or `.angular/`.
6. Verify with `cd frontend && npm run agent:check && npx ng test --watch=false && npm run build` and
   `cd backend && go vet ./... && go test -race ./...`.
