/** Rakan Motion 3.1 — independent skeletal-production contract. Existing 3.0 projects migrate with safe defaults. */
export const RELEASE = "3.1";
export const FPS = 30;

export const CLIPS = {
  walk: {
    name: "مشي",
    en: "WALK",
    clip: "Walking",
    seconds: 4,
    group: "تنقّل",
    icon: "walk",
    color: "#9eacf7",
    loop: true,
    speed: 0.7,
  },
  run: {
    name: "ركض",
    en: "RUN",
    clip: "Running",
    seconds: 3,
    group: "تنقّل",
    icon: "run",
    color: "#b99be7",
    loop: true,
    speed: 1.5,
  },
  wave: {
    name: "تلويح",
    en: "WAVE",
    clip: "Wave",
    seconds: 3,
    group: "تعبير",
    icon: "hand",
    color: "#8bcdb4",
    loop: false,
    speed: 0,
  },
  jump: {
    name: "قفز",
    en: "JUMP",
    clip: "Jump",
    seconds: 2.5,
    group: "أداء",
    icon: "jump",
    color: "#e5b78d",
    loop: false,
    speed: 0,
  },
  dance: {
    name: "رقص",
    en: "DANCE",
    clip: "Dance",
    seconds: 5,
    group: "أداء",
    icon: "dance",
    color: "#d79abc",
    loop: true,
    speed: 0,
  },
  idle: {
    name: "وقوف",
    en: "IDLE",
    clip: "Idle",
    seconds: 3,
    group: "تنقّل",
    icon: "stand",
    color: "#a3b6c1",
    loop: true,
    speed: 0,
  },
  sit: {
    name: "جلوس",
    en: "SIT",
    clip: "Sitting",
    seconds: 2.5,
    group: "أداء",
    icon: "sit",
    color: "#c4c2a4",
    loop: false,
    speed: 0,
  },
  yes: {
    name: "إيماءة نعم",
    en: "YES",
    clip: "Yes",
    seconds: 2,
    group: "تعبير",
    icon: "nod",
    color: "#a2c1dd",
    loop: false,
    speed: 0,
  },
  punch: {
    name: "لكمة تمثيلية",
    en: "PUNCH",
    clip: "Punch",
    seconds: 2,
    group: "أداء",
    icon: "punch",
    color: "#d99e8c",
    loop: false,
    speed: 0,
  },
  thumbs: {
    name: "إعجاب",
    en: "THUMBS UP",
    clip: "ThumbsUp",
    seconds: 2,
    group: "تعبير",
    icon: "thumb",
    color: "#acd3a4",
    loop: false,
    speed: 0,
  },
  no: {
    name: "إيماءة لا",
    en: "NO",
    clip: "No",
    seconds: 2,
    group: "تعبير",
    icon: "nod",
    color: "#b6accc",
    loop: false,
    speed: 0,
  },
  stand: {
    name: "نهوض",
    en: "STAND UP",
    clip: "Standing",
    seconds: 2.5,
    group: "أداء",
    icon: "stand",
    color: "#bbc58e",
    loop: false,
    speed: 0,
  },
  leap: {
    name: "قفز أثناء المشي",
    en: "WALK & JUMP",
    clip: "WalkJump",
    seconds: 3,
    group: "تنقّل",
    icon: "jump",
    color: "#9dc7d0",
    loop: true,
    speed: 0.6,
  },
  fall: {
    name: "سقوط تمثيلي",
    en: "FALL",
    clip: "Death",
    seconds: 2.5,
    group: "أداء",
    icon: "fall",
    color: "#c5aaa5",
    loop: false,
    speed: 0,
  },
} as const;
export type MotionId = keyof typeof CLIPS;

