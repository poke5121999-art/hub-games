// Keeps this build's files for the next visit (decision web.hub-boot). Only files named with their content's hash
// (`?v=`) are served from the cache, so an answer is never stale; index.html always comes from the network. A new build's
// worker drops the files the new build no longer names.
const CACHE = "aa-dominus-godot";
const FILES = new Set(["index.js?v=d58a8d97","index.pck.gz?v=c0d01444","index.wasm.gz?v=9eee8c6b","local-server.js?v=d2c8856f","planner.js?v=98189845","plan-data.json?v=530b59c9","gl-warm.js?v=61ee0f5b","gl-programs.json?v=61ee0f5b","packs/arena-arena_1.pck.gz?v=5e876836","packs/arena-arena_2.pck.gz?v=d7a6dabd","packs/arena-arena_3.pck.gz?v=0abb5eb0","packs/arena-arena_4.pck.gz?v=b80dfbbf","packs/arena-arena_5.pck.gz?v=65a91c2b","packs/arena-arena_6.pck.gz?v=ed0c8cc9","packs/arena-arena_7.pck.gz?v=6e43687e","packs/arena-colosseum.pck.gz?v=48e679d4","packs/boar.etc2.pck.gz?v=827d76bf","packs/boar.s3tc.pck.gz?v=93e9cf83","packs/golem.etc2.pck.gz?v=12a28c2c","packs/golem.s3tc.pck.gz?v=7d29b172","packs/hikari.etc2.pck.gz?v=8fc442e7","packs/hikari.s3tc.pck.gz?v=e2ab21ac","packs/hitomi.etc2.pck.gz?v=8554ed2d","packs/hitomi.s3tc.pck.gz?v=2170cb89","packs/kaiyo.etc2.pck.gz?v=333f38f1","packs/kaiyo.s3tc.pck.gz?v=eba83d17","packs/kinu.etc2.pck.gz?v=e99d7a9e","packs/kinu.s3tc.pck.gz?v=5c17cc7e","packs/late.pck.gz?v=0cb4a737","packs/matsuko.etc2.pck.gz?v=90e711aa","packs/matsuko.s3tc.pck.gz?v=87024cb8","packs/moves-axe.pck.gz?v=cbd9f210","packs/moves-banana.pck.gz?v=ed3a86b6","packs/moves-baton.pck.gz?v=43e1ec8b","packs/moves-beer-bottle.pck.gz?v=ff8d8f3b","packs/moves-broadsword.pck.gz?v=56d7f4aa","packs/moves-bumps.pck.gz?v=7265e6b7","packs/moves-dagger.pck.gz?v=9c9ab643","packs/moves-dinosaur-bone.pck.gz?v=fd1e25a3","packs/moves-fan.pck.gz?v=d29e7125","packs/moves-frying-pan.pck.gz?v=766f23e0","packs/moves-guitar.pck.gz?v=920689dc","packs/moves-hammer.pck.gz?v=72a6e469","packs/moves-katana.pck.gz?v=72cdb05c","packs/moves-keyboard.pck.gz?v=cbd348ce","packs/moves-lance.pck.gz?v=cfe066ee","packs/moves-mace.pck.gz?v=b8bbecfd","packs/moves-money.pck.gz?v=7829aa36","packs/moves-sai.pck.gz?v=44db28b6","packs/moves-scimitar.pck.gz?v=e8cef0ad","packs/moves-scythe.pck.gz?v=ae0e693c","packs/moves-shuriken.pck.gz?v=f4f6b544","packs/music-peritunematerial-battlefield4.pck.gz?v=72f12b11","packs/music-peritunematerial-breakthrough.pck.gz?v=0228f4b1","packs/music-peritunematerial-crisis.pck.gz?v=f60a242e","packs/music-peritunematerial-fight.pck.gz?v=115faa22","packs/nishi.etc2.pck.gz?v=aad2f133","packs/nishi.s3tc.pck.gz?v=398e5f8a","packs/reiko.etc2.pck.gz?v=ed2033f8","packs/reiko.s3tc.pck.gz?v=b2759c86","packs/sounds.pck.gz?v=78d70481","packs/sumiko.etc2.pck.gz?v=92fb8c60","packs/sumiko.s3tc.pck.gz?v=3af5d248","packs/thorn.etc2.pck.gz?v=15250b4b","packs/thorn.s3tc.pck.gz?v=9624d42c","packs/tiger.etc2.pck.gz?v=a3a34d45","packs/tiger.s3tc.pck.gz?v=c554b950","packs/umi.etc2.pck.gz?v=2622b961","packs/umi.s3tc.pck.gz?v=fe16a878","packs/vs-hikari.pck.gz?v=120df608","packs/vs-hitomi.pck.gz?v=0a193bc5","packs/vs-kaiyo.pck.gz?v=e1139ad0","packs/vs-kinu.pck.gz?v=36d05048","packs/vs-matsuko.pck.gz?v=7cdf0329","packs/vs-nishi.pck.gz?v=00781adb","packs/vs-reiko.pck.gz?v=31b32630","packs/vs-sumiko.pck.gz?v=55d9bb9a","packs/vs-umi.pck.gz?v=ea8730f0","packs/vs-youta.pck.gz?v=d7e9e261","packs/vs-yuuka.pck.gz?v=a20d9e5a","packs/vs.pck.gz?v=391ba5f1","packs/weapons.etc2.pck.gz?v=7ac57bf9","packs/weapons.s3tc.pck.gz?v=ea854ff3","packs/youta.etc2.pck.gz?v=eed1741d","packs/youta.s3tc.pck.gz?v=e26b005d","packs/yuuka.etc2.pck.gz?v=6c4a9952","packs/yuuka.s3tc.pck.gz?v=d97a6c80"]);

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
