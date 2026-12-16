"use client";
import { useState } from "react";
import {
  ArrowLeft,
  Plus,
  Search,
  Check,
  Play,
  Move3d,
  PersonStanding,
  Footprints,
  SlidersHorizontal,
} from "lucide-react";
import { CAST, CLIPS, supported, type CastId, type MotionId } from "./model";
import { MotionIcon } from "./Icons";
export function MotionCard({
  id,
  active,
  allowed,
  choose,
  add,
  small = false,
}: {
  id: MotionId;
  active: boolean;
  allowed: boolean;
  choose: () => void;
  add: () => void;
  small?: boolean;
}) {
  const d = CLIPS[id];
  return (
    <article
      className={
        "m-motion-card " +
        (active ? "is-active " : "") +
        (small ? "compact " : "") +
        (!allowed ? "is-unavailable" : "")
      }
      style={{ "--motion-color": d.color } as React.CSSProperties}
    >
      <button
        className="m-motion-preview"
        onClick={choose}
        disabled={!allowed}
        aria-label={`معاينة ${d.name}`}
      >
        <span className="m-pose-art">
          <MotionIcon motion={id} size={small ? 33 : 43} />
        </span>
        <img
          src={`/motion/previews/${id}.webp`}
          alt=""
          onError={(e) => {
            e.currentTarget.style.display = "none";
          }}
          loading="lazy"
        />
        <span className="m-card-corner">
          {active ? <Check size={11} /> : <Play size={10} />}
        </span>
        <span className="m-motion-length">{d.seconds}s</span>
      </button>
      <div className="m-motion-meta">
        <button className="m-card-label" onClick={choose} disabled={!allowed}>
          <strong>{d.name}</strong>
          <small>{d.en}</small>
        </button>
        <button
          className="m-add-motion"
          disabled={!allowed}
          title={`إضافة ${d.name}`}
          aria-label={`إضافة ${d.name}`}
          onClick={add}
        >
          <Plus size={14} />
        </button>
      </div>
      {!allowed && <p className="m-unavailable">غير متاحة لهذا الهيكل</p>}
    </article>
  );
}
export function MotionShelf({
  actor,
  current,
  onMotion,
  onAdd,
  openAll,
}: {
  actor: CastId;
  current: MotionId;
  onMotion: (id: MotionId) => void;
  onAdd: (id: MotionId) => void;
  openAll: () => void;
}) {
  const ids: MotionId[] = [
    "walk",
    "run",
    "wave",
    "jump",
    "dance",
    "sit",
    "idle",
  ];
  return (
    <section className="m-shelf">
      <header>
        <div>
          <PersonStanding size={16} />
          <h2>مكتبة الحركة</h2>
          <span>14 حركة جاهزة</span>
        </div>
        <button onClick={openAll}>
          عرض الكل <ArrowLeft size={13} />
        </button>
      </header>
      <div className="m-motion-strip">
        {ids.map((id) => (
          <MotionCard
            key={id}
            id={id}
            small
            active={current === id}
            allowed={supported(actor, id)}
            choose={() => onMotion(id)}
            add={() => onAdd(id)}
          />
        ))}
      </div>
    </section>
  );
}
export function MotionLibrary({
  actor,
  current,
  onMotion,
  onAdd,
}: {
  actor: CastId;
  current: MotionId;
  onMotion: (id: MotionId) => void;
  onAdd: (id: MotionId) => void;
}) {
  const [group, setGroup] = useState("الكل"),
    [query, search] = useState("");
  const rows = (Object.keys(CLIPS) as MotionId[]).filter(
    (id) =>
      (group === "الكل" || CLIPS[id].group === group) &&
      `${CLIPS[id].name} ${CLIPS[id].en}`
        .toLowerCase()
        .includes(query.toLowerCase()),
  );
  return (
    <section className="m-library-space">
      <div className="m-library-summary">
        <span className="m-summary-symbol">
          <Move3d size={25} />
        </span>
        <div>
          <p className="m-eyebrow">MOTION CLIP LIBRARY</p>
          <h2>الأداء محفوظ. أنت تختار اللحظة.</h2>
          <p>مقاطع تحرّك الهيكل العظمي، قابلة للمزج وتغيير السرعة والتوقيت.</p>
        </div>
        <span className="m-big-count">
          14<small>مقطعًا</small>
        </span>
      </div>
      <div className="m-library-filters">
        <div>
          {["الكل", "تنقّل", "تعبير", "أداء"].map((g) => (
            <button
              className={group === g ? "active" : ""}
              key={g}
              onClick={() => setGroup(g)}
            >
              {g}
            </button>
          ))}
        </div>
        <label>
          <Search size={15} />
          <input
            value={query}
            onChange={(e) => search(e.target.value)}
            placeholder="ابحث عن حركة…"
            aria-label="البحث في الحركات"
          />
        </label>
      </div>
      {CAST[actor].rig === "human" && (
        <p className="m-info-note">
          سليم يحمل دورة مشي واحدة فقط. اختر أطلس أو نوفا لاستخدام المقاطع
          الأربعة عشر.
        </p>
      )}
      <div className="m-motion-grid">
        {rows.map((id) => (
          <MotionCard
            id={id}
            key={id}
            active={current === id}
            allowed={supported(actor, id)}
            choose={() => onMotion(id)}
            add={() => onAdd(id)}
          />
        ))}
      </div>
      {!rows.length && (
        <div className="m-empty">
          <Search />
          <strong>لا توجد حركة بهذا الاسم</strong>
          <button
            onClick={() => {
              search("");
              setGroup("الكل");
            }}
          >
            عرض جميع الحركات
          </button>
        </div>
      )}
    </section>
  );
}