/** ATLAS/NOVA/EMBER/JADE/ONYX/SUN are labelled colour variants, not misrepresented as independent rigs. */
export const CAST = {
  atlas: {
    name: "أطلس",
    en: "ATLAS",
    role: "الهيكل الأساسي",
    file: "/motion/atlas.glb",
    color: "#dca068",
    trim: "#bdf2e4",
    bones: 43,
    rig: "robot",
    variantOf: null,
    desc: "روبوت مؤدٍ بـ43 مفصلًا و14 مقطع أداء فعليًا.",
  },
  nova: {
    name: "نوفا",
    en: "NOVA",
    role: "تلوين لؤلؤي · هيكل أطلس",
    file: "/motion/atlas.glb",
    color: "#86c8bd",
    trim: "#e8ffff",
    bones: 43,
    rig: "robot",
    variantOf: "atlas",
    desc: "هيكل أطلس نفسه بطلاء لؤلؤي ونعناعي.",
  },
  ember: {
    name: "جمر",
    en: "EMBER",
    role: "تلوين نحاسي · هيكل أطلس",
    file: "/motion/atlas.glb",
    color: "#bf5d4c",
    trim: "#ffd28a",
    bones: 43,
    rig: "robot",
    variantOf: "atlas",
    desc: "هيكل أطلس بطلاء نحاسي أحمر ولمعات ذهبية.",
  },
  jade: {
    name: "يشم",
    en: "JADE",
    role: "تلوين أخضر · هيكل أطلس",
    file: "/motion/atlas.glb",
    color: "#548d75",
    trim: "#d0e49a",
    bones: 43,
    rig: "robot",
    variantOf: "atlas",
    desc: "هيكل أطلس بطلاء أخضر معدني.",
  },
  onyx: {
    name: "أونيكس",
    en: "ONYX",
    role: "تلوين داكن · هيكل أطلس",
    file: "/motion/atlas.glb",
    color: "#444b61",
    trim: "#b8bfff",
    bones: 43,
    rig: "robot",
    variantOf: "atlas",
    desc: "هيكل أطلس بطلاء داكن وحواف بنفسجية.",
  },
  sun: {
    name: "شموس",
    en: "SOL",
    role: "تلوين شمسي · هيكل أطلس",
    file: "/motion/atlas.glb",
    color: "#d8ba62",
    trim: "#fff0be",
    bones: 43,
    rig: "robot",
    variantOf: "atlas",
    desc: "هيكل أطلس بطلاء عنبري ذهبي.",
  },
  salim: {
    name: "سليم",
    en: "SALIM",
    role: "نموذج بشري · دورة مشي",
    file: "/motion/human.glb",
    color: "#bfc9d8",
    trim: "#f5d1a3",
    bones: 19,
    rig: "human",
    variantOf: null,
    desc: "نموذج Cesium Man البشري. مقطع مشي فعلي؛ راجع الترخيص.",
  },
} as const;
export type CastId = keyof typeof CAST;
export const ACTORS = CAST;

export const SETS = {
  studio: {
    name: "البلاتوه",
    en: "STUDIO 01",
    desc: "منصة حلقية وإضاءة استوديو ناعمة.",
  },
  gallery: {
    name: "الممر المعماري",
    en: "THE GALLERY",
    desc: "أقواس حجرية وممر تصوير عميق.",
  },
  desert: {
    name: "الأرض المفتوحة",
    en: "OPEN GROUND",
    desc: "تضاريس صخرية ممتدة وأرض ترابية.",
  },
  temple: {
    name: "الرواق القديم",
    en: "ANCIENT HALL",
    desc: "قاعة بأعمدة رومانية ومذبح حجري.",
  },
  foundry: {
    name: "المسبك",
    en: "THE FOUNDRY",
    desc: "عنابر صناعية وأنابيب وشبكة ضوء عنبري.",
  },
  garden: {
    name: "الحديقة المنوّرة",
    en: "LANTERN GARDEN",
    desc: "أحواض نبات ومظلات أشجار وفوانيس.",
  },
  city: {
    name: "الميدان الحجري",
    en: "STONE PLAZA",
    desc: "صف أعمدة ومدرج وبركة انعكاس.",
  },
} as const;
export type SetId = keyof typeof SETS;

export const VIEWS = {
  director: "كاميرا المخرج",
  front: "أمامية",
  side: "جانبية",
  back: "خلفية",
  orbit: "دوران سينمائي",
  wide: "تأسيسية عريضة",
  close: "قريبة",
  low: "منخفضة",
  high: "مرتفعة",
  overShoulder: "فوق الكتف",
  profile: "جانبية محورية",
  crane: "رافعة علوية",
  dutch: "زاوية مائلة",
  follow: "متابعة الشخصية",
} as const;
export type ViewId = keyof typeof VIEWS;
export const CAMERA_MOVES = {
  static: "ثابتة",
  dollyIn: "اقتراب ناعم",
  dollyOut: "تراجع ناعم",
  orbitLeft: "قوس يسار",
  orbitRight: "قوس يمين",
  crane: "رافعة عمودية",
  pan: "كشف أفقي",
  follow: "متابعة متوازنة",
  handheld: "محمولة هادئة",
  reveal: "كشف تدريجي",
} as const;
export type CameraMoveId = keyof typeof CAMERA_MOVES;
export const LENSES = [18, 24, 35, 50, 85, 120] as const;
export type LightId =
  | "softbox"
  | "golden"
  | "moon"
  | "dramatic"
  | "teal"
  | "overcast"
  | "noir"
  | "neon";
