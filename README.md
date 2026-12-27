[![Rule UI, a small black and white React library](https://raw.githubusercontent.com/iamaminmajid/ruleui/main/.github/readme.png)](https://ruleui.aminmajid.com)

# Rule UI

A small black and white React library: 52 components, one stylesheet, no dependencies beyond React.

See every component in the [live demo](https://ruleui.aminmajid.com).

[![npm](https://img.shields.io/npm/v/ruleui)](https://www.npmjs.com/package/ruleui)
[![downloads](https://img.shields.io/npm/dm/ruleui?style=flat-square&color=%23007a1f)](https://npmcharts.com/compare/ruleui)
[![CI](https://github.com/iamaminmajid/ruleui/actions/workflows/checks.yml/badge.svg)](https://github.com/iamaminmajid/ruleui/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/npm/l/ruleui)](https://github.com/iamaminmajid/ruleui/blob/main/LICENSE)

## Use

```bash
npm install ruleui
```

Works with React 18 and 19.

```tsx
import { Button } from "ruleui";
import "ruleui/styles.css";

<html data-rui="paper">   {/* or "ink" */}
<Button href="/work">See the work</Button>
```

- `paper`: near-black on off-white, round tags. From aminmajid.com.
- `ink`: pure black on white, heavier headings, square tags. From the light version of agentstrap.dev.

`data-rui` works on `<html>` or on any wrapper. Set any `--rui-*` variable in your own CSS, after the import, to adjust a look. They are listed at the top of `ruleui/styles.css`.

The library names Inter, JetBrains Mono and, for `Prose`, Source Serif 4, but does not load them. Load them in your site, or set `--rui-font-sans`, `--rui-font-mono` and `--rui-font-serif`.

## Components

| Area | Components |
| --- | --- |
| Basics | `Button` `CodeBlock` `Cursor` `Dialog` `Figure` `FilterPills` `Footer` `Header` `Label` `RowList` (with `Row`) `SectionHead` `Tabs` `Tag` `TextLink` |
| Forms | `Field` `TextInput` `TextArea` `Select` `NumberInput` `FileInput` `Combobox` `DatePicker` |
| Choices | `Checkbox` `RadioGroup` `Switch` `Range` |
| Overlays and feedback | `Popover` `Tooltip` `Menu` `Toaster` (with `toast()`) `Alert` `Drawer` `ProgressBar` `Meter` `Spinner` `Skeleton` |
| Page | `Ticker` `Rail` `Terminal` `Card` `Stat` `OutlineText` `Timeline` `Folders` (with `Folder`) `PageHead` `Prose` |
| Data | `Table` `Accordion` `Pagination` `CheckList` `Steps` `UnitGrid` |

Put one control inside `Field` to give it a label, hint and error. For `RadioGroup` or a two-handle `Range`, add `group` to the `Field`. Mount one `Toaster` per page, then call `toast()` from anywhere.

Your editor shows what each prop does, and `node_modules/ruleui/dist/docs` has a page with an example for every component. Every component takes a `ref` except `Cursor`, and passes extra props such as `id` and `data-*` to its main element. In Next.js, pass its `Link` with `linkAs` on `Header`, or `as` on `Button`, `Row`, `Folder` and `TextLink`.

## Use it with a coding tool

One command adds a skill that teaches your coding tool to set up Rule UI, choose components and check the result. Run it in your project folder:

```bash
npx skills add iamaminmajid/ruleui
```

It works with Claude Code, Cursor, Codex and others. Run `npx skills update` to get a newer version.

Without the skill, point the tool at the docs from your site's `AGENTS.md` or `CLAUDE.md`:

```md
This site uses Rule UI. Before you change interface code, read `node_modules/ruleui/dist/docs/index.md`, then the page of each component you use.
```

## Work on it

Needs Node 22.12 or later (`nvm use`) and Google Chrome for the tests.

```bash
npm install
npm run dev           # demo at http://localhost:5199, add ?look=ink for the other look
npm test              # all browser tests: keyboard, contrast, motion and layout checks
npm run test:install  # installs the package in fresh Next.js, React 19 and React 18 apps
npm run build         # writes dist/, docs included
```

A new component needs an example in `docs/examples`, with `Area`, `Use` and `Rule` comments at the top. The build fails without one, and the tests run every example.

## Licence

MIT
