import { motion } from "framer-motion";
import { ArrowRight, ChevronsDown, Leaf, MapPin, ShoppingBag } from "lucide-react";
import { useSite } from "../lib/SiteContext";
import { EditableImage, EditableText } from "./Editable";

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12, delayChildren: 0.15 } },
};
const item = {
  hidden: { opacity: 0, y: 28 },
  show: { opacity: 1, y: 0, transition: { duration: 0.65, ease: "easeOut" as const } },
};

export default function Hero() {
  const { content, update } = useSite();

  const setStat = (id: string, field: "value" | "label", v: string) => {
    update({
      stats: content.stats.map((s) => (s.id === id ? { ...s, [field]: v } : s)),
    });
  };

  return (
    <header id="beranda" className="relative flex min-h-[100svh] items-center justify-center overflow-hidden">
      {/* Latar belakang */}
      <div className="absolute inset-0">
        <EditableImage
          src={content.heroImage}
          onChange={(v) => update({ heroImage: v })}
          wrapperClassName="h-full w-full"
          className="h-full w-full object-cover"
          alt="Pemandangan alam Tanggulangsi"
          label="Ganti Foto Latar"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/65 via-black/20 to-forest-950/80" />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-green-900/45 via-transparent to-amber-800/30" />
      </div>

      {/* Konten */}
      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="relative z-10 mx-auto w-full max-w-5xl px-4 pb-44 pt-32 text-center sm:px-6 sm:pb-40"
      >
        <motion.div variants={item} className="mb-6 flex justify-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-amber-100 shadow-lg backdrop-blur-md sm:text-xs">
            <MapPin className="h-3.5 w-3.5 shrink-0 text-amber-300" />
            <EditableText
              value={content.heroBadge}
              onChange={(v) => update({ heroBadge: v })}
            />
          </span>
        </motion.div>

        <motion.h1
          variants={item}
          className="font-display text-4xl font-black leading-[1.08] tracking-tight text-white text-shadow sm:text-6xl lg:text-7xl"
        >
          <EditableText
            value={content.heroTitle1}
            onChange={(v) => update({ heroTitle1: v })}
            className="block"
          />
          <EditableText
            value={content.heroTitle2}
            onChange={(v) => update({ heroTitle2: v })}
            className="mt-1 block bg-gradient-to-r from-amber-200 via-yellow-100 to-lime-200 bg-clip-text text-transparent"
          />
        </motion.h1>

        <motion.p
          variants={item}
          className="mx-auto mt-6 max-w-2xl text-base font-medium leading-relaxed text-white/90 text-shadow-sm sm:text-lg"
        >
          <EditableText
            as="span"
            multiline
            value={content.heroSubtitle}
            onChange={(v) => update({ heroSubtitle: v })}
          />
        </motion.p>

        <motion.div variants={item} className="mt-9 flex flex-wrap items-center justify-center gap-3 sm:gap-4">
          <a
            href="#persewaan"
            className="group inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-green-500 to-emerald-700 px-7 py-3.5 text-sm font-bold text-white shadow-xl shadow-green-950/40 transition hover:scale-105 hover:shadow-2xl sm:text-base"
          >
            <ShoppingBag className="h-4 w-4" />
            Sewa Alat Kemah
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </a>
          <a
            href="#fasilitas"
            className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-earth-500 to-earth-700 px-7 py-3.5 text-sm font-bold text-white shadow-xl shadow-amber-950/40 transition hover:scale-105 hover:shadow-2xl sm:text-base"
          >
            <Leaf className="h-4 w-4" />
            Lihat Fasilitas
          </a>
        </motion.div>

        {/* Statistik */}
        <motion.div variants={item} className="mt-11 flex flex-wrap items-center justify-center gap-3">
          {content.stats.map((s) => (
            <div
              key={s.id}
              className="min-w-[120px] rounded-2xl border border-white/20 bg-white/10 px-5 py-3 shadow-lg backdrop-blur-md"
            >
              <EditableText
                value={s.value}
                onChange={(v) => setStat(s.id, "value", v)}
                className="block font-display text-lg font-extrabold text-amber-200 sm:text-xl"
              />
              <EditableText
                value={s.label}
                onChange={(v) => setStat(s.id, "label", v)}
                className="mt-0.5 block text-[10px] font-semibold uppercase tracking-[0.2em] text-white/70"
              />
            </div>
          ))}
        </motion.div>
      </motion.div>

      {/* Indikator scroll */}
      <motion.a
        href="#fasilitas"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.1, duration: 0.8 }}
        className="absolute bottom-20 left-1/2 z-10 flex -translate-x-1/2 flex-col items-center gap-1.5 text-white/80 transition hover:text-white sm:bottom-16"
      >
        <span className="text-[10px] font-semibold uppercase tracking-[0.3em] text-shadow-sm">
          Scroll
        </span>
        <span className="animate-bounce-soft">
          <ChevronsDown className="h-6 w-6" />
        </span>
      </motion.a>

      {/* Gelombang */}
      <svg
        className="pointer-events-none absolute -bottom-px left-0 z-[5] w-full text-cream-50"
        viewBox="0 0 1440 90"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path
          fill="currentColor"
          d="M0,52 C220,92 460,10 720,34 C980,58 1220,92 1440,42 L1440,90 L0,90 Z"
        />
      </svg>
    </header>
  );
}
