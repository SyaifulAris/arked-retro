// Gelanggang Silat: lawan satu lawan satu, lawan komputer atau dua pemain.
import { W, H, g, p1, p2, dua, tekan, bip, teks, kotak, rekod } from "./teras.js";
const LANTAI = 232;
const WIRA = [
  { n: "Awang", baju: "#d8342f", seluar: "#1f2440", kain: "#f1c04b", kulit: "#a86b42", rambut: "#1c1512", laju: 2.5, kuat: 1 },
  { n: "Melati", baju: "#7a3fa8", seluar: "#2b1a45", kain: "#ffa3c4", kulit: "#c98d62", rambut: "#1c1512", laju: 3, kuat: .88, p: 1 },
  { n: "Badang", baju: "#2f7d4f", seluar: "#3a2a1c", kain: "#e07b2c", kulit: "#8a5533", rambut: "#0f0c0a", laju: 2, kuat: 1.2 },
  { n: "Seroja", baju: "#1f7fa6", seluar: "#f2efe6", kain: "#f1c04b", kulit: "#d19a6e", rambut: "#3a2015", laju: 2.7, kuat: .95, p: 1 }];
const GERAK = { a: { t: 20, m: 6, k: 10, j: 50, d: 6, tolak: 4, b: 300 }, b: { t: 30, m: 11, k: 16, j: 64, d: 10, tolak: 7, b: 200 }, c: { t: 42, m: 12, k: 26, j: 58, d: 20, tolak: 11, b: 130 } };
let s = "menu", mod = 0, pilih = [0, 1], giliran = 0, f = [], pus = 1, masa = 0, jam = 0, lawan = [], ke = 0, tunggu = 0, tulis = "", kesan = [], gegar = 0;
const petarung = (w, x, h) => ({ w, x, y: LANTAI, vx: 0, vy: 0, h, hp: 100, papar: 100, ki: 0, st: "diri", t: 0, menang: 0, kena: 0 });
function pusingan() { f = [0, 1].map((i) => ({ ...petarung(f[i].w, i ? 330 : 150, i ? -1 : 1), menang: f[i].menang, ki: f[i].ki })); jam = 60 * 60; s = "sedia"; tunggu = 90; kesan = []; }
function lawanBaru() { f = [petarung(WIRA[pilih[0]], 150, 1), petarung(WIRA[mod ? pilih[1] : lawan[ke]], 330, -1)]; pus = 1; pusingan(); }

