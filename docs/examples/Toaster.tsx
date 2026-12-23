// Area: Overlays and feedback
// Use: A short message after an action, such as "Saved". For a message that must stay, use Alert.
// Rule: Put one Toaster on the page, in the layout. Then call toast() from anywhere in the browser.
import { Button, toast, Toaster } from "ruleui";

export default function Example() {
  return (
    <>
      <Button onClick={() => toast("Project archived", { action: { label: "Undo", onClick: () => toast("Restored") } })}>Archive</Button>
      <Toaster />
    </>
  );
}
