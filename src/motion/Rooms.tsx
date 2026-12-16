"use client";
import {
  useEffect,
  useRef,
  useState,
  type ReactNode,
  type CSSProperties,
} from "react";
import {
  Aperture,
  AudioLines,
  Bone,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clapperboard,
  Camera,
  Focus,
  Layers3,
  Lightbulb,
  Move3d,
  Music2,
  Orbit,
  PersonStanding,
  Plus,
  Search,
  SlidersHorizontal,
  Speaker,
  Trash2,
  Volume2,
  VolumeX,
  Wind,
  Box as BoxIcon,
} from "lucide-react";
import {
  ACTORS,
  CAMERA_MOVES,
  CAST,
  CLIPS,
  LENSES,
  LIGHTS,
  LOOKS,
  PROPS,
  SETS,
  SOUNDS,
  VIEWS,
  sample,
  supported,
  type CastId,
  type CameraMoveId,
  type LightId,
  type LookId,
  type MotionFilm,
  type MotionId,
  type PropId,
  type SetId,
  type ViewId,
  type PropPlacement,
  type SoundId,
} from "./model";
import { MotionIcon } from "./Icons";
import { Stage } from "./Stage";
import type { MotionWorld, WorldStats } from "./world";
import { MotionCard } from "./Library";
import { MotionAudio } from "./audio";

export function LiveStage({
  film,
  time,
  bones = false,
  grid = true,
  ready,
  provide,
  notify,
  placing = false,
  onPlace,
}: {
  film: MotionFilm;
  time: number;
  bones?: boolean;
  grid?: boolean;
  ready: (s: WorldStats) => void;
  provide: (w: MotionWorld | null) => void;
  notify: (s: string) => void;
  placing?: boolean;
  onPlace?: (x: number, z: number) => void;
}) {
  return (
    <Stage
      film={film}
      time={time}
      bones={bones}
      grid={grid}
      ready={ready}
      provide={provide}
      notify={notify}
      placing={placing}
      onPlace={onPlace}
    />
  );
}

function RoomPreview({
  film,
  time,
  ready,
  provide,
  notify,
  bones = false,
  placing = false,
  onPlace,
}: {
  film: MotionFilm;
  time: number;
  ready: (s: WorldStats) => void;
  provide: (w: MotionWorld | null) => void;
  notify: (m: string) => void;
  bones?: boolean;
  placing?: boolean;
  onPlace?: (x: number, z: number) => void;
}) {
  return (
    <div className="m-room-preview">
      <div className="m-room-preview-label">
        <span>
          <i />
          LIVE 3D
        </span>
        <span>
          {CAST[film.actor].en} <b>·</b> {SETS[film.set].en}
        </span>
      </div>
      <LiveStage
        film={film}
        time={time}
        bones={bones}
        ready={ready}
        provide={provide}
        notify={notify}
        placing={placing}
        onPlace={onPlace}
      />
    </div>
  );
}

