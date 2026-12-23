## Description
Briefly describe the changes in this PR.

## Type of Change
- [ ] Bug fix (non-breaking change which fixes an issue)
- [ ] New feature (non-breaking change which adds functionality)
- [ ] Breaking change (fix or feature that would cause existing functionality to not work as expected)
- [ ] Documentation update
- [ ] Refactoring (no functional changes)
- [ ] Security fix

## Stack Affected
- [ ] Frontend (`frontend/`)
- [ ] Backend (`backend/`)
- [ ] Infrastructure / CI (`.github/`, root config)

## Testing
- [ ] Frontend: `npm ci && npm run agent:check && npx ng test --watch=false && npm run build` passes
- [ ] Backend: `go vet ./... && go test -race ./...` passes
- [ ] OpenAPI mirror regenerated (`cd frontend && npm run agent:sync`) when API contracts changed
- [ ] Docker: `docker compose up` starts both services
- [ ] Manual verification performed

## Checklist
- [ ] Code follows the project's linting rules
- [ ] Self-review completed
- [ ] Tests added/updated for changed code
- [ ] Documentation updated (README, OpenAPI, etc.)
- [ ] No secrets or credentials committed

## Related Issues
Closes #
