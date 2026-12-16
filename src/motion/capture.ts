import { MotionWorld } from "./world";
import { renderOfflineSound } from "./audio";
import { FPS, totalTime, type MotionFilm } from "./model";
import type { Output } from "mediabunny";

/** Deterministic offline rendering. One encoded frame per 1/FPS; no wall-clock capture or frame dropping. */
export async function captureFilm(
  film: MotionFilm,
  onProgress: (n: number) => void,
  signal: AbortSignal,
): Promise<Blob> {
  if (!("VideoEncoder" in globalThis))
    throw Error(
      "يتطلب تصدير الفيديو WebCodecs في متصفح حديث. يظل حفظ الإطار والسيناريو متاحًا.",
    );
  const {
    Output,
    BufferTarget,
    CanvasSource,
    AudioBufferSource,
    WebMOutputFormat,
    Mp4OutputFormat,
    Quality,
    canEncodeVideo,
    canEncodeAudio,
  } = await import("mediabunny");
  const [avc, aac, vp9, vp8, opus] = await Promise.all([
    canEncodeVideo("avc", { width: 1280, height: 800 }),
    canEncodeAudio("aac", { sampleRate: 48000, numberOfChannels: 1 }),
    canEncodeVideo("vp9", { width: 1280, height: 800 }),
    canEncodeVideo("vp8", { width: 1280, height: 800 }),
    canEncodeAudio("opus", { sampleRate: 48000, numberOfChannels: 1 }),
  ]);
  const mp4 = avc && aac;
  if (!mp4 && (!opus || (!vp8 && !vp9)))
    throw Error(
      "لا يوفّر جهازك مرمّز صورة وصوت مناسبًا. صدّر PNG أو JSON بدلًا من ملف غير سليم.",
    );
  const guard = () => {
    if (signal.aborted) throw new DOMException("أُلغي التصدير", "AbortError");
  };
  guard();
  const canvas = document.createElement("canvas");
  canvas.width = 1280;
  canvas.height = 800;
  let world: MotionWorld | null = null,
    output: Output | null = null;
  try {
    world = new MotionWorld(canvas);
    const [loaded, sound] = await Promise.all([
      world.actor(film.actor),
      renderOfflineSound(film),
    ]);
    guard();
    if (!loaded) throw Error("تعذّر تجهيز نموذج التصدير.");
    world.size(1280, 800, 1);
    const target = new BufferTarget();
    output = new Output({
      format: mp4 ? new Mp4OutputFormat() : new WebMOutputFormat(),
      target,
    });
    const video = new CanvasSource(canvas, {
      codec: mp4 ? "avc" : vp8 ? "vp8" : "vp9",
      quality: new Quality({ bitrate: 5000000 }),
      keyFrameInterval: 1,
    });
    const audio = new AudioBufferSource({
      codec: mp4 ? "aac" : "opus",
      quality: new Quality({ bitrate: 96000 }),
    });
    output.addVideoTrack(video, { frameRate: FPS });
    output.addAudioTrack(audio);
    output.setMetadataTags({
      title: film.title,
      artist: "Rakan Motion Studio",
    });
    await output.start();
    guard();
    await audio.add(sound);
    audio.close();
    const total = totalTime(film),
      count = Math.ceil(total * FPS);
    for (let i = 0; i < count; i++) {
      guard();
      const t = i / FPS;
      world.render(film, t, false, false);
      await video.add(t, Math.min(1 / FPS, total - t));
      onProgress(Math.min(99, Math.round(((i + 1) / count) * 100)));
      if (i % 3 === 0) await new Promise((r) => setTimeout(r, 0));
    }
    video.close();
    guard();
    await output.finalize();
    guard();
    if (!target.buffer || target.buffer.byteLength < 1500)
      throw Error("تعذّر إكمال ترميز الفيديو. لم يُحفظ ملف فارغ.");
    onProgress(100);
    return new Blob([target.buffer], {
      type: mp4 ? "video/mp4" : "video/webm",
    });
  } finally {
    if (output && output.state !== "finalized" && output.state !== "canceled")
      await output.cancel().catch(() => {});
    world?.dispose();
  }
}
