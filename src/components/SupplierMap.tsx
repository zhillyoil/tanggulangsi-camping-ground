import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  Carrot,
  Copy,
  Link2,
  MapPin,
  Move,
  PenLine,
  RotateCw,
  Upload,
  MapPinned,
  MessageCircle,
  MousePointerClick,
  Pencil,
  Phone,
  Plus,
  Save,
  Shrink,
  Sprout,
  Store,
  Trash2,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { useSite } from "../lib/SiteContext";
import { cloudUploadImage } from "../lib/cloud";
import { fileToDataUrl } from "../lib/image";
import { uid, waLinkFor } from "../lib/types";
import type { MapLine, Supplier } from "../lib/types";
import { EditableImage, EditableText } from "./Editable";

/* ---------- Field kecil untuk form edit ---------- */
function Field({
  label,
  icon: Icon,
  children,
}: {
  label: string;
  icon: LucideIcon;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-stone-500">
        <Icon className="h-3.5 w-3.5 text-green-600" />
        {label}
      </span>
      {children}
    </label>
  );
}

const inputCls =
  "w-full rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2.5 text-sm font-medium text-stone-800 outline-none transition focus:border-green-500 focus:bg-white focus:ring-4 focus:ring-green-500/15";

const MIN_ZOOM = 1;
const MAX_ZOOM = 3;

/* Sistem koordinat garis: peta A4 rasio 3:4 → viewBox 75 x 100 (skala seragam) */
const LINE_W = 75;
const LINE_H = 100;
const LINE_COLORS = ["#ffffff", "#fbbf24", "#f97316", "#ef4444", "#22c55e", "#38bdf8", "#0f172a"];

/* ================= Komponen utama ================= */

