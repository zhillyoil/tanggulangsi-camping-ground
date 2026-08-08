import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Clock,
  Eye,
  EyeOff,
  KeyRound,
  Leaf,
  Lock,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  Tent,
} from "lucide-react";
import { useSite } from "../lib/SiteContext";
import { EditableText } from "./Editable";
import { WA_DISPLAY, WA_LINK } from "../lib/types";

/* ================= Modal password admin ================= */

function AdminModal({ onClose }: { onClose: () => void }) {
  const { unlock } = useSite();
  const [pw, setPw] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [shake, setShake] = useState(0);

  const submit = () => {
    if (unlock(pw)) {
      onClose();
    } else {
      setError("Password salah. Coba lagi ya.");
      setShake((s) => s + 1);
      setPw("");
    }
  };

  return (
    <div className="fixed inset-0 z-[85] flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="absolute inset-0 bg-forest-950/80 backdrop-blur-sm"
        onClick={onClose}
      />
      <motion.div
        initial={{ opacity: 0, y: 40, scale: 0.94 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 30, scale: 0.94 }}
        transition={{ type: "spring", damping: 26, stiffness: 320 }}
        className="relative z-10 w-full max-w-sm overflow-hidden rounded-3xl bg-white shadow-2xl"
      >
        <div className="bg-gradient-to-r from-green-700 via-emerald-800 to-forest-900 px-6 py-5 text-center">
          <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-white/15 text-amber-300 ring-2 ring-white/25">
            <Lock className="h-7 w-7" />
          </span>
          <h3 className="mt-3 font-display text-lg font-extrabold text-white">Akses Admin</h3>
          <p className="mt-0.5 text-xs text-white/70">
            Area khusus pengelola. Masukkan password untuk mengedit website.
          </p>
        </div>

        <motion.div
          key={shake}
          initial={shake > 0 ? { x: 0 } : false}
          animate={shake > 0 ? { x: [0, -10, 10, -8, 8, -4, 4, 0] } : {}}
          transition={{ duration: 0.45 }}
          className="space-y-4 p-6"
        >
          <label className="block">
            <span className="mb-1.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-stone-500">
              <KeyRound className="h-3.5 w-3.5 text-green-600" />
              Password Admin
            </span>
            <div className="relative">
              <input
                type={show ? "text" : "password"}
                value={pw}
                autoFocus
                onChange={(e) => {
                  setPw(e.target.value);
                  setError(null);
                }}
                onKeyDown={(e) => e.key === "Enter" && submit()}
                placeholder="Masukkan password"
                className={`w-full rounded-xl border bg-stone-50 px-4 py-3 pr-12 text-sm font-semibold text-stone-800 outline-none transition focus:bg-white focus:ring-4 ${
                  error
                    ? "border-red-400 focus:border-red-500 focus:ring-red-500/15"
                    : "border-stone-200 focus:border-green-500 focus:ring-green-500/15"
                }`}
              />
              <button
                type="button"
                onClick={() => setShow((v) => !v)}
                aria-label={show ? "Sembunyikan password" : "Lihat password"}
                className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg text-stone-400 transition hover:bg-stone-100 hover:text-stone-600"
              >
                {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </label>

          {error && (
            <p className="rounded-xl bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-600 ring-1 ring-red-200">
              {error}
            </p>
          )}

          <button
            type="button"
            onClick={submit}
            className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-green-500 to-emerald-700 px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-green-900/25 transition hover:scale-[1.02]"
          >
            <ShieldCheck className="h-4 w-4" />
            Masuk & Mulai Mengedit
          </button>

          <p className="text-center text-[10px] leading-relaxed text-stone-400">
            Pengunjung umum tidak dapat mengubah konten website ini.
          </p>
        </motion.div>
      </motion.div>
    </div>
  );
}

/* ================= Seksi Kontak + Footer ================= */

export default function Contact() {
  const { content, update, adminUnlocked, setEditMode } = useSite();
  const [adminOpen, setAdminOpen] = useState(false);
  const year = new Date().getFullYear();

  const onAdminClick = () => {
    if (adminUnlocked) {
      setEditMode(true);
    } else {
      setAdminOpen(true);
    }
  };

  return (
    <>
      <section id="kontak" className="relative scroll-mt-20 overflow-hidden bg-cream-50 py-20 sm:py-28">
        <div aria-hidden className="absolute -left-32 top-24 h-80 w-80 rounded-full bg-gradient-to-br from-green-200/60 to-lime-100/40 blur-3xl" />
        <div aria-hidden className="absolute -right-32 top-1/2 h-80 w-80 rounded-full bg-gradient-to-bl from-amber-200/60 to-orange-100/40 blur-3xl" />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto mb-12 max-w-2xl text-center sm:mb-14">
            <span className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-green-600 to-emerald-700 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.16em] text-white shadow-lg shadow-green-900/20">
              <Phone className="h-3.5 w-3.5" />
              Kontak & Lokasi
            </span>
            <h2 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-forest-900 sm:text-4xl lg:text-[2.75rem] lg:leading-tight">
              <EditableText value={content.contactTitle} onChange={(v) => update({ contactTitle: v })} />
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-stone-600 sm:text-base">
              <EditableText
                as="span"
                multiline
                value={content.contactSubtitle}
                onChange={(v) => update({ contactSubtitle: v })}
              />
            </p>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            {/* Info kontak */}
            <div className="flex flex-col gap-4 rounded-3xl bg-white p-6 shadow-xl ring-1 ring-stone-200/80 sm:p-8">
              <div className="flex items-start gap-4">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-red-500 to-orange-600 text-white shadow-lg">
                  <MapPin className="h-6 w-6" />
                </span>
                <div>
                  <p className="text-xs font-bold uppercase tracking-widest text-stone-400">Alamat</p>
                  <p className="mt-1 text-sm font-semibold leading-relaxed text-forest-900">
                    <EditableText
                      as="span"
                      multiline
                      value={content.contactAddress}
                      onChange={(v) => update({ contactAddress: v })}
                    />
                  </p>
                </div>
              </div>

              <div className="h-px bg-gradient-to-r from-transparent via-stone-200 to-transparent" />

              <div className="flex items-start gap-4">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-green-500 to-emerald-700 text-white shadow-lg">
                  <MessageCircle className="h-6 w-6" />
                </span>
                <div>
                  <p className="text-xs font-bold uppercase tracking-widest text-stone-400">
                    WhatsApp Pusat Informasi
                  </p>
                  <a
                    href={WA_LINK}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-1 block text-sm font-semibold text-green-700 underline-offset-4 transition hover:text-green-800 hover:underline"
                  >
                    {WA_DISPLAY} (klik untuk chat)
                  </a>
                </div>
              </div>

              <div className="h-px bg-gradient-to-r from-transparent via-stone-200 to-transparent" />

              <div className="flex items-start gap-4">
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-500 to-orange-600 text-white shadow-lg">
                  <Clock className="h-6 w-6" />
                </span>
                <div>
                  <p className="text-xs font-bold uppercase tracking-widest text-stone-400">Jam Layanan</p>
                  <p className="mt-1 text-sm font-semibold text-forest-900">
                    <EditableText
                      as="span"
                      multiline
                      value={content.contactHours}
                      onChange={(v) => update({ contactHours: v })}
                    />
                  </p>
                </div>
              </div>

              <div className="mt-auto flex items-start gap-3 rounded-2xl bg-gradient-to-r from-green-50 to-lime-50 p-4 ring-1 ring-green-200/70">
                <Tent className="mt-0.5 h-5 w-5 shrink-0 text-green-700" />
                <p className="text-xs font-medium leading-relaxed text-green-800">
                  Kuota area kemah terbatas saat akhir pekan dan musim liburan. Hubungi pusat
                  informasi lebih awal untuk memastikan ketersediaan tempat.
                </p>
              </div>
            </div>

            {/* Peta Google */}
            <div className="min-h-[340px] overflow-hidden rounded-3xl shadow-xl ring-1 ring-stone-200/80">
              <iframe
                title="Peta lokasi Tanggulangsi Camping Ground"
                src="https://maps.google.com/maps?q=Lencoh,%20Selo,%20Boyolali&t=&z=13&ie=UTF8&iwloc=&output=embed"
                className="h-full min-h-[340px] w-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              />
            </div>
          </div>

          {/* CTA besar */}
          <div className="relative mt-10 overflow-hidden rounded-3xl bg-gradient-to-r from-green-700 via-emerald-800 to-forest-900 p-8 text-center shadow-2xl sm:p-12">
            <div aria-hidden className="absolute -left-16 -top-16 h-56 w-56 rounded-full bg-white/10 blur-2xl" />
            <div aria-hidden className="absolute -bottom-20 -right-10 h-64 w-64 rounded-full bg-amber-400/20 blur-2xl" />
            <div className="relative">
              <h3 className="font-display text-2xl font-extrabold text-white sm:text-3xl">
                Siap Berkemah di Kaki Merapi–Merbabu?
              </h3>
              <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-white/80 sm:text-base">
                Hubungi pusat informasi wisatawan untuk reservasi area kemah, tanya harga,
                dan dapatkan tips perjalanan terbaik menuju Selo.
              </p>
              <a
                href={WA_LINK}
                target="_blank"
                rel="noreferrer"
                className="mt-6 inline-flex items-center gap-2 rounded-full bg-white px-7 py-3.5 text-sm font-bold text-forest-900 shadow-xl transition hover:scale-105 hover:bg-amber-100 sm:text-base"
              >
                <MessageCircle className="h-5 w-5 text-green-600" />
                Chat Pusat Informasi
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative overflow-hidden bg-forest-950 pb-8 pt-14 text-white">
        <div aria-hidden className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-amber-400/60 to-transparent" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 md:grid-cols-3">
            <div>
              <div className="flex items-center gap-3">
                <img src="/logo.png" alt="Logo Tanggulangsi" className="h-12 w-12 rounded-full ring-2 ring-white/30" />
                <div>
                  <p className="font-display text-lg font-extrabold">Tanggulangsi</p>
                  <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-amber-300">
                    Camping Ground
                  </p>
                </div>
              </div>
              <p className="mt-4 max-w-xs text-xs leading-relaxed text-white/60">
                Area perkemahan asri di lereng Merapi–Merbabu dengan udara sejuk, pemandangan
                kebun sayur, dan keramahan warga Dusun Kajor.
              </p>
            </div>

            <div>
              <p className="font-display text-sm font-bold uppercase tracking-widest text-amber-300">Navigasi</p>
              <ul className="mt-4 space-y-2.5 text-sm text-white/70">
                {[
                  ["#beranda", "Beranda"],
                  ["#fasilitas", "Fasilitas"],
                  ["#persewaan", "Persewaan Alat"],
                  ["#peta-supplier", "Peta Supplier Sayur"],
                  ["#galeri", "Galeri"],
                  ["#kontak", "Kontak & Lokasi"],
                ].map(([href, label]) => (
                  <li key={href}>
                    <a href={href} className="transition hover:text-amber-300">
                      {label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <p className="font-display text-sm font-bold uppercase tracking-widest text-amber-300">Hubungi Kami</p>
              <ul className="mt-4 space-y-3 text-sm text-white/70">
                <li className="flex items-start gap-2.5">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                  Dusun Kajor, Desa Lencoh, Kec. Selo, Boyolali
                </li>
                <li className="flex items-start gap-2.5">
                  <MessageCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
                  <a href={WA_LINK} target="_blank" rel="noreferrer" className="transition hover:text-amber-300">
                    wa.me/{WA_DISPLAY.replace(/-/g, "")}
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-12 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs text-white/50 sm:flex-row">
            <p>© {year} Tanggulangsi Camping Ground · Desa Lencoh, Selo, Boyolali</p>
            <p className="flex items-center gap-1.5">
              Dikembangkan oleh Tim KKN untuk Desa Lencoh
              <Leaf className="h-3.5 w-3.5 text-green-400" />
            </p>
            {/* Tombol admin tersembunyi */}
            <button
              type="button"
              onClick={onAdminClick}
              className="flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-semibold text-white/35 transition hover:bg-white/10 hover:text-amber-300"
              title="Akses pengelola website"
            >
              <Lock className="h-3 w-3" />
              Admin
            </button>
          </div>
        </div>
      </footer>

      <AnimatePresence>{adminOpen && <AdminModal onClose={() => setAdminOpen(false)} />}</AnimatePresence>
    </>
  );
}
