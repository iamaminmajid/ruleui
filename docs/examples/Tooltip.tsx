// Area: Overlays and feedback
// Use: A short hint about a button or link. Touch screens do not show it, so keep anything essential on the page.
// Rule: Wrap one button, link or other focusable element.
// Rule: An icon button still needs its own aria-label.
import { Button, Tooltip } from "ruleui";

export default function Example() {
  return <Tooltip content="Takes about a minute."><Button variant="outline">Run checks</Button></Tooltip>;
}
