// Keeps this build's files for the next visit (decision web.hub-boot). Only files named with their content's hash
// (`?v=`) are served from the cache, so an answer is never stale; index.html always comes from the network. A new build's
// worker drops the files the new build no longer names.
const CACHE = "aa-dominus-godot";
const FILES = new Set(["index.js?v=d58a8d97","index.pck.gz?v=a56a0aca","index.wasm.gz?v=9eee8c6b","local-server.js?v=d2c8856f","planner.js?v=84fe01ac","plan-data.json?v=f3901391","gl-warm.js?v=f8f02b01","gl-programs.json?v=f8f02b01","packs/arena-arena_1.5e876836.pck.gz","packs/arena-arena_2.d7a6dabd.pck.gz","packs/arena-arena_3.0abb5eb0.pck.gz","packs/arena-arena_4.b80dfbbf.pck.gz","packs/arena-arena_5.65a91c2b.pck.gz","packs/arena-arena_6.ed0c8cc9.pck.gz","packs/arena-arena_7.6e43687e.pck.gz","packs/arena-colosseum.48e679d4.pck.gz","packs/boar.etc2.0a03e131.pck.gz","packs/boar.s3tc.d5fc6718.pck.gz","packs/golem.etc2.e5c08713.pck.gz","packs/golem.s3tc.a3862756.pck.gz","packs/hikari.etc2.ea930a37.pck.gz","packs/hikari.s3tc.03682aee.pck.gz","packs/hitomi.etc2.413f2c10.pck.gz","packs/hitomi.s3tc.6cba2f34.pck.gz","packs/kaiyo.etc2.3657bacc.pck.gz","packs/kaiyo.s3tc.37e0561b.pck.gz","packs/kinu.etc2.b3a42882.pck.gz","packs/kinu.s3tc.b88873cb.pck.gz","packs/late.fea8edce.pck.gz","packs/matsuko.etc2.45d2973d.pck.gz","packs/matsuko.s3tc.eb385962.pck.gz","packs/moves-axe.60b7129a.pck.gz","packs/moves-banana.164d1f33.pck.gz","packs/moves-baton.e5bcdfff.pck.gz","packs/moves-beer-bottle.b1b03534.pck.gz","packs/moves-broadsword.38066f8f.pck.gz","packs/moves-bumps.2fc01fed.pck.gz","packs/moves-dagger.bb087279.pck.gz","packs/moves-dinosaur-bone.f115ab18.pck.gz","packs/moves-fan.f7062144.pck.gz","packs/moves-frying-pan.9b10a280.pck.gz","packs/moves-guitar.0691489a.pck.gz","packs/moves-hammer.79c1fdbc.pck.gz","packs/moves-katana.6df41c0f.pck.gz","packs/moves-keyboard.49c72154.pck.gz","packs/moves-lance.13c79259.pck.gz","packs/moves-mace.aa9a4836.pck.gz","packs/moves-money.561cd614.pck.gz","packs/moves-sai.4594aed8.pck.gz","packs/moves-scimitar.70ab3fa5.pck.gz","packs/moves-scythe.d62e78c0.pck.gz","packs/moves-shuriken.124482c9.pck.gz","packs/music-peritunematerial-battlefield4.72f12b11.pck.gz","packs/music-peritunematerial-breakthrough.0228f4b1.pck.gz","packs/music-peritunematerial-crisis.f60a242e.pck.gz","packs/music-peritunematerial-fight.115faa22.pck.gz","packs/nishi.etc2.3791cf04.pck.gz","packs/nishi.s3tc.5f55dc06.pck.gz","packs/reiko.etc2.459b0ede.pck.gz","packs/reiko.s3tc.8f8bc972.pck.gz","packs/sounds.78d70481.pck.gz","packs/sumiko.etc2.4456d3be.pck.gz","packs/sumiko.s3tc.e3bd71f8.pck.gz","packs/thorn.etc2.d4d9e0f8.pck.gz","packs/thorn.s3tc.fd385a60.pck.gz","packs/tiger.etc2.f57b7c5b.pck.gz","packs/tiger.s3tc.de742789.pck.gz","packs/umi.etc2.35ad99c9.pck.gz","packs/umi.s3tc.fca4fb96.pck.gz","packs/vs-hikari.120df608.pck.gz","packs/vs-hitomi.0a193bc5.pck.gz","packs/vs-kaiyo.e1139ad0.pck.gz","packs/vs-kinu.36d05048.pck.gz","packs/vs-matsuko.7cdf0329.pck.gz","packs/vs-nishi.00781adb.pck.gz","packs/vs-reiko.31b32630.pck.gz","packs/vs-sumiko.55d9bb9a.pck.gz","packs/vs-umi.ea8730f0.pck.gz","packs/vs-youta.d7e9e261.pck.gz","packs/vs-yuuka.a20d9e5a.pck.gz","packs/vs.391ba5f1.pck.gz","packs/weapons.etc2.021b70b2.pck.gz","packs/weapons.s3tc.91741c8d.pck.gz","packs/youta.etc2.1b5f3a70.pck.gz","packs/youta.s3tc.c230153f.pck.gz","packs/yuuka.etc2.14eee8a5.pck.gz","packs/yuuka.s3tc.815df16d.pck.gz"]);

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