export const LIGHTS: Record<
  LightId,
  {
    name: string;
    en: string;
    description: string;
    key: string;
    fill: string;
    intensity: number;
    exposure: number;
  }
> = {
  softbox: {
    name: "ناعم واسع",
    en: "SOFTBOX",
    description: "ضوء أمامي لين وظلال مقروءة.",
    key: "#e9f0ff",
    fill: "#a7bfd8",
    intensity: 2.3,
    exposure: 1.02,
  },
  golden: {
    name: "ساعة ذهبية",
    en: "GOLDEN HOUR",
    description: "ضوء عسلي جانبي وحواف دافئة.",
    key: "#ffce8a",
    fill: "#f4a76c",
    intensity: 2.7,
    exposure: 1.12,
  },
  moon: {
    name: "قمر بارد",
    en: "MOONLIGHT",
    description: "مفتاح أزرق وملء قمري منخفض.",
    key: "#91b7ff",
    fill: "#647fc8",
    intensity: 2,
    exposure: 0.82,
  },
  dramatic: {
    name: "تباين مسرحي",
    en: "DRAMATIC",
    description: "مفتاح اتجاهي قوي وملء خافت.",
    key: "#ffd8b2",
    fill: "#29283e",
    intensity: 3.4,
    exposure: 0.88,
  },
  teal: {
    name: "نحاسي وفيروزي",
    en: "TEAL / AMBER",
    description: "حواف تركواز وظلال عنبرية.",
    key: "#83e8d5",
    fill: "#c88c59",
    intensity: 2.6,
    exposure: 1.03,
  },
  overcast: {
    name: "سماء غائمة",
    en: "OVERCAST",
    description: "انتشار متوازن بلا ظلال حادة.",
    key: "#d1deeb",
    fill: "#9aa7bb",
    intensity: 1.7,
    exposure: 0.98,
  },
  noir: {
    name: "نوار",
    en: "NOIR",
    description: "ضوء اتجاهي وتباين درامي.",
    key: "#e5e2e1",
    fill: "#42424b",
    intensity: 3.1,
    exposure: 0.8,
  },
  neon: {
    name: "نيون ليلي",
    en: "NEON NIGHT",
    description: "أرجواني وأزرق ليلي.",
    key: "#e19bff",
    fill: "#568ef3",
    intensity: 2.2,
    exposure: 1.05,
  },
};
export type LookId = "neutral" | "amber" | "teal" | "noir" | "lavender" | "ice";
export const LOOKS: Record<
  LookId,
  { name: string; en: string; tint: string; exposure: number; contrast: number }
> = {
  neutral: {
    name: "محايد",
    en: "NEUTRAL",
    tint: "#ffffff",
    exposure: 1,
    contrast: 1,
  },
  amber: {
    name: "عنبر",
    en: "AMBER",
    tint: "#ffc38b",
    exposure: 1.08,
    contrast: 1.05,
  },
  teal: {
    name: "فيروزي",
    en: "TEAL",
    tint: "#84d5c4",
    exposure: 0.98,
    contrast: 1.08,
  },
  noir: {
    name: "نوار",
    en: "NOIR",
    tint: "#ccd4df",
    exposure: 0.82,
    contrast: 1.25,
  },
  lavender: {
    name: "ليلكي",
    en: "LAVENDER",
    tint: "#c4a1f4",
    exposure: 1,
    contrast: 0.98,
  },
  ice: {
    name: "جليدي",
    en: "ICE",
    tint: "#9bc7f1",
    exposure: 0.92,
    contrast: 1.02,
  },
};
export type PropId =
  | "cube"
  | "crate"
  | "barrel"
  | "chair"
  | "bench"
  | "lantern"
  | "pillar"
  | "arch"
  | "planter"
  | "crystal"
  | "column"
  | "stairs"
  | "statue"
  | "rocks"
  | "tree"
  | "cactus"
  | "cable"
  | "screen"
  | "ringlight"
  | "camera"
  | "flag"
  | "vase"
  | "table"
  | "robotcase";
