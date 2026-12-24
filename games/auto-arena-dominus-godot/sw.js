// Keeps this build's files for the next visit (decision web.hub-boot). Only files named with their content's hash
// (`?v=`) are served from the cache, so an answer is never stale; index.html always comes from the network. A new build's
// worker drops the files the new build no longer names.
const CACHE = "aa-dominus-godot";
const FILES = new Set(["index.js?v=982eefef","index.pck.gz?v=9c606d73","index.wasm.gz?v=25e87dd2","local-server.js?v=d2c8856f","gl-warm.js?v=338bf7d4","gl-programs.json?v=338bf7d4","packs/arena-arena_1.pck.gz?v=5e876836","packs/arena-arena_2.pck.gz?v=d7a6dabd","packs/arena-arena_3.pck.gz?v=0abb5eb0","packs/arena-arena_4.pck.gz?v=b80dfbbf","packs/arena-arena_5.pck.gz?v=65a91c2b","packs/arena-arena_6.pck.gz?v=ed0c8cc9","packs/arena-arena_7.pck.gz?v=6e43687e","packs/arena-colosseum.pck.gz?v=48e679d4","packs/boar.etc2.pck.gz?v=0bb48d96","packs/boar.s3tc.pck.gz?v=bc8143b0","packs/golem.etc2.pck.gz?v=aba9c312","packs/golem.s3tc.pck.gz?v=b1a56041","packs/hikari.etc2.pck.gz?v=ae41f48b","packs/hikari.s3tc.pck.gz?v=d0ee0d38","packs/hitomi.etc2.pck.gz?v=a7f3b3c2","packs/hitomi.s3tc.pck.gz?v=73d87433","packs/kaiyo.etc2.pck.gz?v=253fd35b","packs/kaiyo.s3tc.pck.gz?v=23160fbc","packs/kinu.etc2.pck.gz?v=18bd79f1","packs/kinu.s3tc.pck.gz?v=f608f4de","packs/late.pck.gz?v=c8c996de","packs/matsuko.etc2.pck.gz?v=0a8a7c29","packs/matsuko.s3tc.pck.gz?v=5c614557","packs/moves-axe.pck.gz?v=93701a66","packs/moves-banana.pck.gz?v=4f6795ed","packs/moves-baton.pck.gz?v=6bfd0704","packs/moves-beer-bottle.pck.gz?v=49f43f99","packs/moves-broadsword.pck.gz?v=7351ba8d","packs/moves-bumps.pck.gz?v=bde7afd9","packs/moves-dagger.pck.gz?v=ea65702a","packs/moves-dinosaur-bone.pck.gz?v=d3711f8e","packs/moves-fan.pck.gz?v=d1d9fd2d","packs/moves-frying-pan.pck.gz?v=f578d0b7","packs/moves-guitar.pck.gz?v=b3f8a035","packs/moves-hammer.pck.gz?v=f1a16d6c","packs/moves-katana.pck.gz?v=e4f91c5d","packs/moves-keyboard.pck.gz?v=d2283274","packs/moves-lance.pck.gz?v=795f6fed","packs/moves-mace.pck.gz?v=985fcf5c","packs/moves-money.pck.gz?v=6de08309","packs/moves-sai.pck.gz?v=18230604","packs/moves-scimitar.pck.gz?v=163c7814","packs/moves-scythe.pck.gz?v=37d6cad1","packs/moves-shuriken.pck.gz?v=57346009","packs/music-peritunematerial-battlefield4.pck.gz?v=72f12b11","packs/music-peritunematerial-breakthrough.pck.gz?v=0228f4b1","packs/music-peritunematerial-crisis.pck.gz?v=f60a242e","packs/music-peritunematerial-fight.pck.gz?v=115faa22","packs/nishi.etc2.pck.gz?v=c26820f0","packs/nishi.s3tc.pck.gz?v=eec69da8","packs/reiko.etc2.pck.gz?v=f47ba7fc","packs/reiko.s3tc.pck.gz?v=9f70938e","packs/sounds.pck.gz?v=78d70481","packs/sumiko.etc2.pck.gz?v=3183cc2e","packs/sumiko.s3tc.pck.gz?v=a9737ee8","packs/thorn.etc2.pck.gz?v=c3392bc5","packs/thorn.s3tc.pck.gz?v=b4395e9a","packs/tiger.etc2.pck.gz?v=f146688a","packs/tiger.s3tc.pck.gz?v=f0b01ff0","packs/umi.etc2.pck.gz?v=bf329a88","packs/umi.s3tc.pck.gz?v=9da5e17a","packs/weapons.etc2.pck.gz?v=e593e66b","packs/weapons.s3tc.pck.gz?v=edd714e4","packs/youta.etc2.pck.gz?v=a1289125","packs/youta.s3tc.pck.gz?v=9dee6173","packs/yuuka.etc2.pck.gz?v=31fb5e0e","packs/yuuka.s3tc.pck.gz?v=26ec2f45"]);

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
