/**
 * Smart English AI - Service Worker v6.0
 * Provides offline support and caching for the PWA
 */

const CACHE_NAME = 'smart-english-v6';
const STATIC_ASSETS = [
    './',
    './index.html',
    './style-v2.css',
    './app.js',
    './scoring-engine.js',
    './recorder.js',
    './vocab-data.js',
    './learning-modules.js',
    './dashboard.js',
    './ai-examiner.js',
    './manifest.json',
    './icon-192x192.png',
    './icon-512x512.png',
    './mascot.svg',
    './cat-hero.svg'
];

// Install: cache all static assets
self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME)
            .then(cache => {
                console.log('[SW] Caching static assets');
                return cache.addAll(STATIC_ASSETS);
            })
            .then(() => self.skipWaiting())
            .catch(err => {
                console.warn('[SW] Cache install failed:', err);
                return self.skipWaiting();
            })
    );
});

// Activate: clean up old caches
self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys()
            .then(cacheNames => {
                return Promise.all(
                    cacheNames
                        .filter(name => name !== CACHE_NAME)
                        .map(name => {
                            console.log('[SW] Deleting old cache:', name);
                            return caches.delete(name);
                        })
                );
            })
            .then(() => self.clients.claim())
    );
});

// Fetch: cache-first for static assets, network-first for dynamic
self.addEventListener('fetch', (event) => {
    const { request } = event;
    const url = new URL(request.url);

    // Skip non-GET requests
    if (request.method !== 'GET') return;

    // Skip cross-origin requests (like analytics)
    if (url.origin !== location.origin) return;

    // Cache-first strategy for static assets
    if (STATIC_ASSETS.some(asset => url.pathname.endsWith(asset.replace('./', '')))) {
        event.respondWith(
            caches.match(request)
                .then(cached => {
                    if (cached) {
                        // Return cached, but update in background
                        const fetchPromise = fetch(request)
                            .then(response => {
                                if (response && response.status === 200) {
                                    const clone = response.clone();
                                    caches.open(CACHE_NAME)
                                        .then(cache => cache.put(request, clone));
                                }
                                return response;
                            })
                            .catch(() => cached);
                        return cached;
                    }
                    return fetch(request)
                        .then(response => {
                            if (response && response.status === 200) {
                                const clone = response.clone();
                                caches.open(CACHE_NAME)
                                    .then(cache => cache.put(request, clone));
                            }
                            return response;
                        });
                })
        );
        return;
    }

    // Network-first for everything else
    event.respondWith(
        fetch(request)
            .then(response => {
                if (response && response.status === 200) {
                    const clone = response.clone();
                    caches.open(CACHE_NAME)
                        .then(cache => cache.put(request, clone));
                }
                return response;
            })
            .catch(() => caches.match(request))
    );
});