export const PROPS: Record<
  PropId,
  {
    name: string;
    en: string;
    kind: "set" | "furniture" | "light" | "tech" | "nature" | "wardrobe";
    description: string;
    color: string;
  }
> = {
  cube: {
    name: "مكعب هندسي",
    en: "BLOCK",
    kind: "set",
    description: "كتلة حرة لتكوين مستويات المشهد.",
    color: "#657a98",
  },
  crate: {
    name: "صندوق خشبي",
    en: "WOOD CRATE",
    kind: "set",
    description: "صندوق خشب مفصل ومثبت الغطاء.",
    color: "#a77e50",
  },
  barrel: {
    name: "برميل معدني",
    en: "STEEL BARREL",
    kind: "set",
    description: "برميل بقاعدة وحافتين معدنيتين.",
    color: "#8d7059",
  },
  chair: {
    name: "كرسي استوديو",
    en: "STUDIO CHAIR",
    kind: "furniture",
    description: "مقعد وظهر وثلاث قوائم واضحة.",
    color: "#687587",
  },
  bench: {
    name: "مقعد حجري",
    en: "STONE BENCH",
    kind: "furniture",
    description: "مقعد تصوير من لوح حجري وأرجل مستقلة.",
    color: "#9b958c",
  },
  lantern: {
    name: "فانوس معلّق",
    en: "PAPER LANTERN",
    kind: "light",
    description: "شكل ورقي شبه متوهج بضوء دافئ.",
    color: "#ffa94f",
  },
  pillar: {
    name: "عمود حجري",
    en: "STONE PILLAR",
    kind: "set",
    description: "عمود مخدد لتكرار الإيقاع المعماري.",
    color: "#b4a993",
  },
  arch: {
    name: "قوس حجري",
    en: "ARCH",
    kind: "set",
    description: "قوس منفرد لبناء مدخل بصري.",
    color: "#b7aa92",
  },
  planter: {
    name: "حوض نبات",
    en: "PLANTER",
    kind: "nature",
    description: "أوراق هندسية متنوعة الارتفاع.",
    color: "#668f68",
  },
  crystal: {
    name: "بلّورة ضوئية",
    en: "PRISM",
    kind: "light",
    description: "منشور من أوجه صلبة يلتقط حواف الضوء.",
    color: "#7eebdc",
  },
  column: {
    name: "عمود نيون",
    en: "NEON COLUMN",
    kind: "light",
    description: "عمود تقني مخدد بحافة باعثة للضوء.",
    color: "#84e8d5",
  },
  stairs: {
    name: "درجات حجرية",
    en: "STEPPED BLOCK",
    kind: "set",
    description: "ثلاث درجات مستوية لبناء حركة الصعود.",
    color: "#8e8e90",
  },
  statue: {
    name: "تمثال هندسي",
    en: "ART SCULPTURE",
    kind: "set",
    description: "تركيب هندسي مجزأ فوق قاعدة مستقلة.",
    color: "#9b87bb",
  },
  rocks: {
    name: "مجموعة صخور",
    en: "ROCK CLUSTER",
    kind: "nature",
    description: "تكوين من ثلاث كتل صخرية مختلفة.",
    color: "#9b8c7d",
  },
  tree: {
    name: "شجرة صنوبر",
    en: "PINE TREE",
    kind: "nature",
    description: "جذع وثلاث طبقات مخروطية هندسية.",
    color: "#609777",
  },
  cactus: {
    name: "صبار",
    en: "SAGUARO",
    kind: "nature",
    description: "ساق رئيسية وفرعان منحنِيان.",
    color: "#77ad75",
  },
  cable: {
    name: "بكرة كابلات",
    en: "CABLE REEL",
    kind: "tech",
    description: "بكرة تصوير كبيرة بقرصي نهاية ومحور.",
    color: "#637187",
  },
  screen: {
    name: "شاشة معاينة",
    en: "PREVIEW MONITOR",
    kind: "tech",
    description: "لوح معاينة مائل بإطار وقاعدة مفصلة.",
    color: "#558c98",
  },
  ringlight: {
    name: "حلقة إضاءة",
    en: "RING LIGHT",
    kind: "light",
    description: "حلقة قائمة بثلاثة أرجل وحامل علوي.",
    color: "#b7d7fa",
  },
  camera: {
    name: "كاميرا فيلم",
    en: "FILM CAMERA",
    kind: "tech",
    description: "جسم كاميرا وعدسة وبكرتا فيلم.",
    color: "#515f70",
  },
  flag: {
    name: "راية قماشية",
    en: "FABRIC FLAG",
    kind: "wardrobe",
    description: "راية مرفوعة على سارية وجسم متحرك.",
    color: "#bd655e",
  },
  vase: {
    name: "مزهرية فخارية",
    en: "CERAMIC VASE",
    kind: "furniture",
    description: "جسم مخروطي وفتحة وكتف مستدير.",
    color: "#a66d58",
  },
  table: {
    name: "طاولة خشبية",
    en: "WORK TABLE",
    kind: "furniture",
    description: "سطح مستوٍ بأربع أرجل مستقلة.",
    color: "#916b4d",
  },
  robotcase: {
    name: "حقيبة أدوات",
    en: "ROBOT CASE",
    kind: "tech",
    description: "حقيبة صيانة مستطيلة بمشابك واضحة.",
    color: "#748393",
  },
};
export type SoundId =
  | "score"
  | "wind"
  | "steps"
  | "silent"
  | "drums"
  | "epic"
  | "rain"
  | "birds"
  | "fire"
  | "city"
  | "machines"
  | "chimes"
  | "heartbeat"
  | "ocean"
  | "forest";
