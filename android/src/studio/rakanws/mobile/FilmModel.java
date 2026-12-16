package studio.rakanws.mobile;

import android.content.Context;
import android.graphics.*;
import java.io.*;
import java.util.*;
import org.json.*;

/** Native rendering contract, shared identifiers and timings with src/studio/model.ts. */
final class FilmModel {

  static final String[] stages = {
      "dunes",
      "gate",
      "night",
      "city",
      "oasis",
      "pass",
    },
    stageNames = {
      "وادي الكثبان",
      "بوابة الحجر",
      "ليل الصحراء",
      "المدينة المهجورة",
      "واحة الفجر",
      "ممر الجبال",
    },
    cams = {
      "drift",
      "push",
      "pan",
      "locked",
      "crane",
      "handheld",
      "orbit",
      "whip",
    },
    camNames = {
      "انسياب سينمائي",
      "اقتراب بطيء",
      "تتبّع جانبي",
      "لقطة ثابتة",
      "رفع عمودي",
      "محمولة مهتزة",
      "دوران كاشف",
      "انتقال خاطف",
    },
    sounds = { "wind", "score", "drums", "epic", "silence" };
  final JSONObject json;
  final JSONArray shots;
  final Map<String, Bitmap> images;
  final Paint paint = new Paint(
    Paint.ANTI_ALIAS_FLAG | Paint.FILTER_BITMAP_FLAG
  );
  final Typeface type;

  FilmModel(
    String source,
    Map<String, Bitmap> assets,
    Typeface font
  ) throws Exception {
    if (source.length() > 250000) throw new Exception(
      "الملف أكبر من الحد المسموح"
    );
    json = new JSONObject(source);
    if (
      !json.getString("format").equals("rakan.film") ||
      json.getInt("version") != 2 ||
      json.getInt("fps") != 24
    ) throw new Exception("اختر ملف rakan.film من الإصدار 2");
    String title = json.getString("title");
    if (title.trim().isEmpty() || title.length() > 100) throw new Exception(
      "اسم المشروع غير صالح"
    );
    shots = json.getJSONArray("shots");
    if (shots.length() < 1 || shots.length() > 30) throw new Exception(
      "الحد من لقطة واحدة إلى 30 لقطة"
    );
    Set<String> ids = new HashSet<>();
    for (int i = 0; i < shots.length(); i++) {
      JSONObject s = shots.getJSONObject(i);
      if (
        !ids.add(s.getString("id")) ||
        s.getString("title").trim().isEmpty() ||
        s.getString("title").length() > 100 ||
        !Arrays.asList(stages).contains(s.getString("stage")) ||
        !Arrays.asList(cams).contains(s.getString("camera"))
      ) throw new Exception("اسم لقطة أو أصل أو معرّف غير صالح");
      number(s, "duration", 1, 120);
      number(s, "volume", 0, 1);
      number(s, "size", .08, .85);
      if (
        !Arrays.asList(24, 35, 50, 85).contains(s.getInt("lens")) ||
        !Arrays.asList("wind", "score", "silence").contains(
          s.getString("sound")
        ) ||
        !Arrays.asList("traveler", "none").contains(s.getString("actor")) ||
        s.getString("caption").length() > 160
      ) throw new Exception("خاصية غير معرّفة في الدليل");
      JSONArray marks = s.getJSONArray("marks");
      if (marks.length() < 1 || marks.length() > 100) throw new Exception(
        "عدد علامات غير صالح"
      );
      double prev = -1;
      for (int j = 0; j < marks.length(); j++) {
        JSONObject m = marks.getJSONObject(j);
        double t = number(m, "t", 0, s.getDouble("duration"));
        if ((j == 0 && t != 0) || t <= prev) throw new Exception(
          "رتّب علامات الحركة بدءًا من صفر"
        );
        prev = t;
        number(m, "x", 0, 1);
        number(m, "y", 0, 1);
      }
    }
    images = assets;
    type = font;
  }

  static double number(
    JSONObject o,
    String k,
    double lo,
    double hi
  ) throws Exception {
    Object v = o.get(k);
    if (!(v instanceof Number)) throw new Exception("قيمة رقمية مطلوبة: " + k);
    double d = ((Number) v).doubleValue();
    if (!Double.isFinite(d) || d < lo || d > hi) throw new Exception(
      "قيمة خارج المجال: " + k
    );
    return d;
  }

