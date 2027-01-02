// Selector de idioma ES/EN para la SPA de Rehab (español por defecto).
// La app Blood se mantiene en español; esta capa traduce los textos visibles
// del DOM (nodos de texto, placeholders y aria-label) y recuerda la preferencia
// en localStorage. Es una mejora progresiva: sin JS la app sigue en español.
(() => {
  const KEY = "rehab_lang";
  const DEFAULT = "es";
  const DICT = {
    "Hoy": "Today",
    "Ejercicios": "Exercises",
    "Registrar": "Record",
    "Progreso": "Progress",
    "Avisos": "Reminders",
    "Preguntar": "Ask",
    "Bugs": "Bugs",
    "Secciones": "Sections",
    "Cerrar aviso": "Dismiss notice",
    "Rehab": "Rehab",
    "Cervical C6 · hombro · mano": "Cervical C6 · shoulder · hand",
    "Cargando...": "Loading...",
    "Cargando…": "Loading...",
    "Cargando candidatos…": "Loading candidates...",
    "Reintentar": "Retry",
    "Sesión de hoy": "Today's session",
    "Aún no has empezado la sesión de hoy.": "You haven't started today's session yet.",
    "Empezar sesión de hoy": "Start today's session",
    "Registrar serie": "Log a set",
    "Cerrar sesión": "Finish session",
    "Todavía no hay series en esta sesión.": "No sets logged in this session yet.",
    "Próximos avisos": "Upcoming reminders",
    "Sin avisos pendientes hoy.": "No reminders pending today.",
    "Gestionar avisos": "Manage reminders",
    "Resumen": "Summary",
    "días con sesión": "days with session",
    "series totales": "total sets",
    "días activos (14)": "active days (14)",
    "¿Cómo estás? Registro para la consulta": "How are you? Log for your appointment",
    "Anota el dolor, cuánto dura, la hinchazón, qué tarea lo provocó y si hay hormigueo o cambios de fuerza.": "Log the pain, how long it lasts, swelling, which task triggered it, and whether there is tingling or strength changes.",
    "Dolor (0-10)": "Pain (0-10)",
    "Dolor (0–10)": "Pain (0–10)",
    "Dolor antes (0-10)": "Pain before (0-10)",
    "Dolor antes (0–10)": "Pain before (0–10)",
    "Dolor después (0-10)": "Pain after (0-10)",
    "Dolor después (0–10)": "Pain after (0–10)",
    "Dolor medio (0-10)": "Average pain (0-10)",
    "Dolor medio (0–10)": "Average pain (0–10)",
    "Duró (min)": "Duration (min)",
    "Hinchazón del índice": "Index finger swelling",
    "Tarea": "Task",
    "sin dato": "no data",
    "igual": "same",
    "más": "more",
    "menos": "less",
    "descanso": "rest",
    "teclado": "keyboard",
    "ratón": "mouse",
    "otras": "other",
    "otras tareas": "other tasks",
    "Hormigueo": "Tingling",
    "Cambio de fuerza": "Strength change",
    "Nota": "Note",
    "opcional": "optional",
    "p. ej. tras 2 h de teclado": "e.g. after 2 h at the keyboard",
    "Guardar síntoma": "Save symptom",
    "Últimos síntomas": "Recent symptoms",
    "Cuándo pedir ayuda urgente": "When to seek urgent help",
    "Si el dedo se vuelve muy rojo o caliente, la hinchazón crece rápido, aparece fiebre o dolor intenso, debilidad nueva o progresiva, pérdida de destreza, problemas de equilibrio o marcha o pérdida de sensibilidad importante: no esperes a la cita programada.": "If your finger becomes very red or hot, swelling grows quickly, fever or severe pain appears, new or progressive weakness, loss of dexterity, balance or walking problems, or significant loss of sensation: do not wait for your scheduled appointment.",
    "Catálogo con la situación de cada ejercicio según tu guía. Solo los marcados como Permitido o Probar se pueden pautar.": "Catalogue with each exercise's status according to your guide. Only those marked Allowed or Trial can be prescribed.",
    "Registrar una serie": "Log a set",
    "No pautar hasta la valoración profesional.": "Do not prescribe until professional assessment.",
    "No hay ejercicios en el catálogo. Importa la semilla personal (--seed) en el servidor.": "No exercises in the catalogue. Import the personal seed (--seed) on the server.",
    "La sesión de hoy está cerrada. Mañana podrás abrir la siguiente.": "Today's session is closed. You can start the next one tomorrow.",
    "Primero empieza la sesión de hoy.": "First start today's session.",
    "Los campos numéricos vacíos cuentan como 0. El dolor va de 0 a 10.": "Empty numeric fields count as 0. Pain ranges from 0 to 10.",
    "Ejercicio": "Exercise",
    "Serie nº": "Set no.",
    "Repeticiones": "Reps",
    "Mantenido (s)": "Hold (s)",
    "Movilidad (°)": "Mobility (°)",
    "Movilidad (º)": "Mobility (º)",
    "Series de hoy": "Today's sets",
    "Editar serie": "Edit set",
    "Editar síntoma": "Edit symptom",
    "Editar": "Edit",
    "Borrar": "Delete",
    "Guardar cambios": "Save changes",
    "Cancelar": "Cancel",
    "Guardar serie": "Save set",
    "Actualizar": "Update",
    "Guardar candidato": "Save candidate",
    "Guardar aviso": "Save reminder",
    "Crear aviso": "Create reminder",
    "Hecho": "Done",
    "Activar": "Enable",
    "Desactivar": "Disable",
    "Últimos 14 días: series registradas por día y dolor medio después de cada serie.": "Last 14 days: sets logged per day and average pain after each set.",
    "Series por día": "Sets per day",
    "Series registradas en los últimos 14 días": "Sets logged in the last 14 days",
    "Dolor medio por día en los últimos 14 días": "Average pain per day in the last 14 days",
    "Cada punto es la media de dolor después de las series de ese día (escala 0–10).": "Each dot is the average pain after the sets of that day (0–10 scale).",
    "Recordatorios de pausas frecuentes o de ejercicios. La app muestra los que tocan hoy al abrirla.": "Reminders for frequent breaks or exercises. The app shows today's due reminders when opened.",
    "Tus avisos": "Your reminders",
    "Nuevo aviso": "New reminder",
    "Todavía no hay avisos.": "No reminders yet.",
    "Título": "Title",
    "Tipo": "Type",
    "Pausa": "Break",
    "Ejercicio": "Exercise",
    "Frecuencia": "Frequency",
    "Cada N minutos en una franja": "Every N minutes within a window",
    "Una vez al día": "Once a day",
    "Cada (min)": "Every (min)",
    "Desde (HH:MM)": "From (HH:MM)",
    "Hasta (HH:MM)": "Until (HH:MM)",
    "Hora (HH:MM)": "Time (HH:MM)",
    "p. ej. Pausa ergonómica": "e.g. Ergonomic break",
    "Push en el móvil (app cerrada)": "Push on mobile (app closed)",
    "Con HTTPS, el servidor puede enviarte el aviso aunque la app esté cerrada (VAPID + cifrado aes128gcm). En http://LAN el navegador no permite push ni service worker.": "With HTTPS, the server can send you reminders even when the app is closed (VAPID + aes128gcm encryption). On http://LAN the browser does not allow push or service workers.",
    "Con la app abierta, los avisos aparecen arriba y vibran. Si activas las notificaciones del navegador, también saltan como notificación del sistema.": "With the app open, reminders appear at the top and vibrate. If you enable browser notifications, they also show as system notifications.",
    "Notificaciones": "Notifications",
    "Activar notificaciones del navegador": "Enable browser notifications",
    "Enviar push de prueba": "Send test push",
    "Activar push en este dispositivo": "Enable push on this device",
    "Estado: sin permiso": "Status: no permission",
    "Estado: este navegador no soporta notificaciones": "Status: this browser does not support notifications",
    "Estado: notificaciones activadas V": "Status: notifications enabled V",
    "Estado: bloqueadas en el navegador (permiso denegado)": "Status: blocked in the browser (permission denied)",
    "Estado: sin permiso (pulsa el botón)": "Status: no permission (press the button)",
    "Push: comprobando…": "Push: checking...",
    "Push: comprobando.": "Push: checking...",
    "Push: este navegador o contexto no lo permite (necesita HTTPS)": "Push: this browser or context does not allow it (HTTPS required)",
    "Push: necesita HTTPS (en http://LAN solo avisos con la app abierta)": "Push: requires HTTPS (on http://LAN only in-app reminders)",
    "Push: service worker aún no registrado": "Push: service worker not registered yet",
    "Push: activado en este dispositivo V": "Push: enabled on this device V",
    "Push: desactivado (pulsa el botón)": "Push: disabled (press the button)",
    "Push: no disponible": "Push: not available",
    "Push: necesita HTTPS y un navegador compatible": "Push: requires HTTPS and a compatible browser",
    "Push: el servidor no tiene clave VAPID": "Push: server has no VAPID key",
    "Push: el servidor rechazó la suscripción": "Push: server rejected the subscription",
    "Push: prueba encolada (debería llegar en unos segundos)": "Push: test queued (it should arrive in a few seconds)",
    "Push: sin conexión con el servidor": "Push: no connection to the server",
    "Preguntar a tus documentos": "Ask your documents",
    "Respuestas con citas de tu guía y tus notas, vía Amazon Bedrock (Knowledge Base + Nova). Solo para consultar; no sustituye a tu profesional sanitario. Se basan en tus documentos personales: si compartes la app con otra persona, no uses esta base documental.": "Answers with citations from your guide and notes, via Amazon Bedrock (Knowledge Base + Nova). For reference only; it does not replace your healthcare professional. They are based on your personal documents: if you share the app with someone else, do not use this document base for them.",
    "Tu pregunta": "Your question",
    "p. ej. ¿Qué actividades provisionales puedo hacer sin provocar síntomas?": "e.g. What temporary activities can I do without triggering symptoms?",
    "Preguntar": "Ask",
    "Pensando…": "Thinking...",
    "Pensando.": "Thinking...",
    "Respuesta": "Answer",
    "Citas": "Citations",
    "Cazador de bugs de Blood": "Blood bug hunter",
    "Candidatos a issue en anomalyco/blood: versión, pasos, esperado y obtenido. Se guardan en la app; los duplicados conocidos no se reenvían.": "Issue candidates for anomalyco/blood: version, steps, expected and actual. Saved in the app; known duplicates are not resubmitted.",
    "Nuevo candidato": "New candidate",
    "Área": "Area",
    "Estado": "Status",
    "Versión de Blood": "Blood version",
    "blood --version (p. ej. 0.0.28)": "blood --version (e.g. 0.0.28)",
    "Pasos (mínimo reproducible)": "Steps (minimal reproduction)",
    "Esperado": "Expected",
    "Obtenido": "Actual",
    "Enlace al issue": "Issue link",
    "Enlace al issue (opcional)": "Issue link (optional)",
    "https://github.com/anomalyco/blood/issues/N": "https://github.com/anomalyco/blood/issues/N",
    "p. ej. ya existe #1234 (no duplicar)": "e.g. #1234 already exists (do not duplicate)",
    "p. ej. Windows: native link failed con el .exe en marcha": "e.g. Windows: native link failed with running .exe",
    "Todavía no hay candidatos.": "No candidates yet.",
    "Cargar candidatos": "Load candidates",
    "Idea": "Idea",
    "Reproducido": "Reproduced",
    "Enviado": "Submitted",
    "Aceptado": "Accepted",
    "Duplicado": "Duplicate",
    "Descartado": "Discarded",
    "Datos locales en tu PC (LAN). No sustituye valoración profesional.": "Local data on your PC (LAN). Does not replace professional assessment.",
    "Cervical": "Cervical",
    "Hombro": "Shoulder",
    "Mano": "Hand",
    "Core": "Core",
    "Piernas": "Legs",
    "General": "General",
    "Permitido": "Allowed",
    "Probar": "Trial",
    "Posponer": "Postpone",
    "Evitar": "Avoid",
    "Según tolerancia": "As tolerated",
    "serie": "set",
    "series": "sets",
    "Error desconocido.": "Unknown error.",
    "Respuesta del servidor ilegible.": "Unreadable server response.",
    "No hay serie en edición.": "No set is being edited.",
    "No hay síntoma en edición.": "No symptom is being edited.",
    "No hay sesión que cerrar.": "There is no session to finish.",
    "Registro inexistente.": "Record not found.",
    "Síntoma inexistente.": "Symptom not found.",
    "Empieza la sesión de hoy antes de registrar series.": "Start today's session before logging sets.",
    "Elige un ejercicio.": "Choose an exercise.",
    "Número de serie inválido.": "Invalid set number.",
    "La serie empieza en 1.": "Set numbering starts at 1.",
    "Repeticiones inválidas.": "Invalid reps.",
    "Segundos inválidos.": "Invalid seconds.",
    "Grados de movilidad inválidos.": "Invalid mobility degrees.",
    "Los grados de movilidad van de 0 a 180.": "Mobility degrees range from 0 to 180.",
    "Dolor antes inválido.": "Invalid pain before.",
    "Dolor después inválido.": "Invalid pain after.",
    "El dolor va de 0 a 10.": "Pain ranges from 0 to 10.",
    "Nivel de dolor inválido.": "Invalid pain level.",
    "Minutos inválidos.": "Invalid minutes.",
    "Cambio de hinchazón inválido.": "Invalid swelling change.",
    "Tarea inválida.": "Invalid task.",
    "Ponle un título al aviso.": "Give the reminder a title.",
    "Tipo de aviso inválido.": "Invalid reminder type.",
    "Elige el ejercicio del aviso.": "Choose the reminder exercise.",
    "Hora inválida: usa HH:MM (por ejemplo 10:00).": "Invalid time: use HH:MM (for example 10:00).",
    "Modo de aviso inválido.": "Invalid reminder mode.",
    "Minutos del intervalo inválidos.": "Invalid interval minutes.",
    "El intervalo va de 1 a 1440 minutos.": "Interval must be 1 to 1440 minutes.",
    "Hora de inicio inválida: usa HH:MM.": "Invalid start time: use HH:MM.",
    "Hora de fin inválida: usa HH:MM.": "Invalid end time: use HH:MM.",
    "La hora de fin debe ser posterior a la de inicio.": "End time must be after start time.",
    "Escribe un título para el candidato.": "Enter a title for the candidate.",
    "Escribe una pregunta.": "Enter a question.",
    "El enlace al issue debe empezar por https://github.com/.": "The issue link must start with https://github.com/.",
    "Aviso actualizado.": "Reminder updated.",
    "Aviso borrado.": "Reminder deleted.",
    "Aviso creado.": "Reminder created.",
    "Candidato borrado.": "Candidate deleted.",
    "Candidato guardado.": "Candidate saved.",
    "Enlace guardado.": "Link saved.",
    "Estado actualizado.": "Status updated.",
    "Serie actualizada.": "Set updated.",
    "Serie borrada.": "Set deleted.",
    "Serie registrada.": "Set logged.",
    "Sesión cerrada.": "Session finished.",
    "Sesión de hoy lista.": "Today's session ready.",
    "Síntoma actualizado.": "Symptom updated.",
    "Síntoma anotado.": "Symptom logged.",
    "Síntoma borrado.": "Symptom deleted.",
    "Rehab - cervical C6, hombro y mano": "Rehab - cervical C6, shoulder and hand",
    "No se puede conectar con el servidor de Rehab. Comprueba que Rehab esté arrancado en este PC y vuelve a intentarlo.": "Cannot reach the Rehab server. Check that Rehab is running on this PC and try again."
  };
  const TASK = { "descanso": "rest", "teclado": "keyboard", "ratón": "mouse", "otras tareas": "other tasks" };
  const STATUS = { "Permitido": "Allowed", "Probar": "Trial", "Posponer": "Postpone", "Evitar": "Avoid" };
  const AREA = { "Cervical": "Cervical", "Hombro": "Shoulder", "Mano": "Hand", "Core": "Core", "Piernas": "Legs", "General": "General" };
  const SUFFIX = [
    [" · hormigueo", " · tingling"],
    [" · fuerza", " · strength change"],
    [" · hinchazón =", " · swelling ="],
    [" · hinchazón ↑", " · swelling ↑"],
    [" · hinchazón ↓", " · swelling ↓"],
    [" · desactivado", " · disabled"],
    [" · ratón", " · mouse"],
    [" · teclado", " · keyboard"],
    [" · descanso", " · rest"],
    [" · otras tareas", " · other tasks"]
  ];
  const RULES = [
    [/^Abierta · (\d+) series registradas$/, (m) => `Open · ${m[1]} ${m[1] === "1" ? "set" : "sets"} logged`],
    [/^Cerrada ✓ · (\d+) series registradas$/, (m) => `Closed ✓ · ${m[1]} ${m[1] === "1" ? "set" : "sets"} logged`],
    [/^Candidatos \((\d+)\)$/, "Candidates ($1)"],
    [/^Error del servidor \((\d+)\)\.$/, "Server error ($1)."],
    [/^No se puede conectar con la API de Rehab \((.*)\)\. Activa Tailscale, permite el acceso a la red local en Chrome si abres la web desde Amplify, y vuelve a intentarlo\.$/, "Cannot reach the Rehab API ($1). Enable Tailscale, allow local network access in Chrome if you open the web from Amplify, and try again."],
    [/^Toca a las ([\d:]+)$/, "Due at $1"],
    [/^Cada (\d+) min de ([\d:]+) a ([\d:]+)$/, "Every $1 min from $2 to $3"],
    [/^Cada día a las ([\d:]+)$/, "Every day at $1"],
    [/^Dolor (\d+)\/10 · (\d+) min · (descanso|teclado|ratón|otras tareas)(.*)$/, (m) => `Pain ${m[1]}/10 · ${m[2]} min · ${TASK[m[3]]}${translateSuffix(m[4])}`],
    [/^(.*) · serie (\d+)$/, "$1 · set $2"],
    [/^(Cervical|Hombro|Mano|Core|Piernas|General) · (.+)$/, (m) => `${AREA[m[1]]} · ${translateDose(m[2])}`],
    [/^(.*) · (Permitido|Probar|Posponer|Evitar)$/, (m) => `${m[1]} · ${STATUS[m[2]]}`],
    [/^(.+) · dolor (\d+)→(\d+)(.*)$/, (m) => `${translateDose(m[1])} · pain ${m[2]}→${m[3]}${m[4]}`],
    [/^Issue: (.*)$/, "Issue: $1"],
    [/^Esperado: (.*)$/, "Expected: $1"],
    [/^Obtenido: (.*)$/, "Actual: $1"],
    [/^Pasos: (.*)$/, "Steps: $1"],
    [/^Push: error activando \((.*)\)$/, "Push: enable error ($1)"]
  ];

  function translateSuffix(s) {
    let out = s;
    for (const [from, to] of SUFFIX) out = out.split(from).join(to);
    return out;
  }

  function translateDose(s) {
    let out = DICT[s];
    if (out) return out;
    out = s.replace(/^(\d+) serie$/, "$1 set").replace(/^(\d+) series$/, "$1 sets");
    if (out !== s) return out;
    const parts = s.split(" · ");
    return parts.map((p) => {
      if (DICT[p]) return DICT[p];
      if (/^\d+ serie$/.test(p)) return p.replace(/^(\d+) serie$/, "$1 set");
      if (/^\d+ series$/.test(p)) return p.replace(/^(\d+) series$/, "$1 sets");
      return p;
    }).join(" · ");
  }

  function translateCore(core) {
    if (DICT[core] !== undefined) return DICT[core];
    for (const [re, rep] of RULES) {
      if (re.test(core)) {
        if (typeof rep === "function") return core.replace(re, (...args) => rep(args));
        return core.replace(re, rep);
      }
    }
    return translateSuffix(core);
  }

  function translateText(src) {
    if (typeof src !== "string" || src.trim() === "") return src;
    const m = src.match(/^(\s*)([\s\S]*?)(\s*)$/);
    if (!m) return src;
    const core = m[2];
    const out = translateCore(core);
    return out === core ? src : m[1] + out + m[3];
  }

  function currentLang() {
    try {
      const v = localStorage.getItem(KEY);
      return v === "en" ? "en" : DEFAULT;
    } catch (e) {
      return DEFAULT;
    }
  }

  let lang = currentLang();
  window.__rehabI18n = { translate: translateText, lang: () => lang };
  const originals = new WeakMap();
  let observer = null;
  let applying = false;

  function saveOriginal(node, value) {
    let rec = originals.get(node);
    if (!rec) {
      rec = {};
      originals.set(node, rec);
    }
    return rec;
  }

  function shouldSkip(el) {
    if (!el) return false;
    if (el.id === "rehab-lang-switch") return true;
    // pwa.js gestiona estos estados y los traduce con __rehabI18n; no tocarlos aquí.
    if (el.closest && el.closest("[data-rehab-notify-status],[data-rehab-push-status]")) return true;
    const tag = el.tagName;
    return tag === "SCRIPT" || tag === "STYLE" || tag === "NOSCRIPT";
  }

  function processText(node) {
    if (!node || !node.parentElement || shouldSkip(node.parentElement)) return;
    let rec = originals.get(node);
    if (!rec) {
      rec = { text: node.nodeValue };
      originals.set(node, rec);
    }
    const want = lang === "en" ? translateText(rec.text) : rec.text;
    if (node.nodeValue !== want) node.nodeValue = want;
  }

  function processAttr(el, attr) {
    if (!el || shouldSkip(el)) return;
    let rec = originals.get(el);
    if (!rec) {
      rec = { attrs: {} };
      originals.set(el, rec);
    }
    if (!rec.attrs) rec.attrs = {};
    if (rec.attrs[attr] === undefined) rec.attrs[attr] = el.getAttribute(attr);
    const orig = rec.attrs[attr];
    const want = lang === "en" ? translateText(orig) : orig;
    if (want !== null && el.getAttribute(attr) !== want) el.setAttribute(attr, want);
  }

  function walk(root) {
    if (!root) return;
    if (root.nodeType === 3) {
      processText(root);
      return;
    }
    if (root.nodeType !== 1 && root.nodeType !== 9) return;
    if (root.nodeType === 1 && shouldSkip(root)) return;
    if (root.nodeType === 1) {
      for (const attr of ["placeholder", "aria-label", "title", "alt"]) {
        if (root.hasAttribute(attr)) processAttr(root, attr);
      }
    }
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT, null);
    let n;
    while ((n = walker.nextNode())) {
      if (n.nodeType === 3) processText(n);
      else if (n.nodeType === 1 && !shouldSkip(n)) {
        for (const attr of ["placeholder", "aria-label", "title", "alt"]) {
          if (n.hasAttribute(attr)) processAttr(n, attr);
        }
      }
    }
  }

  function applyLanguage(root) {
    applying = true;
    try {
      document.documentElement.lang = lang;
      walk(root || document.body);
      updateSwitch();
      if (lang === "en") {
        const t = "Rehab - cervical C6, shoulder and hand";
        if (document.title !== t) document.title = t;
      } else if (document.title !== "Rehab - cervical C6, hombro y mano" && document.title === "Rehab - cervical C6, shoulder and hand") {
        document.title = "Rehab - cervical C6, hombro y mano";
      }
    } finally {
      applying = false;
      try { window.dispatchEvent(new CustomEvent("rehab-lang-change", { detail: lang })); } catch (e) {}
    }
  }

  function updateSwitch() {
    const el = document.getElementById("rehab-lang-switch");
    if (!el) return;
    el.querySelectorAll("button[data-lang]").forEach((b) => {
      const on = b.getAttribute("data-lang") === lang;
      b.classList.toggle("is-active", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });
  }

  function ensureSwitch() {
    if (!document.body) return;
    let el = document.getElementById("rehab-lang-switch");
    if (!el) {
      el = document.createElement("div");
      el.id = "rehab-lang-switch";
      el.className = "lang-switch";
      el.setAttribute("role", "group");
      el.setAttribute("aria-label", "Idioma / Language");
      for (const code of ["es", "en"]) {
        const b = document.createElement("button");
        b.type = "button";
        b.setAttribute("data-lang", code);
        b.textContent = code.toUpperCase();
        b.addEventListener("click", () => {
          lang = code;
          try { localStorage.setItem(KEY, lang); } catch (e) {}
          applyLanguage();
        });
        el.appendChild(b);
      }
      document.body.appendChild(el);
    }
    updateSwitch();
  }

  function start() {
    ensureSwitch();
    applyLanguage();
    if (observer) observer.disconnect();
    observer = new MutationObserver((mutations) => {
      if (applying) return;
      for (const m of mutations) {
        if (m.type === "characterData") {
          // Un cambio hecho por la app (no por nosotros): actualizar el original.
          const node = m.target;
          if (node && node.parentElement && !shouldSkip(node.parentElement)) {
            const rec = originals.get(node);
            if (rec && node.nodeValue !== rec.text && node.nodeValue !== translateText(rec.text)) {
              rec.text = node.nodeValue;
            }
            processText(node);
          }
        } else if (m.type === "attributes") {
          const el = m.target;
          if (el && !shouldSkip(el)) {
            const rec = originals.get(el);
            const attr = m.attributeName;
            if (attr) {
              if (rec && rec.attrs && rec.attrs[attr] !== undefined) {
                const cur = el.getAttribute(attr);
                if (cur !== rec.attrs[attr] && cur !== translateText(rec.attrs[attr])) rec.attrs[attr] = cur;
              }
              processAttr(el, attr);
            }
          }
        } else if (m.type === "childList") {
          for (const n of m.addedNodes) {
            if (n.nodeType === 3) processText(n);
            else if (n.nodeType === 1 && n.id !== "rehab-lang-switch") walk(n);
          }
        }
      }
      updateSwitch();
    });
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: ["placeholder", "aria-label", "title", "alt"]
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", start, { once: true });
  } else {
    start();
  }
})();
