"use client";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  Activity,
  ArrowDownToLine,
  ArrowLeft,
  ArrowUpRight,
  AudioLines,
  BookOpen,
  Bone,
  Box,
  Check,
  CheckCheck,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clapperboard,
  Code2,
  Copy,
  Download,
  Expand,
  FolderOpen,
  Footprints,
  Grid3X3,
  Layers3,
  LoaderCircle,
  Repeat2 as Loop,
  MoreHorizontal,
  Move3d,
  Orbit,
  Pause,
  Pencil,
  PersonStanding,
  Play,
  Plus,
  RotateCcw,
  Save,
  ScanLine,
  Settings2,
  SkipBack,
  SkipForward,
  SlidersHorizontal,
  Sparkles,
  Sun,
  Trash2,
  Upload,
  Volume2,
  VolumeX,
  Waypoints,
  X,
} from "lucide-react";
import {
  CAST,
  CLIPS,
  INITIAL,
  SETS,
  VIEWS,
  FPS,
  RELEASE,
  clamp,
  download,
  guide,
  sample,
  segmentStart,
  supported,
  timecode,
  totalTime,
  validateMotion,
  type CastId,
  type MotionFilm,
  type MotionId,
  type Segment,
  type SetId,
  type ViewId,
} from "./model";
import { useMotionClock } from "./use-clock";
import { Stage } from "./Stage";
import { MotionShelf, MotionLibrary } from "./Library";
import { AssetLibrary } from "./Catalogue";
import { PerformanceRoom, CameraRoom, SetRoom, SoundRoom } from "./Rooms";
import { MotionTimeline } from "./Timeline";
import { Sheet } from "./Sheet";
import { ExportSheet, ProjectSheet, type SavedMotion } from "./ProjectSheets";
import { MotionIcon } from "./Icons";
import type { MotionWorld, WorldStats } from "./world";
type Tab = "stage" | "library" | "script" | "guide";
type RoomTab = "performance" | "camera" | "set" | "sound";
type Modal = "export" | "projects" | "rename" | "about" | null;
const TABS = [
  { id: "stage", label: "المسرح", en: "WORKSPACE", icon: Box },
  {
    id: "library",
    label: "مكتبة الحركة",
    en: "MOTION LIBRARY",
    icon: Activity,
  },
  { id: "script", label: "السيناريو", en: "SCENARIO", icon: Code2 },
  { id: "guide", label: "دليل المخرج", en: "HANDBOOK", icon: BookOpen },
] as const;
const CACHE = "rakan.motion.workspace.v1";
export default function MotionStudio() {
  const [film, setFilm] = useState<MotionFilm>(INITIAL),
    [tab, setTab] = useState<Tab>("stage"),
    [modal, setModal] = useState<Modal>(null),
    [bones, setBones] = useState(false),
    [grid, setGrid] = useState(true),
    [ready, setReady] = useState(false),
    [stats, setStats] = useState<WorldStats | null>(null),
    [title, setTitle] = useState(""),
    [id, setId] = useState<number | null>(null),
    [saved, setSaved] = useState(false),
    [storing, setStoring] = useState(false),
    [hydrated, setHydrated] = useState(false),
    [toast, setToast] = useState(""),
    [roomTab, setRoomTab] = useState<RoomTab>("performance");
  const world = useRef<MotionWorld | null>(null),
    firstLoad = useRef(true),
    past = useRef<MotionFilm[]>([]),
    future = useRef<MotionFilm[]>([]),
    timer = useRef<ReturnType<typeof setTimeout> | null>(null),
    later = useRef<ReturnType<typeof setTimeout> | null>(null),
    latest = useRef(film);
  latest.current = film;
  const notify = useCallback((message: string) => {
    setToast(message);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setToast(""), 3500);
  }, []);
  const p = useMotionClock(film, notify);
  const frame = sample(film, p.time),
    current = frame.segment,
    total = totalTime(film),
    selected = frame.index;
  useEffect(() => {
    try {
      const raw = localStorage.getItem(CACHE);
      if (raw) {
        const parsed = JSON.parse(raw),
          valid = validateMotion(JSON.stringify(parsed.film));
        if (valid.ok) {
          setFilm(valid.film);
          setId(Number.isSafeInteger(parsed.id) ? parsed.id : null);
          setSaved(!!parsed.saved);
        }
      }
    } catch {}
    setHydrated(true);
    return () => {
      if (timer.current) clearTimeout(timer.current);
      if (later.current) clearTimeout(later.current);
    };
  }, []);
  useEffect(() => {
    if (hydrated)
      try {
        localStorage.setItem(CACHE, JSON.stringify({ film, id, saved }));
      } catch {}
  }, [film, id, saved, hydrated]);
  const commit = (next: MotionFilm) => {
    const r = validateMotion(JSON.stringify(next));
    if (!r.ok) {
      notify(r.error);
      return false;
    }
    p.pause();
    past.current = [...past.current.slice(-24), film];
    future.current = [];
    setFilm(r.film);
    setSaved(false);
    if (p.time > totalTime(next)) p.seek(totalTime(next));
    return true;
  };
  const patch = (change: Partial<MotionFilm>) => commit({ ...film, ...change });
  const segmentPatch = (change: Partial<Segment>) =>
    commit({
      ...film,
      segments: film.segments.map((s, i) =>
        i === selected ? { ...s, ...change } : s,
      ),
    });
  const nav = (next: Tab) => {
    p.pause();
    setTab(next);
    setModal(null);
  };
  const show = (m: Modal) => {
    p.pause();
    setModal(m);
  };
  const onReady = useCallback(
    (s: WorldStats) => {
      setReady(true);
      setStats(s);
      if (firstLoad.current) {
        firstLoad.current = false;
        if (later.current) clearTimeout(later.current);
        later.current = setTimeout(() => void p.play(0), 120);
      }
    },
    [p.play],
  );
  const provide = useCallback((engine: MotionWorld | null) => {
    world.current = engine;
  }, []);
  const doMotion = (motion: MotionId, append: boolean) => {
    if (!supported(film.actor, motion)) {
      notify("هذه الحركة لا تنتمي لهيكل الشخصية المحددة.");
      return;
    }
    const def = CLIPS[motion],
      clip: Segment = {
        id: "clip-" + Date.now().toString(36),
        motion,
        duration: def.seconds,
        speed: 1,
      };
    let next: MotionFilm, start: number;
    if (append) {
      next = { ...film, segments: [...film.segments, clip] };
      start = total;
    } else {
      next = {
        ...film,
        segments: film.segments.map((s, i) =>
          i === selected ? { ...clip, id: s.id } : s,
        ),
      };
      start = segmentStart(next, selected);
    }
    if (commit(next)) {
      setTab("stage");
      p.seek(start);
      if (later.current) clearTimeout(later.current);
      later.current = setTimeout(() => void p.play(start), 100);
      if (append) notify("أضيفت الحركة إلى نهاية خط الأداء.");
    }
  };
  const addProp = (prop: import("./model").PropId) => {
    const existing = film.props ?? [];
    if (existing.length >= 40) {
      notify("الحد الأقصى 40 قطعة في المشهد.");
      return;
    }
    patch({ props: [...existing, { id: "prop-" + Date.now().toString(36), prop, x: 0, y: 0, z: -1.6, rotation: 0, scale: 1 }] });
    notify("أُضيفت القطعة عند مركز المسرح؛ اسحبها من قائمة العناصر لضبط موضعها.");
  };
  const chooseActor = (actor: CastId) => {
    if (actor === film.actor) return;
    const next = {
      ...film,
      actor,
      segments:
        CAST[actor].rig === "human"
          ? film.segments.map((s) => ({ ...s, motion: "walk" as const }))
          : film.segments,
    };
    if (commit(next)) {
      setReady(false);
      p.seek(0);
      if (CAST[actor].rig === "human")
        notify("سليم: دورة مشي فعلية؛ بقية الحركات متاحة لأطلس ونوفا.");
    }
  };
  const save = async () => {
    if (storing) return;
    setStoring(true);
    const snapshot = film;
    try {
      const res = await fetch("/api/motion", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ id, film: snapshot }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (res.status === 404) setId(null);
        throw Error(data.error);
      }
      setId(data.id);
      setSaved(latest.current === snapshot);
      notify("حُفظ مشروع الحركة في مساحة العمل.");
    } catch (e) {
      notify(
        e instanceof Error
          ? e.message
          : "تعذّر الحفظ؛ المسودة باقية على الجهاز.",
      );
    } finally {
      setStoring(false);
    }
  };
  const openProject = (v: SavedMotion) => {
    p.seek(0);
    past.current = [];
    future.current = [];
    setFilm(v.film);
    setId(v.id);
    setSaved(true);
    setModal(null);
    setTab("stage");
    notify("فُتح مشروع الحركة.");
  };
  const undo = () => {
    const f = past.current.pop();
    if (f) {
      p.seek(0);
      future.current.push(film);
      setFilm(f);
      setSaved(false);
    }
  };
  const redo = () => {
    const f = future.current.pop();
    if (f) {
      p.seek(0);
      past.current.push(film);
      setFilm(f);
      setSaved(false);
    }
  };
  const move = (delta: number) => {
    const target = selected + delta;
    if (target < 0 || target >= film.segments.length) return;
    const rows = [...film.segments];
    [rows[selected], rows[target]] = [rows[target], rows[selected]];
    const next = { ...film, segments: rows };
    if (commit(next)) p.seek(segmentStart(next, target));
  };
  const duplicate = () => {
    const rows = [...film.segments];
    rows.splice(selected + 1, 0, {
      ...current,
      id: "clip-" + Date.now().toString(36),
    });
    const next = { ...film, segments: rows };
    if (commit(next)) p.seek(segmentStart(next, selected + 1));
  };
  const remove = () => {
    if (film.segments.length <= 1) {
      notify("اترك حركة واحدة على الأقل في المشروع.");
      return;
    }
    const next = {
      ...film,
      segments: film.segments.filter((_, i) => i !== selected),
    };
    if (commit(next)) {
      p.seek(segmentStart(next, Math.min(selected, next.segments.length - 1)));
      notify("أزيل المقطع. يمكنك التراجع.");
    }
  };
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (
        modal ||
        ["INPUT", "SELECT", "TEXTAREA"].includes(
          (e.target as HTMLElement)?.tagName,
        )
      )
        return;
      if ((e.metaKey || e.ctrlKey) && e.key === "s") {
        e.preventDefault();
        void save();
      } else if (
        tab === "stage" &&
        e.code === "Space" &&
        (e.target as HTMLElement).tagName !== "BUTTON"
      ) {
        e.preventDefault();
        p.toggle();
      } else if (tab === "stage" && e.key === "ArrowRight")
        p.seek(p.time + 1 / FPS);
      else if (tab === "stage" && e.key === "ArrowLeft")
        p.seek(p.time - 1 / FPS);
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  });
  const tabButtons = (mobile = false) => (
    <nav
      className={mobile ? "m-mobile-nav" : "m-nav"}
      aria-label={mobile ? "تنقل الهاتف" : "أقسام استوديو الحركة"}
    >
      {TABS.map((t) => (
        <button
          key={t.id}
          onClick={() => nav(t.id)}
          className={tab === t.id ? "active" : ""}
          aria-current={tab === t.id ? "page" : undefined}
        >
          <t.icon size={mobile ? 20 : 16} />
          <span>{t.label}</span>
        </button>
      ))}
    </nav>
  );
  return (
    <main className="motion-app" dir="rtl">
      <header className="m-header">
        <div className="m-header-inner">
          <Link href="/motion" className="m-brand" aria-label="Rakan Motion">
            <span className="m-brand-mark">
              <Waypoints size={26} />
            </span>
            <span dir="ltr">
              <strong>
                RAKAN<span> MOTION</span>
              </strong>
              <small>THE MOVEMENT STUDIO</small>
            </span>
            <b>03</b>
          </Link>
          {tabButtons()}
          <div className="m-header-actions">
            <button
              className="m-projects-link"
              onClick={() => show("projects")}
            >
              <FolderOpen size={17} />
              <span>مشاريعي</span>
            </button>
            <span className="m-header-line" />
            <button
              className="m-owner"
              onClick={() => show("about")}
              aria-label="حول الاستوديو"
            >
              ر
            </button>
          </div>
        </div>
      </header>
      <div className="m-main">
        <div className="m-project-heading">
          <div>
            <div className="m-breadcrumb">
              <span>مساحة الإخراج</span>
              <ChevronLeft size={11} />
              <span>
                {tab === "stage"
                  ? "استوديو الحركة"
                  : TABS.find((t) => t.id === tab)?.label}
              </span>
              <b>جديد</b>
            </div>
            <div className="m-heading-title">
              <h1>
                {tab === "stage"
                  ? "كل مفصل يحكي حركة."
                  : tab === "library"
                    ? "مكتبة الأداء"
                    : tab === "script"
                      ? "من السيناريو إلى المشهد"
                      : "دليل المخرج"}
              </h1>
              <span className="m-version">MOTION 3.0</span>
            </div>
            <button
              className="m-film-title"
              onClick={() => {
                setTitle(film.title);
                show("rename");
              }}
            >
              <span className="m-status-dot" />
              {film.title}
              <Pencil size={11} />
              <small>
                {saved ? "محفوظ في مساحة العمل" : "المسودة محفوظة على الجهاز"}
              </small>
            </button>
          </div>
          <div className="m-main-actions">
            <button
              className="m-button outline m-save"
              disabled={storing}
              onClick={() => void save()}
            >
              {storing ? (
                <LoaderCircle size={15} className="m-spin" />
              ) : saved ? (
                <CheckCheck size={15} />
              ) : (
                <Save size={15} />
              )}
              <span>{saved ? "تم الحفظ" : "حفظ المشروع"}</span>
            </button>
            <button className="m-button primary" onClick={() => show("export")}>
              <ArrowDownToLine size={16} />
              تصدير المشهد
            </button>
          </div>
        </div>
        {tab === "stage" ? (
          <>
            <div className="m-workspace">
              <aside className="m-casting">
                <section className="m-panel">
                  <div className="m-panel-title">
                    <div>
                      <PersonStanding size={16} />
                      <h2>الشخصية</h2>
                    </div>
                    <span>CAST</span>
                  </div>
                  <div className="m-cast-list">
                    {(Object.keys(CAST) as CastId[]).map((a) => (
                      <button
                        className={
                          "m-cast-card " + (film.actor === a ? "selected" : "")
                        }
                        key={a}
                        onClick={() => chooseActor(a)}
                        aria-pressed={film.actor === a}
                      >
                        <div
                          className="m-cast-portrait"
                          style={
                            {
                              "--cast-color": CAST[a].color,
                            } as React.CSSProperties
                          }
                        >
                          <PersonStanding size={34} />
                          <img
                            src={`/motion/previews/portrait-${a}.webp`}
                            alt=""
                            onError={(e) =>
                              (e.currentTarget.style.opacity = "0")
                            }
                          />
                        </div>
                        <div>
                          <strong>{CAST[a].name}</strong>
                          <small>{CAST[a].en}</small>
                          <p>
                            {CAST[a].rig === "human"
                              ? "دورة مشي بشرية"
                              : "هيكل آلي · 14 حركة"}
                          </p>
                        </div>
                        {film.actor === a && <Check size={13} />}
                      </button>
                    ))}
                  </div>
                  <div className="m-rig-caption">
                    <span className="m-mini-led" />
                    هيكل مربوط بالجلد <b>SKINNED MESH</b>
                  </div>
                </section>
                <section className="m-panel m-set-panel">
                  <div className="m-panel-title">
                    <div>
                      <Layers3 size={15} />
                      <h2>بيئة التصوير</h2>
                    </div>
                    <Sun size={14} />
                  </div>
                  <div className="m-set-list">
                    {(Object.keys(SETS) as SetId[]).map((s) => (
                      <button
                        key={s}
                        className={
                          "m-set-choice " + (s === film.set ? "selected" : "")
                        }
                        onClick={() => patch({ set: s })}
                      >
                        <span className={"m-set-art " + s}>
                          <i />
                          <i />
                          <i />
                        </span>
                        <span>
                          <strong>{SETS[s].name}</strong>
                          <small>{SETS[s].en}</small>
                        </span>
                        {s === film.set && <Check size={12} />}
                      </button>
                    ))}
                  </div>
                </section>
                <div className="m-local-note">
                  <Box size={15} />
                  <p>
                    كل ما تراه مجسّمات ثلاثية الأبعاد.
                    <br />
                    <strong>ليست صورة تتحرّك.</strong>
                  </p>
                </div>
              </aside>
              <div className="m-center">
                <Stage
                  film={film}
                  time={p.time}
                  bones={bones}
                  grid={grid}
                  ready={onReady}
                  provide={provide}
                  notify={notify}
                />
                <div className="m-transport">
                  <div className="m-timing" dir="ltr">
                    <strong>{timecode(p.time)}</strong>
                    <span>/</span>
                    <small>{timecode(total)}</small>
                  </div>
                  <div className="m-play-buttons" dir="ltr">
                    <button
                      aria-label="الحركة السابقة"
                      onClick={() =>
                        p.seek(segmentStart(film, Math.max(0, selected - 1)))
                      }
                    >
                      <SkipBack size={16} fill="currentColor" />
                    </button>
                    <button
                      className="m-play"
                      disabled={!ready}
                      aria-label={p.playing ? "إيقاف الحركة" : "تشغيل الحركة"}
                      onClick={p.toggle}
                    >
                      {p.playing ? (
                        <Pause size={17} fill="currentColor" />
                      ) : (
                        <Play size={18} fill="currentColor" />
                      )}
                    </button>
                    <button
                      aria-label="الحركة التالية"
                      onClick={() =>
                        p.seek(
                          segmentStart(
                            film,
                            Math.min(film.segments.length - 1, selected + 1),
                          ),
                        )
                      }
                    >
                      <SkipForward size={16} fill="currentColor" />
                    </button>
                  </div>
                  <div className="m-transport-tools">
                    <button
                      className={p.loop ? "active" : ""}
                      title="تكرار المعاينة"
                      aria-label="تكرار المعاينة"
                      aria-pressed={p.loop}
                      onClick={() => p.setLoop(!p.loop)}
                    >
                      <Loop size={16} />
                    </button>
                    <button
                      title="الصوت"
                      aria-label={p.sound ? "كتم الصوت" : "تشغيل الصوت"}
                      onClick={() => void p.toggleSound()}
                    >
                      {p.sound ? <Volume2 size={16} /> : <VolumeX size={16} />}
                    </button>
                    <i />
                    <button
                      title="البداية"
                      aria-label="العودة إلى البداية"
                      onClick={() => p.seek(0)}
                    >
                      <RotateCcw size={14} />
                    </button>
                  </div>
                </div>
                <input
                  type="range"
                  className="m-main-scrub"
                  aria-label="موضع الحركة"
                  min={0}
                  max={total}
                  step={1 / FPS}
                  value={p.time}
                  dir="ltr"
                  onChange={(e) => p.seek(+e.target.value)}
                  style={
                    {
                      "--progress": `${(p.time / total) * 100}%`,
                    } as React.CSSProperties
                  }
                />
                <MotionShelf
                  actor={film.actor}
                  current={current.motion}
                  onMotion={(m) => doMotion(m, false)}
                  onAdd={(m) => doMotion(m, true)}
                  openAll={() => nav("library")}
                />
              </div>
              <aside className="m-properties">
                <section className="m-panel">
                  <div className="m-panel-title">
                    <div>
                      <SlidersHorizontal size={16} />
                      <h2>توجيه الحركة</h2>
                    </div>
                    <Settings2 size={14} />
                  </div>
                  <div className="m-active-motion">
                    <span style={{ color: CLIPS[current.motion].color }}>
                      <MotionIcon motion={current.motion} size={22} />
                    </span>
                    <div>
                      <strong>{CLIPS[current.motion].name}</strong>
                      <small>{CLIPS[current.motion].en}</small>
                    </div>
                    <b>{String(selected + 1).padStart(2, "0")}</b>
                  </div>
                  <div className="m-property-fields">
                    <label className="m-field">
                      <span>
                        سرعة الأداء
                        <b className="m-mono">{current.speed.toFixed(2)}×</b>
                      </span>
                      <input
                        aria-label="سرعة الأداء"
                        type="range"
                        min={0.25}
                        max={2}
                        step={0.05}
                        value={current.speed}
                        dir="ltr"
                        onChange={(e) =>
                          segmentPatch({ speed: +e.target.value })
                        }
                      />
                    </label>
                    <div className="m-speed-presets" dir="ltr">
                      {[0.5, 1, 1.5, 2].map((v) => (
                        <button
                          className={current.speed === v ? "active" : ""}
                          key={v}
                          onClick={() => segmentPatch({ speed: v })}
                        >
                          {v}×
                        </button>
                      ))}
                    </div>
                    <label className="m-field">
                      <span>
                        مدة المقطع <small>ثانية</small>
                      </span>
                      <div className="m-duration-stepper" dir="ltr">
                        <button
                          aria-label="تقليل مدة الحركة"
                          disabled={current.duration <= 0.5}
                          onClick={() =>
                            segmentPatch({
                              duration: Math.max(0.5, current.duration - 0.5),
                            })
                          }
                        >
                          −
                        </button>
                        <input
                          aria-label="مدة الحركة"
                          type="number"
                          min={0.5}
                          max={30}
                          step={0.5}
                          value={current.duration}
                          onChange={(e) => {
                            if (e.target.value)
                              segmentPatch({ duration: +e.target.value });
                          }}
                        />
                        <button
                          aria-label="زيادة مدة الحركة"
                          disabled={current.duration >= 30}
                          onClick={() =>
                            segmentPatch({
                              duration: Math.min(30, current.duration + 0.5),
                            })
                          }
                        >
                          +
                        </button>
                      </div>
                    </label>
                    <button
                      className="m-switch-row"
                      aria-pressed={film.travel}
                      onClick={() => patch({ travel: !film.travel })}
                    >
                      <div>
                        <Waypoints size={14} />
                        <span>
                          التحرّك على مسار<small>حركة الجذر داخل المسرح</small>
                        </span>
                      </div>
                      <i className={"m-switch " + (film.travel ? "on" : "")} />
                    </button>
                    <div className="m-segment-edit">
                      <button
                        title="تقديم المقطع"
                        aria-label="تقديم المقطع"
                        disabled={selected === 0}
                        onClick={() => move(-1)}
                      >
                        <ChevronRight size={15} />
                      </button>
                      <button
                        title="تأخير المقطع"
                        aria-label="تأخير المقطع"
                        disabled={selected === film.segments.length - 1}
                        onClick={() => move(1)}
                      >
                        <ChevronLeft size={15} />
                      </button>
                      <button
                        title="تكرار المقطع"
                        aria-label="تكرار المقطع"
                        onClick={duplicate}
                      >
                        <Copy size={14} />
                      </button>
                      <button
                        title="حذف المقطع"
                        aria-label="حذف المقطع"
                        disabled={film.segments.length === 1}
                        onClick={remove}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </section>
                <section className="m-panel m-preview-panel">
                  <div className="m-panel-title">
                    <div>
                      <ScanLine size={15} />
                      <h2>أدوات المعاينة</h2>
                    </div>
                  </div>
                  <div className="m-property-fields">
                    <div className="m-view-choices">
                      {(Object.keys(VIEWS) as ViewId[]).map((v) => (
                        <button
                          className={film.view === v ? "active" : ""}
                          key={v}
                          onClick={() => patch({ view: v })}
                        >
                          {VIEWS[v]}
                        </button>
                      ))}
                    </div>
                    <button
                      className="m-switch-row"
                      aria-label="إظهار الهيكل العظمي"
                      aria-pressed={bones}
                      onClick={() => setBones(!bones)}
                    >
                      <div>
                        <Bone size={15} />
                        <span>إظهار الهيكل العظمي</span>
                      </div>
                      <i className={"m-switch " + (bones ? "on" : "")} />
                    </button>
                    <button
                      className="m-switch-row"
                      aria-label="شبكة الأرضية"
                      aria-pressed={grid}
                      onClick={() => setGrid(!grid)}
                    >
                      <div>
                        <Grid3X3 size={14} />
                        <span>شبكة الأرضية</span>
                      </div>
                      <i className={"m-switch " + (grid ? "on" : "")} />
                    </button>
                    <label className="m-sound-choice">
                      <AudioLines size={14} />
                      <select
                        aria-label="طبقة الصوت"
                        value={film.sound}
                        onChange={(e) =>
                          patch({
                            sound: e.target.value as MotionFilm["sound"],
                          })
                        }
                      >
                        <option value="steps">خطوات متزامنة</option>
                        <option value="score">موسيقى الرحلة</option>
                        <option value="wind">أجواء هادئة</option>
                        <option value="silent">صمت</option>
                      </select>
                      <ChevronDown size={12} />
                    </label>
                  </div>
                </section>
                <p className="m-blend-note">
                  <Sparkles size={13} />
                  مزج المفاصل عند الانتقال <b>0.25s</b>
                </p>
              </aside>
            </div>
            <div className="m-department-strip">
              {[
                { id: "performance", label: "استوديو الأداء", icon: PersonStanding },
                { id: "camera", label: "قسم الكاميرا", icon: Clapperboard },
                { id: "set", label: "المشهد والإضاءة", icon: Layers3 },
                { id: "sound", label: "قسم الصوت", icon: AudioLines },
              ].map((room) => (
                <button
                  key={room.id}
                  className={
                    "m-department-card " + (roomTab === room.id ? "active" : "")
                  }
                  onClick={() => {
                    p.pause();
                    setRoomTab(room.id as RoomTab);
                  }}
                >
                  <room.icon size={18} />
                  <span>{room.label}</span>
                  <b>{room.id === "performance" ? "14 CLIPS" : room.id === "camera" ? "14 VIEWS" : room.id === "set" ? "24 PROPS" : "15 SOUNDS"}</b>
                </button>
              ))}
            </div>
            {roomTab === "performance" ? (
              <PerformanceRoom
                film={film}
                time={p.time}
                ready={onReady}
                provide={provide}
                notify={notify}
                current={current.motion}
                onMotion={(m) => doMotion(m, false)}
                onSpeed={(v) => segmentPatch({ speed: v })}
                onAdd={(m) => doMotion(m, true)}
                bones={bones}
                setBones={setBones}
                onTravel={(v) => patch({ travel: v })}
              />
            ) : roomTab === "camera" ? (
              <CameraRoom
                film={film}
                time={p.time}
                ready={onReady}
                provide={provide}
                notify={notify}
                onShot={(v) => segmentPatch(v)}
              />
            ) : roomTab === "set" ? (
              <SetRoom
                film={film}
                time={p.time}
                ready={onReady}
                provide={provide}
                notify={notify}
                onFilm={(v) => patch(v)}
                onPlace={(prop, x, z) => {
                  const existing = film.props ?? [];
                  if (existing.length >= 40) {
                    notify("الحد الأقصى 40 قطعة.");
                    return;
                  }
                  patch({
                    props: [
                      ...existing,
                      {
                        id: "prop-" + Date.now().toString(36),
                        prop,
                        x: +x.toFixed(2),
                        y: 0,
                        z: +z.toFixed(2),
                        rotation: 0,
                        scale: 1,
                      },
                    ],
                  });
                }}
                onRemove={(pid) =>
                  patch({ props: (film.props ?? []).filter((x) => x.id !== pid) })
                }
              />
            ) : (
              <SoundRoom
                film={film}
                time={p.time}
                ready={onReady}
                provide={provide}
                notify={notify}
                onSound={(v) => patch({ sound: v })}
              />
            )}
            <MotionTimeline
              film={film}
              time={p.time}
              index={selected}
              seek={p.seek}
              add={() => nav("library")}
              undo={undo}
              redo={redo}
              canUndo={!!past.current.length}
              canRedo={!!future.current.length}
            />
          </>
        ) : tab === "library" ? (
          <AssetLibrary
            film={film}
            current={current.motion}
            onActor={chooseActor}
            onMotion={(m) => doMotion(m, false)}
            onAddMotion={(m) => doMotion(m, true)}
            onSet={(v) => patch({ set: v })}
            onView={(v) => segmentPatch({ view: v })}
            onLens={(v, n) => segmentPatch({ view: v, lens: n })}
            onCameraMove={(v) => segmentPatch({ cameraMove: v })}
            onLight={(v) => patch({ lighting: v })}
            onLook={(v) => patch({ look: v })}
            onSound={(v) => patch({ sound: v })}
            onProp={addProp}
            notify={notify}
          />
        ) : tab === "script" ? (
          <MotionEditor
            film={film}
            apply={(f) => {
              if (commit(f)) {
                p.seek(0);
                setTab("stage");
                notify("طُبق السيناريو؛ كل مقطع في مكانه على خط الأداء.");
              }
            }}
            notify={notify}
          />
        ) : (
          <DirectorPage notify={notify} />
        )}
        <footer className="m-footer">
          <span>
            <i />
            {ready ? "المحرك جاهز" : "تجهيز الاستوديو"}
            <em>·</em>
            <span>
              {stats
                ? `${stats.bones} مفصلًا · ${stats.clips} مقطعًا في النموذج`
                : "نماذج GLB محلية"}
            </span>
          </span>
          <span dir="ltr">
            RAKAN MOTION <b>3.0</b>
            <i />
            SKELETAL ENGINE
          </span>
          <Link href="/studio">
            استوديو الصور السابق
            <ArrowUpRight size={11} />
          </Link>
        </footer>
      </div>
      {tabButtons(true)}
      {toast && (
        <div className="m-toast" role="status">
          <Check size={16} />
          <span>{toast}</span>
          <button aria-label="إخفاء الإشعار" onClick={() => setToast("")}>
            <X size={13} />
          </button>
        </div>
      )}
      {modal === "export" && (
        <ExportSheet
          film={film}
          time={p.time}
          world={world.current}
          close={() => setModal(null)}
        />
      )}
      {modal === "projects" && (
        <ProjectSheet
          close={() => setModal(null)}
          openProject={openProject}
          newProject={() => {
            if (commit({ ...INITIAL, title: "جلسة حركة جديدة" })) {
              setId(null);
              p.seek(0);
              setTab("stage");
              setModal(null);
              notify("جلسة جديدة جاهزة.");
            }
          }}
        />
      )}
      {modal === "rename" && (
        <Sheet
          title="اسم المشروع"
          label="PROJECT DETAILS"
          close={() => setModal(null)}
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (patch({ title: title.trim() })) setModal(null);
            }}
          >
            <label className="m-field">
              <span>عنوان مشهد الحركة</span>
              <input
                autoFocus
                value={title}
                required
                maxLength={100}
                onChange={(e) => setTitle(e.target.value)}
              />
            </label>
            <button className="m-button primary full" type="submit">
              <Check size={15} />
              حفظ الاسم
            </button>
          </form>
        </Sheet>
      )}
      {modal === "about" && (
        <Sheet
          title="استوديو آخر، بمحرك آخر."
          label="RAKAN MOTION / 3.0"
          close={() => setModal(null)}
        >
          <div className="m-about-art">
            <Waypoints size={45} />
            <span>RIGGED. NOT SLIDING.</span>
          </div>
          <p className="m-sheet-help">
            الشخصية هنا نموذج GLB له عظام مرتبطة بالشبكة. مقاطع الحركة تغيّر
            دوران المفاصل، فيتبعها الجلد: الساق تمشي، والركبة تنثني، والذراع
            تلوّح. لا نحرّك صورة ثابتة.
          </p>
          <div className="m-about-numbers">
            <span>
              <b>2</b>هياكل مختلفة
            </span>
            <span>
              <b>14</b>حركة لأطلس
            </span>
            <span>
              <b>3</b>بيئات مجسّمة
            </span>
          </div>
          <p className="m-info-note">
            هذا استوديو WebGL مستقل، وليس تحديثًا لملف APK السابق. الأداء مفصلي
            مُعدّ مسبقًا، وليس التقاط حركة بشريًا ولا محاكاة فيزياء كاملة.
          </p>
          <a
            className="m-button outline full"
            href="/motion/LICENSES.md"
            target="_blank"
            rel="noreferrer"
          >
            <BookOpen size={15} />
            التراخيص ومصادر الشخصيات
          </a>
        </Sheet>
      )}
    </main>
  );
}
function MotionEditor({
  film,
  apply,
  notify,
}: {
  film: MotionFilm;
  apply: (f: MotionFilm) => void;
  notify: (m: string) => void;
}) {
  const [raw, setRaw] = useState(() => JSON.stringify(film, null, 2)),
    [error, setError] = useState(""),
    [valid, setValid] = useState(false);
  const file = useRef<HTMLInputElement>(null);
  const check = (run: boolean) => {
    const r = validateMotion(raw);
    setValid(r.ok);
    if (!r.ok) setError(r.error);
    else {
      setError("");
      if (run) apply(r.film);
    }
  };
  return (
    <div className="m-editor-layout">
      <section className="m-editor">
        <header>
          <span>
            <Code2 size={17} />
            سيناريو الحركة
          </span>
          <small>film.motion.json</small>
        </header>
        <textarea
          value={raw}
          onChange={(e) => {
            setRaw(e.target.value);
            setError("");
            setValid(false);
          }}
          spellCheck={false}
          dir="ltr"
          aria-label="سيناريو الحركة JSON"
        />
        <div className="m-editor-actions">
          <button className="m-button primary" onClick={() => check(true)}>
            <Play size={14} />
            تطبيق على المسرح
          </button>
          <button className="m-button outline" onClick={() => check(false)}>
            <CheckCheck size={15} />
            تحقق
          </button>
          <button
            className="m-icon"
            aria-label="استيراد ملف الحركة"
            onClick={() => file.current?.click()}
          >
            <Upload size={16} />
          </button>
          <input
            hidden
            type="file"
            accept=".json,application/json"
            ref={file}
            onChange={async (e) => {
              const f = e.target.files?.[0];
              if (f) {
                if (f.size > 96000) {
                  setError("الملف كبير جدًا.");
                  return;
                }
                setRaw(await f.text());
                setValid(false);
                setError("");
              }
            }}
          />
        </div>
        {error && (
          <p role="alert" className="m-error">
            {error}
          </p>
        )}
        {valid && (
          <p className="m-success">
            <Check size={14} />
            السيناريو سليم ومراجع الحركات صحيحة.
          </p>
        )}
      </section>
      <aside className="m-script-info">
        <Code2 size={30} />
        <span className="m-eyebrow">ONE LANGUAGE. REAL MOVEMENT.</span>
        <h2>
          لا تكتب عظامًا.
          <br />
          اكتب أداءً.
        </h2>
        <p>
          المقاطع جاهزة داخل الاستوديو. دور السيناريو تحديد الشخصية وتسلسل
          الحركات وسرعتها ومدتها.
        </p>
        <dl>
          <dt>العقد</dt>
          <dd>rakan.motion / 1</dd>
          <dt>دقة الزمن</dt>
          <dd>30 FPS</dd>
          <dt>الحركات</dt>
          <dd>14 CLIPS</dd>
        </dl>
        <button
          className="m-button outline full"
          onClick={() => {
            setRaw(JSON.stringify(INITIAL, null, 2));
            setError("");
            setValid(false);
            notify("حُمّل المثال في المحرر دون تغيير مشروعك.");
          }}
        >
          تحميل المثال الكامل
          <ArrowLeft size={14} />
        </button>
        <button
          className="m-subtle"
          onClick={() => download(raw, film.title + ".motion.json")}
        >
          تنزيل السيناريو الحالي
          <Download size={13} />
        </button>
      </aside>
    </div>
  );
}
function DirectorPage({ notify }: { notify: (s: string) => void }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="m-guide-layout">
      <section className="m-guide-lead">
        <span className="m-guide-icon">
          <Bone size={31} />
        </span>
        <p className="m-eyebrow">DIRECTOR’S HANDBOOK / 3.0</p>
        <h2>
          المكتبة نفسها.
          <br />
          والحركة ليست تخمينًا.
        </h2>
        <p>
          أرسل الدليل إلى كاتب السيناريو. سيجد الهياكل ومقاطع الأداء الفعلية،
          والبيئات، والأزمنة، ومثالًا يقبله الاستوديو مباشرة.
        </p>
        <div>
          <button
            className="m-button primary"
            onClick={() =>
              download(
                guide(),
                "RAKAN-MOTION-director.md",
                "text/markdown;charset=utf-8",
              )
            }
          >
            <Download size={16} />
            تنزيل دليل المخرج
          </button>
          <button
            className="m-button outline"
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(guide());
                setCopied(true);
              } catch {
                notify("النسخ غير متاح؛ استخدم تنزيل الدليل.");
              }
            }}
          >
            {copied ? <Check size={15} /> : <Copy size={15} />}{" "}
            {copied ? "تم النسخ" : "نسخ النص"}
          </button>
        </div>
        <a href="/motion/director-kit.zip" download className="m-subtle">
          <Layers3 size={15} />
          حزمة المخرج: النماذج والدليل والمثال
          <ArrowLeft size={14} />
        </a>
      </section>
      <section className="m-guide-notes">
        {[
          [
            "01",
            "العظام تقود الحركة",
            "أطلس ونوفا يستخدمان هيكلًا واحدًا بـ43 مفصلًا. سليم نموذج بشري بدورة مشي مستقلة. لا نسمح باستدعاء مقطع غير متاح للشخصية.",
          ],
          [
            "02",
            "الزمن يضبط الأداء",
            "كل مقطع يبدأ بعد السابق. اختر duration وspeed، فيعيد المحرك بناء وضعية المفاصل لأي زمن، حتى عند البحث للخلف.",
          ],
          [
            "03",
            "الهوية تظل ثابتة",
            "النماذج محلية وتُحمّل مرة واحدة. الإضاءة والزاوية تتغيران دون إعادة رسم الشخصية أو تغيير ملامحها.",
          ],
          [
            "04",
            "المشهد قابل للتصدير",
            "يُرسم الفيديو من المحرك نفسه، مع الصوت ودون أدوات التحرير. استوديو الحركة مستقل ولا يعيد تفسير ملفات أفلام الصور.",
          ],
        ].map(([n, title, body]) => (
          <details key={n} open={n === "01"}>
            <summary>
              <b>{n}</b>
              {title}
              <Plus size={15} />
            </summary>
            <p>{body}</p>
          </details>
        ))}
        <a href="/motion/source-3.0.zip" download className="m-subtle">
          <Code2 size={14} />
          تنزيل ملفات الاستوديو للمطوّر
          <Download size={13} />
        </a>
        <a
          href="/motion/LICENSES.md"
          className="m-subtle"
          target="_blank"
          rel="noreferrer"
        >
          <BookOpen size={14} />
          تراخيص النماذج وإسناد أصحابها
          <ArrowUpRight size={13} />
        </a>
      </section>
    </div>
  );
}
