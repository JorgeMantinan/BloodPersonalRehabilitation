# PLAN — BloodPersonalRehabilitation

App personal de rehabilitación de brazo, escrita **100% en Blood**, como vía de aprendizaje
del lenguaje y como cantera de issues para `anomalyco/blood`.

## Objetivos

1. **App propia**: ejercicios diarios, series/repeticiones, registro de resultados, avisos de horario, consultas RAG sobre documentos (PDFs de ejercicios/informes).
2. **Practicar Blood** a fondo: efectos `needs`/`provide`, property-based testing, web framework → WASM.
3. **Cazar fallos** para los desarrolladores de Blood: mínimo reproducible + issue en GitHub (no aceptan PRs, sí issues).

## Arquitectura final

```
Móvil (PWA en tu mano)              PC local
┌──────────────────────┐          ┌─────────────────────────────────┐
│ UI: HTML + islands   │◄─ LAN ──►│ Backend Blood (binario nativo)  │
│ compiladas a WASM    │          │  · servidor HTTP (std)          │
│ (Blood web framework)│          │  · lógica de ejercicios         │
└──────────────────────┘          │  · SQL (lib std)                │
                                  │  · RAG → Bedrock (HTTP + SigV4) │
                                  └─────────────────────────────────┘
   Después: build estático (HTML+WASM) → Amplify Hosting
```

## Fases

### Fase 0 — Aterrizaje en Windows · medio día · modelo flash
- Toolchain: Clang 16+, lld-link, VS C++ Build Tools, Windows SDK (Windows es experimental en Blood).
- Instalar Blood, `blood new rehab`, clonar `anomalyco/blood` y cargar su skill versionada.
- Ciclo en verde: `blood check` → `blood test` → `blood run`.
- **✅ Criterio:** hola mundo + tests en verde. **⚠️ Plan B:** WSL2 si la toolchain falla.

### Fase 1 — Núcleo de dominio en Blood puro · 1–2 semanas · flash + medio puntual
- Modelo de datos: ejercicios (nombre, series, repeticiones, rango de movilidad), sesiones diarias, registros, avisos.
- Persistencia con la librería SQL de Blood.
- Efectos `needs`/`provide`: reloj y BD simulados en tests.
- Property-based testing de invariantes (+ `verify`/model checking opcional).
- **✅ Criterio:** `blood test` en verde, cero `std.Unsafe`.

### Fase 2 — Web framework + PWA móvil · 1–2 semanas · flash
- Pantallas: dashboard de hoy, lista de ejercicios, formulario de registro, gráfica de progreso, avisos.
- Islands → WASM; servidor estático propio con HTTP de std (el framework no trae servidor) sirviendo en LAN.
- PWA: manifest + service worker → instalable en el móvil.
- **✅ Criterio:** registrar una sesión completa desde el móvil.
- **🚪 Puerta #1:** si el framework no da estabilidad → plan B único: frontend en React (a Amplify), backend igual en Blood.

### Fase 3 — Avisos/recordatorios · 2–3 días · flash
- MVP: avisos dentro de la app (PWA abierta).
- Web Push: service worker + servidor push VAPID en el backend de Blood; TLS frontado con Caddy/nginx (la cripto de Blood no está auditada).
- **✅ Criterio:** aviso recibido a la hora fijada.

### Fase 4 — RAG con créditos AWS · 3–5 días · modelo medio puntual
- S3 con PDFs → **Bedrock Knowledge Base + S3 Vectors** (NUNCA OpenSearch Serverless: coste fijo) → Nova Micro/Lite.
- Backend en Blood: HTTP + firma **SigV4** implementada en Blood (uso local; advertencia cripto no auditada).
- **✅ Criterio:** pregunta sobre un PDF → respuesta con citas. **💰 Coste:** $1–5/mes de los $160 de créditos.

### Fase 5 — Caza de bugs · paralelo · flash
- Cada error de compilación confuso / rareza del checker / bug del web framework → mínimo reproducible + issue en `anomalyco/blood`.
- Formato: `blood --version` + pasos + esperado/obtenido.
- Meta: 1 issue válido cada 2 semanas. Tracker llevado en la propia app.

### Fase 6 — Subir a Amplify · medio día · cuando se diga
- Build estático (HTML+WASM) → Amplify Hosting (sirve estáticos).

## Presupuesto (OpenCode Go $10/mes)

| Fase | Modelo | Uso estimado | % mesada |
|---|---|---|---|
| 0 — Aterrizaje | flash | $1–2 | ~2% |
| 1 — Núcleo | flash + medio puntual | $5–12 | ~10% |
| 2 — UI/PWA | flash | $5–12 | ~10% |
| 3 — Avisos | flash | $1–3 | ~3% |
| 4 — RAG/SigV4 | medio puntual | $3–8 | ~5% |
| 5 — Issues | flash | $2–5 | ~5% |
| **Total mes 1** | | **$17–42** | **~20–45%** |

## Documentos de entrada (`data/`)

- `data/` contiene los documentos reales del usuario: **guía de ejercicios cervicales
  (C6, hombro, mano)** en PDF + `propuestas_de_chatgpt.txt`.
- `data/` está en `.gitignore`: el agente puede **leer** los archivos pero **nunca
  commitearlos ni subirlos**. Los buscadores (glob/grep) lo omiten por lo que hay que
  referenciarlo explícitamente.
- **Fuente de verdad para la Fase 1** (modelo de datos: ejercicios, series, rangos).
- Al leer el PDF: si no es legible directamente, extraer el texto con una herramienta y
  guardarlo en `data/txt/` (también ignorado por git).
- Si algún día se necesita un archivo como fixture de test, se copia fuera de `data/`
  a mano y se revisa antes de commitear.

## Modelo de trabajo: SEMIAUTOMÁTICO

- Config en `opencode.jsonc`: principal **flash** (`opencode-go/deepseek-v4.1-flash`),
  refuerzo **architect** (`glm-5.3`), emergencias **debugger** (`kimi-k3.1-pro`),
  revisión **reviewer** (`glm-5.3`, solo lectura). `question: allow` → el agente pregunta dudas.
- Un prompt por fase con criterio de aceptación explícito. Checkpoint de ~10 min al final
  de cada fase: `git diff` + tests + issues encontrados.
- Regla de los 3 intentos: error de Blood que no cae en 3 intentos → subir de modelo.
- Git profesional: trunk `main`, ramas `fase/N-...`, commits convencionales.

## Riesgos conocidos

- Blood pre-alfa: sin compatibilidad hasta 1.0; sintaxis puede cambiar (hay `blood rewrite --to <version>`).
- Windows experimental → plan B WSL2.
- Web framework experimental (sin servidor ni hot reload) → puerta de decisión en Fase 2.
- Cripto/TLS de Blood no auditada → solo uso local; TLS frontado con Caddy.