export function PerformanceRoom({
  film,
  time,
  ready,
  provide,
  notify,
  current,
  onMotion,
  onSpeed,
  onAdd,
  bones,
  setBones,
  onTravel,
}: {
  film: MotionFilm;
  time: number;
  ready: (s: WorldStats) => void;
  provide: (w: MotionWorld | null) => void;
  notify: (m: string) => void;
  current: MotionId;
  onMotion: (m: MotionId) => void;
  onSpeed: (v: number) => void;
  onAdd: (m: MotionId) => void;
  bones: boolean;
  setBones: (b: boolean) => void;
  onTravel: (v: boolean) => void;
}) {
  const selected = sample(film, time);
  const categories = [
    "walk",
    "run",
    "leap",
    "idle",
    "wave",
    "yes",
    "no",
    "thumbs",
    "jump",
    "sit",
    "stand",
    "dance",
    "punch",
    "fall",
  ] as MotionId[];
  return (
    <div className="m-room-layout performance-room">
      <div>
        <RoomPreview
          film={film}
          time={time}
          ready={ready}
          provide={provide}
          notify={notify}
          bones={bones}
        />
        <div className="m-room-callout">
          <Move3d size={17} />
          <span>
            <strong>الشبكة تتبع العظام.</strong> مقطع GLB يغير وضعية المفاصل
            والجلد عند كل إطار.
          </span>
          <b>{CAST[film.actor].bones} BONE</b>
        </div>
      </div>
      <aside className="m-work-panel">
        <RoomHead
          icon={<PersonStanding />}
          title="استوديو الأداء"
          en="PERFORMANCE SUITE"
          stat={`${categories.filter((x) => supported(film.actor, x)).length} مقطع متاح`}
        />
        <div className="m-performance-active">
          <div
            style={
              {
                "--motion-color": CLIPS[selected.segment.motion].color,
              } as CSSProperties
            }
          >
            <MotionIcon motion={selected.segment.motion} size={23} />
          </div>
          <span>
            <b>{CLIPS[selected.segment.motion].name}</b>
            <small>
              {CAST[film.actor].name} · {selected.segment.speed.toFixed(2)}× ·{" "}
              {selected.local.toFixed(2)}s
            </small>
          </span>
          <button
            onClick={() => setBones(!bones)}
            className={bones ? "active" : ""}
            aria-pressed={bones}
            title="إظهار عظام الأداء"
          >
            <Bone size={14} />
          </button>
        </div>
        <label className="m-room-range">
          <span>
            سرعة المقطع <b>{selected.segment.speed.toFixed(2)}×</b>
          </span>
          <input
            type="range"
            dir="ltr"
            min=".25"
            max="2"
            step=".05"
            value={selected.segment.speed}
            onChange={(e) => onSpeed(+e.target.value)}
          />
        </label>
        <button
          className={"m-motion-switch " + (film.travel ? "on" : "")}
          aria-pressed={film.travel}
          onClick={() => onTravel(!film.travel)}
        >
          <Move3d size={15} />
          <span>
            <b>مسار انتقال الجذر</b>
            <small>يخطو داخل المشهد، لا في مكانه</small>
          </span>
          <i />
        </button>
        <div className="m-work-divider" />
        <div className="m-mini-heading">
          <span>مكتبة الأداء</span>
          <b>01—14</b>
        </div>
        <div className="m-perf-grid">
          {categories.map((id) => (
            <MotionCard
              key={id}
              id={id}
              small
              active={id === current}
              allowed={supported(film.actor, id)}
              choose={() => onMotion(id)}
              add={() => onAdd(id)}
            />
          ))}
        </div>
        <p className="m-rig-accuracy">
          القوام والعظام من GLB محمّل. المقاطع المتكررة تُعاد حلقيًا، وتُثبّت نهاية
          المقاطع الأحادية.
        </p>
      </aside>
    </div>
  );
}

const CAMERA_INTRO: Record<ViewId, string> = {
  director: "المشهد في زاوية إخراجية متوازنة.",
  front: "محور أمامي مباشر لقراءة الوجه والحركة.",
  side: "محور جانبي واضح لقراءة الخطوات.",
  back: "إطار خلفي يتبع اتجاه النظر.",
  orbit: "دوران حول الشخصية، مقاس على الزمن.",
  wide: "مسافة أوسع تُظهر الشخصية داخل المكان.",
  close: "مسافة قريبة لإبراز الشخصية.",
  low: "زاوية منخفضة تعطي حضورًا أكبر.",
  high: "زاوية مرتفعة تقرأ موضع الحركة.",
  overShoulder: "من خلف الكتف باتجاه فضاء النظر.",
  profile: "ملف جانبي مع فصل عن الخلفية.",
  crane: "ارتفاع علوي لتكوين مهيب.",
  dutch: "ميل محوري يغيّر توتر التكوين.",
  follow: "كاميرا تسافر مع موضع الممثل.",
};
export function CameraRoom({
  film,
  time,
  ready,
  provide,
  notify,
  onShot,
}: {
  film: MotionFilm;
  time: number;
  ready: (s: WorldStats) => void;
  provide: (w: MotionWorld | null) => void;
  notify: (m: string) => void;
  onShot: (v: Partial<MotionFilm["segments"][number]>) => void;
}) {
  const s = sample(film, time),
    seg = s.segment,
    view = seg.view ?? film.view,
    move = seg.cameraMove ?? "static",
    lens = seg.lens ?? 35;
  const views = Object.keys(VIEWS) as ViewId[],
    moves = Object.keys(CAMERA_MOVES) as CameraMoveId[];
  return (
    <div className="m-room-layout camera-room">
      <div>
        <RoomPreview
          film={film}
          time={time}
          ready={ready}
          provide={provide}
          notify={notify}
        />
        <div className="m-cam-current">
          <span>
            <Camera size={15} />
            {VIEWS[view]}
          </span>
          <b>{lens} mm</b>
          <i />
          {CAMERA_MOVES[move]}
        </div>
      </div>
      <aside className="m-work-panel">
        <RoomHead
          icon={<Camera />}
          title="استوديو الكاميرا"
          en="CAMERA DEPARTMENT"
          stat="14 تكوينًا · 10 مسارات"
        />
        <div className="m-camera-current">
          <span className="m-room-eyebrow">اللقطة المحددة</span>
          <h3>{VIEWS[view]}</h3>
          <p>{CAMERA_INTRO[view]}</p>
        </div>
        <div className="m-room-group">
          <div className="m-mini-heading">
            <span>
              <Focus size={13} /> تكوين الكادر
            </span>
            <b>14 VIEWS</b>
          </div>
          <div className="m-camera-grid">
            {views.map((id, i) => (
              <button
                className={view === id ? "active" : ""}
                key={id}
                onClick={() => onShot({ view: id })}
              >
                <i className={"m-frame-icon v" + (i % 7)}>
                  <b />
                </i>
                <span>{VIEWS[id]}</span>
              </button>
            ))}
          </div>
        </div>
        <div className="m-room-group">
          <div className="m-mini-heading">
            <span>
              <OrbitIcon /> مسار الكاميرا
            </span>
            <b>10 MOVES</b>
          </div>
          <div className="m-choice-row">
            {moves.map((id) => (
              <button
                key={id}
                className={move === id ? "active" : ""}
                onClick={() => onShot({ cameraMove: id })}
              >
                {CAMERA_MOVES[id]}
              </button>
            ))}
          </div>
        </div>
        <div className="m-room-group">
          <div className="m-mini-heading">
            <span>
              <Aperture size={13} /> العدسة
            </span>
            <b>{lens} MM</b>
          </div>
          <div className="m-lenses" dir="ltr">
            {LENSES.map((mm) => (
              <button
                className={lens === mm ? "active" : ""}
                key={mm}
                onClick={() => onShot({ lens: mm })}
              >
                <b>{mm}</b>
                <small>mm</small>
              </button>
            ))}
          </div>
        </div>
        <p className="m-rig-accuracy">
          تغيّر الكاميرا ناتج فعلي عن المنظور والموضع والمسار الزمني. اختر لقطة
          ومسارًا مختلفين لمشهد مختلف.
        </p>
      </aside>
    </div>
  );
}

