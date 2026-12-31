# Política de seguridad

## Reporting a Vulnerability

Para reportar una vulnerabilidad de forma privada, abre un **GitHub Security Advisory** en este repositorio:

https://github.com/JorgeMantinan/BloodPersonalRehabilitation/security/advisories/new

No abras issues públicos con detalles de vulnerabilidades. Incluye, si puedes: versión/commit afectado, pasos de reproducción, impacto y una prueba de concepto mínima.

Objetivos de respuesta: acuse de recibo en un máximo de 14 días y corrección de vulnerabilidades confirmadas en un máximo de 60 días (las críticas, lo antes posible). Los informes y su seguimiento se mantienen privados hasta que haya una corrección o se acuerde su publicación.

- **Versiones soportadas:** `main` (repositorio personal; sin versiones publicadas).
- **Secretos:** no subas claves, tokens ni `data/` (documentos de salud, `rehab.db` con la clave VAPID). El repo usa secret scanning + push protection de GitHub.
- **Despliegue:** la API local no tiene login de usuario; está pensada para LAN/tailnet de confianza. No uses `tailscale funnel` ni expongas el puerto 8090 a Internet.
- **CI/DevSecOps:** workflows en `.github/workflows/` (CI, Security/SAST/SCA, Container Security, DAST y OpenSSF Scorecard). Las acciones están fijadas por SHA de commit y las imágenes de herramientas por digest; `main` exige PR y los checks de CI, Security y Container Security. Detalles y mantenimiento en `docs/DEVSECOPS.md`.
- **Datos locales:** `data/` está ignorado por git. Haz copias periódicas con `scripts/backup-db.ps1` y guarda los backups fuera del repo; nunca subas `data/rehab.db` ni `data/backups/`. La API no tiene autenticación de usuario: no la expongas a Internet.
