// Area: Overlays and feedback
// Use: Filters, a menu or details at the edge of the screen. For a short question, use Dialog.
// Rule: Your code owns `open`. Set it to false in onClose, or the drawer stays open.
import { useState } from "react";
import { Button, Drawer, Switch } from "ruleui";

export default function Example() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>Filters</Button>
      <Drawer side="right" open={open} onClose={() => setOpen(false)} title="Filters">
        <Switch label="Only open projects" defaultChecked />
      </Drawer>
    </>
  );
}
