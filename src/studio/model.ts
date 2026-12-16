export const VERSION = "2.1.0";
export const FPS = 24;

export const STAGES = {
  dunes: {
    name: "وادي الكثبان",
    en: "DUNE VALLEY",
    desc: "كثبان نحاسية في ضوء الغروب وأبراج حجرية بعيدة.",
    file: "/frames/dunes.webp",
  },
  gate: {
    name: "بوابة الحجر",
    en: "STONE PASSAGE",
    desc: "ممر حجري عتيق تتسلل الشمس بين أقواسه.",
    file: "/frames/gate.webp",
  },
  night: {
    name: "ليل الصحراء",
    en: "DESERT NOCTURNE",
    desc: "سماء مرصعة بالنجوم فوق وادٍ ساكن بلون نيلي.",
    file: "/frames/night.webp",
  },
  city: {
    name: "المدينة المهجورة",
    en: "ABANDONED CITY",
    desc: "شارع حجري مهدّم عند الغروب، غبار معلّق ونوافذ فارغة.",
    file: "/frames/city.webp",
  },
  oasis: {
    name: "واحة الفجر",
    en: "DAWN OASIS",
    desc: "ماء ساكن ونخيل وضباب رقيق في ضوء وردي هادئ.",
    file: "/frames/oasis.webp",
  },
  pass: {
    name: "ممر الجبال",
    en: "MOUNTAIN PASS",
    desc: "قمم متدرجة وضباب منخفض وثلج قديم في فجر بارد.",
    file: "/frames/pass.webp",
  },
} as const;

export const ACTORS = {
  traveler: {
    name: "المسافر",
    en: "THE TRAVELER",
    file: "traveler",
    desc: "مسافر برداء فحمي ووشاح نحاسي، منظور خلفي. مناسب للرحلة والتأمل.",
    size: 0.46,
  },
  woman: {
    name: "المسافرة",
    en: "THE WANDERER",
    file: "woman",
    desc: "امرأة بوشاح قشدي ورداء نيلي تحمل حصيرة سفر. مناسبة لمشاهد الأمل والفقد.",
    size: 0.42,
  },
} as const;

export const CAMERAS = {
  drift: "انسياب سينمائي",
  push: "اقتراب بطيء",
  pan: "تتبّع جانبي",
  locked: "لقطة ثابتة",
  crane: "رفع عمودي",
  handheld: "محمولة مهتزة",
  orbit: "دوران كاشف",
  whip: "انتقال خاطف",
} as const;

export const MOTIONS = {
  walk: "مشي أمامي",
  cross: "عبور عكسي",
  approach: "اقتراب",
  retreat: "تراجع",
  idle: "وقوف وتنفّس",
  pause: "مشي ثم توقّف",
} as const;

export const SOUNDS = {
  wind: "رياح الصحراء",
  score: "لحن الرحلة",
  drums: "إيقاع طبول",
  epic: "نفَس ملحمي",
  silence: "صمت",
} as const;

export type Stage = keyof typeof STAGES;
export type Camera = keyof typeof CAMERAS;
export type Sound = keyof typeof SOUNDS;
export type Motion = keyof typeof MOTIONS;
export type ActorId = keyof typeof ACTORS;
export type Mark = { t: number; x: number; y: number };
export type Shot = {
  id: string;
  title: string;
  stage: Stage;
  duration: number;
  camera: Camera;
  lens: number;
  actor: ActorId | "none";
  size: number;
  marks: Mark[];
  sound: Sound;
  volume: number;
  caption: string;
};
export type Film = {
  format: "rakan.film";
  version: 2;
  title: string;
  fps: 24;
  aspect?: FrameSize;
  shots: Shot[];
};
export type FrameSize = "scope" | "wide" | "portrait";

export const RATIOS: Record<
  FrameSize,
  { label: string; width: number; height: number }
> = {
  scope: { label: "2.37:1", width: 1920, height: 810 },
  wide: { label: "16:9", width: 1920, height: 1080 },
  portrait: { label: "9:16", width: 1080, height: 1920 },
};

export const limit = (n: number, min: number, max: number) =>
  Math.min(max, Math.max(min, n));
export const duration = (film: Film) =>
  film.shots.reduce((total, s) => total + s.duration, 0);
export const shotStart = (film: Film, index: number) =>
  film.shots.slice(0, index).reduce((total, s) => total + s.duration, 0);

