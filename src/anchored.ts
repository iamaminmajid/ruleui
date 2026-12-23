"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { PREFIX } from "./cx.js";
import { raiseCursor } from "./raise-cursor.js";

export interface Placement {
  /** Preferred side. The panel flips when it does not fit there. */
  side?: "bottom" | "top";
  align?: "start" | "center" | "end";
}

const EDGE = 8;

/** Fixed position next to the anchor, kept inside the window. */
function place(anchor: Element, panel: HTMLElement, side: "bottom" | "top", align: "start" | "center" | "end", gap: number, tallest: number) {
  const a = anchor.getBoundingClientRect();
  const { clientWidth, clientHeight } = document.documentElement;
  const room = { top: a.top - gap - EDGE, bottom: clientHeight - a.bottom - gap - EDGE };
  // Full height, even while max-height holds it back.
  const wanted = Math.min(panel.scrollHeight + panel.offsetHeight - panel.clientHeight, tallest);
  const other = side === "top" ? "bottom" : "top";
  const used = wanted > room[side] && room[other] > room[side] ? other : side;
  const maxHeight = Math.min(Math.max(room[used], 96), tallest);
  const height = Math.min(wanted, maxHeight);
  const width = panel.offsetWidth;
  const left = { start: a.left, center: a.left + (a.width - width) / 2, end: a.right - width }[align];
  panel.style.maxHeight = `${maxHeight}px`;
  panel.style.top = `${used === "top" ? a.top - gap - height : a.bottom + gap}px`;
  panel.style.left = `${Math.max(EDGE, Math.min(left, clientWidth - width - EDGE * 2))}px`;
}

/** The trigger inside its wrapper, also when it sits in a second wrapper, such as a Tooltip in a Popover. */
export function findTrigger(wrapper: Element | null): HTMLElement | null {
  let el = wrapper?.firstElementChild ?? null;
  while (el?.classList.contains(`${PREFIX}anchor`)) el = el.firstElementChild;
  return el as HTMLElement | null;
}

/**
 * Keeps a native popover next to its trigger while it is open. The trigger is found in the page rather
 * than through a ref, so any button works, including one rendered on the server.
 */
export function useAnchored(
  wrapper: RefObject<HTMLElement | null>,
  panel: RefObject<HTMLElement | null>,
  { side = "bottom", align = "start" }: Placement,
  gap: number,
  onToggle?: (open: boolean) => void,
  /** Height in pixels after which the panel scrolls, even with room to spare. */
  tallest = Infinity,
) {
  const [open, setOpen] = useState(false);
  const latest = useRef(onToggle);
  useEffect(() => { latest.current = onToggle; });

  useEffect(() => {
    const el = panel.current!;
    const toggled = (e: Event) => {
      if (e.target !== el) return;
      const now = el.matches(":popover-open");
      setOpen(now);
      if (now) raiseCursor();
      latest.current?.(now);
    };
    el.addEventListener("toggle", toggled);
    return () => el.removeEventListener("toggle", toggled);
  }, [panel]);

  useEffect(() => {
    const el = panel.current!;
    const update = (e?: Event) => {
      const trigger = findTrigger(wrapper.current);
      if (!trigger || !el.matches(":popover-open") || (e?.target instanceof Node && el.contains(e.target))) return;
      place(trigger, el, side, align, gap, tallest);
    };
    // Runs after layout and before paint, so it also places the panel in the frame where it opens.
    // Placing can change the panel's own size, which the browser reports as an error while it is being observed.
    // So stop observing, place it, and look again in the next frame.
    let size = "", next = 0;
    const measure = () => `${el.offsetWidth} ${el.offsetHeight}`;
    const sizes = new ResizeObserver(() => {
      if (measure() === size) return;
      sizes.disconnect();
      update();
      size = measure();
      next = requestAnimationFrame(() => sizes.observe(el));
    });
    sizes.observe(el);
    if (open) {
      addEventListener("scroll", update, { capture: true, passive: true });
      addEventListener("resize", update);
    }
    return () => {
      sizes.disconnect();
      cancelAnimationFrame(next);
      removeEventListener("scroll", update, { capture: true });
      removeEventListener("resize", update);
    };
  }, [wrapper, panel, side, align, gap, tallest, open]);

  return open;
}

/** Makes the trigger open the panel. The browser then handles toggling, Escape and clicks outside. */
export function usePopoverTrigger(wrapper: RefObject<HTMLElement | null>, panel: RefObject<HTMLElement | null>, open: boolean, hasPopup?: "menu") {
  // No dependency list: the trigger element can change on any render.
  useEffect(() => {
    const trigger = findTrigger(wrapper.current);
    if (!trigger) return;
    (trigger as HTMLButtonElement).popoverTargetElement = panel.current;
    trigger.setAttribute("aria-expanded", String(open));
    if (hasPopup) trigger.setAttribute("aria-haspopup", hasPopup);
  });
}

/** The browser gives focus back for a single popover, but not for one opened inside another. */
export function returnFocus(wrapper: Element | null) {
  if (document.activeElement === document.body || !document.activeElement) findTrigger(wrapper)?.focus({ preventScroll: true });
}
