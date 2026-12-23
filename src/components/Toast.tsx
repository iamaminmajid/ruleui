"use client";

import { forwardRef, useEffect, useImperativeHandle, useRef, useState, useSyncExternalStore, type HTMLAttributes, type ReactNode } from "react";
import { cls, cx } from "../cx.js";
import { raiseCursor } from "../raise-cursor.js";

export interface ToastOptions {
  action?: { label: string; onClick: () => void };
  /** Milliseconds on screen, 6000 by default. 0 keeps it until it is dismissed. */
  duration?: number;
}

interface Item extends ToastOptions {
  id: number;
  message: ReactNode;
}

const NONE: Item[] = [];
let items = NONE;
let nextId = 1;
const listeners = new Set<() => void>();
function update(next: Item[]) {
  items = next;
  listeners.forEach((run) => run());
}
const remove = (id: number) => update(items.filter((t) => t.id !== id));
const subscribe = (run: () => void) => {
  listeners.add(run);
  return () => { listeners.delete(run); };
};

/** Shows a message in Toaster. Returns a function that removes it. */
export function toast(message: ReactNode, options: ToastOptions = {}) {
  const id = nextId++;
  update([...items, { ...options, id, message }]);
  return () => remove(id);
}

export interface ToasterProps extends Omit<HTMLAttributes<HTMLDivElement>, "children" | "popover" | "role"> {
  closeLabel?: string;
}

/**
 * Put one on the page, then call toast() from anywhere. It sits above dialogs, but the browser keeps
 * the page behind an open dialog out of reach, so its buttons only work once the dialog is closed.
 */
export const Toaster = forwardRef<HTMLDivElement, ToasterProps>(function Toaster({ closeLabel = "Dismiss", className, ...rest }, ref) {
  const layer = useRef<HTMLDivElement>(null);
  useImperativeHandle(ref, () => layer.current!, []);
  const shown = useSyncExternalStore(subscribe, () => items, () => NONE);
  const newest = shown.at(-1)?.id ?? 0;

  // Always showing, because screen readers only announce changes in a live region that is already there.
  // Showing it again for each new message moves it above a dialog opened since.
  useEffect(() => {
    const el = layer.current!;
    if (el.matches(":popover-open")) {
      if (!newest) return;
      el.hidePopover();
    }
    el.showPopover();
    raiseCursor();
  }, [newest]);

  return (
    <div {...rest} ref={layer} popover="manual" role="status" aria-atomic="false" className={cx(cls("toaster"), className)}>
      {shown.map((t) => <Toast key={t.id} item={t} closeLabel={closeLabel} />)}
    </div>
  );
});

function Toast({ item, closeLabel }: { item: Item; closeLabel: string }) {
  const { id, message, action, duration = 6000 } = item;
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const paused = hovered || focused;

  useEffect(() => {
    if (paused || !duration) return;
    const timer = setTimeout(() => remove(id), duration);
    return () => clearTimeout(timer);
  }, [id, duration, paused]);

  return (
    <div
      className={cls("toast")}
      onPointerEnter={(e) => e.pointerType !== "touch" && setHovered(true)}
      onPointerLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
    >
      <span className={cls("toast__message")}>{message}</span>
      {action && (
        <button type="button" className={cls("toast__action")} onClick={() => { remove(id); action.onClick(); }}>{action.label}</button>
      )}
      <button type="button" className={cls("toast__close")} aria-label={closeLabel} onClick={() => remove(id)}>✕</button>
    </div>
  );
}
