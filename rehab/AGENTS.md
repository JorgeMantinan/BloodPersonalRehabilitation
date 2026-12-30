This is a Blood package (`package.blood` + `.blood` files).
Run `blood guide` for syntax/laws, `blood guide std` for typed stdlib signatures, and `blood guide list` for all topics.
Run `blood check`, `blood lint` and `blood test` after edits (all auto-sync disk).

## rehab (app personal de rehabilitación)

- `model.blood`: dominio puro (ejercicios, sesiones, series, síntomas, banderas rojas, avisos) e invariantes `validate_*`.
- `schema.blood`: migraciones SQL forward-only (`ensure_schema`).
- `store.blood`: persistencia SQL (`needs { sql.Db }`), valida antes de escribir.
- `service.blood`: casos de uso con reloj + BD (`needs { sql.Db, std.sys.Clock }`).
- Tests: `model_tests.blood` (unitarios + property-based con `verify`), `store_tests.blood` y `service_tests.blood` (SQLite en memoria, `Clock.Fixed`/`Clock.Test`, sin tocar disco).
- `data/` (ignorado por git) es la fuente de verdad clínica: leerlo, nunca commitear su contenido. La semilla real está en `data/catalogo_inicial.json` (ignorada).
- Reglas: sin `std.Unsafe`; toda la lógica de dominio es pura; errores de dominio con `fail Error.Invalid { field, reason }`.
