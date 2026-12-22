// Keeps this build's files for the next visit (decision web.hub-boot). Only files named with their content's hash
// (`?v=`) are served from the cache, so an answer is never stale; index.html always comes from the network. A new build's
// worker drops the files the new build no longer names.
const CACHE = "aa-dominus-godot";
const FILES = new Set(["index.js?v=92672e1e","index.pck?v=beb52adf","index.wasm?v=81c90f77","local-server.js?v=856a9f8c","gl-warm.js?v=787bfb71","gl-programs.json?v=787bfb71","packs/arena-arena_1.pck?v=5e876836","packs/arena-arena_2.pck?v=d7a6dabd","packs/arena-arena_3.pck?v=0abb5eb0","packs/arena-arena_4.pck?v=b80dfbbf","packs/arena-arena_5.pck?v=65a91c2b","packs/arena-arena_6.pck?v=ed0c8cc9","packs/arena-arena_7.pck?v=6e43687e","packs/arena-colosseum.pck?v=48e679d4","packs/boar.etc2.pck?v=36a3f954","packs/boar.s3tc.pck?v=54737b71","packs/golem.etc2.pck?v=fabe0ca8","packs/golem.s3tc.pck?v=e4e33107","packs/hikari.etc2.pck?v=f84e47ae","packs/hikari.s3tc.pck?v=9e221dce","packs/hitomi.etc2.pck?v=efcfcfc3","packs/hitomi.s3tc.pck?v=f95bbd95","packs/kaiyo.etc2.pck?v=60966b74","packs/kaiyo.s3tc.pck?v=21621199","packs/kinu.etc2.pck?v=9813dbc4","packs/kinu.s3tc.pck?v=7781502b","packs/late.pck?v=c95ec84e","packs/matsuko.etc2.pck?v=bf77bb0d","packs/matsuko.s3tc.pck?v=113d9cf9","packs/music-peritunematerial-battlefield4.pck?v=72f12b11","packs/music-peritunematerial-breakthrough.pck?v=0228f4b1","packs/music-peritunematerial-crisis.pck?v=f60a242e","packs/music-peritunematerial-fight.pck?v=115faa22","packs/nishi.etc2.pck?v=adf69849","packs/nishi.s3tc.pck?v=591d2a12","packs/reiko.etc2.pck?v=c155323f","packs/reiko.s3tc.pck?v=ed5bcf86","packs/sounds.pck?v=78d70481","packs/sumiko.etc2.pck?v=57b2cdbc","packs/sumiko.s3tc.pck?v=8a121a43","packs/thorn.etc2.pck?v=1710fa83","packs/thorn.s3tc.pck?v=7b8745a2","packs/tiger.etc2.pck?v=826d77f3","packs/tiger.s3tc.pck?v=eff3b070","packs/umi.etc2.pck?v=98bee853","packs/umi.s3tc.pck?v=036e96bd","packs/weapons.etc2.pck?v=57533203","packs/weapons.s3tc.pck?v=10cd7a39","packs/youta.etc2.pck?v=d31ee4a4","packs/youta.s3tc.pck?v=1a1191c6","packs/yuuka.etc2.pck?v=02679410","packs/yuuka.s3tc.pck?v=96215c18"]);

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE);
      for (const request of await cache.keys()) if (!FILES.has(request.url.slice(self.registration.scope.length))) await cache.delete(request);
      await self.clients.claim();
    })(),
  );
});
self.addEventListener("fetch", (event) => {
  const rel = event.request.url.startsWith(self.registration.scope) ? event.request.url.slice(self.registration.scope.length) : "";
  if (event.request.method !== "GET" || !FILES.has(rel)) return;
  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE);
      const kept = await cache.match(event.request);
      if (kept) return kept;
      const answer = await fetch(event.request);
      if (answer.status === 200) event.waitUntil(cache.put(event.request, answer.clone()).catch(() => undefined));
      return answer;
    })(),
  );
});
