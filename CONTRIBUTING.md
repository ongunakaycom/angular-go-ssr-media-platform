# Contributing

Thanks for taking the time to improve this project.

## Workflow

`main` is protected by a zero-bypass ruleset: direct pushes, force-pushes, and branch deletions are blocked for
everyone, including repository administrators. All changes land through a pull request.

1. Branch from an up-to-date `main`:
   ```bash
   git switch main && git pull --ff-only
   git switch -c feat/short-description
   ```
2. Make your change, keeping commits focused and messages conventional (`feat:`, `fix:`, `chore:`, `docs:`).
3. Verify locally:
   ```bash
   cd backend  && go vet ./... && go test -race ./...
   cd frontend && npm ci && npm run agent:check && npx ng test --watch=false && npm run build
   ```
   If you changed `backend/api/openapi.yaml`, regenerate the public mirror first: `cd frontend && npm run agent:sync`.
   Coding agents should follow [`AGENTS.md`](./AGENTS.md) and the scoped `frontend/AGENTS.md` / `backend/AGENTS.md` rules.
4. Push and open a pull request:
   ```bash
   git push -u origin feat/short-description
   gh pr create --fill
   ```
5. Wait for the required checks — **Security Checks**, **Backend Go Security & Tests**, **Frontend Angular Build
   & Audit**, and **CodeQL** — then squash-merge.

## Requirements

- No credentials, tokens, or private keys in the diff. Secret Scanning push protection and Gitleaks will block them.
- Backend changes must pass `go vet ./...` and `go test -race ./...`.
- Frontend changes must build with `npm run build` and must not introduce new high/critical advisories.
- New dependencies must be justified in the pull request description; Dependency Review blocks vulnerable additions.
- Update `backend/api/openapi.yaml` whenever an endpoint contract changes.

## Dependency Updates

Dependabot opens grouped weekly updates. Patch and minor updates are merged once CI is green. Angular major
versions are intentionally ignored until a migration is scheduled, because they require coordinated changes across
`@angular/*`, `@angular-devkit/*`, and `@angular/cli`.

## Security Issues

Do not open a public issue. Follow [SECURITY.md](./SECURITY.md).
