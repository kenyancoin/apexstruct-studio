/* ==========================================================================
   ApexStruct Studio â€” Progressive Web App Service Worker (v2)
   Bumped to v2 so installed PC & mobile apps automatically pull the new
   CAD Pro colouring system, 26+ object library & multi-part 3D Viewer!
   ========================================================================== */

const CACHE_VERSION = "apexstruct-pwa-v4";
const OFFLINE_URL = "./offline.html";

const PRECACHE_URLS = [
  "./",
  "./index.html",
  "./services.html",
  "./portfolio.html",
  "./studio.html",
  "./viewer3d.html",
  "./calculator.html",
  "./portal.html",
  "./about.html",
  "./contact.html",
  "./admin.html",
  "./offline.html",
  "./manifest.webmanifest",
  "./assets/icons/icon.svg",
  "./assets/icons/icon-192.png",
  "./assets/icons/icon-512.png",
  "./assets/icons/icon-maskable-512.png",
  "./css/variables.css",
  "./css/base.css",
  "./css/components.css",
  "./css/pages.css",
  "./css/responsive.css",
  "./js/data/projects.js",
  "./js/data/services.js",
  "./js/data/materials.js",
  "./js/core/api.js",
  "./js/core/ui.js",
  "./js/core/charts.js",
  "./js/modules/portfolio.js",
  "./js/modules/studio.js",
  "./js/modules/viewer3d.js",
  "./js/modules/calculator.js",
  "./js/modules/portal.js",
  "./js/modules/contact.js",
  "./js/modules/admin.js"
];

/* Install: Pre-cache all core app shell assets safely */
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_VERSION).then(async (cache) => {
      await Promise.allSettled(
        PRECACHE_URLS.map((url) => cache.add(new Request(url, { cache: "reload" })))
      );
    })
  );
  self.skipWaiting();
});

/* Activate: Purge outdated cache versions and claim open tabs */
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_VERSION)
          .map((oldKey) => caches.delete(oldKey))
      )
    )
  );
  self.clients.claim();
});

/* Fetch: Route requests cleanly by type */
self.addEventListener("fetch", (event) => {
  const { request } = event;

  if (request.method !== "GET") return;
  let url;
  try {
    url = new URL(request.url);
  } catch {
    return;
  }
  if (url.origin !== self.location.origin) return;
  if (!url.protocol.startsWith("http")) return;

  // Never cache live REST API calls
  if (url.pathname.includes("/api/")) return;

  // HTML navigations -> Network First with cached & offline fallback
  const accept = request.headers.get("accept") || "";
  const isNavigation = request.mode === "navigate" || accept.includes("text/html");

  if (isNavigation) {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response && response.ok) {
            const copy = response.clone();
            caches.open(CACHE_VERSION).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(async () => {
          const cachedPage = await caches.match(request, { ignoreSearch: true });
          if (cachedPage) return cachedPage;
          const fallback = await caches.match(OFFLINE_URL);
          return fallback || new Response("Offline â€” please reconnect to view this page.", { status: 503 });
        })
    );
    return;
  }

  // Static assets -> Stale-While-Revalidate
  event.respondWith(
    caches.match(request, { ignoreSearch: true }).then((cached) => {
      const networkFetch = fetch(request)
        .then((response) => {
          if (response && response.ok) {
            const copy = response.clone();
            caches.open(CACHE_VERSION).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(() => cached);

      return cached || networkFetch;
    })
  );
});

/* Allow client tabs to force immediate activation of a newly downloaded SW */
self.addEventListener("message", (event) => {
  if (event.data && event.data.type === "SKIP_WAITING") {
    self.skipWaiting();
  }
});
