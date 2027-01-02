"""Bina laman Arked Retro ke dalam folder dist/.

Game percuma dimuat turun dari katalog homebrew pada versi yang ditetapkan,
jadi repo ini kekal kecil.
"""
import hashlib, io, json, os, shutil, sys, urllib.parse, urllib.request
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
D = ROOT / "dist"
NM = ROOT / "node_modules"
CACHE = ROOT / ".cache"


# Versi katalog yang ditetapkan
VERSI = {
    "gbdev/database": "85f81ef3ab6f5a66ccf4ec2c6457b48026363ef0",
    "nesdev-org/homebrew-db": "35b4297bb5c53b40b627529a7211d5d45ed920d8",
    "gbadev-org/games": "5959586dbc2faf0e4e60351bc5761242ebccae2d",
    "retrobrews/nes-games": "d20061bf9917e8bb8b947d4dba8c59372f5762a0",
    "retrobrews/snes-games": "2329cb432b4cad13aa6a9d2ad0699c771780b378",
    "retrobrews/md-games": "69799854cb357a252ff5eda173381feb5e81aac5",
    "retrobrews/sms-games": "81fb3d1b9d435eb5af930e3ac2bc39de1fdcb730",
}


def ambil(e, fail):
    asas = f"{e['sumber']}/{VERSI[e['sumber']]}/"
    laluan = asas + (f"entries/{e['folder']}/" if "folder" in e else "") + fail
    c = CACHE / urllib.parse.quote(laluan, safe="")
    if not c.exists():
        url = "https://raw.githubusercontent.com/" + urllib.parse.quote(laluan)
        for cuba in range(4):
            try:
                b = urllib.request.urlopen(url, timeout=120).read()
                break
            except Exception as x:
                if cuba == 3:
                    raise RuntimeError(f"Gagal muat turun {url}: {x}")
        c.write_bytes(b)
    return c.read_bytes()


def nama(d):
    if isinstance(d, dict): return d["name"]
    if isinstance(d, list): return ", ".join(map(nama, d))
    return str(d)


def butiran(sumber, jenis, folder):
    """Baca nama, pembangun, lesen dan fail game dari game.json katalog."""
    e = {"sumber": sumber, "folder": folder, "jenis": jenis, "id": folder.replace("_", "-")}
    g = json.loads(ambil(e, "game.json"))
    fail = [f["filename"] for f in g["files"] if f.get("default")] or [f["filename"] for f in g["files"] if f.get("playable")]
    e["rom"] = fail[0]
    asas = {"gbdev/database": "gb", "gbadev-org/games": "gba", "nesdev-org/homebrew-db": "nes"}[sumber]
    e["sys"] = "gbc" if e["rom"].lower().endswith(".gbc") or g.get("platform") == "GBC" else asas
    e["nama"] = g["title"].strip("<>").replace(" (GBA Jam 2021)", "")
    e["pembangun"] = nama(g["developer"])
    e["lesen"] = g.get("gameLicense") or g["license"]
    e["repo"] = g.get("repository") or g.get("gameWebsite") or f"https://github.com/{sumber}/tree/HEAD/entries/{folder}"
    e["skrin"] = (g.get("screenshots") or [None])[0]
    return e


