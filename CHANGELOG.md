# Changelog

All notable changes to this project are documented in this file.
The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/)
and releases use [Semantic Versioning](https://semver.org/).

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

[0.1.0]: https://github.com/JorgeMantinan/BloodPersonalRehabilitation/releases/tag/v0.1.0
