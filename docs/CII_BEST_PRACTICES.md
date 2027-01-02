# OpenSSF Best Practices Badge (CII)

This repository is prepared for the OpenSSF Best Practices Badge (formerly CII
Best Practices). The Scorecard check looks up the project by repository URL in
the bestpractices.dev API; it does not read a badge image from the README.

## Registration status

The project is already registered at bestpractices.dev as **ID 19111**:

- Homepage / project URL: <https://rehabmanti.amplify.app/> (public static PWA;
  it contains no secrets or health data — the API stays on the private tailnet).
- Repository URL (auto-linked by the site and used by Scorecard):
  <https://github.com/JorgeMantinan/BloodPersonalRehabilitation>.
- Current badge level: **Passing** (`badge_percentage_0 = 100`, 61/61 criteria
  Met). The maintainer reviewed and saved the automation proposals generated
  from `.bestpractices.json` on 2026-12-31.
- Badge: <https://www.bestpractices.dev/projects/19111> — already linked from
  `README.md` and `README.es.md`:

  ```markdown
  [![OpenSSF Best Practices](https://www.bestpractices.dev/projects/19111/badge)](https://www.bestpractices.dev/projects/19111)
  ```

## Maintenance

- Keep `.bestpractices.json` and the repository policies in sync; re-run the
  Scorecard workflow (`gh workflow run scorecard.yml`) after edits so
  `CII-Best-Practices` reflects the current badge (Passing = 5, Silver = 7,
  Gold = 10).
- Silver/Gold criteria are intentionally not claimed yet (multi-maintainer
  governance, bus factor, independent security review, etc.).

## Evidence included in the repository

| Criteria area | Evidence |
|---|---|
| Basics, license, docs | `README.md` (English), `README.es.md` (Spanish), `LICENSE`, `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, `docs/ARCHITECTURE.md` |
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
