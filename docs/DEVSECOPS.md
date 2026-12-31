# DevSecOps: operación y mantenimiento

El pipeline vive en `.github/workflows/` (`ci.yml`, `security.yml`, `container.yml`, `dast.yml`, `scorecard.yml`, `release.yml`). `main` está protegida por un ruleset que exige PR, rama actualizada, resolución de conversaciones, historial lineal y los checks de CI, Security y Container Security; no hay bypass. Mientras el proyecto tenga un único maintainer se exige 0 aprobaciones (para no bloquear el trabajo en solitario); al incorporar colaboradores, sube `required_approving_review_count` a 1–2 y activa `require_code_owner_review` con `.github/CODEOWNERS`. OpenSSF Scorecard se ejecuta semanalmente y en cada push a `main`; su informe queda en Code Scanning (categoría `scorecard`) y como artefacto `scorecard-sarif`.

## Releases y contenedor

- `release.yml` se dispara con tags `v*` o manualmente (`gh workflow run release.yml -f version=v0.1.0`). Construye el tar `rehab-vX.Y.Z-linux-x86_64.tar.gz` (sitio estático + servidor Linux + docs) y `sbom-blood.cdx.json`, publica la imagen `ghcr.io/jorgemantinan/bloodpersonalrehabilitation:vX.Y.Z` y `:latest`, firma los blobs con cosign keyless (`.sigstore.json`), genera atestaciones de procedencia y crea el GitHub Release con `CHANGELOG.md`.
- Las releases están configuradas como **inmutables** en GitHub (`repos/.../immutable-releases`) además de firmadas, para que Scorecard `Signed-Releases` y `Packaging` puedan verificarlas.
- `CII-Best-Practices`: proyecto registrado en `bestpractices.dev` con ID **19111** y badge **Passing** (61/61 criterios); badge en el README y evidencias en `docs/CII_BEST_PRACTICES.md`. Mantener `.bestpractices.json` sincronizado con el repo.

## Actualizar Blood

El compilador está fijado en `.github/actions/setup-blood/action.yml` por versión, asset y SHA-256 del tarball oficial (no se ejecuta `install.sh` remoto):

1. Consulta el release nuevo y su `SHA256SUMS.txt`, por ejemplo:
   `https://github.com/anomalyco/blood/releases/download/vX.Y.Z/SHA256SUMS.txt`
2. Copia la línea de `blood-X.Y.Z-linux-x86_64.tar.gz` y actualiza `BLOOD_VERSION`, `BLOOD_ASSET` y `BLOOD_SHA256` en la action.
3. Actualiza también la versión fijada en `README.md`/`AGENTS.md` y, si toca dependencias (`package.lock`), regenera el lock con Blood y ejecuta `python scripts/check_blood_deps.py`.
4. Abre PR: CI instala el tarball verificado y ejecuta `blood check`, `lint`, `test` y los builds.

## Actualizar imágenes de herramientas (Semgrep/ZAP)

Están fijadas por digest para evitar tags mutables. Dependabot no actualiza los `docker run` embebidos en YAML.

```powershell
docker pull semgrep/semgrep:1.190.0
docker inspect --format='{{index .RepoDigests 0}}' semgrep/semgrep:1.190.0
docker pull ghcr.io/zaproxy/zaproxy:stable
docker inspect --format='{{index .RepoDigests 0}}' ghcr.io/zaproxy/zaproxy:stable
```

Sustituye el `@sha256:...` en `.github/workflows/security.yml` (Semgrep) y `.github/workflows/dast.yml` (ZAP), actualiza la etiqueta visible y lanza Security + `gh workflow run dast.yml`. Si no tienes Docker arrancado, consulta el digest en Docker Hub / GHCR con el mismo tag.

## Actualizar la imagen base del contenedor opcional

- `Dockerfile` usa `nginx/nginx-unprivileged:1.30.9-alpine@sha256:...` y hace `apk upgrade --no-cache` en build.
- Dependabot vigila `Dockerfile` (`docker` ecosystem); si abre PR, revisa que el tag siga siendo estable, que el digest corresponda al índice multiarquitectura y que Container Security pase (smoke test + Trivy HIGH/CRITICAL + SBOM).
- El repo oficial es `nginx/nginx-unprivileged`; `nginxinc/nginx-unprivileged` quedó archivado y no debe volver a usarse.

