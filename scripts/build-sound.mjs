// Original seeded procedural audio (no third-party samples). Regenerate: node scripts/build-sound.mjs
import { mkdirSync, writeFileSync } from "node:fs";
mkdirSync("public/sound", { recursive: true });
const rate = 22050;
const seconds = 12;
const len = rate * seconds;
let state = 4241;
const rand = () => {
  state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
  return state / 4294967296;
};
for (const name of ["wind", "score", "drums", "epic", "rain", "birds", "fire", "city", "machines", "chimes", "heartbeat", "ocean", "forest"]) {
  const out = Buffer.alloc(44 + len * 2);
  out.write("RIFF");
  out.writeUInt32LE(len * 2 + 36, 4);
  out.write("WAVEfmt ", 8);
  out.writeUInt32LE(16, 16);
  out.writeUInt16LE(1, 20);
  out.writeUInt16LE(1, 22);
  out.writeUInt32LE(rate, 24);
  out.writeUInt32LE(rate * 2, 28);
  out.writeUInt16LE(2, 32);
  out.writeUInt16LE(16, 34);
  out.write("data", 36);
  out.writeUInt32LE(len * 2, 40);
  let low = 0;
  let slow = 0;
  for (let i = 0; i < len; i++) {
    const t = i / rate;
    low = low * 0.955 + (rand() - 0.5) * 0.045;
    slow = slow * 0.992 + low * 0.008;
    const wind =
      (low * 1.4 + slow * 2.5) *
      (0.64 + 0.22 * Math.sin(t * 0.74) + 0.13 * Math.cos(t * 1.5));
    let val = 0;
    if (name === "wind") {
      val = wind * 2.4;
    } else if (name === "score") {
      const freq = [196, 246.94, 293.66, 329.63, 293.66, 246.94][
        Math.floor(t / 2) % 6
      ];
      const d = t % 2;
      const pad =
        0.14 * Math.sin(2 * Math.PI * 98 * t) +
        0.085 * Math.sin(2 * Math.PI * 146.83 * t) +
        0.05 * Math.sin(2 * Math.PI * 196.1 * t);
      const note =
        0.16 *
        Math.sin(2 * Math.PI * freq * t) *
        Math.min(1, d * 5) *
        Math.exp(-d * 1.4);
      val = (pad + note) * (0.86 + 0.14 * Math.cos(t * 0.5)) + wind * 0.55;
    } else if (name === "drums") {
      const beat = t % 0.9375;
      const env = Math.exp(-beat * 11);
      val =
        wind * 0.38 +
        env *
          (0.34 * Math.sin(2 * Math.PI * 62 * t) +
            0.19 * Math.sin(2 * Math.PI * 124 * t) +
            0.1 * (rand() - 0.5));
      if (beat < 0.03) val += 0.32 * Math.sin(2 * Math.PI * 46 * t);
    } else if (name === "epic") {
      const swell = 0.42 + 0.3 * Math.sin(t * 0.42);
      const chord = [146.83, 174.61, 220, 293.66][Math.floor(t / 3) % 4];
      val = swell * (0.19 * Math.sin(2 * Math.PI * chord * t) + 0.12 * Math.sin(2 * Math.PI * chord * 1.5 * t) + 0.09 * Math.sin(2 * Math.PI * chord * 2 * t)) + wind * 0.6;
    } else if (name === "rain") {
      const drop = rand() > 0.84 ? (rand() - .5) * 1.3 : 0;
      val = wind * 1.75 + drop;
    } else if (name === "birds") {
      const note = (t * 1.72) % 3;
      const envelope = Math.max(0, 1 - note / .28) * (rand() > .995 ? .36 : .16);
      val = wind * .32 + envelope * Math.sin(2 * Math.PI * (1120 + 220 * Math.sin(t * 7)) * t);
    } else if (name === "fire") {
      val = wind * .55 + (rand() > .982 ? (rand() - .5) * .7 : 0) + Math.sin(2 * Math.PI * (44 + Math.sin(t * 2) * 6) * t) * .14;
    } else if (name === "city") {
      val = wind * .35 + Math.sin(2 * Math.PI * 83 * t) * .12 + Math.sin(2 * Math.PI * 122 * t + Math.sin(t) * .5) * .06;
    } else if (name === "machines") {
      val = .22 * Math.sin(2 * Math.PI * 51 * t) + .12 * Math.sin(2 * Math.PI * 103 * t) + wind * .18;
    } else if (name === "chimes") {
      const step = t % 2.4;
      const freq = [659.25, 783.99, 987.77, 880][Math.floor(t / 2.4) % 4];
      val = Math.exp(-step * 1.6) * (.25 * Math.sin(2 * Math.PI * freq * t) + .09 * Math.sin(2 * Math.PI * freq * 2.76 * t)) + wind * .08;
    } else if (name === "heartbeat") {
      const beat = t % .95;
      val = .33 * Math.exp(-beat * 10) * Math.sin(2 * Math.PI * 48 * t) + .12 * Math.exp(-Math.abs(beat - .18) * 18) * Math.sin(2 * Math.PI * 62 * t);
    } else if (name === "ocean") {
      val = wind * (1.1 + .55 * Math.sin(t * .48)) + Math.sin(2 * Math.PI * 61 * t) * .12;
    } else {
      val = wind * .85 + Math.sin(2 * Math.PI * 416 * t) * Math.max(0, Math.sin(t * 2.3)) * .045 + Math.sin(2 * Math.PI * 523 * t) * Math.max(0, Math.cos(t * 1.7)) * .04;
    }
    const envelope = Math.min(1, t / 0.12, (seconds - t) / 0.15);
    out.writeInt16LE(
      Math.round(Math.max(-0.98, Math.min(0.98, val * envelope)) * 32767),
      44 + i * 2,
    );
  }
  writeFileSync(`public/sound/${name}.wav`, out);
  console.log(name, "12s original mono PCM");
}