  static String read(InputStream in) throws IOException {
    try (
      InputStream s = in;
      ByteArrayOutputStream b = new ByteArrayOutputStream()
    ) {
      byte[] a = new byte[8192];
      for (int n; (n = s.read(a)) != -1; ) {
        b.write(a, 0, n);
        if (b.size() > 250000) throw new IOException(
          "الملف أكبر من الحد المسموح"
        );
      }
      return b.toString("UTF-8");
    }
  }

  int frameWidth() {
    return json.optString("aspect", "scope").equals("portrait") ? 1080 : 1920;
  }

  int frameHeight() {
    String aspect = json.optString("aspect", "scope");
    return aspect.equals("wide")
      ? 1080
      : aspect.equals("portrait")
        ? 1920
        : 810;
  }

  double duration() {
    return start(shots.length());
  }

  double start(int n) {
    double t = 0;
    for (int i = 0; i < n && i < shots.length(); i++) t += shots
      .optJSONObject(i)
      .optDouble("duration");
    return t;
  }

  int index(double t) {
    double start = 0;
    for (int i = 0; i < shots.length(); i++) {
      start += shots.optJSONObject(i).optDouble("duration");
      if (t < start) return i;
    }
    return shots.length() - 1;
  }

  static float[] transform(JSONObject s, double t) {
    double dur = s.optDouble("duration"),
      u = Math.max(0, Math.min(1, Math.floor(t * 24) / 24 / dur)),
      e = u * u * (3 - 2 * u);
    String cam = s.optString("camera");
    int lens = s.optInt("lens");
    double z = lens == 24 ? 1 : lens == 50 ? 1.16 : lens == 85 ? 1.43 : 1.035,
      x = 0,
      y = 0;
    switch (cam) {
      case "push":
        z *= 1 + .16 * e;
        break;
      case "pan":
        z *= 1 + .05 * e;
        x = (e - .5) * .075;
        break;
      case "crane":
        z *= 1 + .1 * e;
        y = (.5 - e) * .045;
        break;
      case "handheld":
        x = Math.sin(t * 7.3) * .011 + Math.sin(t * 2.1) * .0077;
        y = Math.cos(t * 6.1) * .0088;
        z *= 1 + .03 * e;
        break;
      case "orbit":
        z *= 1 + .08 * e;
        x = Math.sin(e * Math.PI * 1.1) * .035;
        y = Math.cos(e * Math.PI * 1.1) * .018 - .018;
        break;
      case "whip": {
        double f = e < .5 ? Math.pow(e * 2, 2) : 1 - Math.pow((1 - e) * 2, 2);
        x = (f - .5) * .16;
        z *= 1.06;
        break;
      }
      case "drift":
        z *= 1 + .06 * e;
        x = (e - .5) * .022;
        y = -e * .008;
        break;
      default:
        break;
    }
    return new float[] { (float) z, (float) x, (float) y };
  }

  static float[] point(JSONObject s, double t) {
    JSONArray a = s.optJSONArray("marks");
    JSONObject last = a.optJSONObject(0);
    for (int i = 1; i < a.length(); i++) {
      JSONObject m = a.optJSONObject(i);
      if (m.optDouble("t") > t) {
        double u = Math.min(
            1,
            Math.max(
              0,
              (t - last.optDouble("t")) /
                (m.optDouble("t") - last.optDouble("t"))
            )
          ),
          v = u * u * (3 - 2 * u);
        return new float[] {
          (float) (last.optDouble("x") +
            (m.optDouble("x") - last.optDouble("x")) * v),
          (float) (last.optDouble("y") +
            (m.optDouble("y") - last.optDouble("y")) * v),
        };
      }
      last = m;
    }
    return new float[] {
      (float) last.optDouble("x"),
      (float) last.optDouble("y"),
    };
  }

