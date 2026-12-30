This is a Blood workspace member (`package.blood` + `.blood` files).
Run `blood guide` for syntax/laws, `blood guide std` for typed stdlib signatures, and `blood guide list` for all topics.
Run `blood check`, `blood lint` and `blood test` after edits (all auto-sync disk).

## rehab (app personal de rehabilitación)

- `model.blood`: dominio puro (ejercicios, sesiones, series, síntomas, banderas rojas, avisos) e invariantes `validate_*`.
- `schema.blood`: migraciones SQL forward-only (`ensure_schema`): v1 núcleo, v2 push (settings + push_subscriptions), v3 tracker de bugs (`bugs`, con semilla de 2 duplicados upstream: `#4298` y `#11952`).
- `store.blood`: persistencia SQL (`needs { sql.Db }`), valida antes de escribir.
- `service.blood`: casos de uso con reloj + BD (`needs { sql.Db, std.sys.Clock }`).
- `api.blood`: DTOs JSON, `overview()`, semilla personal (`seed_from_json`) y router `/api/*` (`api_route`, que delega `/api/bugs*` en `bugs.blood` y las rutas RAG en `rag.blood`).
- `bugs.blood`: tracker de bugs de Blood/blood-web en la propia app (`GET/POST /api/bugs`, `POST /api/bugs/status|issue|delete`); estados `idea`, `reproducido`, `enviado`, `aceptado`, `duplicado`, `descartado`; áreas `compiler`, `std`, `web`, `install`, `other`; enlace al issue solo `https://github.com/...` y pasa a `enviado` si estaba en idea/reproducido. Antes de abrir issue nuevo, buscar duplicados con `gh issue list --repo anomalyco/blood --state all --search "..."`; formato: `blood --version` + pasos + esperado/obtenido. Los bugs de `blood-web` van a `anomalyco/blood-web`.
- `push.blood`: Web Push en Blood (VAPID ES256 con `pkg/tls`, cifrado aes128gcm RFC 8291 con `std.crypto`, envío HTTPS con `curl`, planificador `push_tick`/`due_reminders` y persistencia de suscripciones/claves).
- `sigv4.blood`: AWS Signature V4 en Blood puro (SHA-256/HMAC-SHA256), credenciales temporales vía `aws configure export-credentials --profile <perfil> --format env` y POST HTTPS con `curl` (`aws_https_call`).
- `rag.blood`: RAG Fase 4 sobre Bedrock Knowledge Base (S3 Vectors) + Nova Micro/Lite: `ask()`, `parse_rag_response()`, `build_rag_body()`, `rag_api_route()` (`POST /api/ask`, `GET /api/rag/status`). Config en `settings`: `rag_kb_id`, `rag_aws_region`, `rag_model_arn`, `rag_aws_profile` (defaults: eu-north-1, `eu.amazon.nova-micro-v1:0`, perfil `manti`).
- `http.blood`: servidor HTTP/1.1 mínimo sobre `std.sys.Net` (multiplexa conexiones sin bloquearse con preconnect ociosos ni peticiones a medias; estático de `site/dist` + `/api/*` + tick de push cada 5 s).
- `main.blood`: binario servidor (`rehab-server`): opciones (`--port --host --dist --db --seed --no-seed --vapid-subject --rag-kb --rag-region --rag-model --aws-profile`), migraciones, semilla, claves VAPID, ajustes RAG y bucle de escucha en LAN. El directorio de la BD se crea con `std.path.parent_in(host_flavor, ...)` (soporta `\` de Windows y rutas sin carpeta).
- Tests: `model_tests.blood` (unitarios + property-based con `verify`), `store_tests.blood`, `service_tests.blood`, `api_tests.blood`, `http_tests.blood`, `push_tests.blood` (vector RFC 8291, VAPID, `/api/push/*`), `sigv4_tests.blood` (2 vectores), `rag_tests.blood` (parseo con citas, endpoints) y `bugs_tests.blood` (semilla, validaciones, CRUD y API del tracker).
- `data/` (ignorado por git) es la fuente de verdad clínica: leerlo, nunca commitear su contenido. La semilla real está en `data/catalogo_inicial.json` (ignorada). La base local `data/rehab.db` guarda claves VAPID, suscripciones y ajustes RAG.
- Reglas: sin `std.Unsafe`; toda la lógica de dominio es pura; errores de dominio con `fail Error.Invalid { field, reason }`; la SPA (`webapp/`) habla solo con `/api/*` y repite los DTO en `webapp/model.blood` (mantener ambos lados sincronizados). Los documentos personales también están en S3 (`rehab-rag-499043705944-eun1`) para la Knowledge Base `63FNBAFUPI` (eu-north-1); nunca subirlos a git ni al repo.
