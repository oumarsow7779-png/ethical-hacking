---
layout: null
permalink: /sw.js
---
// Hors ligne : pages en « réseau d'abord », fichiers statiques en « cache d'abord ».
const VERSION = 'eh-{{ site.time | date: "%s" }}';
const BASE = '{{ site.baseurl }}';
const PRECACHE = [
  BASE + '/', BASE + '/modules/', BASE + '/labs/',
  BASE + '/assets/css/site.css', BASE + '/assets/js/site.js',
  BASE + '/search.json', BASE + '/assets/img/icon.svg'
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(PRECACHE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  const isPage = req.mode === 'navigate' || req.url.endsWith('.json');
  if (isPage) {
    e.respondWith(fetch(req).then(r => { const c = r.clone(); caches.open(VERSION).then(x => x.put(req, c)); return r; })
      .catch(() => caches.match(req, { ignoreSearch: true }).then(r => r || caches.match(BASE + '/'))));
  } else {
    e.respondWith(caches.match(req, { ignoreSearch: true }).then(r => r || fetch(req).then(res => { const c = res.clone(); caches.open(VERSION).then(x => x.put(req, c)); return res; })));
  }
});
