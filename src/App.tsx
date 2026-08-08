import { useEffect, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowDown, ArrowUp, ArrowUpDown, BadgeCheck } from "lucide-react";
import { SiteProvider, useSite } from "./lib/SiteContext";
import { SECTION_LABELS } from "./lib/types";
import Navbar from "./components/Navbar";
import Hero from "./components/Hero";
import Facilities from "./components/Facilities";
import Rental from "./components/Rental";
import SupplierMap from "./components/SupplierMap";
import Gallery from "./components/Gallery";
import Contact from "./components/Contact";
import FloatingWA from "./components/FloatingWA";
import EditToolbar from "./components/EditToolbar";

/** Toast notifikasi global ("Berhasil ter-update", dll) */
function Toast() {
  const { notice } = useSite();
  return (
    <AnimatePresence>
      {notice && (
        <motion.div
          initial={{ opacity: 0, y: -24, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -18, scale: 0.95 }}
          transition={{ type: "spring", damping: 24, stiffness: 340 }}
          className="pointer-events-none fixed inset-x-0 top-4 z-[95] flex justify-center px-4"
        >
          <div className="flex items-center gap-2 rounded-full bg-gradient-to-r from-green-600 to-emerald-700 py-2.5 pl-4 pr-5 text-xs font-bold text-white shadow-2xl shadow-green-950/40 ring-2 ring-white/50 sm:text-sm">
            <BadgeCheck className="h-4 w-4 shrink-0 text-amber-300" />
            {notice}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function AppInner() {
  const { content, update, editMode, saveTick, notify } = useSite();
  const order = content.sectionOrder;
  const prevTick = useRef(0);

  /* Tampilkan toast setiap perubahan berhasil tersimpan saat mode edit */
  useEffect(() => {
    if (saveTick > prevTick.current) {
      prevTick.current = saveTick;
      if (editMode) notify("Berhasil ter-update");
    }
  }, [saveTick, editMode, notify]);

  const move = (key: string, dir: -1 | 1) => {
    const i = order.indexOf(key);
    const j = i + dir;
    if (i < 0 || j < 0 || j >= order.length) return;
    const next = [...order];
    [next[i], next[j]] = [next[j], next[i]];
    update({ sectionOrder: next });
  };

  const renderSection = (key: string) => {
    switch (key) {
      case "facilities":
        return <Facilities />;
      case "rental":
        return <Rental />;
      case "map":
        return <SupplierMap />;
      case "gallery":
        return <Gallery />;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-cream-50 font-body text-stone-800 antialiased">
      <Navbar />
      <main>
        <Hero />
        {order.map((key, idx) => (
          <div key={key} className="relative">
            {editMode && (
              <div className="absolute right-3 top-4 z-40 flex items-center gap-1 rounded-full bg-amber-400 py-1 pl-3 pr-1 shadow-xl ring-2 ring-white/70">
                <ArrowUpDown className="h-3.5 w-3.5 text-amber-950" />
                <span className="mr-1 text-[10px] font-extrabold uppercase tracking-wider text-amber-950">
                  {SECTION_LABELS[key] ?? key}
                </span>
                <button
                  type="button"
                  title="Pindah ke atas"
                  disabled={idx === 0}
                  onClick={() => move(key, -1)}
                  className="flex h-7 w-7 items-center justify-center rounded-full bg-white text-amber-800 shadow transition hover:bg-amber-100 disabled:opacity-40"
                >
                  <ArrowUp className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  title="Pindah ke bawah"
                  disabled={idx === order.length - 1}
                  onClick={() => move(key, 1)}
                  className="flex h-7 w-7 items-center justify-center rounded-full bg-white text-amber-800 shadow transition hover:bg-amber-100 disabled:opacity-40"
                >
                  <ArrowDown className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
            {renderSection(key)}
          </div>
        ))}
        <Contact />
      </main>
      <FloatingWA />
      <EditToolbar />
      <Toast />
    </div>
  );
}

export default function App() {
  return (
    <SiteProvider>
      <AppInner />
    </SiteProvider>
  );
}
