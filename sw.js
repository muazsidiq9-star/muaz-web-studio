// This forces Chrome to recognize the site as an offline-capable PWA
self.addEventListener('install', (event) => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  console.log('Service Worker active and ready.');
});

// Chrome strictly requires a fetch handler to enable the "Install App" button
self.addEventListener('fetch', (event) => {
  // You can leave this empty for now! It just needs to exist.
});