export default function SupplierMap() {
  const { content, update, editMode, notify } = useSite();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [draft, setDraft] = useState<Supplier | null>(null);
  const [addMode, setAddMode] = useState(false);
  const [livePos, setLivePos] = useState<Record<string, { x: number; y: number }>>({});
  const [newVeg, setNewVeg] = useState("");
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [panning, setPanning] = useState(false);

  /* ----- state editor garis ----- */
  const [drawLine, setDrawLine] = useState(false);
  const [pending, setPending] = useState<{ x: number; y: number } | null>(null);
  const [cursor, setCursor] = useState<{ x: number; y: number } | null>(null);
  const [selectedLineId, setSelectedLineId] = useState<string | null>(null);
  const [liveLine, setLiveLine] = useState<MapLine | null>(null);
  const [linePopup, setLinePopup] = useState<"color" | "weight" | null>(null);
  const [viewSize, setViewSize] = useState({ w: 0, h: 0 });

  const dragInfo = useRef<{ id: string; moved: boolean } | null>(null);
  const panRef = useRef<{ sx: number; sy: number; ox: number; oy: number } | null>(null);
  const lineDrag = useRef<{
    mode: "p1" | "p2" | "move" | "rotate";
    ox: number;
    oy: number;
    line: MapLine;
    startAngle: number;
  } | null>(null);
  const sbDrag = useRef<{ axis: "x" | "y"; startClient: number; startPan: number; span: number } | null>(null);
  const mapRef = useRef<HTMLDivElement>(null); // elemen dalam yang di-transform
  const outerRef = useRef<HTMLDivElement>(null); // bingkai peta

  const suppliers = content.suppliers;
  const selected = suppliers.find((s) => s.id === selectedId) ?? null;

  const commit = (list: Supplier[]) => update({ suppliers: list });

  /* ---------- Hitung posisi % dari koordinat pointer (sudah termasuk zoom & pan) ---------- */
  const posFromClient = (clientX: number, clientY: number) => {
    const rect = mapRef.current!.getBoundingClientRect();
    return {
      x: Math.round(Math.min(97, Math.max(3, ((clientX - rect.left) / rect.width) * 100)) * 10) / 10,
      y: Math.round(Math.min(97, Math.max(3, ((clientY - rect.top) / rect.height) * 100)) * 10) / 10,
    };
  };

  /* Posisi pointer dalam unit garis (0..75 x, 0..100 y) — sudah termasuk zoom & pan */
  const linePosFromClient = (clientX: number, clientY: number) => {
    const rect = mapRef.current!.getBoundingClientRect();
    return {
      x: Math.round(Math.min(LINE_W, Math.max(0, ((clientX - rect.left) / rect.width) * LINE_W)) * 10) / 10,
      y: Math.round(Math.min(LINE_H, Math.max(0, ((clientY - rect.top) / rect.height) * LINE_H)) * 10) / 10,
    };
  };

  const clX = (v: number) => Math.min(LINE_W, Math.max(0, v));
  const clY = (v: number) => Math.min(LINE_H, Math.max(0, v));

  const commitLines = (list: MapLine[]) => update({ mapLines: list });
  const selectedLine = content.mapLines.find((l) => l.id === selectedLineId) ?? null;
  const patchLine = (id: string, patch: Partial<MapLine>) =>
    commitLines(content.mapLines.map((l) => (l.id === id ? { ...l, ...patch } : l)));

  /* Data scrollbar kustom saat zoom */
  const maxPanX = Math.max(0, ((zoom - 1) * viewSize.w) / 2);
  const maxPanY = Math.max(0, ((zoom - 1) * viewSize.h) / 2);
  const sbNormX = maxPanX > 0 ? (maxPanX - pan.x) / (2 * maxPanX) : 0;
  const sbNormY = maxPanY > 0 ? (maxPanY - pan.y) / (2 * maxPanY) : 0;

  /* ---------- Zoom & pan ---------- */
  const clampPan = (z: number, p: { x: number; y: number }) => {
    const el = outerRef.current;
    if (!el || z <= 1) return { x: 0, y: 0 };
    const r = el.getBoundingClientRect();
    const maxX = ((z - 1) * r.width) / 2;
    const maxY = ((z - 1) * r.height) / 2;
    return {
      x: Math.min(maxX, Math.max(-maxX, p.x)),
      y: Math.min(maxY, Math.max(-maxY, p.y)),
    };
  };

  const applyZoom = (z: number) => {
    const nz = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, Math.round(z * 100) / 100));
    setZoom(nz);
    setPan((p) => (nz <= 1 ? { x: 0, y: 0 } : clampPan(nz, p)));
  };

  useEffect(() => {
    setPan((p) => clampPan(zoom, p));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [zoom]);

  /* Ukur bingkai peta untuk scrollbar */
  useEffect(() => {
    const measure = () => {
      const r = outerRef.current?.getBoundingClientRect();
      if (r) setViewSize({ w: r.width, h: r.height });
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, []);

  /* Bersihkan state editor garis saat keluar mode edit */
  useEffect(() => {
    if (!editMode) {
      setDrawLine(false);
      setPending(null);
      setCursor(null);
      setSelectedLineId(null);
      setLinePopup(null);
    }
  }, [editMode]);

  const onOuterPointerDown = (e: React.PointerEvent) => {
    if (editMode || zoom <= 1) return;
    if ((e.target as HTMLElement).closest("button, a, input, textarea")) return;
    panRef.current = { sx: e.clientX, sy: e.clientY, ox: pan.x, oy: pan.y };
    setPanning(true);
    outerRef.current?.setPointerCapture(e.pointerId);
  };
  const onOuterPointerMove = (e: React.PointerEvent) => {
    if (drawLine && pending) setCursor(linePosFromClient(e.clientX, e.clientY));
    if (lineDrag.current) onLineHandleMove(e);
    const r = panRef.current;
    if (!r) return;
    setPan(clampPan(zoom, { x: r.ox + (e.clientX - r.sx), y: r.oy + (e.clientY - r.sy) }));
  };
  const endPan = () => {
    panRef.current = null;
    setPanning(false);
  };

  /* ---------- Klik peta: gambar garis / tambah supplier / lepas pilihan ---------- */
  const handleMapClick = (e: React.MouseEvent) => {
    if (!editMode) return;

    if (drawLine) {
      const p = linePosFromClient(e.clientX, e.clientY);
      if (!pending) {
        setPending(p);
      } else {
        const nl: MapLine = {
          id: uid("line"),
          x1: pending.x,
          y1: pending.y,
          x2: p.x,
          y2: p.y,
          color: "#ffffff",
          width: 0.6,
        };
        commitLines([...content.mapLines, nl]);
        setPending(null);
        setCursor(null);
        setDrawLine(false);
        setSelectedLineId(nl.id);
      }
      return;
    }

    if (addMode) {
      const { x, y } = posFromClient(e.clientX, e.clientY);
      const ns: Supplier = {
        id: uid("sup"),
        name: "Nama Pemilik",
        vegetables: "Kubis, Wortel, Kentang",
        address: "Dusun Kajor, Desa Lencoh, Selo",
        phone: "0812-3456-7890",
        photo: "/images/sup-1.jpg",
        x,
        y,
      };
      commit([...suppliers, ns]);
      setAddMode(false);
      setDraft(ns);
      return;
    }

    setSelectedLineId(null);
    setLinePopup(null);
  };

  /* ---------- Drag pin (mode edit) ---------- */
  const onPinPointerDown = (e: React.PointerEvent, s: Supplier) => {
    if (!editMode) return;
    e.stopPropagation();
    e.preventDefault();
    dragInfo.current = { id: s.id, moved: false };
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
  };
  const onPinPointerMove = (e: React.PointerEvent, s: Supplier) => {
    const d = dragInfo.current;
    if (!d || d.id !== s.id) return;
    d.moved = true;
    setLivePos((p) => ({ ...p, [s.id]: posFromClient(e.clientX, e.clientY) }));
  };
  const onPinPointerUp = (s: Supplier) => {
    if (editMode) {
      const d = dragInfo.current;
      if (d && d.id === s.id) {
        const pos = livePos[s.id];
        if (d.moved && pos) {
          commit(suppliers.map((it) => (it.id === s.id ? { ...it, ...pos } : it)));
        } else {
          setDraft(s);
        }
        dragInfo.current = null;
        setLivePos((p) => {
          const n = { ...p };
          delete n[s.id];
          return n;
        });
      }
    } else {
      setSelectedId(s.id);
    }
  };

  /* ---------- Editor garis ala Canva ---------- */
  const onLineHandleDown = (e: React.PointerEvent, l: MapLine, mode: "p1" | "p2" | "move" | "rotate") => {
    if (!editMode) return;
    e.stopPropagation();
    e.preventDefault();
    const p = linePosFromClient(e.clientX, e.clientY);
    const cx = (l.x1 + l.x2) / 2;
    const cy = (l.y1 + l.y2) / 2;
    lineDrag.current = {
      mode,
      ox: p.x,
      oy: p.y,
      line: l,
      startAngle: Math.atan2(p.y - cy, p.x - cx),
    };
    try {
      outerRef.current?.setPointerCapture(e.pointerId);
    } catch {
      /* abaikan */
    }
  };

  const onLineHandleMove = (e: React.PointerEvent) => {
    const d = lineDrag.current;
    if (!d) return;
    const p = linePosFromClient(e.clientX, e.clientY);
    const l = d.line;
    if (d.mode === "p1") {
      setLiveLine({ ...l, x1: p.x, y1: p.y });
    } else if (d.mode === "p2") {
      setLiveLine({ ...l, x2: p.x, y2: p.y });
    } else if (d.mode === "move") {
      const dx = p.x - d.ox;
      const dy = p.y - d.oy;
      setLiveLine({
        ...l,
        x1: clX(l.x1 + dx),
        y1: clY(l.y1 + dy),
        x2: clX(l.x2 + dx),
        y2: clY(l.y2 + dy),
      });
    } else {
      const cx = (l.x1 + l.x2) / 2;
      const cy = (l.y1 + l.y2) / 2;
      const ang = Math.atan2(p.y - cy, p.x - cx) - d.startAngle;
      const cos = Math.cos(ang);
      const sin = Math.sin(ang);
      const rot = (px: number, py: number) => {
        const rx = px - cx;
        const ry = py - cy;
        return { x: cx + rx * cos - ry * sin, y: cy + rx * sin + ry * cos };
      };
      const a = rot(l.x1, l.y1);
      const b = rot(l.x2, l.y2);
      setLiveLine({ ...l, x1: clX(a.x), y1: clY(a.y), x2: clX(b.x), y2: clY(b.y) });
    }
  };

  const onLineHandleUp = () => {
    const d = lineDrag.current;
    if (!d) return;
    if (liveLine) patchLine(liveLine.id, liveLine);
    lineDrag.current = null;
    setLiveLine(null);
  };

  /* ---------- Scrollbar kustom saat zoom ---------- */
  const onSbDown = (e: React.PointerEvent, axis: "x" | "y") => {
    e.stopPropagation();
    e.preventDefault();
    const parent = e.currentTarget.parentElement as HTMLElement | null;
    const spanPx = axis === "x" ? (parent?.clientWidth ?? viewSize.w) : (parent?.clientHeight ?? viewSize.h);
    const thumbFrac = Math.max(0.14, 1 / zoom);
    sbDrag.current = {
      axis,
      startClient: axis === "x" ? e.clientX : e.clientY,
      startPan: axis === "x" ? pan.x : pan.y,
      span: spanPx * (1 - thumbFrac),
    };
    try {
      (e.currentTarget as Element).setPointerCapture(e.pointerId);
    } catch {
      /* abaikan */
    }
  };

  const onSbMove = (e: React.PointerEvent) => {
    const d = sbDrag.current;
    if (!d) return;
    const max = d.axis === "x" ? maxPanX : maxPanY;
    if (max <= 0) return;
    const client = d.axis === "x" ? e.clientX : e.clientY;
    const target = d.startPan - ((client - d.startClient) * (2 * max)) / Math.max(1, d.span);
    setPan((p) => clampPan(zoom, d.axis === "x" ? { x: target, y: p.y } : { x: p.x, y: target }));
  };

  const onSbUp = () => {
    sbDrag.current = null;
  };

  /* ---------- Simpan & hapus dari modal edit ---------- */
  const saveDraft = () => {
    if (!draft) return;
    const clean = { ...draft, name: draft.name.trim() || "Tanpa Nama" };
    if (suppliers.some((s) => s.id === clean.id)) {
      commit(suppliers.map((s) => (s.id === clean.id ? clean : s)));
    } else {
      commit([...suppliers, clean]);
    }
    setDraft(null);
    setSelectedId(null);
  };
  const deleteDraft = () => {
    if (!draft) return;
    if (!window.confirm(`Hapus supplier "${draft.name}" dari peta?`)) return;
    commit(suppliers.filter((s) => s.id !== draft.id));
    setDraft(null);
    setSelectedId(null);
  };

  /* ---------- Musim sayur ---------- */
  const addVeg = () => {
    const v = newVeg.trim();
    if (!v) return;
    const exists = content.seasonVeggies.some((x) => x.toLowerCase() === v.toLowerCase());
    if (!exists) update({ seasonVeggies: [...content.seasonVeggies, v] });
    setNewVeg("");
  };

  /* ---------- Ganti gambar peta (upload PNG/JPG atau URL) ---------- */
  const mapInputRef = useRef<HTMLInputElement>(null);
  const [mapBusy, setMapBusy] = useState(false);

  const pickMapFile = async (f?: File | null) => {
    if (!f) return;
    setMapBusy(true);
    // 1) Utamakan unggah ke cloud storage → database hanya menyimpan URL publik
    try {
      const url = await cloudUploadImage(f);
      update({ mapImage: url });
      notify("Peta berhasil diunggah ke cloud");
      setMapBusy(false);
      return;
    } catch {
      /* lanjut ke fallback lokal */
    }
    // 2) Fallback: kompres dan simpan sementara di perangkat ini
    try {
      const dataUrl = await fileToDataUrl(f, 1400, 0.8);
      update({ mapImage: dataUrl });
      notify("Upload cloud gagal — peta tersimpan sementara di perangkat ini");
    } catch {
      window.alert("Gambar peta tidak bisa diproses. Coba file lain ya.");
    } finally {
      setMapBusy(false);
    }
  };

  const useMapUrl = () => {
    const u = window.prompt(
      "Tempel URL gambar peta (disarankan PNG rasio A4 / 3:4):",
      content.mapImage.startsWith("data:") ? "" : content.mapImage
    );
    if (u && u.trim()) update({ mapImage: u.trim() });
  };

  const touchCls = editMode ? "" : zoom > 1 ? "touch-none" : "";
  const cursorCls = addMode || drawLine
    ? "cursor-crosshair"
    : !editMode && zoom > 1
      ? panning
        ? "cursor-grabbing"
        : "cursor-grab"
      : "";

  return (
    <section id="peta-supplier" className="relative scroll-mt-20 overflow-hidden bg-forest-950 py-20 sm:py-28">
      {/* Dekorasi */}
      <div aria-hidden className="absolute -left-40 top-0 h-[28rem] w-[28rem] rounded-full bg-gradient-to-br from-green-500/25 to-transparent blur-3xl" />
      <div aria-hidden className="absolute -right-40 bottom-0 h-[28rem] w-[28rem] rounded-full bg-gradient-to-tl from-amber-500/25 to-transparent blur-3xl" />
      <div
        aria-hidden
        className="absolute inset-0 opacity-[0.05] bg-[linear-gradient(to_right,white_1px,transparent_1px),linear-gradient(to_bottom,white_1px,transparent_1px)] bg-[size:44px_44px]"
      />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto mb-8 max-w-2xl text-center sm:mb-10">
          <span className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-amber-500 to-orange-600 px-4 py-1.5 text-xs font-bold uppercase tracking-[0.16em] text-white shadow-lg shadow-orange-950/30">
            <Carrot className="h-3.5 w-3.5" />
            Peta Interaktif
          </span>
          <h2 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-[2.75rem] lg:leading-tight">
            <EditableText value={content.mapTitle} onChange={(v) => update({ mapTitle: v })} />
          </h2>
          <p className="mt-4 text-sm leading-relaxed text-white/70 sm:text-base">
            <EditableText
              as="span"
              multiline
              value={content.mapSubtitle}
              onChange={(v) => update({ mapSubtitle: v })}
            />
          </p>
        </div>

        {/* ===== Kartu Musim Sayur ===== */}
        <div className="mx-auto mb-8 max-w-3xl overflow-hidden rounded-3xl bg-white/95 shadow-2xl ring-1 ring-white/40 backdrop-blur">
          <div className="flex items-center gap-3 bg-gradient-to-r from-green-600 to-emerald-700 px-5 py-3.5">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/15 text-white">
              <Sprout className="h-4.5 w-4.5" />
            </span>
            <div>
              <h3 className="font-display text-base font-extrabold text-white sm:text-lg">
                <EditableText value={content.seasonTitle} onChange={(v) => update({ seasonTitle: v })} />
              </h3>
              <p className="text-[11px] text-white/75">Sayuran hasil kebun warga yang tersedia saat ini</p>
            </div>
          </div>
          <div className="p-4 sm:p-5">
            <div className="flex flex-wrap gap-2">
              {content.seasonVeggies.map((v, i) => (
                <span
                  key={`${v}-${i}`}
                  className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-green-50 to-lime-50 py-1.5 pl-3 pr-2.5 text-xs font-semibold text-green-800 ring-1 ring-green-300/60 sm:text-sm"
                >
                  <Carrot className="h-3.5 w-3.5 text-green-600" />
                  {v}
                  {editMode && (
                    <button
                      type="button"
                      onClick={() =>
                        update({ seasonVeggies: content.seasonVeggies.filter((_, idx) => idx !== i) })
                      }
                      title={`Hapus ${v}`}
                      className="-mr-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-red-100 text-red-600 transition hover:bg-red-200"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  )}
                </span>
              ))}
              {content.seasonVeggies.length === 0 && (
                <p className="text-xs text-stone-400">Belum ada sayur yang terdaftar.</p>
              )}
            </div>
            {editMode && (
              <div className="mt-3 flex gap-2">
                <input
                  value={newVeg}
                  onChange={(e) => setNewVeg(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addVeg();
                    }
                  }}
                  placeholder="Tambah sayur baru... (mis. Sawi Putih)"
                  className={inputCls}
                />
                <button
                  type="button"
                  onClick={addVeg}
                  className="flex shrink-0 items-center gap-1.5 rounded-xl bg-gradient-to-r from-green-500 to-emerald-700 px-4 py-2.5 text-xs font-bold text-white shadow-md transition hover:scale-105"
                >
                  <Plus className="h-4 w-4" />
                  Tambah
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Toolbar mode edit */}
        {editMode && (
          <div className="mb-5 flex flex-wrap items-center gap-3 rounded-2xl border border-dashed border-amber-300/60 bg-white/10 p-3 backdrop-blur">
            <button
              type="button"
              onClick={() => {
                setAddMode((v) => !v);
                setDrawLine(false);
                setPending(null);
              }}
              className={`flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold shadow-lg transition hover:scale-105 ${
                addMode
                  ? "bg-amber-400 text-amber-950"
                  : "bg-gradient-to-r from-green-500 to-emerald-600 text-white"
              }`}
            >
              {addMode ? (
                <>
                  <X className="h-4 w-4" /> Batal Menambah
                </>
              ) : (
                <>
                  <Plus className="h-4 w-4" /> Tambah Supplier
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => {
                setDrawLine((v) => !v);
                setAddMode(false);
                setPending(null);
                setSelectedLineId(null);
                setLinePopup(null);
              }}
              className={`flex items-center gap-2 rounded-full px-4 py-2 text-xs font-bold shadow-lg transition hover:scale-105 ${
                drawLine
                  ? "bg-amber-400 text-amber-950"
                  : "bg-gradient-to-r from-earth-500 to-earth-700 text-white"
              }`}
            >
              {drawLine ? (
                <>
                  <X className="h-4 w-4" /> Batal Garis
                </>
              ) : (
                <>
                  <PenLine className="h-4 w-4" /> Tambah Garis
                </>
              )}
            </button>
            <p className="text-[11px] font-medium leading-snug text-white/75 sm:text-xs">
              Klik tombol di atas lalu klik peta untuk menaruh pin baru (tanpa batas jumlah).
              <span className="hidden sm:inline">
                {" "}
                Untuk garis: klik titik awal lalu klik titik akhir. Klik garis untuk mengubah warna,
                ketebalan, duplikat, atau menghapusnya.
              </span>
            </p>
          </div>
        )}

        <div className="grid items-start gap-6 lg:grid-cols-[1.15fr_1fr]">
          {/* ======== Kanvas peta (rasio A4 = 3:4) ======== */}
          <div>
            <div
              ref={outerRef}
              onClick={handleMapClick}
              onPointerDown={onOuterPointerDown}
              onPointerMove={onOuterPointerMove}
              onPointerUp={() => {
                endPan();
                onLineHandleUp();
              }}
              onPointerCancel={() => {
                endPan();
                onLineHandleUp();
              }}
              onDoubleClick={(e) => {
                if (editMode || (e.target as HTMLElement).closest("button")) return;
                applyZoom(zoom >= MAX_ZOOM ? MIN_ZOOM : zoom + 0.75);
              }}
              className={`relative aspect-[3/4] w-full overflow-hidden rounded-3xl shadow-2xl ring-4 ring-white/15 ${touchCls} ${cursorCls} ${
                addMode ? "ring-amber-400/60" : ""
              }`}
            >
              {/* lapisan yang di-zoom */}
              <div
                ref={mapRef}
                className="absolute inset-0"
                style={{
                  transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
                  transformOrigin: "center",
                  transition: panning ? "none" : "transform 0.25s ease",
                }}
              >
                <img
                  src={content.mapImage}
                  alt="Peta supplier sayur warga"
                  className="absolute inset-0 h-full w-full object-cover"
                />

                {/* ======== LAPISAN GARIS (menempel pada peta) ======== */}
                <svg
                  viewBox={`0 0 ${LINE_W} ${LINE_H}`}
                  preserveAspectRatio="none"
                  className={`absolute inset-0 z-10 h-full w-full ${editMode ? "" : "pointer-events-none"}`}
                >
                  {content.mapLines.map((raw) => {
                    const l = liveLine && liveLine.id === raw.id ? liveLine : raw;
                    const selected = editMode && selectedLineId === l.id;
                    return (
                      <g key={l.id}>
                        <line
                          x1={l.x1}
                          y1={l.y1}
                          x2={l.x2}
                          y2={l.y2}
                          stroke="rgba(0,0,0,0)"
                          strokeWidth={l.width + 2.4}
                          strokeLinecap="round"
                          style={{
                            pointerEvents: editMode ? "stroke" : "none",
                            cursor: editMode ? "pointer" : "default",
                          }}
                          onClick={(e) => {
                            if (!editMode || drawLine) return;
                            e.stopPropagation();
                            setSelectedLineId(l.id);
                            setLinePopup(null);
                          }}
                        />
                        <line
                          x1={l.x1}
                          y1={l.y1}
                          x2={l.x2}
                          y2={l.y2}
                          stroke={l.color}
                          strokeWidth={l.width}
                          strokeLinecap="round"
                          style={{ pointerEvents: "none" }}
                        />
                        {selected && (
                          <line
                            x1={l.x1}
                            y1={l.y1}
                            x2={l.x2}
                            y2={l.y2}
                            stroke="#38bdf8"
                            strokeWidth={0.28}
                            strokeDasharray="1.4 1"
                            style={{ pointerEvents: "none" }}
                          />
                        )}
                      </g>
                    );
                  })}
                  {pending && cursor && (
                    <line
                      x1={pending.x}
                      y1={pending.y}
                      x2={cursor.x}
                      y2={cursor.y}
                      stroke="#ffffff"
                      strokeWidth={0.6}
                      strokeDasharray="2 1.4"
                      strokeLinecap="round"
                      style={{ pointerEvents: "none" }}
                    />
                  )}
                </svg>

                {/* ======== KONTROL GARIS TERPILIH (ala Canva) ======== */}
                {editMode &&
                  selectedLine &&
                  (() => {
                    const l = liveLine && liveLine.id === selectedLine.id ? liveLine : selectedLine;
                    const mx = (l.x1 + l.x2) / 2;
                    const my = (l.y1 + l.y2) / 2;
                    const pctX = (v: number) => `${(v / LINE_W) * 100}%`;
                    const pctY = (v: number) => `${(v / LINE_H) * 100}%`;
                    const tbBtn =
                      "flex h-8 w-8 items-center justify-center rounded-xl text-white transition hover:bg-white/15";
                    return (
                      <>
                        {/* Bulatan pegangan di kedua ujung garis */}
                        <div
                          role="button"
                          aria-label="Ujung garis 1"
                          onPointerDown={(e) => onLineHandleDown(e, l, "p1")}
                          className="absolute z-30 h-4 w-4 -translate-x-1/2 -translate-y-1/2 cursor-move touch-none rounded-full bg-white shadow-lg ring-2 ring-sky-500 transition hover:scale-125"
                          style={{ left: pctX(l.x1), top: pctY(l.y1) }}
                        />
                        <div
                          role="button"
                          aria-label="Ujung garis 2"
                          onPointerDown={(e) => onLineHandleDown(e, l, "p2")}
                          className="absolute z-30 h-4 w-4 -translate-x-1/2 -translate-y-1/2 cursor-move touch-none rounded-full bg-white shadow-lg ring-2 ring-sky-500 transition hover:scale-125"
                          style={{ left: pctX(l.x2), top: pctY(l.y2) }}
                        />

                        {/* Toolbar aksi mengambang (di atas garis) */}
                        <div
                          className="absolute z-30"
                          style={{ left: pctX(mx), top: pctY(my), transform: "translate(-50%, calc(-100% - 16px))" }}
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div className="flex items-center gap-1 rounded-2xl bg-forest-950/95 p-1.5 shadow-2xl ring-1 ring-white/25 backdrop-blur">
                            <button
                              type="button"
                              title="Duplikat garis"
                              onClick={() => {
                                const off = 2.5;
                                const nl: MapLine = {
                                  ...l,
                                  id: uid("line"),
                                  x1: clX(l.x1 + off),
                                  y1: clY(l.y1 + off),
                                  x2: clX(l.x2 + off),
                                  y2: clY(l.y2 + off),
                                };
                                commitLines([...content.mapLines, nl]);
                                setSelectedLineId(nl.id);
                              }}
                              className={tbBtn}
                            >
                              <Copy className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              title="Hapus garis"
                              onClick={() => {
                                commitLines(content.mapLines.filter((x) => x.id !== l.id));
                                setSelectedLineId(null);
                                setLinePopup(null);
                              }}
                              className={`${tbBtn} text-red-400 hover:bg-red-500/20`}
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                            <span className="mx-0.5 h-5 w-px bg-white/25" />
                            <div className="relative">
                              <button
                                type="button"
                                title="Warna Garis (Stroke Color)"
                                onClick={() => setLinePopup(linePopup === "color" ? null : "color")}
                                className={tbBtn}
                              >
                                <span
                                  className="h-4 w-4 rounded-full ring-2 ring-white/80"
                                  style={{ backgroundColor: l.color }}
                                />
                              </button>
                              {linePopup === "color" && (
                                <div className="absolute bottom-full left-1/2 z-40 mb-2 -translate-x-1/2 rounded-2xl bg-white p-3 shadow-2xl ring-1 ring-stone-200">
                                  <p className="mb-2 whitespace-nowrap text-[10px] font-bold uppercase tracking-wider text-stone-500">
                                    Warna Garis
                                  </p>
                                  <div className="flex items-center gap-1.5">
                                    {LINE_COLORS.map((c) => (
                                      <button
                                        key={c}
                                        type="button"
                                        aria-label={c}
                                        onClick={() => patchLine(l.id, { color: c })}
                                        className={`h-6 w-6 rounded-full ring-2 transition hover:scale-110 ${
                                          l.color === c ? "ring-sky-500" : "ring-black/10"
                                        }`}
                                        style={{ backgroundColor: c }}
                                      />
                                    ))}
                                    <input
                                      type="color"
                                      aria-label="Warna kustom"
                                      value={l.color}
                                      onChange={(e) => patchLine(l.id, { color: e.target.value })}
                                      className="h-7 w-8 cursor-pointer rounded-md border border-stone-200 bg-white p-0.5"
                                    />
                                  </div>
                                </div>
                              )}
                            </div>
                            <div className="relative">
                              <button
                                type="button"
                                title="Ketebalan Garis (Stroke Weight)"
                                onClick={() => setLinePopup(linePopup === "weight" ? null : "weight")}
                                className={tbBtn}
                              >
                                <span className="flex w-5 flex-col items-start gap-[3px]">
                                  <span className="h-[2px] w-2.5 rounded bg-white" />
                                  <span className="h-[2.5px] w-3.5 rounded bg-white" />
                                  <span className="h-[3px] w-5 rounded bg-white" />
                                </span>
                              </button>
                              {linePopup === "weight" && (
                                <div className="absolute bottom-full left-1/2 z-40 mb-2 w-44 -translate-x-1/2 rounded-2xl bg-white p-3 shadow-2xl ring-1 ring-stone-200">
                                  <p className="mb-2 flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-stone-500">
                                    Ketebalan{" "}
                                    <span className="text-forest-900">{l.width.toFixed(1)}</span>
                                  </p>
                                  <input
                                    type="range"
                                    min={0.2}
                                    max={3}
                                    step={0.1}
                                    value={l.width}
                                    onChange={(e) => patchLine(l.id, { width: parseFloat(e.target.value) })}
                                    aria-label="Ketebalan garis"
                                    className="w-full accent-green-600"
                                  />
                                </div>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Kontrol transform (di bawah garis) */}
                        <div
                          className="absolute z-30"
                          style={{ left: pctX(mx), top: pctY(my), transform: "translate(-50%, 18px)" }}
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              title="Putar garis (seret)"
                              aria-label="Putar garis"
                              onPointerDown={(e) => onLineHandleDown(e, l, "rotate")}
                              className="flex h-8 w-8 cursor-grab touch-none items-center justify-center rounded-full bg-white/95 text-forest-900 shadow-xl ring-1 ring-stone-200 transition hover:bg-sky-50 active:cursor-grabbing"
                            >
                              <RotateCw className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              title="Pindahkan garis (seret)"
                              aria-label="Pindahkan garis"
                              onPointerDown={(e) => onLineHandleDown(e, l, "move")}
                              className="flex h-8 w-8 cursor-grab touch-none items-center justify-center rounded-full bg-white/95 text-forest-900 shadow-xl ring-1 ring-stone-200 transition hover:bg-sky-50 active:cursor-grabbing"
                            >
                              <Move className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      </>
                    );
                  })()}

                {/* ======== PIN (menempel pada koordinat peta) ======== */}
                {suppliers.map((s) => {
                  const pos = livePos[s.id] ?? { x: s.x, y: s.y };
                  return (
                    <button
                      key={s.id}
                      type="button"
                      aria-label={`Supplier ${s.name}`}
                      onPointerDown={(e) => onPinPointerDown(e, s)}
                      onPointerMove={(e) => onPinPointerMove(e, s)}
                      onPointerUp={() => onPinPointerUp(s)}
                      onClick={(e) => e.stopPropagation()}
                      className={`group/pin absolute z-20 -translate-x-1/2 -translate-y-full touch-none select-none ${
                        editMode ? "cursor-grab active:cursor-grabbing" : "cursor-pointer"
                      }`}
                      style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
                    >
                      <span
                        aria-hidden
                        className="absolute -bottom-1 left-1/2 h-6 w-6 -translate-x-1/2 translate-y-2 rounded-full bg-red-500/45 animate-ping-slow"
                      />
                      <span className="relative flex flex-col items-center transition-transform duration-200 group-hover/pin:-translate-y-1">
                        <span className="flex h-6 w-6 rotate-45 items-center justify-center rounded-full rounded-br-none bg-gradient-to-br from-orange-500 to-red-600 shadow-md shadow-red-950/40 ring-[1.5px] ring-white sm:h-7 sm:w-7">
                          <Carrot className="h-3 w-3 -rotate-45 text-white" />
                        </span>
                        <span className="mt-0.5 h-1 w-2 rounded-full bg-black/35 blur-[1px]" />
                      </span>
                      <span className="pointer-events-none absolute bottom-full left-1/2 mb-1 -translate-x-1/2 whitespace-nowrap rounded-full bg-forest-950/90 px-2.5 py-1 text-[10px] font-bold text-white opacity-0 shadow-xl backdrop-blur transition-all duration-200 group-hover/pin:-translate-y-0.5 group-hover/pin:opacity-100">
                        {s.name}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* grid halus ala peta digital */}
              <div
                aria-hidden
                className="pointer-events-none absolute inset-0 z-10 bg-[linear-gradient(to_right,rgba(255,255,255,0.07)_1px,transparent_1px),linear-gradient(to_bottom,rgba(255,255,255,0.07)_1px,transparent_1px)] bg-[size:52px_52px]"
              />

              {/* label peta */}
              <div className="pointer-events-none absolute left-3 top-3 z-30 flex items-center gap-2 rounded-full bg-forest-950/75 px-3.5 py-2 text-[10px] font-bold uppercase tracking-[0.14em] text-white shadow-lg backdrop-blur sm:left-4 sm:top-4">
                <MapPinned className="h-4 w-4 text-amber-400" />
                Peta Dusun Kajor
              </div>

              {/* kontrol zoom */}
              <div className="absolute right-3 top-1/2 z-30 flex -translate-y-1/2 flex-col items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => applyZoom(zoom + 0.5)}
                  disabled={zoom >= MAX_ZOOM}
                  title="Perbesar"
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-white/95 text-forest-900 shadow-xl ring-1 ring-stone-200 transition hover:bg-green-50 disabled:opacity-40"
                >
                  <ZoomIn className="h-4 w-4" />
                </button>
                <span className="rounded-full bg-forest-950/75 px-2 py-1 text-[10px] font-bold text-white backdrop-blur">
                  {Math.round(zoom * 100)}%
                </span>
                <button
                  type="button"
                  onClick={() => applyZoom(zoom - 0.5)}
                  disabled={zoom <= MIN_ZOOM}
                  title="Perkecil"
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-white/95 text-forest-900 shadow-xl ring-1 ring-stone-200 transition hover:bg-green-50 disabled:opacity-40"
                >
                  <ZoomOut className="h-4 w-4" />
                </button>
                {zoom > MIN_ZOOM && (
                  <button
                    type="button"
                    onClick={() => applyZoom(MIN_ZOOM)}
                    title="Kembali ke ukuran awal"
                    className="flex h-9 w-9 items-center justify-center rounded-full bg-white/95 text-forest-900 shadow-xl ring-1 ring-stone-200 transition hover:bg-green-50"
                  >
                    <Shrink className="h-4 w-4" />
                  </button>
                )}
              </div>

              {/* tombol ganti foto peta (khusus mode edit) */}
              {editMode && (
                <div
                  className="absolute right-3 top-3 z-50 flex items-center gap-1.5"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    type="button"
                    onClick={() => mapInputRef.current?.click()}
                    className="flex items-center gap-1.5 rounded-full bg-gradient-to-r from-green-500 to-emerald-700 px-3.5 py-2 text-[11px] font-bold text-white shadow-xl ring-2 ring-white/50 transition hover:scale-105"
                  >
                    <Upload className="h-3.5 w-3.5" />
                    {mapBusy ? "Memproses..." : "Ganti Foto Peta"}
                  </button>
                  <button
                    type="button"
                    onClick={useMapUrl}
                    title="Pakai URL gambar"
                    aria-label="Pakai URL gambar peta"
                    className="flex h-9 w-9 items-center justify-center rounded-full bg-white/95 text-forest-900 shadow-xl ring-1 ring-stone-200 transition hover:bg-green-50"
                  >
                    <Link2 className="h-4 w-4" />
                  </button>
                  <input
                    ref={mapInputRef}
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    className="hidden"
                    onChange={(e) => {
                      void pickMapFile(e.target.files?.[0]);
                      e.target.value = "";
                    }}
                  />
                </div>
              )}

              {/* scrollbar kustom (atas-bawah & kanan-kiri) saat diperbesar */}
              {zoom > 1 && viewSize.w > 0 && (
                <>
                  <div className="absolute bottom-2 left-12 right-12 z-40 h-2.5 rounded-full bg-black/40 ring-1 ring-white/20 backdrop-blur-sm">
                    <div
                      role="scrollbar"
                      aria-label="Geser kiri-kanan"
                      onPointerDown={(e) => onSbDown(e, "x")}
                      onPointerMove={onSbMove}
                      onPointerUp={onSbUp}
                      onPointerCancel={onSbUp}
                      className="absolute top-1/2 h-full -translate-y-1/2 cursor-grab touch-none rounded-full bg-gradient-to-r from-amber-300 to-amber-500 shadow active:cursor-grabbing"
                      style={{
                        width: `${Math.max(14, (1 / zoom) * 100)}%`,
                        left: `${sbNormX * (100 - Math.max(14, (1 / zoom) * 100))}%`,
                      }}
                    />
                  </div>
                  <div className="absolute bottom-12 right-2 top-14 z-40 w-2.5 rounded-full bg-black/40 ring-1 ring-white/20 backdrop-blur-sm">
                    <div
                      role="scrollbar"
                      aria-label="Geser atas-bawah"
                      onPointerDown={(e) => onSbDown(e, "y")}
                      onPointerMove={onSbMove}
                      onPointerUp={onSbUp}
                      onPointerCancel={onSbUp}
                      className="absolute left-1/2 w-full -translate-x-1/2 cursor-grab touch-none rounded-full bg-gradient-to-b from-amber-300 to-amber-500 shadow active:cursor-grabbing"
                      style={{
                        height: `${Math.max(14, (1 / zoom) * 100)}%`,
                        top: `${sbNormY * (100 - Math.max(14, (1 / zoom) * 100))}%`,
                      }}
                    />
                  </div>
                </>
              )}

              {/* Sidebar Properties and Styling untuk garis (khusus mode edit) */}
              {editMode &&
                selectedLine &&
                (() => {
                  const l = liveLine && liveLine.id === selectedLine.id ? liveLine : selectedLine;
                  return (
                    <div
                      className="absolute left-2 top-16 z-40 w-44 rounded-2xl bg-white/95 p-3.5 shadow-2xl ring-1 ring-stone-200 backdrop-blur sm:left-3 sm:w-56"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <p className="font-display text-xs font-extrabold text-forest-900">
                        Properties and Styling
                      </p>
                      <p className="mt-0.5 text-[10px] font-medium text-stone-400">Garis lurus terpilih</p>

                      <div className="mt-3">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-stone-500">
                          Warna Garis (Stroke Color)
                        </p>
                        <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                          {LINE_COLORS.map((c) => (
                            <button
                              key={c}
                              type="button"
                              aria-label={c}
                              onClick={() => patchLine(l.id, { color: c })}
                              className={`h-6 w-6 rounded-full ring-2 transition hover:scale-110 ${
                                l.color === c ? "ring-sky-500" : "ring-black/10"
                              }`}
                              style={{ backgroundColor: c }}
                            />
                          ))}
                          <input
                            type="color"
                            aria-label="Warna kustom"
                            value={l.color}
                            onChange={(e) => patchLine(l.id, { color: e.target.value })}
                            className="h-7 w-8 cursor-pointer rounded-md border border-stone-200 bg-white p-0.5"
                          />
                        </div>
                      </div>

                      <div className="mt-3">
                        <p className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-stone-500">
                          Ketebalan Garis (Stroke Weight)
                          <span className="text-forest-900">{l.width.toFixed(1)}</span>
                        </p>
                        <input
                          type="range"
                          min={0.2}
                          max={3}
                          step={0.1}
                          value={l.width}
                          onChange={(e) => patchLine(l.id, { width: parseFloat(e.target.value) })}
                          aria-label="Ketebalan garis"
                          className="mt-1.5 w-full accent-green-600"
                        />
                      </div>
                    </div>
                  );
                })()}

              {/* jumlah supplier */}
              <div className="pointer-events-none absolute bottom-3 left-3 z-30 flex items-center gap-2 rounded-full bg-forest-950/75 px-3.5 py-2 text-[10px] font-semibold text-white/90 shadow-lg backdrop-blur sm:bottom-4 sm:left-4 sm:text-xs">
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-gradient-to-br from-orange-500 to-red-600">
                  <Carrot className="h-3 w-3 text-white" />
                </span>
                {suppliers.length} Supplier Sayur Aktif
              </div>

              {/* petunjuk mode tambah */}
              {addMode && (
                <div className="pointer-events-none absolute inset-x-0 top-4 z-30 flex justify-center px-4">
                  <div className="flex animate-bounce-soft items-center gap-2 rounded-full bg-amber-400 px-4 py-2.5 text-xs font-bold text-amber-950 shadow-2xl">
                    <MousePointerClick className="h-4 w-4" />
                    Klik di mana saja pada peta untuk menaruh pin supplier baru
                  </div>
                </div>
              )}

              {/* petunjuk mode gambar garis */}
              {drawLine && (
                <div className="pointer-events-none absolute inset-x-0 top-4 z-30 flex justify-center px-4">
                  <div className="flex animate-bounce-soft items-center gap-2 rounded-full bg-amber-400 px-4 py-2.5 text-xs font-bold text-amber-950 shadow-2xl">
                    <PenLine className="h-4 w-4" />
                    {pending
                      ? "Gerakkan kursor, lalu klik lagi untuk mengakhiri garis"
                      : "Klik titik awal garis pada peta"}
                  </div>
                </div>
              )}
            </div>

            <p className="mt-3 text-center text-[11px] font-medium text-white/50">
              Tips: gunakan tombol +/− di sisi peta atau klik dua kali untuk memperbesar, seret peta untuk menggeser tampilan.
            </p>
          </div>

          {/* ======== Daftar supplier ======== */}
          <div className="flex flex-col gap-3 lg:sticky lg:top-24 lg:max-h-[82vh] lg:overflow-y-auto lg:pr-1.5">
            {suppliers.map((s, i) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setSelectedId(s.id)}
                className={`group flex items-center gap-3 rounded-2xl bg-white/95 p-3 text-left shadow-lg ring-1 ring-white/40 backdrop-blur transition hover:-translate-y-0.5 hover:shadow-xl ${
                  selectedId === s.id ? "ring-2 ring-amber-400" : ""
                }`}
              >
                <img
                  src={s.photo}
                  alt={s.name}
                  className="h-14 w-14 shrink-0 rounded-xl object-cover ring-2 ring-green-100"
                />
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-2 text-sm font-bold text-forest-900">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-orange-500 to-red-600 text-[10px] font-extrabold text-white">
                      {i + 1}
                    </span>
                    <span className="truncate">{s.name}</span>
                  </span>
                  <span className="mt-0.5 block truncate pl-7 text-xs text-stone-500">
                    {s.vegetables}
                  </span>
                </span>
                {editMode ? (
                  <span
                    role="button"
                    tabIndex={0}
                    title="Edit profil"
                    onClick={(e) => {
                      e.stopPropagation();
                      setDraft(s);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.stopPropagation();
                        setDraft(s);
                      }
                    }}
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-amber-100 text-amber-700 transition hover:bg-amber-200"
                  >
                    <Pencil className="h-4 w-4" />
                  </span>
                ) : (
                  <MapPin className="h-4 w-4 shrink-0 text-green-600 transition group-hover:animate-bounce-soft" />
                )}
              </button>
            ))}

            {suppliers.length === 0 && (
              <div className="rounded-2xl border border-dashed border-white/30 bg-white/5 p-5 text-center text-sm text-white/70">
                Belum ada supplier di peta.
                {editMode ? ' Klik "Tambah Supplier" untuk menambahkan.' : ""}
              </div>
            )}

            <div className="rounded-2xl bg-gradient-to-br from-amber-400 to-orange-500 p-4 text-amber-950 shadow-xl">
              <div className="flex items-start gap-3">
                <Store className="mt-0.5 h-5 w-5 shrink-0" />
                <p className="text-xs font-medium leading-relaxed">
                  <span className="font-extrabold">Belanja sayur langsung dari warga!</span>{" "}
                  Klik pin pada peta atau kartu supplier untuk melihat jenis sayur, alamat,
                  dan kontak WhatsApp-nya.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ======== Modal LIHAT profil ======== */}
      <AnimatePresence>
        {selected && !draft && (
          <div className="fixed inset-0 z-[70] flex items-end justify-center sm:items-center sm:p-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-forest-950/70 backdrop-blur-sm"
              onClick={() => setSelectedId(null)}
            />
            <motion.div
              initial={{ opacity: 0, y: 70, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 50, scale: 0.96 }}
              transition={{ type: "spring", damping: 27, stiffness: 320 }}
              className="relative z-10 max-h-[92vh] w-full max-w-md overflow-y-auto rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl"
            >
              <div className="relative h-48 sm:h-52">
                <img src={selected.photo} alt={selected.name} className="h-full w-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />
                <button
                  type="button"
                  onClick={() => setSelectedId(null)}
                  className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-black/40 text-white backdrop-blur transition hover:bg-black/60"
                  aria-label="Tutup"
                >
                  <X className="h-4 w-4" />
                </button>
                <div className="absolute bottom-3 left-4 right-4">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-orange-500 to-red-600 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-white shadow">
                    <Store className="h-3 w-3" />
                    Supplier Sayur
                  </span>
                  <h3 className="mt-1.5 font-display text-2xl font-extrabold text-white text-shadow">
                    {selected.name}
                  </h3>
                </div>
              </div>

              <div className="space-y-4 p-5">
                <div>
                  <p className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-stone-500">
                    <Carrot className="h-3.5 w-3.5 text-green-600" />
                    Sayur yang Dijual
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {selected.vegetables.split(",").map((v) => (
                      <span
                        key={v}
                        className="rounded-full bg-gradient-to-r from-green-100 to-lime-100 px-3 py-1 text-xs font-semibold text-green-800 ring-1 ring-green-300/60"
                      >
                        {v.trim()}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex items-start gap-3 rounded-2xl bg-stone-50 p-3.5 ring-1 ring-stone-200/70">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-red-500" />
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-widest text-stone-400">Alamat</p>
                    <p className="text-sm font-medium text-stone-700">{selected.address}</p>
                  </div>
                </div>

                <div className="flex items-start gap-3 rounded-2xl bg-stone-50 p-3.5 ring-1 ring-stone-200/70">
                  <Phone className="mt-0.5 h-4 w-4 shrink-0 text-green-600" />
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-widest text-stone-400">Kontak / WhatsApp</p>
                    <p className="text-sm font-medium text-stone-700">{selected.phone}</p>
                  </div>
                </div>

                <a
                  href={waLinkFor(
                    selected.phone,
                    `Halo ${selected.name}, saya wisatawan di Tanggulangsi Camping Ground. Saya ingin memesan sayur segar.`
                  )}
                  target="_blank"
                  rel="noreferrer"
                  className="flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-green-500 to-emerald-700 px-5 py-3.5 text-sm font-bold text-white shadow-lg shadow-green-900/25 transition hover:scale-[1.02] hover:shadow-xl"
                >
                  <MessageCircle className="h-4 w-4" />
                  Hubungi via WhatsApp
                </a>

                {editMode && (
                  <button
                    type="button"
                    onClick={() => setDraft(selected)}
                    className="flex w-full items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-amber-400 bg-amber-50 px-5 py-3 text-sm font-bold text-amber-800 transition hover:bg-amber-100"
                  >
                    <Pencil className="h-4 w-4" />
                    Edit Profil Supplier
                  </button>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ======== Modal EDIT profil ======== */}
      <AnimatePresence>
        {draft && (
          <div className="fixed inset-0 z-[80] flex items-end justify-center sm:items-center sm:p-6">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-forest-950/75 backdrop-blur-sm"
              onClick={() => setDraft(null)}
            />
            <motion.div
              initial={{ opacity: 0, y: 70, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 50, scale: 0.96 }}
              transition={{ type: "spring", damping: 27, stiffness: 320 }}
              className="relative z-10 max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl"
            >
              <div className="flex items-center justify-between gap-3 bg-gradient-to-r from-green-700 via-emerald-700 to-forest-800 px-5 py-4">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/15 text-white">
                    <Pencil className="h-4 w-4" />
                  </span>
                  <div>
                    <h3 className="font-display text-base font-extrabold text-white">Edit Profil Supplier</h3>
                    <p className="text-[11px] text-white/70">Ubah data lalu klik Simpan</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setDraft(null)}
                  className="flex h-9 w-9 items-center justify-center rounded-full bg-white/15 text-white transition hover:bg-white/25"
                  aria-label="Tutup"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="space-y-4 p-5">
                <div>
                  <p className="mb-1.5 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-stone-500">
                    <Store className="h-3.5 w-3.5 text-green-600" />
                    Foto Rumah / Lapak
                  </p>
                  <EditableImage
                    src={draft.photo}
                    onChange={(v) => setDraft({ ...draft, photo: v })}
                    wrapperClassName="h-40 w-full overflow-hidden rounded-2xl ring-1 ring-stone-200"
                    className="h-full w-full object-cover"
                    alt="Foto rumah supplier"
                    label="Ganti Foto"
                  />
                </div>

                <Field label="Nama Pemilik" icon={Pencil}>
                  <input
                    className={inputCls}
                    value={draft.name}
                    onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                    placeholder="Contoh: Ibu Painem"
                  />
                </Field>

                <Field label="Jenis Sayur (pisahkan dengan koma)" icon={Carrot}>
                  <input
                    className={inputCls}
                    value={draft.vegetables}
                    onChange={(e) => setDraft({ ...draft, vegetables: e.target.value })}
                    placeholder="Contoh: Kubis, Wortel, Kentang"
                  />
                </Field>

                <Field label="Lokasi Pas / Alamat Detail" icon={MapPin}>
                  <textarea
                    className={`${inputCls} min-h-[72px] resize-y`}
                    value={draft.address}
                    onChange={(e) => setDraft({ ...draft, address: e.target.value })}
                    placeholder="Contoh: RT 03 / RW 05, Dusun Kajor"
                  />
                </Field>

                <Field label="Kontak (Nomor HP / WA)" icon={Phone}>
                  <input
                    className={inputCls}
                    value={draft.phone}
                    onChange={(e) => setDraft({ ...draft, phone: e.target.value })}
                    placeholder="Contoh: 0812-3456-7890"
                  />
                </Field>

                <p className="rounded-xl bg-green-50 px-3.5 py-2.5 text-[11px] font-medium leading-relaxed text-green-800 ring-1 ring-green-200">
                  Posisi pin: {draft.x.toFixed(1)}% · {draft.y.toFixed(1)}% — tutup jendela ini lalu
                  seret pin di peta untuk memindahkan lokasinya.
                </p>

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={deleteDraft}
                    className="flex items-center gap-1.5 rounded-full border border-red-200 bg-red-50 px-4 py-2.5 text-xs font-bold text-red-600 transition hover:bg-red-100"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Hapus
                  </button>
                  <div className="flex-1" />
                  <button
                    type="button"
                    onClick={() => setDraft(null)}
                    className="rounded-full px-4 py-2.5 text-xs font-bold text-stone-500 transition hover:bg-stone-100"
                  >
                    Batal
                  </button>
                  <button
                    type="button"
                    onClick={saveDraft}
                    className="flex items-center gap-1.5 rounded-full bg-gradient-to-r from-green-500 to-emerald-700 px-5 py-2.5 text-xs font-bold text-white shadow-lg shadow-green-900/25 transition hover:scale-105"
                  >
                    <Save className="h-3.5 w-3.5" />
                    Simpan
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
}
