# Tanggulangsi Camping Ground — Source Code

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
