// Lari Kancil: game lompat dan lari. Peta dijana daripada benih tetap bagi setiap peringkat.
import { W, H, g, p1, tekan, bip, teks, kotak, rekod, acak } from "./teras.js";
const T = 24, BARIS = 12, TAHAP = 6;
const LANGIT = [["#8fd3e8", "#d9f2e4"], ["#f3b27a", "#ffe3b0"], ["#28315e", "#6b5a94"]];
let s = "menu", tahap = 1, nyawa = 3, buah = 0, markah = 0, peta, lebar, musuh, item, k, kam = 0, masa = 0, tunggu = 0, zarah = [];
const pada = (x, y) => (x < 0 ? 1 : y < 0 || y >= BARIS ? 0 : peta[y][x] | 0);

function bina(n) {
  const r = acak(n * 7919 + 13), L = 90 + n * 14;
  lebar = L; peta = Array.from({ length: BARIS }, () => new Uint8Array(L)); musuh = []; item = [];
  let x = 0, y = 9;
  const tanah = (n2) => { for (let i = 0; i < n2 && x < L; i++, x++) for (let j = y; j < BARIS; j++) peta[j][x] = j === y ? 1 : 2; };
  const deret = (a, b, n2) => { for (let i = 0; i < n2; i++) item.push({ x: (a + i) * T + 12, y: b * T + 12 }); };
  tanah(9);
  while (x < L - 18) {
    const q = r(), a = x;
    if (q < .28) { // jurang
      const w = 2 + (r() * Math.min(2, .6 + n * .3) | 0); deret(x, y - 3, w); x += w; tanah(4 + r() * 3 | 0);
    } else if (q < .5) { // naik atau turun
      y = Math.max(6, Math.min(9, y + (r() < .5 ? -1 : 1) * (1 + (r() * 2 | 0)))); tanah(5 + r() * 3 | 0);
      if (r() < .5) musuh.push({ x: (a + 3) * T, y: y * T, v: -.6 - n * .08, j: 0 });
    } else if (q < .76) { // pelantar kayu
      tanah(9); for (let i = 2; i < 6; i++) peta[y - 3][a + i] = 3; deret(a + 2, y - 4, 4);
      musuh.push({ x: (a + 7) * T, y: y * T, v: -.6 - n * .08, j: r() < .2 + n * .08 ? 1 : 0 });
    } else { // padang musuh
      tanah(10); deret(a + 3, y - 1, 3);
      for (let i = 0; i < 1 + (n > 2); i++) musuh.push({ x: (a + 5 + i * 3) * T, y: y * T, v: -.7 - n * .08, j: r() < .15 + n * .08 ? 1 : 0 });
    }
  }
  tanah(L - x); zarah = [];
  k = { x: 40, y: 100, vx: 0, vy: 0, h: 1, lantai: 0, kebal: 0 }; kam = 0; masa = 0;
}
function mula() { tahap = 1; nyawa = 3; buah = markah = 0; bina(1); s = "sedia"; tunggu = 70; }
function mati() { nyawa--; bip(300, .5, "sawtooth", .07, 60); s = nyawa > 0 ? "jatuh" : "tamat"; tunggu = 60; if (markah > rekod("kancil")) rekod("kancil", markah); }
const pepejal = (x, y) => { const t = pada(Math.floor(x / T), Math.floor(y / T)); return t === 1 || t === 2; };
function percik(x, y, w) { for (let i = 0; i < 8; i++) zarah.push({ x, y, vx: (Math.random() - .5) * 4, vy: -Math.random() * 4, t: 24, w }); }

