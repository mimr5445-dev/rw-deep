import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
import fs from "node:fs/promises";
import { execFileSync } from "node:child_process";
const base = process.env.TEST_URL || "http://127.0.0.1:3000";
const browser = await chromium.launch({
  headless: true,
  args: [
    "--no-sandbox",
    "--enable-unsafe-swiftshader",
    "--use-angle=swiftshader",
  ],
});
const page = await browser.newPage({
  viewport: { width: 1440, height: 1000 },
  acceptDownloads: true,
});
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
let savedId;
try {
  await page.goto(base + "/motion");
  await page.waitForSelector('.m-workspace .m-stage > canvas[data-bones="43"]');
  await page.waitForTimeout(250);
  await page.getByLabel("موضع الحركة", { exact: true }).fill(".2");
  const pose1 = await page
    .locator(".m-workspace .m-stage > canvas")
    .getAttribute("data-pose-signature");
  const bitmap1 = await page.locator(".m-workspace .m-stage > canvas").evaluate((c) => c.toDataURL());
  await page.getByLabel("موضع الحركة", { exact: true }).fill(".65");
  const pose2 = await page
    .locator(".m-workspace .m-stage > canvas")
    .getAttribute("data-pose-signature");
  assert.notEqual(
    pose1,
    pose2,
    "Bone quaternions must change, not just root position",
  );
  const bitmap2 = await page.locator(".m-workspace .m-stage > canvas").evaluate((c) => c.toDataURL());
  assert.notEqual(bitmap1, bitmap2);
  await page.getByLabel("موضع الحركة", { exact: true }).fill(".2");
  assert.equal(
    await page.locator(".m-workspace .m-stage > canvas").getAttribute("data-pose-signature"),
    pose1,
    "Seeking backward must restore the same bone pose",
  );
  console.log("PASS 43-bone deformation and deterministic backwards seeking");
  await page
    .getByRole("button", { name: "إظهار الهيكل العظمي", exact: true })
    .click();
  assert.equal(
    await page
      .getByRole("button", { name: "إظهار الهيكل العظمي", exact: true })
      .getAttribute("aria-pressed"),
    "true",
  );
  await page
    .getByRole("button", { name: "إظهار الهيكل العظمي", exact: true })
    .click();
  await page
    .locator(".m-workspace .m-shelf .m-motion-strip")
    .getByRole("button", { name: "إضافة تلويح", exact: true })
    .click();
  await page.waitForTimeout(200);
  let draft = async () =>
    JSON.parse(
      await page.evaluate(() =>
        localStorage.getItem("rakan.motion.workspace.v1"),
      ),
    );
  assert.equal((await draft()).film.segments.length, 5);
  await page.getByLabel("موضع الحركة").fill("15.4");
  assert.match(
    await page.locator(".m-active-motion strong").innerText(),
    /تلويح/,
  );
  await page.getByRole("button", { name: "تراجع", exact: true }).click();
  assert.equal((await draft()).film.segments.length, 4);
  await page.getByRole("button", { name: "إعادة", exact: true }).click();
  assert.equal((await draft()).film.segments.length, 5);
  console.log("PASS action composition, skeleton toggle and undo/redo");
  await page.locator(".m-cast-card").filter({ hasText: "نوفا" }).click();
  await page.waitForTimeout(200);
  assert.equal((await draft()).film.actor, "nova");
  await page.locator(".m-cast-card").filter({ hasText: "سليم" }).click();
  await page.waitForSelector('.m-workspace .m-stage > canvas[data-bones="19"]');
  assert.ok((await draft()).film.segments.every((s) => s.motion === "walk"));
  await page.getByLabel("موضع الحركة").fill(".15");
  const h1 = await page.locator(".m-workspace .m-stage > canvas").getAttribute("data-pose-signature");
  await page.getByLabel("موضع الحركة").fill(".6");
  assert.notEqual(
    await page.locator(".m-workspace .m-stage > canvas").getAttribute("data-pose-signature"),
    h1,
    "Human skeleton must walk",
  );
  console.log("PASS human rig and supported-clip contract");
  await page
    .getByRole("button", { name: "السيناريو", exact: true })
    .first()
    .click();
  const editor = page.getByLabel("سيناريو الحركة JSON");
  const film = JSON.parse(await editor.inputValue());
  await editor.fill("{broken");
  await page.getByRole("button", { name: "تحقق", exact: true }).click();
  await page.locator('.m-editor [role="alert"]').waitFor();
  film.actor = "atlas";
  film.title = "اختبار هيكل فعلي";
  film.segments = [{ id: "test-walk", motion: "walk", duration: 1, speed: 1 }];
  await editor.fill(JSON.stringify(film));
  await page
    .getByRole("button", { name: "تطبيق على المسرح", exact: true })
    .click();
  await page.waitForSelector('.m-workspace .m-stage > canvas[data-bones="43"]');
  console.log("PASS DSL validation and timeline application");
  const save = page.waitForResponse(
    (r) => r.url().endsWith("/api/motion") && r.request().method() === "POST",
  );
  await page.getByRole("button", { name: "حفظ المشروع", exact: true }).click();
  const r = await save;
  assert(r.ok());
  savedId = (await r.json()).id;
  const all = await page.request.get(base + "/api/motion");
  assert((await all.json()).projects.some((p) => p.id === savedId));
  await page.reload();
  await page.waitForSelector('.m-workspace .m-stage > canvas[data-bones="43"]');
  assert.equal((await draft()).film.title, film.title);
  const oldFilms = await (await page.request.get(base + "/api/films")).json();
  const classicScripts = await (
    await page.request.get(base + "/api/scripts")
  ).json();
  assert(
    !oldFilms.films.some((p) => p.id === savedId),
    "Motion must not appear in the plate editor",
  );
  assert(
    !classicScripts.scripts.some((p) => p.id === savedId),
    "Motion must not appear in legacy scripts",
  );
  console.log("PASS server save/list and local project restore");
  await page.getByRole("button", { name: "تصدير المشهد", exact: true }).click();
  const download = page.waitForEvent("download", { timeout: 60000 });
  await page.getByRole("button", { name: "بدء تصدير الفيديو" }).click();
  const file = await download;
  const path = await file.path();
  const bytes = await fs.readFile(path);
  assert(bytes.length > 18000, "Must record actual video frames");
  assert(
    bytes.includes(Buffer.from("V_VP")) ||
      bytes.subarray(4, 8).toString() === "ftyp",
  );
  await file.saveAs("/tmp/rakan-motion-film.webm");
  const report = JSON.parse(
    execFileSync(
      "ffprobe",
      [
        "-v",
        "error",
        "-count_frames",
        "-show_entries",
        "stream=codec_type,nb_read_frames",
        "-of",
        "json",
        "/tmp/rakan-motion-film.webm",
      ],
      { encoding: "utf8" },
    ),
  );
  const frames = Number(
    report.streams.find((s) => s.codec_type === "video")?.nb_read_frames,
  );
  assert.equal(
    frames,
    30,
    "One second of skeletal motion must contain 30 actual frames",
  );
  assert(
    report.streams.some((s) => s.codec_type === "audio"),
    "Audio track required",
  );
  const hashes = execFileSync(
    "ffmpeg",
    [
      "-v",
      "error",
      "-i",
      "/tmp/rakan-motion-film.webm",
      "-map",
      "0:v:0",
      "-f",
      "framemd5",
      "-",
    ],
    { encoding: "utf8" },
  )
    .split("\n")
    .filter((s) => s && !s.startsWith("#"))
    .map((s) => s.split(",").at(-1).trim());
  assert(
    new Set(hashes).size > 20,
    "Encoded video must show moving joints, not repeat a still",
  );
  console.log(
    "PASS exported file: 30 frames, changing bone poses and an audio track",
  );
  console.log("PASS real skeletal video export", bytes.length, "bytes");
  await page.getByLabel("إغلاق النافذة", { exact: true }).click();
  await page.setViewportSize({ width: 390, height: 844 });
  assert(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  );
  await page
    .locator(".m-mobile-nav")
    .getByRole("button", { name: "مكتبة الحركة" })
    .click();
  const tabs = await page.locator(".m-library-tabs button").count();
  assert.equal(tabs, 8, "Master catalogue must expose all eight departments");
  await page
    .locator(".m-library-tabs button")
    .filter({ hasText: "الشخصيات" })
    .click();
  assert.equal(
    await page.locator(".m-character-asset").count(),
    7,
    "Seven indexed faces including every colourway",
  );
  await page
    .locator(".m-library-tabs button")
    .filter({ hasText: "ديكور المشهد" })
    .click();
  assert.equal(
    await page.locator(".m-prop-asset").count(),
    24,
    "Twenty-four real set pieces",
  );
  await page
    .locator(".m-library-tabs button")
    .filter({ hasText: "الحركات" })
    .click();
  assert.equal(
    await page.locator(".m-motion-library-card").count(),
    14,
    "Fourteen GLB clips",
  );
  await page
    .locator(".m-library-tabs button")
    .filter({ hasText: "الصوت" })
    .click();
  assert.equal(
    await page.locator(".m-sound-card").count(),
    15,
    "Fifteen local audio assets",
  );
  await page
    .locator(".m-mobile-nav")
    .getByRole("button", { name: "دليل المخرج" })
    .click();
  await page
    .getByRole("button", { name: "تنزيل دليل المخرج", exact: true })
    .waitFor();
  assert.deepEqual(errors, []);
  console.log(
    "PASS phone layout, library search, director guide; no runtime errors",
  );
} finally {
  if (savedId) await page.request.delete(base + "/api/motion?id=" + savedId);
  await browser.close();
}
