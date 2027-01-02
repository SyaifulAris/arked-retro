import { KONSOL, ASLI, teka, tekaZip, iphone, safari } from "./konsol.js";
import { senarai, simpan, buang, ambilInfo, baca, tulis } from "./simpan.js";
import { status, simpanSemua, bolehOffline } from "./offline.js";
const $ = (s) => document.querySelector(s);
const el = (t, a = {}, ...anak) => { const e = document.createElement(t); for (const k in a) k in e ? (e[k] = a[k]) : e.setAttribute(k, a[k]); e.append(...anak); return e; };
const mb = (n) => (n / 1e6 < 1 ? Math.max(1, Math.round(n / 1e3)) + " KB" : n / 1e6 >= 1000 ? (n / 1e9).toFixed(1) + " GB" : (n / 1e6).toFixed(n < 1e7 ? 1 : 0) + " MB");
let simpanan = new Set(), katalog = [], milik = [], tapis = "", suka = new Set(baca("suka", []));

/* ---------- Kartrij ---------- */
function kartrij(g, sendiri) {
  const a = el("a", { className: "krt", href: (g.sys === "asli" ? "asli.html?" : "main.html?") + (sendiri ? "f=" : "g=") + encodeURIComponent(g.id) });
  a.dataset.sys = g.sys;
  const lab = el("span", { className: "lab" });
  if (g.label) lab.append(el("img", { src: g.label, alt: "", loading: "lazy", width: 320, height: 288 }));
  else lab.append(el("span", { className: "tanpa", textContent: g.nama }));
  a.append(el("span", { className: "gerigi" }), lab, el("b", { textContent: g.nama }), el("small", { textContent: KONSOL[g.sys].nama + (sendiri ? " · " + mb(g.saiz) : "") }));
  const bungkus = el("div", { className: "kotak" }, a);
  if (sendiri) bungkus.append(el("button", { className: "ikn", textContent: "×", ariaLabel: "Buang " + g.nama, onclick: async () => { if (confirm("Buang " + g.nama + " dari peranti ini?")) { await buang(g.id); await muatMilik(); } } }));
  else {
    const b = el("button", { className: "ikn", textContent: suka.has(g.id) ? "★" : "☆", ariaLabel: "Kegemaran: " + g.nama, ariaPressed: String(suka.has(g.id)) });
    b.onclick = () => { suka.has(g.id) ? suka.delete(g.id) : suka.add(g.id); tulis("suka", [...suka]); b.textContent = suka.has(g.id) ? "★" : "☆"; b.ariaPressed = String(suka.has(g.id)); if (tapis === "suka") lukis(); };
    bungkus.append(b);
  }
  return bungkus;
}

function lukis() {
  const c = $("#cari").value.trim().toLowerCase(), j = $("#jenis").value;
  const s = katalog.filter((g) => (!tapis || (tapis === "suka" ? suka.has(g.id) : tapis === "ada" ? bolehOffline(simpanan, g) : g.sys === tapis)) && (!j || g.jenis === j) && (g.nama + " " + g.pembangun).toLowerCase().includes(c));
  $("#grid").replaceChildren(...s.map((g) => kartrij(g)));
  $("#kira").textContent = s.length ? s.length + " game percuma" : tapis === "suka" ? "Belum ada kegemaran. Tekan ☆ pada mana-mana game." : "Tiada game sepadan. Cuba carian lain.";
}
function lukisCip() {
  const ada = [...new Set(katalog.map((g) => g.sys))];
  const urut = Object.keys(KONSOL).filter((k) => ada.includes(k));
  $("#cip").replaceChildren(...[["", "Semua"], ["suka", "★ Kegemaran"], ["ada", "✓ Tersimpan"], ...urut.map((k) => [k, KONSOL[k].nama])].map(([k, n]) =>
    el("button", { textContent: n, ariaPressed: String(tapis === k), onclick: () => { tapis = k; lukisCip(); lukis(); if (k === "ada") lukisOffline(); } })));
}
function lukisBaru() {
  const b = baca("baru", []).map((x) => { const [t, id] = [x[0], x.slice(2)]; const g = (t === "g" ? katalog : milik).find((y) => y.id === id); return g && kartrij(g, t === "f"); }).filter(Boolean);
  b.forEach((x) => x.querySelector(".ikn").remove());
  $("#sambung").hidden = !b.length;
  $("#baru").replaceChildren(...b);
}

