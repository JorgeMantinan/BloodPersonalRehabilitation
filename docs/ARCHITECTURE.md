# Architecture and security design

## Components

- **SPA/PWA** (`webapp/`, `site/`): Blood UI compiled to WebAssembly, served as
  static files. It talks only to `/api/*` on the local server (same origin) or to
  the Tailscale HTTPS host configured in `API_BASE` for the Amplify build.
  The UI is Spanish by default; `site/public/i18n.js` injects an ES/EN selector
  (preference in `localStorage`) and translates visible text/attributes, while
  `pwa.js` status strings are translated through `window.__rehabI18n`.
- **Native server** (`rehab/`): Blood HTTP/1.1 server with SQLite storage. It
  binds to port 8090 on the LAN/tailnet and has no interactive user login; access
  control relies on the private tailnet (Tailscale Serve, no Funnel) or local
  machine access. Host header allowlist, JSON-only POSTs and an optional single
  CORS origin reduce DNS-rebinding/CSRF risk.
- **Local data** (`data/`): `rehab.db` (sessions, records, symptoms, reminders,
  settings, VAPID keys, push subscriptions), personal seed documents and backups.
  The directory is git-ignored. Backups are consistent SQLite copies verified
  with `PRAGMA integrity_check` and must be taken while the server is stopped.
- **RAG (optional)**: private S3 bucket and Bedrock Knowledge Base (S3 Vectors)
  queried server-side with AWS SigV4 in Blood. Credentials come from the AWS CLI
  profile; no AWS keys are stored in the repository. The RetrieveAndGenerate
  prompt template (`RAG_PROMPT_TEMPLATE`) uses `$search_results$`, `$query$` and
  `$output_format_instructions$` (to preserve citations), requires plain text,
  and instructs the model that the documents belong to one patient: it must not
  generalize that patient's symptoms to others. The SPA renders `**bold**` and
  bullet lines with safe DOM nodes (no raw HTML).
- **Optional container** (`Dockerfile`): unprivileged nginx serving the built
  static site on port 8080, pinned by digest and scanned by Trivy/Syft.

## Trust boundaries and input validation

- Untrusted input: HTTP headers, request target, JSON bodies, push subscription
  fields, URLs stored for bug issues and all static file paths.
- `host_allowed` accepts only `localhost`, IPv4 literals and `*.ts.net` names
  (with optional port), rejecting arbitrary Host headers.
- `/api/*` POSTs require `Content-Type: application/json`; bodies are capped at
  1 MiB; static paths use an allowlist of characters and reject `.`/`..`.
- Domain validation uses explicit constructors and range checks (`0..=10` pain,
  `0..=180` mobility, date/time bounds, allowed issue URLs `https://github.com/`).
- SQL statements use parameter binding via Blood `sql` templates rather than
  string concatenation.
- The SPA renders untrusted text through DOM text nodes (no `innerHTML` from data);
  CSP is hash-based for the two build-time inline blocks, with `frame-ancestors
  'none'`, `form-action 'none'`, `object-src 'none'` and no `unsafe-inline`.
- Outbound network calls use HTTPS; Server-Side Request Forgery is avoided except
  for user-configured Bedrock/S3 endpoints and push subscription endpoints, which
  are validated for `https://` and bounded in length.

## Cryptography

- **Standards, not inventing primitives**: Blood `std.crypto`, `pkg/tls` and
  operating-system randomness are used. The project implements the *composition*
  for Web Push (RFC 8291 `aes128gcm`: ECDH P-256, HKDF-SHA-256, AES-128-GCM) and
  AWS SigV4 (HMAC-SHA-256 and SHA-256) and validates them with fixed test vectors.
- **Web Push / VAPID**: P-256 ECDSA (ES256) JWT; public key is exposed in
  `/api/push/config`; the private key stays in `data/rehab.db`, ignored by git.
- **Transport**: TLS is provided by Tailscale Serve, AWS Amplify and `curl`
  (HTTPS). The project does not implement TLS itself.
- **Passwords**: none. The app has no user accounts or password database.
- **Randomness**: salts and VAPID private material come from `std.sys.Random`
  (host CSPRNG) with rejection sampling for the P-256 scalar.
- **Known limitations**: Blood's crypto library has not been independently
  audited; this is a personal, low-traffic app with a single local account. The
  API is not intended to be exposed directly to the Internet; do not use Funnel
  or port-forward 8090. Amplify Gen 3 static hosting does not allow custom
  response headers, so the full header set applies to the Blood server and
  optional nginx image, not to the Amplify domain.

## Supply chain and verification

- Blood compiler version and archive SHA-256 are pinned in CI.
- Every GitHub Action is pinned to a full commit SHA; tool images (Semgrep, ZAP,
  nginx) are pinned by digest.
- `scripts/check_blood_deps.py` enforces pinned git commits, https URLs and
  blake3 hashes for Blood dependencies and emits a CycloneDX SBOM.
- Releases are immutable GitHub releases with provenance attestations and
  keyless cosign signature bundles; the container image is published to GHCR
  with registry provenance. See [`docs/DEVSECOPS.md`](DEVSECOPS.md).

## Common implementation errors considered

- Injection: parameterised SQL, no shell commands built from input; the push
  sender invokes `curl` with fixed argv and data through stdin where possible.
- XSS: typed JSON DTOs, text rendering, strict CSP without `unsafe-inline`.
- CSRF/DNS rebinding: JSON-only POSTs, Host allowlist, CORS allowlist for a
  single configured origin.
- Path traversal: static path allowlist and segment rejection.
- Secrets: `data/` ignored, secret scanning + push protection, Gitleaks, no
  credentials in workflows; GitHub OIDC is used for release attestations.
- Denial of service: connection limit and header/body size limits; no external
  input is executed.
