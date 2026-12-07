const CACHE_NAME = 'amni-v4';
const ASSETS_TO_CACHE = [
    './',
    '/index.html',
    '/script.js',
    '/style.css',
    '/manifest.json'
];

self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS_TO_CACHE))
    );
    self.skipWaiting();
});

self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys().then((keyList) => {
            return Promise.all(
                keyList.map((key) => {
                    if (key !== CACHE_NAME) {
                        return caches.delete(key);
                    }
                })
            );
        })
    );
    self.clients.claim();
});

self.addEventListener('fetch', (event) => {
    // Kaliya codsiyada GET ee isla origin-ka ah ayaa loo adeegsadaa network-first
    if (event.request.method !== 'GET') return;

    event.respondWith(
        fetch(event.request)
            .then((networkResponse) => {
                // Haddii jawaab sax ah laga helo network-ka, keydi nuqul cusub cache-ka
                if (networkResponse && networkResponse.status === 200) {
                    const responseClone = networkResponse.clone();
                    caches.open(CACHE_NAME).then((cache) => {
                        cache.put(event.request, responseClone);
                    });
                }
                return networkResponse;
            })
            .catch(() => {
                // Haddii network-ku fashilmo, ka raadi cache-ka
                return caches.match(event.request);
            })
    );
});
