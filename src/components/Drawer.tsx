"use client";

import { cls, cx } from "../cx.js";
import { Dialog, type DialogProps } from "./Dialog.js";

export interface DrawerProps extends DialogProps {
  side?: "right" | "left" | "bottom";
}

/** A Dialog that slides in from an edge and fills it. */
export function Drawer({ side = "right", className, ...rest }: DrawerProps) {
  return <Dialog className={cx(cls("drawer", `drawer--${side}`), className)} {...rest} />;
}
