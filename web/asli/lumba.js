// Lumba Lebuh Raya: lumba kereta gaya arked dengan jalan 3D.
import { W, H, g, p1, tekan, bip, teks, kotak, rekod, acak } from "./teras.js";
const S = 200, LJ = 2000, LUKIS = 130, KAM = 1000, DALAM = .84, MAX = S * 1.02, PUSING = 3, DEPAN = 900; // kereta pemain dilukis 900 unit di hadapan kamera
const LITAR = [
  { n: "Pantai Timur", l: ["#4fb8e8", "#d7f3ee"], r: ["#6fb653", "#64a94a"], j: "#6b6f7a", hias: 0, benih: 11 },
  { n: "Tanah Tinggi", l: ["#e88a5a", "#ffe0a8"], r: ["#4d8a4a", "#447d42"], j: "#62606b", hias: 1, benih: 29 },
  { n: "Bandar Malam", l: ["#0d1030", "#4a2a6b"], r: ["#23264a", "#1d203f"], j: "#3b3d52", hias: 2, benih: 53 }];
const WARNA = ["#f1c04b", "#3f7fd6", "#3fae6a", "#e07b2c", "#8a5fd0", "#e8e8ee", "#36b8b8"];
let s = "menu", L = 0, seg = [], P = 0, kedudukan = 0, x = 0, v = 0, pus = 0, kereta = [], masa = 0, tunggu = 0, turbo = 0, stok = 3, langit = 0, tempat = 1, akhir = 0, goyang = 0;
const lembut = (a, b, p) => a + (b - a) * (.5 - Math.cos(p * Math.PI) / 2);
function bina() {
  const q = LITAR[L], r = acak(q.benih); seg = []; let y = 0;
  const jalan = (n, c, h) => { const y0 = y, y1 = Math.max(-2500, Math.min(4500, y + h)); for (let i = 0; i < n; i++) { const p = i / n, k = Math.min(1, p * 4, (1 - p) * 4); seg.push({ c: c * lembut(0, 1, k), y: lembut(y0, y1, p), o: [] }); } y = y1; };
  jalan(60, 0, 0);
  for (let i = 0; i < 13 + L; i++) jalan(50 + r() * 60 | 0, r() < .25 ? 0 : (r() < .5 ? -1 : 1) * (1.4 + r() * (2 + L * .9)), (r() - .5) * (1800 + L * 1500));
  jalan(90, 0, -y); P = seg.length * S;
  seg.forEach((e, i) => { if (i % 7 === 0 || q.hias === 2 && i % 5 === 0) e.o.push([(r() < .5 ? -1 : 1) * (1.35 + r() * 1.6), r() * 3 | 0]); if (Math.abs(e.c) > 2 && i % 12 === 0) e.o.push([e.c > 0 ? -1.3 : 1.3, 9]); });
  kedudukan = 0; x = 0; v = 0; pus = 0; turbo = 0; stok = 3; masa = 0; langit = 0;
  kereta = WARNA.map((w, i) => ({ w, z: DEPAN + (i + 1) * S * 3.2, x: i % 2 ? -.5 : .5, l: i % 2 ? -.5 : .5, v: 0, m: MAX * (.85 + i * .02 + L * .01), p: 0 }));
}
const jarak = () => pus * P + kedudukan + DEPAN;
function kira() {
  if (s === "menu") { if (!seg.length) bina(); kedudukan = (kedudukan + 90) % P; const d = tekan(p1, "r") - tekan(p1, "l") || 0; if (d) { L = (L + d + 3) % 3; bina(); bip(440, .05); } if (tekan(p1, "a")) { bina(); s = "sedia"; tunggu = 200; } return; }
  if (s === "tamat" && --tunggu < 0 && tekan(p1, "a")) { s = "menu"; bina(); return; }
  if (s === "sedia") { if (tunggu % 60 === 20) bip(tunggu > 60 ? 440 : 880, tunggu > 60 ? .15 : .4); if (--tunggu <= 20) s = "lumba"; return; }
  const main = s === "lumba"; if (main) masa++;
  const e = seg[Math.floor(kedudukan / S) % seg.length], had = turbo > 0 ? MAX * 1.28 : MAX, k = v / MAX;
  if (main && tekan(p1, "a") && stok && !turbo) { stok--; turbo = 100; bip(200, .6, "sawtooth", .07, 900); }
  if (turbo > 0) turbo--;
  if (main && (p1.b || p1.d)) v -= 3; else if (main) v += v < had ? (turbo ? 3 : 1.15 * (1.15 - k * .75)) : -1.5; else v *= .985;
  if (main) x += (p1.r - p1.l) * .042 * Math.min(1, k * 1.4);
  x -= e.c * k * k * .0068;
  if (Math.abs(x) > 1.05) { if (v > MAX * .42) v -= 4; goyang = 2; } else goyang = 0;
  x = Math.max(-2.2, Math.min(2.2, x)); v = Math.max(0, v);
  langit += e.c * k * .5;
  for (const c of kereta) {
    c.v += (c.m - c.v) * .012; const sini = c.p * P + c.z, d = jarak() - sini;
    if (d > -S * 5 && d < 0 && Math.abs(c.l - x) < .25 && Math.random() < .01) c.l = -c.l;
    for (const o of kereta) if (o !== c) { const q = o.p * P + o.z - sini; if (q > 0 && q < S * 3 && Math.abs(o.x - c.x) < .4 && c.v > o.v) c.l = o.x > 0 ? -.55 : .55; }
    c.x += (c.l - c.x) * .03; c.z += c.v * (d > S * 60 ? 1.06 : d < -S * 90 ? .93 : 1); if (c.z >= P) { c.z -= P; c.p++; }
    const q = c.p * P + c.z - jarak(); if (main && q > 0 && q < S * 1.1 && Math.abs(c.x - x) < .21 && v > c.v) { v = c.v * .72; c.v *= 1.05; bip(110, .2, "sawtooth", .1, 50); x += x > c.x ? .08 : -.08; }
  }
  const lepas = seg[Math.floor((kedudukan + DEPAN) / S) % seg.length]; if (main && v > MAX * .3) for (const [ox, t] of lepas.o) if (Math.abs(ox - x) < .28 && t !== 9) { v = MAX * .18; x += x > 0 ? -.12 : .12; bip(90, .3, "sawtooth", .12, 40); }
  kedudukan += v; if (kedudukan >= P) { kedudukan -= P; pus++; if (pus >= PUSING && main) { akhir = tempat; s = "tamat"; tunggu = 80; const r = rekod("lumba" + L); if (!r || masa < r) rekod("lumba" + L, masa); [523, 659, 784].forEach((f, i) => setTimeout(() => bip(f, .2), i * 130)); } else if (main) bip(990, .2); }
  if (main) tempat = 1 + kereta.filter((c) => c.p * P + c.z > jarak()).length;
  if (main && masa % 5 === 0) bip(55 + k * 110, .09, "sawtooth", .018, 60 + k * 118);
}
const quad = (w, x1, y1, w1, x2, y2, w2) => { g.fillStyle = w; g.beginPath(); g.moveTo(x1 - w1, y1); g.lineTo(x1 + w1, y1); g.lineTo(x2 + w2, y2); g.lineTo(x2 - w2, y2); g.fill(); };
function badan(X, Y, z, w, condong = 0, api = 0) { // z = lebar dalam piksel
  const u = z / 40; g.save(); g.translate(X, Y); g.scale(u, u); g.transform(1, 0, condong * .12, 1, 0, 0);
  g.fillStyle = "#0006"; g.fillRect(-21, -3, 42, 5); g.fillStyle = "#15161f"; g.fillRect(-19, -9, 9, 10); g.fillRect(10, -9, 9, 10);
  g.fillStyle = w; g.fillRect(-20, -17, 40, 12); g.beginPath(); g.moveTo(-15, -17); g.lineTo(-10, -27); g.lineTo(10, -27); g.lineTo(15, -17); g.fill();
  g.fillStyle = "#1d2740"; g.beginPath(); g.moveTo(-12, -18); g.lineTo(-8.5, -25); g.lineTo(8.5, -25); g.lineTo(12, -18); g.fill();
  g.fillStyle = "#ffffff40"; g.fillRect(-20, -17, 40, 2); g.fillStyle = "#e2283a"; g.fillRect(-18, -14, 8, 4); g.fillRect(10, -14, 8, 4); g.fillStyle = "#22242e"; g.fillRect(-20, -8, 40, 4); g.fillStyle = "#f4f4ee"; g.fillRect(-5, -13, 10, 4);
  g.fillStyle = w; g.fillRect(-19, -23, 3, 6); g.fillRect(16, -23, 3, 6); g.fillRect(-21, -25, 42, 3);
  if (api) { g.fillStyle = "#5fd0ff"; g.fillRect(-13, -5, 5, 4 + Math.random() * 8); g.fillRect(8, -5, 5, 4 + Math.random() * 8); } g.restore();
}
function hiasan(t, X, Y, u, sisi) { // u = piksel seunit
  const h = LITAR[L].hias; g.save(); g.translate(X, Y); g.scale(u, u);
  if (t === 9) { g.fillStyle = "#333"; g.fillRect(-.02, -.3, .04, .3); g.fillStyle = "#f1c04b"; g.fillRect(-.16, -.55, .32, .26); g.fillStyle = "#12141C"; g.beginPath(); const a = sisi < 0 ? 1 : -1; g.moveTo(-.07 * a, -.5); g.lineTo(.08 * a, -.42); g.lineTo(-.07 * a, -.34); g.fill(); }
  else if (h === 2) { const q = 1.2 + t * .5; g.fillStyle = ["#343a6b", "#4b2f63", "#29405f"][t]; g.fillRect(-.35, -q, .7, q); g.fillStyle = "#ffd98a"; for (let i = 0; i < q * 5 - 1; i++) for (let j = 0; j < 4; j++) if ((i * 7 + j * 3 + t) % 4) g.fillRect(-.28 + j * .16, -q + .1 + i * .19, .08, .09); }
  else if (h === 1 && t < 2) { g.fillStyle = "#4b3322"; g.fillRect(-.04, -.25, .08, .25); g.fillStyle = "#1f5a3c"; for (const [y, w] of [[-.2, .36], [-.5, .29], [-.8, .2]]) { g.beginPath(); g.moveTo(-w, y); g.lineTo(0, y - .5); g.lineTo(w, y); g.fill(); } }
  else if (t === 2) { g.fillStyle = h ? "#7a7672" : "#3d8a45"; g.beginPath(); g.ellipse(0, -.12, .32, .2, 0, 0, 7); g.fill(); g.fillStyle = "#ffffff30"; g.fillRect(-.14, -.26, .18, .05); }
  else { g.strokeStyle = "#7a5638"; g.lineWidth = .08; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(.02, -.7, .14, -1.25); g.stroke(); g.strokeStyle = "#2f8a4d"; g.lineWidth = .1; for (const d of [-.55, -.34, .34, .55]) { g.beginPath(); g.moveTo(.14, -1.25); g.quadraticCurveTo(.14 + d * .6, -1.6, .14 + d, -1.25 + Math.abs(d) * .4); g.stroke(); } }
  g.restore();
}
function lukis() {
  if (!seg.length) bina();
  const q = LITAR[L], n = seg.length, b0 = Math.floor(kedudukan / S) % n, f = (kedudukan % S) / S, y0 = seg[b0].y + (seg[(b0 + 1) % n].y - seg[b0].y) * f + KAM;
  const gr = g.createLinearGradient(0, 0, 0, 150); gr.addColorStop(0, q.l[0]); gr.addColorStop(1, q.l[1]); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  g.fillStyle = L === 2 ? "#f0ecd0" : "#fff2c0"; g.beginPath(); g.arc(((350 - langit * .3) % 640 + 640) % 640 - 60, 44, 18, 0, 7); g.fill();
  if (L === 2) for (let i = 0; i < 40; i++) kotak("#ffffff90", (i * 97) % W, (i * 53) % 100, 1, 1);
  g.fillStyle = ["#5aa9a0", "#7d5a6b", "#2a2350"][L]; g.beginPath(); g.moveTo(0, H); for (let i = 0; i <= W; i += 8) g.lineTo(i, 122 - Math.abs(Math.sin((i + langit) * .013)) * 34 - Math.sin((i + langit) * .037) * 7); g.lineTo(W, H); g.fill();
  kotak(q.r[1], 0, 134, W, H);
  let mx = 0, dx = -seg[b0].c * f, atas = H; const pr = [], ada = new Map();
  for (const c of kereta) { const i = Math.floor(c.z / S) % n; ada.set(i, [...(ada.get(i) || []), c]); }
  for (let i = 0; i < LUKIS; i++) {
    const a = (b0 + i) % n, e = seg[a], z = (i - f) * S, sk = z > 0 ? DALAM / z : 0;
    const X = W / 2 + sk * (mx - x * LJ) * W / 2, Y = H / 2 + sk * (y0 - e.y) * H / 2, w = sk * LJ * W / 2; pr.push({ X, Y, w, a, atas });
    mx += dx; dx += e.c;
    if (i < 2 || !pr[i - 1].w || Y >= pr[i - 1].Y || Y >= atas) { pr[i].atas = atas; if (i < 2 || !pr[i - 1].w) continue; if (Y >= atas) continue; }
    const o = pr[i - 1], g1 = (a / 3 | 0) % 2; if (Y < o.Y) {
      const by = Math.min(o.Y, atas + 1); kotak(q.r[g1], 0, Y, W, by - Y + 1); quad(g1 ? "#e8e8ee" : "#c9303c", o.X, o.Y + 1, o.w * 1.13, X, Y, w * 1.13); quad(a < 3 ? "#f4f4f4" : q.j, o.X, o.Y + 1, o.w, X, Y, w);
      if (g1 && a >= 3) for (const l of [-.33, .33]) quad("#f4f4f4cc", o.X + o.w * l, o.Y, o.w * .014, X + w * l, Y, w * .014);
      atas = Math.min(atas, Y);
    } pr[i].atas = atas;
  }
  for (let i = LUKIS - 1; i > 0; i--) {
    const o = pr[i]; if (!o.w) continue; const nampak = pr[i - 1].atas;
    g.save(); g.beginPath(); g.rect(0, 0, W, Math.max(0, nampak + 1)); g.clip();
    for (const [ox, t] of seg[o.a].o) hiasan(t, o.X + o.w * ox, o.Y, o.w * .8, ox);
    for (const c of ada.get(o.a) || []) { const m = pr[i + 1] || o, r = (c.z % S) / S, w = o.w + (m.w - o.w) * r; if (i > 1) badan(o.X + (m.X - o.X) * r + w * c.x, o.Y + (m.Y - o.Y) * r, w * .2, c.w); }
    g.restore();
  }
  if (s !== "menu") { const c = s === "lumba" ? p1.r - p1.l : 0; badan(W / 2 + c * 3 + (Math.random() - .5) * goyang * 2, H - 12 + (Math.random() - .5) * (goyang * 2 + v / MAX), 84, "#d8202f", c * 1.4, turbo > 0); }
  const jm = (t) => (t / 3600 | 0) + ":" + String((t / 60 | 0) % 60).padStart(2, "0") + "." + String(t / 6 % 10 | 0);
  if (s === "menu") { g.fillStyle = "#12141C70"; g.fillRect(0, 0, W, H); teks("Lumba Lebuh Raya", W / 2, 70, 42, "#ffd66b"); teks("◀  " + q.n + "  ▶", W / 2, 132, 28); const r = rekod("lumba" + L); teks(r ? "Masa terbaik " + jm(r) : "Belum ada rekod", W / 2, 160, 16, "#cfd6ef"); teks("Kereta memecut sendiri, anda kawal stereng", W / 2, 206, 15); teks("Tekan Turbo untuk mula", W / 2, 240, 18); return; }
  teks("Tempat " + tempat + "/8", 10, 24, 20, "#ffd66b", "left"); teks("Pusingan " + Math.min(PUSING, pus + 1) + "/" + PUSING, 10, 44, 15, "#fff", "left"); teks(jm(masa), W / 2, 24, 18); teks(Math.round(v / MAX * 220) + " km/j", W - 10, 24, 20, "#fff", "right"); teks("Turbo " + "●".repeat(stok) + "○".repeat(3 - stok), W - 10, 44, 15, "#8fdcff", "right");
  if (s === "sedia") teks(tunggu > 140 ? "3" : tunggu > 80 ? "2" : "1", W / 2, 120, 60, "#ffd66b"); if (s === "lumba" && masa < 50) teks("Mula!", W / 2, 120, 52, "#ffd66b");
  if (s === "tamat") { g.fillStyle = "#12141C99"; g.fillRect(0, 56, W, 150); teks(akhir === 1 ? "Juara!" : "Tempat ke-" + akhir, W / 2, 108, 44, "#ffd66b"); teks("Masa " + jm(masa), W / 2, 142, 20); teks("Tekan Turbo untuk menu", W / 2, 184, 18); }
}
export default { butang: { a: "Turbo", b: "Brek" }, kira, lukis, get uji() { return { s, x, v, pus, tempat, masa, P, c: seg[Math.floor(kedudukan / S)]?.c, kereta, kedudukan }; } };
