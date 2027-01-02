# Changelog

All notable changes to this project are documented in this file.
The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/)
and releases use [Semantic Versioning](https://semver.org/).

## [0.1.1] - 2027-01-02

### Added

- Bilingual SPA UI: Spanish by default, with an **ES / EN** selector persisted
  in `localStorage` (`site/public/i18n.js`); service worker cache bumped to v5.
- Automatic daily SQLite backup task for Windows (`scripts/backup-auto.ps1`,
  `scripts/install-backup-task.ps1`) with optional mirror directory and log.
- CII/OpenSSF Best Practices badge reached **Passing** (project 19111);
  primary README switched to English with `README.es.md` for Spanish.

### Changed

- Backup copies are self-contained (`journal_mode=DELETE`, no `-wal/-shm`
  sidecars) and fail fast with a clear message while the server holds the DB.
- Solo-maintainer `main` ruleset: PR + required checks + linear history, no
  approval required; team instructions documented in `docs/DEVSECOPS.md`.
- RAG prompt now receives explicit personal-document guardrails (do not
  generalize one patient's symptoms/history to others; answer in plain text)
  while preserving Bedrock citations; the Ask view renders `**bold**`/lists
  safely and warns that the document base is personal.
- Offline errors hide raw browser details (`Failed to fetch`): the UI shows a
  friendly message to start Rehab / check Tailscale and local network access.

## [0.1.0] - 2026-12-31

### Added

- Personal rehabilitation tracking in Blood: dashboard, exercise catalogue,
  session/set records, symptom log, reminders, 14-day progress chart and red
  flags guidance.
- PWA + Web Push/VAPID notifications and a local HTTP/1.1 server with SQLite
  persistence (`data/rehab.db`, never committed).
- RAG assistant over personal documents using Amazon Bedrock, S3 Vectors and
  AWS SigV4 implemented in Blood.
- Bug tracker for upstream Blood/blood-web findings.
- Edit and delete flows for today's set records and symptoms, with inline UI
  and JSON API endpoints.
- Backup/verify/restore tooling for the SQLite database
  (`scripts/backup_db.py`, `scripts/backup-db.ps1`).
- Security hardening: Host allowlist, JSON-only mutations, CORS allowlist,
  CSP by SHA-256 hashes (no `unsafe-inline`), XFO, Permissions-Policy,
  COOP/COEP/CORP.
- DevSecOps pipeline: CI, Gitleaks, CodeQL, Semgrep (including Blood rules),
  PSScriptAnalyzer, SCA/SBOM, Trivy filesystem and image scanning, DAST with
  OWASP ZAP, OpenSSF Scorecard, Dependabot and a protected `main` ruleset.
- Initial public release with signed/immutable release workflow, container
  image in GHCR and CycloneDX SBOM.

### Security

- No known vulnerabilities are fixed in this initial release.

[0.1.1]: https://github.com/JorgeMantinan/BloodPersonalRehabilitation/releases/tag/v0.1.1
[0.1.0]: https://github.com/JorgeMantinan/BloodPersonalRehabilitation/releases/tag/v0.1.0
