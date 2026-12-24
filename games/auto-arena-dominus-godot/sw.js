// Keeps this build's files for the next visit (decision web.hub-boot). Only files named with their content's hash
// (`?v=`) are served from the cache, so an answer is never stale; index.html always comes from the network. A new build's
// worker drops the files the new build no longer names.
const CACHE = "aa-dominus-godot";
const FILES = new Set(["index.js?v=982eefef","index.pck.gz?v=350b93da","index.wasm.gz?v=25e87dd2","local-server.js?v=d2c8856f","gl-warm.js?v=338bf7d4","gl-programs.json?v=338bf7d4","packs/arena-arena_1.pck.gz?v=5e876836","packs/arena-arena_2.pck.gz?v=d7a6dabd","packs/arena-arena_3.pck.gz?v=0abb5eb0","packs/arena-arena_4.pck.gz?v=b80dfbbf","packs/arena-arena_5.pck.gz?v=65a91c2b","packs/arena-arena_6.pck.gz?v=ed0c8cc9","packs/arena-arena_7.pck.gz?v=6e43687e","packs/arena-colosseum.pck.gz?v=48e679d4","packs/boar.etc2.pck.gz?v=1b9aaca1","packs/boar.s3tc.pck.gz?v=f1c6bb77","packs/golem.etc2.pck.gz?v=83f0c92f","packs/golem.s3tc.pck.gz?v=db1cbe86","packs/hikari.etc2.pck.gz?v=29575479","packs/hikari.s3tc.pck.gz?v=32acc04d","packs/hitomi.etc2.pck.gz?v=808c86f6","packs/hitomi.s3tc.pck.gz?v=1fd7f546","packs/kaiyo.etc2.pck.gz?v=f99c1c3b","packs/kaiyo.s3tc.pck.gz?v=d9373456","packs/kinu.etc2.pck.gz?v=3e332e50","packs/kinu.s3tc.pck.gz?v=e9cfcf68","packs/late.pck.gz?v=c8c996de","packs/matsuko.etc2.pck.gz?v=2986e0c2","packs/matsuko.s3tc.pck.gz?v=a39dcbe4","packs/moves-axe.pck.gz?v=e8235b9d","packs/moves-banana.pck.gz?v=c155eff8","packs/moves-baton.pck.gz?v=18bc8210","packs/moves-beer-bottle.pck.gz?v=b394d940","packs/moves-broadsword.pck.gz?v=ba7ab69f","packs/moves-bumps.pck.gz?v=2727a1e1","packs/moves-dagger.pck.gz?v=11842ebc","packs/moves-dinosaur-bone.pck.gz?v=0cec1475","packs/moves-fan.pck.gz?v=2530787c","packs/moves-frying-pan.pck.gz?v=8708bfaf","packs/moves-guitar.pck.gz?v=879a3e7d","packs/moves-hammer.pck.gz?v=e662f6f7","packs/moves-katana.pck.gz?v=48809e21","packs/moves-keyboard.pck.gz?v=63583112","packs/moves-lance.pck.gz?v=915a7f5a","packs/moves-mace.pck.gz?v=ceec9519","packs/moves-money.pck.gz?v=513569c2","packs/moves-sai.pck.gz?v=f17d2f76","packs/moves-scimitar.pck.gz?v=e4ff7711","packs/moves-scythe.pck.gz?v=d5978f55","packs/moves-shuriken.pck.gz?v=48ffd295","packs/music-peritunematerial-battlefield4.pck.gz?v=72f12b11","packs/music-peritunematerial-breakthrough.pck.gz?v=0228f4b1","packs/music-peritunematerial-crisis.pck.gz?v=f60a242e","packs/music-peritunematerial-fight.pck.gz?v=115faa22","packs/nishi.etc2.pck.gz?v=f1396fba","packs/nishi.s3tc.pck.gz?v=7284b4be","packs/reiko.etc2.pck.gz?v=58af5116","packs/reiko.s3tc.pck.gz?v=8d13ce74","packs/sounds.pck.gz?v=78d70481","packs/sumiko.etc2.pck.gz?v=6e588ece","packs/sumiko.s3tc.pck.gz?v=cf9fe65d","packs/thorn.etc2.pck.gz?v=8e705670","packs/thorn.s3tc.pck.gz?v=b750c6e1","packs/tiger.etc2.pck.gz?v=ae91dca2","packs/tiger.s3tc.pck.gz?v=adc8588e","packs/umi.etc2.pck.gz?v=2146738a","packs/umi.s3tc.pck.gz?v=44a7996e","packs/weapons.etc2.pck.gz?v=b933aa1a","packs/weapons.s3tc.pck.gz?v=20b3475a","packs/youta.etc2.pck.gz?v=93188c01","packs/youta.s3tc.pck.gz?v=26792807","packs/yuuka.etc2.pck.gz?v=df58a0cb","packs/yuuka.s3tc.pck.gz?v=0673078c"]);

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
