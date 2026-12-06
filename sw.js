/* FULLLAND APP – service worker: mở app nhanh, vẫn hiện khung khi mạng yếu. */
var V = 'fullland-v7';
var FILES = ['./', 'index.html', 'app.css', 'app.js', 'config.js', 'manifest.webmanifest', 'logo.png', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png'];
self.addEventListener('install', function (e) { e.waitUntil(caches.open(V).then(function (c) { return c.addAll(FILES); })); self.skipWaiting(); });
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k !== V; }).map(function (k) { return caches.delete(k); })); }));
  self.clients.claim();
});
// Luôn lấy bản mới từ mạng trước (để cập nhật app ngay), mất mạng thì dùng bản đã lưu.
self.addEventListener('fetch', function (e) {
  var u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  // cache: 'no-cache' = luôn hỏi lại máy chủ (rẻ, chỉ nhận 304 nếu không đổi) → bản cập nhật tới máy Sale ngay, không chờ 10 phút.
  e.respondWith(fetch(u.href, { cache: 'no-cache', credentials: 'same-origin' }).then(function (res) {
    var copy = res.clone(); caches.open(V).then(function (c) { c.put(e.request, copy); });
    return res;
  }).catch(function () { return caches.match(e.request).then(function (r) { return r || caches.match('index.html'); }); }));
});
