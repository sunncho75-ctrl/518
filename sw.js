// PIN114 설치용 도우미: 겉 화면(로딩 화면·아이콘)만 저장해 두고, 자료는 항상 인터넷에서 새로 받음
const CACHE = 'pin114-v1';
const SHELL = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;   // 구글 앱스 스크립트 요청은 건드리지 않음
  e.respondWith(
    fetch(e.request).then(r => {                                           // 인터넷 먼저 (새 버전 바로 반영)
      const cp = r.clone(); caches.open(CACHE).then(c => c.put(e.request, cp)); return r;
    }).catch(() => caches.match(e.request).then(r => r || caches.match('./')))
  );
});
