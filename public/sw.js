// Bump this version whenever cached files or images change so old caches are removed.
const CACHE_NAME = 'garden-todo-v4'

const PRECACHE_URLS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './favicon.svg',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png',
  './icons/apple-touch-icon.png',
  './images/background.jpg',
  './images/hero.jpg',
  './images/stage-0.jpg',
  './images/stage-1.jpg',
  './images/stage-2.jpg',
  './images/plants/sunflower-0.jpg',
  './images/plants/sunflower-1.jpg',
  './images/plants/sunflower-2.jpg',
  './images/plants/rose-0.jpg',
  './images/plants/rose-1.jpg',
  './images/plants/rose-2.jpg',
  './images/plants/lemon-0.jpg',
  './images/plants/lemon-1.jpg',
  './images/plants/lemon-2.jpg',
]

// Optional plant photos are cached on demand when they exist so missing files never break install.
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) =>
        Promise.all(
          PRECACHE_URLS.map((url) =>
            cache.add(url).catch(() => {
              // Skip any optional file that fails to precache
            })
          )
        )
      )
      .then(() => self.skipWaiting())
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== CACHE_NAME)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  )
})

self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method !== 'GET') {
    return
  }

  const url = new URL(request.url)
  // Let external requests (such as Google Fonts) fail gracefully offline and use fallback fonts.
  if (url.origin !== self.location.origin) {
    return
  }

  // Page navigations: network first so updates are never stuck, cached fallback offline.
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response.ok) {
            const copy = response.clone()
            caches.open(CACHE_NAME).then((cache) => cache.put('./', copy))
          }
          return response
        })
        .catch(() => caches.match('./').then((res) => res || caches.match('./index.html')))
    )
    return
  }

  // Static built files and images: cache first, then network (saving valid 200 responses).
  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached) {
        return cached
      }

      return fetch(request).then((response) => {
        if (response.ok && response.type === 'basic') {
          const copy = response.clone()
          caches.open(CACHE_NAME).then((cache) => cache.put(request, copy))
        }
        return response
      })
    })
  )
})
