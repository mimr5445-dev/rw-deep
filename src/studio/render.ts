import {
  ACTORS,
  CAMERAS,
  FPS,
  STAGES,
  limit,
  positionAt,
  type Shot,
} from "./model";
export type Images = Record<string, HTMLImageElement>;
let loaded: Promise<Images> | null = null;

const ALL: [string, string][] = [
  ...Object.entries(STAGES).map(([id, s]) => [id, s.file] as [string, string]),
  ...Object.entries(ACTORS).map(
    ([id, a]) => [id, `/frames/${a.file}.webp`] as [string, string],
  ),
];

export function loadImages(): Promise<Images> {
  if (!loaded)
    loaded = Promise.all(
      ALL.map(
        ([id, src]) =>
          new Promise<[string, HTMLImageElement]>((res, rej) => {
            const image = new Image();
            image.onload = () => res([id, image]);
            image.onerror = () =>
              rej(new Error("تعذّر تحميل أصل المشهد. أعد المحاولة."));
            image.src = src;
          }),
      ),
    )
      .then(Object.fromEntries)
      .catch((e) => {
        loaded = null;
        throw e;
      });
  return loaded;
}

/** حركة الكاميرا: دالة حتمية في الزمن. القوالب الثمانية تعطي كل منها معنى سينمائيًا مختلفًا. */
export function viewTransform(shot: Shot, local: number) {
  const raw = limit(Math.floor(local * FPS) / FPS, 0, shot.duration);
  const t = limit(raw / shot.duration, 0, 1);
  const ease = t * t * (3 - 2 * t);
  const lensZoom = { 24: 1, 35: 1.035, 50: 1.16, 85: 1.43 }[shot.lens] ?? 1.035;
  let z = lensZoom;
  let x = 0;
  let y = 0;
  switch (shot.camera) {
    case "push":
      z *= 1 + 0.16 * ease;
      break;
    case "pan":
      z *= 1 + 0.05 * ease;
      x = (ease - 0.5) * 0.075;
      break;
    case "crane":
      z *= 1 + 0.1 * ease;
      y = (0.5 - ease) * 0.045;
      break;
    case "handheld": {
      const shake = 0.011;
      x = Math.sin(raw * 7.3) * shake + Math.sin(raw * 2.1) * shake * 0.7;
      y = Math.cos(raw * 6.1) * shake * 0.8;
      z *= 1 + 0.03 * ease;
      break;
    }
    case "orbit":
      z *= 1 + 0.08 * ease;
      x = Math.sin(ease * Math.PI * 1.1) * 0.035;
      y = Math.cos(ease * Math.PI * 1.1) * 0.018 - 0.018;
      break;
    case "whip": {
      const fast =
        ease < 0.5 ? Math.pow(ease * 2, 2) : 1 - Math.pow((1 - ease) * 2, 2);
      x = (fast - 0.5) * 0.16;
      z *= 1.06;
      break;
    }
    case "drift":
      z *= 1 + 0.06 * ease;
      x = (ease - 0.5) * 0.022;
      y = -ease * 0.008;
      break;
    default:
      break;
  }
  return { z, x, y };
}

export function pointerWorld(shot: Shot, local: number, x: number, y: number) {
  const v = viewTransform(shot, local);
  return {
    x: limit((x - 0.5 - v.x) / v.z + 0.5, 0.02, 0.98),
    y: limit((y - 0.5 - v.y) / v.z + 0.5, 0.1, 0.99),
  };
}

export function stageImage(images: Images, shot: Shot) {
  return images[shot.stage];
}

export function renderFrame(
  canvas: HTMLCanvasElement,
  images: Images,
  shot: Shot,
  local: number,
) {
  const ctx = canvas.getContext("2d", { alpha: false });
  if (!ctx) return;
  const w = canvas.width;
  const h = canvas.height;
  const t = Math.floor(local * FPS) / FPS;
  const plate = images[shot.stage];
  const v = viewTransform(shot, local);
  ctx.save();
  ctx.fillStyle = "#151514";
  ctx.fillRect(0, 0, w, h);
  ctx.translate(w * (0.5 + v.x), h * (0.5 + v.y));
  ctx.scale(v.z, v.z);
  ctx.translate(-w / 2, -h / 2);
  const cover = Math.max(w / plate.width, h / plate.height);
  ctx.drawImage(
    plate,
    (w - plate.width * cover) / 2,
    (h - plate.height * cover) / 2,
    plate.width * cover,
    plate.height * cover,
  );

  if (shot.actor !== "none") {
    const actor = images[ACTORS[shot.actor].file];
    if (actor) {
      const mark = positionAt(shot, t);
      const height = shot.size * h;
      const width = (height * actor.width) / actor.height;
      const x = mark.x * w;
      const y = mark.y * h;
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(width * 0.48, height * 0.052);
      const shadow = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
      shadow.addColorStop(0, "rgba(12,9,8,.62)");
      shadow.addColorStop(1, "rgba(12,9,8,0)");
      ctx.fillStyle = shadow;
      ctx.beginPath();
      ctx.arc(0, 0, 1, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      if (shot.stage === "night") ctx.filter = "brightness(0.48) saturate(0.5)";
      else if (shot.stage === "gate") ctx.filter = "brightness(.88)";
      else if (shot.stage === "city") ctx.filter = "sepia(.08) contrast(1.02)";
      ctx.drawImage(actor, x - width / 2, y - height, width, height);
      ctx.filter = "none";
    }
  }
  ctx.restore();

  if (shot.caption) {
    ctx.save();
    ctx.font = `500 ${Math.round(h * 0.046)}px 'IBM Plex Sans Arabic',sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.direction = "rtl";
    const bw = Math.min(
      w * 0.9,
      ctx.measureText(shot.caption).width + h * 0.06,
    );
    ctx.fillStyle = "rgba(10,10,13,.65)";
    ctx.fillRect((w - bw) / 2, h * 0.87, bw, h * 0.085);
    ctx.fillStyle = "#fff";
    ctx.fillText(shot.caption, w / 2, h * 0.913, w * 0.86);
    ctx.restore();
  }
}

export const CAMERA_IDS = Object.keys(CAMERAS);
