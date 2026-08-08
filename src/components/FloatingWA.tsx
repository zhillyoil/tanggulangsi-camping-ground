import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { MessageCircle } from "lucide-react";
import { WA_LINK, WA_NUMBER } from "../lib/types";

export default function FloatingWA() {
  const [showCard, setShowCard] = useState(false);

  /* Kartu sapaan muncul otomatis sebentar saat halaman dibuka */
  useEffect(() => {
    const t1 = setTimeout(() => setShowCard(true), 1400);
    const t2 = setTimeout(() => setShowCard(false), 9000);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, []);

  return (
    <div
      className="fixed bottom-5 right-5 z-[60] flex flex-col items-end gap-3"
      onMouseEnter={() => setShowCard(true)}
      onMouseLeave={() => setShowCard(false)}
    >
      <AnimatePresence>
        {showCard && (
          <motion.div
            initial={{ opacity: 0, y: 14, scale: 0.92 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.92 }}
            transition={{ type: "spring", damping: 22, stiffness: 300 }}
            className="w-[248px] overflow-hidden rounded-2xl bg-white shadow-2xl ring-1 ring-stone-200"
          >
            <div className="bg-gradient-to-r from-green-600 to-emerald-700 px-4 py-2.5">
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-white/80">
                Pusat Informasi Wisatawan
              </p>
            </div>
            <div className="p-4">
              <div className="flex items-start gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-green-400 to-green-600 text-white shadow-md">
                  <MessageCircle className="h-5 w-5" />
                </span>
                <div>
                  <p className="text-xs text-stone-500">Dapatkan info lengkap:</p>
                  <p className="text-sm font-extrabold text-forest-900">Hubungi Pusat Informasi</p>
                  <p className="mt-0.5 text-xs font-semibold text-green-600">wa.me/{WA_NUMBER}</p>
                </div>
              </div>
              <a
                href={WA_LINK}
                target="_blank"
                rel="noreferrer"
                className="mt-3 flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-green-500 to-emerald-700 px-4 py-2.5 text-xs font-bold text-white shadow-md transition hover:scale-[1.03]"
              >
                <MessageCircle className="h-3.5 w-3.5" />
                Chat Sekarang
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="group relative">
        {/* Tooltip singkat (desktop) */}
        <span className="pointer-events-none absolute right-full top-1/2 mr-3 hidden -translate-y-1/2 translate-x-2 whitespace-nowrap rounded-full bg-forest-950/90 px-3.5 py-2 text-xs font-semibold text-white opacity-0 shadow-xl backdrop-blur transition-all duration-300 group-hover:translate-x-0 group-hover:opacity-100 md:block">
          Pusat Informasi Wisatawan
        </span>
        <span aria-hidden className="absolute inset-0 rounded-full bg-green-500 animate-ping-slow" />
        <motion.a
          href={WA_LINK}
          target="_blank"
          rel="noreferrer"
          aria-label="Chat Pusat Informasi Wisatawan via WhatsApp"
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.94 }}
          className="relative flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-green-400 to-green-600 text-white shadow-2xl shadow-green-900/40 ring-4 ring-white/70 sm:h-16 sm:w-16"
        >
          <MessageCircle className="h-7 w-7 sm:h-8 sm:w-8" />
        </motion.a>
      </div>
    </div>
  );
}
