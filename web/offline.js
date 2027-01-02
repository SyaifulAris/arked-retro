// Simpan enjin dan game pada peranti supaya app boleh dimainkan tanpa internet.
import { safari } from "./konsol.js";
const mutlak = (p) => new URL(p, location.href).href;
let info;
const muat = async () => (info ??= await (await fetch("offline.json")).json());

/** Semua fail yang diperlukan peranti ini, sebagai [laluan, saiz]. Safari tidak menyokong teras PSP. */
async function fail() {
  const o = await muat();
  return [...o.asas, ...o.teras, ...o.game, ...(safari ? [] : o.psp)];
}
/** URL semua fail berat (enjin, game, label) yang sudah ada dalam cache service worker. */
async function tersimpan() {
  const ada = new Set();
  for (const k of await caches.keys()) if (k.startsWith("arked-berat-")) for (const r of await (await caches.open(k)).keys()) ada.add(r.url);
  return ada;
}
export async function status() {
  const [f, ada] = [await fail(), await tersimpan()];
  const baki = f.filter(([p]) => !ada.has(mutlak(p)));
  return { ada, baki, bakiSaiz: baki.reduce((n, x) => n + x[1], 0) };
}
export const bolehOffline = (ada, g) => g.sys === "asli" || ada.has(mutlak(g.fail));

/** Pastikan fail benar-benar tersimpan; service worker menulis di latar dan boleh gagal senyap. */
async function sahkan(url, r, isi) {
  for (let i = 0; i < 4; i++) {
    if (await caches.match(url, { ignoreVary: true })) return;
    await new Promise((ya) => setTimeout(ya, 250));
  }
  const nama = (await caches.keys()).filter((k) => k.startsWith("arked-berat-")).pop();
  await (await caches.open(nama)).put(url, new Response(isi, { headers: { "Content-Type": r.headers.get("Content-Type") || "application/octet-stream" } }));
}

/** Muat turun semua yang belum ada. lapor(selesai, jumlah) dalam bait. Pulangkan bilangan gagal. */
export async function simpanSemua(lapor, isyarat) {
  await navigator.storage?.persist?.();
  await navigator.serviceWorker.ready;
  if (!navigator.serviceWorker.controller) await new Promise((ya) => { navigator.serviceWorker.addEventListener("controllerchange", ya, { once: true }); setTimeout(ya, 4000); });
  const { baki, bakiSaiz } = await status();
  const giliran = [...baki];
  let siap = 0, gagal = 0;
  const kerja = async () => {
    while (giliran.length && !isyarat.aborted) {
      const [p, n] = giliran.shift();
      try { const r = await fetch(p, { signal: isyarat }); if (!r.ok) throw 0; const isi = await r.arrayBuffer(); await sahkan(mutlak(p), r, isi); siap += n; } catch { gagal++; }
      lapor(siap, bakiSaiz);
    }
  };
  await Promise.all([1, 2, 3, 4].map(kerja));
  return gagal;
}
