import { createContext, useContext, useEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import { ADMIN_PASSWORD, defaultContent, KNOWN_SECTIONS } from "./types";
import type { SiteContent } from "./types";
import { cloudLoad, cloudSave } from "./cloud";

/**
 * Sumber kebenaran konten = DATABASE CLOUD (MantleDB).
 * Tidak ada lagi localStorage untuk data — setiap pengunjung (device apa pun)
 * memuat konten terbaru dari cloud; setiap edit Admin otomatis terkirim ke cloud.
 */

interface SiteCtx {
  content: SiteContent;
  update: (patch: Partial<SiteContent>) => void;
  editMode: boolean;
  setEditMode: (v: boolean | ((p: boolean) => boolean)) => void;
  /** true jika admin sudah memasukkan password (sesi berjalan saja) */
  adminUnlocked: boolean;
  unlock: (password: string) => boolean;
  lock: () => void;
  resetContent: () => void;
  /** false saat sinkronisasi ke cloud sedang berjalan */
  saved: boolean;
  /** bertambah setiap konten BERHASIL tersimpan di cloud */
  saveTick: number;
  /** pesan toast global */
  notice: string | null;
  notify: (msg: string) => void;
  /** status koneksi cloud */
  cloudStatus: "loading" | "online" | "offline";
}

const SiteContext = createContext<SiteCtx | null>(null);

/** Pastikan semua seksi (termasuk yang baru) ada di daftar urutan tata letak */
function normalizeOrder(content: SiteContent): SiteContent {
  const order = (content.sectionOrder ?? []).filter((k) => KNOWN_SECTIONS.includes(k));
  for (const k of KNOWN_SECTIONS) {
    if (!order.includes(k)) {
      const target = KNOWN_SECTIONS.indexOf(k);
      let pos = order.length;
      for (let i = 0; i < order.length; i++) {
        if (KNOWN_SECTIONS.indexOf(order[i]) > target) {
          pos = i;
          break;
        }
      }
      order.splice(pos, 0, k);
    }
  }
  return { ...content, sectionOrder: order };
}

export function SiteProvider({ children }: { children: ReactNode }) {
  const [content, setContent] = useState<SiteContent>(defaultContent);
  const [editMode, setEditMode] = useState(false);
  const [adminUnlocked, setAdminUnlocked] = useState(false);
  const [saved, setSaved] = useState(true);
  const [saveTick, setSaveTick] = useState(0);
  const [notice, setNotice] = useState<string | null>(null);
  const [cloudStatus, setCloudStatus] = useState<"loading" | "online" | "offline">("loading");

  const noticeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const saveTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const retryTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const dirtyRef = useRef(false); // true = ada perubahan lokal yang belum terkirim ke cloud
  const contentRef = useRef(content);
  contentRef.current = content;

  const notify = (msg: string) => {
    setNotice(msg);
    if (noticeTimer.current) clearTimeout(noticeTimer.current);
    noticeTimer.current = setTimeout(() => setNotice(null), 3000);
  };

  /* ================= 1. LOAD: ambil konten terbaru dari cloud ================= */
  useEffect(() => {
    let cancelled = false;
    cloudLoad()
      .then((data) => {
        if (cancelled) return;
        setCloudStatus("online");
        if (data) {
          // cloud punya data → timpa default (tanpa menandai "kotor")
          setContent(normalizeOrder({ ...defaultContent, ...data }));
        }
        // jika cloud kosong → pakai defaultContent; nanti tersimpan saat admin pertama kali mengedit
      })
      .catch(() => {
        if (cancelled) return;
        setCloudStatus("offline");
        notify("Cloud tidak terjangkau — menampilkan konten bawaan");
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ================= 2. SAVE: kirim ke cloud setiap admin mengedit ================= */
  const pushToCloud = async (attempt: number) => {
    const res = await cloudSave(contentRef.current);
    if (res.ok) {
      dirtyRef.current = false;
      setSaved(true);
      setSaveTick((t) => t + 1);
      setCloudStatus("online");
      return;
    }
    if (attempt === 0) {
      // coba lagi sekali setelah 6 detik
      retryTimer.current = setTimeout(() => void pushToCloud(1), 6000);
      return;
    }
    setSaved(true);
    setCloudStatus("offline");
    notify(res.reason ? `Gagal sinkron: ${res.reason}` : "Gagal sinkron ke cloud");
    // perubahan tetap dianggap "kotor" → edit berikutnya akan mencoba mengirim lagi
  };

  useEffect(() => {
    if (!dirtyRef.current) return; // hanya simpan jika benar-benar ada editan
    if (saveTimer.current) clearTimeout(saveTimer.current);
    setSaved(false);
    saveTimer.current = setTimeout(() => {
      void pushToCloud(0);
    }, 700);
    return () => {
      if (saveTimer.current) clearTimeout(saveTimer.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [content]);

  const value = useMemo<SiteCtx>(
    () => ({
      content,
      update: (patch) => {
        dirtyRef.current = true;
        setContent((p) => ({ ...p, ...patch }));
      },
      editMode,
      setEditMode,
      adminUnlocked,
      unlock: (password) => {
        if (password === ADMIN_PASSWORD) {
          setAdminUnlocked(true);
          setEditMode(true);
          notify("Berhasil masuk sebagai Admin — mode edit aktif");
          return true;
        }
        return false;
      },
      lock: () => {
        setAdminUnlocked(false);
        setEditMode(false);
        notify("Keluar dari mode admin");
      },
      resetContent: () => {
        dirtyRef.current = true; // ikut terkirim ke cloud
        setContent(defaultContent);
      },
      saved,
      saveTick,
      notice,
      notify,
      cloudStatus,
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [content, editMode, adminUnlocked, saved, saveTick, notice, cloudStatus]
  );

  return <SiteContext.Provider value={value}>{children}</SiteContext.Provider>;
}

export function useSite(): SiteCtx {
  const ctx = useContext(SiteContext);
  if (!ctx) throw new Error("useSite harus dipakai di dalam SiteProvider");
  return ctx;
}
