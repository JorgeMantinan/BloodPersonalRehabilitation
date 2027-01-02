# BloodPersonalRehabilitation

**Español** | [English](README.md)

[![CI](https://github.com/JorgeMantinan/BloodPersonalRehabilitation/actions/workflows/ci.yml/badge.svg)](https://github.com/JorgeMantinan/BloodPersonalRehabilitation/actions/workflows/ci.yml)
[![Security](https://github.com/JorgeMantinan/BloodPersonalRehabilitation/actions/workflows/security.yml/badge.svg)](https://github.com/JorgeMantinan/BloodPersonalRehabilitation/actions/workflows/security.yml)
[![OpenSSF Scorecard](https://api.securityscorecards.dev/projects/github.com/JorgeMantinan/BloodPersonalRehabilitation/badge)](https://securityscorecards.dev/viewer/?uri=github.com/JorgeMantinan/BloodPersonalRehabilitation)
[![OpenSSF Best Practices](https://www.bestpractices.dev/projects/19111/badge)](https://www.bestpractices.dev/projects/19111)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Latest release](https://img.shields.io/github/v/release/JorgeMantinan/BloodPersonalRehabilitation?display_name=tag)](https://github.com/JorgeMantinan/BloodPersonalRehabilitation/releases)

App personal de rehabilitación (cervical C6, hombro y mano) escrita **100% en Blood**.
Plan y fases en [`PLAN.md`](PLAN.md).

- **Fase 0** — aterrizaje en Windows (toolchain + Blood 0.0.28): ✅
- **Fase 1** — núcleo de dominio + SQLite + property-based tests: ✅
- **Fase 2** — web framework (islands → WASM) + PWA + servidor HTTP en LAN: ✅
- **Fase 3** — avisos: alertas dentro de la app + Web Push VAPID en el backend + HTTPS con Tailscale Serve: ✅
- **Fase 4** — RAG con créditos AWS: S3 + Bedrock Knowledge Base sobre S3 Vectors + Amazon Nova Micro, con SigV4 implementado en Blood: ✅
- **Fase 5** — caza de bugs en `anomalyco/blood` (paralelo, en curso): tracker en la app (pestaña **Bugs**); primer barrido con 2 hallazgos ya reportados upstream (#4298 y #11952)
- **Fase 6** — despliegue estático en Amplify Gen 3: ✅ app `rehabmanti` (eu-north-1, entorno `production`) en **https://rehabmanti.amplify.app/**; backend local con CORS para ese origen y `API_BASE` Tailscale

Licencia **MIT** (`LICENSE`). Documentación en inglés: `README.md`, `CONTRIBUTING.md`, `docs/ARCHITECTURE.md` y `docs/CII_BEST_PRACTICES.md` (preparación del badge OpenSSF Best Practices). La SPA incluye selector de idioma **ES/EN** (español por defecto). Releases firmadas e inmutables en `GitHub Releases` e imagen en `ghcr.io/jorgemantinan/bloodpersonalrehabilitation`.

## Estructura

| Carpeta | Qué es |
|---|---|
| `rehab/` | Paquete Blood del backend: dominio (`model.blood`), esquema SQL (`schema.blood`), persistencia (`store.blood`), casos de uso (`service.blood`), API JSON (`api.blood`), tracker de bugs (`bugs.blood`), Web Push/VAPID (`push.blood`), AWS SigV4 (`sigv4.blood`), RAG Bedrock (`rag.blood`), servidor HTTP sobre `std.sys.Net` (`http.blood`, `main.blood`). |
| `webapp/` | SPA/isla en Blood puro que compila a `wasm32-unknown-unknown` sin imports con [blood-web](https://github.com/anomalyco/blood-web) (fijado por `rev` en `package.lock`). Pantallas: Hoy, Ejercicios, Registrar, Progreso, Avisos, Preguntar y Bugs. `config.blood` define `API_BASE` (vacío = mismo origen; el build de Amplify lo sustituye temporalmente). |
| `site/` | Constructor del sitio estático + PWA (`web_build.Site`): `dist/` con `index.html`, CSS, WASM, runtime JS, manifest, service worker, `pwa.js` e iconos. |
| `data/` | **Ignorado por git.** Documentos personales (`guia_actualizada_C6_hombro_mano_programador.pdf`, `propuestas_de_chatgpt.txt`, texto extraído en `data/txt/`), semilla `data/catalogo_inicial.json` y base SQLite `data/rehab.db`. Nunca se sube al repo. |
| `scripts/build-web.ps1` | Compila todo (check + lint + test + WASM + sitio + servidor); para `rehab-server` antes si estaba corriendo. |
| `scripts/build-amplify.ps1` | Genera `site/dist-amplify` + zip (rutas con `/`) para Amplify con `API_BASE` apuntando al backend Tailscale; restaura `webapp/config.blood` y `app.wasm` al terminar. No despliega. |
| `scripts/deploy-amplify.ps1` | Ejecuta `build-amplify.ps1` y `aws amplifygen3 deploy -e production --prebuilt site/dist-amplify --app rehabmanti` (AWS Amplify Gen 3). |
| `amplify.jsonc` | Configuración de Amplify Gen 3: `name: rehabmanti`, `output_directory: site/dist-amplify`, `spa_fallback: /index.html`, entornos `production`/`preview`. |

## Compilar

Requisitos (ya instalados en este equipo): LLVM/Clang 16+ (`C:\Program Files\LLVM\bin`), Visual Studio 2022 Build Tools con C++ y Windows SDK, Blood `0.0.28` (`%LOCALAPPDATA%\Programs\Blood\bin`).

```powershell
powershell -ExecutionPolicy Bypass -File scripts\build-web.ps1
```

Equivale a:

```powershell
blood check
blood lint
blood test
blood build rehab_ui.root -o webapp\target\app.wasm --emit cdylib --target wasm32-unknown-unknown --opt z
blood build rehab_site.main -o site\target\rehab-site
.\site\target\rehab-site.exe site\dist
blood build rehab.main -o rehab\target\rehab-server
```

Para reconstruir, `rehab-server` no puede estar en marcha (Windows bloquea el `.exe`); el script lo para automáticamente y luego hay que volver a arrancarlo.

## Arrancar el servidor

Desde la raíz del repo:

```powershell
.\rehab\target\rehab-server.exe --port 8090
```

Opciones: `--port N` (8090), `--host IP` (`0.0.0.0` = toda la LAN), `--dist DIR` (`site/dist`), `--db RUTA` (`data/rehab.db`), `--seed RUTA` (`data/catalogo_inicial.json`), `--no-seed`, `--vapid-subject` (`mailto:rehab@localhost`), `--rag-kb ID`, `--rag-region`, `--rag-model`, `--aws-profile`, `--cors-origin URL` (origen exacto permitido para `/api/*`, p. ej. la URL de Amplify; se guarda en `settings`), `--help`.

Al arrancar crea/migra `data/rehab.db`, importa la semilla personal si existe (12 ejercicios + aviso de pausa cada 30 min) y muestra las URLs.

- El servidor HTTP **multiplexa conexiones** en un hilo con sockets no bloqueantes: los *preconnect* ociosos del navegador o las peticiones a medias no bloquean a las demás; cada conexión caduca a los 15 s si no completa su petición.
- Acceso en el PC: `http://127.0.0.1:8090/`.
- Acceso en el móvil por **LAN** (misma WiFi): `http://<IP-LAN>:8090/` (p. ej. `http://192.168.0.14:8090/`). La IP buena es la de la interfaz Wi-Fi; ignora 172.x / 100.x / VMware.
- Acceso en el móvil por **HTTPS (Tailscale Serve)**: `https://desktop-lmacuop.tail5d62b5.ts.net/` (ver más abajo).

## HTTPS con Tailscale Serve y PWA

Tailscale está instalado en el PC (`desktop-lmacuop`, `100.111.81.8`) y `tailscale serve` publica el backend con certificado válido **solo dentro de la tailnet**:

```powershell
tailscale serve status                              # ver configuración
tailscale serve --bg http://127.0.0.1:8090          # (ya configurado) publicar en https://desktop-lmacuop.tail5d62b5.ts.net
tailscale serve --https=443 off                     # retirar
```

- La primera petición HTTPS tras arrancar puede tardar ~10 s mientras se obtiene el certificado; luego responde en milisegundos. El backend sigue escuchando en `http://127.0.0.1:8090`; Serve hace de proxy TLS.
- **En el móvil:** instala la app **Tailscale** (Play Store en Android / App Store en iPhone), inicia sesión con la **misma cuenta** (GitHub `jorgemantinan.github`) y activa la VPN. Después abre `https://desktop-lmacuop.tail5d62b5.ts.net/` en Chrome.
- Con HTTPS el navegador sí registra el **service worker** y permite **instalar la PWA** (Chrome → menú ⋮ → *Instalar app* / *Añadir a pantalla de inicio*), caché offline de la shell y **Web Push**.
- En `http://<IP-LAN>` (sin HTTPS) la app funciona online y se puede añadir a pantalla de inicio, pero no hay service worker ni push; los avisos solo saltan con la app abierta.
- Alternativa sin Tailscale: Caddy/nginx con un certificado de confianza en el móvil.

## Avisos (Fase 3)

- **Dentro de la app (PWA abierta):** el resumen incluye `local_minute`; la SPA programa un tick al cambio de minuto y, si un aviso dispara (diario o cada N minutos en su franja), muestra una alerta naranja arriba (`⏰ Título · Toca a las HH:MM`) con botón **Hecho**. `site/public/pwa.js` la convierte además en notificación del sistema (si se ha pulsado *Activar notificaciones del navegador* en Avisos), vibra y pita. Una alerta por aviso y día (clave `día:id:minuto`).
- **Push con la app cerrada (Web Push):** `rehab/push.blood` implementa VAPID (JWT ES256 con P-256 de `pkg/tls`), cifrado `aes128gcm` (RFC 8291: ECDH P-256 + HKDF-SHA256 + AES-128-GCM de `std.crypto`) y el envío HTTPS con `curl` del sistema. El planificador del servidor revisa cada 5 s los avisos que disparan y manda un push por suscripción (borra las caducadas 404/410; deduplica por `id:minuto` en `settings`). Claves VAPID y suscripciones viven en SQLite (`settings`, `push_subscriptions`, migración v2). `sw.js` tiene handlers `push` y `notificationclick`.
- **Activar push en el móvil (con la URL HTTPS):** Avisos → *Activar notificaciones del navegador* → *Activar push en este dispositivo* (acepta el permiso) → *Enviar push de prueba*. El servidor guarda la suscripción y enviará los avisos al minuto que toque aunque la app esté cerrada.
- **Cripto:** P-256/ECDSA de `pkg/tls` y `std.crypto` son Blood puro **sin auditar** (uso personal local). El TLS saliente lo hace `curl`; el TLS entrante lo pone Tailscale Serve (o Caddy/nginx).

## RAG con Bedrock (Fase 4)

Infraestructura creada en AWS (cuenta `499043705944`, región `eu-north-1`, perfil de AWS CLI `manti`):

| Recurso | Valor |
|---|---|
| Bucket S3 (documentos) | `rehab-rag-499043705944-eun1` · `guias/guia_actualizada_C6_hombro_mano_programador.pdf`, `notas/propuestas_de_chatgpt.txt` |
| Vector bucket S3 Vectors | `rehab-rag-vectors` · índice `rehab-rag-index` (float32, 1024 dimensiones, coseno) — **no OpenSearch** |
| Knowledge Base | `rehab-rag` · id **`63FNBAFUPI`** · data source `RTWLKEKNA2` (S3, chunking FIXED_SIZE 300 tokens / 20 % solape, ya ingerido: 2 docs) |
| Embeddings | `amazon.titan-embed-text-v2:0` (1024) |
| Generación | Amazon Nova Micro · `arn:aws:bedrock:eu-north-1:499043705944:inference-profile/eu.amazon.nova-micro-v1:0` (alternativa: `eu.amazon.nova-lite-v1:0`) |
| Rol IAM | `AmazonBedrockExecutionRoleForKB-rehab-rag` (S3 lectura, `bedrock:InvokeModel` del embedding, `s3vectors` sobre el índice) |

- **Backend en Blood:** `sigv4.blood` firma AWS Signature V4 en Blood puro (SHA-256/HMAC-SHA256 de `std.crypto`, sin FFI), incluidas cabeceras `x-amz-security-token`; `rag.blood` construye `POST /retrieveAndGenerate` y parsea respuesta + citas. Las credenciales temporales se leen en cada petición con `aws configure export-credentials --profile manti --format env` (nada de claves en disco del proyecto) y el POST HTTPS lo hace `curl` (TLS del sistema). Probado con vectores fijos y contra AWS real.
- **Pestaña Preguntar:** pregunta → respuesta de Nova Micro con lista de **citas** (documento + extracto). Endpoints: `POST /api/ask {question}` → `{answer, citations:[{source, excerpt}]}` y `GET /api/rag/status`. La plantilla de prompt (`RAG_PROMPT_TEMPLATE` en `rag.blood`) indica al modelo que los documentos son personales de un paciente: no debe generalizar sus síntomas ni atribuirlos a otra persona, y responde en texto plano; la SPA renderiza de forma segura `**negritas**` y listas con DOM (sin HTML crudo). Si se comparte la app con otra persona, no debe usarse la misma base documental.
- **Arranque:** la KB queda guardada en `settings` (`rag_kb_id`); al arrancar con `--rag-kb 63FNBAFUPI` (y opcionalmente `--rag-region`, `--rag-model`, `--aws-profile`) se persiste y ya no hace falta el flag. Si se borra `data/rehab.db`, volver a pasar `--rag-kb 63FNBAFUPI`.
- **Actualizar documentos:** subir el PDF a `s3://rehab-rag-499043705944-eun1/guias/` y lanzar `aws bedrock-agent start-ingestion-job --knowledge-base-id 63FNBAFUPI --data-source-id RTWLKEKNA2 --profile manti --region eu-north-1`.

## Caza de bugs en Blood (Fase 5)

- **Tracker en la app:** migración SQL v3 (`bugs`), lógica en `rehab/bugs.blood`, endpoints `GET/POST /api/bugs` y `POST /api/bugs/{status,issue,delete}`, y pestaña **Bugs** en la SPA (alta con título, área, estado, versión, pasos, esperado, obtenido, enlace al issue y nota; lista con estado editable, enlace y borrado).
- **Formato de candidato:** `blood --version` + pasos mínimos + esperado/obtenido; antes de abrir issue se busca si ya existe con `gh issue list --repo anomalyco/blood --state all --search "<clave>"` (los duplicados se guardan con estado `duplicado` para no repetirlos).
- **Primer barrido (Fase 4/5):** dos hallazgos reales ya estaban reportados upstream y se sembraron en la BD como `duplicado`: `blood build` en Windows con el `.exe` en marcha falla con `native link failed` y un `errno 13` a secas (**#4298**); un `test` cuyo título coincide con una función del mismo namespace da `duplicate_definition` (**#11952**).
- **Siguiente paso:** seguir cazando con mínimo reproducible; meta ~1 issue nuevo cada 2 semanas en `anomalyco/blood`. Los bugs de `blood-web` que no estén ya en `anomalyco/blood-web` se reportan allí.
- **Extra de la Fase 5:** `main.blood` crea el directorio de la BD con `std.path.parent_in(host_flavor, ...)` (rutas Windows con `\` o BD sin carpeta, p. ej. `--db "data\rehab.db"`).

## Seguridad y privacidad

- **GitHub:** el repositorio es público; no contiene credenciales AWS, tokens ni claves privadas (las credenciales AWS se leen en tiempo de ejecución con `aws configure export-credentials --profile manti`). `data/` (documentos personales, `data/rehab.db` con la clave privada VAPID y los datos de salud) sigue ignorado por git y nunca debe committearse. Los IDs de cuenta/recurso y el hostname de Tailscale que aparecen en esta documentación no dan acceso por sí solos (S3 es privado y Tailscale exige tu cuenta), pero no añadas nunca secretos reales al repo.
- **Servidor sin login de usuario:** está pensado para tu red personal. Con Tailscale Serve expone solo dentro de tu tailnet (`tailnet only`, no Funnel público); si no usas el acceso directo por LAN, arranca con `--host 127.0.0.1` para que solo escuche en loopback (Tailscale Serve ya proxya a `127.0.0.1:8090`). Cualquier dispositivo de tu LAN/tailnet que conozca la URL puede usar la API, así que no la publiques fuera de ahí.
- **Endurecimiento HTTP (Fase 5):** se valida la cabecera `Host` (solo `localhost`, IPs literales LAN/Tailscale y dominios `*.ts.net`) para frenar *DNS rebinding*, y todo `POST` a `/api/*` exige `Content-Type: application/json` (si no, `415 Unsupported Media Type`) para bloquear CSRF desde webs maliciosas o formularios. La SPA envía ya ese `Content-Type`.
- **XSS:** la SPA renderiza los textos del usuario (avisos, bugs, respuestas RAG) escapados con `v.text`; verificado en Chrome headless con títulos que contienen `<img onerror>`/`<script>`. El service worker no cachea `/api/*`.
- **Recomendado:** no uses `tailscale funnel` ni publiques el puerto 8090 en el router.

## Despliegue en Amplify Gen 3 (Fase 6)

El backend sigue en tu PC; Amplify solo sirve el estático (HTML/WASM/PWA).

- **App:** `rehabmanti` · región `eu-north-1` · entorno `production` · **https://rehabmanti.amplify.app/**
- Se usa **AWS Amplify Gen 3** (`aws amplifygen3`), que da el dominio `https://<app>.amplify.app` (igual que `mantienglish.amplify.app` en el otro proyecto). La configuración vive en `amplify.jsonc` (`name: rehabmanti`, `output_directory: site/dist-amplify`, `spa_fallback: /index.html`).
- Como la API vive en Tailscale, la SPA compilada para Amplify lleva `API_BASE=https://desktop-lmacuop.tail5d62b5.ts.net` y el servidor tiene guardado `cors_origin=https://rehabmanti.amplify.app` en `settings` (CORS + preflight `OPTIONS` 204).

```powershell
# Reconstruir y desplegar todo (build-amplify + aws amplifygen3 deploy --prebuilt):
powershell -ExecutionPolicy Bypass -File scripts\deploy-amplify.ps1
# Equivalente manual:
powershell -ExecutionPolicy Bypass -File scripts\build-amplify.ps1 -ApiBase https://desktop-lmacuop.tail5d62b5.ts.net
aws amplifygen3 deploy -e production --profile manti --prebuilt site/dist-amplify --app rehabmanti
# Arrancar el servidor con CORS para el origen de Amplify (queda persistido; no hace falta en cada arranque):
.\rehab\target\rehab-server.exe --port 8090 --cors-origin https://rehabmanti.amplify.app
```

- El estático de Amplify es público, pero **los datos no**: las llamadas a `/api/*` van a `desktop-lmacuop.tail5d62b5.ts.net`, que solo responde dentro de tu tailnet. El móvil necesita **Tailscale activo** (igual que con la PWA actual).
- **Permiso de red local de Chrome:** al abrir la web de Amplify, Chrome puede pedir permiso para acceder a dispositivos de la red local (o bloquear la primera petición con `Failed to fetch` / "Sin conexión con el servidor"). Si aparece el error, permite el acceso a la red local para `rehabmanti.amplify.app` en los ajustes del sitio y recarga. En Chrome headless se verificó desactivando el chequeo `LocalNetworkAccessChecks`; con el permiso concedido funciona igual en el navegador normal.
- El service worker/PWA de Amplify es otro origen: para instalarlo desde ahí hay que abrir la URL de Amplify y volver a activar push en ese dispositivo (la PWA actual de Tailscale sigue funcionando igual).
- `--cors-origin` envía `Access-Control-Allow-Origin` solo a ese origen exacto y responde `OPTIONS` (204) para el preflight; sin flag, CORS está desactivado (mismo origen). La validación de `Host` y el `Content-Type: application/json` siguen activos.
- `aws amplifygen3 deploy --prebuilt site/dist-amplify` sube el directorio ya construido; no usa el GitHub del repo ni build en la nube. `site/dist-amplify*` está ignorado en git (el zip es opcional para copias). El antiguo despliegue clásico (`*.amplifyapp.com`) se eliminó.

## API JSON (las mutaciones devuelven el resumen actualizado)

> Los `POST` a `/api/*` requieren `Content-Type: application/json` (415 si falta) y una cabecera `Host` permitida (400 si no). Ejemplo: `curl -H "Content-Type: application/json" -d '{"question":"..."}' .../api/ask`.

| Método y ruta | Cuerpo | Efecto |
|---|---|---|
| `GET /api/health` | — | `{"ok":true}` |
| `GET /api/overview` | — | `OverviewDto`: hoy, `local_minute`, sesión, catálogo, registros de hoy, síntomas, avisos, próximos y progreso de 14 días |
| `POST /api/session/start` | `{note}` | Abre (idempotente) la sesión de hoy |
| `POST /api/records` | `{session_id, exercise_slug, set_number, reps, hold_seconds, mobility_deg, pain_before, pain_after, note}` | Registra una serie |
| `POST /api/records/update` | `{id, exercise_slug, set_number, reps?, hold_seconds?, mobility_deg?, pain_before?, pain_after?, note?}` | Corrige una serie (conserva sesión y hora; 400 si el id no existe o duplica serie) |
| `POST /api/records/delete` | `{id}` | Borra una serie; 404 si no existe |
| `POST /api/session/finish` | `{session_id}` | Cierra la sesión de hoy |
| `POST /api/symptoms` | `{pain_level, pain_minutes, swelling, task, tingling, weakness, note}` | Anota un síntoma para la consulta |
| `POST /api/symptoms/update` | `{id, pain_level, pain_minutes?, swelling?, task?, tingling?, weakness?, note?}` | Corrige un síntoma (conserva la hora; 400 si el id no existe) |
| `POST /api/symptoms/delete` | `{id}` | Borra un síntoma; 404 si no existe |
| `POST /api/reminders` | `{title, kind, exercise_slug, daily_at_minute, every_minutes, window_from, window_to}` | Crea un aviso |
| `POST /api/reminders/toggle` | `{id, enabled}` | Activa/desactiva |
| `POST /api/reminders/delete` | `{id}` | Borra |
| `GET /api/push/config` | — | Clave pública VAPID, contacto y nº de suscripciones |
| `POST /api/push/subscribe` | `{endpoint, p256dh, auth}` | Guarda la suscripción Web Push del navegador (endpoint `https://`) |
| `POST /api/push/unsubscribe` | `{endpoint}` | Borra la suscripción |
| `POST /api/push/test` | — | Encola un push de prueba a todas las suscripciones |
| `GET /api/rag/status` | — | `{configured, knowledge_base_id, aws_region, model_arn}` |
| `POST /api/ask` | `{question}` | Respuesta RAG con citas: `{answer, citations:[{source, excerpt}]}` (400/502/503 con `{error}`) |
| `GET /api/bugs` | — | Lista del tracker: `{bugs:[{id, title, area, status, version, steps, expected, actual, issue_url, note, created_at}]}` |
| `POST /api/bugs` | `{title, area?, status?, version?, steps?, expected?, actual?, issue_url?, note?}` | Crea un candidato y devuelve la lista; 400 con `{error}` si falla la validación |
| `POST /api/bugs/status` | `{id, status}` | Cambia el estado (`idea`, `reproducido`, `enviado`, `aceptado`, `duplicado`, `descartado`) |
| `POST /api/bugs/issue` | `{id, issue_url}` | Fija el enlace al issue (https de GitHub); si estaba en `idea`/`reproducido` pasa a `enviado` |
| `POST /api/bugs/delete` | `{id}` | Borra un candidato |

## Tests y calidad

```powershell
blood check   # espacio de trabajo completo
blood lint    # 0 hallazgos
blood test    # 64 tests (dominio + property + API + HTTP + push/VAPID + SigV4/RAG + bugs + edición/borrado + SPA)
```

- Backend: SQLite en memoria (`sql.sqlite.Memory*`), reloj simulado (`Clock.Fixed`/`Clock.Test`), `TempDir` para estáticos. `push_tests.blood` comprueba el cifrado `aes128gcm` byte a byte contra un vector generado con Node.js, verifica el JWT VAPID con `tls.ecdsa_verify`, los helpers, `reminder_fires_at`/`due_reminders` y los endpoints `/api/push/*`.
- Frontend: tests nativos de la lógica de la SPA (JSON, formularios, reducer/notify, alertas al minuto, render de las pantallas, gráfica SVG, edición inline y borrado de series y síntomas). Verificado en Chrome headless contra una BD temporal: crear/editar/borrar serie y síntoma, con CSP por hash y COOP/COEP activos y sin errores de consola.
- **Corregir y borrar registros:** en «Registrar» y «Hoy» cada serie de hoy y cada síntoma muestra botones `Editar` (formulario inline con `Guardar cambios`/`Cancelar`) y `Borrar`; las mutaciones devuelven el resumen actualizado y recalculan el progreso. Las series se pueden corregir aunque la sesión ya esté cerrada.
- Fase 4: `sigv4_tests.blood` valida la firma contra dos vectores fijos (oráculo Node: GET IAM y POST Bedrock con token de sesión) y `rag_tests.blood` el parseo de respuestas con citas, el cuerpo de la petición y los endpoints. Además, verificado en vivo: `/api/ask` contra Bedrock real (respuesta + citas del PDF en ~3-4 s) y en Chrome headless pulsando la pestaña Preguntar.
- Fase 5: `bugs_tests.blood` cubre semilla, validaciones, CRUD y `/api/bugs`; `webapp/app_tests.blood` cubre el flujo completo de la pestaña Bugs. Verificado en Chrome headless (con BD temporal): alta de bug con HTML en el título sin XSS, limpieza del formulario tras guardar, cambio de estado, enlace al issue, borrado y limpieza de los campos de Registrar tras guardar una serie.
- Seguridad HTTP: `http_tests.blood` cubre `host_allowed` (DNS rebinding), `is_json_content_type`, `clean_cors_origin`, cabeceras de seguridad (XFO, CSP por hash sin `unsafe-inline`, COOP/COEP/CORP) y el rechazo 400/415 en `dispatch`; `webapp/app_tests.blood` prueba `api_url_with` con base vacía/con barra/sin barra. Verificado en vivo contra Tailscale (`Host *.ts.net` → 200), `Host: evil.example` → 400, POST `text/plain`/form → 415, preflight CORS con `--cors-origin` → 204 + `Access-Control-Allow-Origin`, y la SPA completa en Chrome headless.
- Fase 6 (desplegado en Amplify Gen 3): `aws amplifygen3 deploy -e production --profile manti --prebuilt site/dist-amplify --app rehabmanti` → **https://rehabmanti.amplify.app/** (deployment actual `ddt5tj74kt`, `SUCCEEDED`); WASM `application/wasm` 200 y CORS/preflight correctos para ese origen. Verificado en Chrome headless con el permiso de red local: la SPA de Amplify carga el resumen y responde una pregunta RAG con citas llamando a la API en Tailscale; `blood test` 64/64.
- Verificado además a mano: Chrome headless ejecutando la SPA real con alerta visible al minuto programado; sonda contra un mock HTTP en Node que descifró el push (`"Hola push desde Blood"`) y verificó el JWT; preflight contra `fcm.googleapis.com`; y servidor multiplexado respondiendo en ~5 ms con conexiones ociosas abiertas.

## DevSecOps (GitHub Actions)

- `.github/workflows/ci.yml`: Blood `0.0.28` en `ubuntu-24.04` desde el tarball oficial con SHA-256 fijado (sin `curl | sh`), `clang`/`lld`, `blood check`, `blood lint`, `blood test` (64 tests), builds WASM/sitio/servidor, verificación de hashes CSP y smoke test HTTP (salud 200, `Host` no permitido 400, POST sin JSON 415, `OPTIONS` sin CORS 405).
- `.github/workflows/security.yml`: Gitleaks (secretos), CodeQL (`javascript-typescript` y `actions`, ignorando `site/vendor`), Semgrep OSS en Docker (SARIF) con reglas propias para Blood (`.semgrep/blood-rules.yml`: prohíbe `std.Unsafe`, CORS comodín y claves privadas hardcodeadas), PSScriptAnalyzer, política SCA/SBOM de Blood, Dependency Review en PRs y Trivy fs (vulnerabilidades, secretos y misconfigs). Los SARIF van a Code Scanning con permisos mínimos.
- `.github/workflows/container.yml`: se ejecuta en cada push a `main` y en cada PR (es check obligatorio del ruleset). Construye el `Dockerfile` opcional (nginx unprivileged `1.30.9`, usuario `nginx`, puerto 8080, fijado por digest), arranca el contenedor para comprobar usuario y cabeceras (incluidas COOP/COEP/CORP y CSP por hash), escanea la imagen con Trivy (gate HIGH/CRITICAL con fix) y genera SBOM CycloneDX con Syft.
- `.github/workflows/dast.yml` (semanal y manual): servidor temporal con BD en `/tmp` y `--no-seed` (nunca `data/rehab.db`), aserciones HTTP y OWASP ZAP baseline en Docker con informes HTML/JSON como artefacto. El gate es 0 FAIL; los avisos que queden son informativos (aplicación moderna/caché) y quedan en el informe.
- `.github/dependabot.yml`: actualiza acciones y la imagen Docker semanalmente; las acciones están fijadas por SHA de commit. `SECURITY.md` indica cómo reportar en privado. `main` está protegida con un ruleset: exige PR y los checks de CI, Security y Container Security (sin bypass); el mantenimiento de digests, Blood y hashes CSP está en `docs/DEVSECOPS.md`.
- `.github/workflows/scorecard.yml`: OpenSSF Scorecard semanal y en cada push a `main` (publica el informe en Code Scanning y lo adjunta como artefacto), para medir Branch-Protection, dependencias, tokens y prácticas de la cadena de suministro.
- `.github/workflows/release.yml`: release por tag `v*` o manual (`workflow_dispatch`): construye el tar estático+servidor Linux y el SBOM, publica la imagen en GHCR con `docker/build-push-action`, genera atestaciones de procedencia (`actions/attest-build-provenance`), firmas keyless cosign `.sigstore.json` y crea un GitHub Release inmutable con notas de `CHANGELOG.md`. La release inicial es `v0.1.0`.
- **OpenSSF Best Practices (CII):** repositorio preparado con `.bestpractices.json` (propuestas para todos los criterios de Passing), `SECURITY.md`, `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md`, `CHANGELOG.md`, `docs/ARCHITECTURE.md` y `docs/CII_BEST_PRACTICES.md`; solo falta que el maintainer inicie sesión en `bestpractices.dev`, registre el repo y confirme las propuestas para obtener el badge.
- **SCA de Blood:** Dependabot, OSV y Trivy no entienden `package.lock`/`package.blood` (dependencias Git pinneadas). `scripts/check_blood_deps.py` valida URL `https`, commit/rev de 40 hex y hash `blake3`, y genera `sbom.blood.cdx.json` (CycloneDX 1.5). Es una política de fijado y trazabilidad, no un escáner de CVEs: si upstream publica un aviso, hay que revisar el commit fijado a mano.
- **Docker en el pipeline:** se usa para herramientas de seguridad (Semgrep y ZAP, imágenes oficiales fijadas por digest) y para construir/escanear la imagen opcional del estático. El backend real sigue siendo nativo (PC + Tailscale) y el hosting principal es Amplify: no hay contenedor de producción que escanear. Todas las acciones están fijadas por SHA de commit; al actualizar una imagen de herramienta hay que resolver su digest nuevo (Dependabot no actualiza los `docker run` embebidos en YAML).
- Cabeceras de seguridad: el servidor Blood y `docker/nginx.conf` envían `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options: DENY`, `Permissions-Policy`, `Cross-Origin-Opener-Policy: same-origin`, `Cross-Origin-Embedder-Policy: require-corp`, `Cross-Origin-Resource-Policy: same-origin` y CSP sin `unsafe-inline` (los dos bloques inline de blood-web van por hash SHA-256; `scripts/check_csp_hashes.py` lo verifica en CI; el WASM usa `wasm-unsafe-eval`; `frame-ancestors 'none'`/`form-action 'none'`). El `connect-src` de nginx incluye la URL Tailscale de la API.
- **Limitación de Amplify Gen 3:** el hosting estático prebuilt de Amplify no permite configurar cabeceras de respuesta personalizadas (`amplify.jsonc` solo tiene rutas/redirects/rewrites; `customHttp.yml` es de Amplify Hosting clásico). Comprobado con `curl -I` el 2026-12-31: `https://rehabmanti.amplify.app/` sirve HSTS y `X-Content-Type-Options: nosniff` por defecto, pero no XFO/CSP/Permissions-Policy/COOP/COEP/CORP. El endurecimiento completo aplica al servidor Blood (LAN/Tailscale) y a la imagen nginx opcional; si se quiere en el dominio público habría que poner un CloudFront propio delante o cambiar de hosting.

## Copias de seguridad de la base local

`data/rehab.db` guarda datos de salud, ajustes RAG/CORS y claves VAPID; `data/` está ignorado por git. `scripts/backup_db.py` usa la API de backup de SQLite, comprueba `PRAGMA integrity_check` antes de publicar la copia y la deja en un único `.db` autocontenido (`journal_mode=DELETE`, sin `-wal`/`-shm`).

> **Para el servidor antes de hacer backup o restore:** mientras `rehab-server` corre mantiene la BD bloqueada para conexiones externas. El script lo detecta en ~2 s y avisa («páralo con el icono Rehab»); no se queda colgado. Para backup: doble clic en el icono Rehab (para), ejecuta el backup, y vuelve a pulsar Rehab (arranca).

```powershell
# Crear copia en data/backups/rehab-AAAAMMDD-HHMMSS.db (con Rehab parado)
powershell -ExecutionPolicy Bypass -File scripts\backup-db.ps1 backup
# Verificar una copia (integridad + tablas esperadas + recuentos)
powershell -ExecutionPolicy Bypass -File scripts\backup-db.ps1 verify -File data\backups\rehab-AAAAMMDD-HHMMSS.db
# Restaurar: PARA primero el servidor de Rehab (icono Rehab) y confirma con -Force
powershell -ExecutionPolicy Bypass -File scripts\backup-db.ps1 restore -File data\backups\rehab-AAAAMMDD-HHMMSS.db -Force
```

La restauración hace antes un backup de seguridad del destino en `data/backups/pre-restore-*.db`, escribe de forma atómica y vuelve a verificar la integridad. Verificado en local con Rehab parado: backup real de `data/rehab.db` (un solo fichero), `verify`, `restore` a una ruta temporal sin dejar sidecars, `verify`, arranque del servidor con la BD restaurada, y fallo rápido y limpio si se intenta con el servidor en marcha.

**Backup automático diario (gratis, local):**

```powershell
# Crea la tarea "Rehab Backup" a las 03:00; para Rehab si está activo, copia, rota (30) y lo rearranca.
powershell -ExecutionPolicy Bypass -File scripts\install-backup-task.ps1 -Time 03:00 -Keep 30
# Opcional: copiar el último backup a una unidad USB/carpeta externa (sin cifrar; usa un medio cifrado)
powershell -ExecutionPolicy Bypass -File scripts\install-backup-task.ps1 -MirrorDir E:\RehabBackups
# Desinstalar la tarea
powershell -ExecutionPolicy Bypass -File scripts\install-backup-task.ps1 -Uninstall
```

El script `scripts\backup-auto.ps1` deja log en `data\backups\backup.log` y solo rearranca Rehab si estaba activo. Si el PC está apagado a esa hora, Windows la ejecuta cuando pueda (`StartWhenAvailable`).

## Notas

- Blood y blood-web son **pre-alpha**; versiones fijadas: Blood `0.0.28`, blood-web `3f1b2592` (`package.lock`), `sql`/`sql.sqlite`/`tls` de `v0.0.28`.
- RAG (Fase 4): la criptografía usada es Blood puro sin auditar (P-256 de `pkg/tls` para VAPID, HMAC/SHA-256/AES-GCM de `std.crypto` para Web Push y SigV4); el TLS sale por `curl`/Tailscale.
- **Coste estimado (precios de lista `eu-north-1`, dic-2026):** Nova Micro $0.038/M tokens de entrada y $0.152/M de salida; Titan Embed v2 $0.021/M de entrada; S3 Vectors ~$0.06/GB-mes y ~$2.60/M consultas; S3 ~$0.023/GB-mes. Con los 2 documentos actuales (3,2 MB, 9 vectores): almacenamiento e ingesta < $0.01/mes; cada pregunta (~1.5–2.5k tokens de entrada y 300–600 de salida) cuesta ~$0.00010–$0.00019, es decir **~$0.10–$0.20 por cada 1.000 preguntas** (150/mes ≈ $0.02; 900/mes ≈ $0.13; 3.000/mes ≈ $0.45). Sin preguntas el gasto es prácticamente $0 (no hay suelo fijo: nada de OpenSearch ni instancias). El resto de la app corre en el PC local + Tailscale (gratis) y FCM (gratis); Amplify Hosting para el estático, si se hace la Fase 6, sería $0 en plan Basic o ~$0–0.10/mes en uso personal. Los créditos AWS ($160) cubren de sobra muchos años a este ritmo.
- `site/vendor/blood-dom.min.js` es el runtime de blood-web (MIT, ver `site/vendor/blood-web.LICENSE.txt`).
- Esta app es una herramienta de registro personal: no sustituye valoración profesional.

## Icono de escritorio (activar / desactivar Rehab)

En el escritorio del usuario hay un acceso directo **Rehab** (`Rehab.lnk`, icono `site/public/icons/rehab.ico`). Doble clic:

- Si Rehab está parado: arranca `rehab-server.exe` en segundo plano (log en `data/rehab-server.log`), espera a que responda y abre `http://localhost:8090/` en el navegador.
- Si Rehab está corriendo: lo para.

Scripts: `scripts/rehab-toggle.ps1` (lógica; `-Quiet` sin ventanas para automatizar), `scripts/rehab-toggle.vbs` (lanzador sin consola) y `scripts/install-desktop-icon.ps1` (crea/actualiza el acceso directo; vuelve a ejecutarlo si mueves el repo de carpeta). Tailscale va como servicio de Windows y `tailscale serve` persiste, así que el movil solo necesita que Rehab esté activado.