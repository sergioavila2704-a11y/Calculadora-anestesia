// Service worker de AnestesiApp: permite abrir la app sin internet.
// La página se pide primero a la red (para recibir correcciones de fórmulas)
// y, si no hay señal o tarda más de 3 s, se usa la copia guardada.
const CACHE = "anestesiapp-v1";
const TAILWIND = "https://cdn.tailwindcss.com/";
const BASICOS = [
  "/manifest.json",
  "/favicon.svg",
  "/icons/favicon-32.png",
  "/icons/apple-touch-icon.png",
  "/icons/icon-192.png",
  "/icons/icon-512.png",
];

// Guarda la página solo si antes se guardaron todos los archivos que necesita,
// para no dejar una copia a medias.
async function guardarPagina(respuesta) {
  const cache = await caches.open(CACHE);
  const html = await respuesta.clone().text();
  const archivos = [...html.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g)].map((m) => m[1]);
  const faltan = [];
  for (const url of archivos) {
    if (!(await cache.match(url))) faltan.push(url);
  }
  await cache.addAll(faltan);
  await cache.put("/", respuesta);
}

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE);
      // Los estilos vienen de otro dominio: la respuesta es "opaca".
      const estilos = await fetch(TAILWIND, { mode: "no-cors" });
      await cache.put(TAILWIND, estilos);
      await cache.addAll(BASICOS);
      const pagina = await fetch("/", { cache: "reload" });
      if (!pagina.ok) throw new Error("No se pudo descargar la app");
      await guardarPagina(pagina);
      await self.skipWaiting();
    })()
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const nombres = await caches.keys();
      await Promise.all(
        nombres
          .filter((n) => n.startsWith("anestesiapp-") && n !== CACHE)
          .map((n) => caches.delete(n))
      );
      await self.clients.claim();
    })()
  );
});

async function abrirPagina(event) {
  const red = fetch(event.request).then((respuesta) => {
    if (respuesta.ok) {
      event.waitUntil(guardarPagina(respuesta.clone()).catch(() => {}));
    }
    return respuesta;
  });
  const lenta = new Promise((resolve) => setTimeout(resolve, 3000));
  const primera = await Promise.race([red.catch(() => undefined), lenta]);
  if (primera && primera.ok) return primera;
  const copia = await caches.match("/", { cacheName: CACHE });
  return copia || red;
}

async function primeroCopia(request) {
  const cache = await caches.open(CACHE);
  const copia = await cache.match(request);
  if (copia) return copia;
  const respuesta = await fetch(request);
  if (respuesta.ok || respuesta.type === "opaque") {
    await cache.put(request, respuesta.clone());
  }
  return respuesta;
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  const propio = url.origin === self.location.origin;

  if (request.mode === "navigate" && propio) {
    event.respondWith(abrirPagina(event));
  } else if (url.href === TAILWIND) {
    event.respondWith(primeroCopia(request));
  } else if (propio && (url.pathname.startsWith("/assets/") || BASICOS.includes(url.pathname))) {
    event.respondWith(primeroCopia(request));
  }
});
