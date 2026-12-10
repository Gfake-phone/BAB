// Service worker: caches every file on first launch so the game runs offline.
const V = 'hoopbuilder-v95';
const FILES = ['./arena3pt/index.html','./arena3pt/three.module.min.js','./arena3pt/addons/loaders/GLTFLoader.js','./arena3pt/addons/utils/SkeletonUtils.js','./arena3pt/player_glb.js','./', './index.html', './data.js', './cdata.js', './i18n.js', './avatar.js','./tattoo.js','./tattoo2.js','./avatar2.js','./i18n2.js', './mg.js', './mg3d.js','./mg2d.js', './mgpx.js','./mgdef.js', './app.js', './bab.js', './roster.js', './croster.js', './home.js','./awards.js','./league.js','./zones.js','./draftshow.js','./goat.js','./feedback.js','./fluid.js','./colseason.js','./nbaseason.js','./c3d.js','./model/pg_mesh.js','./model/hoop_anims.js','./model/pg_d.jpg','./model/pg_n.jpg','./model/pg_mask1.png','./model/pg_mask2.png','./model/pg_mask3.png','./vendor/three.min.js', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== V).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then(hit =>
      hit || fetch(e.request).then(res => {
        if (res.ok && new URL(e.request.url).origin === location.origin) {
          const copy = res.clone();
          caches.open(V).then(c => c.put(e.request, copy));
        }
        return res;
      }).catch(() => caches.match('./index.html'))
    )
  );
});
