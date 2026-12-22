// Keeps this build's files for the next visit (decision web.hub-boot). Only files named with their content's hash
// (`?v=`) are served from the cache, so an answer is never stale; index.html always comes from the network. A new build's
// worker drops the files the new build no longer names.
const CACHE = "aa-dominus-godot";
const FILES = new Set(["index.js?v=92672e1e","index.pck?v=daf9ead5","index.wasm?v=81c90f77","local-server.js?v=856a9f8c","gl-warm.js?v=012c0ed2","gl-programs.json?v=012c0ed2","packs/arena-arena_1.pck?v=5e876836","packs/arena-arena_2.pck?v=d7a6dabd","packs/arena-arena_3.pck?v=0abb5eb0","packs/arena-arena_4.pck?v=b80dfbbf","packs/arena-arena_5.pck?v=65a91c2b","packs/arena-arena_6.pck?v=ed0c8cc9","packs/arena-arena_7.pck?v=6e43687e","packs/arena-colosseum.pck?v=48e679d4","packs/boar.etc2.pck?v=1b9aaca1","packs/boar.s3tc.pck?v=f1c6bb77","packs/golem.etc2.pck?v=83f0c92f","packs/golem.s3tc.pck?v=db1cbe86","packs/hikari.etc2.pck?v=345f5af6","packs/hikari.s3tc.pck?v=050a56fd","packs/hitomi.etc2.pck?v=a03bac29","packs/hitomi.s3tc.pck?v=d007a0fb","packs/kaiyo.etc2.pck?v=5b239c60","packs/kaiyo.s3tc.pck?v=78c492f6","packs/kinu.etc2.pck?v=8d4fa9ae","packs/kinu.s3tc.pck?v=d43a5d8a","packs/late.pck?v=4b3f532a","packs/matsuko.etc2.pck?v=de02ef54","packs/matsuko.s3tc.pck?v=267738fc","packs/music-peritunematerial-battlefield4.pck?v=72f12b11","packs/music-peritunematerial-breakthrough.pck?v=0228f4b1","packs/music-peritunematerial-crisis.pck?v=f60a242e","packs/music-peritunematerial-fight.pck?v=115faa22","packs/nishi.etc2.pck?v=e75ab9e5","packs/nishi.s3tc.pck?v=322de147","packs/reiko.etc2.pck?v=d006fddf","packs/reiko.s3tc.pck?v=e7e342e7","packs/sounds.pck?v=78d70481","packs/sumiko.etc2.pck?v=54859aca","packs/sumiko.s3tc.pck?v=bc8e887f","packs/thorn.etc2.pck?v=8e705670","packs/thorn.s3tc.pck?v=b750c6e1","packs/tiger.etc2.pck?v=ae91dca2","packs/tiger.s3tc.pck?v=adc8588e","packs/umi.etc2.pck?v=c79c30ed","packs/umi.s3tc.pck?v=5dc44a19","packs/weapons.etc2.pck?v=dae782af","packs/weapons.s3tc.pck?v=9a657c2b","packs/youta.etc2.pck?v=de69c595","packs/youta.s3tc.pck?v=e048972b","packs/yuuka.etc2.pck?v=35279603","packs/yuuka.s3tc.pck?v=07219e0e"]);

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
