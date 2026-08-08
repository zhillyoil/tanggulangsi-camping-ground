import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  Eraser,
  KeyRound,
  MessageCircle,
  Minus,
  Plus,
  ReceiptText,
  ShoppingBag,
  ShoppingCart,
  Sparkles,
  Tent,
  Trash2,
  X,
} from "lucide-react";
import { useSite } from "../lib/SiteContext";
import { ICON_CHOICES } from "../lib/icons";
import { EditableImage, EditableText } from "./Editable";
import { formatRupiah, uid, waLinkFor } from "../lib/types";
import type { RentalItem } from "../lib/types";

type Cart = Record<string, number>;

const GRADIENTS = [
  "from-amber-500 to-orange-700",
  "from-green-500 to-emerald-700",
  "from-teal-500 to-emerald-700",
  "from-lime-500 to-green-700",
  "from-yellow-500 to-amber-700",
  "from-emerald-500 to-teal-700",
];

/* ================= Kartu alat sewa ================= */

function RentalCard({
  item,
  index,
  total,
  qty,
  onQty,
  onPatch,
  onMove,
  onDelete,
}: {
  item: RentalItem;
  index: number;
  total: number;
  qty: number;
  onQty: (n: number) => void;
  onPatch: (patch: Partial<RentalItem>) => void;
  onMove: (dir: -1 | 1) => void;
  onDelete: () => void;
}) {
  const { editMode } = useSite();
  const [pickerOpen, setPickerOpen] = useState(false);
  const Icon = ICON_CHOICES[item.icon] ?? Tent;
  const gradient = GRADIENTS[index % GRADIENTS.length];

  return (
    <motion.article
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.45, delay: (index % 2) * 0.07 }}
      className={`group relative flex flex-col overflow-hidden rounded-3xl bg-white shadow-md ring-1 transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl hover:shadow-amber-900/10 ${
        qty > 0 ? "ring-2 ring-green-500" : "ring-stone-200/80"
      }`}
    >
      {qty > 0 && (
        <span className="absolute left-3 top-3 z-20 flex items-center gap-1 rounded-full bg-gradient-to-r from-green-500 to-emerald-700 px-2.5 py-1 text-[10px] font-extrabold text-white shadow-lg">
          <ShoppingCart className="h-3 w-3" />
          {qty} dipilih
        </span>
      )}

      <div className="relative h-40 shrink-0 overflow-hidden sm:h-44">
        <EditableImage
          src={item.photo}
          onChange={(v) => onPatch({ photo: v })}
          wrapperClassName="h-full w-full"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
          alt={item.name}
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent" />
      </div>

      <div className="relative flex flex-1 flex-col px-4 pb-4 sm:px-5">
        <div
          className={`relative z-10 -mt-6 mb-2.5 inline-flex h-12 w-12 items-center justify-center self-start rounded-2xl bg-gradient-to-br ${gradient} text-white shadow-lg ring-4 ring-white`}
        >
          <Icon className="h-6 w-6" />
        </div>

        <h3 className="font-display text-base font-bold text-forest-900 sm:text-lg">
          <EditableText value={item.name} onChange={(v) => onPatch({ name: v })} />
        </h3>
        <p className="mt-1 flex-1 text-xs leading-relaxed text-stone-600 sm:text-sm">
          <EditableText
            as="span"
            multiline
            value={item.description}
            onChange={(v) => onPatch({ description: v })}
          />
        </p>

        {/* Harga */}
        {editMode ? (
          <div className="mt-3 flex items-center gap-1.5 rounded-2xl border border-dashed border-amber-400/80 bg-amber-50 p-2">
            <span className="pl-1 text-xs font-extrabold text-amber-800">Rp</span>
            <input
              type="number"
              min={0}
              step={500}
              value={item.price}
              onChange={(e) => onPatch({ price: Math.max(0, parseInt(e.target.value, 10) || 0) })}
              className="w-24 rounded-lg border border-stone-200 bg-white px-2 py-1.5 text-xs font-bold text-stone-800 outline-none focus:border-green-500 focus:ring-2 focus:ring-green-500/20"
              aria-label="Harga sewa"
            />
            <input
              type="text"
              value={item.unit}
              onChange={(e) => onPatch({ unit: e.target.value })}
              className="w-20 rounded-lg border border-stone-200 bg-white px-2 py-1.5 text-xs font-semibold text-stone-600 outline-none focus:border-green-500 focus:ring-2 focus:ring-green-500/20"
              aria-label="Satuan"
            />
          </div>
        ) : (
          <div className="mt-3">
            <span className="inline-flex items-baseline gap-1 rounded-full bg-gradient-to-r from-amber-100 to-orange-100 px-3.5 py-1.5 ring-1 ring-amber-300/60">
              <span className="text-sm font-extrabold text-earth-700 sm:text-base">
                {formatRupiah(item.price)}
              </span>
              <span className="text-[10px] font-semibold text-amber-700/80">{item.unit}</span>
            </span>
          </div>
        )}

        {/* Stepper / tombol tambah */}
        <div className="mt-3">
          {qty === 0 ? (
            <button
              type="button"
              onClick={() => onQty(1)}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-green-500 to-emerald-700 px-4 py-2.5 text-xs font-bold text-white shadow-md shadow-green-900/20 transition hover:scale-[1.02] hover:shadow-lg sm:text-sm"
            >
              <Plus className="h-4 w-4" />
              Tambah ke Keranjang
            </button>
          ) : (
            <div className="flex items-center justify-between gap-2 rounded-2xl bg-green-50 p-1.5 ring-1 ring-green-300">
              <button
                type="button"
                onClick={() => onQty(qty - 1)}
                className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-green-700 shadow transition hover:bg-green-100"
                aria-label="Kurangi"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="text-sm font-extrabold text-forest-900">{qty}</span>
              <button
                type="button"
                onClick={() => onQty(Math.min(99, qty + 1))}
                className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-r from-green-500 to-emerald-700 text-white shadow transition hover:scale-105"
                aria-label="Tambah"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>

        {/* Alat admin */}
        {editMode && (
          <div className="mt-3 flex items-center gap-1.5 rounded-2xl border border-dashed border-stone-300 bg-stone-50 p-2">
            <div className="relative">
              <button
                type="button"
                onClick={() => setPickerOpen((v) => !v)}
                className="flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-xs font-bold text-forest-900 shadow ring-1 ring-stone-200 transition hover:bg-green-50"
                title="Ganti ikon"
              >
                <Icon className="h-3.5 w-3.5" />
                Ikon
              </button>
              {pickerOpen && (
                <div className="absolute bottom-full left-0 z-30 mb-2 grid w-64 grid-cols-6 gap-1 rounded-2xl bg-white p-2 shadow-2xl ring-1 ring-stone-200">
                  {Object.entries(ICON_CHOICES).map(([key, Ico]) => (
                    <button
                      key={key}
                      type="button"
                      title={key}
                      onClick={() => {
                        onPatch({ icon: key });
                        setPickerOpen(false);
                      }}
                      className={`flex items-center justify-center rounded-xl p-2 transition ${
                        key === item.icon ? "bg-green-600 text-white" : "text-stone-600 hover:bg-green-100"
                      }`}
                    >
                      <Ico className="h-4 w-4" />
                    </button>
                  ))}
                </div>
              )}
            </div>
            <button
              type="button"
              disabled={index === 0}
              onClick={() => onMove(-1)}
              title="Geser ke kiri"
              className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-forest-900 shadow ring-1 ring-stone-200 transition hover:bg-green-50 disabled:opacity-35"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              disabled={index === total - 1}
              onClick={() => onMove(1)}
              title="Geser ke kanan"
              className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-forest-900 shadow ring-1 ring-stone-200 transition hover:bg-green-50 disabled:opacity-35"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={onDelete}
              title="Hapus alat"
              className="ml-auto flex h-8 w-8 items-center justify-center rounded-full bg-white text-red-600 shadow ring-1 ring-red-200 transition hover:bg-red-50"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>
    </motion.article>
  );
}

/* ================= Isi struk (dipakai panel & modal) ================= */

function CartBody({
  items,
  cart,
  waNumber,
  onQty,
  onClear,
  compact = false,
}: {
  items: RentalItem[];
  cart: Cart;
  waNumber: string;
  onQty: (id: string, n: number) => void;
  onClear: () => void;
  compact?: boolean;
}) {
  const rows = items.filter((it) => (cart[it.id] ?? 0) > 0);
  const total = rows.reduce((sum, it) => sum + it.price * (cart[it.id] ?? 0), 0);
  const count = rows.reduce((sum, it) => sum + (cart[it.id] ?? 0), 0);

  const checkout = () => {
    if (rows.length === 0) return;
    const lines = rows.map(
      (it, i) =>
        `${i + 1}. ${it.name}\n    ${cart[it.id]} x ${formatRupiah(it.price)} ${it.unit} = ${formatRupiah(it.price * cart[it.id])}`
    );
    const msg = `Halo Admin Tanggulangsi Camping Ground!\nSaya ingin menyewa alat kemah dengan rincian:\n\n${lines.join("\n")}\n\nTOTAL PEMBAYARAN: ${formatRupiah(total)}\n\nNama: \nTanggal sewa: \n\nMohon info ketersediaannya. Terima kasih!`;
    window.open(waLinkFor(waNumber, msg), "_blank");
  };

  return (
    <div className={`flex flex-col ${compact ? "" : ""}`}>
      <div className="flex items-center gap-2.5">
        <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-amber-500 to-orange-600 text-white shadow-lg">
          <ReceiptText className="h-5 w-5" />
        </span>
        <div>
          <h3 className="font-display text-base font-extrabold text-forest-900 sm:text-lg">
            Struk Pemesanan
          </h3>
          <p className="text-[11px] font-medium text-stone-500">
            {count > 0 ? `${count} alat dipilih` : "Keranjang masih kosong"}
          </p>
        </div>
      </div>

      {rows.length === 0 ? (
        <div className="mt-5 rounded-2xl border-2 border-dashed border-stone-200 bg-stone-50 p-6 text-center">
          <ShoppingCart className="mx-auto h-8 w-8 text-stone-300" />
          <p className="mt-2 text-xs font-medium leading-relaxed text-stone-500">
            Pilih alat sewa di sebelah, lalu atur jumlahnya. Struk akan terisi otomatis di sini.
          </p>
        </div>
      ) : (
        <>
          <ul className="mt-4 max-h-64 space-y-2 overflow-y-auto pr-1">
            {rows.map((it) => (
              <li
                key={it.id}
                className="flex items-center gap-2.5 rounded-2xl bg-stone-50 p-2.5 ring-1 ring-stone-200/70"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-bold text-forest-900 sm:text-sm">{it.name}</p>
                  <p className="text-[10px] font-medium text-stone-500">
                    {cart[it.id]} x {formatRupiah(it.price)} ={" "}
                    <span className="font-extrabold text-earth-700">
                      {formatRupiah(it.price * cart[it.id])}
                    </span>
                  </p>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => onQty(it.id, cart[it.id] - 1)}
                    className="flex h-7 w-7 items-center justify-center rounded-lg bg-white text-stone-600 shadow-sm ring-1 ring-stone-200 transition hover:bg-red-50 hover:text-red-600"
                    aria-label="Kurangi"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="w-6 text-center text-xs font-extrabold text-forest-900">
                    {cart[it.id]}
                  </span>
                  <button
                    type="button"
                    onClick={() => onQty(it.id, Math.min(99, cart[it.id] + 1))}
                    className="flex h-7 w-7 items-center justify-center rounded-lg bg-white text-stone-600 shadow-sm ring-1 ring-stone-200 transition hover:bg-green-50 hover:text-green-700"
                    aria-label="Tambah"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>
              </li>
            ))}
          </ul>

          <div className="my-4 border-t-2 border-dashed border-stone-200" />

          <div className="flex items-end justify-between gap-3">
            <span className="text-xs font-bold uppercase tracking-widest text-stone-500">
              Total Bayar
            </span>
            <span className="bg-gradient-to-r from-green-700 to-emerald-600 bg-clip-text font-display text-2xl font-black text-transparent sm:text-3xl">
              {formatRupiah(total)}
            </span>
          </div>
          <p className="mt-1 text-right text-[10px] font-medium text-stone-400">
            *harga sesuai satuan tiap alat
          </p>

          <button
            type="button"
            onClick={checkout}
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-green-500 to-emerald-700 px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-green-900/25 transition hover:scale-[1.02] hover:shadow-xl"
          >
            <MessageCircle className="h-4 w-4" />
            Pesan via WhatsApp
          </button>
          <button
            type="button"
            onClick={onClear}
            className="mt-2 flex w-full items-center justify-center gap-1.5 rounded-xl px-4 py-2 text-[11px] font-bold text-stone-400 transition hover:bg-stone-100 hover:text-red-500"
          >
            <Eraser className="h-3.5 w-3.5" />
            Kosongkan Keranjang
          </button>
        </>
      )}
    </div>
  );
}

/* ================= Seksi utama ================= */

export default function Rental() {
  const { content, update, editMode } = useSite();
  const [cart, setCart] = useState<Cart>({});
  const [cartOpen, setCartOpen] = useState(false);

  const items = content.rentalItems;
  const commit = (list: RentalItem[]) => update({ rentalItems: list });

  const setQty = (id: string, n: number) =>
    setCart((c) => {
      const next = { ...c };
      if (n <= 0) delete next[id];
      else next[id] = n;
      return next;
    });

  const cartCount = useMemo(() => Object.values(cart).reduce((a, b) => a + b, 0), [cart]);
  const cartTotal = useMemo(
    () => items.reduce((sum, it) => sum + it.price * (cart[it.id] ?? 0), 0),
    [items, cart]
  );

  const patchAt = (i: number, patch: Partial<RentalItem>) =>
    commit(items.map((f, idx) => (idx === i ? { ...f, ...patch } : f)));

  const moveAt = (i: number, dir: -1 | 1) => {
    const j = i + dir;
    if (j < 0 || j >= items.length) return;
    const next = [...items];
    [next[i], next[j]] = [next[j], next[i]];
    commit(next);
  };

  const addItem = () =>
    commit([
      ...items,
      {
        id: uid("rent"),
        icon: "tent",
        name: "Alat Baru",
        description: "Tuliskan deskripsi alat di sini. Klik teks ini untuk mengubahnya.",
        price: 10000,
        unit: "/malam",
        photo: "/images/rent-tent.jpg",
      },
    ]);

  return (
    <section
      id="persewaan"
      className="relative scroll-mt-20 overflow-hidden bg-gradient-to-b from-cream-100 via-cream-50 to-cream-50 py-20 sm:py-28"
    >
      <div aria-hidden className="absolute -left-32 top-24 h-96 w-96 rounded-full bg-gradient-to-br from-amber-200/60 to-orange-100/40 blur-3xl" />
      <div aria-hidden className="absolute -right-32 bottom-24 h-96 w-96 rounded-full bg-gradient-to-bl from-green-200/70 to-lime-100/40 blur-3xl" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto mb-10 max-w-2xl text-center sm:mb-12">
          <span className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-amber-500 to-orange-600 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.16em] text-white shadow-lg shadow-orange-900/20">
            <ShoppingBag className="h-3.5 w-3.5" />
            Pemesanan Online
          </span>
          <h2 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-forest-900 sm:text-4xl lg:text-[2.75rem] lg:leading-tight">
            <EditableText value={content.rentalTitle} onChange={(v) => update({ rentalTitle: v })} />
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-stone-600 sm:text-base">
            <EditableText
              as="span"
              multiline
              value={content.rentalSubtitle}
              onChange={(v) => update({ rentalSubtitle: v })}
            />
          </p>
        </div>

        {/* Panel pengaturan admin */}
        {editMode && (
          <div className="mx-auto mb-8 max-w-3xl rounded-2xl border border-dashed border-amber-400/80 bg-amber-50 p-4 shadow-sm">
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-br from-amber-500 to-orange-600 text-white">
                <KeyRound className="h-4 w-4" />
              </span>
              <p className="font-display text-sm font-extrabold text-amber-900">
                Pengaturan Admin — Nomor WhatsApp Pemesanan
              </p>
            </div>
            <div className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center">
              <div className="flex flex-1 items-center gap-2 rounded-xl border border-amber-300/70 bg-white px-3.5 py-2.5">
                <span className="text-xs font-bold text-stone-400">wa.me/</span>
                <input
                  type="text"
                  inputMode="numeric"
                  value={content.rentalWaNumber}
                  onChange={(e) =>
                    update({ rentalWaNumber: e.target.value.replace(/\D/g, "").slice(0, 16) })
                  }
                  placeholder="628xxxxxxxxxx"
                  className="w-full bg-transparent text-sm font-bold text-forest-900 outline-none"
                  aria-label="Nomor WhatsApp admin pemesanan"
                />
              </div>
              <p className="text-[11px] font-medium leading-snug text-amber-800/90 sm:max-w-[240px]">
                Semua pesanan dari tombol "Pesan via WhatsApp" akan dikirim ke nomor ini.
              </p>
            </div>
          </div>
        )}

        <div className="grid items-start gap-8 lg:grid-cols-[1.75fr_1fr]">
          {/* Katalog */}
          <div className="grid gap-5 sm:grid-cols-2">
            {items.map((it, i) => (
              <RentalCard
                key={it.id}
                item={it}
                index={i}
                total={items.length}
                qty={cart[it.id] ?? 0}
                onQty={(n) => setQty(it.id, n)}
                onPatch={(p) => patchAt(i, p)}
                onMove={(dir) => moveAt(i, dir)}
                onDelete={() => {
                  commit(items.filter((x) => x.id !== it.id));
                  setQty(it.id, 0);
                }}
              />
            ))}

            {editMode && (
              <button
                type="button"
                onClick={addItem}
                className="flex min-h-[260px] flex-col items-center justify-center gap-3 rounded-3xl border-2 border-dashed border-amber-400/70 bg-amber-50/60 p-6 text-amber-800 transition hover:border-amber-500 hover:bg-amber-100/70"
              >
                <span className="flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-amber-500 to-orange-600 text-white shadow-lg">
                  <Plus className="h-7 w-7" />
                </span>
                <span className="font-display text-base font-bold">Tambah Alat Sewa</span>
                <span className="max-w-[220px] text-center text-xs leading-relaxed text-amber-700/80">
                  Klik untuk menambah katalog baru, lalu ubah foto, harga, dan keterangannya.
                </span>
              </button>
            )}
          </div>

          {/* Struk (panel samping, desktop) */}
          <div className="lg:sticky lg:top-24">
            <div className="rounded-3xl bg-white p-5 shadow-xl ring-1 ring-stone-200/80 sm:p-6">
              <CartBody
                items={items}
                cart={cart}
                waNumber={content.rentalWaNumber}
                onQty={setQty}
                onClear={() => setCart({})}
              />
            </div>
            <div className="mt-4 flex items-start gap-3 rounded-2xl bg-gradient-to-r from-green-700 to-emerald-800 p-4 text-white shadow-lg">
              <Sparkles className="mt-0.5 h-5 w-5 shrink-0 text-amber-300" />
              <p className="text-xs font-medium leading-relaxed text-white/90">
                Klik "Pesan via WhatsApp" dan rincian sewa beserta total harganya otomatis
                terkirim sebagai pesan — tinggal isi nama & tanggal sewa.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Bar keranjang melayang */}
      <AnimatePresence>
        {cartCount > 0 && !cartOpen && (
          <motion.button
            type="button"
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 40 }}
            onClick={() => setCartOpen(true)}
            className="fixed bottom-24 left-1/2 z-[55] flex -translate-x-1/2 items-center gap-3 rounded-full bg-gradient-to-r from-green-600 to-emerald-700 py-3 pl-5 pr-6 text-white shadow-2xl shadow-green-950/40 ring-2 ring-white/60 transition hover:scale-105 sm:bottom-6"
          >
            <span className="relative flex h-8 w-8 items-center justify-center rounded-full bg-white/20">
              <ShoppingCart className="h-4 w-4" />
              <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-amber-400 text-[10px] font-black text-amber-950">
                {cartCount}
              </span>
            </span>
            <span className="text-sm font-extrabold">{formatRupiah(cartTotal)}</span>
            <span className="rounded-full bg-white/20 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide">
              Lihat Struk
            </span>
          </motion.button>
        )}
      </AnimatePresence>

      {/* Modal keranjang */}
      <AnimatePresence>
        {cartOpen && (
          <div className="fixed inset-0 z-[75] flex items-end justify-center sm:items-center sm:p-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-forest-950/70 backdrop-blur-sm"
              onClick={() => setCartOpen(false)}
            />
            <motion.div
              initial={{ opacity: 0, y: 80 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 80 }}
              transition={{ type: "spring", damping: 28, stiffness: 320 }}
              className="relative z-10 max-h-[88vh] w-full max-w-md overflow-y-auto rounded-t-3xl bg-white p-5 shadow-2xl sm:rounded-3xl sm:p-6"
            >
              <button
                type="button"
                onClick={() => setCartOpen(false)}
                className="absolute right-4 top-4 flex h-9 w-9 items-center justify-center rounded-full bg-stone-100 text-stone-500 transition hover:bg-stone-200"
                aria-label="Tutup keranjang"
              >
                <X className="h-4 w-4" />
              </button>
              <CartBody
                items={items}
                cart={cart}
                waNumber={content.rentalWaNumber}
                onQty={setQty}
                onClear={() => setCart({})}
                compact
              />
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}
