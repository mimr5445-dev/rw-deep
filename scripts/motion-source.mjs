import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
// Full source by allowlist; no database, credentials, private signing material or browser state.
const root = fs.mkdtempSync(path.join(os.tmpdir(), "rakan-motion-source-"));
const included = [
  "src",
  "content",
  "docs",
  "scripts",
  "android",
  ".github/workflows",
  "public/motion",
  "public/sound",
  "public/frames",
  "public/images",
  "public/icon.svg",
  "public/icon-192.png",
  "public/icon-512.png",
  "AGENTS.md",
  "README.md",
  "CHANGELOG.md",
  "package.json",
  "package-lock.json",
  "tsconfig.json",
  "drizzle.config.json",
  "postcss.config.mjs",
  "next.config.ts",
  "eslint.config.mjs",
  ".gitignore",
];
try {
  for (const name of included) {
    if (!fs.existsSync(name)) continue;
    const dst = path.join(root, "Rakan-Motion", name);
    fs.mkdirSync(path.dirname(dst), { recursive: true });
    fs.cpSync(name, dst, {
      recursive: true,
      filter: (src) =>
        !src.endsWith(".zip") &&
        !src.endsWith(".apk") &&
        !src.endsWith(".jks") &&
        !src.endsWith(".keystore") &&
        !src.endsWith(".p12") &&
        !src.endsWith("-source.png") &&
        !src.endsWith(".idsig") &&
        !src.includes("catalog-sheet"),
    });
  }
  const out = path.resolve("public/motion/source-3.0.zip");
  fs.rmSync(out, { force: true });
  execFileSync("zip", ["-qr", out, "Rakan-Motion"], { cwd: root });
  console.log(
    "Motion source archive:",
    (fs.statSync(out).size / 1048576).toFixed(1),
    "MiB; keys, .env, caches and dependencies excluded.",
  );
} finally {
  fs.rmSync(root, { recursive: true, force: true });
}
