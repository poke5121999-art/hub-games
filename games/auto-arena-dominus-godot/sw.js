// Keeps this build's files for the next visit (decision web.hub-boot). Only files named with their content's hash
// (`?v=`) are served from the cache, so an answer is never stale; index.html always comes from the network. A new build's
// worker drops the files the new build no longer names.
const CACHE = "aa-dominus-godot";
const FILES = new Set(["index.js?v=d58a8d97","index.pck.gz?v=ca456ea5","index.wasm.gz?v=9eee8c6b","local-server.js?v=d2c8856f","planner.js?v=84fe01ac","plan-data.json?v=6d328264","gl-warm.js?v=f8f02b01","gl-programs.json?v=f8f02b01","packs/arena-arena_1.pck.gz?v=5e876836","packs/arena-arena_2.pck.gz?v=d7a6dabd","packs/arena-arena_3.pck.gz?v=0abb5eb0","packs/arena-arena_4.pck.gz?v=b80dfbbf","packs/arena-arena_5.pck.gz?v=65a91c2b","packs/arena-arena_6.pck.gz?v=ed0c8cc9","packs/arena-arena_7.pck.gz?v=6e43687e","packs/arena-colosseum.pck.gz?v=48e679d4","packs/boar.etc2.pck.gz?v=2ac97c37","packs/boar.s3tc.pck.gz?v=69732c8f","packs/golem.etc2.pck.gz?v=f7fe8c94","packs/golem.s3tc.pck.gz?v=49a7c19b","packs/hikari.etc2.pck.gz?v=cd17c80d","packs/hikari.s3tc.pck.gz?v=c280ee2b","packs/hitomi.etc2.pck.gz?v=56945277","packs/hitomi.s3tc.pck.gz?v=76789dd6","packs/kaiyo.etc2.pck.gz?v=ac7fb01f","packs/kaiyo.s3tc.pck.gz?v=b6e07953","packs/kinu.etc2.pck.gz?v=871b9181","packs/kinu.s3tc.pck.gz?v=93a3721f","packs/late.pck.gz?v=fea8edce","packs/matsuko.etc2.pck.gz?v=29edf977","packs/matsuko.s3tc.pck.gz?v=147c1eb0","packs/moves-axe.pck.gz?v=60b7129a","packs/moves-banana.pck.gz?v=164d1f33","packs/moves-baton.pck.gz?v=e5bcdfff","packs/moves-beer-bottle.pck.gz?v=b1b03534","packs/moves-broadsword.pck.gz?v=38066f8f","packs/moves-bumps.pck.gz?v=2fc01fed","packs/moves-dagger.pck.gz?v=bb087279","packs/moves-dinosaur-bone.pck.gz?v=f115ab18","packs/moves-fan.pck.gz?v=f7062144","packs/moves-frying-pan.pck.gz?v=9b10a280","packs/moves-guitar.pck.gz?v=0691489a","packs/moves-hammer.pck.gz?v=79c1fdbc","packs/moves-katana.pck.gz?v=6df41c0f","packs/moves-keyboard.pck.gz?v=49c72154","packs/moves-lance.pck.gz?v=13c79259","packs/moves-mace.pck.gz?v=aa9a4836","packs/moves-money.pck.gz?v=561cd614","packs/moves-sai.pck.gz?v=4594aed8","packs/moves-scimitar.pck.gz?v=70ab3fa5","packs/moves-scythe.pck.gz?v=d62e78c0","packs/moves-shuriken.pck.gz?v=124482c9","packs/music-peritunematerial-battlefield4.pck.gz?v=72f12b11","packs/music-peritunematerial-breakthrough.pck.gz?v=0228f4b1","packs/music-peritunematerial-crisis.pck.gz?v=f60a242e","packs/music-peritunematerial-fight.pck.gz?v=115faa22","packs/nishi.etc2.pck.gz?v=fb09ca7c","packs/nishi.s3tc.pck.gz?v=d9ccca9b","packs/reiko.etc2.pck.gz?v=fa381a6f","packs/reiko.s3tc.pck.gz?v=65edb21e","packs/sounds.pck.gz?v=78d70481","packs/sumiko.etc2.pck.gz?v=a4d79570","packs/sumiko.s3tc.pck.gz?v=279ec2d1","packs/thorn.etc2.pck.gz?v=f04beb8d","packs/thorn.s3tc.pck.gz?v=2e470c2d","packs/tiger.etc2.pck.gz?v=cdf71d88","packs/tiger.s3tc.pck.gz?v=1d6b4800","packs/umi.etc2.pck.gz?v=c98fc96f","packs/umi.s3tc.pck.gz?v=e86a0b66","packs/vs-hikari.pck.gz?v=120df608","packs/vs-hitomi.pck.gz?v=0a193bc5","packs/vs-kaiyo.pck.gz?v=e1139ad0","packs/vs-kinu.pck.gz?v=36d05048","packs/vs-matsuko.pck.gz?v=7cdf0329","packs/vs-nishi.pck.gz?v=00781adb","packs/vs-reiko.pck.gz?v=31b32630","packs/vs-sumiko.pck.gz?v=55d9bb9a","packs/vs-umi.pck.gz?v=ea8730f0","packs/vs-youta.pck.gz?v=d7e9e261","packs/vs-yuuka.pck.gz?v=a20d9e5a","packs/vs.pck.gz?v=391ba5f1","packs/weapons.etc2.pck.gz?v=7ffb9ced","packs/weapons.s3tc.pck.gz?v=e84563ce","packs/youta.etc2.pck.gz?v=f8e69822","packs/youta.s3tc.pck.gz?v=642ec32e","packs/yuuka.etc2.pck.gz?v=30ce6033","packs/yuuka.s3tc.pck.gz?v=26610da5"]);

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
