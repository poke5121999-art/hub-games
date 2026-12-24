// Keeps this build's files for the next visit (decision web.hub-boot). Only files named with their content's hash
// (`?v=`) are served from the cache, so an answer is never stale; index.html always comes from the network. A new build's
// worker drops the files the new build no longer names.
const CACHE = "aa-dominus-godot";
const FILES = new Set(["index.js?v=982eefef","index.pck.gz?v=01cc7048","index.wasm.gz?v=81c90f77","local-server.js?v=d2c8856f","gl-warm.js?v=338bf7d4","gl-programs.json?v=338bf7d4","packs/arena-arena_1.pck.gz?v=5e876836","packs/arena-arena_2.pck.gz?v=d7a6dabd","packs/arena-arena_3.pck.gz?v=0abb5eb0","packs/arena-arena_4.pck.gz?v=b80dfbbf","packs/arena-arena_5.pck.gz?v=65a91c2b","packs/arena-arena_6.pck.gz?v=ed0c8cc9","packs/arena-arena_7.pck.gz?v=6e43687e","packs/arena-colosseum.pck.gz?v=48e679d4","packs/boar.etc2.pck.gz?v=0bb48d96","packs/boar.s3tc.pck.gz?v=bc8143b0","packs/golem.etc2.pck.gz?v=aba9c312","packs/golem.s3tc.pck.gz?v=b1a56041","packs/hikari.etc2.pck.gz?v=d3c8a1d4","packs/hikari.s3tc.pck.gz?v=608d5ec1","packs/hitomi.etc2.pck.gz?v=4170e3f2","packs/hitomi.s3tc.pck.gz?v=42c246b9","packs/kaiyo.etc2.pck.gz?v=5bbd5d88","packs/kaiyo.s3tc.pck.gz?v=e19cd4af","packs/kinu.etc2.pck.gz?v=bcb77ddd","packs/kinu.s3tc.pck.gz?v=a0db8817","packs/late.pck.gz?v=c8c996de","packs/matsuko.etc2.pck.gz?v=bc58c275","packs/matsuko.s3tc.pck.gz?v=c6099643","packs/moves-axe.pck.gz?v=e8235b9d","packs/moves-banana.pck.gz?v=c155eff8","packs/moves-baton.pck.gz?v=18bc8210","packs/moves-beer-bottle.pck.gz?v=b394d940","packs/moves-broadsword.pck.gz?v=ba7ab69f","packs/moves-bumps.pck.gz?v=2727a1e1","packs/moves-dagger.pck.gz?v=11842ebc","packs/moves-dinosaur-bone.pck.gz?v=0cec1475","packs/moves-fan.pck.gz?v=2530787c","packs/moves-frying-pan.pck.gz?v=8708bfaf","packs/moves-guitar.pck.gz?v=879a3e7d","packs/moves-hammer.pck.gz?v=e662f6f7","packs/moves-katana.pck.gz?v=48809e21","packs/moves-keyboard.pck.gz?v=63583112","packs/moves-lance.pck.gz?v=915a7f5a","packs/moves-mace.pck.gz?v=ceec9519","packs/moves-money.pck.gz?v=513569c2","packs/moves-sai.pck.gz?v=f17d2f76","packs/moves-scimitar.pck.gz?v=e4ff7711","packs/moves-scythe.pck.gz?v=d5978f55","packs/moves-shuriken.pck.gz?v=48ffd295","packs/music-peritunematerial-battlefield4.pck.gz?v=72f12b11","packs/music-peritunematerial-breakthrough.pck.gz?v=0228f4b1","packs/music-peritunematerial-crisis.pck.gz?v=f60a242e","packs/music-peritunematerial-fight.pck.gz?v=115faa22","packs/nishi.etc2.pck.gz?v=9df665c5","packs/nishi.s3tc.pck.gz?v=0c74bc2a","packs/reiko.etc2.pck.gz?v=07d1e150","packs/reiko.s3tc.pck.gz?v=8482cf23","packs/sounds.pck.gz?v=78d70481","packs/sumiko.etc2.pck.gz?v=d39d5914","packs/sumiko.s3tc.pck.gz?v=f67e8d24","packs/thorn.etc2.pck.gz?v=c3392bc5","packs/thorn.s3tc.pck.gz?v=b4395e9a","packs/tiger.etc2.pck.gz?v=f146688a","packs/tiger.s3tc.pck.gz?v=f0b01ff0","packs/umi.etc2.pck.gz?v=2e435c94","packs/umi.s3tc.pck.gz?v=a5d5839f","packs/weapons.etc2.pck.gz?v=e593e66b","packs/weapons.s3tc.pck.gz?v=edd714e4","packs/youta.etc2.pck.gz?v=b99d68d6","packs/youta.s3tc.pck.gz?v=d7f3e404","packs/yuuka.etc2.pck.gz?v=d82b583b","packs/yuuka.s3tc.pck.gz?v=56e8ddde"]);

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
