This is a Blood workspace member (`package.blood` + `.blood` files).
Run `blood guide` for syntax/laws, `blood guide std` for typed stdlib signatures, and `blood guide list` for all topics.
Run `blood check`, `blood lint` and `blood test` after edits (all auto-sync disk).

## rehab (app personal de rehabilitación)

- `model.blood`: dominio puro (ejercicios, sesiones, series, síntomas, banderas rojas, avisos) e invariantes `validate_*`.
- `schema.blood`: migraciones SQL forward-only (`ensure_schema`).
- `store.blood`: persistencia SQL (`needs { sql.Db }`), valida antes de escribir.
- `service.blood`: casos de uso con reloj + BD (`needs { sql.Db, std.sys.Clock }`).
- `api.blood`: DTOs JSON, `overview()`, semilla personal (`seed_from_json`) y router `/api/*` (`api_route`).
- `push.blood`: Web Push en Blood (VAPID ES256 con `pkg/tls`, cifrado aes128gcm RFC 8291 con `std.crypto`, envío HTTPS con `curl`, planificador `push_tick`/`due_reminders` y persistencia de suscripciones/claves).
- `http.blood`: servidor HTTP/1.1 mínimo sobre `std.sys.Net` (bucle no bloqueante; estático de `site/dist` + `/api/*` + tick de push cada 5 s).
- `main.blood`: binario servidor (`rehab-server`): opciones, migraciones, semilla y bucle de escucha en LAN.
- Tests: `model_tests.blood` (unitarios + property-based con `verify`), `store_tests.blood`, `service_tests.blood`, `api_tests.blood`, `http_tests.blood` y `push_tests.blood` (vector RFC 8291, VAPID, `/api/push/*`; SQLite en memoria, `Clock.Fixed`/`Clock.Test`, `TempDir`).
- `data/` (ignorado por git) es la fuente de verdad clínica: leerlo, nunca commitear su contenido. La semilla real está en `data/catalogo_inicial.json` (ignorada).
- Reglas: sin `std.Unsafe`; toda la lógica de dominio es pura; errores de dominio con `fail Error.Invalid { field, reason }`; la SPA (`webapp/`) habla solo con `/api/*` y repite los DTO en `webapp/model.blood` (mantener ambos lados sincronizados).
