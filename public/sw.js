const cacheName = 'jerrys-golf-app-v1'
const basePath = new URL('./', self.location.href).pathname

const assetPaths = [
  '',
  'index.html',
  'manifest.webmanifest',
  'pwa-192.png',
  'pwa-512.png',
  'apple-touch-icon.png',
  'assets/brand/jerrys-golf-logo.png',
  'assets/mascots/ace-fox.png',
  'assets/mascots/bunker-bear.png',
  'assets/mascots/fairway-falcon.png',
  'assets/mascots/putt-panda.png',
  'assets/mascots/swing-tiger.png',
  'assets/mascots/chip-wolf.png',
  'assets/mascots/birdie-bulldog.png',
  'assets/mascots/par-koala.png',
  'assets/mascots/drive-monkey.png',
  'assets/mascots/eagle-elk.png',
]

const toUrl = (path) => `${basePath}${path}`

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(cacheName)
      .then((cache) => cache.addAll(assetPaths.map(toUrl)))
      .then(() => self.skipWaiting()),
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((key) => key !== cacheName).map((key) => caches.delete(key))),
      )
      .then(() => self.clients.claim()),
  )
})

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return

  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached

      return fetch(event.request)
        .then((response) => {
          const copy = response.clone()
          caches.open(cacheName).then((cache) => cache.put(event.request, copy))
          return response
        })
        .catch(() => caches.match(toUrl('index.html')))
    }),
  )
})
