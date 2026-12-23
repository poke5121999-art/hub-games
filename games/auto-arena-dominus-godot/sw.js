// Keeps this build's files for the next visit (decision web.hub-boot). Only files named with their content's hash
// (`?v=`) are served from the cache, so an answer is never stale; index.html always comes from the network. A new build's
// worker drops the files the new build no longer names.
const CACHE = "aa-dominus-godot";
const FILES = new Set(["index.js?v=982eefef","index.pck.gz?v=bf22524d","index.wasm.gz?v=81c90f77","local-server.js?v=d2c8856f","gl-warm.js?v=338bf7d4","gl-programs.json?v=338bf7d4","packs/arena-arena_1.pck.gz?v=5e876836","packs/arena-arena_2.pck.gz?v=d7a6dabd","packs/arena-arena_3.pck.gz?v=0abb5eb0","packs/arena-arena_4.pck.gz?v=b80dfbbf","packs/arena-arena_5.pck.gz?v=65a91c2b","packs/arena-arena_6.pck.gz?v=ed0c8cc9","packs/arena-arena_7.pck.gz?v=6e43687e","packs/arena-colosseum.pck.gz?v=48e679d4","packs/boar.etc2.pck.gz?v=0bb48d96","packs/boar.s3tc.pck.gz?v=bc8143b0","packs/golem.etc2.pck.gz?v=aba9c312","packs/golem.s3tc.pck.gz?v=b1a56041","packs/hikari.etc2.pck.gz?v=bc27b10e","packs/hikari.s3tc.pck.gz?v=ad21c829","packs/hitomi.etc2.pck.gz?v=5170a743","packs/hitomi.s3tc.pck.gz?v=3dc6ac8b","packs/kaiyo.etc2.pck.gz?v=5a36e520","packs/kaiyo.s3tc.pck.gz?v=07dab128","packs/kinu.etc2.pck.gz?v=33709f4b","packs/kinu.s3tc.pck.gz?v=ef78615d","packs/late.pck.gz?v=c8c996de","packs/matsuko.etc2.pck.gz?v=086ce794","packs/matsuko.s3tc.pck.gz?v=4f78d64e","packs/moves-axe.pck.gz?v=f9e1a000","packs/moves-banana.pck.gz?v=d0b677a1","packs/moves-baton.pck.gz?v=0c60d913","packs/moves-beer-bottle.pck.gz?v=5058c92e","packs/moves-broadsword.pck.gz?v=3b6a5fd7","packs/moves-bumps.pck.gz?v=03a11e69","packs/moves-dagger.pck.gz?v=fba721c3","packs/moves-dinosaur-bone.pck.gz?v=73f52121","packs/moves-fan.pck.gz?v=e3b500b9","packs/moves-frying-pan.pck.gz?v=9f92f84b","packs/moves-guitar.pck.gz?v=b69496ee","packs/moves-hammer.pck.gz?v=294d69ef","packs/moves-katana.pck.gz?v=f89a8e78","packs/moves-keyboard.pck.gz?v=476eb6dd","packs/moves-lance.pck.gz?v=26687210","packs/moves-mace.pck.gz?v=ce1e7ba3","packs/moves-money.pck.gz?v=46b56e98","packs/moves-sai.pck.gz?v=e35972ad","packs/moves-scimitar.pck.gz?v=7284d678","packs/moves-scythe.pck.gz?v=d71f5bc1","packs/moves-shuriken.pck.gz?v=f4c2b2ae","packs/music-peritunematerial-battlefield4.pck.gz?v=72f12b11","packs/music-peritunematerial-breakthrough.pck.gz?v=0228f4b1","packs/music-peritunematerial-crisis.pck.gz?v=f60a242e","packs/music-peritunematerial-fight.pck.gz?v=115faa22","packs/nishi.etc2.pck.gz?v=aa393437","packs/nishi.s3tc.pck.gz?v=b0d40ec2","packs/reiko.etc2.pck.gz?v=9ec4f477","packs/reiko.s3tc.pck.gz?v=6526e1c9","packs/sounds.pck.gz?v=78d70481","packs/sumiko.etc2.pck.gz?v=a18534fe","packs/sumiko.s3tc.pck.gz?v=c6d3b310","packs/thorn.etc2.pck.gz?v=c3392bc5","packs/thorn.s3tc.pck.gz?v=b4395e9a","packs/tiger.etc2.pck.gz?v=f146688a","packs/tiger.s3tc.pck.gz?v=f0b01ff0","packs/umi.etc2.pck.gz?v=6c4e882b","packs/umi.s3tc.pck.gz?v=1bab4b74","packs/weapons.etc2.pck.gz?v=e593e66b","packs/weapons.s3tc.pck.gz?v=edd714e4","packs/youta.etc2.pck.gz?v=45aa0bdd","packs/youta.s3tc.pck.gz?v=fbe66ae4","packs/yuuka.etc2.pck.gz?v=cb7dc5d9","packs/yuuka.s3tc.pck.gz?v=edcd9bc1"]);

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