export function locate(film: Film, time: number) {
  let start = 0;
  for (let i = 0; i < film.shots.length; i++) {
    const shot = film.shots[i];
    if (time < start + shot.duration || i === film.shots.length - 1)
      return {
        shot,
        index: i,
        start,
        local: limit(time - start, 0, shot.duration),
      };
    start += shot.duration;
  }
  return { shot: film.shots[0], index: 0, start: 0, local: 0 };
}

export function stamp(t: number, frames = false) {
  const n = Math.max(0, Math.round(t * FPS));
  return `${String(Math.floor(n / (FPS * 60))).padStart(2, "0")}:${String(Math.floor(n / FPS) % 60).padStart(2, "0")}${frames ? ":" + String(n % FPS).padStart(2, "0") : ""}`;
}

/** توليد مسار حركة من قالب: هذا ما يجعل الشخصية تتحرك افتراضيًا، مع إمكانية تحرير العلامات يدويًا. */
export function motionMarks(
  motion: Motion,
  startX: number,
  startY: number,
  seconds: number,
  facing: 1 | -1 = 1,
): Mark[] {
  const d = Math.max(1, seconds);
  const dir = motion === "cross" ? -1 : facing;
  const clampX = (x: number) => +limit(x, 0.08, 0.92).toFixed(4);
  const at = (t: number, x: number, y = startY) => ({
    t: +limit(t, 0, d).toFixed(3),
    x: clampX(x),
    y: +limit(y, 0.4, 0.97).toFixed(4),
  });
  switch (motion) {
    case "walk":
      return [
        at(0, startX),
        at(d * 0.34, startX + 0.11 * dir, startY - 0.01),
        at(d * 0.68, startX + 0.22 * dir, startY),
        at(d, startX + 0.32 * dir, startY + 0.01),
      ];
    case "cross":
      return [
        at(0, startX),
        at(d * 0.4, startX - 0.11, startY + 0.005),
        at(d * 0.72, startX - 0.23, startY),
        at(d, startX - 0.32, startY),
      ];
    case "approach":
      return [
        at(0, startX, startY - 0.09),
        at(d * 0.45, startX + 0.06 * dir, startY - 0.01),
        at(d, startX + 0.12 * dir, startY + 0.07),
      ];
    case "retreat":
      return [
        at(0, startX, startY + 0.05),
        at(d * 0.5, startX - 0.04 * dir, startY - 0.01),
        at(d, startX - 0.09 * dir, startY - 0.09),
      ];
    case "pause":
      return [
        at(0, startX),
        at(d * 0.3, startX + 0.12 * dir, startY),
        at(d * 0.42, startX + 0.17 * dir, startY),
        at(d, startX + 0.17 * dir, startY),
      ];
    case "idle":
    default:
      return [
        at(0, startX, startY),
        at(d * 0.5, startX + 0.004, startY + 0.002),
        at(d, startX, startY),
      ];
  }
}

const STAGE_DEFAULTS: Record<
  Stage,
  {
    actor: ActorId;
    motion: Motion;
    x: number;
    y: number;
    camera: Camera;
    lens: number;
    sound: Sound;
  }
> = {
  dunes: {
    actor: "traveler",
    motion: "walk",
    x: 0.5,
    y: 0.89,
    camera: "drift",
    lens: 35,
    sound: "wind",
  },
  gate: {
    actor: "woman",
    motion: "approach",
    x: 0.51,
    y: 0.85,
    camera: "push",
    lens: 35,
    sound: "score",
  },
  night: {
    actor: "traveler",
    motion: "walk",
    x: 0.4,
    y: 0.85,
    camera: "crane",
    lens: 50,
    sound: "epic",
  },
  city: {
    actor: "traveler",
    motion: "cross",
    x: 0.78,
    y: 0.87,
    camera: "handheld",
    lens: 24,
    sound: "drums",
  },
  oasis: {
    actor: "woman",
    motion: "walk",
    x: 0.36,
    y: 0.88,
    camera: "orbit",
    lens: 50,
    sound: "score",
  },
  pass: {
    actor: "traveler",
    motion: "pause",
    x: 0.42,
    y: 0.86,
    camera: "whip",
    lens: 85,
    sound: "wind",
  },
};

export function makeShot(
  stage: Stage,
  id: string,
  title = STAGES[stage].name as string,
  seconds = 6,
): Shot {
  const preset = STAGE_DEFAULTS[stage];
  return {
    id,
    title,
    stage,
    duration: seconds,
    camera: preset.camera,
    lens: preset.lens,
    actor: preset.actor,
    size: ACTORS[preset.actor].size,
    marks: motionMarks(
      preset.motion,
      preset.x,
      preset.y,
      seconds,
      preset.motion === "cross" ? -1 : 1,
    ),
    sound: preset.sound,
    volume: 0.45,
    caption: "",
  };
}

