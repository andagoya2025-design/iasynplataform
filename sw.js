/* IASYN · trabajador mínimo para instalar el panel como app · v1.0.0 */
self.addEventListener("install", function () { self.skipWaiting(); });
self.addEventListener("activate", function (e) { e.waitUntil(self.clients.claim()); });
self.addEventListener("fetch", function () { /* siempre en línea: los datos vienen del script */ });
