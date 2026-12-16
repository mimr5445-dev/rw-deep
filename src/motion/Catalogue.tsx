"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Aperture,
  AudioLines,
  Box,
  Check,
  Focus,
  Layers3,
  Lightbulb,
  Move3d,
  Orbit,
  Palette,
  PersonStanding,
  Plus,
  Search,
  Volume2,
  VolumeX,
} from "lucide-react";
import {
  ACTORS,
  CAMERA_MOVES,
  CAST,
  CLIPS,
  INITIAL,
  LENSES,
  LIGHTS,
  LOOKS,
  PROPS,
  SETS,
  SOUNDS,
  VIEWS,
  supported,
  type CameraMoveId,
  type CastId,
  type LightId,
  type LookId,
  type MotionFilm,
  type MotionId,
  type PropId,
  type SetId,
  type SoundId,
  type ViewId,
} from "./model";
import { MotionAudio } from "./audio";
import { MotionCard } from "./Library";

type Category =
  | "characters"
  | "motions"
  | "sets"
  | "camera"
  | "lighting"
  | "props"
  | "sound"
  | "looks";
const GROUPS: {
  id: Category;
  label: string;
  icon: typeof Box;
  count: string;
}[] = [
  {
    id: "characters",
    label: "الشخصيات",
    icon: PersonStanding,
    count: "الوجوه والهياكل",
  },
  { id: "motions", label: "الحركات", icon: Move3d, count: "مقاطع GLB" },
  {
    id: "sets",
    label: "بيئات التصوير",
    icon: Layers3,
    count: "بلاتوهات ثلاثية",
  },
  { id: "camera", label: "الكاميرا", icon: Aperture, count: "تكوين ومسار" },
  { id: "lighting", label: "الإضاءة", icon: Lightbulb, count: "مخططات ضوء" },
  { id: "props", label: "ديكور المشهد", icon: Box, count: "قطع مجسّمة" },
  { id: "sound", label: "الصوت", icon: AudioLines, count: "أصول محلية" },
  { id: "looks", label: "المظاهر", icon: Palette, count: "معالجة لونية" },
];
export function AssetLibrary({
  film,
  current,
  onActor,
  onMotion,
  onAddMotion,
  onSet,
  onView,
  onLens,
  onCameraMove,
  onLight,
  onLook,
  onSound,
  onProp,
  notify,
}: {
  film: MotionFilm;
  current: MotionId;
  onActor: (id: CastId) => void;
  onMotion: (id: MotionId) => void;
  onAddMotion: (id: MotionId) => void;
  onSet: (id: SetId) => void;
  onView: (id: ViewId) => void;
  onLens: (id: ViewId, n: number) => void;
  onCameraMove: (id: CameraMoveId) => void;
  onLight: (id: LightId) => void;
  onLook: (id: LookId) => void;
  onSound: (id: SoundId) => void;
  onProp: (id: PropId) => void;
  notify: (m: string) => void;
}) {
  const [category, setCategory] = useState<Category>("characters"),
    [query, setQuery] = useState(""),
    [audition, setAudition] = useState<SoundId | null>(null),
    audio = useRef<MotionAudio | null>(null),
    timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
      audio.current?.dispose();
    },
    [],
  );
  const count = useMemo(
    () => ({
      characters: Object.keys(ACTORS).length,
      motions: Object.keys(CLIPS).filter((i) =>
        supported(film.actor, i as MotionId),
      ).length,
      sets: Object.keys(SETS).length,
      camera: Object.keys(VIEWS).length + Object.keys(CAMERA_MOVES).length,
      lighting: Object.keys(LIGHTS).length,
      props: Object.keys(PROPS).length,
      sound: Object.keys(SOUNDS).length,
      looks: Object.keys(LOOKS).length,
    }),
    [film.actor],
  );
  const norm = (text: string) => text.toLocaleLowerCase("ar");
  const matches = (...v: string[]) =>
    !query.trim() || norm(v.join(" ")).includes(norm(query.trim()));
  const stop = () => {
    if (timer.current) clearTimeout(timer.current);
    timer.current = null;
    audio.current?.dispose();
    audio.current = null;
    setAudition(null);
  };
  const listen = async (id: SoundId) => {
    if (audition === id) {
      stop();
      return;
    }
    stop();
    if (id === "silent") {
      notify("الصمت اختيار مشهدي؛ لا يحتوي أصلًا صوتيًا.");
      return;
    }
    try {
      const engine = new MotionAudio();
      audio.current = engine;
      await engine.prepare(id);
      const sampleFilm: MotionFilm = {
        ...INITIAL,
        sound: id,
        soundVolume: 0.72,
        segments: [
          { id: "audio-preview", motion: "idle", duration: 8, speed: 1 },
        ],
      };
      engine.play(sampleFilm, 0);
      setAudition(id);
      timer.current = setTimeout(stop, 7600);
    } catch (e) {
      stop();
      notify(e instanceof Error ? e.message : "تعذرت معاينة هذا الصوت.");
    }
  };
  return (
    <main className="m-catalog-room">
      <header className="m-catalog-hero">
        <div className="m-catalog-emblem">
          <Layers3 size={30} />
          <i />
        </div>
        <div className="m-catalog-hero-copy">
          <span className="m-eyebrow">RAKAN MOTION / MASTER ASSET LIBRARY</span>
          <h1>المكتبة الإنتاجية</h1>
          <p>
            الأصل نفسه ينتقل من الكتالوج إلى المشهد. ابحث، استمع، واختر ما يترك
            أثرًا على الإطار.
          </p>
        </div>
        <div className="m-catalog-total">
          <strong>
            {Object.keys(ACTORS).length +
              Object.keys(CLIPS).length +
              Object.keys(SETS).length +
              Object.keys(PROPS).length +
              Object.keys(SOUNDS).length +
              Object.keys(VIEWS).length +
              Object.keys(LIGHTS).length +
              Object.keys(LOOKS).length}
          </strong>
          <span>مدخلًا مفهرسًا</span>
          <small>8 أقسام</small>
        </div>
      </header>
      <div className="m-library-toolbar">
        <div className="m-library-tabs">
          {GROUPS.map((g) => (
            <button
              key={g.id}
              className={category === g.id ? "active" : ""}
              onClick={() => {
                stop();
                setCategory(g.id);
              }}
            >
              <g.icon size={15} />
              <span>{g.label}</span>
              <b>{count[g.id]}</b>
            </button>
          ))}
        </div>
        <label className="m-catalog-search">
          <Search size={15} />
          <input
            aria-label="البحث في المكتبة"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="ابحث بالاسم أو الوظيفة…"
          />
          {query && (
            <button aria-label="مسح البحث" onClick={() => setQuery("")}>
              ×
            </button>
          )}
        </label>
      </div>
      {category === "characters" && (
        <section className="m-catalog-section">
          <div className="m-section-heading">
            <span>
              <PersonStanding size={16} /> الوجوه والهياكل
            </span>
            <b>3 RIGS · 6 LOOKS</b>
          </div>
          <p className="m-catalog-note">
            الوجوه الثلاثة تمثل هيكلين حقيقيين: GLB آلي قابل لـ14 حركة، وGLB
            بشري بدورة مشي واحدة. أطلس ونوفا وجمر ويشم وأونيكس وشموس تنويعات
            طلاء للهيكل نفسه وليست نماذج مستقلة.
          </p>
          <div className="m-asset-grid character-grid">
            {(Object.keys(CAST) as CastId[])
              .filter((id) =>
                matches(
                  CAST[id].name,
                  CAST[id].en,
                  CAST[id].role,
                  CAST[id].desc,
                  id,
                ),
              )
              .map((id) => {
                const a = CAST[id],
                  active = film.actor === id;
                return (
                  <article
                    className={
                      "m-character-asset " + (active ? "selected" : "")
                    }
                    key={id}
                  >
                    <div
                      className="m-actor-thumbnail"
                      style={
                        { "--actor-color": a.color } as React.CSSProperties
                      }
                    >
                      <img
                        src={`/motion/previews/portrait-${id}.webp`}
                        alt={a.name}
                        loading="lazy"
                        onError={(e) => {
                          e.currentTarget.src = `/motion/previews/portrait-${(a.variantOf ?? id === "salim") ? "salim" : "atlas"}.webp`;
                        }}
                      />
                      <span className="m-character-bones">
                        <Move3d size={11} />
                        {a.bones} مفصل
                      </span>
                      {a.variantOf && (
                        <span className="m-variant-badge">COLORWAY</span>
                      )}
                    </div>
                    <div className="m-asset-body">
                      <span className="m-asset-en">
                        {a.en} · {a.rig === "robot" ? "43 JOINTS" : "19 JOINTS"}
                      </span>
                      <h3>{a.name}</h3>
                      <p>{a.desc}</p>
                      <span className="m-rig-name">{a.role}</span>
                      <button
                        className="m-asset-apply"
                        onClick={() => {
                          onActor(id);
                          notify(`اختيرت ${a.name} من مكتبة الهياكل.`);
                        }}
                      >
                        <Check size={13} />
                        {active ? "مستخدمة في المسرح" : "استخدام الشخصية"}
                        <span>
                          <Plus size={12} />
                        </span>
                      </button>
                    </div>
                  </article>
                );
              })}
          </div>
        </section>
      )}
      {category === "motions" && (
        <section className="m-catalog-section">
          <div className="m-section-heading">
            <span>
              <Move3d size={16} /> مقاطع الحركة الفعلية
            </span>
            <b>{count.motions} متاحة للهيكل الحالي</b>
          </div>
          <p className="m-catalog-note">
            اختر معاينة لتطبيق المقطع على اللقطة المحددة، أو + لإضافته إلى نهاية
            خط الأداء. تُستدعى أسماء GLB المحفوظة؛ لا نركّب حركة وهمية من الاسم
            وحده.
          </p>
          <div className="m-motion-library-grid">
            {(Object.keys(CLIPS) as MotionId[])
              .filter((id) =>
                matches(CLIPS[id].name, CLIPS[id].en, CLIPS[id].group, id),
              )
              .map((id) => (
                <div key={id} className="m-motion-library-card">
                  <MotionCard
                    id={id}
                    active={current === id}
                    allowed={supported(film.actor, id)}
                    choose={() => {
                      onMotion(id);
                      notify(`طُبّق ${CLIPS[id].name} على المقطع الحالي.`);
                    }}
                    add={() => {
                      onAddMotion(id);
                      notify(`أُضيف ${CLIPS[id].name} إلى خط الأداء.`);
                    }}
                  />
                  <div className="m-clip-info">
                    <span>
                      {CLIPS[id].group}
                      <i />
                      المقطع: {CLIPS[id].clip}
                    </span>
                    <span>
                      {CLIPS[id].seconds}s نموذجية ·{" "}
                      {CLIPS[id].loop ? "دوري" : "نهاية محددة"}
                    </span>
                  </div>
                </div>
              ))}
          </div>
        </section>
      )}
      {category === "sets" && (
        <section className="m-catalog-section">
          <div className="m-section-heading">
            <span>
              <Layers3 size={16} /> بلاتوهات المشاهد
            </span>
            <b>{count.sets} مشاهد ثلاثية الأبعاد</b>
          </div>
          <div className="m-asset-grid">
            {(Object.keys(SETS) as SetId[])
              .filter((id) =>
                matches(SETS[id].name, SETS[id].en, SETS[id].desc, id),
              )
              .map((id, i) => (
                <article
                  className={
                    "m-set-asset " + (film.set === id ? "selected" : "")
                  }
                  key={id}
                >
                  <div className={`m-asset-stage-preview stage-${id}`}>
                    <div>
                      <span>{String(i + 1).padStart(2, "0")} / SET</span>
                      <strong>{SETS[id].en}</strong>
                    </div>
                    <i />
                    <b />
                  </div>
                  <div className="m-asset-body">
                    <h3>{SETS[id].name}</h3>
                    <p>{SETS[id].desc}</p>
                    <button
                      className="m-asset-apply"
                      onClick={() => {
                        onSet(id);
                        notify(`أُسند بلاتوه ${SETS[id].name} إلى المسرح.`);
                      }}
                    >
                      <Check size={13} />
                      {film.set === id ? "البلاتوه الحالي" : "تعيين البلاتوه"}
                      <span>
                        <Plus size={12} />
                      </span>
                    </button>
                  </div>
                </article>
              ))}
          </div>
        </section>
      )}
      {category === "camera" && (
        <section className="m-catalog-section">
          <div className="m-section-heading">
            <span>
              <Aperture /> كاميرات التكوين
            </span>
            <b>14 زاوية · 10 مسارات زمنية</b>
          </div>
          <p className="m-catalog-note">
            الزاوية ومسار الحركة منفصلان: اختر تكوين المشهد، ثم حدد كيف تسافر
            الكاميرا أثناء المقطع المحدد. أبعاد العدسة تغيّر مجال الرؤية فعليًا.
          </p>
          <div className="m-asset-grid camera-grid">
            {(Object.keys(VIEWS) as ViewId[])
              .filter((id) => matches(VIEWS[id], id, CAMERA_GUIDE[id]))
              .map((id, i) => (
                <article
                  className={
                    "m-camera-asset " +
                    ((film.segments[0]?.view ?? film.view) === id
                      ? "selected"
                      : "")
                  }
                  key={id}
                >
                  <div className={"m-camera-visual cam-" + id}>
                    <div className="m-frame-ratio">
                      <i />
                      <i />
                      <i />
                    </div>
                    <span>{String(i + 1).padStart(2, "0")} / FRAME</span>
                  </div>
                  <div className="m-asset-body">
                    <span className="m-asset-en">VIEW PRESET</span>
                    <h3>{VIEWS[id]}</h3>
                    <p>{CAMERA_GUIDE[id]}</p>
                    <button
                      className="m-asset-apply"
                      onClick={() => {
                        onView(id);
                        notify(`تكوين ${VIEWS[id]} مطبق على المقطع المحدد.`);
                      }}
                    >
                      <Focus size={13} />
                      استخدام في اللقطة
                      <span>
                        <Check size={12} />
                      </span>
                    </button>
                  </div>
                </article>
              ))}
          </div>
          <div className="m-camera-move-library">
            <div className="m-section-heading">
              <span>
                <Orbit size={15} /> مسارات الكاميرا المحفوظة
              </span>
              <b>{Object.keys(CAMERA_MOVES).length} حركة</b>
            </div>
            <div className="m-camera-move-grid">
              {(Object.keys(CAMERA_MOVES) as CameraMoveId[])
                .filter((id) => matches(CAMERA_MOVES[id], id))
                .map((id) => (
                  <button
                    key={id}
                    className={
                      (film.segments[0]?.cameraMove ?? "static") === id
                        ? "active"
                        : ""
                    }
                    onClick={() => {
                      onCameraMove(id);
                      notify(`أُسند مسار ${CAMERA_MOVES[id]}.`);
                    }}
                  >
                    <Aperture />
                    <span>{CAMERA_MOVES[id]}</span>
                    <small>{CAMERA_MOVE_GUIDE[id]}</small>
                    <Check size={12} />
                  </button>
                ))}
            </div>
          </div>
          <div className="m-lens-library">
            <span>
              <Aperture size={14} /> العدسات الفعلية
            </span>
            {LENSES.map((n) => (
              <button
                key={n}
                className={(film.segments[0]?.lens ?? 35) === n ? "active" : ""}
                onClick={() => onLens(film.segments[0]?.view ?? film.view, n)}
              >
                <b>{n}</b>mm
              </button>
            ))}
          </div>
        </section>
      )}
      {category === "lighting" && (
        <section className="m-catalog-section">
          <div className="m-section-heading">
            <span>
              <Lightbulb size={16} /> مخططات الإضاءة
            </span>
            <b>8 RIGS</b>
          </div>
          <div className="m-asset-grid lighting-grid">
            {(Object.keys(LIGHTS) as LightId[])
              .filter((id) =>
                matches(LIGHTS[id].name, LIGHTS[id].en, LIGHTS[id].description),
              )
              .map((id, i) => (
                <article
                  className={
                    "m-light-asset " +
                    ((film.lighting ?? "softbox") === id ? "selected" : "")
                  }
                  key={id}
                >
                  <div
                    className={"m-light-swatch rig-" + id}
                    style={
                      {
                        "--key": LIGHTS[id].key,
                        "--fill": LIGHTS[id].fill,
                      } as React.CSSProperties
                    }
                  >
                    <i />
                    <b>{String(i + 1).padStart(2, "0")}</b>
                    <span>KEY + FILL</span>
                  </div>
                  <div className="m-asset-body">
                    <span className="m-asset-en">
                      {LIGHTS[id].en} · {LIGHTS[id].intensity.toFixed(1)} LUX
                    </span>
                    <h3>{LIGHTS[id].name}</h3>
                    <p>{LIGHTS[id].description}</p>
                    <button
                      className="m-asset-apply"
                      onClick={() => onLight(id)}
                    >
                      <Lightbulb size={13} />
                      تطبيق الإضاءة
                      <span>
                        <Check size={12} />
                      </span>
                    </button>
                  </div>
                </article>
              ))}
          </div>
          <div className="m-camera-move-library">
            <div className="m-section-heading">
              <span>
                <Palette size={15} /> درجات اللون النهائية
              </span>
              <b>6 GRADES</b>
            </div>
            <div className="m-look-grid">
              {(Object.keys(LOOKS) as LookId[])
                .filter((id) => matches(LOOKS[id].name, LOOKS[id].en))
                .map((id) => (
                  <button
                    key={id}
                    className={(film.look ?? "neutral") === id ? "active" : ""}
                    style={{ "--grade": LOOKS[id].tint } as React.CSSProperties}
                    onClick={() => onLook(id)}
                  >
                    <i />
                    <span>{LOOKS[id].name}</span>
                    <small>{LOOKS[id].en}</small>
                  </button>
                ))}
            </div>
          </div>
        </section>
      )}
      {category === "looks" && (
        <section className="m-catalog-section">
          <div className="m-section-heading">
            <span>
              <Palette size={16} /> مظاهر الإخراج
            </span>
            <b>{count.looks} معالجة</b>
          </div>
          <div className="m-look-grid big">
            {(Object.keys(LOOKS) as LookId[])
              .filter((id) => matches(LOOKS[id].name, LOOKS[id].en))
              .map((id) => (
                <button
                  key={id}
                  className={(film.look ?? "neutral") === id ? "active" : ""}
                  style={{ "--grade": LOOKS[id].tint } as React.CSSProperties}
                  onClick={() => onLook(id)}
                >
                  <i />
                  <span>{LOOKS[id].name}</span>
                  <small>
                    {LOOKS[id].en} · EV {LOOKS[id].exposure.toFixed(2)}
                  </small>
                </button>
              ))}
          </div>
          <p className="m-catalog-note">
            المظهر يعالج إخراج الألوان والتعريض، ولا يغير أصل الشخصية أو هيئتها
            العظمية.
          </p>
        </section>
      )}
      {category === "props" && (
        <section className="m-catalog-section">
          <div className="m-section-heading">
            <span>
              <Box size={16} /> ديكور ثلاثي الأبعاد
            </span>
            <b>{count.props} قطعة هندسية</b>
          </div>
          <p className="m-catalog-note">
            كل عنصر مركب من مجسمات وأجزاء 3D، وليس ملصقًا أو صورة سطحية. أضفه ثم
            انتقل إلى استوديو المشهد للمسة تحدد موضعه.
          </p>
          <div className="m-asset-grid props-grid">
            {(Object.keys(PROPS) as PropId[])
              .filter((id) =>
                matches(
                  PROPS[id].name,
                  PROPS[id].en,
                  PROPS[id].description,
                  id,
                ),
              )
              .map((id, n) => (
                <article className="m-prop-asset" key={id}>
                  <div
                    className="m-prop-visual"
                    style={
                      { "--prop-color": PROPS[id].color } as React.CSSProperties
                    }
                  >
                    <div className={"prop-render prop-" + id}>
                      <i />
                      <i />
                      <i />
                      <b />
                    </div>
                    <span className="m-asset-en">
                      {PROPS[id].kind.toUpperCase()} /{" "}
                      {String(n + 1).padStart(2, "0")}
                    </span>
                  </div>
                  <div className="m-asset-body">
                    <h3>{PROPS[id].name}</h3>
                    <p>{PROPS[id].description}</p>
                    <button
                      className="m-asset-apply"
                      onClick={() => {
                        onProp(id);
                        notify(
                          `أُضيف ${PROPS[id].name}؛ المس خشبة التصوير لتحديد موضعه.`,
                        );
                      }}
                    >
                      <Plus size={14} />
                      إضافة إلى المشهد
                      <span>
                        <Move3d size={12} />
                      </span>
                    </button>
                  </div>
                </article>
              ))}
          </div>
        </section>
      )}
      {category === "sound" && (
        <section className="m-catalog-section">
          <div className="m-section-heading">
            <span>
              <AudioLines size={16} /> مكتبة الصوت
            </span>
            <b>{count.sound} أصول محلية</b>
          </div>
          <p className="m-catalog-note">
            الأصوات مولّدة/مركّبة للمشروع محليًا ومرافقة لوصف دلالي. استمع للأصل أو
            عيّنه للمشهد؛ ملف الصوت نفسه يدخل في تصدير الحركة.
          </p>
          <div className="m-sound-library-grid">
            {(Object.keys(SOUNDS) as SoundId[])
              .filter((id) =>
                matches(SOUNDS[id].name, SOUNDS[id].en, SOUNDS[id].description),
              )
              .map((id, i) => (
                <SoundCard
                  id={id}
                  index={i}
                  film={film}
                  selected={film.sound === id}
                  notify={notify}
                  choose={() => onSound(id)}
                  key={id}
                />
              ))}
          </div>
        </section>
      )}
    </main>
  );
}