export const INITIAL: Film = {
  format: "rakan.film",
  version: 2,
  title: "رحلة في الرمال",
  fps: 24,
  aspect: "scope",
  shots: [
    makeShot("dunes", "s01", "عبور الكثبان", 6),
    makeShot("city", "s02", "شارع مهجور", 6),
    makeShot("oasis", "s03", "واحة الفجر", 7),
    makeShot("night", "s04", "تحت النجوم", 6),
  ],
};

export function positionAt(shot: Shot, time: number): Mark {
  const marks = shot.marks;
  const sway = marks.length < 2 ? shot.duration * 1.3 : 0;
  if (marks.length === 1) {
    const m = marks[0];
    return {
      t: time,
      x: m.x + Math.sin((time + m.t) * 1.3) * 0.0018,
      y: m.y + Math.sin(time * 2.1) * 0.0012,
    };
  }
  let last = marks[0];
  for (const next of marks) {
    if (next.t > time) {
      const span = Math.max(0.0001, next.t - last.t);
      const u = limit((time - last.t) / span, 0, 1);
      const v = u * u * (3 - 2 * u);
      const bob = Math.sin((time + (sway || 0)) * 6.4) * 0.0016;
      return {
        t: time,
        x: last.x + (next.x - last.x) * v,
        y: last.y + (next.y - last.y) * v + bob,
      };
    }
    last = next;
  }
  return { ...last, t: time };
}

export function validateFilm(
  raw: string,
): { ok: true; film: Film } | { ok: false; message: string } {
  try {
    if (raw.length > 320000) throw Error("حجم الملف يتجاوز 320 كيلوبايت.");
    const f = JSON.parse(raw);
    if (!f || f.format !== "rakan.film" || f.version !== 2)
      throw Error("هذه الصيغة تحتاج format: rakan.film و version: 2.");
    if (
      f.aspect !== undefined &&
      !["scope", "wide", "portrait"].includes(f.aspect)
    )
      throw Error("نسبة الكادر غير معرّفة.");
    if (typeof f.title !== "string" || !f.title.trim() || f.title.length > 100)
      throw Error("اكتب اسم مشروع بين حرف واحد و100 حرف.");
    if (f.fps !== 24)
      throw Error("معدل المشروع يجب أن يكون 24 إطارًا في الثانية.");
    if (!Array.isArray(f.shots) || f.shots.length < 1 || f.shots.length > 30)
      throw Error("يحتوي الفيلم على لقطة واحدة إلى 30 لقطة.");
    const ids = new Set<string>();
    const validNumber = (x: unknown, min: number, max: number) =>
      typeof x === "number" && Number.isFinite(x) && x >= min && x <= max;
    const shots: Shot[] = f.shots.map((s: Shot, i: number) => {
      const fail = (message: string): never => {
        throw Error(`اللقطة ${i + 1}: ${message}`);
      };
      if (!s || typeof s !== "object") return fail("تعريف غير صالح.");
      if (
        typeof s.id !== "string" ||
        !s.id ||
        s.id.length > 80 ||
        ids.has(s.id)
      )
        return fail("المعرّف مفقود أو مكرر.");
      ids.add(s.id);
      if (
        typeof s.title !== "string" ||
        !s.title.trim() ||
        s.title.length > 100
      )
        return fail("اسم اللقطة غير صالح.");
      if (!Object.hasOwn(STAGES, s.stage))
        return fail("البيئة غير موجودة في المكتبة.");
      if (!Object.hasOwn(CAMERAS, s.camera))
        return fail("حركة الكاميرا غير معرّفة.");
      if (!validNumber(s.duration, 1, 120))
        return fail("المدة بين ثانية و120 ثانية.");
      if (![24, 35, 50, 85].includes(s.lens))
        return fail("العدسات المتاحة: 24، 35، 50، 85 مم.");
      if (s.actor !== "none" && !Object.hasOwn(ACTORS, s.actor))
        return fail("الشخصية غير موجودة في المكتبة.");
      if (!validNumber(s.size, 0.08, 0.85))
        return fail("حجم الشخصية غير صالح.");
      if (
        !Array.isArray(s.marks) ||
        !s.marks.length ||
        s.marks.length > 120 ||
        s.marks[0]?.t !== 0
      )
        return fail("تبدأ علامات الحركة عند t=0، وبحد أقصى 120 علامة.");
      const marks = s.marks.map((m, j) => {
        if (
          !m ||
          !validNumber(m.t, 0, s.duration) ||
          !validNumber(m.x, 0, 1) ||
          !validNumber(m.y, 0, 1) ||
          (j > 0 && m.t <= s.marks[j - 1].t)
        )
          return fail("رتّب علامات الحركة زمنيًا، واجعل المواضع بين 0 و1.");
        return { t: m.t, x: m.x, y: m.y };
      });
      if (!Object.hasOwn(SOUNDS, s.sound) || !validNumber(s.volume, 0, 1))
        return fail("تحقق من الصوت ومستواه (0 إلى 1).");
      if (typeof s.caption !== "string" || s.caption.length > 160)
        return fail("نص الشاشة بحد أقصى 160 حرفًا.");
      return {
        id: s.id,
        title: s.title.trim(),
        stage: s.stage,
        duration: s.duration,
        camera: s.camera,
        lens: s.lens,
        actor: s.actor,
        size: s.size,
        marks,
        sound: s.sound,
        volume: s.volume,
        caption: s.caption,
      };
    });
    return {
      ok: true,
      film: {
        format: "rakan.film",
        version: 2,
        title: f.title.trim(),
        fps: 24,
        aspect: f.aspect ?? "scope",
        shots,
      },
    };
  } catch (e) {
    return {
      ok: false,
      message:
        e instanceof SyntaxError
          ? "تعذّر قراءة JSON. راجع الفواصل وعلامات الاقتباس."
          : e instanceof Error
            ? e.message
            : "الملف غير صالح.",
    };
  }
}

