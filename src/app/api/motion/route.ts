import { eq } from "drizzle-orm";
import { db } from "@/db";
import { studioScripts } from "@/db/schema";
import { ensureStudio } from "@/lib/studio-db";
import {
  listSavedScripts,
  saveScript,
  updateSavedScript,
} from "@/lib/studio-queries";
import { validateMotion } from "@/motion/model";
export const dynamic = "force-dynamic";
export async function GET() {
  try {
    const rows = await listSavedScripts();
    const projects = rows.flatMap((r) => {
      const v = validateMotion(r.script);
      return v.ok
        ? [{ id: r.id, film: v.film, date: r.createdAt.toISOString() }]
        : [];
    });
    return Response.json({ projects });
  } catch {
    return Response.json(
      { error: "تعذّر تحميل مشاريع الحركة." },
      { status: 500 },
    );
  }
}
export async function POST(req: Request) {
  try {
    const text = await req.text();
    if (text.length > 100000)
      return Response.json({ error: "الملف كبير جدًا." }, { status: 413 });
    let b;
    try {
      b = JSON.parse(text);
    } catch {
      return Response.json({ error: "JSON غير صالح." }, { status: 400 });
    }
    const v = validateMotion(JSON.stringify(b?.film));
    if (!v.ok) return Response.json({ error: v.error }, { status: 422 });
    if (b.id != null && (!Number.isSafeInteger(b.id) || b.id < 1))
      return Response.json({ error: "معرّف غير صالح." }, { status: 400 });
    if (b.id) {
      await ensureStudio();
      const [old] = await db
        .select()
        .from(studioScripts)
        .where(eq(studioScripts.id, b.id))
        .limit(1);
      if (!old || !validateMotion(old.script).ok)
        return Response.json(
          { error: "المشروع غير موجود في استوديو الحركة." },
          { status: 404 },
        );
    }
    const row = b.id
      ? await updateSavedScript(b.id, v.film.title, JSON.stringify(v.film))
      : await saveScript(v.film.title, JSON.stringify(v.film));
    return Response.json({ id: row.id, date: row.createdAt.toISOString() });
  } catch {
    return Response.json(
      { error: "تعذّر الحفظ. مسودتك تبقى على جهازك." },
      { status: 500 },
    );
  }
}
export async function DELETE(req: Request) {
  const id = Number(new URL(req.url).searchParams.get("id"));
  if (!Number.isSafeInteger(id) || id < 1)
    return Response.json({ error: "معرّف غير صالح." }, { status: 400 });
  await ensureStudio();
  const [row] = await db
    .select()
    .from(studioScripts)
    .where(eq(studioScripts.id, id))
    .limit(1);
  if (!row || !validateMotion(row.script).ok)
    return Response.json({ error: "المشروع غير موجود." }, { status: 404 });
  await db.delete(studioScripts).where(eq(studioScripts.id, id));
  return Response.json({ ok: true });
}
