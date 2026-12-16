// Generate the separate director catalogue from the same contract that validates the runtime.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import ts from "typescript";
const js = ts.transpileModule(fs.readFileSync("src/motion/model.ts", "utf8"), {
  compilerOptions: {
    target: ts.ScriptTarget.ES2022,
    module: ts.ModuleKind.ESNext,
  },
}).outputText;
const { INITIAL, CAST, CLIPS, SETS, VIEWS, guide, validateMotion } =
  await import(
    "data:text/javascript;base64," + Buffer.from(js).toString("base64")
  );
if (!validateMotion(JSON.stringify(INITIAL)).ok)
  throw Error("Reference film must validate");
fs.mkdirSync("public/motion", { recursive: true });
fs.writeFileSync("public/motion/director.md", guide());
fs.writeFileSync(
  "public/motion/example.motion.json",
  JSON.stringify(INITIAL, null, 2),
);
const manifest = {
  format: "rakan.motion.catalog",
  version: 1,
  characters: CAST,
  clips: CLIPS,
  sets: SETS,
  views: VIEWS,
};
fs.writeFileSync(
  "public/motion/catalog.json",
  JSON.stringify(manifest, null, 2),
);
const dir = fs.mkdtempSync(path.join(os.tmpdir(), "rakan-motion-kit-"));
try {
  for (const f of [
    "atlas.glb",
    "human.glb",
    "LICENSES.md",
    "ATLAS-LICENSE.md",
    "MEDIABUNNY-LICENSE.txt",
    "director.md",
    "example.motion.json",
    "catalog.json",
  ])
    fs.copyFileSync("public/motion/" + f, path.join(dir, f));
  if (fs.existsSync("public/motion/previews"))
    fs.cpSync("public/motion/previews", path.join(dir, "previews"), {
      recursive: true,
    });
  fs.mkdirSync(path.join(dir, "sound"));
  for (const s of ["wind", "score"])
    fs.copyFileSync(
      "public/sound/" + s + ".wav",
      path.join(dir, "sound", s + ".wav"),
    );
  const dest = path.resolve("public/motion/director-kit.zip");
  fs.rmSync(dest, { force: true });
  execFileSync("zip", ["-qr", dest, "."], { cwd: dir });
  console.log(
    "Director kit:",
    fs.statSync(dest).size,
    "bytes. Both source licences included.",
  );
} finally {
  fs.rmSync(dir, { recursive: true, force: true });
}