export function directorGuide() {
  return `# Rakan WS — دليل المخرج 2.1

هذا الدليل مطابق لكتالوج هذا الإصدار. كل الصور والأصوات مخزّنة محليًا؛ لا توجد خدمة توليد. الحركة سلسلة علامات موضع ثنائية الأبعاد لشخصية مقصوصة فوق لوحة ثابتة.

## العقد
\`rakan.film\` الإصدار 2 و24 إطارًا. aspect: scope (2.37:1) أو wide (16:9) أو portrait (9:16). اللقطات تُشغّل بالتعاقب. المدة 1–120 ثانية وحد أقصى 30 لقطة، ومعرّف فريد لكل لقطة. كل لقطة تحتاج marks من 1 إلى 120، أولها t=0 وبترتيب تصاعدي، والقيم x,y بين 0 و1 لنقطة القدمين.

## البيئات (${Object.keys(STAGES).length})
${Object.entries(STAGES)
  .map(([id, s]) => `- \`${id}\` — ${s.name}: ${s.desc}`)
  .join("\n")}

## الشخصيات (${Object.keys(ACTORS).length})
${Object.entries(ACTORS)
  .map(
    ([id, a]) =>
      `- \`${id}\` — ${a.name}: ${a.desc} المرجع البصري \`${a.file}.webp\`.`,
  )
  .join("\n")}
actor: \`none\` يترك الكادر بلا شخصية. size هو ارتفاعها نسبة إلى الكادر (0.08–0.85).

## حركات الكاميرا (${Object.keys(CAMERAS).length})
${Object.entries(CAMERAS)
  .map(([id, name]) => `- \`${id}\` — ${name}`)
  .join("\n")}
العدسات 24 و35 و50 و85 مم. الحركة دالة في الزمن، لا تتأثر بسرعة الجهاز.

## الأصوات (${Object.keys(SOUNDS).length})
${Object.entries(SOUNDS)
  .map(([id, name]) => `- \`${id}\` — ${name}`)
  .join("\n")}
مستوى volume بين 0 و1، مع تلاشٍ مبرمج في البداية والنهاية.

## قوالب الحركة (للمساعدة لا للعقد)
${Object.entries(MOTIONS)
  .map(([id, name]) => `- \`${id}\` — ${name}`)
  .join("\n")}
القالب يولّد علامات، ثم يجوز تعديلها. أضف علامة في زمن جديد لتغيير الاتجاه أو التوقف.

## مثال صالح للتشغيل
\`\`\`json
${JSON.stringify(INITIAL, null, 2)}
\`\`\`

لا تخترع معرّفات جديدة. ما لم تجده في هذا الكتالوج هو طلب إضافة أصل، لا قيمة للاختبار.
`;
}

export function downloadFile(
  data: string | Blob,
  filename: string,
  type = "application/json",
) {
  const blob = typeof data === "string" ? new Blob([data], { type }) : data;
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "RakanWS-" + filename.replace(/[\\/:*?"<>|]/g, "-");
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 20000);
}
