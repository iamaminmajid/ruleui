import type { ReactNode } from "react";
import { cls, cx } from "../cx.js";

export interface ChoiceText {
  /** Visible text. Without it, name the control with aria-label or a Field. */
  label?: ReactNode;
  /** Grey text under the label. */
  description?: ReactNode;
}

/** Ids that name and describe a control from its own text. The description stays out of the name. */
export function choiceProps(uid: string, { label, description }: ChoiceText, describedBy?: string) {
  const describes = description !== undefined && `${uid}description`;
  return {
    ...(label !== undefined && { "aria-labelledby": `${uid}label` }),
    "aria-describedby": [describes, describedBy].filter(Boolean).join(" ") || undefined,
  };
}

/** The clickable line shared by Checkbox, Switch and each radio: a control with its text beside it. */
export function Choice({ uid, label, description, className, children }: ChoiceText & { uid: string; className?: string; children: ReactNode }) {
  return (
    <label className={cx(cls("choice"), className)}>
      {children}
      {(label !== undefined || description !== undefined) && (
        <span className={cls("choice__text")}>
          {label !== undefined && <span id={`${uid}label`} className={cls("choice__label")}>{label}</span>}
          {description !== undefined && <span id={`${uid}description`} className={cls("choice__description")}>{description}</span>}
        </span>
      )}
    </label>
  );
}
