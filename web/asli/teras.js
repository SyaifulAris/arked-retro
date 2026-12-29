// Teras kecil untuk game asli Arked Retro: input, bunyi, teks dan gelung 60 Hz.
import { ASLI } from "../konsol.js";
import { baca, tulis } from "../simpan.js";
export const W = 480, H = 270;
const cv = document.querySelector("#cv");
export const g = cv.getContext("2d");
const baru = () => ({ l: 0, r: 0, u: 0, d: 0, a: 0, b: 0, c: 0 });
export const p1 = baru(), p2 = baru();
const lama = new Map([[p1, baru()], [p2, baru()]]), kunci = new Set(), sentuh = new Map();
export const tekan = (p, k) => p[k] && !lama.get(p)[k];
export const dua = { on: false };
const P1 = { l: ["ArrowLeft", "KeyA"], r: ["ArrowRight", "KeyD"], u: ["ArrowUp", "KeyW", "Space"], d: ["ArrowDown", "KeyS"], a: ["KeyZ", "KeyF", "Enter"], b: ["KeyX", "KeyG"], c: ["KeyC", "KeyH"] };
const P1D = { l: ["KeyA"], r: ["KeyD"], u: ["KeyW"], d: ["KeyS"], a: ["KeyF", "Enter"], b: ["KeyG"], c: ["KeyH"] };
const P2D = { l: ["ArrowLeft"], r: ["ArrowRight"], u: ["ArrowUp"], d: ["ArrowDown"], a: ["Comma"], b: ["Period"], c: ["Slash"] };
addEventListener("keydown", (e) => { if (/^(Arrow|Space|Slash)/.test(e.code)) e.preventDefault(); if (e.code === "KeyP" && !e.repeat) jeda(); kunci.add(e.code); bangun(); });
addEventListener("keyup", (e) => kunci.delete(e.code));
addEventListener("blur", () => { kunci.clear(); sentuh.clear(); });
const arena = document.querySelector("#arena");
function jari(e) {
  const b = document.elementFromPoint(e.clientX, e.clientY)?.closest?.(".pad button");
  sentuh.set(e.pointerId, b ? b.dataset.k : e.target === cv || sentuh.get(e.pointerId) === "a" && !e.target.closest(".pad") ? "a" : "");
}
arena.addEventListener("pointerdown", (e) => { e.preventDefault(); bangun(); if (e.target.hasPointerCapture?.(e.pointerId)) e.target.releasePointerCapture(e.pointerId); jari(e); });
arena.addEventListener("pointermove", (e) => { if (sentuh.has(e.pointerId)) jari(e); });
for (const t of ["pointerup", "pointercancel"]) addEventListener(t, (e) => setTimeout(() => sentuh.delete(e.pointerId), 40));
arena.addEventListener("contextmenu", (e) => e.preventDefault());

function baca1(p, peta, pad, s) {
  Object.assign(lama.get(p), p);
  const gp = navigator.getGamepads?.()[pad], b = (i) => gp?.buttons[i]?.pressed, x = gp?.axes[0] || 0, y = gp?.axes[1] || 0;
  const j = { l: b(14) || x < -.4, r: b(15) || x > .4, u: b(12) || y < -.6, d: b(13) || y > .6, a: b(0) || b(9), b: b(1) || b(2), c: b(3) || b(5) };
  for (const k in p) p[k] = +(peta[k].some((c) => kunci.has(c)) || !!j[k] || s.includes(k));
}
let ac;
function bangun() { try { ac ??= new (window.AudioContext || window.webkitAudioContext)(); if (ac.state === "suspended") ac.resume(); } catch {} }
export function bip(f, t = .1, jenis = "square", v = .06, ke = f) {
  if (!ac || ac.state !== "running") return;
  const o = ac.createOscillator(), n = ac.createGain(), m = ac.currentTime;
  o.type = jenis; o.frequency.setValueAtTime(f, m); o.frequency.exponentialRampToValueAtTime(Math.max(20, ke), m + t);
  n.gain.setValueAtTime(v, m); n.gain.exponentialRampToValueAtTime(.0005, m + t);
  o.connect(n).connect(ac.destination); o.start(); o.stop(m + t);
}
export function teks(s, x, y, z = 16, w = "#fff", rata = "center") {
  g.font = `600 ${z}px Pixelify, system-ui`; g.textAlign = rata; g.lineJoin = "round";
  g.lineWidth = Math.max(3, z / 6); g.strokeStyle = "#12141C"; g.strokeText(s, x, y); g.fillStyle = w; g.fillText(s, x, y);
}
export const kotak = (w, x, y, a, b) => { g.fillStyle = w; g.fillRect(Math.round(x), Math.round(y), Math.ceil(a), Math.ceil(b)); };
export const rekod = (k, v) => (v === undefined ? baca("rekod_" + k, 0) : tulis("rekod_" + k, v));
export function acak(s) { return () => ((s = Math.imul(s ^ (s >>> 15), 2246822519) + 0x9e3779b9 | 0), ((s ^ (s >>> 13)) >>> 0) / 4294967296); }

let henti = false;
function jeda(x = !henti) { henti = x; document.querySelector("#jeda").textContent = henti ? "Sambung" : "Jeda"; }
document.querySelector("#jeda").onclick = (e) => { jeda(); e.target.blur(); };
document.addEventListener("visibilitychange", () => { if (document.hidden) jeda(true); });

const id = new URLSearchParams(location.search).get("g"), info = ASLI.find((x) => x.id === id);
// Fungsi berasingan: "await" di peringkat atas akan menyekat modul game yang mengimport fail ini
async function mula() {
  document.title = info.nama + " · Arked Retro";
  document.querySelector("#tajuk").textContent = info.nama;
  tulis("baru", ["g=" + id, ...baca("baru", []).filter((x) => x !== "g=" + id)].slice(0, 8));
  navigator.serviceWorker?.register("sw.js").catch(() => {});
  const G = (await import(`./${id}.js`)).default;
  for (const k in G.butang) document.querySelector(`[data-k=${k}]`).textContent = G.butang[k];
  await document.fonts?.load("600 16px Pixelify").catch(() => {});
  globalThis.permainan = G;
  let t0 = performance.now(), baki = 0;
  const gelung = (t) => {
    baki = Math.min(baki + t - t0, 80); t0 = t;
    const s = [...sentuh.values()];
    for (const b of document.querySelectorAll(".pad button")) b.classList.toggle("on", s.includes(b.dataset.k));
    while (baki >= 1000 / 60) {
      baki -= 1000 / 60;
      baca1(p1, dua.on ? P1D : P1, 0, s); baca1(p2, P2D, 1, []);
      if (!henti) G.kira();
    }
    G.lukis();
    if (henti) { g.fillStyle = "#12141Cbb"; g.fillRect(0, 0, W, H); teks("Jeda", W / 2, H / 2, 32); }
    requestAnimationFrame(gelung);
  };
  requestAnimationFrame(gelung);
}
if (info) mula(); else location.replace("./");
