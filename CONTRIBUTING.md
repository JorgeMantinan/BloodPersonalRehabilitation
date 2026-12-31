# Contributing

Thanks for your interest in BloodPersonalRehabilitation. This is a personal
rehabilitation tracker written in Blood and also a DevSecOps practice project.
Contributions, bug reports and documentation fixes are welcome.

## Ground rules

- Do not commit personal health data, documents, API keys, tokens, VAPID keys or
  `data/` contents. `data/` is ignored by git and must stay local.
- Never use `std.Unsafe`; see [`rehab/AGENTS.md`](rehab/AGENTS.md) for the Blood
  workspace rules.
- Security vulnerabilities must be reported privately as described in
  [`SECURITY.md`](SECURITY.md). Do not open a public issue with exploit details.
- Be respectful; see [`CODE_OF_CONDUCT.md`](CODE_OF_CONDUCT.md).

## Development setup

Follow [`README.md`](README.md) to install Blood 0.0.28 and build the project.
The essential commands are:

```powershell
blood check
blood lint
blood test
powershell -ExecutionPolicy Bypass -File scripts\build-web.ps1
```

CI runs on Linux (`ubuntu-24.04`) and installs Blood from the pinned release
archive with SHA-256 verification. `scripts/check_blood_deps.py` and
`scripts/check_csp_hashes.py` are part of the required checks.

## Pull requests

1. Open an issue or describe the motivation in the PR.
2. Create a topic branch from `main`.
3. Keep the change focused and update tests and docs together.
4. Ensure `blood check`, `blood lint` and `blood test` pass locally.
5. Open a pull request using the template. Required checks are CI, Security
   (Gitleaks, CodeQL, Semgrep, PSScriptAnalyzer, SCA/SBOM, Trivy) and Container
   Security. `main` is protected by a ruleset; while the project has a single
   maintainer no approval is required, and once collaborators join the ruleset
   can require 1–2 reviews and CODEOWNERS approval.
6. Do not force-push or rewrite shared history; PRs are squash/merge only.

New behaviour needs tests. Changes to `rehab/http.blood` or `webapp/` must keep
the security tests and CSP hashes in sync. Dependency changes in
`package.lock` / `package.blood` must keep Git dependencies pinned to a 40-hex
commit/rev with a blake3 hash and pass `scripts/check_blood_deps.py`.

By contributing you agree that your contributions are licensed under the MIT
License in [`LICENSE`](LICENSE).
