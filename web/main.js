import { KONSOL, safari } from "./konsol.js";
import { ambilInfo, ambilFail, baca, tulis } from "./simpan.js";
const $ = (s) => document.querySelector(s);
const q = new URLSearchParams(location.search);

function mesej(t) { $("#game").hidden = true; const m = $("#mesej"); m.hidden = false; m.textContent = t; }

let tutup = false;
addEventListener("beforeunload", () => { tutup = true; });
function adaWebGL() { const c = document.createElement("canvas"); return !!(c.getContext("webgl2") || c.getContext("webgl")); }

async function sediaSW() {
  if (!("serviceWorker" in navigator)) return;
  await navigator.serviceWorker.register("sw.js").catch(() => {});
}

async function mula() {
  let g, url, bios;
  if (q.get("g")) {
    g = (await (await fetch("katalog.json")).json()).find((x) => x.id === q.get("g"));
    url = g && g.fail;
  } else if (q.get("f")) {
    g = await ambilInfo(q.get("f"));
    const b = g && await ambilFail(g.id);
    url = b && new File([b], g.fail);
  }
  if (!g || !url) return mesej("Game ini tidak dijumpai pada peranti ini. Kembali ke rak dan pilih semula.");
  const k = KONSOL[g.sys];
  $("#tajuk").textContent = g.nama;
  document.title = g.nama + " · Arked Retro";
  const kunci = q.get("g") ? "g=" + g.id : "f=" + g.id;
  tulis("baru", [kunci, ...baca("baru", []).filter((x) => x !== kunci)].slice(0, 8));

  if (g.sys === "psp") {
    if (safari) return mesej("Game PSP tidak boleh dimainkan pada iPhone, iPad atau Safari. Guna Chrome atau Edge pada Android atau Windows.");
    if (!self.crossOriginIsolated) {
      await sediaSW();
      await navigator.serviceWorker?.ready;
      if (!sessionStorage.getItem("ar_ulang")) { sessionStorage.setItem("ar_ulang", "1"); return location.reload(); }
      return mesej("Browser ini tidak membenarkan mod yang diperlukan oleh PSP. Cuba Chrome atau Edge versi terkini.");
    }
    sessionStorage.removeItem("ar_ulang");
  }
  if (g.sys === "psx") { const b = await ambilInfo("bios-psx"); if (b) bios = new File([await ambilFail("bios-psx")], b.fail); }

  Object.assign(window, {
    EJS_player: "#game", EJS_core: k.teras, EJS_gameUrl: url, EJS_gameName: g.id, EJS_biosUrl: bios || "",
    EJS_pathtodata: new URL("enjin/", location.href).pathname, EJS_threads: g.sys === "psp", EJS_disableDatabases: true, EJS_DEBUG_XX: true,
    EJS_language: "ms-MY", EJS_color: "#A3164F", EJS_backgroundColor: "#12141C", EJS_startButtonName: "Mula main",
    EJS_backgroundImage: g.label ? new URL(g.label, location.href).href : undefined, EJS_backgroundBlur: true,
    EJS_Buttons: { netplay: false, cacheManager: false }, EJS_defaultOptions: { "save-state-location": "browser" },
    EJS_ready: () => window.EJS_emulator.on("exit", () => {
      // "exit" juga dihantar apabila halaman dimuat semula atau game gagal bermula
      if (tutup) return;
      if (window.EJS_emulator.started) location.href = "./";
      else mesej(adaWebGL() ? "Game gagal bermula. Muat semula halaman ini, atau semak fail game anda." : "Browser ini tidak menyokong grafik WebGL. Buka dalam Chrome, Edge atau Safari terkini.");
    }),
  });
  const s = document.createElement("script");
  s.src = "enjin/loader.js";
  document.body.append(s);
}
sediaSW();
mula().catch((e) => { console.error(e); mesej("Game gagal dibuka. Semak sambungan internet dan cuba lagi."); });
