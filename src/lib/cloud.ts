/**
 * ============================================================
 *  LAPISAN CLOUD — Tanggulangsi Camping Ground
 * ============================================================
 *  Database konten : MantleDB (KV JSON gratis, tanpa akun)
 *  Storage gambar  : Catbox (unggahan anonim → URL publik)
 *
 *  Semua pemanggilan cloud terpusat di file ini. Untuk bermigrasi
 *  ke Supabase / RestDB nanti, cukup ubah isi tiga fungsi di bawah —
 *  seluruh aplikasi otomatis mengikutinya:
 *    - cloudLoad()         : ambil konten terbaru (publik)
 *    - cloudSave()         : simpan konten (butuh X-Mantle-Key)
 *    - cloudUploadImage()  : unggah gambar → URL publik
 * ============================================================
 */

import type { SiteContent } from "./types";

const NAMESPACE = "tanggulangsi-kajor-x7q2";
const PATH = "content";
/** Kunci tulis namespace (setara password — jangan dibagikan ke publik) */
const WRITE_KEY = "7c20827e46ac9e21e2dac9dca86023b5434ddf1e6a3aea6cb0fbda37bb44223f";
const BASE = `https://mantledb.sh/v2/${NAMESPACE}/${PATH}`;

const CATBOX_API = "https://catbox.moe/user/api.php";

/* ---------- 1. Load konten ---------- */
export async function cloudLoad(): Promise<Partial<SiteContent> | null> {
  const res = await fetch(BASE, {
    headers: { Accept: "application/json" },
    cache: "no-store",
  });
  if (!res.ok) {
    if (res.status === 404) return null; // cloud belum punya data → pakai defaultContent
    throw new Error(`Cloud load gagal (HTTP ${res.status})`);
  }
  const data = (await res.json()) as unknown;
  if (!data || typeof data !== "object" || Array.isArray(data)) return null;
  return data as Partial<SiteContent>;
}

/* ---------- 2. Simpan konten ---------- */
export interface SaveResult {
  ok: boolean;
  reason?: string;
}

export async function cloudSave(content: SiteContent): Promise<SaveResult> {
  let body: string;
  try {
    body = JSON.stringify(content);
  } catch {
    return { ok: false, reason: "Data tidak bisa di-serialize" };
  }
  try {
    const res = await fetch(BASE, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Mantle-Key": WRITE_KEY,
      },
      body,
      signal: AbortSignal.timeout(20000),
    });
    if (res.ok) return { ok: true };
    if (res.status === 413) {
      return {
        ok: false,
        reason: "Data terlalu besar (maks 64KB) — pastikan semua gambar memakai unggahan cloud/URL",
      };
    }
    if (res.status === 401 || res.status === 403) {
      return { ok: false, reason: "Kunci tulis database ditolak" };
    }
    return { ok: false, reason: `Database menolak (HTTP ${res.status})` };
  } catch {
    return { ok: false, reason: "Tidak ada koneksi internet" };
  }
}

/* ---------- 3. Unggah gambar → URL publik ---------- */
export async function cloudUploadImage(file: File): Promise<string> {
  const form = new FormData();
  form.append("reqType", "fileupload");
  form.append("fileToUpload", file, file.name.replace(/[^a-zA-Z0-9._-]/g, "_") || "gambar.jpg");

  const res = await fetch(CATBOX_API, {
    method: "POST",
    body: form,
    signal: AbortSignal.timeout(60000),
  });
  if (!res.ok) throw new Error(`Upload gambar gagal (HTTP ${res.status})`);
  const url = (await res.text()).trim();
  if (!url.startsWith("http")) throw new Error("Respon penyimpanan gambar tidak valid");
  return url;
}
