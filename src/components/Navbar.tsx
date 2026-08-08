import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Home, Images, LayoutGrid, Map, Menu, Phone, ShoppingBag, X } from "lucide-react";

const LINKS = [
  { href: "#beranda", label: "Beranda", icon: Home },
  { href: "#fasilitas", label: "Fasilitas", icon: LayoutGrid },
  { href: "#persewaan", label: "Persewaan", icon: ShoppingBag },
  { href: "#peta-supplier", label: "Peta Supplier", icon: Map },
  { href: "#galeri", label: "Galeri", icon: Images },
  { href: "#kontak", label: "Kontak", icon: Phone },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("#beranda");

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting) setActive(`#${en.target.id}`);
        });
      },
      { rootMargin: "-40% 0px -55% 0px" }
    );
    LINKS.forEach((l) => {
      const el = document.getElementById(l.href.slice(1));
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);

  const dark = scrolled || open;

  return (
    <nav
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        dark
          ? "bg-white/85 shadow-lg shadow-green-900/10 backdrop-blur-xl"
          : "bg-gradient-to-b from-black/50 via-black/20 to-transparent"
      }`}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
        {/* Logo */}
        <a href="#beranda" className="flex items-center gap-2.5" onClick={() => setOpen(false)}>
          <img
            src="/logo.png"
            alt="Logo Tanggulangsi"
            className={`h-11 w-11 rounded-full object-cover transition ${
              dark ? "ring-2 ring-green-600/30" : "ring-2 ring-white/60"
            }`}
          />
          <span className="leading-tight">
            <span
              className={`block font-display text-base font-extrabold tracking-tight sm:text-lg ${
                dark ? "text-forest-900" : "text-white text-shadow-sm"
              }`}
            >
              Tanggulangsi
            </span>
            <span
              className={`block text-[10px] font-semibold uppercase tracking-[0.22em] ${
                dark ? "text-green-700" : "text-amber-200"
              }`}
            >
              Camping Ground
            </span>
          </span>
        </a>

        {/* Desktop links */}
        <div className="hidden items-center gap-1 xl:flex">
          {LINKS.map((l) => {
            const isActive = active === l.href;
            return (
              <a
                key={l.href}
                href={l.href}
                className={`rounded-full px-3.5 py-2 text-[13px] font-semibold transition-all duration-200 ${
                  isActive
                    ? "bg-gradient-to-r from-green-600 to-emerald-700 text-white shadow-md shadow-green-900/25"
                    : dark
                      ? "text-forest-900 hover:bg-green-100/80"
                      : "text-white/90 text-shadow-sm hover:bg-white/15"
                }`}
              >
                {l.label}
              </a>
            );
          })}
        </div>

        {/* CTA */}
        <a
          href="#persewaan"
          className="hidden rounded-full bg-gradient-to-r from-amber-500 via-orange-500 to-orange-600 px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-orange-900/25 transition hover:scale-105 hover:shadow-xl xl:inline-block"
        >
          Pesan Sekarang
        </a>

        {/* Mobile toggle */}
        <button
          type="button"
          aria-label="Buka menu"
          onClick={() => setOpen((v) => !v)}
          className={`flex h-10 w-10 items-center justify-center rounded-full transition xl:hidden ${
            dark ? "bg-green-100 text-forest-900" : "bg-white/15 text-white backdrop-blur"
          }`}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25, ease: "easeInOut" }}
            className="overflow-hidden xl:hidden"
          >
            <div className="mx-3 mb-3 space-y-1 rounded-2xl bg-white/95 p-3 shadow-2xl ring-1 ring-stone-200 backdrop-blur-xl">
              {LINKS.map((l) => (
                <a
                  key={l.href}
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition ${
                    active === l.href
                      ? "bg-gradient-to-r from-green-600 to-emerald-700 text-white"
                      : "text-forest-900 hover:bg-green-100"
                  }`}
                >
                  <l.icon className="h-4 w-4" />
                  {l.label}
                </a>
              ))}
              <a
                href="#persewaan"
                onClick={() => setOpen(false)}
                className="mt-1 flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 px-4 py-3 text-sm font-bold text-white shadow"
              >
                <ShoppingBag className="h-4 w-4" />
                Pesan Sekarang
              </a>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
