// Packs the library, installs it in a fresh Next.js app and in Vite apps with React 19 and React 18 in a temp folder,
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
import { useEffect, useRef, useState } from "react";
import { Button, Combobox, Cursor, Dialog, Popover, Tabs } from "${name}";
export default function Demo() {
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null), box = useRef<HTMLInputElement>(null), dialog = useRef<HTMLDialogElement>(null), panel = useRef<HTMLDivElement>(null);
  useEffect(() => { document.body.dataset.refs = [button, box, dialog, panel].map((r) => r.current?.tagName + "#" + r.current?.id).join(" "); }, []);
  return (<><Cursor /><Combobox ref={box} id="box" aria-label="Pick" options={["a"]} /><Popover ref={panel} id="panel" label="P" trigger={<Button>More</Button>} />
    <Button ref={button} id="open" onClick={() => setOpen(true)}>Open</Button>
    <Tabs label="T" items={[{ id: "a", label: "One", content: "first" }, { id: "b", label: "Two", content: "second" }]} />
    <Dialog ref={dialog} id="dialog" open={open} onClose={() => setOpen(false)} title="Hello">Body</Dialog></>);
}`;

// Refs and extra attributes, checked by TypeScript against each React version.
const types = `import { createRef } from "react";
import { Button, Combobox, Dialog, Menu, Popover, Range, Row, Table, TextLink, Tooltip } from "${name}";
export const all = [
  <Button ref={createRef<HTMLButtonElement>()}>a</Button>, <Button ref={createRef<HTMLAnchorElement>()} href="/">a</Button>,
  <TextLink ref={createRef<HTMLAnchorElement>()} href="/">a</TextLink>, <Combobox ref={createRef<HTMLInputElement>()} options={["a"]} />,
  <Dialog ref={createRef<HTMLDialogElement>()} id="a" data-x="a" open onClose={() => {}} title="a" />,
  <Popover id="a" data-x="a" trigger={<button />} label="a" />, <Menu id="a" trigger={<button />} label="a" items={[]} />,
  <Tooltip id="a" content="a"><button /></Tooltip>, <Row id="a" title="a" />,
  <Range value={[1, 2]} onChange={([low]) => low.toFixed()} />, <Range value={1} onChange={(n) => n.toFixed()} />,
  <Table caption="a" columns={[{ key: "n", header: "N", cell: (row) => row.n.toFixed() }]} rows={[{ n: 1 }]} />,
];`;

const vite = (port, react) => ({
  port,
  deps: ["vite", "@vitejs/plugin-react", `react@${react}`, `react-dom@${react}`, "typescript", `@types/react@${react}`, `@types/react-dom@${react}`],
  build: ["vite", "build"],
  start: ["vite", "preview", "--port", String(port), "--strictPort"],
  files: {
    "index.html": `<!DOCTYPE html><html lang="en" data-rui="ink"><body><div id="root"></div><script type="module" src="/main.tsx"></script></body></html>`,
    "demo.tsx": demo,
    "types.tsx": types,
    "main.tsx": `import { StrictMode } from "react"; import { createRoot } from "react-dom/client"; import "${name}/styles.css"; import Demo from "./demo";
createRoot(document.getElementById("root")!).render(<StrictMode><Demo /></StrictMode>);`,
    "vite.config.js": `import react from "@vitejs/plugin-react"; export default { plugins: [react()] };`,
    "tsconfig.json": `{"compilerOptions":{"jsx":"react-jsx","module":"ESNext","moduleResolution":"bundler","strict":true,"noEmit":true,"skipLibCheck":false,"lib":["ES2022","DOM"],"types":[]},"include":["*.tsx"]}`,
  },
  check: ["tsc", "-p", "."],
});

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
import { Header, Pagination, Row, RowList, TextLink } from "${name}";
import Demo from "./demo";
export default function Page() { return <><Header brand="App" linkAs={Link} links={[{ label: "Home", href: "/", current: true }]} /><RowList><Row as={Link} href="/" title="Row" /></RowList><TextLink as={Link} href="/">Link</TextLink><Pagination as={Link} page={1} pageCount={3} hrefFor={(n) => "/?page=" + n} /><Demo /></>; }`,
    },
  },
  vite: vite(base + 1, 19),
  react18: vite(base + 2, 18),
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
    const refs = await page.locator("body").getAttribute("data-refs");
    if (refs !== "BUTTON#open INPUT#box DIALOG#dialog DIV#panel") errors.push(`refs or ids missing: ${refs}`);
    const background = await page.locator("#open").evaluate((el) => getComputedStyle(el).backgroundColor);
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
