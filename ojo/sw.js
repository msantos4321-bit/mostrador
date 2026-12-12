// Service worker de Ojo: notificaciones push de las alertas del negocio.
self.addEventListener("install", () => {
  self.skipWaiting();
});

self.addEventListener("activate", (evento) => {
  evento.waitUntil(self.clients.claim());
});

self.addEventListener("fetch", () => {
  // La app siempre consulta la red; el manejador permite instalarla como PWA.
});

self.addEventListener("push", (evento) => {
  let datos = {};
  try {
    datos = evento.data ? evento.data.json() : {};
  } catch {
    datos = { cuerpo: evento.data ? evento.data.text() : "" };
  }

  const titulo = typeof datos.titulo === "string" && datos.titulo ? datos.titulo : "Ojo";
  const cuerpo = typeof datos.cuerpo === "string" ? datos.cuerpo : "";
  const url = typeof datos.url === "string" && datos.url ? datos.url : "./";

  evento.waitUntil(
    self.registration.showNotification(titulo, {
      body: cuerpo,
      icon: "./icono.svg",
      badge: "./icono.svg",
      data: { url },
    }),
  );
});

self.addEventListener("notificationclick", (evento) => {
  evento.notification.close();
  const url = (evento.notification.data && evento.notification.data.url) || "./";

  evento.waitUntil(
    (async () => {
      const ventanas = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
      for (const ventana of ventanas) {
        if ("focus" in ventana) {
          try {
            await ventana.focus();
            if ("navigate" in ventana) await ventana.navigate(url);
            return;
          } catch {
            // intenta con la siguiente ventana
          }
        }
      }
      if (self.clients.openWindow) await self.clients.openWindow(url);
    })(),
  );
});
