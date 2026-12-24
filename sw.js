const CACHE_NAME = 'chip-milo-math-v1';

// Lista de arquivos para cache offline
const ASSETS_TO_CACHE = [
  './',
  './index.html',
  './manifest.json',
  './img/milo_and_chip.webp',
  './img/chip.webp',
  './img/chip2.webp',
  './img/milo.webp',
  './img/milo2.webp',
  './img/diamond.webp',
  './img/emerald.webp',
  './img/gold.webp',
  './img/iron.png',
  './audio/acerto1.wav',
  './audio/acerto2.wav',
  './audio/acerto3.wav',
  './audio/erro1.wav'
];

// Instalação: faz cache dos arquivos ignorando individualmente os que não existirem
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return Promise.allSettled(
        ASSETS_TO_CACHE.map((url) =>
          cache.add(url).catch((err) => {
            console.warn('[SW] Arquivo não encontrado para cache:', url);
          })
        )
      );
    })
  );
  self.skipWaiting();
});

// Ativação: limpa caches antigos
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))
      );
    })
  );
  self.clients.claim();
});

// Fetch: estratégia Cache First (responde offline instantaneamente)
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      if (cachedResponse) {
        return cachedResponse;
      }
      return fetch(event.request)
        .then((networkResponse) => {
          if (networkResponse && networkResponse.status === 200) {
            const responseClone = networkResponse.clone();
            caches.open(CACHE_NAME).then((cache) => {
              cache.put(event.request, responseClone);
            });
          }
          return networkResponse;
        })
        .catch(() => {
          // Se estiver offline e for uma navegação, devolve o index.html
          if (event.request.mode === 'navigate') {
            return caches.match('./index.html');
          }
        });
    })
  );
});