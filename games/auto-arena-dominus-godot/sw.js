// Keeps this build's files for the next visit (decision web.hub-boot). Only files named with their content's hash
// (`?v=`) are served from the cache, so an answer is never stale; index.html always comes from the network. A new build's
// worker drops the files the new build no longer names.
const CACHE = "aa-dominus-godot";
const FILES = new Set(["index.js?v=92672e1e","index.pck.gz?v=89501376","index.wasm.gz?v=81c90f77","local-server.js?v=41a511eb","gl-warm.js?v=9dc806d8","gl-programs.json?v=9dc806d8","packs/arena-arena_1.pck.gz?v=5e876836","packs/arena-arena_2.pck.gz?v=d7a6dabd","packs/arena-arena_3.pck.gz?v=0abb5eb0","packs/arena-arena_4.pck.gz?v=b80dfbbf","packs/arena-arena_5.pck.gz?v=65a91c2b","packs/arena-arena_6.pck.gz?v=ed0c8cc9","packs/arena-arena_7.pck.gz?v=6e43687e","packs/arena-colosseum.pck.gz?v=48e679d4","packs/boar.etc2.pck.gz?v=0bb48d96","packs/boar.s3tc.pck.gz?v=bc8143b0","packs/golem.etc2.pck.gz?v=aba9c312","packs/golem.s3tc.pck.gz?v=b1a56041","packs/hikari.etc2.pck.gz?v=f96f095f","packs/hikari.s3tc.pck.gz?v=274ddd0f","packs/hitomi.etc2.pck.gz?v=5287d723","packs/hitomi.s3tc.pck.gz?v=49e51c4b","packs/kaiyo.etc2.pck.gz?v=93434908","packs/kaiyo.s3tc.pck.gz?v=f5fb014c","packs/kinu.etc2.pck.gz?v=f1f5506c","packs/kinu.s3tc.pck.gz?v=99f9b531","packs/late.pck.gz?v=4b3f532a","packs/matsuko.etc2.pck.gz?v=388200ca","packs/matsuko.s3tc.pck.gz?v=b6c13596","packs/moves-axe.pck.gz?v=eef56de4","packs/moves-banana.pck.gz?v=0ba9dd31","packs/moves-baton.pck.gz?v=3e0c5f99","packs/moves-beer-bottle.pck.gz?v=13d542d4","packs/moves-broadsword.pck.gz?v=68c42a18","packs/moves-bumps.pck.gz?v=8670c3e9","packs/moves-dagger.pck.gz?v=57677e7a","packs/moves-dinosaur-bone.pck.gz?v=b527ab1a","packs/moves-fan.pck.gz?v=e4553b7e","packs/moves-frying-pan.pck.gz?v=511f77cc","packs/moves-guitar.pck.gz?v=7b6862c2","packs/moves-hammer.pck.gz?v=a047e4e2","packs/moves-katana.pck.gz?v=4b8b9ef1","packs/moves-keyboard.pck.gz?v=2768ce53","packs/moves-lance.pck.gz?v=f7d87228","packs/moves-mace.pck.gz?v=040f3f51","packs/moves-money.pck.gz?v=6d5e79d6","packs/moves-sai.pck.gz?v=c20c83a7","packs/moves-scimitar.pck.gz?v=b76df718","packs/moves-scythe.pck.gz?v=3caa18f0","packs/moves-shuriken.pck.gz?v=3e8a051b","packs/music-peritunematerial-battlefield4.pck.gz?v=72f12b11","packs/music-peritunematerial-breakthrough.pck.gz?v=0228f4b1","packs/music-peritunematerial-crisis.pck.gz?v=f60a242e","packs/music-peritunematerial-fight.pck.gz?v=115faa22","packs/nishi.etc2.pck.gz?v=2a2b26ff","packs/nishi.s3tc.pck.gz?v=8cfe5941","packs/reiko.etc2.pck.gz?v=51a2950a","packs/reiko.s3tc.pck.gz?v=b84ee7e8","packs/sounds.pck.gz?v=78d70481","packs/sumiko.etc2.pck.gz?v=a3c90b0a","packs/sumiko.s3tc.pck.gz?v=1ce5fd87","packs/thorn.etc2.pck.gz?v=c3392bc5","packs/thorn.s3tc.pck.gz?v=b4395e9a","packs/tiger.etc2.pck.gz?v=f146688a","packs/tiger.s3tc.pck.gz?v=f0b01ff0","packs/umi.etc2.pck.gz?v=ec2b4b41","packs/umi.s3tc.pck.gz?v=bbf6fe94","packs/weapons.etc2.pck.gz?v=a103159c","packs/weapons.s3tc.pck.gz?v=96bfc805","packs/youta.etc2.pck.gz?v=a14acad7","packs/youta.s3tc.pck.gz?v=1feed65b","packs/yuuka.etc2.pck.gz?v=857d1ffb","packs/yuuka.s3tc.pck.gz?v=b25f99a7"]);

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
