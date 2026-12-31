# OpenSSF Best Practices Badge (CII)

This repository is prepared for the OpenSSF Best Practices Badge (formerly CII
Best Practices). The Scorecard check looks up the project by repository URL in
the bestpractices.dev API; it does not read a badge image from the README.

## One-time registration (maintainer action)

1. Sign in at <https://www.bestpractices.dev> with the GitHub account
   `JorgeMantinan` (OAuth).
2. Add a new project with repository URL
   `https://github.com/JorgeMantinan/BloodPersonalRehabilitation`.
3. When editing the **passing** level for the first time, the site runs its
   automation and reads `.bestpractices.json` from this repository as proposed
   answers. Review each proposal, adjust anything needed and save.
4. Once the site reports **Passing**, copy the badge number and add it to
   `README.md` (only after the project exists on bestpractices.dev):

   ```markdown
   [![OpenSSF Best Practices](https://www.bestpractices.dev/projects/ID/badge)](https://www.bestpractices.dev/projects/ID)
   ```

5. Re-run the Scorecard workflow (`gh workflow run scorecard.yml`) so
   `CII-Best-Practices` changes from 0 to 5 (Passing) or 7 (Silver) / 10 (Gold).

## Evidence included in the repository

| Criteria area | Evidence |
|---|---|
| Basics, license, docs | `README.md`, `README.en.md`, `LICENSE`, `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, `docs/ARCHITECTURE.md` |
| Change control, versions, releases | protected `main` ruleset, PR template, `CHANGELOG.md`, semver tags, immutable GitHub releases with cosign signatures and provenance |
| Reporting and security | `SECURITY.md` (private advisories, 14-day response/60-day fix policy), GitHub Issues/PRs, `docs/ARCHITECTURE.md` |
| Build and test | `blood check`, `blood lint` (0 findings), `blood test` (64 tests incl. property-based), CI on `ubuntu-24.04` |
| Security analysis | CodeQL, Semgrep (security-audit/secrets/Blood rules), PSScriptAnalyzer, Trivy fs/image, OWASP ZAP baseline DAST, OpenSSF Scorecard |
| Crypto | standard algorithms (P-256, AES-128-GCM, SHA-256/HMAC-SHA-256, HKDF) via Blood stdlib; documented in `docs/ARCHITECTURE.md`; RFC 8291 and SigV4 vectors in tests |
| Supply chain | GitHub Actions pinned by SHA, images by digest, Blood archive SHA-256 pinned, Dependabot, SCA/SBOM, signed/immutable releases |

## Maintainer checklist before submitting

- Confirm the answer statuses in `.bestpractices.json` match the current
  repository (especially release/signing and response-time policies).
- Ensure a release exists (for example `v0.1.0`) so `delivery_unsigned` and
  `delivery_mitm` are demonstrably true.
- Use English for the justifications (already done in `.bestpractices.json`).
- Do not claim Silver/Gold criteria unless they are actually met.
