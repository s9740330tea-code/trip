// 離線快取：第一次連網開啟後，之後沒網路也能看行程（地圖、即時路線除外）。
const CACHE = 'trip-v121';
const CORE = ['./', './index.html', './manifest.webmanifest', './icon.svg','./字體/GenSenRounded2TW-L.woff2','./字體/GenSenRounded2TW-M.woff2','./字體/GenSenRounded2TW-B.woff2','./字體/GenSenRounded2TW-H.woff2','./字體/tsuhsianti-proportional.woff2','./icon-180.png','./icon-192.png','./icon-512.png', './插圖/loading.jpg', './插圖/day-01.jpg','./插圖/page-wish.jpg','./插圖/page-transit.jpg','./插圖/page-money.jpg','./插圖/page-tools.jpg','./插圖/page-guide.jpg','./插圖/頭像/a1.jpg','./插圖/頭像/a2.jpg','./插圖/頭像/a3.jpg','./插圖/頭像/a4.jpg','./插圖/頭像/a5.jpg','./插圖/頭像/a6.jpg','./插圖/頭像/a7.jpg','./插圖/頭像/a8.jpg'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(CORE.map(u => c.add(u).catch(() => {})))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  // 地圖、匯率等即時資料不快取
  if (/google\.com|naver\.com|bot\.com\.tw/.test(url.hostname)) return;
  const isFont = /fonts\.(googleapis|gstatic)\.com/.test(url.hostname);
  const isTool = /cdn\.jsdelivr\.net|staticimgly\.com/.test(url.hostname);
  if (url.origin === location.origin) {
    // 網頁本身：有網路就拿最新版，沒網路用快取
    e.respondWith(fetch(e.request).then(r => { const c = r.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); return r; }).catch(() => caches.match(e.request).then(r => r || caches.match('./index.html'))));
  } else if (isFont || isTool) {
    // 字體與去背、辨識工具：用過一次就存起來
    e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(res => { const c = res.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); return res; })));
  }
});
