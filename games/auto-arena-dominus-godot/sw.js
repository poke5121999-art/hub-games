// Keeps this build's files for the next visit (decision web.hub-boot). Only files named with their content's hash
// (`?v=`) are served from the cache, so an answer is never stale; index.html always comes from the network. A new build's
// worker drops the files the new build no longer names.
const CACHE = "aa-dominus-godot";
const FILES = new Set(["index.js?v=982eefef","index.pck.gz?v=c8199da1","index.wasm.gz?v=81c90f77","local-server.js?v=d0a40ad6","gl-warm.js?v=338bf7d4","gl-programs.json?v=338bf7d4","packs/arena-arena_1.pck.gz?v=5e876836","packs/arena-arena_2.pck.gz?v=d7a6dabd","packs/arena-arena_3.pck.gz?v=0abb5eb0","packs/arena-arena_4.pck.gz?v=b80dfbbf","packs/arena-arena_5.pck.gz?v=65a91c2b","packs/arena-arena_6.pck.gz?v=ed0c8cc9","packs/arena-arena_7.pck.gz?v=6e43687e","packs/arena-colosseum.pck.gz?v=48e679d4","packs/boar.etc2.pck.gz?v=1b9aaca1","packs/boar.s3tc.pck.gz?v=f1c6bb77","packs/golem.etc2.pck.gz?v=83f0c92f","packs/golem.s3tc.pck.gz?v=db1cbe86","packs/hikari.etc2.pck.gz?v=8e2a4a69","packs/hikari.s3tc.pck.gz?v=eb643fc0","packs/hitomi.etc2.pck.gz?v=684145fa","packs/hitomi.s3tc.pck.gz?v=41c1ee4d","packs/kaiyo.etc2.pck.gz?v=d73f684f","packs/kaiyo.s3tc.pck.gz?v=0e1515bd","packs/kinu.etc2.pck.gz?v=c1551ece","packs/kinu.s3tc.pck.gz?v=3ee240ce","packs/late.pck.gz?v=c8c996de","packs/matsuko.etc2.pck.gz?v=c6aa59f3","packs/matsuko.s3tc.pck.gz?v=1e3226c5","packs/moves-axe.pck.gz?v=eef56de4","packs/moves-banana.pck.gz?v=0ba9dd31","packs/moves-baton.pck.gz?v=3e0c5f99","packs/moves-beer-bottle.pck.gz?v=13d542d4","packs/moves-broadsword.pck.gz?v=68c42a18","packs/moves-bumps.pck.gz?v=8670c3e9","packs/moves-dagger.pck.gz?v=57677e7a","packs/moves-dinosaur-bone.pck.gz?v=b527ab1a","packs/moves-fan.pck.gz?v=e4553b7e","packs/moves-frying-pan.pck.gz?v=511f77cc","packs/moves-guitar.pck.gz?v=a45da0c2","packs/moves-hammer.pck.gz?v=a047e4e2","packs/moves-katana.pck.gz?v=4b8b9ef1","packs/moves-keyboard.pck.gz?v=2768ce53","packs/moves-lance.pck.gz?v=f7d87228","packs/moves-mace.pck.gz?v=040f3f51","packs/moves-money.pck.gz?v=6d5e79d6","packs/moves-sai.pck.gz?v=c20c83a7","packs/moves-scimitar.pck.gz?v=b76df718","packs/moves-scythe.pck.gz?v=3caa18f0","packs/moves-shuriken.pck.gz?v=3e8a051b","packs/music-peritunematerial-battlefield4.pck.gz?v=72f12b11","packs/music-peritunematerial-breakthrough.pck.gz?v=0228f4b1","packs/music-peritunematerial-crisis.pck.gz?v=f60a242e","packs/music-peritunematerial-fight.pck.gz?v=115faa22","packs/nishi.etc2.pck.gz?v=8d327a29","packs/nishi.s3tc.pck.gz?v=57115d0e","packs/reiko.etc2.pck.gz?v=1f67e707","packs/reiko.s3tc.pck.gz?v=441facc9","packs/sounds.pck.gz?v=78d70481","packs/sumiko.etc2.pck.gz?v=ce8815b5","packs/sumiko.s3tc.pck.gz?v=25100453","packs/thorn.etc2.pck.gz?v=8e705670","packs/thorn.s3tc.pck.gz?v=b750c6e1","packs/tiger.etc2.pck.gz?v=ae91dca2","packs/tiger.s3tc.pck.gz?v=adc8588e","packs/umi.etc2.pck.gz?v=4c49ec84","packs/umi.s3tc.pck.gz?v=6ee83641","packs/weapons.etc2.pck.gz?v=dae782af","packs/weapons.s3tc.pck.gz?v=9a657c2b","packs/youta.etc2.pck.gz?v=80ee22d9","packs/youta.s3tc.pck.gz?v=e10b98dc","packs/yuuka.etc2.pck.gz?v=a7e08e6e","packs/yuuka.s3tc.pck.gz?v=bc4142b2"]);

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
