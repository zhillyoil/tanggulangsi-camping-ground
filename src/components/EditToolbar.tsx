import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUpDown,
  Check,
  Cloud,
  CloudOff,
  Download,
  FileArchive,
  Image,
  Info,
  Loader2,
  LogOut,
  MapPin,
  MousePointer2,
  RotateCcw,
  ShoppingBag,
  Sparkles,
} from "lucide-react";
import { useSite } from "../lib/SiteContext";

const TIPS = [
  { icon: MousePointer2, text: "Klik teks mana pun (bergaris putus-putus saat disentuh) untuk mengubah tulisannya." },
  { icon: Image, text: "Arahkan kursor ke foto, lalu klik \"Ganti Foto\" — bisa unggah file atau tempel URL." },
  { icon: ArrowUpDown, text: "Gunakan tombol panah di pojok tiap bagian/kartu untuk memindah urutan tata letaknya." },
  { icon: ShoppingBag, text: "Di Persewaan: ubah harga & satuan, tambah katalog, dan atur nomor WA tujuan pesanan." },
  { icon: MapPin, text: "Di Peta: \"Tambah Titik Supplier\" lalu klik peta (zoom dulu dengan + agar presisi). Seret pin untuk memindah, klik pin untuk mengedit." },
];

export default function EditToolbar() {
  const { editMode, setEditMode, resetContent, saved, lock, cloudStatus } = useSite();
  const [showPanel, setShowPanel] = useState(true);

  if (!editMode) return null;

  return (
    <div className="fixed bottom-5 left-5 z-[60] flex max-w-[calc(100vw-7rem)] flex-col items-start gap-3">
      <AnimatePresence>
        {showPanel && (
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.95 }}
            transition={{ type: "spring", damping: 24, stiffness: 300 }}
            className="w-[295px] overflow-hidden rounded-2xl bg-white shadow-2xl ring-1 ring-stone-200"
          >
            <div className="flex items-center gap-2 bg-gradient-to-r from-amber-500 to-orange-600 px-4 py-3">
              <Sparkles className="h-4 w-4 text-white" />
              <p className="font-display text-sm font-extrabold text-white">Mode Admin Aktif</p>
            </div>
            <ul className="space-y-2.5 p-4">
              {TIPS.map((t, i) => (
                <li key={i} className="flex items-start gap-2.5">
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-green-100 text-green-700">
                    <t.icon className="h-3.5 w-3.5" />
                  </span>
                  <p className="text-[11px] leading-relaxed text-stone-600">{t.text}</p>
                </li>
              ))}
            </ul>

            {/* Unduh source code project */}
            <div className="border-t border-stone-100 p-4">
              <p className="mb-1.5 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-stone-500">
                <FileArchive className="h-3.5 w-3.5 text-amber-600" />
                Kode Sumber Project
              </p>
              <a
                href="/tanggulangsi-source-code.zip"
                download="tanggulangsi-camping-ground-source.zip"
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 px-4 py-2.5 text-xs font-bold text-white shadow-md shadow-orange-900/20 transition hover:scale-[1.02]"
              >
                <Download className="h-4 w-4" />
                Unduh Code Project (.zip)
              </a>
              <p className="mt-1.5 text-[10px] leading-relaxed text-stone-400">
                Berisi seluruh source code (React, komponen, Tailwind) + folder public
                (termasuk gambar peta). Siap dibuka di VS Code atau di-upload ke GitHub / Vercel.
              </p>
            </div>

            <div className="flex items-center justify-between gap-2 border-t border-stone-100 bg-stone-50 px-4 py-3">
              <span className="flex items-center gap-1.5 text-[11px] font-semibold text-stone-500">
                {saved ? (
                  <>
                    {cloudStatus === "offline" ? (
                      <CloudOff className="h-3.5 w-3.5 text-amber-500" />
                    ) : (
                      <Cloud className="h-3.5 w-3.5 text-green-600" />
                    )}
                    {cloudStatus === "offline" ? "Tersimpan lokal (offline)" : "Tersimpan di cloud"}
                  </>
                ) : (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin text-amber-500" />
                    Menyimpan ke cloud...
                  </>
                )}
              </span>
              <button
                type="button"
                onClick={() => {
                  if (window.confirm("Kembalikan seluruh konten ke tampilan awal? Semua perubahan akan dihapus.")) {
                    resetContent();
                  }
                }}
                className="flex items-center gap-1.5 rounded-full border border-red-200 bg-red-50 px-3 py-1.5 text-[11px] font-bold text-red-600 transition hover:bg-red-100"
              >
                <RotateCcw className="h-3 w-3" />
                Reset
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex items-center gap-2">
        <motion.button
          type="button"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setEditMode(false)}
          className="flex items-center gap-2 rounded-full bg-gradient-to-r from-green-500 to-emerald-700 px-5 py-3 text-xs font-bold text-white shadow-2xl shadow-green-900/30 ring-4 ring-white/60 sm:text-sm"
        >
          <Check className="h-4 w-4" />
          Selesai Edit
        </motion.button>

        <motion.button
          type="button"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          whileHover={{ scale: 1.08 }}
          onClick={() => setShowPanel((v) => !v)}
          aria-label="Bantuan mode edit"
          className="flex h-10 w-10 items-center justify-center rounded-full bg-white text-forest-900 shadow-xl ring-1 ring-stone-200"
        >
          <Info className="h-4 w-4" />
        </motion.button>

        <motion.button
          type="button"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          whileHover={{ scale: 1.08 }}
          onClick={() => {
            if (window.confirm("Keluar dari mode admin?")) lock();
          }}
          aria-label="Keluar mode admin"
          title="Keluar mode admin"
          className="flex h-10 w-10 items-center justify-center rounded-full bg-forest-950 text-amber-300 shadow-xl ring-1 ring-white/20"
        >
          <LogOut className="h-4 w-4" />
        </motion.button>
      </div>
    </div>
  );
}
