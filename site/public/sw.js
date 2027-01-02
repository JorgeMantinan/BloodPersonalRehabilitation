// Service worker de Rehab: cachea la shell (HTML, iconos, manifest) y los
// assets con hash (CSS, WASM, runtime). Las llamadas a /api/* siempre van a la red.
// También recibe Web Push (cuando hay HTTPS + suscripción) y abre/enfoca la app.
const VERSION = "rehab-v5";
const CORE = [
  "/",
  "/manifest.webmanifest",
  "/icons/icon-192.png",
  "/icons/icon-512.png",
  "/icons/icon-maskable-512.png",
  "/icons/apple-touch-icon.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches
      .open(VERSION)
      .then((cache) => cache.addAll(CORE))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  // Datos en vivo: sin caché.
  if (url.pathname.startsWith("/api/")) return;

  // Scripts sin hash: siempre red primero (evita quedarse con un pwa.js viejo en el móvil).
  if (url.pathname === "/pwa.js" || url.pathname === "/i18n.js" || url.pathname === "/sw.js") {
    event.respondWith(fetch(req).catch(() => caches.match(req)));
    return;
  }

  if (req.mode === "navigate") {
    event.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(VERSION).then((cache) => cache.put("/", copy));
          return res;
        })
        .catch(() => caches.match("/"))
    );
    return;
  }

  event.respondWith(
    caches.match(req).then((hit) => {
      if (hit) return hit;
      return fetch(req).then((res) => {
        if (res && res.status === 200) {
          const copy = res.clone();
          caches.open(VERSION).then((cache) => cache.put(req, copy));
        }
        return res;
      });
    })
  );
});

// Web Push: payload JSON { title, body, tag } o texto plano.
self.addEventListener("push", (event) => {
  let data = { title: "Rehab", body: "Es la hora de tu aviso.", tag: "rehab" };
  try {
    if (event.data) {
      const text = event.data.text();
      try {
        const parsed = JSON.parse(text);
        if (parsed && typeof parsed === "object") {
          if (parsed.title) data.title = String(parsed.title);
          if (parsed.body) data.body = String(parsed.body);
          if (parsed.tag) data.tag = String(parsed.tag);
        } else {
          data.body = text;
        }
      } catch (e) {
        data.body = text;
      }
    }
  } catch (e) {}
  event.waitUntil(
    self.registration.showNotification(data.title, {
      body: data.body,
      tag: data.tag,
      icon: "/icons/icon-192.png",
      badge: "/icons/icon-192.png",
      vibrate: [200, 100, 200],
      requireInteraction: true,
      data: { url: "/" },
    })
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  event.waitUntil(
    self.clients.matchAll({ type: "window", includeUncontrolled: true }).then((list) => {
      for (const client of list) {
        if ("focus" in client) return client.focus();
      }
      if (self.clients.openWindow) return self.clients.openWindow("/");
    })
  );
});