function SoundCard({
  id,
  index,
  film,
  selected,
  notify,
  choose,
}: {
  id: SoundId;
  index: number;
  film: MotionFilm;
  selected: boolean;
  notify: (m: string) => void;
  choose: () => void;
}) {
  const [player, setPlayer] = useState(false);
  const audio = useRef<MotionAudio | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
      audio.current?.dispose();
    },
    [],
  );
  const listen = async () => {
    if (player) {
      audio.current?.dispose();
      audio.current = null;
      if (timer.current) clearTimeout(timer.current);
      setPlayer(false);
      return;
    }
    try {
      const a = new MotionAudio();
      audio.current = a;
      await a.prepare(id);
      const test: MotionFilm = {
        ...film,
        sound: id,
        segments: [{ id: "audition", motion: "idle", duration: 7, speed: 1 }],
      };
      a.play(test, 0);
      setPlayer(true);
      timer.current = setTimeout(() => {
        a.dispose();
        audio.current = null;
        setPlayer(false);
      }, 6800);
    } catch (e) {
      notify(e instanceof Error ? e.message : "تعذرت المعاينة.");
    }
  };
  return (
    <article className={"m-sound-card " + (selected ? "selected" : "")}>
      <button
        className="m-sound-preview"
        onClick={() => void listen()}
        aria-label={player ? "إيقاف المعاينة" : `استمع ${SOUNDS[id].name}`}
      >
        <div className={"m-sound-art sound-" + id}>
          {Array.from({ length: 30 }, (_, i) => (
            <i
              key={i}
              style={{
                height:
                  id === "silent"
                    ? 2
                    : 5 +
                      Math.abs(
                        Math.sin(i * 0.57 + index) * Math.cos(i * 0.19),
                      ) *
                        43,
              }}
            />
          ))}
          <span>{player ? "■" : "▶"}</span>
        </div>
      </button>
      <div className="m-sound-copy">
        <div className="m-asset-en">
          {SOUNDS[id].en} · {SOUNDS[id].group}
        </div>
        <h3>{SOUNDS[id].name}</h3>
        <p>{SOUNDS[id].description}</p>
        <div>
          <button className="m-sound-listen" onClick={() => void listen()}>
            {player ? <VolumeX size={12} /> : <Volume2 size={12} />}{" "}
            {player ? "إيقاف" : "استماع"}
          </button>
          <button className="m-asset-select" onClick={choose}>
            {selected ? <Check size={12} /> : <Plus size={12} />}{" "}
            {selected ? "محدد" : "استخدام"}
          </button>
        </div>
      </div>
    </article>
  );
}
const CAMERA_GUIDE: Record<ViewId, string> = {
  director: "تكوين مخرج متوازن؛ كاميرا مرجعية كاملة.",
  front: "واجهة مباشرة وقراءة واضحة للشخصية.",
  side: "ملف جانبي يوضح عمق الحركة.",
  back: "من الخلف لمتابعة اتجاه الخطوة.",
  orbit: "مسار حلقي مستمر حول نقطة الأداء.",
  wide: "مساحة المشهد والشخصية معًا.",
  close: "تقريب بنيوي يوجّه النظر إلى الحركة.",
  low: "زاوية منخفضة توحي بارتفاع الشخصية.",
  high: "إطلالة عالية تكشف أرضية المنصة.",
  overShoulder: "تأطير من خلف الكتف.",
  profile: "جانبية مباشرة لمحاذاة الجسم.",
  crane: "موضع مرتفع للنظر إلى منصة الأداء.",
  dutch: "زاوية مائلة لرفع التوتر البصري.",
  follow: "عدسة تتبع موضع الشخصية.",
};
const CAMERA_MOVE_GUIDE: Record<CameraMoveId, string> = {
  static: "ثبّت الكادر.",
  dollyIn: "تقترب تدريجيًا.",
  dollyOut: "توسّع الإطار تدريجيًا.",
  orbitLeft: "يدور حول الأداء يسارًا.",
  orbitRight: "يدور حول الأداء يمينًا.",
  crane: "يرتفع أو يهبط.",
  pan: "يكشف الفضاء أفقيًا.",
  follow: "يتبع موضع الجذر.",
  handheld: "اهتزاز محمول خفيف.",
  reveal: "يكشف المشهد من طرفه.",
};
