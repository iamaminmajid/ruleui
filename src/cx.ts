/** Prefix on every class name. The same prefix appears in src/styles, so change both together. */
export const PREFIX = "rui-";

/** Joins class names, dropping empty ones. */
export function cx(...names: (string | false | null | undefined)[]) {
  return names.filter(Boolean).join(" ");
}

/** cls("tab", on && "tab--on") → "rui-tab rui-tab--on" */
export function cls(...names: (string | false | null | undefined)[]) {
  return names.filter(Boolean).map((n) => PREFIX + n).join(" ");
}
