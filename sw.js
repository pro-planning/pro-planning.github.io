// بيفتح التطبيق على طول من النسخة المحفوظة، وبيجيب الجديدة في الخلفية (تظهر المرة الجاية)
const C = 'pp-v4';
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => c.addAll(['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png']))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(caches.open(C).then(async c => {
    const hit = await c.match(e.request, {ignoreSearch: true});
    const net = fetch(e.request, {cache: 'no-cache'}).then(r => { if (r.ok) c.put(e.request, r.clone()); return r; });
    if (hit) { e.waitUntil(net.then(r => { if (r.ok && e.request.mode === 'navigate' && (r.headers.get('etag') || r.headers.get('last-modified')) !== (hit.headers.get('etag') || hit.headers.get('last-modified'))) self.clients.matchAll().then(cs => cs.forEach(cl => cl.postMessage('pp-updated'))); }).catch(() => {})); return hit; }
    return net.catch(() => c.match('./index.html'));
  }));
});
