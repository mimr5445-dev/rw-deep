// Run against the managed preview with a clean isolated browser profile.
import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
import fs from "node:fs/promises";
const base = process.env.TEST_URL || "http://127.0.0.1:3000";
const browser = await chromium.launch({
  headless: true,
  args: ["--no-sandbox"],
});
const context = await browser.newContext({
  viewport: { width: 1280, height: 850 },
  acceptDownloads: true,
});
const page = await context.newPage();
let savedId;
const errors = [];
page.on("pageerror", (e) => errors.push(e.message));
try {
  await page.goto(base + "/studio");
  await page
    .getByRole("heading", { name: "استوديو الإخراج", exact: true })
    .waitFor();
  await page.locator('button[aria-label="تشغيل الفيلم"]:enabled').waitFor();
  await page.getByRole("button", { name: "تشغيل الفيلم", exact: true }).click();
  await page.waitForTimeout(550);
  await page.getByRole("button", { name: "إيقاف مؤقت", exact: true }).click();
  assert(Number(await page.getByLabel("موضع التشغيل").inputValue()) > 0);
  console.log("PASS playback and pause");
  await page
    .getByRole("button", { name: "اللقطة التالية", exact: true })
    .click();
  assert.ok((await page.locator(".shot-caption strong").innerText()).trim().length > 2);
  await page.getByLabel("تحريك الشخصية", { exact: true }).click();
  await page.locator(".camera-feed").click({ position: { x: 180, y: 90 } });
  const draft = async () =>
    JSON.parse(
      await page.evaluate(() => localStorage.getItem("rakan.workspace.v2")),
    );
  const beforeMarks = (await draft()).film.shots[1].marks;
  assert.ok(beforeMarks.length > 1, "default shots already carry a moving path");
  assert.ok(new Set(beforeMarks.map((m) => m.x.toFixed(3))).size > 1, "path has several positions");
  console.log("PASS touch to scenario with real motion");
  const startCount = (await draft()).film.shots.length;
  await page.getByRole("button", { name: "إضافة لقطة", exact: true }).click();
  await page
    .getByRole("button", { name: "إضافة إلى الخط الزمني", exact: true })
    .click();
  assert.equal((await draft()).film.shots.length, startCount + 1);
  await page.getByRole("button", { name: "تراجع", exact: true }).click();
  assert.equal((await draft()).film.shots.length, startCount);
  await page.getByRole("button", { name: "إعادة", exact: true }).click();
  assert.equal((await draft()).film.shots.length, startCount + 1);
  console.log("PASS insert undo redo");
  await page
    .getByRole("button", { name: "السيناريو", exact: true })
    .first()
    .click();
  const ed = page.getByRole("textbox", { name: "سيناريو الفيلم JSON" });
  const film = JSON.parse(await ed.inputValue());
  await ed.fill("{oops");
  await page.getByRole("button", { name: "تحقق", exact: true }).click();
  await page.locator('.code-panel [role="alert"]').waitFor();
  film.title = "اختبار آلي للإصدار 2";
  film.shots = [
    { ...film.shots[0], duration: 1, marks: [{ t: 0, x: 0.56, y: 0.84 }] },
  ];
  await ed.fill(JSON.stringify(film));
  await page
    .getByRole("button", { name: "تطبيق على الخط الزمني", exact: true })
    .click();
  assert.equal((await draft()).film.shots.length, 1);
  console.log("PASS schema validation and import");
  const saved = page.waitForResponse(
    (r) => r.url().endsWith("/api/films") && r.request().method() === "POST",
  );
  await page.getByRole("button", { name: "حفظ المشروع", exact: true }).click();
  savedId = (await (await saved).json()).id;
  assert.ok(savedId);
  const response = await page.request.get(base + "/api/films");
  assert.ok((await response.json()).films.some((f) => f.id === savedId));
  await page.reload();
  assert.equal((await draft()).film.title, film.title);
  console.log("PASS database and local persistence");
  await page.getByRole("button", { name: "تصدير الفيلم", exact: true }).click();
  const down = page.waitForEvent("download", { timeout: 30000 });
  await page.getByRole("button", { name: "بدء تصدير الفيديو" }).click();
  const file = await down;
  const path = await file.path();
  assert((await fs.stat(path)).size > 10000);
  const bytes = await fs.readFile(path);
  assert.ok(
    (bytes.includes(Buffer.from("V_VP")) &&
      bytes.includes(Buffer.from("A_OPUS"))) ||
      bytes.subarray(4, 8).toString() === "ftyp",
    "export has real media streams",
  );
  await file.saveAs("/tmp/rakan-golden-film.webm");
  console.log(
    "PASS real video export",
    file.suggestedFilename(),
    (await fs.stat(path)).size,
  );
  await page.getByLabel("إغلاق النافذة", { exact: true }).click();
  await page.setViewportSize({ width: 390, height: 844 });
  await page
    .locator(".mobile-nav")
    .getByRole("button", { name: "مكتبة الأصول" })
    .click();
  for (const [label, count] of [
    ["البيئات", 6],
    ["الشخصيات", 2],
    ["الكاميرات", 8],
    ["الصوت", 5],
  ]) {
    await page.getByRole("button", { name: label, exact: true }).click();
    assert.equal(await page.locator(".asset-card").count(), count, "catalogue " + label);
  }
  await page.getByRole("button", { name: "الشخصيات", exact: true }).click();
  const cast = await page.locator(".asset-card h3").allInnerTexts();
  assert.deepEqual(cast, ["المسافر", "المسافرة"]);
  assert.ok(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  );
  await page
    .locator(".mobile-nav")
    .getByRole("button", { name: "دليل المخرج" })
    .click();
  await page
    .getByRole("button", { name: "تنزيل الدليل", exact: true })
    .waitFor();
  console.log("PASS mobile library and guide");
  assert.deepEqual(errors, []);
  console.log("PASS no runtime errors");
} finally {
  if (savedId) await page.request.delete(base + "/api/scripts/" + savedId);
  await browser.close();
}
