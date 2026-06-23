// PeakTeen Fitness service worker — enables installability and offline use.
// Bump CACHE_VERSION whenever you change app files so phones pull the update.
const CACHE_VERSION = 'peakteen-v3';
const APP_SHELL = [
  './',
  './index.html',
  './manifest.json',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/apple-touch-icon.png',
  './icons/favicon-32.png',
  './js/data/exercises.js',
  './js/data/foods.js',
  './js/data/knowledgeBase.js',
  './js/logic/storage.js',
  './js/logic/planGenerator.js',
  './js/logic/gamification.js',
  './js/components/UI.js',
  './js/components/ExerciseAnimation.js',
  './js/components/Onboarding.js',
  './js/components/Dashboard.js',
  './js/components/WorkoutPlan.js',
  './js/components/ExerciseLibrary.js',
  './js/components/DietPlan.js',
  './js/components/Tracking.js',
  './js/components/FoodScanner.js',
  './js/components/Progress.js',
  './js/components/AICoach.js',
  './js/components/FormCheck.js',
  './js/components/ProfileSettings.js',
  './js/app.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_VERSION).then((cache) =>
      // Don't let one failed file abort the whole install.
      Promise.allSettled(APP_SHELL.map((url) => cache.add(url)))
    ).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_VERSION).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  // For page navigations: network-first, fall back to cached index.html offline.
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req).catch(() => caches.match('./index.html'))
    );
    return;
  }

  // Everything else (local assets + CDN libraries): cache-first, then network,
  // caching successful responses at runtime so the app works fully offline
  // after the first successful load.
  event.respondWith(
    caches.match(req).then((cached) => {
      if (cached) return cached;
      return fetch(req).then((res) => {
        if (res && (res.ok || res.type === 'opaque')) {
          const copy = res.clone();
          caches.open(CACHE_VERSION).then((cache) => cache.put(req, copy));
        }
        return res;
      });
    })
  );
});
