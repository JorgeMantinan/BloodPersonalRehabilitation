// Service worker + puente de notificaciones para la SPA de Rehab.
// La app (WASM) pinta las alertas como [data-rehab-alert]; este script las
// convierte en notificación del sistema (si hay permiso), vibración y pitido.
const SW = "serviceWorker" in navigator;

function trText(text) {
  return window.__rehabI18n && typeof window.__rehabI18n.translate === "function"
    ? window.__rehabI18n.translate(text)
    : text;
}

if (SW) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/sw.js").catch(() => {
      // En http:// sobre LAN el navegador no permite SW; la app sigue funcionando.
    });
  });
}

function setNotifyStatus(text) {
  const out = trText(text);
  document.querySelectorAll("[data-rehab-notify-status]").forEach((el) => {
    // Sin la guarda, escribir textContent dispara otra vez el MutationObserver
    // y la pestaña Avisos entra en un bucle infinito que congela la app.
    if (el.textContent !== out) el.textContent = out;
  });
}

function refreshNotifyStatus() {
  if (!("Notification" in window)) {
    setNotifyStatus("Estado: este navegador no soporta notificaciones");
    return;
  }
  const p = Notification.permission;
  if (p === "granted") {
    setNotifyStatus("Estado: notificaciones activadas ✓");
  } else if (p === "denied") {
    setNotifyStatus("Estado: bloqueadas en el navegador (permiso denegado)");
  } else {
    setNotifyStatus("Estado: sin permiso (pulsa el botón)");
  }
}

async function requestNotifyPermission() {
  if (!("Notification" in window)) {
    setNotifyStatus("Estado: este navegador no soporta notificaciones");
    return;
  }
  try {
    await Notification.requestPermission();
  } catch (e) {}
  refreshNotifyStatus();
}

document.addEventListener("click", (event) => {
  if (!event.target || !event.target.closest) return;
  if (event.target.closest("[data-rehab-enable-notify]")) requestNotifyPermission();
  if (event.target.closest("[data-rehab-enable-push]")) enablePush();
  if (event.target.closest("[data-rehab-push-test]")) sendPushTest();
});

const seenAlerts = new Set();

function vibrate() {
  try {
    if (navigator.vibrate) navigator.vibrate([200, 100, 200]);
  } catch (e) {}
}

function beep() {
  try {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    const ctx = new Ctx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.value = 880;
    gain.gain.value = 0.08;
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    setTimeout(() => {
      try {
        osc.stop();
        ctx.close();
      } catch (e) {}
    }, 350);
  } catch (e) {}
}

async function showSystemNotification(key, title) {
  const opts = {
    body: "Es la hora de tu aviso.",
    tag: key,
    icon: "/icons/icon-192.png",
    badge: "/icons/icon-192.png",
    vibrate: [200, 100, 200],
    requireInteraction: true,
    data: { url: "/" },
  };
  try {
    if (SW) {
      const reg = await navigator.serviceWorker.getRegistration();
      if (reg && reg.showNotification) {
        await reg.showNotification("Rehab: " + title, opts);
        return;
      }
    }
  } catch (e) {}
  try {
    if ("Notification" in window && Notification.permission === "granted") {
      new Notification("Rehab: " + title, opts);
    }
  } catch (e) {}
}

function scanAlerts() {
  document.querySelectorAll("[data-rehab-alert]").forEach((el) => {
    const key = el.getAttribute("data-rehab-alert");
    if (!key || seenAlerts.has(key)) return;
    seenAlerts.add(key);
    const title = el.getAttribute("data-rehab-alert-title") || "Aviso";
    vibrate();
    beep();
    if ("Notification" in window && Notification.permission === "granted") {
      showSystemNotification(key, title);
    }
  });
}


// --- Web Push (app cerrada; requiere HTTPS + service worker) ---
let pushState = "Push: comprobando…";

function setPushStatus(text) {
  pushState = text;
  const out = trText(text);
  document.querySelectorAll("[data-rehab-push-status]").forEach((el) => {
    if (el.textContent !== out) el.textContent = out;
  });
}

function applyPushStatus() {
  const out = trText(pushState);
  document.querySelectorAll("[data-rehab-push-status]").forEach((el) => {
    if (el.textContent !== out) el.textContent = out;
  });
}

function urlBase64ToUint8Array(base64String) {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const raw = atob(base64);
  const out = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
  return out;
}

async function refreshPushStatus() {
  if (!("serviceWorker" in navigator) || !("PushManager" in window)) {
    setPushStatus("Push: este navegador o contexto no lo permite (necesita HTTPS)");
    return;
  }
  if (!window.isSecureContext) {
    setPushStatus("Push: necesita HTTPS (en http://LAN solo avisos con la app abierta)");
    return;
  }
  try {
    const reg = await navigator.serviceWorker.getRegistration();
    if (!reg) {
      setPushStatus("Push: service worker aún no registrado");
      return;
    }
    const sub = await reg.pushManager.getSubscription();
    setPushStatus(sub ? "Push: activado en este dispositivo ✓" : "Push: desactivado (pulsa el botón)");
  } catch (e) {
    setPushStatus("Push: no disponible");
  }
}

async function enablePush() {
  if (!("serviceWorker" in navigator) || !("PushManager" in window) || !window.isSecureContext) {
    setPushStatus("Push: necesita HTTPS y un navegador compatible");
    return;
  }
  try {
    const reg = await navigator.serviceWorker.ready;
    let sub = await reg.pushManager.getSubscription();
    if (!sub) {
      const cfgRes = await fetch("/api/push/config");
      const cfg = await cfgRes.json();
      if (!cfg.public_key) {
        setPushStatus("Push: el servidor no tiene clave VAPID");
        return;
      }
      sub = await reg.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(cfg.public_key),
      });
    }
    const j = sub.toJSON();
    const res = await fetch("/api/push/subscribe", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ endpoint: j.endpoint, p256dh: j.keys.p256dh, auth: j.keys.auth }),
    });
    if (!res.ok) {
      setPushStatus("Push: el servidor rechazó la suscripción");
      return;
    }
    setPushStatus("Push: activado en este dispositivo ✓");
    refreshNotifyStatus();
  } catch (e) {
    setPushStatus("Push: error activando (" + (e && e.message ? e.message : e) + ")");
  }
}

async function sendPushTest() {
  try {
    const res = await fetch("/api/push/test", { method: "POST" });
    if (res.ok) {
      setPushStatus("Push: prueba encolada (debería llegar en unos segundos)");
    } else {
      const j = await res.json().catch(() => ({}));
      setPushStatus("Push: " + (j.error || "no se pudo enviar la prueba"));
    }
  } catch (e) {
    setPushStatus("Push: sin conexión con el servidor");
  }
}
const observer = new MutationObserver(() => {
  scanAlerts();
  refreshNotifyStatus();
  applyPushStatus();
});

function start() {
  observer.observe(document.documentElement, { childList: true, subtree: true });
  refreshNotifyStatus();
  applyPushStatus();
  scanAlerts();
  refreshPushStatus();
}

window.addEventListener("rehab-lang-change", () => {
  refreshNotifyStatus();
  applyPushStatus();
  refreshPushStatus();
});

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", start);
} else {
  start();
}
