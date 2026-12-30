// Registro del service worker (solo en contextos seguros: HTTPS o localhost).
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/sw.js").catch(() => {
      // En http:// sobre LAN el navegador no permite SW; la app sigue funcionando.
    });
  });
}