/* ---------- Fail sendiri ---------- */
async function muatMilik() {
  milik = (await senarai().catch(() => [])).filter((x) => x.sys);
  $("#milik").replaceChildren(...milik.map((g) => kartrij(g, true)));
  const b = await ambilInfo("bios-psx").catch(() => null);
  $("#biosAda").textContent = b ? "BIOS tersimpan: " + b.fail : "";
  lukisBaru();
}
function tanya(f, sys) {
  return new Promise((ya) => {
    const d = $("#dlg");
    $("#dlgNama").textContent = f.name + " · " + mb(f.size);
    $("#dlgSys").value = sys || "psx";
    d.returnValue = "batal";
    d.addEventListener("close", () => ya(d.returnValue === "ok" ? $("#dlgSys").value : null), { once: true });
    d.showModal();
  });
}
$("#pilih").onchange = (e) => tambahFail(e, false);
$("#folder").onchange = (e) => tambahFail(e, true);
if (iphone) $("#folderLbl").hidden = true; // iOS tidak menyokong pilihan folder
async function tambahFail(e, folder) {
  let fail = [...e.target.files];
  if (folder) fail = fail.filter((f) => /\.(zip|7z|bin|iso|img)$/i.test(f.name) || teka(f.name, f.size));
  const st = $("#status");
  let siap = 0, ulang = 0;
  try {
    if (fail.length) await navigator.storage?.persist?.();
    for (const f of fail) {
      const x = f.name.split(".").pop().toLowerCase();
      const pasti = x === "zip" ? await tekaZip(f) : !["bin", "7z", "iso", "img", "cue"].includes(x) && teka(f.name, f.size);
      if (milik.some((m) => m.fail === f.name && m.saiz === f.size)) { ulang++; continue; }
      const sys = pasti || await tanya(f, teka(f.name, f.size));
      if (!sys) continue;
      if (x === "cue") { st.textContent = "Fail .cue sahaja tidak cukup. Zip-kan fail .cue bersama semua fail .bin, kemudian tambah zip itu."; continue; }
      st.textContent = "Menyimpan " + f.name + "…";
      await simpan({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), sys, nama: f.name.replace(/\.[^.]+$/, ""), fail: f.name, saiz: f.size }, f);
      siap++;
      if (sys === "psp" && safari) st.textContent = "Disimpan, tetapi game PSP tidak boleh dimainkan pada iPhone atau Safari.";
      else st.textContent = siap + " fail ditambah.";
    }
    if (ulang) st.textContent = siap + " fail ditambah, " + ulang + " sudah ada.";
    if (folder && !fail.length) st.textContent = "Tiada fail game dijumpai dalam folder itu.";
  } catch (err) {
    st.textContent = "Fail tidak dapat disimpan. Ruang storan mungkin penuh: buang game lain dan cuba lagi.";
  }
  e.target.value = "";
  muatMilik();
}
$("#bios").onchange = async (e) => {
  const f = e.target.files[0];
  if (f) await simpan({ id: "bios-psx", fail: f.name }, f).catch(() => { $("#biosAda").textContent = "BIOS tidak dapat disimpan."; });
  e.target.value = "";
  muatMilik();
};