function ai(a, b) {
  const j = Math.abs(a.x - b.x), z = .35 + ke * .22, r = Math.random(), i = { l: 0, r: 0, u: 0, d: 0, a: 0, b: 0, c: 0 }, maju = b.x > a.x ? "r" : "l", undur = maju === "r" ? "l" : "r";
  if (a.pelan > 0) { a.pelan--; i[a.niat] = 1; return [i, ""]; }
  if (["a", "b", "c"].includes(b.st) && b.t < 6 && j < 80 && r < z * .55) { a.niat = r < z * .4 ? "d" : undur; a.pelan = 16; }
  else if (j > 66) { a.niat = r < .75 + z * .2 ? maju : undur; a.pelan = 6 + Math.random() * 10; if (r > .985) return [i, "u"]; }
  else if (r < .012 + z * .035) return [i, a.ki >= 50 && Math.random() < .5 ? "c" : Math.random() < .55 ? "a" : "b"];
  else if (r > .95) { a.niat = undur; a.pelan = 14; }
  return [i, ""];
}
function gerak(a, b, i, tk) {
  a.t++; if (a.kena > 0) a.kena--;
  a.papar += (a.hp - a.papar) * .08;
  const udara = a.y < LANTAI;
  if (a.st === "sakit") { if (a.t > a.lama) a.st = "diri"; }
  else if (GERAK[a.st]) {
    const m = GERAK[a.st]; if (a.st === "c" && a.t > 6 && a.t < 24) a.vx = a.h * 5.5;
    if (a.t >= m.m && a.t <= m.k && !a.sudah && (b.x - a.x) * a.h > -8 && Math.abs(b.x - a.x) < m.j && Math.abs(a.y - b.y) < 56 && b.st !== "tumbang") {
      a.sudah = 1; const tahan = b.st === "tangkis" && b.h === -a.h, d = m.d * a.w.kuat * (tahan ? .2 : 1);
      b.hp = Math.max(0, b.hp - d); b.vx = a.h * m.tolak * (tahan ? .6 : 1); a.ki = Math.min(100, a.ki + (a.st === "c" ? 0 : d + 5)); b.ki = Math.min(100, b.ki + d * .7);
      if (!tahan) { b.st = "sakit"; b.t = 0; b.lama = a.st === "a" ? 15 : 22; if (a.st === "c") b.vy = -5; gegar = m.d * .4; }
      kesan.push({ x: (a.x + b.x) / 2 + a.h * 8, y: Math.min(a.y, b.y) - 62, t: 14, w: tahan ? "#9ad8ff" : "#ffd66b", z: m.d }); bip(tahan ? 520 : m.b, .12, tahan ? "triangle" : "sawtooth", .08, 60);
    }
    if (a.t > m.t) a.st = "diri";
  } else if (a.st !== "tumbang" && a.st !== "juara") {
    a.h = b.x >= a.x ? 1 : -1;
    if (tk === "c" && a.ki < 50) tk = "";
    if (tk && GERAK[tk]) { a.st = tk; a.t = 0; a.sudah = 0; if (tk === "c") { a.ki -= 50; bip(220, .3, "sawtooth", .06, 880); } else bip(180, .06, "triangle", .05, 120); }
    else if (!udara) {
      const v = i.r - i.l; a.st = i.d ? "tangkis" : v ? "jalan" : "diri"; a.vx = i.d ? 0 : v * a.w.laju * (v === a.h ? 1 : .8);
      if (tk === "u") { a.vy = -9.6; a.vx = v * 3; bip(260, .1, "square", .03, 420); }
    }
  }
  a.x += a.vx; if (!udara && a.st !== "jalan") a.vx *= .8;
  a.y += a.vy; a.vy += .5; if (a.y >= LANTAI) { a.y = LANTAI; a.vy = 0; }
  a.x = Math.max(26, Math.min(W - 26, a.x));
}
const tk = (p) => ["c", "b", "a", "u"].find((k) => tekan(p, k)) || "";
function kira() {
  masa++; if (gegar > 0) gegar -= .5;
  kesan = kesan.filter((k) => --k.t > 0);
  if (s === "menu") { dua.on = false; if (tekan(p1, "l") || tekan(p1, "r") || tekan(p1, "u") || tekan(p1, "d")) { mod ^= 1; bip(440, .05); } if (tekan(p1, "a")) { s = "pilih"; giliran = 0; bip(660, .1); } return; }
  if (s === "pilih") {
    const v = tekan(p1, "r") - tekan(p1, "l") || 0; if (v) { pilih[giliran] = (pilih[giliran] + v + 4) % 4; bip(440, .05); }
    if (tekan(p1, "a")) { bip(660, .1); if (mod && !giliran) giliran = 1; else { lawan = [0, 1, 2, 3].filter((x) => x !== pilih[0]); ke = 0; dua.on = !!mod; lawanBaru(); } }
    return;
  }
  if (s === "sedia") { if (--tunggu === 0) { s = "lawan"; bip(880, .25); } return; }
  if (s === "tamat") { if (tunggu > 0) tunggu--; else if (tekan(p1, "a")) { s = "menu"; } return; }
  const [a, b] = f;
  if (s === "lawan") {
    const [ib, tb] = mod ? [p2, tk(p2)] : ai(b, a); gerak(a, b, p1, tk(p1)); gerak(b, a, ib, tb); jam--;
    const j = b.x - a.x; if (Math.abs(j) < 34 && Math.abs(a.y - b.y) < 50) { const q = (34 - Math.abs(j)) / 2 * (j < 0 ? -1 : 1); a.x -= q; b.x += q; }
    if (a.hp <= 0 || b.hp <= 0 || jam <= 0) {
      const m = a.hp === b.hp ? null : a.hp > b.hp ? a : b, kalah = m === a ? b : a; s = "habis"; tunggu = 150;
      if (m) { m.menang++; m.st = "juara"; m.vx = 0; if (kalah.hp <= 0) { kalah.st = "tumbang"; kalah.t = 0; kalah.vy = -5; kalah.vx = -kalah.h * 4; } tulis = kalah.hp <= 0 ? m.w.n + " menang!" : "Masa tamat!"; } else { a.menang++; b.menang++; tulis = "Seri!"; }
      bip(150, .6, "sawtooth", .09, 40);
    }
    return;
  }
  for (const [q, l] of [[a, b], [b, a]]) gerak(q, l, { l: 0, r: 0, d: 0 }, "");
  if (--tunggu > 0) return;
  if (a.menang < 2 && b.menang < 2) { pus++; pusingan(); return; }
  const saya = a.menang >= 2 && a.menang >= b.menang;
  if (!mod && saya && ke < 2) { ke++; lawanBaru(); return; }
  tulis = mod ? (a.menang === b.menang ? "Seri!" : (saya ? a : b).w.n + " juara!") : saya ? "Anda juara gelanggang!" : "Anda tewas"; if (!mod && saya) rekod("silat", rekod("silat") + 1);
  s = "tamat"; tunggu = 40;
}
const POS = { // badan condong, tangan depan (bahu, siku), tangan belakang, kaki depan (pinggul, lutut), kaki belakang
  diri: [.08, .9, -1.9, .5, -2.1, .45, .3, -.45, .35], tangkis: [-.12, 1.7, -2.3, 1.5, -2.2, .5, .5, -.5, .5], a1: [-.1, -.3, -2.2, .7, -2, .5, .4, -.5, .3], a2: [.32, 1.62, -.05, -.4, -1.8, .8, .5, -.75, .1],
  b1: [-.2, .8, -1.8, .2, -1.8, 1.2, 1.7, -.2, .3], b2: [-.5, .5, -1.4, -.5, -1.2, 1.75, .05, -.15, .15], c: [.6, 1.7, -.1, 1.45, -.1, 1, .9, -1.1, .2], sakit: [-.45, .2, -.8, -.3, -.6, .5, .6, -.2, .5],
  lompat: [.1, 1.2, -1.6, -.8, -1.3, 1, 1.6, .1, 1.3], juara: [0, 2.9, -.2, .3, -1.9, .3, .1, -.3, .1], tumbang: [0, .4, -.3, -.5, -.3, .3, .2, -.1, .2] };
