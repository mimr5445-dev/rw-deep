// Capture reference art from the ACTUAL animated glTF model in the rendered studio.
import { chromium } from "@playwright/test";
import sharp from "sharp";
import fs from "node:fs";
import ts from "typescript";
const js = ts.transpileModule(fs.readFileSync("src/motion/model.ts", "utf8"), {
  compilerOptions: {
    target: ts.ScriptTarget.ES2022,
    module: ts.ModuleKind.ESNext,
  },
}).outputText;
const { INITIAL, CAST, CLIPS } = await import(
  "data:text/javascript;base64," + Buffer.from(js).toString("base64")
);
const base = process.env.TEST_URL || "http://127.0.0.1:3000";
const browser = await chromium.launch({
  headless: true,
  args: [
    "--no-sandbox",
    "--enable-unsafe-swiftshader",
    "--use-angle=swiftshader",
  ],
});
fs.mkdirSync("public/motion/previews", { recursive: true });
const page = await browser.newPage({
  viewport: { width: 1440, height: 1000 },
  deviceScaleFactor: 1,
});
const overrides = {
  walk: 0.5,
  run: 0.5,
  wave: 0.8,
  jump: 0.3,
  dance: 1.6,
  idle: 0.4,
  sit: 0.5,
  yes: 0.9,
  punch: 0.4,
  thumbs: 1,
  no: 0.8,
  stand: 0.2,
  leap: 0.4,
  fall: 0.6,
};
async function frame(actor, motion, t) {
  const film = {
    ...INITIAL,
    actor,
    view: "front",
    travel: false,
    segments: [{ id: "reference", motion, duration: 4, speed: 1 }],
  };
  await page.goto(base + "/motion");
  await page.evaluate(
    (film) =>
      localStorage.setItem(
        "rakan.motion.workspace.v1",
        JSON.stringify({ film, id: null, saved: false }),
      ),
    film,
  );
  await page.reload();
  await page.waitForSelector(`canvas[data-bones="${CAST[actor].bones}"]`, {
    timeout: 30000,
  });
  await page.locator(".m-stage-loading").waitFor({ state: "hidden" });
  await page.waitForTimeout(210);
  await page.getByLabel("موضع الحركة", { exact: true }).fill(String(t));
  await page.waitForTimeout(80);
  const data = await page
    .locator(".m-stage canvas")
    .evaluate((c) => ({
      image: c.toDataURL("image/png"),
      w: c.width,
      h: c.height,
    }));
  const raw = Buffer.from(data.image.split(",")[1], "base64");
  const h = Math.floor(data.h * 0.96),
    w = Math.min(data.w, Math.floor(data.h * 0.96));
  return sharp(raw).extract({
    left: Math.floor((data.w - w) / 2),
    top: Math.floor(data.h * 0.02),
    width: w,
    height: h,
  });
}
try {
  for (const actor of Object.keys(CAST)) {
    const photo = await frame(actor, "walk", 0.45);
    await photo
      .resize(240, 290, { fit: "cover" })
      .webp({ quality: 86 })
      .toFile(`public/motion/previews/portrait-${actor}.webp`);
    console.log("portrait", actor);
  }
  for (const motion of Object.keys(CLIPS)) {
    const photo = await frame("atlas", motion, overrides[motion] || 0.5);
    await photo
      .resize(240, 240, { fit: "cover" })
      .webp({ quality: 86 })
      .toFile(`public/motion/previews/${motion}.webp`);
    console.log("pose", motion);
  }
  const files = ["walk", "run", "wave", "jump", "dance", "sit"];
  await sharp({
    create: { width: 960, height: 640, channels: 3, background: "#151e2d" },
  })
    .composite(
      await Promise.all(
        files.map(async (id, i) => ({
          input: await sharp(`public/motion/previews/${id}.webp`)
            .resize(320, 320)
            .toBuffer(),
          left: (i % 3) * 320,
          top: Math.floor(i / 3) * 320,
        })),
      ),
    )
    .jpeg({ quality: 90 })
    .toFile(".rakan-qa/motion-reference-sheet.jpg");
} finally {
  await browser.close();
}
