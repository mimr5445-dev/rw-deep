"use client";
import { useRef, useState, type PointerEvent } from "react";
import {
  AudioLines,
  Clapperboard,
  Clock3,
  Undo2,
  Redo2,
  Plus,
} from "lucide-react";
import { CLIPS, totalTime, timecode, type MotionFilm } from "./model";
import { MotionIcon } from "./Icons";
export function MotionTimeline({
  film,
  time,
  index,
  seek,
  add,
  undo,
  redo,
  canUndo,
  canRedo,
}: {
  film: MotionFilm;
  time: number;
  index: number;
  seek: (n: number) => void;
  add: () => void;
  undo: () => void;
  redo: () => void;
  canUndo: boolean;
  canRedo: boolean;
}) {
  const ruler = useRef<HTMLDivElement>(null),
    dragging = useRef(false),
    total = totalTime(film);
  const at = (e: PointerEvent) => {
    if (!ruler.current) return;
    const r = ruler.current.getBoundingClientRect();
    seek(
      Math.max(0, Math.min(total, ((e.clientX - r.left) / r.width) * total)),
    );
  };
  let begin = 0;
  return (
    <section className="m-timeline">
      <header>
        <div>
          <Clapperboard size={16} />
          <h2>خط الأداء</h2>
          <span className="m-mono">SEQUENCE</span>
          <b>{film.segments.length} حركات</b>
        </div>
        <div className="m-history">
          <button
            disabled={!canUndo}
            onClick={undo}
            title="تراجع"
            aria-label="تراجع"
          >
            <Undo2 size={15} />
          </button>
          <button
            disabled={!canRedo}
            onClick={redo}
            title="إعادة"
            aria-label="إعادة"
          >
            <Redo2 size={15} />
          </button>
          <i />
          <span className="m-mono">{total.toFixed(1)} SEC</span>
        </div>
      </header>
      <div className="m-track-layout">
        <div className="m-track-titles">
          <span>
            <Clock3 size={12} />
          </span>
          <div>
            <Clapperboard size={15} />
            <small>
              حركة<b>MOTION</b>
            </small>
          </div>
          <div>
            <AudioLines size={15} />
            <small>
              صوت<b>AUDIO</b>
            </small>
          </div>
        </div>
        <div className="m-track-scroll" dir="ltr">
          <div className="m-track-body">
            <div
              className="m-ruler"
              ref={ruler}
              onPointerDown={(e) => {
                dragging.current = true;
                e.currentTarget.setPointerCapture(e.pointerId);
                at(e);
              }}
              onPointerMove={(e) => {
                if (dragging.current) at(e);
              }}
              onPointerUp={() => (dragging.current = false)}
              onPointerCancel={() => (dragging.current = false)}
            >
              {Array.from({ length: 7 }, (_, i) => (
                <span key={i} style={{ left: `${(i / 6) * 100}%` }}>
                  {timecode((total * i) / 6).slice(0, 5)}
                </span>
              ))}
            </div>
            <div className="m-clip-track">
              {film.segments.map((s, i) => {
                const start = begin;
                begin += s.duration;
                const def = CLIPS[s.motion];
                return (
                  <button
                    key={s.id}
                    className={"m-segment " + (index === i ? "selected" : "")}
                    style={
                      {
                        flex: s.duration,
                        "--clip-color": def.color,
                      } as React.CSSProperties
                    }
                    onClick={() => seek(start)}
                    title={`${def.name} · ${s.duration}s`}
                    aria-label={`اختيار الحركة ${i + 1}: ${def.name}`}
                  >
                    <span className="m-mini-num">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <MotionIcon motion={s.motion} size={17} />
                    <span className="m-segment-name" dir="rtl">
                      {def.name}
                    </span>
                  </button>
                );
              })}
            </div>
            <div className="m-audio-track" aria-label="طبقة الصوت">
              <svg
                viewBox="0 0 900 25"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                {Array.from({ length: 180 }, (_, i) => {
                  const height =
                    film.sound === "silent"
                      ? 1
                      : film.sound === "steps"
                        ? i % 9 < 3
                          ? 5 + (i % 3) * 5
                          : 1
                        : 3 +
                          Math.abs(Math.sin(i * 0.73) * Math.cos(i * 0.13)) *
                            18;
                  return (
                    <path
                      key={i}
                      d={`M${i * 5 + 1} ${(25 - height) / 2}v${height}`}
                      strokeWidth="1.7"
                    />
                  );
                })}
              </svg>
              <span>
                {film.sound === "steps"
                  ? "خطوات متزامنة"
                  : film.sound === "score"
                    ? "موسيقى الرحلة"
                    : film.sound === "wind"
                      ? "أجواء هادئة"
                      : "صمت"}
              </span>
            </div>
            <div
              className="m-timeline-playhead"
              style={{ left: `${Math.min(99.9, (time / total) * 100)}%` }}
            >
              <i />
            </div>
          </div>
        </div>
        <button
          className="m-track-add"
          title="إضافة حركة"
          aria-label="إضافة حركة للخط الزمني"
          onClick={add}
        >
          <Plus size={19} />
        </button>
      </div>
      <footer>
        <span>
          <i /> مزج سلس بين الحركات
        </span>
        <span className="m-mono">
          30 FPS <b>·</b> {timecode(total)}
        </span>
      </footer>
    </section>
  );
}
