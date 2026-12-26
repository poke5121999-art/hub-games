// Keeps this build's files for the next visit (decision web.hub-boot). Only files named with their content's hash
// (`?v=`) are served from the cache, so an answer is never stale; index.html always comes from the network. A new build's
// worker drops the files the new build no longer names.
const CACHE = "aa-dominus-godot";
const FILES = new Set(["index.js?v=d58a8d97","index.pck.gz?v=95ec7d6f","index.wasm.gz?v=9eee8c6b","local-server.js?v=d2c8856f","planner.js?v=156d5c53","plan-data.json?v=772ea07f","gl-warm.js?v=61ee0f5b","gl-programs.json?v=61ee0f5b","packs/arena-arena_1.pck.gz?v=5e876836","packs/arena-arena_2.pck.gz?v=d7a6dabd","packs/arena-arena_3.pck.gz?v=0abb5eb0","packs/arena-arena_4.pck.gz?v=b80dfbbf","packs/arena-arena_5.pck.gz?v=65a91c2b","packs/arena-arena_6.pck.gz?v=ed0c8cc9","packs/arena-arena_7.pck.gz?v=6e43687e","packs/arena-colosseum.pck.gz?v=48e679d4","packs/boar.etc2.pck.gz?v=2ac97c37","packs/boar.s3tc.pck.gz?v=69732c8f","packs/golem.etc2.pck.gz?v=f7fe8c94","packs/golem.s3tc.pck.gz?v=49a7c19b","packs/hikari.etc2.pck.gz?v=6c6f16e8","packs/hikari.s3tc.pck.gz?v=3f82bd43","packs/hitomi.etc2.pck.gz?v=483c1045","packs/hitomi.s3tc.pck.gz?v=232ce3f1","packs/kaiyo.etc2.pck.gz?v=c303c116","packs/kaiyo.s3tc.pck.gz?v=b9017943","packs/kinu.etc2.pck.gz?v=7bbf61ac","packs/kinu.s3tc.pck.gz?v=79e63483","packs/late.pck.gz?v=0cb4a737","packs/matsuko.etc2.pck.gz?v=f8d0586b","packs/matsuko.s3tc.pck.gz?v=b69f1a7a","packs/moves-axe.pck.gz?v=a7d2b3c3","packs/moves-banana.pck.gz?v=f6330ab5","packs/moves-baton.pck.gz?v=cb22c16b","packs/moves-beer-bottle.pck.gz?v=87b61c8f","packs/moves-broadsword.pck.gz?v=8c6bfffd","packs/moves-bumps.pck.gz?v=d91dc504","packs/moves-dagger.pck.gz?v=9ea2aa94","packs/moves-dinosaur-bone.pck.gz?v=df048abf","packs/moves-fan.pck.gz?v=4b0bed41","packs/moves-frying-pan.pck.gz?v=33fa7bec","packs/moves-guitar.pck.gz?v=220623b4","packs/moves-hammer.pck.gz?v=31192381","packs/moves-katana.pck.gz?v=4c48baff","packs/moves-keyboard.pck.gz?v=3c078700","packs/moves-lance.pck.gz?v=cf8bbbd4","packs/moves-mace.pck.gz?v=d4bbf98a","packs/moves-money.pck.gz?v=e535c6e1","packs/moves-sai.pck.gz?v=e99f9a9c","packs/moves-scimitar.pck.gz?v=28801e70","packs/moves-scythe.pck.gz?v=505268f2","packs/moves-shuriken.pck.gz?v=3991c769","packs/music-peritunematerial-battlefield4.pck.gz?v=72f12b11","packs/music-peritunematerial-breakthrough.pck.gz?v=0228f4b1","packs/music-peritunematerial-crisis.pck.gz?v=f60a242e","packs/music-peritunematerial-fight.pck.gz?v=115faa22","packs/nishi.etc2.pck.gz?v=921be525","packs/nishi.s3tc.pck.gz?v=1e79e92f","packs/reiko.etc2.pck.gz?v=537aaffe","packs/reiko.s3tc.pck.gz?v=35e2045f","packs/sounds.pck.gz?v=78d70481","packs/sumiko.etc2.pck.gz?v=a4391206","packs/sumiko.s3tc.pck.gz?v=76842daf","packs/thorn.etc2.pck.gz?v=f04beb8d","packs/thorn.s3tc.pck.gz?v=2e470c2d","packs/tiger.etc2.pck.gz?v=cdf71d88","packs/tiger.s3tc.pck.gz?v=1d6b4800","packs/umi.etc2.pck.gz?v=85a2a9a7","packs/umi.s3tc.pck.gz?v=fd65e32c","packs/vs-hikari.pck.gz?v=120df608","packs/vs-hitomi.pck.gz?v=0a193bc5","packs/vs-kaiyo.pck.gz?v=e1139ad0","packs/vs-kinu.pck.gz?v=36d05048","packs/vs-matsuko.pck.gz?v=7cdf0329","packs/vs-nishi.pck.gz?v=00781adb","packs/vs-reiko.pck.gz?v=31b32630","packs/vs-sumiko.pck.gz?v=55d9bb9a","packs/vs-umi.pck.gz?v=ea8730f0","packs/vs-youta.pck.gz?v=d7e9e261","packs/vs-yuuka.pck.gz?v=a20d9e5a","packs/vs.pck.gz?v=391ba5f1","packs/weapons.etc2.pck.gz?v=7ffb9ced","packs/weapons.s3tc.pck.gz?v=e84563ce","packs/youta.etc2.pck.gz?v=4edd7c97","packs/youta.s3tc.pck.gz?v=b2926747","packs/yuuka.etc2.pck.gz?v=700ee97c","packs/yuuka.s3tc.pck.gz?v=d39f3d78"]);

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