/* ---------- Konsol ---------- */
const luar = (u, t) => `<a href="${u}" target="_blank" rel="noopener">${t}</a>`;
$("#s-konsol").innerHTML = `
<h2>Apa yang boleh dimainkan</h2>
<h3>Terus dalam app ini</h3>
<div class="skrol"><table><thead><tr><th>Konsol</th><th>Android</th><th>Windows</th><th>iPhone</th><th>Fail</th></tr></thead><tbody>
<tr><th>Game Boy, Color, Advance</th><td>Ya</td><td>Ya</td><td>Ya</td><td>.gb .gbc .gba</td></tr>
<tr><th>Game tape: NES, SNES, Sega, Atari 2600</th><td>Ya</td><td>Ya</td><td>Ya</td><td>.nes .sfc .smc .md .sms .gg .a26</td></tr>
<tr><th>PlayStation 1</th><td>Ya</td><td>Ya</td><td>Ya</td><td>.chd .pbp .bin, atau zip</td></tr>
<tr><th>Nintendo 64</th><td>Telefon laju</td><td>Ya</td><td>Telefon laju</td><td>.n64 .z64 .v64</td></tr>
<tr><th>PSP</th><td>Telefon laju</td><td>Ya</td><td class="x">Tidak</td><td>.iso .cso</td></tr>
</tbody></table></div>
<h3>Perlu program berasingan</h3>
<p>Konsol ini terlalu berat untuk browser. Program di bawah percuma dan rasmi daripada pembangunnya. Anda perlu game dan BIOS atau firmware milik anda sendiri.</p>
<div class="skrol"><table><thead><tr><th>Konsol</th><th>Program</th><th>Peranti</th></tr></thead><tbody>
<tr><th>PlayStation 2</th><td>${luar("https://pcsx2.net", "PCSX2")}</td><td>Windows</td></tr>
<tr><th>PlayStation 3</th><td>${luar("https://rpcs3.net", "RPCS3")}</td><td>Windows, komputer berkuasa</td></tr>
<tr><th>PlayStation 4</th><td>${luar("https://shadps4.net", "shadPS4")}</td><td>Windows, masih eksperimen</td></tr>
<tr><th>Xbox (asal)</th><td>${luar("https://xemu.app", "xemu")}</td><td>Windows</td></tr>
<tr><th>PSP pada iPhone</th><td>${luar("https://www.ppsspp.org", "PPSSPP")}</td><td>iPhone, Android, Windows</td></tr>
</tbody></table></div>`;

/* ---------- Bantuan ---------- */
$("#s-bantuan").innerHTML = `
<h2>Pasang pada peranti</h2>
<ul>
<li><b>iPhone:</b> buka dalam Safari, tekan Kongsi, kemudian Add to Home Screen.</li>
<li><b>Android:</b> buka dalam Chrome, tekan ⋮, kemudian Install app.</li>
<li><b>Windows:</b> buka dalam Edge atau Chrome, tekan ikon pasang di bar alamat.</li>
</ul>
<h2>Kawalan</h2>
<ul>
<li><b>Telefon:</b> butang muncul di skrin.</li>
<li><b>Papan kekunci:</b> anak panah untuk gerak, Z untuk A, X untuk B, Enter untuk Start, V untuk Select.</li>
<li><b>Controller:</b> sambung melalui Bluetooth atau USB, kemudian tekan mana-mana butang.</li>
</ul>
<p>Tukar butang melalui menu di bawah skrin game.</p>
<h2>Simpan kemajuan</h2>
<p>Guna <b>Simpan keadaan</b> dalam menu game untuk menyimpan tempat anda berhenti. Simpanan kekal dalam browser peranti ini. Mengosongkan data browser akan memadamnya bersama fail game anda.</p>
<h2>Main tanpa internet</h2>
<p>Tekan <b>Simpan semua</b> di atas Rak sekali sahaja. Selepas itu semua game, dan fail game anda sendiri, boleh dimainkan tanpa internet.</p>
<p>Pada iPhone, pasang app ke Home Screen dahulu, kemudian tekan Simpan semua dari dalam app itu. Safari boleh memadam simpanan laman yang lama tidak dibuka.</p>
<h2>Kredit dan lesen</h2>
<p>Dikuasakan oleh ${luar("https://emulatorjs.org", "EmulatorJS")} (GPL-3.0). Semua game di rak dibuat oleh pembangun bebas dan dikongsi di bawah lesen terbuka. ${luar("https://github.com/SyaifulAris/arked-retro", "Kod sumber app ini")}.</p>
<details><summary>Senarai game dan lesen</summary><ul id="kredit"></ul></details>`;

