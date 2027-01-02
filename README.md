# BloodPersonalRehabilitation

**English** | [Español](README.es.md)

[![CI](https://github.com/JorgeMantinan/BloodPersonalRehabilitation/actions/workflows/ci.yml/badge.svg)](https://github.com/JorgeMantinan/BloodPersonalRehabilitation/actions/workflows/ci.yml)
[![Security](https://github.com/JorgeMantinan/BloodPersonalRehabilitation/actions/workflows/security.yml/badge.svg)](https://github.com/JorgeMantinan/BloodPersonalRehabilitation/actions/workflows/security.yml)
[![OpenSSF Scorecard](https://api.securityscorecards.dev/projects/github.com/JorgeMantinan/BloodPersonalRehabilitation/badge)](https://securityscorecards.dev/viewer/?uri=github.com/JorgeMantinan/BloodPersonalRehabilitation)
[![OpenSSF Best Practices](https://www.bestpractices.dev/projects/19111/badge)](https://www.bestpractices.dev/projects/19111)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Latest release](https://img.shields.io/github/v/release/JorgeMantinan/BloodPersonalRehabilitation?display_name=tag)](https://github.com/JorgeMantinan/BloodPersonalRehabilitation/releases)

Personal rehabilitation tracker for cervical C6, shoulder and hand recovery,
written **100% in Blood**. It is also a real-world Blood project and a DevSecOps
practice repository with SAST/SCA/DAST, container scanning, signed releases and
OpenSSF best practices.

The full user-facing documentation (server flags, API table, detailed deploy
and backup steps) is maintained in Spanish in [README.es.md](README.es.md).
This English page covers the project for contributors, reviewers and recruiters.

## Features

- Daily dashboard: today's session, sets, next reminders, 14-day progress chart.
- Exercise catalogue with guidance, status (Allowed / Trial / Postpone / Avoid)
  and prescribed dose.
- Set logging with reps, hold time, mobility degrees, pain before/after and notes;
  today's sets can be edited or deleted inline.
- Symptom log for appointments (pain, duration, swelling, task, tingling,
  strength changes) with inline edit/delete.
- Reminders with in-app alerts and Web Push notifications (VAPID ES256 +
  RFC 8291 `aes128gcm` implemented in Blood).
- RAG assistant over personal documents using Amazon Bedrock Knowledge Bases
  (S3 Vectors) and AWS SigV4 implemented in Blood. Its custom prompt marks the
  documents as one patient's personal records (do not generalize symptoms to
  other people) and the UI renders lightweight Markdown emphasis safely without
  raw HTML.
- Bug tracker for upstream Blood/blood-web findings (duplicate checks before
  filing).
- Bilingual UI: **Spanish by default**, with an **ES / EN** selector injected by
  `site/public/i18n.js` (preference saved in `localStorage`).

Personal health data, seed documents and `data/rehab.db` are never committed;
`data/` is git-ignored. `data/rehab.db` holds health records, RAG settings and
VAPID keys.

## Architecture

- `webapp/`: Blood SPA compiled to WebAssembly (`blood-web` islands runtime).
- `site/`: static site/PWA builder, CSS, PWA service worker, manifest and
  `i18n.js`; output goes to `site/dist` (LAN/Tailscale) or `site/dist-amplify`.
- `rehab/`: native HTTP/1.1 server on port 8090 over `std.sys.Net` + SQLite
  (`sql.sqlite`), domain model, service layer, JSON API under `/api/*`, Web Push
  scheduler, AWS SigV4 and Bedrock RAG client.
- `Dockerfile`, `docker/nginx.conf`: optional unprivileged nginx image for the
  static site (the main deployment is AWS Amplify Gen 3).
- `scripts/`: build/deploy helpers, health/backup scripts, SCA/SBOM policy and
  CSP hash verification.

Security controls: Host allowlist (`localhost`, IPv4 literals, `*.ts.net`),
JSON-only POSTs under `/api/*`, optional single-origin CORS, strict path
allowlist, no `std.Unsafe`, CSP by SHA-256 hashes (no `unsafe-inline`),
`X-Frame-Options: DENY`, `Permissions-Policy`, COOP/COEP/CORP, parameterized SQL,
and text-only rendering. See [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Build and test

Requirements: Blood `0.0.28`, Clang/LLD (and `wasm-ld`), Python 3 and PowerShell
on Windows; CI runs on Ubuntu 24.04.

```powershell
blood check
blood lint          # 0 findings
blood test          # 64 tests (domain, property-based, API, HTTP, push, SigV4, RAG, bugs, SPA)
powershell -ExecutionPolicy Bypass -File scripts\build-web.ps1
```

`blood test` runs native tests; CI installs Blood from the pinned release archive
with a fixed SHA-256 and verifies `scripts/check_blood_deps.py` and
`scripts/check_csp_hashes.py`.

## Run locally

```powershell
.\rehab\target\rehab-server.exe --port 8090
# or double-click the Rehab desktop shortcut created by scripts\install-desktop-icon.ps1
```

Open <http://localhost:8090/>. The API binds to the LAN/tailnet by default and
has no user login; it is intended for a private LAN/tailnet. Do **not** expose
port 8090 to the Internet or enable Tailscale Funnel.

HTTPS on mobile is provided by Tailscale Serve (tailnet only):
`tailscale serve --bg http://127.0.0.1:8090`.

## Deploy to AWS Amplify Gen 3

```powershell
powershell -ExecutionPolicy Bypass -File scripts\deploy-amplify.ps1
```

The script builds the WASM/static site with `API_BASE` pointing at the Tailscale
HTTPS host and deploys `site/dist-amplify` with
`aws amplifygen3 deploy -e production --profile manti --prebuilt site/dist-amplify --app rehabmanti`.
The public static site is <https://rehabmanti.amplify.app/>; the server stores
`cors_origin=https://rehabmanti.amplify.app` for CORS/preflight. Chrome may ask
for local network access permission for the public site to reach the Tailscale
API.

Amplify Gen 3 prebuilt static hosting does not support custom response headers;
the full security header set applies to the Blood server and optional nginx
image. Amplify serves HSTS and `X-Content-Type-Options` by default.

## DevSecOps

- **CI**: Blood check/lint/test, builds, CSP hash check, HTTP security smoke tests.
- **Security**: Gitleaks, CodeQL (javascript-typescript + actions), Semgrep
  (security-audit, secrets and custom Blood rules), PSScriptAnalyzer, Blood
  SCA/SBOM policy, Dependency Review on PRs, Trivy filesystem.
- **Container Security**: builds the optional unprivileged nginx image, smoke
  tests headers/CSP, Trivy image gate (HIGH/CRITICAL with fix), CycloneDX SBOM.
- **DAST**: temporary server with a `/tmp` database (`--no-seed`, never real
  data) plus OWASP ZAP baseline, weekly and manual.
- **OpenSSF Scorecard** and Dependabot (Actions + Docker).
- **Release**: `release.yml` on tags `v*` or manual dispatch builds static +
  Linux server + SBOM, pushes the GHCR image, creates build provenance
  attestations, signs blobs with cosign (`.sigstore.json`) and publishes an
  immutable GitHub Release with `CHANGELOG.md`.
- `main` is protected by a ruleset: PR required, required CI/Security/Container
  checks, linear history, no force-push/deletion. While there is a single
  maintainer, 0 approvals are required; with collaborators, raise it to 1–2
  approvals and enable CODEOWNERS (see [docs/DEVSECOPS.md](docs/DEVSECOPS.md)).

## Backups

`data/` is ignored by git. Backups use SQLite's backup API and `PRAGMA
integrity_check`, and produce a single self-contained `.db` file:

```powershell
# Manual (stop Rehab first: the server holds the DB lock)
powershell -ExecutionPolicy Bypass -File scripts\backup-db.ps1 backup
powershell -ExecutionPolicy Bypass -File scripts\backup-db.ps1 verify -File data\backups\rehab-AAAAMMDD-HHMMSS.db
powershell -ExecutionPolicy Bypass -File scripts\backup-db.ps1 restore -File data\backups\rehab-AAAAMMDD-HHMMSS.db -Force

# Automatic daily Windows task (stops Rehab, backs up, rotates, restarts it)
powershell -ExecutionPolicy Bypass -File scripts\install-backup-task.ps1 -Time 03:00 -Keep 30
```

See [docs/DEVSECOPS.md](docs/DEVSECOPS.md) for the maintenance checklist,
release/signing details and backup automation. For the full API table and
Spanish usage notes see [README.es.md](README.es.md).

## Contributing, security and license

- [CONTRIBUTING.md](CONTRIBUTING.md)
- [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md)
- [SECURITY.md](SECURITY.md) — private vulnerability reporting via GitHub
  Security Advisories.
- [CHANGELOG.md](CHANGELOG.md)
- [OpenSSF Best Practices badge (Passing, project 19111)](https://www.bestpractices.dev/projects/19111)
  — preparation notes in [docs/CII_BEST_PRACTICES.md](docs/CII_BEST_PRACTICES.md).
- License: [MIT](LICENSE).