export const SOUNDS: Record<
  SoundId,
  {
    name: string;
    en: string;
    description: string;
    group: "music" | "atmosphere" | "foley" | "silence";
  }
> = {
  score: {
    name: "لحن الرحلة",
    en: "JOURNEY SCORE",
    description: "وتريات هادئة ونغمات دافئة.",
    group: "music",
  },
  wind: {
    name: "رياح ناعمة",
    en: "SOFT WIND",
    description: "نفَس هوائي متكرر للمساحات المفتوحة.",
    group: "atmosphere",
  },
  steps: {
    name: "خطوات",
    en: "FOOTSTEPS",
    description: "نقرات تتزامن مع دورة الساق.",
    group: "foley",
  },
  silent: {
    name: "صمت قصدي",
    en: "INTENTIONAL SILENCE",
    description: "يترك للصورة وقتًا لتتكلم.",
    group: "silence",
  },
  drums: {
    name: "طبول منخفضة",
    en: "LOW DRUMS",
    description: "نبض تركيبـي بطبقات إيقاعية.",
    group: "music",
  },
  epic: {
    name: "نفَس ملحمي",
    en: "EPIC PAD",
    description: "وتر متصاعد منخفض الحدة.",
    group: "music",
  },
  rain: {
    name: "مطر على سقف",
    en: "SOFT RAIN",
    description: "قطرات متفرقة وحبيبات مطرية.",
    group: "atmosphere",
  },
  birds: {
    name: "طيور الفجر",
    en: "DAWN BIRDS",
    description: "نداءات قصيرة متباعدة وهواء خفيف.",
    group: "atmosphere",
  },
  fire: {
    name: "حطب متقد",
    en: "LOW FIRE",
    description: "فرقعات ناعمة ولهب منخفض.",
    group: "foley",
  },
  city: {
    name: "هواء المدينة",
    en: "CITY AMBIENCE",
    description: "رنين حضري بعيد عن الحوار.",
    group: "atmosphere",
  },
  machines: {
    name: "طنين آلي",
    en: "MACHINE ROOM",
    description: "نبض مستمر منخفض التردد.",
    group: "foley",
  },
  chimes: {
    name: "أجراس زجاجية",
    en: "GLASS CHIMES",
    description: "لمعات نغمية قصيرة ورقيقة.",
    group: "music",
  },
  heartbeat: {
    name: "نبض خافت",
    en: "SLOW PULSE",
    description: "نبض جهير بطيء للترقّب.",
    group: "foley",
  },
  ocean: {
    name: "مدّ بعيد",
    en: "DISTANT TIDE",
    description: "هواء عريض متكرر برنين مائي.",
    group: "atmosphere",
  },
  forest: {
    name: "غابة هادئة",
    en: "QUIET FOREST",
    description: "همس أوراق وتدرّج صوتي خافت.",
    group: "atmosphere",
  },
};
export type SoundIdKey = keyof typeof SOUNDS;
export type Segment = {
  id: string;
  motion: MotionId;
  duration: number;
  speed: number;
  view?: ViewId;
  lens?: number;
  cameraMove?: CameraMoveId;
};
export type PropPlacement = {
  id: string;
  prop: PropId;
  x: number;
  y: number;
  z: number;
  rotation: number;
  scale: number;
};
export type MotionFilm = {
  format: "rakan.motion";
  version: 1;
  title: string;
  actor: CastId;
  set: SetId;
  view: ViewId;
  travel: boolean;
  sound: SoundId;
  soundVolume?: number;
  lighting?: LightId;
  look?: LookId;
  props?: PropPlacement[];
  segments: Segment[];
};
export const INITIAL: MotionFilm = {
  format: "rakan.motion",
  version: 1,
  title: "مسرح الأداء — البداية",
  actor: "atlas",
  set: "studio",
  view: "director",
  travel: false,
  sound: "steps",
  soundVolume: 0.68,
  lighting: "softbox",
  look: "neutral",
  props: [
    {
      id: "prop-ringlight-a",
      prop: "ringlight",
      x: -3.55,
      y: 0,
      z: -1.7,
      rotation: 0,
      scale: 1.1,
    },
    {
      id: "prop-crate-a",
      prop: "crate",
      x: 2.65,
      y: 0,
      z: -1.4,
      rotation: 0.3,
      scale: 0.8,
    },
  ],
  segments: [
    {
      id: "take-1",
      motion: "walk",
      duration: 4,
      speed: 1,
      view: "director",
      lens: 35,
      cameraMove: "dollyIn",
    },
    {
      id: "take-2",
      motion: "run",
      duration: 3,
      speed: 1,
      view: "low",
      lens: 24,
      cameraMove: "follow",
    },
    {
      id: "take-3",
      motion: "wave",
      duration: 3,
      speed: 1,
      view: "overShoulder",
      lens: 85,
      cameraMove: "orbitLeft",
    },
    {
      id: "take-4",
      motion: "dance",
      duration: 5,
      speed: 1,
      view: "orbit",
      lens: 50,
      cameraMove: "orbitRight",
    },
  ],
};
export const clamp = (n: number, a: number, b: number) =>
  Math.max(a, Math.min(b, n));
