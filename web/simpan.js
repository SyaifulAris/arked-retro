// Fail game pengguna kekal dalam peranti ini (IndexedDB). Tiada muat naik.
const buka = new Promise((ya, tidak) => {
  const r = indexedDB.open("arked-retro", 1);
  r.onupgradeneeded = () => { r.result.createObjectStore("info", { keyPath: "id" }); r.result.createObjectStore("fail"); };
  r.onsuccess = () => ya(r.result);
  r.onerror = () => tidak(r.error);
});
buka.catch(() => {});
async function tx(stor, mod, fn) {
  const db = await buka;
  return new Promise((ya, tidak) => {
    const t = db.transaction(stor, mod);
    const q = fn(t);
    t.oncomplete = () => ya(q && q.result);
    t.onerror = t.onabort = () => tidak(t.error || new Error("Storan gagal"));
  });
}
export const senarai = () => tx(["info"], "readonly", (t) => t.objectStore("info").getAll());
export const ambilInfo = (id) => tx(["info"], "readonly", (t) => t.objectStore("info").get(id));
export const ambilFail = (id) => tx(["fail"], "readonly", (t) => t.objectStore("fail").get(id));
export const simpan = (info, blob) => tx(["info", "fail"], "readwrite", (t) => { t.objectStore("info").put(info); t.objectStore("fail").put(blob, info.id); });
export const buang = (id) => tx(["info", "fail"], "readwrite", (t) => { t.objectStore("info").delete(id); t.objectStore("fail").delete(id); });

export function baca(k, lalai) { try { return JSON.parse(localStorage.getItem("ar_" + k)) ?? lalai; } catch { return lalai; } }
export function tulis(k, v) { try { localStorage.setItem("ar_" + k, JSON.stringify(v)); } catch {} }
