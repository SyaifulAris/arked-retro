// Cache luar talian + pengepala COOP/COEP (diperlukan oleh teras PSP di GitHub Pages).
const RINGAN = "arked-ringan-__VERSI__";
const BERAT = "arked-berat-__BERAT__";
const ASAS = ["./", "index.html", "main.html", "app.css", "app.js", "main.js", "simpan.js", "konsol.js", "katalog.json", "offline.json", "offline.js", "asli.html", "asli/asli.css", "asli/teras.js", "asli/kancil.js", "asli/silat.js", "asli/lumba.js", "asli/kancil.svg", "asli/silat.svg", "asli/lumba.svg", "manifest.webmanifest", "ikon/192.png", "fon/pixelify.woff2"];
const beratkah = (p) => /\/(enjin|game|label)\//.test(p);

self.addEventListener("install", (e) => {
  self.skipWaiting();
  e.waitUntil(caches.open(RINGAN).then((c) => c.addAll(ASAS.map((u) => new Request(u, { cache: "reload" })))));
});
self.addEventListener("activate", (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (/^arked-(ringan|berat)-/.test(k) && k !== RINGAN && k !== BERAT) await caches.delete(k);
    await self.clients.claim();
  })());
});

function bungkus(r, kepalaSahaja) {
  if (!r || r.type === "opaque" || r.type === "opaqueredirect" || r.status === 0) return r;
  const h = new Headers(r.headers);
  h.set("Cross-Origin-Opener-Policy", "same-origin");
  h.set("Cross-Origin-Embedder-Policy", "require-corp");
  h.set("Cross-Origin-Resource-Policy", "same-origin");
  return new Response(kepalaSahaja || r.status === 304 || r.status === 204 ? null : r.body, { status: r.status, statusText: r.statusText, headers: h });
}

self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url);
  if (u.origin !== location.origin || !["GET", "HEAD"].includes(e.request.method)) return;
  if (!u.href.startsWith(self.registration.scope)) return;
  const kepala = e.request.method === "HEAD";
  const kunci = u.origin + u.pathname;
  e.respondWith((async () => {
    if (beratkah(u.pathname)) {
      const c = await caches.open(BERAT);
      const ada = await c.match(kunci);
      if (ada) return bungkus(ada, kepala);
      const r = await fetch(e.request);
      if (r.status === 200 && !kepala) e.waitUntil(c.put(kunci, r.clone()).catch(() => {}));
      return bungkus(r, kepala);
    }
    const c = await caches.open(RINGAN);
    try {
      // Semak versi terkini; jangan guna salinan lama browser
      // Talian lemah: selepas 3 saat, guna salinan tersimpan jika ada.
      const henti = new AbortController();
      const jam = setTimeout(async () => { if (await c.match(kunci)) henti.abort(); }, 3000);
      const r = await fetch(e.request.url, { method: e.request.method, cache: "no-cache", signal: henti.signal }).finally(() => clearTimeout(jam));
      if (r.status === 200 && !kepala) e.waitUntil(c.put(kunci, r.clone()).catch(() => {}));
      return bungkus(r, kepala);
    } catch (err) {
      const ada = await c.match(kunci);
      if (ada) return bungkus(ada, kepala);
      throw err;
    }
  })());
});