export function SetRoom({
  film,
  time,
  ready,
  provide,
  notify,
  onFilm,
  onPlace,
  onRemove,
}: {
  film: MotionFilm;
  time: number;
  ready: (s: WorldStats) => void;
  provide: (w: MotionWorld | null) => void;
  notify: (m: string) => void;
  onFilm: (p: Partial<MotionFilm>) => void;
  onPlace: (p: PropId, x: number, z: number) => void;
  onRemove: (id: string) => void;
}) {
  const [placing, setPlacing] = useState<PropId | null>(null);
  const [query, setQuery] = useState("");
  const sets = Object.keys(SETS) as SetId[],
    lights = Object.keys(LIGHTS) as LightId[],
    looks = Object.keys(LOOKS) as LookId[];
  const ents = film.props ?? [];
  const catalogue = (Object.keys(PROPS) as PropId[]).filter((id) =>
    `${PROPS[id].name} ${PROPS[id].en} ${PROPS[id].kind} ${PROPS[id].description}`
      .toLowerCase()
      .includes(query.trim().toLowerCase()),
  );
  return (
    <div className="m-room-layout set-room">
      <div>
        <RoomPreview
          film={film}
          time={time}
          ready={ready}
          provide={provide}
          notify={notify}
          placing={placing !== null}
          onPlace={(x, z) => {
            if (!placing) return;
            onPlace(placing, x, z);
            setPlacing(null);
          }}
        />
        <div className={"m-place-banner " + (placing ? "is-place" : "")}>
          <span>
            <BoxIcon size={15} />
            {placing
              ? `المس المسرح لوضع «${PROPS[placing].name}»`
              : "كل قطعة هنا مجسّم داخل مسرحك"}
          </span>
          {placing && <button onClick={() => setPlacing(null)}>إلغاء</button>}
          <b>{ents.length} / 40</b>
        </div>
      </div>
      <aside className="m-work-panel">
        <RoomHead
          icon={<Layers3 />}
          title="استوديو المشهد"
          en="SET & LIGHTING"
          stat={`${sets.length} بيئات · ${Object.keys(PROPS).length} قطع`}
        />
        <div className="m-room-group">
          <div className="m-mini-heading">
            <span>بيئة التصوير</span>
            <b>07 SETS</b>
          </div>
          <div className="m-stage-grid">
            {sets.map((id) => (
              <button
                key={id}
                className={film.set === id ? "active" : ""}
                onClick={() => {
                  setPlacing(null);
                  onFilm({ set: id });
                }}
              >
                <span className={"m-stage-thumb " + id}>
                  <i />
                  <i />
                  <i />
                </span>
                <b>{SETS[id].name}</b>
              </button>
            ))}
          </div>
        </div>
        <div className="m-room-group">
          <div className="m-mini-heading">
            <span>
              <Lightbulb size={13} /> مخطط الإضاءة
            </span>
            <b>08 RIGS</b>
          </div>
          <div className="m-light-grid">
            {lights.map((id) => (
              <button
                className={film.lighting === id ? "active" : ""}
                key={id}
                onClick={() => onFilm({ lighting: id })}
              >
                <i
                  style={
                    {
                      "--light-key": LIGHTS[id].key,
                      "--light-fill": LIGHTS[id].fill,
                    } as CSSProperties
                  }
                />
                <span>{LIGHTS[id].name}</span>
              </button>
            ))}
          </div>
        </div>
        <div className="m-room-group">
          <div className="m-mini-heading">
            <span>معالجة اللون</span>
            <b>06 LOOKS</b>
          </div>
          <div className="m-grade-row">
            {looks.map((id) => (
              <button
                title={LOOKS[id].name}
                aria-label={LOOKS[id].name}
                key={id}
                className={film.look === id ? "active" : ""}
                onClick={() => onFilm({ look: id })}
                style={{ "--grade": LOOKS[id].tint } as CSSProperties}
              >
                <i />
                {LOOKS[id].name}
              </button>
            ))}
          </div>
        </div>
        <div className="m-room-group">
          <div className="m-mini-heading">
            <span>
              <BoxIcon size={13} /> مكتبة الديكور
            </span>
            <b>{Object.keys(PROPS).length} PIECES</b>
          </div>
          <label className="m-catalog-inline-search">
            <Search size={13} />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="ابحث في القطع…"
              aria-label="البحث في قطع الديكور"
            />
          </label>
          <div className="m-prop-catalogue">
            {catalogue.map((id) => (
              <button
                key={id}
                className={
                  "m-prop-choice " + (placing === id ? "is-placing " : "")
                }
                onClick={() => {
                  if (ents.length >= 40) {
                    notify("الحد الأقصى 40 قطعة في المشهد.");
                    return;
                  }
                  setPlacing(placing === id ? null : id);
                }}
                title={PROPS[id].description}
              >
                <span
                  className="m-prop-icon"
                  style={{ "--prop-color": PROPS[id].color } as CSSProperties}
                >
                  <i />
                  <i />
                  <i />
                </span>
                <span>
                  <b>{PROPS[id].name}</b>
                  <small>{PROPS[id].kind}</small>
                </span>
                {placing === id && <Check size={12} />}
              </button>
            ))}
          </div>
          {!catalogue.length && (
            <p className="m-prop-empty">لا توجد قطعة بهذا الاسم.</p>
          )}
        </div>
        <div className="m-room-group">
          <div className="m-mini-heading">
            <span>عناصر في هذا المشهد</span>
            <b>{ents.length} OBJECTS</b>
          </div>
          <div className="m-prop-current">
            {ents.length ? (
              ents.map((item) => (
                <div key={item.id}>
                  <span
                    className="m-prop-swatch"
                    style={{ background: PROPS[item.prop].color }}
                  />
                  <span>
                    {PROPS[item.prop].name}
                    <small dir="ltr">
                      {item.x.toFixed(1)}, {item.z.toFixed(1)}
                    </small>
                  </span>
                  <button
                    title="إزالة العنصر"
                    aria-label={"إزالة " + PROPS[item.prop].name}
                    onClick={() => onRemove(item.id)}
                  >
                    <Trash2 size={12} />
                  </button>
                </div>
              ))
            ) : (
              <p className="m-prop-empty">
                أضف قطعة ثم المس الكادر لاختيار موقعها.
              </p>
            )}
          </div>
        </div>
        <p className="m-rig-accuracy">
          البيئات والقطع مجسّمات ثلاثية الأبعاد. اسحب على المسرح، أو حرّك الكاميرا
          للتأطير.
        </p>
      </aside>
    </div>
  );
}

