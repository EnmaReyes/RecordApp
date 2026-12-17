/* ============================================================
   RecordApp — Service Worker personalizado (PWA)
   Estrategias de caché con Workbox y notificación de versión
   ============================================================ */

import { precacheAndRoute } from 'workbox-precaching'
import { registerRoute } from 'workbox-routing'
import { NetworkFirst, CacheFirst } from 'workbox-strategies'
import { ExpirationPlugin } from 'workbox-expiration'
import { CacheableResponsePlugin } from 'workbox-cacheable-response'

// ------------------------------------------------------------
// 1. Precaché de assets estáticos generados por Vite
// ------------------------------------------------------------
precacheAndRoute(self.__WB_MANIFEST)

// ------------------------------------------------------------
// 2. Caché en tiempo de ejecución (runtime caching)
// ------------------------------------------------------------

// API de precios → red primero, caché de respaldo (24 h)
registerRoute(
  ({ url }) => url.pathname.startsWith('/prices'),
  new NetworkFirst({
    cacheName: 'prices-api-cache',
    plugins: [
      new CacheableResponsePlugin({ statuses: [0, 200] }),
      new ExpirationPlugin({
        maxEntries: 50,
        maxAgeSeconds: 60 * 60 * 24,
      }),
    ],
  })
)

// API de auth → red primero, caché de respaldo (15 min)
registerRoute(
  ({ url }) => url.pathname.startsWith('/api'),
  new NetworkFirst({
    cacheName: 'auth-api-cache',
    plugins: [
      new CacheableResponsePlugin({ statuses: [0, 200] }),
      new ExpirationPlugin({
        maxEntries: 20,
        maxAgeSeconds: 60 * 15,
      }),
    ],
  })
)

// Imágenes, fuentes, CSS y JS externos → caché primero (30 días)
registerRoute(
  ({ request }) =>
    request.destination === 'image' ||
    request.destination === 'font' ||
    request.destination === 'style' ||
    request.destination === 'script',
  new CacheFirst({
    cacheName: 'assets-cache',
    plugins: [
      new ExpirationPlugin({
        maxEntries: 100,
        maxAgeSeconds: 60 * 60 * 24 * 30,
      }),
    ],
  })
)

// Navegación (HTML) → red primero con fallback a caché
registerRoute(
  ({ request }) => request.mode === 'navigate',
  new NetworkFirst({
    cacheName: 'nav-cache',
    networkTimeoutSeconds: 3,
  })
)

// ------------------------------------------------------------
// 3. Notificar a clientes cuando hay una nueva versión instalada
//    (el SW entra en estado "waiting")
// ------------------------------------------------------------
self.addEventListener('install', async () => {
  const clients = await self.clients.matchAll({ includeUncontrolled: true })
  clients.forEach((client) => {
    client.postMessage({ type: 'NEW_VERSION_AVAILABLE' })
  })
})

// ------------------------------------------------------------
// 4. Activar nuevo SW y reclamar clientes inmediatamente
// ------------------------------------------------------------
self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim())
})

// ------------------------------------------------------------
// 5. Escuchar mensajes del cliente (skipWaiting para actualizar)
// ------------------------------------------------------------
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting()
  }
})
