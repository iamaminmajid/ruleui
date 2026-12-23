"use client";

import { forwardRef } from "react";
import { cls, cx } from "../cx.js";
import { Dialog, type DialogProps } from "./Dialog.js";

export interface DrawerProps extends DialogProps {
  side?: "right" | "left" | "bottom";
}

/** A Dialog that slides in from an edge and fills it. */
export const Drawer = forwardRef<HTMLDialogElement, DrawerProps>(function Drawer({ side = "right", className, ...rest }, ref) {
  return <Dialog ref={ref} className={cx(cls("drawer", `drawer--${side}`), className)} {...rest} />;
});
