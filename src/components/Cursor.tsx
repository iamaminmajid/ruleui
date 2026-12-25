"use client";

import { useEffect, useRef } from "react";
import { cls } from "../cx.js";
import { RAISE_EVENT } from "../raise-cursor.js";

export interface CursorProps {
  /** Fading line behind the pointer. */
  trail?: boolean;
  /** Elements that grow the ring. */
  interactive?: string;
}

const TRAIL_MS = 380;
const INTERACTIVE = "a, button, [role='tab'], summary, label, input[type='range']";

/**
 * Crosshair cursor. White with a difference blend, so it is black on the page and white over black.
 * Does nothing on touch screens. With reduced motion the ring sticks to the pointer and the trail is off.
 */
export function Cursor({ trail = true, interactive = INTERACTIVE }: CursorProps) {
  const layerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const ringRef = useRef<HTMLDivElement>(null);
  const dotRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!matchMedia("(pointer: fine)").matches) return;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const layer = layerRef.current!;
    const ring = ringRef.current!;
    const ringSvg = ring.firstElementChild as SVGElement;
    const dot = dotRef.current!;
    const canvas = canvasRef.current;
    const ctx = trail && !reduced ? canvas?.getContext("2d") : null;
    const root = document.documentElement;
    const stop = new AbortController();
    const on = { signal: stop.signal, passive: true };

    // Dialogs sit in the browser's top layer, above any z-index. A manual popover joins them there,
    // and showing it again moves it above a newly opened dialog.
    const hide = () => {
      if (layer.matches(":popover-open")) layer.hidePopover();
    };
    const canPopover = typeof layer.showPopover === "function";
    const raise = () => {
      if (!canPopover) return;
      hide();
      layer.showPopover();
    };
    raise();
    root.classList.add(cls("cursor-on"));

    let w = 0, h = 0;
    const resize = () => {
      if (!ctx || !canvas) return;
      const dpr = Math.min(devicePixelRatio || 1, 2);
      w = innerWidth;
      h = innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    const mouse = { x: -100, y: -100 };
    const eased = { x: -100, y: -100 };
    let points: { x: number; y: number; t: number }[] = [];
    let visible = false, hovering = false, pressed = false, raf = 0;

    const drawTrail = (now: number) => {
      if (!ctx) return;
      ctx.clearRect(0, 0, w, h);
      points = points.filter((p) => now - p.t <= TRAIL_MS);
      for (let i = 1; i < points.length - 1; i++) {
        const [a, b, c] = [points[i - 1], points[i], points[i + 1]];
        const life = 1 - (now - b.t) / TRAIL_MS;
        ctx.beginPath();
        ctx.moveTo((a.x + b.x) / 2, (a.y + b.y) / 2);
        ctx.quadraticCurveTo(b.x, b.y, (b.x + c.x) / 2, (b.y + c.y) / 2);
        ctx.strokeStyle = `rgba(255,255,255,${(life * 0.9).toFixed(3)})`;
        ctx.lineWidth = 0.5 + life * 2.5;
        ctx.stroke();
      }
    };

    const tick = () => {
      const k = reduced ? 1 : 0.2;
      eased.x += (mouse.x - eased.x) * k;
      eased.y += (mouse.y - eased.y) * k;
      const center = "translate(-50%, -50%)";
      dot.style.transform = `translate3d(${mouse.x}px, ${mouse.y}px, 0) ${center}`;
      ring.style.transform = `translate3d(${eased.x}px, ${eased.y}px, 0) ${center}`;
      drawTrail(performance.now());
      // Stop drawing once the ring has caught up and the trail is gone.
      const settled = Math.abs(mouse.x - eased.x) + Math.abs(mouse.y - eased.y) < 0.1;
      raf = settled && points.length === 0 ? 0 : requestAnimationFrame(tick);
    };
    const wake = () => {
      raf ||= requestAnimationFrame(tick);
    };
    const paint = () => {
      ring.style.opacity = visible ? "1" : "0";
      dot.style.opacity = visible && !hovering ? "1" : "0";
      ringSvg.style.transform = `scale(${pressed ? 0.75 : hovering ? 1.7 : 1})`;
    };

    addEventListener("pointermove", (e) => {
      if (e.pointerType === "touch") return;
      mouse.x = e.clientX;
      mouse.y = e.clientY;
      if (!visible) {
        visible = true;
        eased.x = mouse.x;
        eased.y = mouse.y;
        paint();
      }
      if (ctx) points.push({ x: mouse.x, y: mouse.y, t: performance.now() });
      wake();
    }, on);
    addEventListener("pointerover", (e) => {
      hovering = !!(e.target as Element | null)?.closest?.(interactive);
      paint();
    }, on);
    addEventListener("pointerdown", () => { pressed = true; paint(); }, on);
    for (const type of ["pointerup", "pointercancel"]) addEventListener(type, () => { pressed = false; paint(); }, on);
    root.addEventListener("mouseleave", () => { visible = false; points = []; paint(); wake(); }, on);
    addEventListener("resize", resize, on);
    addEventListener(RAISE_EVENT, raise, on);

    return () => {
      stop.abort();
      cancelAnimationFrame(raf);
      root.classList.remove(cls("cursor-on"));
      if (canPopover) hide();
    };
  }, [trail, interactive]);

  return (
    <div ref={layerRef} className={cls("cursor")} popover="manual" aria-hidden="true">
      {trail && <canvas ref={canvasRef} className={cls("cursor__trail")} />}
      <div ref={ringRef} className={cls("cursor__ring")}>
        <svg viewBox="0 0 40 40">
          <circle cx="20" cy="20" r="17" />
          <path d="M20 0v6M20 34v6M0 20h6M34 20h6" />
        </svg>
      </div>
      <div ref={dotRef} className={cls("cursor__dot")} />
    </div>
  );
}
