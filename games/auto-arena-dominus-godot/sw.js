// Keeps this build's files for the next visit (decision web.hub-boot). Only files named with their content's hash
// (`?v=`) are served from the cache, so an answer is never stale; index.html always comes from the network. A new build's
// worker drops the files the new build no longer names.
const CACHE = "aa-dominus-godot";
const FILES = new Set(["index.js?v=982eefef","index.pck.gz?v=e7771805","index.wasm.gz?v=25e87dd2","local-server.js?v=d2c8856f","gl-warm.js?v=bccf02d1","gl-programs.json?v=bccf02d1","packs/arena-arena_1.pck.gz?v=5e876836","packs/arena-arena_2.pck.gz?v=d7a6dabd","packs/arena-arena_3.pck.gz?v=0abb5eb0","packs/arena-arena_4.pck.gz?v=b80dfbbf","packs/arena-arena_5.pck.gz?v=65a91c2b","packs/arena-arena_6.pck.gz?v=ed0c8cc9","packs/arena-arena_7.pck.gz?v=6e43687e","packs/arena-colosseum.pck.gz?v=48e679d4","packs/boar.etc2.pck.gz?v=0bb48d96","packs/boar.s3tc.pck.gz?v=bc8143b0","packs/golem.etc2.pck.gz?v=aba9c312","packs/golem.s3tc.pck.gz?v=b1a56041","packs/hikari.etc2.pck.gz?v=bd25df31","packs/hikari.s3tc.pck.gz?v=0dc369e1","packs/hitomi.etc2.pck.gz?v=6257f7f4","packs/hitomi.s3tc.pck.gz?v=3d701ca3","packs/kaiyo.etc2.pck.gz?v=95a20ebe","packs/kaiyo.s3tc.pck.gz?v=c79f0e46","packs/kinu.etc2.pck.gz?v=2e302ef4","packs/kinu.s3tc.pck.gz?v=e086c78d","packs/late.pck.gz?v=fea8edce","packs/matsuko.etc2.pck.gz?v=99967c75","packs/matsuko.s3tc.pck.gz?v=f2732650","packs/moves-axe.pck.gz?v=ad9f06fc","packs/moves-banana.pck.gz?v=05a214f2","packs/moves-baton.pck.gz?v=2a490c22","packs/moves-beer-bottle.pck.gz?v=05f9d58d","packs/moves-broadsword.pck.gz?v=447ebdc5","packs/moves-bumps.pck.gz?v=49783390","packs/moves-dagger.pck.gz?v=56cbf1d1","packs/moves-dinosaur-bone.pck.gz?v=e301cf33","packs/moves-fan.pck.gz?v=8779c258","packs/moves-frying-pan.pck.gz?v=25943993","packs/moves-guitar.pck.gz?v=dd87172a","packs/moves-hammer.pck.gz?v=831e1510","packs/moves-katana.pck.gz?v=4741b3f6","packs/moves-keyboard.pck.gz?v=f9f86b28","packs/moves-lance.pck.gz?v=0d6d2bab","packs/moves-mace.pck.gz?v=8226b322","packs/moves-money.pck.gz?v=1742bfc9","packs/moves-sai.pck.gz?v=ac42412a","packs/moves-scimitar.pck.gz?v=5dea94fc","packs/moves-scythe.pck.gz?v=45a1cdee","packs/moves-shuriken.pck.gz?v=4e9d1d0e","packs/music-peritunematerial-battlefield4.pck.gz?v=72f12b11","packs/music-peritunematerial-breakthrough.pck.gz?v=0228f4b1","packs/music-peritunematerial-crisis.pck.gz?v=f60a242e","packs/music-peritunematerial-fight.pck.gz?v=115faa22","packs/nishi.etc2.pck.gz?v=63b27fca","packs/nishi.s3tc.pck.gz?v=660c3fcc","packs/reiko.etc2.pck.gz?v=bf098f0f","packs/reiko.s3tc.pck.gz?v=d16b548c","packs/sounds.pck.gz?v=78d70481","packs/sumiko.etc2.pck.gz?v=2dd3ef9d","packs/sumiko.s3tc.pck.gz?v=cd703fe1","packs/thorn.etc2.pck.gz?v=c3392bc5","packs/thorn.s3tc.pck.gz?v=b4395e9a","packs/tiger.etc2.pck.gz?v=f146688a","packs/tiger.s3tc.pck.gz?v=f0b01ff0","packs/umi.etc2.pck.gz?v=191df2be","packs/umi.s3tc.pck.gz?v=531b4e24","packs/vs-hikari.pck.gz?v=120df608","packs/vs-hitomi.pck.gz?v=0a193bc5","packs/vs-kaiyo.pck.gz?v=e1139ad0","packs/vs-kinu.pck.gz?v=36d05048","packs/vs-matsuko.pck.gz?v=7cdf0329","packs/vs-nishi.pck.gz?v=00781adb","packs/vs-reiko.pck.gz?v=31b32630","packs/vs-sumiko.pck.gz?v=55d9bb9a","packs/vs-umi.pck.gz?v=ea8730f0","packs/vs-youta.pck.gz?v=d7e9e261","packs/vs-yuuka.pck.gz?v=a20d9e5a","packs/vs.pck.gz?v=391ba5f1","packs/weapons.etc2.pck.gz?v=e593e66b","packs/weapons.s3tc.pck.gz?v=edd714e4","packs/youta.etc2.pck.gz?v=c44b761b","packs/youta.s3tc.pck.gz?v=21f4eb59","packs/yuuka.etc2.pck.gz?v=44fbe5f2","packs/yuuka.s3tc.pck.gz?v=58ec64a3"]);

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
