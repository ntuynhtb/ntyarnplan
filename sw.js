/* Sợi cần cấp — sw.js (v1.1.1) · © 2026 NTUYNHTB. All rights reserved.
 * Lưu sẵn giao diện app trên máy → mở tức thì, mất mạng vẫn mở được. Định mức do app tự lưu (không qua đây).
 * SỬA BẤT KỲ FILE NÀO CỦA APP → tăng số BAN dưới đây (vd scc-1.1.1) để điện thoại nhận bản mới. */
const BAN = 'scc-1.1.1';
const TEP = ['./', 'index.html', 'config.js', 'manifest.webmanifest', 'logo.jpg', 'icon-180.png', 'icon-192.png',
  'icon-512.png', 'icon-maskable-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(BAN).then(c => c.addAll(TEP)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(ks => Promise.all(ks.filter(k => k !== BAN).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
      .then(() => self.clients.matchAll({ type: 'window' }))
      .then(cs => cs.forEach(c => c.postMessage({ type: 'SCC_UPDATE', ban: BAN })))
  );
});

// File của app (cùng địa chỉ): lấy bản đã lưu ngay, đồng thời tải bản mới về lưu cho lần sau.
// Link dữ liệu (script.google.com) không đi qua đây — app tự xử lý + tự lưu định mức.
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== self.location.origin) return;
  const mang = fetch(r).then(res => res && res.ok
    ? caches.open(BAN).then(c => c.put(r, res.clone())).then(() => res) : res);
  e.waitUntil(mang.catch(() => null));
  e.respondWith(caches.match(r, { ignoreSearch: true }).then(cu => cu || mang));
});
