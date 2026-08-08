#!/usr/bin/env python3
"""
Membuat bundle ZIP berisi seluruh source code project
Tanggulangsi Camping Ground → public/tanggulangsi-source-code.zip
Dipanggil otomatis saat build (agar isi selalu terbaru).
"""
import os
import sys
import zipfile

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT_NAME = "tanggulangsi-source-code.zip"
OUT = os.path.join(ROOT, "public", OUT_NAME)

FILES = [
    "package.json",
    "package-lock.json",
    "index.html",
    "vite.config.ts",
    "tsconfig.json",
    "tsconfig.app.json",
    "tsconfig.node.json",
    "eslint.config.js",
    ".gitignore",
    ".npmrc",
]

DIRS = ["src", "public", "scripts"]

# pola yang tidak ikut dimasukkan ke zip
SKIP_BASENAMES = {OUT_NAME, ".DS_Store", "Thumbs.db"}
SKIP_DIR_PARTS = {"node_modules", "dist", ".buildroot", "uploads"}

README = """# Tanggulangsi Camping Ground — Source Code

Website profil & pemesanan Tanggulangsi Camping Ground, Dusun Kajor,
Desa Lencoh, Kecamatan Selo, Boyolali.

## Teknologi
- Vite + React 19 + TypeScript
- Tailwind CSS v4
- framer-motion, lucide-react

## Menjalankan secara lokal (VS Code)
1. Ekstrak file zip ini.
2. Jalankan:  npm install
3. Jalankan:  npm run dev
4. Buka alamat lokal yang muncul (biasanya http://localhost:5173).

## Build untuk produksi
    npm run build

Hasil build ada di folder dist/ dan siap di-upload ke Vercel/Netlify,
atau push folder ini apa adanya ke GitHub.

## Mode Admin
- Klik ikon perisai (perisai kecil) di bagian Kontak / footer.
- Password admin: lencohkajor30
- Semua konten (teks, foto, harga sewa, peta supplier, garis penanda,
  nomor WhatsApp) bisa diedit dan tersimpan otomatis.

## Database Cloud (bukan localStorage lagi)
- Semua konten disimpan di MantleDB (database KV JSON gratis, tanpa server):
  namespace `tanggulangsi-kajor-x7q2`, path `content`.
- Pengunjung publik membaca konten terbaru secara bebas; penulisan hanya bisa
  dilakukan aplikasi dengan header `X-Mantle-Key` (lihat src/lib/cloud.ts).
- Foto/gambar yang diunggah admin otomatis dikirim ke Catbox (catbox.moe)
  sehingga di database hanya tersimpan URL publik gambar — database tetap
  ringan (batas gratis 64KB per data, 100 data, aktif selama masih ada
  penulisan dalam 90 hari).
- Ingin migrasi ke Supabase / RestDB? Cukup ubah tiga fungsi di
  src/lib/cloud.ts (cloudLoad, cloudSave, cloudUploadImage) — seluruh
  aplikasi otomatis mengikuti.

---
Dikembangkan oleh Tim KKN untuk Desa Lencoh, Selo, Boyolali.
"""


def add_file(zf: zipfile.ZipFile, abs_path: str, rel: str) -> None:
    zf.write(abs_path, os.path.join("tanggulangsi-camping-ground", rel))


def main() -> int:
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    count = 0
    with zipfile.ZipFile(OUT, "w", zipfile.ZIP_DEFLATED, compresslevel=9) as zf:
        # README khusus di dalam zip
        zf.writestr("tanggulangsi-camping-ground/README.md", README)
        count += 1

        for rel in FILES:
            ap = os.path.join(ROOT, rel)
            if os.path.isfile(ap):
                add_file(zf, ap, rel)
                count += 1

        for d in DIRS:
            base = os.path.join(ROOT, d)
            if not os.path.isdir(base):
                continue
            for dirpath, dirnames, filenames in os.walk(base):
                # saring folder yang tidak perlu
                dirnames[:] = [
                    x for x in dirnames if x not in SKIP_DIR_PARTS and not x.startswith(".")
                ]
                for fn in filenames:
                    if fn in SKIP_BASENAMES:
                        continue
                    ap = os.path.join(dirpath, fn)
                    rel = os.path.relpath(ap, ROOT)
                    add_file(zf, ap, rel)
                    count += 1

    size_kb = os.path.getsize(OUT) / 1024
    print(f"OK: {OUT} ({count} file, {size_kb:.0f} KB)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
