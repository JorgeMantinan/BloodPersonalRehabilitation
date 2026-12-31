# BloodPersonalRehabilitation

[![OpenSSF Best Practices](https://www.bestpractices.dev/projects/19111/badge)](https://www.bestpractices.dev/projects/19111)

Personal rehabilitation tracker for cervical C6, shoulder and hand recovery,
written entirely in [Blood](https://blood-lang.org). The main user-facing
documentation is in Spanish in [README.md](README.md); this page summarizes the
project for English-speaking users and reviewers.

## What it does

- Tracks daily sessions, sets, mobility, pain before/after, symptoms, and
  reminders for a personal rehabilitation plan.
- Ships a static PWA/WASM frontend and a native HTTP/1.1 + SQLite server.
- Sends Web Push notifications using VAPID/`aes128gcm` implemented in Blood.
- Answers questions over personal documents with Amazon Bedrock Knowledge Bases
  (S3 Vectors) using AWS SigV4 implemented in Blood.
- Includes a small bug tracker for upstream Blood/blood-web findings.

Personal health data, documents and `data/rehab.db` are never committed; the
`data/` directory is git-ignored.

## Build and test

Requirements: Blood 0.0.28, clang/lld, Python 3 and PowerShell on Windows
(CI uses Ubuntu 24.04).

```powershell
blood check
blood lint
blood test
powershell -ExecutionPolicy Bypass -File scripts\build-web.ps1
```

See [README.md](README.md) for server flags, Tailscale Serve, Amplify deployment
and backup commands. `blood test` runs 64 tests (domain/property-based tests,
SQLite store/service, HTTP security, API, Web Push/VAPID, SigV4, RAG, bug
tracker and SPA logic).

## Security and releases

- Security policy and private reporting: [SECURITY.md](SECURITY.md).
- Design and threat model: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).
- CI/CD, SAST/SCA, DAST, container scanning, release signing:
  [docs/DEVSECOPS.md](docs/DEVSECOPS.md).
- Contributions: [CONTRIBUTING.md](CONTRIBUTING.md).
- Changes: [CHANGELOG.md](CHANGELOG.md).
- License: [MIT](LICENSE).

The API is intended for a private LAN/tailnet and has no user login. Do not
expose port 8090 to the Internet or enable Tailscale Funnel.
