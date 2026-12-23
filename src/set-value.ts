/** Changes an input as typing would, so React and the form both notice. */
export function setInputValue(input: HTMLInputElement, value: string) {
  // React replaces the value setter on each input, so go through the browser's own one.
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!.call(input, value);
  input.dispatchEvent(new Event("input", { bubbles: true }));
  input.dispatchEvent(new Event("change", { bubbles: true }));
}
