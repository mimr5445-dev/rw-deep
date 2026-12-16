"use client";
import { useEffect, useRef, useState, useCallback } from "react";
import {
  Orbit,
  RotateCcw,
  Expand,
  Move3d,
  LoaderCircle,
  TriangleAlert,
  Check,
  Camera,
  Focus,
} from "lucide-react";
import { CAST, CLIPS, sample, timecode, type MotionFilm } from "./model";
import { MotionWorld, type WorldStats } from "./world";
export function Stage({
  film,
  time,
  bones,
  grid,
  ready,
  provide,
  notify,
  placing = false,
  onPlace,
}: {
  film: MotionFilm;
  time: number;
  bones: boolean;
  grid: boolean;
  ready: (s: WorldStats) => void;
  provide: (w: MotionWorld | null) => void;
  notify: (s: string) => void;
  placing?: boolean;
  onPlace?: (x: number, z: number) => void;
}) {
  const canvas = useRef<HTMLCanvasElement>(null),
    host = useRef<HTMLDivElement>(null),
    world = useRef<MotionWorld | null>(null);
  const state = useRef({ film, time, bones, grid });
  state.current = { film, time, bones, grid };
  const cb = useRef({ ready, provide });
  cb.current = { ready, provide };
  const [loading, setLoading] = useState(true),
    [error, setError] = useState(""),
    [retry, setRetry] = useState(0),
    [stats, setStats] = useState<WorldStats | null>(null);
  const actor = film.actor;
  useEffect(() => {
    if (!canvas.current || !host.current) return;
    let live = true;
    let engine: MotionWorld;
    try {
      engine = new MotionWorld(canvas.current);
      world.current = engine;
      engine.onCameraChange = () => {
        const s = state.current;
        engine.render(s.film, s.time, s.bones, s.grid);
      };
    } catch {
      setError(
        "تعذّر بدء WebGL 2. افتح الاستوديو في متصفح حديث مع تسريع الرسوميات.",
      );
      setLoading(false);
      return;
    }
    const size = () => {
      const box = host.current?.getBoundingClientRect();
      if (box) {
        engine.size(
          box.width,
          box.height,
          Math.min(1.75, window.devicePixelRatio || 1),
        );
        const s = state.current;
        engine.render(s.film, s.time, s.bones, s.grid);
      }
    };
    const observer = new ResizeObserver(size);
    observer.observe(host.current);
    size();
    cb.current.provide(engine);
    return () => {
      live = false;
      observer.disconnect();
      cb.current.provide(null);
      engine.dispose();
      world.current = null;
    };
  }, [retry]);
  useEffect(() => {
    const engine = world.current;
    if (!engine) return;
    let live = true;
    setLoading(true);
    setError("");
    engine
      .actor(actor)
      .then((ok) => {
        if (!live || !ok) return;
        const s = state.current;
        engine.render(s.film, s.time, s.bones, s.grid);
        setStats(engine.stats);
        cb.current.ready(engine.stats);
        setLoading(false);
      })
      .catch(() => {
        if (live) {
          setError(
            "تعذّر تحميل الهيكل. أعد المحاولة؛ النماذج موجودة داخل المشروع.",
          );
          setLoading(false);
        }
      });
    return () => {
      live = false;
    };
  }, [actor, retry]);
  useEffect(() => {
    world.current?.render(film, time, bones, grid);
  }, [film, time, bones, grid]);
  const { segment } = sample(film, time);
  const full = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await host.current?.requestFullscreen();
    } catch {
      notify("ملء الشاشة غير متاح على هذا المتصفح.");
    }
  };
  return (
    <section className="m-stage-frame" aria-label="مسرح الحركة ثلاثي الأبعاد">
      <div className="m-stage-toolbar">
        <span>
          <span className="m-status-dot" />
          المسرح المباشر <b>LIVE 3D</b>
        </span>
        <div>
          <span className="m-render-badge">WebGL 2</span>
          <button
            title="إعادة ضبط الكاميرا"
            aria-label="إعادة ضبط الكاميرا"
            onClick={() => {
              world.current?.resetCamera();
              const s = state.current;
              world.current?.render(s.film, s.time, s.bones, s.grid);
            }}
          >
            <RotateCcw size={14} />
          </button>
          <button
            title="ملء الشاشة"
            aria-label="ملء الشاشة"
            onClick={() => void full()}
          >
            <Expand size={15} />
          </button>
        </div>
      </div>
      <div
        className={"m-stage " + (placing ? "placing-prop" : "")}
        ref={host}
        onClick={(e) => {
          if (!placing || !onPlace) return;
          const point = world.current?.projectGround(e.clientX, e.clientY);
          if (point) {
            onPlace(point[0], point[1]);
            notify("وُضعت القطعة عند موضع اللمس.");
          }
        }}
      >
        <div className="m-stage-background" />
        <canvas ref={canvas} aria-label="شخصية ذات هيكل عظمي متحرك" />
        <div className="m-stage-wash" />
        <span className="m-view-corner a" />
        <span className="m-view-corner b" />
        <span className="m-view-corner c" />
        <span className="m-view-corner d" />
        <div className="m-stage-top">
          <span>
            <i />
            CAM 01 <em>·</em> 35 MM
          </span>
          <span className="m-framecount">{timecode(time)}</span>
        </div>
        <div className="m-world-label">
          <span className="m-label-rule" />
          <small>PERFORMER 01</small>
          <strong>{CAST[film.actor].en}</strong>
          <p>
            {CLIPS[segment.motion].name}
            <i />
            هيكل عظمي متحرك
          </p>
        </div>
        <div className="m-rig-info">
          <span>
            <Move3d size={13} />
            <b>{stats?.bones ?? CAST[film.actor].bones}</b> مفصل
          </span>
          <small>
            <Check size={11} /> حركة مفاصل فعلية
          </small>
        </div>
        <div className="m-orbit-hint">
          <Orbit size={12} />
          اسحب لتدوير الكاميرا <i /> قرّب بإصبعين
        </div>
        {loading && (
          <div className="m-stage-loading">
            <div className="m-load-symbol">
              <LoaderCircle size={30} className="m-spin" />
            </div>
            <strong>تجهيز الهيكل والحركات</strong>
            <span>النموذج يُحمّل مرة واحدة، ثم يعمل محليًا</span>
          </div>
        )}
        {error && (
          <div className="m-stage-error" role="alert">
            <TriangleAlert size={26} />
            <p>{error}</p>
            <button onClick={() => setRetry((v) => v + 1)}>
              إعادة المحاولة
            </button>
          </div>
        )}
      </div>
    </section>
  );
}