export function SoundRoom({
  film,
  time,
  ready,
  provide,
  notify,
  onSound,
}: {
  film: MotionFilm;
  time: number;
  ready: (s: WorldStats) => void;
  provide: (w: MotionWorld | null) => void;
  notify: (s: string) => void;
  onSound: (s: SoundId) => void;
}) {
  const [playing, setPlaying] = useState<SoundId | null>(null),
    [gain, setGain] = useState(65);
  const audio = useRef<HTMLAudioElement | null>(null),
    timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const sounds = Object.keys(SOUNDS) as SoundId[];
  useEffect(
    () => () => {
      audio.current?.pause();
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );
  const audition = (id: SoundId) => {
    audio.current?.pause();
    if (timer.current) clearTimeout(timer.current);
    if (playing === id) {
      setPlaying(null);
      return;
    }
    if (id === "silent") {
      setPlaying(null);
      notify("الصمت المقصود يترك الصورة تتنفس.");
      return;
    }
    const a = new Audio("/sound/" + id + ".wav");
    a.loop = true;
    a.volume = gain / 100;
    a.onended = () => setPlaying(null);
    audio.current = a;
    void a
      .play()
      .then(() => {
        setPlaying(id);
        timer.current = setTimeout(() => {
          a.pause();
          setPlaying(null);
        }, 8000);
      })
      .catch(() => notify("تعذر تشغيل المعاينة."));
  };
  return (
    <div className="m-room-layout sound-room">
      <div>
        <RoomPreview
          film={film}
          time={time}
          ready={ready}
          provide={provide}
          notify={notify}
        />
        <div className="m-sound-monitor">
          <div>
            <span className="m-room-eyebrow">مسار الصوت للمشهد</span>
            <strong>{SOUNDS[film.sound].name}</strong>
            <small>{SOUNDS[film.sound].description}</small>
          </div>
          <div className="m-big-wave" data-sound={film.sound}>
            {Array.from({ length: 64 }, (_, i) => (
              <i
                key={i}
                style={{
                  height:
                    film.sound === "silent"
                      ? "2px"
                      : `${6 + Math.abs(Math.sin(i * 0.61) * Math.cos(i * 0.1)) * 30}px`,
                }}
              />
            ))}
          </div>
        </div>
      </div>
      <aside className="m-work-panel">
        <RoomHead
          icon={<AudioLines />}
          title="استوديو الصوت"
          en="SOUND DESIGN"
          stat={`${sounds.length} أصول محلية`}
        />
        <div className="m-mixer-master">
          <div>
            <span>
              <Speaker size={15} />
              <b>مستوى المزيج</b>
            </span>
            <strong>
              {gain}
              <small>%</small>
            </strong>
          </div>
          <input
            type="range"
            min="0"
            max="100"
            value={gain}
            dir="ltr"
            onChange={(e) => {
              const v = +e.target.value;
              setGain(v);
              if (audio.current) audio.current.volume = v / 100;
            }}
          />
          <small>تلاشي الدخول والخروج مبرمج لكل مسار في التصدير.</small>
        </div>
        <div className="m-room-group">
          <div className="m-mini-heading">
            <span>الأصول الصوتية</span>
            <b>15 SOUNDS</b>
          </div>
          <div className="m-sound-list">
            {sounds.map((id) => (
              <div
                key={id}
                className={
                  "m-sound-row " + (film.sound === id ? "selected" : "")
                }
              >
                <button
                  className="m-audition"
                  title={playing === id ? "إيقاف المعاينة" : "استماع"}
                  aria-label={
                    playing === id
                      ? "إيقاف المعاينة"
                      : "استماع إلى " + SOUNDS[id].name
                  }
                  onClick={() => audition(id)}
                >
                  {playing === id ? (
                    <VolumeX size={14} />
                  ) : (
                    <Volume2 size={14} />
                  )}
                </button>
                <button className="m-sound-select" onClick={() => onSound(id)}>
                  <span>
                    <b>{SOUNDS[id].name}</b>
                    <small>
                      {SOUNDS[id].en} ·{" "}
                      {SOUNDS[id].group === "music"
                        ? "موسيقى"
                        : SOUNDS[id].group === "atmosphere"
                          ? "أجواء"
                          : SOUNDS[id].group === "foley"
                            ? "مؤثر"
                            : "اختيار إخراجي"}
                    </small>
                  </span>
                  {film.sound === id && <Check size={14} />}
                </button>
              </div>
            ))}
          </div>
        </div>
        <p className="m-rig-accuracy">
          الأصوات تُحمّل من مكتبة محلية. صوت الخطوات يُزامن مع مقطع الحركة. لا
          أذونات ميكروفون.
        </p>
      </aside>
    </div>
  );
}

export function RoomHead({
  icon,
  title,
  en,
  stat,
}: {
  icon: ReactNode;
  title: string;
  en: string;
  stat: string;
}) {
  return (
    <div className="m-room-head">
      <span className="m-room-head-symbol">{icon}</span>
      <div>
        <span className="m-room-en">{en}</span>
        <h2>{title}</h2>
      </div>
      <b>{stat}</b>
    </div>
  );
}
function OrbitIcon() {
  return <Orbit size={13} />;
}
