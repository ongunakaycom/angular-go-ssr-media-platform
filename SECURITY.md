# Security Policy

## Supported Versions

Security updates are applied exclusively to the latest production state on the `main` branch.

| Version / Branch | Supported          |
| ---------------- | ------------------ |
| `main` (HEAD)    | :white_check_mark: |
| Older commits    | :x:                |

## Reporting a Vulnerability

**Please do not report security vulnerabilities through public GitHub issues, discussions, or pull requests.**

Report vulnerabilities privately through either of the following channels:

1. **Email** — send a detailed report to [info@ongunakay.com](mailto:info@ongunakay.com) with the subject line
   `[SECURITY] angular-go-ssr-media-platform: <brief summary>`.
2. **GitHub Private Vulnerability Reporting** — submit directly via the
   [Security Advisories tab](https://github.com/ongunakaycom/angular-go-ssr-media-platform/security/advisories/new).

### What to Include

- Affected component (`backend/`, `frontend/`, or CI/CD configuration)
- Step-by-step reproduction instructions or proof-of-concept (PoC)
- Potential impact and suggested remediation (if applicable)

### Response SLA

- **Acknowledgment:** within **48 hours**
- **Triage & severity assessment:** within **5 business days**
- **Remediation & coordinated disclosure:** patched on a private advisory branch prior to public disclosure

## Automated Security Controls in This Repository

- **Secret protection** — GitHub Secret Scanning with Push Protection, plus full-history Gitleaks scanning in CI
- **SAST** — GitHub CodeQL for `go` and `javascript-typescript`, `go vet`, and Angular strict-mode compilation
- **SCA & supply chain** — `govulncheck`, `npm audit`, Trivy filesystem scanning, Dependabot, and GitHub Dependency Review
- **Branch governance** — zero-bypass ruleset on `main` requiring a pull request and green security status checks for
  every contributor, including administrators

## Scope

This policy covers the application code and CI/CD configuration in this repository. Third-party services used at
runtime (Firebase Auth, Cloud Firestore, Vercel) should be reported to their respective vendors unless the
vulnerability is caused by the configuration committed here.
