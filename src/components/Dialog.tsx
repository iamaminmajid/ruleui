"use client";

import { forwardRef, useEffect, useId, useImperativeHandle, useRef, type DialogHTMLAttributes, type ReactNode } from "react";
import { cls, cx } from "../cx.js";
import { raiseCursor } from "../raise-cursor.js";
import { Label } from "./Label.js";

/** Other props, such as id and data-*, go on the dialog element. */
export interface DialogProps extends Omit<DialogHTMLAttributes<HTMLDialogElement>, "open" | "onClose" | "onCancel" | "title"> {
  open: boolean;
  /** Called on Escape, the close button or a click outside. Set open to false here. */
  onClose: () => void;
  title: ReactNode;
  /** Small text above the title. */
  kicker?: ReactNode;
  /** Picture across the top. */
  media?: ReactNode;
  closeLabel?: string;
}

// Open dialogs share one scroll lock, so closing one of two keeps the page still.
let locks = 0;
let overflowBefore = "";
function lockScroll() {
  const { style } = document.documentElement;
  if (locks++ === 0) {
    overflowBefore = style.overflow;
    style.overflow = "hidden";
  }
  return () => {
    if (--locks === 0) style.overflow = overflowBefore;
  };
}

/** Native <dialog>, so the browser handles focus, Escape and the page behind. */
export const Dialog = forwardRef<HTMLDialogElement, DialogProps>(function Dialog(
  { open, onClose, title, kicker, media, closeLabel = "Close", children, className, onPointerDown, onClick, ...rest }, ref,
) {
  const own = useRef<HTMLDialogElement>(null);
  useImperativeHandle(ref, () => own.current!, []);
  const pressedOutside = useRef(false);
  const titleId = useId();

  useEffect(() => {
    const d = own.current;
    if (!open || !d) return;
    if (!d.open) d.showModal();
    const unlock = lockScroll();
    raiseCursor();
    return () => {
      unlock();
      if (d.open) d.close();
    };
  }, [open]);

  return (
    <dialog
      ref={own}
      className={cx(cls("dialog"), className)}
      aria-labelledby={titleId}
      {...rest}
      onCancel={(e) => {
        if (e.target !== e.currentTarget) return;
        e.preventDefault();
        onClose();
      }}
      // The browser can close the dialog itself, for example on a second Escape. If it is open again
      // by the time this runs, the close came from an effect re-running and is not the user's.
      onClose={(e) => {
        if (e.target === e.currentTarget && open && !e.currentTarget.open) onClose();
      }}
      // Both the press and the click must land outside, so dragging a text selection out is safe.
      onPointerDown={(e) => { onPointerDown?.(e); pressedOutside.current = e.target === e.currentTarget; }}
      onClick={(e) => {
        onClick?.(e);
        if (e.target === e.currentTarget && pressedOutside.current) onClose();
      }}
    >
      {open && (
        <div className={cls("dialog__panel")}>
          <button type="button" className={cls("dialog__close")} onClick={onClose} aria-label={closeLabel}>✕</button>
          {media && <div className={cls("dialog__media")}>{media}</div>}
          <div className={cls("dialog__body")}>
            {kicker && <Label as="p" quiet>{kicker}</Label>}
            <h2 id={titleId} className={cls("dialog__title")}>{title}</h2>
            {children}
          </div>
        </div>
      )}
    </dialog>
  );
});