  void paint(Canvas c, int w, int h, double time) {
    int index = index(time);
    JSONObject s = shots.optJSONObject(index);
    double t = time - start(index);
    float[] v = transform(s, t);
    Bitmap bg = images.get(s.optString("stage"));
    paint.reset();
    paint.setAntiAlias(true);
    paint.setFilterBitmap(true);
    c.save();
    c.clipRect(0, 0, w, h);
    c.drawColor(0xff191818);
    c.translate(w * (.5f + v[1]), h * (.5f + v[2]));
    c.scale(v[0], v[0]);
    c.translate(-w / 2f, -h / 2f);
    float scale = Math.max(
        w / (float) bg.getWidth(),
        h / (float) bg.getHeight()
      ),
      bw = bg.getWidth() * scale,
      bh = bg.getHeight() * scale;
    c.drawBitmap(
      bg,
      null,
      new RectF((w - bw) / 2, (h - bh) / 2, (w + bw) / 2, (h + bh) / 2),
      paint
    );
    String actorId = s.optString("actor");
    if (!actorId.equals("none") && images.containsKey(actorId)) {
      Bitmap actor = images.get(actorId);
      float ah = h * (float) s.optDouble("size"),
        aw = (ah * actor.getWidth()) / actor.getHeight();
      float[] p = point(s, t);
      float x = w * p[0],
        y = h * p[1];
      paint.setColor(0x550f0c09);
      c.drawOval(
        new RectF(x - aw * .25f, y - ah * .017f, x + aw * .25f, y + ah * .018f),
        paint
      );
      paint.setColor(-1);
      if (s.optString("stage").equals("night")) paint.setColorFilter(
        new LightingColorFilter(0xff707076, 0)
      );
      else if (s.optString("stage").equals("city")) paint.setColorFilter(
        new LightingColorFilter(0xfff0ece4, 0)
      );
      c.drawBitmap(
        actor,
        null,
        new RectF(x - aw / 2, y - ah, x + aw / 2, y),
        paint
      );
      paint.setColorFilter(null);
    }
    c.restore();
    String text = s.optString("caption");
    if (!text.isEmpty()) {
      paint.setTypeface(type);
      paint.setTextSize(h * .046f);
      paint.setTextAlign(Paint.Align.CENTER);
      float fit = paint.measureText(text);
      if (fit > w * .86f) paint.setTextScaleX((w * .86f) / fit);
      float tw = Math.min(w * .9f, paint.measureText(text) + h * .06f);
      paint.setColor(0xb0101012);
      c.drawRect((w - tw) / 2, h * .87f, (w + tw) / 2, h * .955f, paint);
      paint.setColor(-1);
      c.drawText(text, w / 2f, h * .925f, paint);
    }
  }

  static void motion(JSONObject s, String kind) throws JSONException {
    JSONArray a = s.getJSONArray("marks");
    double d = s.getDouble("duration"),
      sx = a.getJSONObject(0).getDouble("x"),
      sy = a.getJSONObject(0).getDouble("y");
    double[][] steps;
    switch (kind) {
      case "walk":
        steps = new double[][] {
          { 0, sx, sy },
          { .34, sx + .11, sy - .01 },
          { .68, sx + .22, sy },
          { 1, sx + .32, sy + .01 },
        };
        break;
      case "cross":
        steps = new double[][] {
          { 0, sx, sy },
          { .4, sx - .2, sy + .005 },
          { .72, sx - .42, sy },
          { 1, sx - .6, sy },
        };
        break;
      case "approach":
        steps = new double[][] {
          { 0, sx, sy - .08 },
          { .45, sx + .03, sy - .02 },
          { 1, sx + .06, sy + .05 },
        };
        break;
      case "retreat":
        steps = new double[][] {
          { 0, sx, sy + .04 },
          { .5, sx - .02, sy - .01 },
          { 1, sx - .05, sy - .07 },
        };
        break;
      case "idle":
        steps = new double[][] {
          { 0, sx, sy },
          { .5, sx + .004, sy + .002 },
          { 1, sx, sy },
        };
        break;
      default:
        steps = new double[][] {
          { 0, sx, sy },
          { .3, sx + .12, sy },
          { .42, sx + .17, sy },
          { 1, sx + .17, sy },
        };
        break;
    }
    JSONArray n = new JSONArray();
    for (double[] k : steps)
      n.put(
        new JSONObject()
          .put("t", Math.round(d * k[0] * 1000) / 1000.0)
          .put("x", Math.max(.08, Math.min(.92, k[1])))
          .put("y", Math.max(.4, Math.min(.97, k[2])))
      );
    s.put("marks", n);
  }

  static void mark(
    JSONObject s,
    double t,
    float x,
    float y
  ) throws JSONException {
    JSONArray a = s.getJSONArray("marks");
    if (a.length() >= 100) throw new JSONException("وصلت إلى حد علامات الحركة");
    ArrayList<JSONObject> l = new ArrayList<>();
    for (int i = 0; i < a.length(); i++) if (
      Math.abs(a.getJSONObject(i).getDouble("t") - t) > .015
    ) l.add(a.getJSONObject(i));
    l.add(
      new JSONObject()
        .put("t", t)
        .put("x", Math.max(.02, Math.min(.98, x)))
        .put("y", Math.max(.1, Math.min(.99, y)))
    );
    Collections.sort(l, (u, v) ->
      Double.compare(u.optDouble("t"), v.optDouble("t"))
    );
    s.put("marks", new JSONArray(l));
  }
}
