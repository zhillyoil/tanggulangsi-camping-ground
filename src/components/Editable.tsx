import { useRef, useState } from "react";
import type { ElementType, JSX } from "react";
import { Camera, Link2, Upload } from "lucide-react";
import { useSite } from "../lib/SiteContext";
import { cloudUploadImage } from "../lib/cloud";
import { fileToDataUrl } from "../lib/image";

/* ================= EditableText ================= */

interface EditableTextProps {
  value: string;
  onChange: (v: string) => void;
  as?: ElementType;
  className?: string;
  multiline?: boolean;
}

export function EditableText({
  value,
  onChange,
  as = "span",
  className = "",
  multiline = false,
}: EditableTextProps): JSX.Element {
  const { editMode } = useSite();
  const Tag = as;

  if (!editMode) return <Tag className={className}>{value}</Tag>;

  return (
    <Tag
      key={value}
      contentEditable
      suppressContentEditableWarning
      spellCheck={false}
      className={`editable-text ${className}`}
      onBlur={(e: React.FocusEvent<HTMLElement>) => {
        const next = (e.currentTarget.textContent ?? "").trim();
        if (next && next !== value) {
          onChange(next);
        } else {
          e.currentTarget.textContent = value;
        }
      }}
      onKeyDown={(e: React.KeyboardEvent<HTMLElement>) => {
        if (!multiline && e.key === "Enter") {
          e.preventDefault();
          e.currentTarget.blur();
        }
        if (e.key === "Escape") {
          e.currentTarget.textContent = value;
          e.currentTarget.blur();
        }
      }}
    >
      {value}
    </Tag>
  );
}

/* ================= EditableImage ================= */

interface EditableImageProps {
  src: string;
  onChange: (v: string) => void;
  alt?: string;
  /** kelas untuk elemen <img> */
  className?: string;
  /** kelas untuk wrapper saat mode edit */
  wrapperClassName?: string;
  label?: string;
}

export function EditableImage({
  src,
  onChange,
  alt = "",
  className = "",
  wrapperClassName = "",
  label = "Ganti Foto",
}: EditableImageProps): JSX.Element {
  const { editMode, notify } = useSite();
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);

  if (!editMode) {
    return <img src={src} alt={alt} className={className} loading="lazy" />;
  }

  const pick = async (f?: File | null) => {
    if (!f) return;
    setBusy(true);
    // 1) Utamakan unggah ke cloud storage → yang tersimpan di database hanyalah URL publik
    try {
      const url = await cloudUploadImage(f);
      onChange(url);
      notify("Gambar berhasil diunggah ke cloud");
      setBusy(false);
      return;
    } catch {
      /* lanjut ke fallback lokal */
    }
    // 2) Fallback: kompres kuat dan simpan sementara sebagai dataURL (hanya perangkat ini)
    try {
      const dataUrl = await fileToDataUrl(f, 900, 0.72);
      onChange(dataUrl);
      notify("Upload cloud gagal — gambar tersimpan sementara di perangkat ini");
    } catch {
      window.alert("Gambar tidak bisa diproses. Coba file lain ya.");
    } finally {
      setBusy(false);
    }
  };

  const useUrl = () => {
    const u = window.prompt("Tempel URL gambar di sini:", src.startsWith("data:") ? "" : src);
    if (u && u.trim()) onChange(u.trim());
  };

  return (
    <div className={`group/ei relative ${wrapperClassName}`}>
      <img src={src} alt={alt} className={className} />
      <div className="pointer-events-none absolute right-2 top-2 z-20 flex items-center gap-1 rounded-full bg-amber-400 px-2 py-1 text-[10px] font-bold uppercase tracking-wide text-amber-950 shadow-md">
        <Camera className="h-3 w-3" />
        Foto
      </div>
      <div className="absolute inset-0 z-10 flex items-center justify-center gap-2 bg-forest-950/50 opacity-0 backdrop-blur-[2px] transition-opacity duration-200 group-hover/ei:opacity-100">
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            inputRef.current?.click();
          }}
          className="flex items-center gap-1.5 rounded-full bg-gradient-to-r from-green-500 to-emerald-600 px-3 py-1.5 text-xs font-semibold text-white shadow-lg transition hover:scale-105"
        >
          <Upload className="h-3.5 w-3.5" />
          {busy ? "Mengunggah..." : label}
        </button>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            useUrl();
          }}
          className="flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1.5 text-xs font-semibold text-forest-900 shadow-lg transition hover:scale-105"
        >
          <Link2 className="h-3.5 w-3.5" />
          URL
        </button>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          void pick(e.target.files?.[0]);
          e.target.value = "";
        }}
      />
    </div>
  );
}