/* ---------- Main tanpa internet ---------- */
let henti = null;
async function lukisOffline() {
  const k = $("#offline");
  if (!("serviceWorker" in navigator) || !("caches" in window)) return;
  let s;
  try { s = await status(); } catch { return; }
  simpanan = s.ada;
  k.hidden = false;
  const penuh = !s.baki.length;
  $("#offTajuk").textContent = penuh ? "✓ Sedia dimainkan tanpa internet" : navigator.onLine ? "Main tanpa internet" : "Anda di luar talian";
  $("#offTeks").textContent = penuh ? "Semua game dan enjin konsol ada dalam peranti ini." : navigator.onLine ? "Simpan semua game dan enjin konsol dalam peranti ini. Baki " + mb(s.bakiSaiz) + ", sekali sahaja." : "Pilih ✓ Tersimpan untuk lihat game yang boleh dimainkan sekarang.";
  $("#offBtn").hidden = penuh || !navigator.onLine;
  $("#offBtn").textContent = "Simpan semua";
  $("#offBar").hidden = true;
  if (tapis === "ada") lukis();
}
$("#offBtn").onclick = async () => {
  if (henti) return henti.abort();
  henti = new AbortController();
  const bar = $("#offBar");
  $("#offBtn").textContent = "Berhenti";
  bar.hidden = false; bar.value = 0;
  $("#offTeks").textContent = "Memuat turun…";
  let gagal = 1;
  try { gagal = await simpanSemua((n, j) => { bar.value = j ? n / j : 1; $("#offTeks").textContent = mb(n) + " daripada " + mb(j); }, henti.signal); } catch {}
  const batal = henti.signal.aborted;
  henti = null;
  await lukisOffline();
  if (batal) $("#offTeks").textContent = "Dihentikan. Fail yang sudah siap kekal tersimpan.";
  else if (gagal) $("#offTeks").textContent = gagal + " fail gagal disimpan; yang lain sudah sedia. Semak internet dan ruang storan, jangan guna mod Private atau Incognito, kemudian tekan lagi.";
};
addEventListener("online", () => henti || lukisOffline());
addEventListener("offline", () => henti || lukisOffline());

/* ---------- Tab & pasang ---------- */
function tab() {
  const t = ["rak", "fail", "konsol", "bantuan"].includes(location.hash.slice(1)) ? location.hash.slice(1) : "rak";
  document.querySelectorAll("main>section").forEach((s) => (s.hidden = s.id !== "s-" + t));
  document.querySelectorAll(".tab a").forEach((a) => a.hash === "#" + t ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"));
  scrollTo(0, 0);
}
addEventListener("hashchange", tab);
let pasang;
addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); pasang = e; $("#pasang").hidden = false; });
$("#pasang").onclick = async () => { pasang.prompt(); await pasang.userChoice; $("#pasang").hidden = true; };
if (iphone && !navigator.standalone) { $("#pasang").hidden = false; $("#pasang").onclick = () => { location.hash = "bantuan"; }; }

$("#dlgSys").append(...Object.entries(KONSOL).filter(([k]) => k !== "asli").map(([k, v]) => el("option", { value: k, textContent: v.nama })));
$("#cari").oninput = lukis;
$("#jenis").onchange = lukis;
tab();
if ("serviceWorker" in navigator) navigator.serviceWorker.register("sw.js").catch(() => {});
(async () => {
  try { katalog = [...ASLI, ...await (await fetch("katalog.json")).json()]; } catch { $("#kira").textContent = "Senarai game gagal dimuat. Semak internet dan muat semula."; return; }
  $("#jenis").append(...[...new Set(katalog.map((g) => g.jenis))].sort().map((j) => el("option", { value: j, textContent: j })));
  $("#kredit").append(...katalog.map((g) => el("li", {}, el("a", { href: g.repo, target: "_blank", rel: "noopener", textContent: g.nama }), ` · ${g.pembangun} · `, g.teks ? el("a", { href: g.teks, target: "_blank", textContent: g.lesen }) : g.lesen)));
  lukisCip(); lukis(); await muatMilik(); await lukisOffline();
})();