export const totalTime = (f: MotionFilm) =>
  f.segments.reduce((sum, s) => sum + s.duration, 0);
export const segmentStart = (f: MotionFilm, i: number) =>
  f.segments.slice(0, i).reduce((sum, s) => sum + s.duration, 0);
export function sample(f: MotionFilm, t: number) {
  let start = 0;
  for (let i = 0; i < f.segments.length; i++) {
    const segment = f.segments[i];
    if (t < start + segment.duration || i === f.segments.length - 1)
      return {
        segment,
        index: i,
        start,
        local: clamp(t - start, 0, segment.duration),
      };
    start += segment.duration;
  }
  return { segment: f.segments[0], index: 0, start: 0, local: 0 };
}
export function timecode(t: number) {
  const f = Math.max(0, Math.round(t * FPS));
  return `${String(Math.floor(f / (FPS * 60))).padStart(2, "0")}:${String(Math.floor(f / FPS) % 60).padStart(2, "0")}:${String(f % FPS).padStart(2, "0")}`;
}
export const supported = (actor: CastId, motion: MotionId) =>
  CAST[actor].rig === "robot" || motion === "walk";
export function validateMotion(
  raw: string,
): { ok: true; film: MotionFilm } | { ok: false; error: string } {
  try {
    if (raw.length > 120000) throw Error("حجم السيناريو أكبر من 120 كيلوبايت.");
    const f = JSON.parse(raw);
    if (!f || f.format !== "rakan.motion" || f.version !== 1)
      throw Error("استخدم format: rakan.motion و version: 1.");
    if (typeof f.title !== "string" || !f.title.trim() || f.title.length > 100)
      throw Error("اسم المشروع من حرف إلى 100 حرف.");
    for (const [k, table] of [
      ["actor", CAST],
      ["set", SETS],
      ["view", VIEWS],
      ["sound", SOUNDS],
      ["lighting", LIGHTS],
      ["look", LOOKS],
    ] as const) {
      const value =
        f[k] ??
        (k === "lighting" ? "softbox" : k === "look" ? "neutral" : undefined);
      if (!value || !Object.hasOwn(table, value))
        throw Error(`مرجع ${k} غير موجود في المكتبة.`);
    }
    if (typeof f.travel !== "boolean")
      throw Error("خيار travel يجب أن يكون منطقيًا.");
    const soundVolume=f.soundVolume??.68;
    if(typeof soundVolume!=="number"||!Number.isFinite(soundVolume)||soundVolume<0||soundVolume>1)
      throw Error("مستوى الصوت بين 0 و1.");
    const allProps = f.props ?? [];
    if (!Array.isArray(allProps) || allProps.length > 40)
      throw Error("الحد الأقصى 40 قطعة ديكور.");
    const propIds = new Set<string>();
    const props: PropPlacement[] = allProps.map(
      (p: PropPlacement, i: number) => {
        if (
          !p ||
          !Object.hasOwn(PROPS, p.prop) ||
          typeof p.id !== "string" ||
          !p.id ||
          propIds.has(p.id)
        )
          throw Error(`مرجع قطعة الديكور ${i + 1} غير صالح.`);
        propIds.add(p.id);
        for (const key of ["x", "y", "z", "rotation", "scale"] as const)
          if (
            typeof p[key] !== "number" ||
            !Number.isFinite(p[key]) ||
            Math.abs(p[key]) > 40
          )
            throw Error(`حقل ${key} غير صالح في القطعة ${i + 1}.`);
        if (p.scale < 0.15 || p.scale > 3)
          throw Error(`مقياس القطعة ${i + 1} بين .15 و3.`);
        return {
          id: p.id,
          prop: p.prop,
          x: p.x,
          y: p.y,
          z: p.z,
          rotation: p.rotation,
          scale: p.scale,
        };
      },
    );
    if (
      !Array.isArray(f.segments) ||
      f.segments.length < 1 ||
      f.segments.length > 40
    )
      throw Error("المشروع من حركة إلى 40 مقطعًا.");
    const ids = new Set<string>();
    const segments: Segment[] = f.segments.map((s: Segment, i: number) => {
      if (
        !s ||
        typeof s.id !== "string" ||
        !s.id ||
        s.id.length > 80 ||
        ids.has(s.id)
      )
        throw Error(`معرّف المقطع ${i + 1} غير صالح.`);
      ids.add(s.id);
      if (
        !s.motion ||
        !Object.hasOwn(CLIPS, s.motion) ||
        !supported(f.actor, s.motion)
      )
        throw Error(`الحركة ${i + 1} غير متاحة للشخصية المحددة.`);
      if (
        typeof s.duration !== "number" ||
        !Number.isFinite(s.duration) ||
        s.duration < 0.5 ||
        s.duration > 30
      )
        throw Error(`مدة الحركة ${i + 1} بين 0.5 و30 ثانية.`);
      if (
        typeof s.speed !== "number" ||
        !Number.isFinite(s.speed) ||
        s.speed < 0.25 ||
        s.speed > 2
      )
        throw Error(`سرعة الحركة ${i + 1} بين .25 و2.`);
      if (s.view && !Object.hasOwn(VIEWS, s.view))
        throw Error(`الكاميرا ${i + 1} غير موجودة.`);
      if (s.lens && !LENSES.includes(s.lens as never))
        throw Error(`العدسة ${i + 1} غير موجودة.`);
      if (s.cameraMove && !Object.hasOwn(CAMERA_MOVES, s.cameraMove))
        throw Error(`مسار الكاميرا ${i + 1} غير موجود.`);
      return {
        id: s.id,
        motion: s.motion,
        duration: s.duration,
        speed: s.speed,
        ...(s.view ? { view: s.view } : {}),
        ...(s.lens ? { lens: s.lens } : {}),
        ...(s.cameraMove ? { cameraMove: s.cameraMove } : {}),
      };
    });
    if (segments.reduce((sum, s) => sum + s.duration, 0) > 600)
      throw Error("حد الفيلم 10 دقائق.");
    return {
      ok: true,
      film: {
        format: "rakan.motion",
        version: 1,
        title: f.title.trim(),
        actor: f.actor,
        set: f.set,
        view: f.view,
        travel: f.travel,
        sound: f.sound,
        soundVolume,
        lighting: f.lighting ?? "softbox",
        look: f.look ?? "neutral",
        props,
        segments,
      },
    };
  } catch (e) {
    return {
      ok: false,
      error:
        e instanceof SyntaxError
          ? "ملف JSON غير صالح."
          : e instanceof Error
            ? e.message
            : "تعذر التحقق من الملف.",
    };
  }
}
export function guide() {
  return `# RAKAN MOTION 3.1 — كتالوج المخرج

هذا عقد مخرج متصل بمعرّفات يمكن للتطبيق التحقق منها. الكتالوج: ${Object.keys(CAST).length} وجوه (بعضها ألوان لنفس الهيكل)، ${Object.keys(CLIPS).length} مقطع، ${Object.keys(SETS).length} بيئة، ${Object.keys(VIEWS).length} تكوين كاميرا، ${Object.keys(CAMERA_MOVES).length} مسار، ${Object.keys(LIGHTS).length} إضاءة، ${Object.keys(LOOKS).length} مظهر، ${Object.keys(PROPS).length} قطعة، ${Object.keys(SOUNDS).length} صوت.

## الوجوه
${Object.entries(CAST)
  .map(
    ([id, a]) => `- ${id}: ${a.name}, ${a.role}, ${a.bones} مفصلًا. ${a.desc}`,
  )
  .join("\n")}

## حركات GLB الفعلية
${Object.entries(CLIPS)
  .map(
    ([id, c]) =>
      `- ${id} / ${c.clip}: ${c.name}; ${c.group}; ${c.seconds}s نموذجية؛ ${c.loop ? "حلقي" : "نهاية ثابتة"}.`,
  )
  .join("\n")}

## استوديوهات التصوير
${Object.entries(SETS)
  .map(([id, s]) => `- ${id}: ${s.name}. ${s.desc}`)
  .join("\n")}

## المخرج والكاميرا
${Object.entries(VIEWS)
  .map(([id, n]) => `- view.${id}: ${n}`)
  .join("\n")}
${Object.entries(CAMERA_MOVES)
  .map(([id, n]) => `- cameraMove.${id}: ${n}`)
  .join("\n")}
العدسات: ${LENSES.join(", ")} مم. view/lens/cameraMove اختيارية لكل مقطع؛ تتقدم قيم المقطع على قيم المشروع.

## الإضاءة والمظهر
${Object.entries(LIGHTS)
  .map(([id, l]) => `- light.${id}: ${l.name}: ${l.description}`)
  .join("\n")}
${Object.entries(LOOKS)
  .map(([id, l]) => `- look.${id}: ${l.name}`)
  .join("، ")}

## مكتبة المشهد
${Object.entries(PROPS)
  .map(([id, p]) => `- prop.${id}: ${p.name} — ${p.description}`)
  .join("\n")}
كل prop يحتاج id فريدًا وموضع x,y,z ضمن ±40 ومقياس .15–3. الحد 40 قطعة.

## الصوت
${Object.entries(SOUNDS)
  .map(([id, s]) => `- sound.${id}: ${s.name} (${s.group}): ${s.description}`)
  .join("\n")}

## قواعد العقد
format=rakan.motion, version=1, fps=30؛ ترتيب segments ترتيب التشغيل. كل مقطع .5–30 ثانية وسرعته .25–2×؛ لا يتجاوز المشروع 40 مقطعًا أو 600 ثانية. المسارات والكاميرات والإضاءة تسميات من هذا الكتالوج فقط. أطلس/نوفا/جمر/يشم/أونيكس/شموس ألوان هيكل GLB واحد؛ سليم نموذج مختلف يدعم walk فقط. لا تخترع حركة بشرية لا يحتويها النموذج.

## مثال كامل
\`\`\`json
${JSON.stringify(INITIAL, null, 2)}
\`\`\`
`;
}
export function download(
  data: string | Blob,
  name: string,
  type = "application/json",
) {
  const blob = typeof data === "string" ? new Blob([data], { type }) : data;
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name.replace(/[\\/:*?"<>|]/g, "-");
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 20000);
}
