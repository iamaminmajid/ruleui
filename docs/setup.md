## Next.js

```bash
npm install ruleui
```

In `app/layout.tsx`, load the stylesheet, pick a look on `<html>` and hand the fonts over:

```tsx
import type { CSSProperties, ReactNode } from "react";
import { Inter, JetBrains_Mono } from "next/font/google";
import "ruleui/styles.css";

const sans = Inter({ subsets: ["latin"] });
const mono = JetBrains_Mono({ subsets: ["latin"] });
const fonts = { "--rui-font-sans": sans.style.fontFamily, "--rui-font-mono": mono.style.fontFamily } as CSSProperties;

export default function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" data-rui="paper" style={fonts}>
      <body>{children}</body>
    </html>
  );
}
```

If you use `Prose`, load `Source_Serif_4` the same way and set `--rui-font-serif`.

Pass Next's `Link` for same-site links: `linkAs={Link}` on `Header` and `Menu`, and `as={Link}` on `Button`, `Row`, `Folder`, `TextLink` and `Pagination`.

Most components work in a server component. When you pass a function, such as `onClick`, `format` or `cell`, start your own file with `"use client"`.

## Vite

```bash
npm install ruleui
```

In `src/main.tsx`:

```tsx
import "ruleui/styles.css";
```

In `index.html`, set `<html lang="en" data-rui="paper">` and load Inter and JetBrains Mono, for example from Google Fonts. Add Source Serif 4 if you use `Prose`.
