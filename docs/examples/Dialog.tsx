// Area: Basics
// Use: A task or details that need full attention. For a small panel beside a button, use Popover. For a tall side panel, use Drawer.
// Rule: Your code owns `open`. Set it to false in onClose, or the dialog stays open.
import { useState } from "react";
import { Button, Dialog } from "ruleui";

export default function Example() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>Delete project</Button>
      <Dialog open={open} onClose={() => setOpen(false)} title="Delete this project?">
        <p>Its files are removed for everyone.</p>
        <Button onClick={() => setOpen(false)}>Delete</Button>
      </Dialog>
    </>
  );
}
