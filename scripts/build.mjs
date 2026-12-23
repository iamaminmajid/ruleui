// Compiles each source file on its own, so "use client" lines survive, then joins the CSS into one file.
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(root, "dist");

rmSync(dist, { recursive: true, force: true });
mkdirSync(dist);
execFileSync(join(root, "node_modules/.bin/tsc"), ["-p", "tsconfig.build.json"], { cwd: root, stdio: "inherit" });

const entry = join(root, "src/styles.css");
const css = readFileSync(entry, "utf8").replace(/@import "(.+?)";/g, (_, file) => readFileSync(join(root, "src", file), "utf8"));
writeFileSync(join(dist, "styles.css"), css);
// TypeScript 6 and later look for types behind every import, stylesheets included.
writeFileSync(join(dist, "styles.css.d.ts"), "export {};\n");
await import("./docs.mjs");
