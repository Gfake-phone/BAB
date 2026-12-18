// Service worker: caches every file on first launch so the game runs offline.
const V = 'hoopbuilder-v201';
const FILES = ['./arena3pt/index.html','./arena3pt/three.module.min.js','./arena3pt/addons/loaders/GLTFLoader.js','./arena3pt/addons/utils/SkeletonUtils.js','./arena3pt/player_glb.js','./', './index.html','./street.css','./street/wall.svg','./street/tags.svg','./street/drip.svg','./street/spray.svg','./street/splat.svg','./street/crown.svg','./street/piece_hoop.svg','./street/piece_23.svg','./street/piece_nyc.svg','./street/slap.svg','./street/cardtag.svg','./street/titleblob.svg','./street/grain.svg', './data.js', './cdata.js', './i18n.js', './avatar.js','./tattoo.js','./tattoo2.js','./avatar2.js','./i18n2.js', './mg.js', './mg3d.js','./mg2d.js', './mgpx.js','./mgdef.js', './app.js','./nba26.js', './bab.js', './roster.js', './croster.js','./lfa.js','./mgnew.js','./inj.js','./col2.js','./gm.js','./back.js','./slots.js','./roles.js','./trade.js','./picks.js','./themes.js','./offers.js','./anim.js','./stats.js','./sim5.js','./recap.js','./draft.js','./gm2k.js','./prog.js','./gmui.js','./fa.js','./teams/ATL.jpg','./teams/BOS.jpg','./teams/BKN.jpg','./teams/CHA.jpg','./teams/CHI.jpg','./teams/CLE.jpg','./teams/DAL.jpg','./teams/DEN.jpg','./teams/DET.jpg','./teams/GSW.jpg','./teams/HOU.jpg','./teams/IND.jpg','./teams/LAC.jpg','./teams/LAL.jpg','./teams/MEM.jpg','./teams/MIA.jpg','./teams/MIL.jpg','./teams/MIN.jpg','./teams/NOP.jpg','./teams/NYK.jpg','./teams/OKC.jpg','./teams/ORL.jpg','./teams/PHI.jpg','./teams/PHX.jpg','./teams/POR.jpg','./teams/SAC.jpg','./teams/SAS.jpg','./teams/TOR.jpg','./teams/UTA.jpg','./teams/WAS.jpg', './home.js','./awards.js','./league.js','./zones.js','./draftshow.js','./goat.js','./feedback.js','./fluid.js','./role3d.js','./upgrades.js','./colseason.js','./nbaseason.js', './manifest.webmanifest', './icon-192.png', './icon-512.png', './apple-touch-icon.png'];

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

/* network first, so every update arrives as soon as the phone is online; the cache is the offline fallback.
   Big optional files (model/...) are cache-first: they never change once published. */
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.origin !== location.origin) return;
  const keep = res => { if (res.ok) { const copy = res.clone(); caches.open(V).then(c => c.put(e.request, copy)); } return res; };
  if (url.pathname.includes('/model/')) {
    e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(hit => hit || fetch(e.request).then(keep)));
    return;
  }
  e.respondWith(new Promise(resolve => {
    let done = false;
    const fall = () => caches.match(e.request, { ignoreSearch: true }).then(hit => { if (!done && hit) { done = true; resolve(hit); } });
    const t = setTimeout(fall, 4000);
    fetch(e.request).then(res => { clearTimeout(t); if (!done) { done = true; resolve(keep(res)); } })
      .catch(() => { clearTimeout(t); caches.match(e.request, { ignoreSearch: true }).then(hit => { if (!done) { done = true; resolve(hit || Response.error()); } }); });
  }));
});
