// Area: Overlays and feedback
// Use: A message that stays on the page. For one form control, use the error of its Field. For a passing message, use toast().
// Rule: Errors are black and white too. Use tone="error" and do not add red.
import { Alert } from "ruleui";

export default function Example() {
  return <Alert tone="error" title="The invoice was not saved">The total does not match the lines. Check line 3.</Alert>;
}