function orang(a, sk = 1) {
  const w = a.w, m = GERAK[a.st]; let P = POS[a.st] || POS.diri;
  if (m && a.st !== "c") P = POS[a.st + (a.t >= m.m - 2 && a.t <= m.k + 3 ? 2 : 1)]; else if (a.y < LANTAI && a.st === "diri" || a.y < LANTAI && a.st === "jalan") P = POS.lompat;
  a.p ??= [...P]; const cepat = m ? .5 : .25; P.forEach((v, i) => (a.p[i] += (v - a.p[i]) * cepat));
  const p = a.p, ay = a.st === "jalan" ? Math.sin(masa * .3) * .5 : 0, nafas = a.st === "diri" ? Math.sin(masa * .09) * 1.2 : 0;
  g.save(); g.translate(a.x, a.y); g.scale(a.h * sk, sk);
  if (a.st === "tumbang") { const r = Math.min(1, a.t / 22); g.translate(0, -8 * r); g.rotate(-1.5 * r); }
  g.lineCap = "round"; g.lineJoin = "round";
  const turun = P === POS.tangkis || P === POS.c ? 5 : 0, px = 0, py = -42 + turun, bx = px + Math.sin(p[0]) * 30, by = py - Math.cos(p[0]) * 30 + nafas;
  const ruas = (x, y, s1, s2, l, w1, w2, t1, t2) => { const x1 = x + Math.sin(s1) * l, y1 = y + Math.cos(s1) * l, q = s1 - s2, x2 = x1 + Math.sin(q) * l, y2 = y1 + Math.cos(q) * l; g.strokeStyle = w1; g.lineWidth = t1; g.beginPath(); g.moveTo(x, y); g.lineTo(x1, y1); g.stroke(); g.strokeStyle = w2; g.lineWidth = t2; g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); return [x2, y2]; };
  const titik = ([x, y], r) => { g.fillStyle = w.kulit; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
  titik(ruas(bx - 3, by + 4, p[3], p[4], 16, w.baju, w.baju, 9, 8), 5);
  titik(ruas(px - 3, py, p[7] - ay, p[8], 21, w.seluar, w.seluar, 12, 10), 5);
  titik(ruas(px + 3, py, p[5] + ay, p[6], 21, w.seluar, w.seluar, 13, 11), 5.5);
  g.strokeStyle = w.baju; g.lineWidth = 20; g.beginPath(); g.moveTo(px, py - 6); g.lineTo(bx, by + 6); g.stroke();
  g.strokeStyle = w.kain; g.lineWidth = 7; g.beginPath(); g.moveTo(px - 9, py - 4); g.lineTo(px + 9, py - 3); g.stroke(); g.lineWidth = 4; g.beginPath(); g.moveTo(px - 9, py - 3); g.lineTo(px - 15 - Math.abs(a.vx) * 2, py + 9 + Math.sin(masa * .15) * 2); g.stroke();
  const hx = bx + Math.sin(p[0]) * 14 + 1, hy = by - 13;
  if (w.p) { g.strokeStyle = w.rambut; g.lineWidth = 7; g.beginPath(); g.moveTo(hx - 6, hy); g.quadraticCurveTo(hx - 18, hy + 6, hx - 17 - Math.abs(a.vx) * 2, hy + 24); g.stroke(); }
  g.fillStyle = w.rambut; g.beginPath(); g.arc(hx - 1, hy - 1, 11.5, 0, 7); g.fill(); titik([hx + 2, hy + 1], 9.5);
  g.strokeStyle = w.kain; g.lineWidth = 5; g.beginPath(); g.moveTo(hx - 9, hy - 5); g.lineTo(hx + 10, hy - 6); g.stroke();
  if (!w.p) { g.fillStyle = w.kain; g.beginPath(); g.moveTo(hx - 8, hy - 6); g.lineTo(hx + 1, hy - 20); g.lineTo(hx + 9, hy - 7); g.fill(); }
  g.fillStyle = "#12141C"; g.fillRect(hx + 5, hy - 1, 3, 3);
  titik(ruas(bx + 3, by + 5, p[1], -p[2] * -1, 16, w.baju, w.kulit, 10, 8), 5.5);
  if (a.st === "c") { g.globalAlpha = .55; g.fillStyle = w.kain; g.beginPath(); g.arc(bx + 34, by + 6, 13 + Math.sin(masa) * 3, 0, 7); g.fill(); g.globalAlpha = 1; }
  g.restore();
}
function gelanggang() {
  const gr = g.createLinearGradient(0, 0, 0, 200); gr.addColorStop(0, "#2a1f4d"); gr.addColorStop(.6, "#c2506b"); gr.addColorStop(1, "#ffb56b"); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  g.fillStyle = "#ffe0a0"; g.beginPath(); g.arc(240, 150, 40, 0, 7); g.fill();
  g.fillStyle = "#54305c"; g.beginPath(); g.moveTo(0, 190); for (const [x, y] of [[60, 130], [120, 168], [200, 118], [290, 172], [370, 126], [480, 180]]) g.lineTo(x, y); g.lineTo(480, 200); g.lineTo(0, 200); g.fill();
  for (const x of [54, 366]) { kotak("#2b1630", x + 4, 150, 5, 50); kotak("#2b1630", x + 52, 150, 5, 50); kotak("#3d1f3e", x, 142, 62, 34); kotak("#ffcf70", x + 24, 150, 14, 14); g.fillStyle = "#2b1630"; g.beginPath(); g.moveTo(x - 12, 144); g.lineTo(x + 31, 108); g.lineTo(x + 74, 144); g.fill(); }
  kotak("#8a4b2f", 0, 196, W, 74); for (let i = 0; i < 6; i++) kotak(i % 2 ? "#7a3f28" : "#99573a", 0, 198 + i * i * 2.2, W, 2 + i);
  g.fillStyle = "#00000040"; for (const a of f) { g.beginPath(); g.ellipse(a.x, LANTAI + 3, 26 - (LANTAI - a.y) * .1, 5, 0, 0, 7); g.fill(); }
}
function bar(a, x, kn) {
  kotak("#12141C", x - 2, 14, 194, 16); const p = a.papar * 1.9, h = a.hp * 1.9;
  kotak("#fff", kn ? x : x + 190 - p, 16, p, 12); kotak(a.hp > 30 ? "#f1c04b" : "#e2413b", kn ? x : x + 190 - h, 16, h, 12);
  kotak("#12141C", kn ? x - 2 : x + 88, 32, 104, 8); kotak(a.ki >= 50 ? "#5fd0ff" : "#3b6f9c", kn ? x : x + 190 - a.ki, 34, a.ki, 4);
  teks(a.w.n, kn ? x : x + 190, 56, 15, "#fff", kn ? "left" : "right"); for (let i = 0; i < 2; i++) { g.fillStyle = i < a.menang ? "#f1c04b" : "#12141C"; g.beginPath(); g.arc(kn ? x + 120 + i * 14 : x + 70 - i * 14, 38, 5, 0, 7); g.fill(); }
}
function lukis() {
  g.save(); if (gegar > 0) g.translate((Math.random() - .5) * gegar, (Math.random() - .5) * gegar);
  gelanggang();
  if (s === "menu") {
    orang(contoh[0]); orang(contoh[1]); teks("Gelanggang Silat", W / 2, 62, 42, "#ffd66b");
    ["Lawan komputer", "Dua pemain (papan kekunci atau 2 controller)"].forEach((t, i) => teks((mod === i ? "▶ " : "") + t, W / 2, 106 + i * 26, 20, mod === i ? "#fff" : "#c9a9b8"));
    teks("◀ ▶ pilih, Tumbuk untuk teruskan", W / 2, 260, 15);
  } else if (s === "pilih") {
    g.fillStyle = "#12141Caa"; g.fillRect(0, 0, W, H); teks(giliran ? "Pemain 2, pilih pesilat" : mod ? "Pemain 1, pilih pesilat" : "Pilih pesilat", W / 2, 36, 24, "#ffd66b");
    WIRA.forEach((w, i) => { const x = 75 + i * 110, on = pilih[giliran] === i; kotak(on ? "#A3164F" : "#2b2f45", x - 46, 56, 92, 164); contoh[2 + i].x = x; orang(contoh[2 + i]); teks(w.n, x, 212, 16, on ? "#fff" : "#aab"); });
    teks("Tumbuk untuk sahkan. Semasa lawan: ▲ lompat, ▼ tangkis", W / 2, 250, 15);
  } else {
    const [a, b] = f; if (GERAK[b.st]) { orang(a); orang(b); } else { orang(b); orang(a); }
    for (const k of kesan) { g.strokeStyle = k.w; g.lineWidth = 3; for (let i = 0; i < 8; i++) { const q = i * .785 + .3, r = (15 - k.t) * (1 + k.z * .08); g.beginPath(); g.moveTo(k.x + Math.cos(q) * r, k.y + Math.sin(q) * r); g.lineTo(k.x + Math.cos(q) * r * 1.8, k.y + Math.sin(q) * r * 1.8); g.stroke(); } }
    bar(a, 14, false); bar(b, 276, true); teks(Math.max(0, Math.ceil(jam / 60)), W / 2, 34, 26, "#ffd66b");
    if (s === "sedia") teks(tunggu > 35 ? (mod ? "" : "Lawan " + (ke + 1) + " · ") + "Pusingan " + pus : "Mula!", W / 2, 120, 34, "#ffd66b");
    if (s === "habis") teks(tulis, W / 2, 120, 36, "#ffd66b");
    if (s === "tamat") { g.fillStyle = "#12141C99"; g.fillRect(0, 0, W, H); teks(tulis, W / 2, 120, 36, "#ffd66b"); if (!mod) teks("Kejuaraan dimenangi: " + rekod("silat"), W / 2, 156, 17); teks("Tekan Tumbuk untuk menu", W / 2, 230, 18); }
    if (s === "sedia" && mod) teks("P1: WASD, F G H     P2: anak panah, , . /", W / 2, 258, 13);
  }
  g.restore();
}
const contoh = [petarung(WIRA[0], 90, 1), petarung(WIRA[1], 390, -1), ...WIRA.map((w) => ({ ...petarung(w, 0, 1), y: 190 }))];
contoh.slice(2).forEach((c) => (c.st = "tangkis"));
export default { butang: { a: "Tumbuk", b: "Tendang", c: "Khas" }, kira, lukis, get uji() { return { s, f, ke, pus, jam }; } };