## CSP por hash

`site/dist/index.html` incluye un `<script>` y un `<style>` inline generados por blood-web. La CSP los autoriza por hash SHA-256, sin `unsafe-inline`.

1. Tras cambiar blood-web (`package.lock`) o el shell del sitio, reconstruye (`scripts/build-web.ps1`) y ejecuta `python scripts/check_csp_hashes.py site/dist/index.html`.
2. Si falla, el script imprime los hashes nuevos: cópialos en `rehab/http.blood` y `docker/nginx.conf` (misma CSP; nginx añade la URL Tailscale en `connect-src`).
3. Ejecuta `blood check`, `blood lint`, `blood test` y abre PR. CI vuelve a comprobar los hashes contra el HTML construido.

## Ruleset de `main`

El ruleset exige PR y estos checks (nombres exactos de job):

- `Blood check/lint/test + builds`
- `Secret scanning (Gitleaks)`
- `SAST (CodeQL javascript-typescript)`
- `SAST (CodeQL actions)`
- `SAST (Semgrep/PSA) + SCA + SBOM + Trivy fs`
- `Build image + Trivy image scan + SBOM`

Si renombras un job o un workflow, actualiza el ruleset o el merge quedará bloqueado. DAST no es obligatorio en PR porque es semanal/manual; lánzalo a mano tras cambios de cabeceras/servidor con `gh workflow run dast.yml` y revisa el artefacto `dast-zap-report`.

## Secret scanning

- Activados: `secret_scanning`, `secret_scanning_push_protection`, `dependabot_security_updates`, alertas de Dependabot y Code Scanning.
- `secret_scanning_non_provider_patterns` y `secret_scanning_validity_checks` no se pudieron activar por API en este repo; si la UI de GitHub los ofrece, actívalos en Settings → Code security. Mientras tanto, Gitleaks y la regla Semgrep de claves privadas cubren parte de esos patrones.

## Amplify Gen 3 y cabeceras

El hosting estático prebuilt de Amplify Gen 3 no permite cabeceras de respuesta personalizadas: `amplify.jsonc` solo admite rutas/redirects/rewrites y `customHttp.yml` pertenece a Amplify Hosting clásico. `https://rehabmanti.amplify.app/` sirve HSTS y `X-Content-Type-Options` por defecto, pero no XFO/CSP/COOP/COEP/CORP. El servidor Blood (LAN/Tailscale) y la imagen nginx opcional sí envían el juego completo. Si en el futuro se quiere en el dominio público: CloudFront propio delante o cambio de hosting.

## Copias de seguridad

- **Para Rehab antes de backup/restore:** el servidor Blood mantiene la BD bloqueada mientras corre; el script falla en ~2 s con un aviso claro si no está parado. Doble clic en el icono Rehab para pararlo, haz la copia y vuelve a activarlo.
- Backup manual: `powershell -ExecutionPolicy Bypass -File scripts\backup-db.ps1 backup` (escribe en `data/backups/`, ignorado por git, en un único `.db` sin sidecars).
- Verificar: `... backup-db.ps1 verify -File data\backups\rehab-....db`.
- Restaurar: parar Rehab, `... backup-db.ps1 restore -File BACKUP -Force`; el script guarda un `pre-restore-*.db`, restaura con la API de SQLite y verifica integridad.
- Backup automático: `powershell -ExecutionPolicy Bypass -File scripts\install-backup-task.ps1 [-Time 03:00] [-Keep 30] [-MirrorDir E:\RehabBackups]` crea la tarea diaria `Rehab Backup` (Programador de tareas). `backup-auto.ps1` para Rehab si estaba activo, ejecuta el backup, rota los antiguos, copia opcionalmente a `MirrorDir` y vuelve a arrancar Rehab; log en `data/backups/backup.log`. `-Uninstall` borra la tarea.
- No hay copia en la nube (para no añadir coste): si se quiere off-site, usa una unidad USB/medio cifrado con `-MirrorDir` o copia manual cifrada; nunca al repo.
