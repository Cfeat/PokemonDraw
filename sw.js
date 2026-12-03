/* 卡牌 / 卡包图片缓存优先：文件按编号命名、内容不变，下载一次后长期留在本机。
   图片资源有替换时改 CACHE 名称即可整体失效旧缓存。 */
var CACHE = 'pxd-img-v1';
var IMG_PATH = /\/assets\/(sprites|pack)\//;

self.addEventListener('install', function () { self.skipWaiting(); });

self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (keys) {
    return Promise.all(keys.filter(function (k) {
      return k.indexOf('pxd-img-') === 0 && k !== CACHE;
    }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin || !IMG_PATH.test(url.pathname)) return;
  e.respondWith(caches.open(CACHE).then(function (cache) {
    return cache.match(req).then(function (hit) {
      return hit || fetch(req).then(function (res) {
        if (res.ok) cache.put(req, res.clone());
        return res;
      });
    });
  }));
});
