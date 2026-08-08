import { useState } from "react";
import { motion } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  Sparkles,
  Tent,
  Trash2,
} from "lucide-react";
import { useSite } from "../lib/SiteContext";
import { ICON_CHOICES } from "../lib/icons";
import { EditableImage, EditableText } from "./Editable";
import { uid } from "../lib/types";
import type { Facility } from "../lib/types";

const GRADIENTS = [
  "from-green-500 to-emerald-700",
  "from-amber-500 to-orange-700",
  "from-teal-500 to-emerald-700",
  "from-lime-500 to-green-700",
  "from-yellow-500 to-amber-700",
  "from-emerald-500 to-teal-700",
];

function FacilityCard({
  facility,
  index,
  total,
  onPatch,
  onMove,
  onDelete,
}: {
  facility: Facility;
  index: number;
  total: number;
  onPatch: (patch: Partial<Facility>) => void;
  onMove: (dir: -1 | 1) => void;
  onDelete: () => void;
}) {
  const { editMode } = useSite();
  const [pickerOpen, setPickerOpen] = useState(false);
  const Icon = ICON_CHOICES[facility.icon] ?? Tent;
  const gradient = GRADIENTS[index % GRADIENTS.length];

  return (
    <motion.article
      initial={{ opacity: 0, y: 26 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.5, delay: (index % 3) * 0.08 }}
      className="group relative flex flex-col overflow-hidden rounded-3xl bg-white shadow-md ring-1 ring-stone-200/80 transition-all duration-300 hover:-translate-y-1.5 hover:shadow-2xl hover:shadow-green-900/10"
    >
      <div className="relative h-44 shrink-0 overflow-hidden">
        <EditableImage
          src={facility.photo}
          onChange={(v) => onPatch({ photo: v })}
          wrapperClassName="h-full w-full"
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
          alt={facility.title}
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent" />
      </div>

      <div className="relative flex flex-1 flex-col px-5 pb-5">
        <div
          className={`relative z-10 -mt-7 mb-3 inline-flex h-14 w-14 items-center justify-center self-start rounded-2xl bg-gradient-to-br ${gradient} text-white shadow-lg ring-4 ring-white`}
        >
          <Icon className="h-7 w-7" />
        </div>
        <h3 className="font-display text-lg font-bold text-forest-900">
          <EditableText value={facility.title} onChange={(v) => onPatch({ title: v })} />
        </h3>
        <p className="mt-1.5 flex-1 text-sm leading-relaxed text-stone-600">
          <EditableText
            as="span"
            multiline
            value={facility.description}
            onChange={(v) => onPatch({ description: v })}
          />
        </p>

        {editMode && (
          <div className="mt-4 flex items-center gap-1.5 rounded-2xl border border-dashed border-amber-400/80 bg-amber-50 p-2">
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
                <div className="absolute bottom-full left-0 z-30 mb-2 grid w-60 grid-cols-6 gap-1 rounded-2xl bg-white p-2 shadow-2xl ring-1 ring-stone-200">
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
                        key === facility.icon
                          ? "bg-green-600 text-white"
                          : "text-stone-600 hover:bg-green-100"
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
              title="Hapus fasilitas"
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

export default function Facilities() {
  const { content, update, editMode } = useSite();
  const facilities = content.facilities;

  const commit = (list: Facility[]) => update({ facilities: list });

  const patchAt = (i: number, patch: Partial<Facility>) =>
    commit(facilities.map((f, idx) => (idx === i ? { ...f, ...patch } : f)));

  const moveAt = (i: number, dir: -1 | 1) => {
    const j = i + dir;
    if (j < 0 || j >= facilities.length) return;
    const next = [...facilities];
    [next[i], next[j]] = [next[j], next[i]];
    commit(next);
  };

  const addFacility = () =>
    commit([
      ...facilities,
      {
        id: uid("fac"),
        icon: "tent",
        title: "Fasilitas Baru",
        description: "Tuliskan deskripsi fasilitas di sini. Klik teks ini untuk mengubahnya.",
        photo: "/images/fac-photo.jpg",
      },
    ]);

  return (
    <section id="fasilitas" className="relative scroll-mt-20 overflow-hidden bg-cream-50 py-20 sm:py-28">
      {/* Dekorasi */}
      <div aria-hidden className="absolute -left-32 top-16 h-96 w-96 rounded-full bg-gradient-to-br from-green-200/70 to-lime-100/40 blur-3xl" />
      <div aria-hidden className="absolute -right-32 bottom-16 h-96 w-96 rounded-full bg-gradient-to-br from-amber-200/70 to-orange-100/40 blur-3xl" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto mb-12 max-w-2xl text-center sm:mb-14">
          <span className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-green-600 to-emerald-700 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.16em] text-white shadow-lg shadow-green-900/20">
            <Sparkles className="h-3.5 w-3.5" />
            Fasilitas Lengkap
          </span>
          <h2 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-forest-900 sm:text-4xl lg:text-[2.75rem] lg:leading-tight">
            <EditableText
              value={content.facilitiesTitle}
              onChange={(v) => update({ facilitiesTitle: v })}
            />
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-stone-600 sm:text-base">
            <EditableText
              as="span"
              multiline
              value={content.facilitiesSubtitle}
              onChange={(v) => update({ facilitiesSubtitle: v })}
            />
          </p>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {facilities.map((f, i) => (
            <FacilityCard
              key={f.id}
              facility={f}
              index={i}
              total={facilities.length}
              onPatch={(p) => patchAt(i, p)}
              onMove={(dir) => moveAt(i, dir)}
              onDelete={() => commit(facilities.filter((x) => x.id !== f.id))}
            />
          ))}

          {editMode && (
            <button
              type="button"
              onClick={addFacility}
              className="flex min-h-[280px] flex-col items-center justify-center gap-3 rounded-3xl border-2 border-dashed border-green-400/70 bg-green-50/60 p-6 text-green-800 transition hover:border-green-500 hover:bg-green-100/70"
            >
              <span className="flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-br from-green-500 to-emerald-700 text-white shadow-lg">
                <Plus className="h-7 w-7" />
              </span>
              <span className="font-display text-base font-bold">Tambah Fasilitas</span>
              <span className="max-w-[220px] text-center text-xs leading-relaxed text-green-700/80">
                Klik untuk menambah kartu fasilitas baru, lalu ubah foto, ikon, dan teksnya.
              </span>
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
