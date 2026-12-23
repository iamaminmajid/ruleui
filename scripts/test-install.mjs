// Packs the library, installs it in a fresh Next.js app and a fresh Vite app in a temp folder,
// builds both, then opens each in Chrome and uses a tab and a dialog.
import { chromium } from "@playwright/test";
import { execFile, execFileSync, spawn } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { promisify } from "node:util";

// RUI_PORT keeps runs in different worktrees apart.
const base = Number(process.env.RUI_PORT ?? 5199) + 100;
const run = promisify(execFile);
const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const work = mkdtempSync(join(tmpdir(), "library-install-"));
const { name } = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
const [{ filename }] = JSON.parse(execFileSync("npm", ["pack", "--json", "--ignore-scripts", "--pack-destination", work], { cwd: root, encoding: "utf8" }));
const tarball = join(work, filename);

const demo = `"use client";
import { useState } from "react";
import { Button, Cursor, Dialog, Tabs } from "${name}";
export default function Demo() {
  const [open, setOpen] = useState(false);
  return (<><Cursor /><Button onClick={() => setOpen(true)}>Open</Button>
    <Tabs label="T" items={[{ id: "a", label: "One", content: "first" }, { id: "b", label: "Two", content: "second" }]} />
    <Dialog open={open} onClose={() => setOpen(false)} title="Hello">Body</Dialog></>);
}`;

const apps = {
  next: {
    port: base,
    deps: ["next", "react", "react-dom", "typescript", "@types/react", "@types/node"],
    build: ["next", "build"],
    start: ["next", "start", "-p", String(base)],
    files: {
      "app/demo.tsx": demo,
      "app/layout.tsx": `import "${name}/styles.css";
export default function Layout({ children }: { children: React.ReactNode }) { return <html lang="en" data-rui="ink"><body>{children}</body></html>; }`,
      // A server component, passing Next's Link in.
      "app/page.tsx": `import Link from "next/link";
import { Header, Row, RowList, TextLink } from "${name}";
import Demo from "./demo";
export default function Page() { return <><Header brand="App" linkAs={Link} links={[{ label: "Home", href: "/", current: true }]} /><RowList><Row as={Link} href="/" title="Row" /></RowList><TextLink as={Link} href="/">Link</TextLink><Demo /></>; }`,
    },
  },
  vite: {
    port: base + 1,
    deps: ["vite", "@vitejs/plugin-react", "react", "react-dom", "typescript", "@types/react", "@types/react-dom"],
    build: ["vite", "build"],
    start: ["vite", "preview", "--port", String(base + 1), "--strictPort"],
    files: {
      "index.html": `<!DOCTYPE html><html lang="en" data-rui="ink"><body><div id="root"></div><script type="module" src="/main.tsx"></script></body></html>`,
      "demo.tsx": demo,
      "main.tsx": `import { createRoot } from "react-dom/client"; import "${name}/styles.css"; import Demo from "./demo";
createRoot(document.getElementById("root")!).render(<Demo />);`,
      "vite.config.js": `import react from "@vitejs/plugin-react"; export default { plugins: [react()] };`,
      "tsconfig.json": `{"compilerOptions":{"jsx":"react-jsx","module":"ESNext","moduleResolution":"bundler","strict":true,"noEmit":true,"skipLibCheck":false,"lib":["ES2022","DOM"],"types":[]},"include":["demo.tsx"]}`,
    },
    check: ["tsc", "-p", "."],
  },
};

async function testApp(kind, browser) {
  const app = apps[kind];
  const cwd = join(work, kind);
  for (const [file, text] of Object.entries({ "package.json": `{"name":"${kind}-app","private":true}`, ...app.files })) {
    mkdirSync(dirname(join(cwd, file)), { recursive: true });
    writeFileSync(join(cwd, file), text);
  }
  await run("npm", ["install", "--no-audit", "--no-fund", tarball, ...app.deps], { cwd });
  if (app.check) await run("npx", app.check, { cwd });
  await run("npx", app.build, { cwd, env: { ...process.env, NEXT_TELEMETRY_DISABLED: "1" } });

  const server = spawn("npx", app.start, { cwd, detached: true, stdio: "ignore" });
  try {
    const url = `http://localhost:${app.port}`;
    for (let i = 0; !(await fetch(url).then((r) => r.ok, () => false)); i++) {
      if (i > 60) throw new Error(`${kind}: server did not start`);
      await new Promise((r) => setTimeout(r, 500));
    }
    const page = await browser.newPage();
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => m.type() === "error" && !m.location().url.endsWith("favicon.ico") && errors.push(m.text()));
    await page.goto(url);
    await page.getByRole("tab", { name: "Two" }).click();
    await page.getByRole("tabpanel").getByText("second").waitFor();
    await page.getByRole("button", { name: "Open" }).click();
    await page.getByRole("dialog", { name: "Hello" }).waitFor();
    const background = await page.locator(".rui-button").evaluate((el) => getComputedStyle(el).backgroundColor);
    if (background !== "rgb(0, 0, 0)") errors.push(`styles missing: button is ${background}`);
    if (errors.length) throw new Error(`${kind}: ${errors.join("; ")}`);
    console.log(`${kind}: installs, builds and runs`);
  } finally {
    process.kill(-server.pid);
  }
}

const browser = await chromium.launch({ channel: "chrome" });
const results = await Promise.allSettled(Object.keys(apps).map((kind) => testApp(kind, browser)));
await browser.close();
rmSync(work, { recursive: true, force: true });
for (const r of results) if (r.status === "rejected") console.error(r.reason.stdout ?? "", r.reason.stderr ?? "", r.reason.message);
process.exit(results.some((r) => r.status === "rejected") ? 1 : 0);
