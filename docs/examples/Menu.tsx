// Area: Overlays and feedback
// Use: A short list of actions behind one button. For a value in a form, use Select. For other content, use Popover.
// Rule: The trigger must render a button, such as Button without an href.
// Rule: Give each item an onSelect or an href.
import { Button, Menu } from "ruleui";

export default function Example() {
  return (
    <Menu
      label="File actions"
      trigger={<Button variant="outline">Actions</Button>}
      items={[
        { id: "copy", label: "Duplicate", onSelect: () => console.log("duplicate") },
        { id: "history", label: "View history", href: "/history" },
      ]}
    />
  );
}
