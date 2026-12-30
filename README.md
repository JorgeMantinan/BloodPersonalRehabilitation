# BloodPersonalRehabilitation

App personal de rehabilitación (cervical C6, hombro y mano) escrita **100% en Blood**.
Plan y fases en [`PLAN.md`](PLAN.md).

- **Fase 0** — aterrizaje en Windows (toolchain + Blood 0.0.28): ✅
- **Fase 1** — núcleo de dominio + SQLite + property-based tests: ✅
- **Fase 2** — web framework (islands → WASM) + PWA + servidor HTTP en LAN: ✅
- **Fase 3** — avisos: alertas dentro de la app + Web Push VAPID en el backend: ✅ (push en el móvil requiere HTTPS delante, p. ej. Caddy)

## Estructura

| Carpeta | Qué es |
|---|---|
| `rehab/` | Paquete Blood del backend: dominio (`model.blood`), esquema SQL (`schema.blood`), persistencia (`store.blood`), casos de uso (`service.blood`), API JSON (`api.blood`), Web Push/VAPID (`push.blood`), servidor HTTP sobre `std.sys.Net` (`http.blood`, `main.blood`). |
| `webapp/` | SPA/isla en Blood puro que compila a `wasm32-unknown-unknown` sin imports con [blood-web](https://github.com/anomalyco/blood-web) (fijado por `rev` en `package.lock`). Pantallas: Hoy, Ejercicios, Registrar, Progreso y Avisos. |
| `site/` | Constructor del sitio estático + PWA (`web_build.Site`): `dist/` con `index.html`, CSS, WASM, runtime JS, manifest, service worker e iconos. |
| `data/` | **Ignorado por git.** Documentos personales (`guia_actualizada_C6_hombro_mano_programador.pdf`, `propuestas_de_chatgpt.txt`, texto extraído en `data/txt/`), semilla `data/catalogo_inicial.json` y base SQLite `data/rehab.db`. Nunca se sube al repo. |
| `scripts/build-web.ps1` | Compila todo (check + lint + test + WASM + sitio + servidor). |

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

## Arrancar el servidor

Desde la raíz del repo:

```powershell
.\rehab\target\rehab-server.exe --port 8090
```

Opciones: `--port N` (8090), `--host IP` (`0.0.0.0` = toda la LAN), `--dist DIR` (`site/dist`), `--db RUTA` (`data/rehab.db`), `--seed RUTA` (`data/catalogo_inicial.json`), `--no-seed`, `--vapid-subject` (`mailto:rehab@localhost`), `--help`. Si reconstruyes, para antes el servidor (Windows bloquea el `.exe` en marcha; `scripts\build-web.ps1` lo para solo si estaba corriendo).

Al arrancar crea/migra `data/rehab.db` e importa la semilla personal (12 ejercicios + aviso de pausa cada 30 min). Muestra las URLs:

- `http://127.0.0.1:8090/` en el PC.
- `http://<IP-LAN>:8090/` en el móvil (misma WiFi). En Chrome del móvil: menú → **Añadir a pantalla de inicio**.

> **PWA y HTTPS:** el service worker solo se registra en contextos seguros (`https://` o `http://localhost`). En `http://<IP-LAN>` la app funciona igual (online) y se puede añadir a pantalla de inicio, pero el modo offline/instalación completa de PWA queda para cuando se ponga TLS delante (Caddy/nginx, Fase 3).

## API JSON (todo devuelve el resumen actualizado)

| Método y ruta | Cuerpo | Efecto |
|---|---|---|
| `GET /api/health` | — | `{"ok":true}` |
| `GET /api/overview` | — | `OverviewDto`: hoy, sesión, catálogo, registros de hoy, síntomas, avisos, próximos y progreso de 14 días |
| `POST /api/session/start` | `{note}` | Abre (idempotente) la sesión de hoy |
| `POST /api/records` | `{session_id, exercise_slug, set_number, reps, hold_seconds, mobility_deg, pain_before, pain_after, note}` | Registra una serie |
| `POST /api/session/finish` | `{session_id}` | Cierra la sesión de hoy |
| `POST /api/symptoms` | `{pain_level, pain_minutes, swelling, task, tingling, weakness, note}` | Anota un síntoma para la consulta |
| `POST /api/reminders` | `{title, kind, exercise_slug, daily_at_minute, every_minutes, window_from, window_to}` | Crea un aviso |
| `POST /api/reminders/toggle` | `{id, enabled}` | Activa/desactiva |
| `POST /api/reminders/delete` | `{id}` | Borra |
| `GET /api/push/config` | — | Clave pública VAPID, contacto y nº de suscripciones |
| `POST /api/push/subscribe` | `{endpoint, p256dh, auth}` | Guarda la suscripción Web Push del navegador (endpoint `https://`) |
| `POST /api/push/unsubscribe` | `{endpoint}` | Borra la suscripción |
| `POST /api/push/test` | — | Encola un push de prueba a todas las suscripciones |

## Tests y calidad

```powershell
blood check   # espacio de trabajo completo
blood lint    # 0 hallazgos
blood test    # 37 tests (dominio + property-based + API + HTTP + SPA)
```

- Backend: SQLite en memoria (`sql.sqlite.Memory*`), reloj simulado (`Clock.Fixed`/`Clock.Test`), `TempDir` para estáticos. `push_tests.blood` comprueba el cifrado `aes128gcm` byte a byte contra un vector generado con Node.js, verifica el JWT VAPID con `tls.ecdsa_verify`, los helpers y los endpoints `/api/push/*`.
- Frontend: tests nativos de la lógica de la SPA (JSON, formularios, reducer/notify, render de las 5 pantallas, gráfica SVG).

## Notas

- Blood y blood-web son **pre-alpha**; versiones fijadas: Blood `0.0.28`, blood-web `3f1b2592` (`package.lock`), `sql`/`sql.sqlite` de `v0.0.28`.
- `site/vendor/blood-dom.min.js` es el runtime de blood-web (MIT, ver `site/vendor/blood-web.LICENSE.txt`).
- Esta app es una herramienta de registro personal: no sustituye valoración profesional.
