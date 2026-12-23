# Light UI

A small black and white React library: 48 components, one stylesheet, no dependencies beyond React. The name is provisional.

## Use

```tsx
import { Button } from "light-ui";
import "light-ui/styles.css";

<html data-lui="paper">   {/* or "ink" */}
<Button href="/work">See the work</Button>
```

- `paper`: near-black on off-white, round tags. From aminmajid.com.
- `ink`: pure black on white, heavier headings, square tags. From the light version of agentstrap.dev.

`data-lui` works on `<html>` or on any wrapper. Override any `--lui-*` variable in `src/styles/tokens.css` to adjust a look.

The library names Inter and JetBrains Mono but does not load them. Load them in your site, or set `--lui-font-sans` and `--lui-font-mono`.

## Components

| Area | Components |
| --- | --- |
| Basics | `Button` `CodeBlock` `Cursor` `Dialog` `Figure` `FilterPills` `Footer` `Header` `Label` `RowList` (with `Row`) `SectionHead` `Tabs` `Tag` `TextLink` |
| Forms | `Field` `TextInput` `TextArea` `Select` `NumberInput` `FileInput` `Combobox` `DatePicker` |
| Choices | `Checkbox` `RadioGroup` `Switch` `Range` |
| Overlays and feedback | `Popover` `Tooltip` `Menu` `Toaster` (with `toast()`) `Alert` `Drawer` `ProgressBar` `Meter` `Spinner` `Skeleton` |
| Page | `Ticker` `Rail` `Terminal` `Card` `Stat` `OutlineText` |
| Data | `Table` `Accordion` `Pagination` `CheckList` `Steps` `UnitGrid` |

Put one control inside `Field` to give it a label, hint and error. For `RadioGroup` or a two-handle `Range`, add `group` to the `Field`. Mount one `Toaster` per page, then call `toast()` from anywhere.

Props are documented in each file in `src/components`. In Next.js, pass its `Link` with `linkAs` on `Header`, or `as` on `Button`, `Row` and `TextLink`.

## Work on it

Needs Node 22.12 or later (`nvm use`) and Google Chrome for the tests.

```bash
npm install
npm run dev           # demo at http://localhost:5199, add ?look=ink for the other look
npm test              # all browser tests: keyboard, contrast, motion and layout checks
npm run test:install  # installs the package in fresh Next.js and Vite apps
npm run build         # writes dist/
```

## Rename it

1. Change `name` in `package.json`, the `light-ui` paths in `tsconfig.json`, `demo/` and this file.
2. To change the `lui` prefix too, replace `lui-` and `data-lui` across `src`, `demo`, `tests` and `scripts`, plus `lui:` in `src/raise-cursor.ts` and `dataset.lui` in the demo.
