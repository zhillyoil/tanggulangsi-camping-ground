import { motion } from "framer-motion";
import { Images, Plus, Trash2 } from "lucide-react";
import { useSite } from "../lib/SiteContext";
import { EditableImage, EditableText } from "./Editable";
import { uid } from "../lib/types";

const SPANS = [
  "md:col-span-2 md:row-span-2",
  "",
  "",
  "md:row-span-2",
  "",
  "md:col-span-2",
];

export default function Gallery() {
  const { content, update, editMode } = useSite();
  const gallery = content.gallery;

  const commit = (list: typeof gallery) => update({ gallery: list });

  return (
    <section id="galeri" className="relative scroll-mt-20 overflow-hidden bg-cream-100 py-20 sm:py-28">
      <div aria-hidden className="absolute -right-36 top-10 h-96 w-96 rounded-full bg-gradient-to-br from-lime-200/60 to-green-100/40 blur-3xl" />
      <div aria-hidden className="absolute -left-36 bottom-10 h-96 w-96 rounded-full bg-gradient-to-tr from-amber-200/60 to-orange-100/40 blur-3xl" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto mb-12 max-w-2xl text-center sm:mb-14">
          <span className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-earth-500 to-earth-700 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.16em] text-white shadow-lg shadow-amber-900/20">
            <Images className="h-3.5 w-3.5" />
            Galeri
          </span>
          <h2 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-forest-900 sm:text-4xl lg:text-[2.75rem] lg:leading-tight">
            <EditableText value={content.galleryTitle} onChange={(v) => update({ galleryTitle: v })} />
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-stone-600 sm:text-base">
            <EditableText
              as="span"
              multiline
              value={content.gallerySubtitle}
              onChange={(v) => update({ gallerySubtitle: v })}
            />
          </p>
        </div>

        <div className="grid auto-rows-[150px] grid-cols-2 gap-3 sm:auto-rows-[190px] sm:gap-4 md:grid-cols-4">
          {gallery.map((g, i) => (
            <motion.figure
              key={g.id}
              initial={{ opacity: 0, scale: 0.94 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true, margin: "-40px" }}
              transition={{ duration: 0.45, delay: (i % 4) * 0.07 }}
              className={`group relative overflow-hidden rounded-2xl shadow-md ring-1 ring-stone-200/60 sm:rounded-3xl ${SPANS[i % SPANS.length]}`}
            >
              <EditableImage
                src={g.src}
                onChange={(v) =>
                  commit(gallery.map((x) => (x.id === g.id ? { ...x, src: v } : x)))
                }
                wrapperClassName="h-full w-full"
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                alt={g.caption}
              />
              <figcaption className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent p-4 pt-10">
                <EditableText
                  value={g.caption}
                  onChange={(v) =>
                    commit(gallery.map((x) => (x.id === g.id ? { ...x, caption: v } : x)))
                  }
                  className="pointer-events-auto text-xs font-semibold text-white text-shadow-sm sm:text-sm"
                />
              </figcaption>
              {editMode && (
                <button
                  type="button"
                  title="Hapus foto"
                  onClick={() => commit(gallery.filter((x) => x.id !== g.id))}
                  className="absolute left-2 top-2 z-20 flex h-8 w-8 items-center justify-center rounded-full bg-black/50 text-white backdrop-blur transition hover:bg-red-600"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              )}
            </motion.figure>
          ))}

          {editMode && (
            <button
              type="button"
              onClick={() =>
                commit([
                  ...gallery,
                  { id: uid("gal"), src: "/images/hero.jpg", caption: "Foto Baru" },
                ])
              }
              className="flex min-h-[150px] flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-earth-400/70 bg-amber-50/70 text-earth-700 transition hover:bg-amber-100/80 sm:rounded-3xl"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-gradient-to-br from-earth-400 to-earth-600 text-white shadow-lg">
                <Plus className="h-5 w-5" />
              </span>
              <span className="text-xs font-bold">Tambah Foto</span>
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