function kira() {
  masa++;
  if (s === "menu" || s === "tamat" || s === "menang") { if (tunggu > 0) tunggu--; else if (tekan(p1, "a")) mula(); return; }
  if (s === "sedia") { if (--tunggu <= 0) s = "main"; return; }
  if (s === "jatuh") { if (--tunggu <= 0) { bina(tahap); s = "sedia"; tunggu = 50; } return; }
  if (s === "siap") { k.x += 2; if (--tunggu <= 0) { if (tahap === TAHAP) { s = "menang"; tunggu = 40; if (markah > rekod("kancil")) rekod("kancil", markah); } else { tahap++; bina(tahap); s = "sedia"; tunggu = 70; } } return; }
  const laju = p1.b ? 3.7 : 2.7, arah = p1.r - p1.l;
  k.vx += (arah * laju - k.vx) * (k.lantai ? .18 : .1); if (arah) k.h = arah;
  if (tekan(p1, "a") || tekan(p1, "u")) k.minta = 8; else if (k.minta > 0) k.minta--;
  if (k.lantai) k.sisa = 6; else if (k.sisa > 0) k.sisa--;
  if (k.minta > 0 && k.sisa > 0) { k.vy = -9.4; k.minta = k.sisa = 0; bip(330, .16, "square", .05, 720); }
  if (k.vy < -3 && !p1.a && !p1.u) k.vy = -3;
  k.vy = Math.min(9, k.vy + .5);
  const nx = k.x + k.vx, sisi = nx + Math.sign(k.vx) * 9;
  if (pepejal(sisi, k.y - 3) || pepejal(sisi, k.y - 20)) k.vx = 0; else k.x = Math.max(10, nx);
  const kaki = k.y; k.y += k.vy; k.lantai = 0;
  if (k.vy >= 0) for (const dx of [-7, 7]) {
    const by = Math.floor(k.y / T), t = pada(Math.floor((k.x + dx) / T), by);
    if (t && kaki <= by * T + 1) { k.y = by * T; k.vy = 0; k.lantai = 1; }
  } else if (pepejal(k.x, k.y - 24)) k.vy = 1;
  if (k.kebal > 0) k.kebal--;
  if (k.y > BARIS * T + 40) return mati();
  item = item.filter((i) => { if (Math.abs(i.x - k.x) < 16 && Math.abs(i.y - k.y + 12) < 20) { buah++; markah += 10; bip(880, .08, "square", .04, 1320); if (buah % 50 === 0) nyawa++; return false; } return true; });
  for (const m of musuh) {
    if (m.mati || Math.abs(m.x - k.x) > 420) continue;
    const dx = Math.sign(m.v) * 10;
    if (pepejal(m.x + dx, m.y - 6) || !pada(Math.floor((m.x + dx) / T), Math.floor((m.y + 2) / T))) m.v *= -1; else m.x += m.v;
    if (Math.abs(m.x - k.x) < 17 && k.y > m.y - 20 && k.y - 22 < m.y) {
      if (k.vy > 0 && kaki < m.y - 6 && !m.j) { m.mati = 1; k.vy = p1.a || p1.u ? -9 : -6; markah += 50; percik(m.x, m.y - 8, "#c9e265"); bip(200, .12, "square", .06, 90); }
      else if (!k.kebal) return mati();
    }
  }
  if (k.x > (lebar - 5) * T) { s = "siap"; tunggu = 70; markah += 200; [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => bip(f, .16), i * 110)); }
  kam += (Math.max(0, Math.min(lebar * T - W, k.x - W * .4)) - kam) * .15;
}
function kancil(x, y, h, lari) {
  g.save(); g.translate(Math.round(x), Math.round(y)); g.scale(h, 1);
  const a = lari ? Math.sin(masa * .5) * 5 : 0;
  for (const [q, o] of [[-8, a], [-4, -a], [5, -a], [8, a]]) kotak("#5b2f17", q + o * .5, -8, 3, 8 - Math.abs(o) * .4);
  kotak("#a85a2a", -11, -19, 21, 12); kotak("#e8c9a0", -8, -10, 16, 3); kotak("#e8c9a0", -13, -19, 3, 5);
  kotak("#a85a2a", 6, -26, 6, 10); kotak("#b9682f", 6, -31, 12, 9); kotak("#e8c9a0", 14, -26, 5, 4);
  kotak("#7b3f1c", 5, -36, 4, 7); kotak("#12141C", 13, -29, 2, 3); kotak("#12141C", 18, -26, 2, 2);
  kotak("#A3164F", 5, -21, 8, 3); g.restore();
}
function latar(n) {
  const [a, b] = LANGIT[(n - 1) >> 1], gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, a); gr.addColorStop(1, b);
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
  g.fillStyle = n > 4 ? "#f4efcf" : "#fff6c9"; g.beginPath(); g.arc(390, 52, 22, 0, 7); g.fill();
  for (const [f, w, t, z] of [[.15, n > 4 ? "#3d4274" : "#7fb8a4", 150, 60], [.35, n > 4 ? "#2b335c" : "#4f9478", 190, 40]]) {
    g.fillStyle = w; g.beginPath(); g.moveTo(0, H);
    for (let x = 0; x <= W; x += 8) { const q = x + kam * f; g.lineTo(x, t - Math.sin(q * .012) * z * .6 - Math.sin(q * .031 + 2) * z * .3); }
    g.lineTo(W, H); g.fill();
  }
  for (let i = 0; i < 7; i++) { // pokok kelapa
    const x = ((i * 137 - kam * .6) % 960 + 960) % 960 - 60, y = 238; g.strokeStyle = "#6a4a35"; g.lineWidth = 5; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + 4, y - 50, x + 16, y - 92); g.stroke();
    g.strokeStyle = "#2f7a4d"; g.lineWidth = 6; for (const d of [-34, -20, 20, 34]) { g.beginPath(); g.moveTo(x + 16, y - 92); g.quadraticCurveTo(x + 16 + d * .6, y - 112, x + 16 + d, y - 92 + Math.abs(d) * .4); g.stroke(); }
  }
}
function lukis() {
  const awal = s === "menu" || s === "tamat" || s === "menang"; if (!peta) bina(1);
  latar(tahap); g.save(); g.translate(-Math.round(kam), -18);
  const x0 = Math.floor(kam / T);
  for (let x = x0; x < x0 + W / T + 2; x++) for (let y = 0; y < BARIS; y++) {
    const t = x < lebar ? pada(x, y) : 0, X = x * T, Y = y * T; if (!t) continue;
    if (t === 3) { kotak("#8a5a30", X, Y, T, 9); kotak("#b98146", X, Y, T, 3); kotak("#5e3b1e", X + 22, Y, 2, 9); }
    else { kotak("#8b5636", X, Y, T, T); kotak("#754528", X + (x * 7 + y * 5) % 16, Y + 11, 6, 4); if (t === 1) { kotak("#3f9b4f", X, Y, T, 7); kotak("#7cc95a", X, Y, T, 3); } }
  }
  for (const i of item) { const y = i.y + Math.sin(masa * .08 + i.x) * 2; g.fillStyle = "#d42a3f"; g.beginPath(); g.arc(i.x, y, 6, 0, 7); g.fill(); g.strokeStyle = "#ff8d7a"; g.lineWidth = 1.5; for (let q = 0; q < 6; q++) { g.beginPath(); g.moveTo(i.x + Math.cos(q * 1.05) * 5, y + Math.sin(q * 1.05) * 5); g.lineTo(i.x + Math.cos(q * 1.05) * 9, y + Math.sin(q * 1.05) * 9); g.stroke(); } kotak("#2f7a4d", i.x - 1, y - 11, 3, 4); }
  for (const m of musuh) { if (m.mati) continue; const q = Math.sin(masa * .2) * 2;
    if (m.j) { g.fillStyle = "#4a3a4f"; for (let i = 0; i < 5; i++) { g.beginPath(); g.moveTo(m.x - 12 + i * 5, m.y - 10); g.lineTo(m.x - 9 + i * 5, m.y - 24); g.lineTo(m.x - 6 + i * 5, m.y - 10); g.fill(); } kotak("#7d6274", m.x - 11, m.y - 13, 22, 10); }
    else { kotak("#6fae3d", m.x - 10, m.y - 13, 20, 10); kotak("#c9e265", m.x - 8, m.y - 6, 16, 3); kotak("#6fae3d", m.x - 9, m.y - 18, 6, 6); kotak("#6fae3d", m.x + 3, m.y - 18, 6, 6); }
    kotak("#fff", m.x + Math.sign(m.v) * 6 - 2, m.y - 16 + (m.j ? 5 : 0), 4, 4); kotak("#12141C", m.x + Math.sign(m.v) * 7 - 1, m.y - 15 + (m.j ? 5 : 0), 2, 2); kotak("#3d2c2c", m.x - 9 + q, m.y - 3, 5, 3); kotak("#3d2c2c", m.x + 4 - q, m.y - 3, 5, 3); }
  const e = (lebar - 5) * T; let ey = 0; while (ey < BARIS && !pada(lebar - 4, ey)) ey++; ey *= T; // pondok
  kotak("#6d4526", e, ey - 40, 6, 40); kotak("#6d4526", e + 62, ey - 40, 6, 40); kotak("#a0683a", e - 2, ey - 52, 72, 26); kotak("#12141C", e + 26, ey - 48, 18, 22);
  g.fillStyle = "#d9a441"; g.beginPath(); g.moveTo(e - 14, ey - 50); g.lineTo(e + 34, ey - 88); g.lineTo(e + 82, ey - 50); g.fill();
  if (!awal && s !== "jatuh") kancil(k.x, k.y, k.h, Math.abs(k.vx) > .4 && k.lantai || s === "siap");
  zarah = zarah.filter((z) => (z.x += z.vx, z.y += z.vy += .3, kotak(z.w, z.x, z.y, 3, 3), --z.t > 0));
  g.restore();
  if (awal) {
    g.fillStyle = "#12141C88"; g.fillRect(0, 0, W, H);
    teks(s === "menu" ? "Lari Kancil" : s === "menang" ? "Tahniah, kancil selamat!" : "Tamat", W / 2, 88, s === "menang" ? 32 : 44, "#ffd66b");
    kancil(W / 2, 148, 1, true);
    if (s !== "menu") teks("Markah " + markah, W / 2, 180, 20);
    teks("Rekod " + rekod("kancil"), W / 2, 204, 16, "#cfd6ef"); teks("Tekan Lompat untuk mula", W / 2, 238, 18);
  } else {
    teks("Rambutan " + buah, 10, 22, 16, "#fff", "left"); teks("Nyawa " + nyawa, W / 2, 22, 16); teks("Markah " + markah, W - 10, 22, 16, "#fff", "right");
    if (s === "sedia") teks("Peringkat " + tahap + " / " + TAHAP, W / 2, 120, 34, "#ffd66b");
    if (s === "siap") teks("Sampai!", W / 2, 120, 38, "#ffd66b");
  }
}
export default { butang: { a: "Lompat", b: "Lari" }, kira, lukis, get uji() { return { s, tahap, nyawa, k, lebar, musuh, pada, T, buah }; }, bina, set tahap(n) { tahap = n; bina(n); s = "main"; }, simpan: () => structuredClone({ s, k, musuh, item }), muat(o) { ({ s, k, musuh, item } = structuredClone(o)); } };
