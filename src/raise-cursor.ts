export const RAISE_EVENT = "rui:raise-cursor";

/** Puts Cursor back on top. Dialog calls it; call it yourself after opening another dialog or popover. */
export function raiseCursor() {
  window.dispatchEvent(new Event(RAISE_EVENT));
}
