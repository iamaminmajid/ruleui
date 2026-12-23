"use client";

import { useRef, type ReactNode } from "react";
import { returnFocus, useAnchored, usePopoverTrigger, type Placement } from "../anchored.js";
import { cls, cx } from "../cx.js";

export interface PopoverProps extends Placement {
  /** The button that opens it. Must render a <button>, such as Button without an href. */
  trigger: ReactNode;
  /** Names the panel for screen readers. */
  label: string;
  /** Pass a function to get a way to close the panel from inside. */
  children?: ReactNode | ((close: () => void) => ReactNode);
  onOpenChange?: (open: boolean) => void;
  className?: string;
}

/** Native popover: Escape, a click outside or tabbing out closes it. */
export function Popover({ trigger, label, children, side, align, onOpenChange, className }: PopoverProps) {
  const wrapper = useRef<HTMLSpanElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const open = useAnchored(wrapper, panel, { side, align }, 10, (now) => {
    if (!now) returnFocus(wrapper.current);
    onOpenChange?.(now);
  });
  usePopoverTrigger(wrapper, panel, open);
  const close = () => panel.current?.hidePopover();

  return (
    <>
      <span ref={wrapper} className={cls("anchor")}>{trigger}</span>
      <div
        ref={panel}
        popover="auto"
        role="group"
        aria-label={label}
        className={cx(cls("popover"), className)}
        onBlur={(e) => {
          const to = e.relatedTarget;
          if (to && !e.currentTarget.contains(to) && !wrapper.current?.contains(to)) close();
        }}
      >
        {typeof children === "function" ? children(close) : children}
      </div>
    </>
  );
}
