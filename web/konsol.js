// Konsol yang boleh dimainkan terus dalam browser. "teras" = nama sistem EmulatorJS.
export const KONSOL = {
  asli: { nama: "Asli Arked Retro", ext: [] },
  gb: { nama: "Game Boy", teras: "gb", ext: ["gb"] },
  gbc: { nama: "Game Boy Color", teras: "gb", ext: ["gbc"] },
  gba: { nama: "Game Boy Advance", teras: "gba", ext: ["gba"] },
  nes: { nama: "NES / Famicom", teras: "nes", ext: ["nes", "fds", "unf"], pita: true },
  snes: { nama: "Super Nintendo", teras: "snes", ext: ["sfc", "smc"], pita: true },
  segaMD: { nama: "Mega Drive / Genesis", teras: "segaMD", ext: ["md", "gen", "smd"], pita: true },
  segaMS: { nama: "Master System", teras: "segaMS", ext: ["sms"], pita: true },
  segaGG: { nama: "Game Gear", teras: "segaGG", ext: ["gg"], pita: true },
  atari2600: { nama: "Atari 2600", teras: "atari2600", ext: ["a26"], pita: true },
  n64: { nama: "Nintendo 64", teras: "n64", ext: ["n64", "z64", "v64"], pita: true },
  psx: { nama: "PlayStation 1", teras: "psx", ext: ["chd", "pbp", "cue", "img", "m3u"] },
  psp: { nama: "PSP", teras: "psp", ext: ["iso", "cso"] },
};
const asli = (id, nama, jenis) => ({ id, nama, jenis, sys: "asli", pembangun: "Arked Retro", lesen: "GPL-3.0", repo: "https://github.com/SyaifulAris/arked-retro", label: `asli/${id}.svg` });
export const ASLI = [asli("kancil", "Lari Kancil", "Lompat & lari"), asli("silat", "Gelanggang Silat", "Lawan"), asli("lumba", "Lumba Lebuh Raya", "Lumba")];
export const iphone = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
export const safari = iphone || /^((?!chrome|android).)*safari/i.test(navigator.userAgent);

export function teka(nama, saiz) {
  const x = nama.split(".").pop().toLowerCase();
  for (const k in KONSOL) if (KONSOL[k].ext.includes(x)) return k;
  if (x === "bin") return saiz > 16e6 ? "psx" : "segaMD";
  return "";
}
