# Seguridad

- **No abras issues públicos con vulnerabilidades**: usa [GitHub Security Advisories](../../security/advisories/new) para reportar de forma privada.
- **Versiones soportadas:** `main` (repositorio personal; sin versiones publicadas).
- **Secretos:** no subas claves, tokens ni `data/` (documentos de salud, `rehab.db` con la clave VAPID). El repo usa secret scanning + push protection de GitHub.
- **Despliegue:** la API local no tiene login de usuario; está pensada para LAN/tailnet de confianza. No uses `tailscale funnel` ni expongas el puerto 8090 a Internet.
- **CI/DevSecOps:** workflows en `.github/workflows/` (CI, Security/SAST/SCA, Container Security y DAST). Las acciones están fijadas por SHA de commit.
