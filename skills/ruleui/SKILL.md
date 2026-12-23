---
name: ruleui
description: Install and use Rule UI, the black and white React component library on npm as "ruleui". Use when the user asks to add or set up Rule UI, build or restyle a page, form, table, dialog or menu with it, or move an existing page onto it, and when code imports from "ruleui" or uses data-rui or --rui- variables.
---

# Rule UI

The docs are inside the installed package and match its version. Read them before writing code: other libraries use the same component names with different props.

## 1. Install it, if the project does not have it

1. Add it with the project's own package manager, such as `npm install ruleui`. It needs React 18 or later.
2. Open `node_modules/ruleui/dist/docs/setup.md` and follow the part for Next.js or Vite. It covers the stylesheet, the look and the fonts.
3. Ask the user which look they want if they have not said: `paper` is near-black on off-white with round tags, `ink` is pure black on white with square tags.

If the project already has it, keep the look and setup it uses. In a monorepo, look in the app's own `node_modules` before the root. If the installed version has no `dist/docs`, read the comments in `dist/components/*.d.ts` instead.

## 2. Choose components

Read `node_modules/ruleui/dist/docs/index.md`. It lists every component, when to use it and when to use another. Then open the page of each one you picked, such as `Field.md`. Each page has a working example and all props.

If nothing fits, write plain HTML styled with the `--rui-*` variables from `tokens.md`, and tell the user what was missing.

## 3. Write it

Follow the rules in `index.md`. These are easy to miss:

- `RadioGroup`, `Range`, `Combobox`, `FilterPills` and `Tabs` pass the value to `onChange`. `TextInput`, `TextArea`, `NumberInput`, `Select`, `DatePicker`, `Checkbox` and `Switch` pass the native event.
- `Dialog` and `Drawer` need `open` and `onClose` from your own state.
- In Next.js, a file that passes a function to a component needs `"use client"`. Keep that file small.
- In Next.js, pass its `Link` for links within the site, with `linkAs` or `as`.
- Stay black and white, errors included. Emphasis comes from weight, inversion, borders and the hatched or dashed variants.

When you move an existing page onto Rule UI, change one section at a time. Keep its text, links, ids and behaviour. Remove old CSS only once nothing uses it.

## 4. Check it

1. Run the project's type check and build. A wrong prop name fails here.
2. Look at the page at phone width and at desktop width, if you can open it.
3. Use it with the keyboard: Tab reaches every control, and Escape closes what opened.
4. Check that every control has a label and that headings go down one level at a time. Set `level` on `SectionHead`, `Card` and `Accordion` to fix the order.

Tell the user which of these you ran and what you could not check.
