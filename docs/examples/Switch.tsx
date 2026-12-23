// Area: Choices
// Use: A setting that applies as soon as it is flipped. For a choice sent with a form, use Checkbox.
// Rule: Give it a label.
// Rule: onChange gets the native event. Read event.currentTarget.checked.
import { useState } from "react";
import { Switch } from "ruleui";

export default function Example() {
  const [on, setOn] = useState(true);
  return <Switch label="Email me about replies" checked={on} onChange={(e) => setOn(e.currentTarget.checked)} />;
}