def label(b, keluar):
    im = Image.open(io.BytesIO(b))
    im.seek(0)
    im = im.convert("RGB")
    w, h = im.size
    r = 10 / 9
    if w / h > r:
        n = int(h * r); im = im.crop(((w - n) // 2, 0, (w - n) // 2 + n, h))
    else:
        n = int(w / r); im = im.crop((0, (h - n) // 2, w, (h - n) // 2 + n))
    im = im.resize((320, 288), Image.NEAREST if w <= 320 else Image.LANCZOS)
    im.save(keluar, "WEBP", quality=82)


def ikon(px, isi=1.0):
    """Ikon kartrij; dilukis pada grid 32 x 32."""
    im = Image.new("RGB", (32, 32), "#2B3A8C")
    d = ImageDraw.Draw(im)
    d.rectangle((7, 5, 24, 26), fill="#D5D8DE")
    d.rectangle((7, 5, 8, 6), fill="#2B3A8C"); d.rectangle((23, 5, 24, 6), fill="#2B3A8C")
    for y in (7, 9): d.line((11, y, 20, y), fill="#9AA0AD")
    d.rectangle((9, 12, 22, 21), fill="#A3164F")
    d.polygon([(14, 14), (14, 19), (19, 16)], fill="#FFFFFF")
    d.rectangle((14, 24, 17, 24), fill="#9AA0AD")
    return im.resize((px, px), Image.NEAREST)


def butiran_lain(e):
    """Game yang lesen terbukanya disertakan oleh pembangun dalam fail .txt di sebelah ROM."""
    e = dict(e)
    asas = Path(e["rom"]).stem
    e["id"], e["skrin"] = asas, asas + ".png"
    teks = ambil(e, asas + ".txt")
    try: teks = teks.decode("utf8")
    except UnicodeDecodeError: teks = teks.decode("cp1252", "replace")
    e["teks"] = f"lesen/{asas}.txt"
    (D / e["teks"]).write_text(teks, "utf8")
    e.setdefault("repo", f"https://github.com/{e['sumber']}")
    return e


def satu(kunci):
    e = butiran_lain(kunci) if isinstance(kunci, dict) else butiran(*kunci)
    rom = ambil(e, e["rom"])
    e["saiz"] = len(rom)
    ext = Path(e["rom"]).suffix.lower()
    (D / "game" / (e["id"] + ext)).write_bytes(rom)
    o = {k: e[k] for k in ("id", "sys", "nama", "pembangun", "lesen", "repo", "jenis", "saiz")}
    o["fail"] = "game/" + e["id"] + ext
    if e.get("teks"): o["teks"] = e["teks"]
    if e["skrin"]:
        label(ambil(e, e["skrin"]), D / "label" / (e["id"] + ".webp"))
        o["label"] = "label/" + e["id"] + ".webp"
    return o


def offline(senarai):
    """Senarai fail [laluan, saiz] untuk main tanpa internet sepenuhnya."""
    def s(*corak): return [[str(f.relative_to(D)), f.stat().st_size] for c in corak for f in sorted(D.glob(c)) if f.is_file()]
    return {
        "asas": s("enjin/loader.js", "enjin/emulator.css", "enjin/version.json", "enjin/localization/ms-MY.json", "enjin/src/*.js", "enjin/compression/*", "enjin/cores/reports/*.json"),
        "game": [[e["fail"], e["saiz"]] for e in senarai] + s("label/*.webp"),
        # Kedua-dua varian (biasa dan legacy): enjin memilih ikut laporan teras dan tetapan pengguna
        "teras": [x for x in s("enjin/cores/*-wasm.data") if "ppsspp" not in x[0]],
        "psp": s("enjin/cores/ppsspp*"),
    }


def main():
    CACHE.mkdir(exist_ok=True)
    shutil.rmtree(D, ignore_errors=True)
    shutil.copytree(ROOT / "web", D)
    for s in ("game", "label", "ikon", "fon", "lesen"): (D / s).mkdir(exist_ok=True)
    # Enjin
    shutil.copytree(NM / "@emulatorjs/emulatorjs/data", D / "enjin", ignore=shutil.ignore_patterns("cores"))
    shutil.copy(NM / "@emulatorjs/emulatorjs/LICENSE", D / "enjin/LICENSE")
    (D / "enjin/cores/reports").mkdir(parents=True)
    perlu = json.loads((ROOT / "package.json").read_text("utf8"))["dependencies"]
    for p in [NM / k for k in perlu if k.startswith("@emulatorjs/core-")]:
        for f in p.iterdir():
            # Hanya PSP memerlukan versi "thread"
            if f.suffix in (".data", ".zip") and ("-thread-" not in f.name or "ppsspp" in f.name):
                shutil.copy(f, D / "enjin/cores" / f.name)
        for f in (p / "reports").glob("*.json"): shutil.copy(f, D / "enjin/cores/reports" / f.name)
    shutil.move(D / "ms-MY.json", D / "enjin/localization/ms-MY.json")
    w = next((NM / "@fontsource-variable/pixelify-sans/files").glob("*latin-wght-normal.woff2"))
    shutil.copy(w, D / "fon/pixelify.woff2")
    # Game
    kat = json.loads((ROOT / "katalog.json").read_text("utf8"))
    kunci = [(s, j, f) for s, d in kat.items() for j, t in d.items() for f in t.split()]
    kunci += json.loads((ROOT / "katalog-lain.json").read_text("utf8"))
    with ThreadPoolExecutor(8) as ex: senarai = sorted(ex.map(satu, kunci), key=lambda e: e["nama"].lower())
    (D / "katalog.json").write_text(json.dumps(senarai, ensure_ascii=False, separators=(",", ":")), "utf8")
    ids = [e["id"] for e in senarai]
    assert len(ids) == len(set(ids)), "ID game berulang"
    (D / "offline.json").write_text(json.dumps(offline(senarai), separators=(",", ":")), "utf8")
    for n in (180, 192, 512): ikon(n).save(D / f"ikon/{n}.png")
    # Versi cache
    h = hashlib.sha256()
    for f in sorted(D.rglob("*")):
        if f.is_file() and f.suffix in (".html", ".js", ".css", ".json", ".webp"): h.update(f.read_bytes())
    sw = D / "sw.js"
    berat = hashlib.sha256((ROOT / "package.json").read_bytes() + repr(VERSI).encode()).hexdigest()[:10]
    sw.write_text(sw.read_text("utf8").replace("__VERSI__", h.hexdigest()[:10]).replace("__BERAT__", berat), "utf8")
    (D / ".nojekyll").touch()
    print(len(senarai), "game;", round(sum(f.stat().st_size for f in D.rglob("*") if f.is_file()) / 1e6, 1), "MB")


main()
