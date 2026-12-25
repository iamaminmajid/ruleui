"use client";

import { forwardRef, useEffect, useState, type HTMLAttributes, type ReactNode } from "react";
import { cls, cx } from "../cx.js";

export interface RailSection {
  /** id of the section on the page. */
  id: string;
  /** Shown beside the number on hover and focus. */
  label: string;
}

export interface RailProps extends Omit<HTMLAttributes<HTMLElement>, "children"> {
  sections: RailSection[];
  /** Name that runs up the rail. */
  brand?: ReactNode;
  brandHref?: string;
  /** Keeps the labels in view beside the numbers. Windows under 1000px wide still get the narrow rail. */
  expanded?: boolean;
  /** Names the navigation for screen readers. */
  label?: string;
}

/**
 * Fixed bar on the left with numbered sections and scroll progress. Hidden on phones.
 * Leave room for it with padding-left: var(--rui-rail-width) on the body; the variable is 0 where the rail is hidden.
 */
export const Rail = forwardRef<HTMLElement, RailProps>(function Rail({ sections, brand, brandHref = "/", expanded, label = "Sections", className, ...rest }, ref) {
  const [percent, setPercent] = useState(0);
  const [active, setActive] = useState<string | undefined>(sections[0]?.id);
  // A string, so a new array with the same ids does not restart the effect.
  const ids = sections.map((s) => s.id).join(" ");

  useEffect(() => {
    const update = () => {
      const max = document.documentElement.scrollHeight - innerHeight;
      const progress = max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0;
      const found = ids.split(" ").filter((id) => document.getElementById(id));
      const passed = found.filter((id) => document.getElementById(id)!.getBoundingClientRect().top < innerHeight * 0.4);
      setPercent(Math.round(progress * 100));
      // A short last section never reaches the top, so the end of the page counts as reaching it.
      setActive(max > 0 && scrollY >= max - 1 ? found.at(-1) : passed.at(-1) ?? found[0]);
    };
    update();
    addEventListener("scroll", update, { passive: true });
    addEventListener("resize", update);
    return () => {
      removeEventListener("scroll", update);
      removeEventListener("resize", update);
    };
  }, [ids]);

  return (
    <aside ref={ref} className={cx(cls("rail", expanded && "rail--expanded"), className)} {...rest}>
      {brand && <a className={cls("rail__brand")} href={brandHref}>{brand}</a>}
      <nav className={cls("rail__nav")} aria-label={label}>
        {sections.map((s, i) => (
          <a key={s.id} className={cls("rail__link")} href={`#${s.id}`} aria-current={s.id === active ? "location" : undefined}>
            {String(i + 1).padStart(2, "0")} <span className={cls("rail__label")}>{s.label}</span>
          </a>
        ))}
      </nav>
      <div className={cls("rail__track")} aria-hidden="true">
        <span className={cls("rail__fill")} style={{ height: `${percent}%` }} />
      </div>
      <span className={cls("rail__percent")} aria-hidden="true">{String(percent).padStart(3, "0")}%</span>
    </aside>
  );
});
