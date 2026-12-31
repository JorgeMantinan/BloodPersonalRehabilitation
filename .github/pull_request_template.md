## Summary

<!-- What changes and why? Link issues if relevant. -->

## Security review checklist

- [ ] No secrets, tokens, VAPID keys, `data/` or personal health data added.
- [ ] Inputs validated (Host/Content-Type/CORS/paths/JSON) and no new `std.Unsafe`.
- [ ] CSP hashes / headers updated if the site shell or `http.blood` changed.
- [ ] Dependencies remain pinned (SHA/rev/digest); SCA/SBOM passes.
- [ ] Workflows keep least-privilege permissions and actions pinned by SHA.

## Verification

- [ ] `blood check`
- [ ] `blood lint` (0 findings)
- [ ] `blood test` (64 tests)
- [ ] `python scripts/check_csp_hashes.py` / `check_blood_deps.py` when relevant
- [ ] Docs/changelog updated
