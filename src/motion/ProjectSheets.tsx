"use client";
import { useEffect, useRef, useState } from "react";
import {
  Check,
  Code2,
  Download,
  Film,
  FolderOpen,
  ImageIcon,
  LoaderCircle,
  Plus,
  Trash2,
} from "lucide-react";
import { Sheet } from "./Sheet";
import { captureFilm } from "./capture";
import { CAST, totalTime, timecode, download, type MotionFilm } from "./model";
import type { MotionWorld } from "./world";
export type SavedMotion = { id: number; film: MotionFilm; date: string };
export function ExportSheet({
  film,
  time,
  world,
  close,
}: {
  film: MotionFilm;
  time: number;
  world: MotionWorld | null;
  close: () => void;
}) {
  const [type, setType] = useState<"video" | "json" | "png">("video"),
    [busy, setBusy] = useState(false),
    [progress, setProgress] = useState(0),
    [error, fail] = useState(""),
    [result, setResult] = useState<Blob | null>(null);
  const controller = useRef<AbortController | null>(null);
  useEffect(() => () => controller.current?.abort(), []);
  const go = async () => {
    if (busy) {
      controller.current?.abort();
      return;
    }
    if (type === "json") {
      download(JSON.stringify(film, null, 2), film.title + ".motion.json");
      return;
    }
    if (result) {
      download(
        result,
        film.title + (result.type.includes("mp4") ? ".mp4" : ".webm"),
      );
      return;
    }
    fail("");
    setBusy(true);
    try {
      if (type === "png") {
        if (!world) throw Error("ارجع إلى المسرح لحفظ الإطار الحالي.");
        const file = await world.snapshot();
        download(
          file,
          film.title + "-" + timecode(time).replaceAll(":", "-") + ".png",
        );
      } else {
        controller.current = new AbortController();
        const file = await captureFilm(
          film,
          setProgress,
          controller.current.signal,
        );
        setResult(file);
        download(
          file,
          film.title + (file.type.includes("mp4") ? ".mp4" : ".webm"),
        );
      }
    } catch (e) {
      fail(e instanceof Error ? e.message : "تعذّر التصدير.");
    } finally {
      setBusy(false);
    }
  };
  return (
    <Sheet
      title="تصدير المشهد"
      label="RENDER / EXPORT"
      close={() => {
        controller.current?.abort();
        close();
      }}
    >
      <div className="m-export-cover">
        <img src={`/motion/previews/portrait-${film.actor}.webp`} alt="" />
        <div>
          <small>RAKAN MOTION ORIGINAL</small>
          <strong>{film.title}</strong>
          <span>
            {CAST[film.actor].name} · {film.segments.length} مقاطع أداء
          </span>
        </div>
      </div>
      <div className="m-export-types">
        {(
          [
            ["video", "فيديو", Film],
            ["png", "إطار PNG", ImageIcon],
            ["json", "سيناريو", Code2],
          ] as const
        ).map(([id, label, Icon]) => (
          <button
            key={id}
            disabled={busy}
            className={type === id ? "active" : ""}
            onClick={() => {
              setType(id);
              setResult(null);
              fail("");
            }}
          >
            <Icon size={18} />
            {label}
          </button>
        ))}
      </div>
      <div className="m-export-facts">
        <span>
          الدقة<b>1280 × 800</b>
        </span>
        <span>
          التوقيت<b>30 FPS</b>
        </span>
        <span>
          المدة<b>{totalTime(film).toFixed(1)}s</b>
        </span>
      </div>
      <p className="m-sheet-help">
        {type === "video"
          ? "يُبنى الفيديو إطارًا بإطار مع الصوت، دون إسقاط حركة إذا تباطأ الجهاز. قد يستغرق التصيير أطول من مدة المشهد. تُستخدم كاميرا المشروع دون أدوات التحرير."
          : type === "png"
            ? "الإطار الحالي من المجسّمات ثلاثية الأبعاد، دون واجهة الاستوديو."
            : "ملف مستقل يمكن تحريره وإعادته إلى استوديو الحركة. لا يغيّر مشاريع الإصدار السابق."}
      </p>
      {busy && (
        <div className="m-progress">
          <i style={{ width: progress + "%" }} />
        </div>
      )}
      {error && (
        <p role="alert" className="m-error">
          {error}
        </p>
      )}
      {result && (
        <p className="m-success">
          <Check size={15} />
          الفيديو جاهز · {(result.size / 1048576).toFixed(1)} MB
        </p>
      )}
      <button className="m-button primary full" onClick={() => void go()}>
        {busy ? (
          <LoaderCircle size={16} className="m-spin" />
        ) : (
          <Download size={16} />
        )}{" "}
        {busy
          ? `تصدير ${progress}% · إلغاء`
          : result
            ? "تنزيل الفيديو مجددًا"
            : type === "video"
              ? "بدء تصدير الفيديو"
              : type === "png"
                ? "حفظ الإطار"
                : "تنزيل السيناريو"}
      </button>
    </Sheet>
  );
}
export function ProjectSheet({
  openProject,
  newProject,
  close,
}: {
  openProject: (p: SavedMotion) => void;
  newProject: () => void;
  close: () => void;
}) {
  const [projects, set] = useState<SavedMotion[] | null>(null),
    [error, fail] = useState(""),
    [confirm, setConfirm] = useState<number | null>(null);
  const load = async () => {
    fail("");
    try {
      const r = await fetch("/api/motion", { cache: "no-store" });
      if (!r.ok) throw Error();
      set((await r.json()).projects);
    } catch {
      fail("تعذّر الوصول إلى المشاريع المحفوظة.");
    }
  };
  useEffect(() => {
    void load();
  }, []);
  return (
    <Sheet title="مشاريع الحركة" label="YOUR MOTION PROJECTS" close={close}>
      <button className="m-button outline full" onClick={newProject}>
        <Plus size={15} />
        مشروع حركة جديد
      </button>
      <p className="m-sheet-help">
        مشاريع هذا الاستوديو مستقلة عن أفلام الصور. الحفظ في مساحة العمل
        المشتركة، والمسودة الأخيرة على جهازك.
      </p>
      {error ? (
        <p className="m-error">
          {error}
          <button onClick={() => void load()}>إعادة المحاولة</button>
        </p>
      ) : projects === null ? (
        <p className="m-empty">
          <LoaderCircle className="m-spin" />
          جاري التحميل…
        </p>
      ) : projects.length ? (
        <div className="m-project-list">
          {projects.map((p) => (
            <div key={p.id}>
              <button onClick={() => openProject(p)}>
                <img
                  src={`/motion/previews/portrait-${p.film.actor}.webp`}
                  alt=""
                />
                <span>
                  <strong>{p.film.title}</strong>
                  <small>
                    {totalTime(p.film).toFixed(1)} ثانية ·{" "}
                    {p.film.segments.length} حركات
                  </small>
                </span>
              </button>
              <button
                className="m-icon danger"
                aria-label={"حذف " + p.film.title}
                title={confirm === p.id ? "تأكيد الحذف" : "حذف"}
                onClick={async () => {
                  if (confirm !== p.id) {
                    setConfirm(p.id);
                    return;
                  }
                  try {
                    const r = await fetch("/api/motion?id=" + p.id, {
                      method: "DELETE",
                    });
                    if (!r.ok) throw Error();
                    await load();
                  } catch {
                    fail("تعذّر حذف المشروع.");
                  }
                }}
              >
                {confirm === p.id ? <Check size={15} /> : <Trash2 size={15} />}
              </button>
            </div>
          ))}
        </div>
      ) : (
        <div className="m-empty">
          <FolderOpen size={30} />
          <strong>احفظ أول مشهد لك</strong>
          <p>ستجده هنا عندما تعود إلى الاستوديو.</p>
        </div>
      )}
    </Sheet>
  );
}
