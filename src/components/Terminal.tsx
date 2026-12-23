"use client";

import { forwardRef, useEffect, useRef, useState, type HTMLAttributes, type ReactNode } from "react";
import { cls, cx } from "../cx.js";

export interface TerminalCommand {
  command: string;
  output?: string;
}

export interface TerminalProps extends Omit<HTMLAttributes<HTMLDivElement>, "title" | "children"> {
  commands: TerminalCommand[];
  /** Folder or name shown in a bar above the commands. */
  title?: ReactNode;
  /** Short text at the right end of the bar. */
  note?: ReactNode;
  prompt?: string;
  /** Milliseconds for each character. 0 shows everything at once. */
  speed?: number;
}

/** Commands that type themselves once scrolled into view. Screen readers get the full text from the start. */
export const Terminal = forwardRef<HTMLDivElement, TerminalProps>(function Terminal({ commands, title, note, prompt = "$", speed = 22, className, ...rest }, ref) {
  const text = commands
    .flatMap(({ command, output }) => [`${prompt} ${command}`, ...(output ? output.split("\n").map((line) => `  ${line}`) : [])])
    .join("\n");
  const pre = useRef<HTMLPreElement>(null);
  const [seen, setSeen] = useState(false);
  const [typed, setTyped] = useState(0);
  const shown = speed > 0 ? typed : text.length;

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      setSeen(true);
      observer.disconnect();
    }, { threshold: 0.25 });
    observer.observe(pre.current!);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!seen || speed <= 0) return;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setTyped(text.length);
      return;
    }
    let count = 0;
    const timer = setInterval(() => {
      setTyped(++count);
      if (count >= text.length) clearInterval(timer);
    }, speed);
    return () => clearInterval(timer);
  }, [seen, speed, text]);

  return (
    <div ref={ref} className={cx(cls("code", "terminal"), className)} {...rest}>
      {(title || note) && (
        <div className={cls("code__bar")}>
          <span>{title}</span>
          {note && <span>{note}</span>}
        </div>
      )}
      <pre ref={pre} className={cls("terminal__pre")}>
        <code>
          {text.slice(0, shown)}
          <span className={cls("terminal__caret")} aria-hidden="true">█</span>
          {/* Holds its space, so the box does not grow while typing. */}
          <span className={cls("terminal__rest")}>{text.slice(shown)}</span>
        </code>
      </pre>
    </div>
  );
});
