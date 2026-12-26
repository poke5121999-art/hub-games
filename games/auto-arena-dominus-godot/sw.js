// Keeps this build's files for the next visit (decision web.hub-boot). Only files named with their content's hash
// (`?v=`) are served from the cache, so an answer is never stale; index.html always comes from the network. A new build's
// worker drops the files the new build no longer names.
const CACHE = "aa-dominus-godot";
const FILES = new Set(["index.js?v=d58a8d97","index.pck.gz?v=c86e96a8","index.wasm.gz?v=9eee8c6b","local-server.js?v=d2c8856f","planner.js?v=156d5c53","plan-data.json?v=189ee1f9","gl-warm.js?v=61ee0f5b","gl-programs.json?v=61ee0f5b","packs/arena-arena_1.pck.gz?v=5e876836","packs/arena-arena_2.pck.gz?v=d7a6dabd","packs/arena-arena_3.pck.gz?v=0abb5eb0","packs/arena-arena_4.pck.gz?v=b80dfbbf","packs/arena-arena_5.pck.gz?v=65a91c2b","packs/arena-arena_6.pck.gz?v=ed0c8cc9","packs/arena-arena_7.pck.gz?v=6e43687e","packs/arena-colosseum.pck.gz?v=48e679d4","packs/boar.etc2.pck.gz?v=0bb48d96","packs/boar.s3tc.pck.gz?v=bc8143b0","packs/golem.etc2.pck.gz?v=aba9c312","packs/golem.s3tc.pck.gz?v=b1a56041","packs/hikari.etc2.pck.gz?v=26e5b5d5","packs/hikari.s3tc.pck.gz?v=f6fd27c0","packs/hitomi.etc2.pck.gz?v=e7e78891","packs/hitomi.s3tc.pck.gz?v=1a73aca8","packs/kaiyo.etc2.pck.gz?v=394858b1","packs/kaiyo.s3tc.pck.gz?v=b8381a43","packs/kinu.etc2.pck.gz?v=a71adb40","packs/kinu.s3tc.pck.gz?v=c7a20c3e","packs/late.pck.gz?v=fea8edce","packs/matsuko.etc2.pck.gz?v=a8711df5","packs/matsuko.s3tc.pck.gz?v=d08b2ddc","packs/moves-axe.pck.gz?v=ef94101a","packs/moves-banana.pck.gz?v=a7b4675c","packs/moves-baton.pck.gz?v=9e61c9d0","packs/moves-beer-bottle.pck.gz?v=a3ed7fad","packs/moves-broadsword.pck.gz?v=e9757e46","packs/moves-bumps.pck.gz?v=ef12fdb1","packs/moves-dagger.pck.gz?v=166112e2","packs/moves-dinosaur-bone.pck.gz?v=d3c2fd42","packs/moves-fan.pck.gz?v=eec2413a","packs/moves-frying-pan.pck.gz?v=ffcbd72c","packs/moves-guitar.pck.gz?v=9ff3c95c","packs/moves-hammer.pck.gz?v=e3434e13","packs/moves-katana.pck.gz?v=8b325b9c","packs/moves-keyboard.pck.gz?v=650bb414","packs/moves-lance.pck.gz?v=3bfae9f3","packs/moves-mace.pck.gz?v=a4b341e8","packs/moves-money.pck.gz?v=aebaa720","packs/moves-sai.pck.gz?v=fde69ee5","packs/moves-scimitar.pck.gz?v=0790b6f9","packs/moves-scythe.pck.gz?v=1028b06f","packs/moves-shuriken.pck.gz?v=7d5c7bf1","packs/music-peritunematerial-battlefield4.pck.gz?v=72f12b11","packs/music-peritunematerial-breakthrough.pck.gz?v=0228f4b1","packs/music-peritunematerial-crisis.pck.gz?v=f60a242e","packs/music-peritunematerial-fight.pck.gz?v=115faa22","packs/nishi.etc2.pck.gz?v=99593ade","packs/nishi.s3tc.pck.gz?v=287dd6be","packs/reiko.etc2.pck.gz?v=0737f4d2","packs/reiko.s3tc.pck.gz?v=ed5994ec","packs/sounds.pck.gz?v=78d70481","packs/sumiko.etc2.pck.gz?v=70e3cbd0","packs/sumiko.s3tc.pck.gz?v=52477712","packs/thorn.etc2.pck.gz?v=c3392bc5","packs/thorn.s3tc.pck.gz?v=b4395e9a","packs/tiger.etc2.pck.gz?v=f146688a","packs/tiger.s3tc.pck.gz?v=f0b01ff0","packs/umi.etc2.pck.gz?v=8a9bef1c","packs/umi.s3tc.pck.gz?v=54fc5194","packs/vs-hikari.pck.gz?v=120df608","packs/vs-hitomi.pck.gz?v=0a193bc5","packs/vs-kaiyo.pck.gz?v=e1139ad0","packs/vs-kinu.pck.gz?v=36d05048","packs/vs-matsuko.pck.gz?v=7cdf0329","packs/vs-nishi.pck.gz?v=00781adb","packs/vs-reiko.pck.gz?v=31b32630","packs/vs-sumiko.pck.gz?v=55d9bb9a","packs/vs-umi.pck.gz?v=ea8730f0","packs/vs-youta.pck.gz?v=d7e9e261","packs/vs-yuuka.pck.gz?v=a20d9e5a","packs/vs.pck.gz?v=391ba5f1","packs/weapons.etc2.pck.gz?v=e593e66b","packs/weapons.s3tc.pck.gz?v=edd714e4","packs/youta.etc2.pck.gz?v=c3667878","packs/youta.s3tc.pck.gz?v=0cf549fe","packs/yuuka.etc2.pck.gz?v=d1062232","packs/yuuka.s3tc.pck.gz?v=1270df55"]);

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
