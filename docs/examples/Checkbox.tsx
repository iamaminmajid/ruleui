// Area: Choices
// Use: Something to agree to, or several choices from a list. For a setting that applies at once, use Switch.
// Rule: Give it its own label, or put it in a Field. Do not do both.
// Rule: onChange gets the native event. Read event.currentTarget.checked.
import { Checkbox } from "ruleui";

export default function Example() {
  return <Checkbox name="news" label="Send me the newsletter" description="Once a month." />;
}
