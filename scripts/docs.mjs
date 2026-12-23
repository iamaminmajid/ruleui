// Writes dist/docs from docs/, the built types and the tokens. Run by build.mjs, after the types exist.
// Fails when a component has no example, or an example has no component, so the docs cannot fall behind.
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const out = join(root, "dist/docs");
const read = (...path) => readFileSync(join(root, ...path), "utf8");
const { version } = JSON.parse(read("package.json"));

// Component name -> file it lives in, from the export lists. Row and toast share a page with RowList and Toaster.
const files = new Map();
for (const list of readdirSync(join(root, "src")).filter((f) => f.endsWith(".ts")))
  for (const [, names, file] of read("src", list).matchAll(/^export \{ (.+?) \} from "\.\/components\/(\w+)\.js";/gm))
    for (const name of names.split(", ")) if (!name.startsWith("type ")) files.set(name, file);

const examples = readdirSync(join(root, "docs/examples")).map((f) => f.replace(".tsx", ""));
const shown = new Set(examples.map((name) => files.get(name)));
const problems = [
  ...examples.filter((name) => !files.has(name)).map((name) => `docs/examples/${name}.tsx: no such component`),
  ...[...files].filter(([, file]) => !shown.has(file)).map(([name]) => `${name}: add docs/examples/${name}.tsx`),
];

/** The declaration of one interface or type in a built types file. */
const declaration = (types, name) =>
  types.match(new RegExp(`^(?:/\\*\\*.*\\*/\\n)?export (?:interface ${name}\\b[^{]*\\{[\\s\\S]*?^\\}|type ${name} = .+;)`, "m"))?.[0];

/** The built types without imports, plus any library type they lean on, such as DialogProps for Drawer. */
function propsOf(file) {
  const types = read("dist/components", `${file}.d.ts`);
  const borrowed = [...types.matchAll(/^import \{ (.+?) \} from "(\.[^"]+)\.js";/gm)].flatMap(([, names, path]) =>
    names.split(", ").map((n) => declaration(read("dist/components", `${path}.d.ts`), n.replace("type ", ""))).filter(Boolean));
  const own = types.replace(/^import .+;\n/gm, "").replace(/^export \{\};\n/m, "").replaceAll('import("react").', "");
  return [own.trim(), ...borrowed].join("\n\n");
}

const pages = examples.map((name) => {
  const source = read("docs/examples", `${name}.tsx`);
  const notes = [...source.matchAll(/^\/\/ (Area|Use|Rule): (.+)$/gm)];
  const get = (key) => notes.filter(([, k]) => k === key).map(([, , text]) => text);
  const [area] = get("Area");
  const [use] = get("Use");
  if (!area || !use) problems.push(`docs/examples/${name}.tsx: needs an Area and a Use line`);
  const file = files.get(name);
  if (!file) return { name, area, use };
  const client = read("src/components", `${file}.tsx`).startsWith('"use client"');
  const code = source.replace(/^\/\/ .+\n/gm, "").trim();
  const rules = get("Rule");
  const page = [
    `# ${name}`,
    use,
    ...(rules.length ? [rules.map((r) => `- ${r}`).join("\n")] : []),
    client
      ? "Runs in the browser. The library file already says `\"use client\"`."
      : "Works in a server component.",
    `## Example\n\n\`\`\`tsx\n${code}\n\`\`\``,
    `## Props\n\nTypes that extend HTML attributes also take those attributes.\n\n\`\`\`ts\n${propsOf(file)}\n\`\`\``,
  ].join("\n\n");
  return { name, area, use, page };
});

if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}

mkdirSync(out, { recursive: true });
for (const { name, page } of pages) writeFileSync(join(out, `${name}.md`), `${page}\n`);

const looks = Object.fromEntries(["paper", "ink"].map((look) => {
  const block = read("src/styles/tokens.css").match(new RegExp(`\\[data-rui="${look}"\\] \\{([^}]+)\\}`))[1];
  return [look, new Map([...block.matchAll(/(--rui-[\w-]+): (.+?);/g)].map(([, k, v]) => [k, v]))];
}));
writeFileSync(join(out, "tokens.md"), `# Style variables

Override these on \`<html>\` or on any wrapper with \`data-rui\`. Where the two looks agree, ink takes the value of paper.

| Variable | paper | ink |
| --- | --- | --- |
${[...looks.paper].map(([k, v]) => `| \`${k}\` | \`${v}\` | \`${looks.ink.get(k) ?? v}\` |`).join("\n")}
`);
writeFileSync(join(out, "setup.md"), `# Setup\n\n${read("docs/setup.md")}`);

const areas = [...new Set(["Basics", "Forms", "Choices", "Overlays and feedback", "Page", "Data", ...pages.map((p) => p.area)])];
writeFileSync(join(out, "index.md"), `# Rule UI ${version}

A small black and white React library. These docs match the installed version. Read the page of a component before you use it.

- [setup.md](setup.md): Next.js and Vite
- [tokens.md](tokens.md): every style variable in both looks

## Rules

${read("docs/rules.md")}
## Components

Each has its own page, such as [Button.md](Button.md), with an example and all props.

${areas.map((area) => `### ${area}\n\n${pages.filter((p) => p.area === area).map((p) => `- **${p.name}**: ${p.use}`).join("\n")}`).join("\n\n")}
`);
for (const [, link] of readFileSync(join(out, "index.md"), "utf8").matchAll(/\]\((\w+\.md)\)/g))
  if (!existsSync(join(out, link))) throw new Error(`index.md links to ${link}, which does not exist`);
