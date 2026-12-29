# Arked Retro

Main game konsol klasik dalam browser pada Android, Windows dan iPhone.

**Buka app: https://syaifularis.github.io/arked-retro/**

## Pasang

- **iPhone:** Safari → Kongsi → Add to Home Screen
- **Android:** Chrome → ⋮ → Install app
- **Windows:** Edge atau Chrome → ikon pasang di bar alamat

## Kandungan

- 3 game asli: Lari Kancil (lompat dan lari), Gelanggang Silat (lawan) dan Lumba Lebuh Raya (lumba kereta 3D)
- 77 game homebrew berlesen terbuka untuk Game Boy, Game Boy Color, Game Boy Advance dan NES
- Buka fail game milik sendiri: Game Boy, NES, SNES, Mega Drive, Master System, Game Gear, Atari 2600, Nintendo 64, PlayStation 1 dan PSP
- Fail anda kekal dalam peranti dan tidak dimuat naik
- Simpan keadaan, controller Bluetooth/USB dan main tanpa internet

PSP tidak berfungsi pada iPhone atau Safari. PS2, PS3, PS4 dan Xbox tidak boleh dijalankan dalam browser; tab Konsol menyenaraikan program yang sesuai.

Repo ini tidak mengandungi game komersial atau BIOS, dan tidak menerimanya.

## Bina sendiri

```
npm install --omit=optional --no-package-lock
pip install pillow
python3 alat/bina.py
```

Hasil berada dalam `dist/`. Game dalam `katalog.json` dimuat turun daripada [gbdev/database](https://github.com/gbdev/database), [gbadev-org/games](https://github.com/gbadev-org/games) dan [nesdev-org/homebrew-db](https://github.com/nesdev-org/homebrew-db) pada versi tetap.

## Lesen

Kod app: GPL-3.0-or-later. Enjin: [EmulatorJS](https://github.com/EmulatorJS/EmulatorJS) (GPL-3.0); setiap teras emulator mempunyai lesennya sendiri. Lesen dan pautan kod sumber setiap game ada dalam tab Bantuan app.
