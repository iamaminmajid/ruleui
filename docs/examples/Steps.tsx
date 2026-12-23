// Area: Data
// Use: The stages of a process, or progress through a form.
// Rule: `current` starts at 1. Leave it out to describe a process with no progress.
import { Steps } from "ruleui";

export default function Example() {
  return <Steps label="Order progress" current={2} items={[{ title: "Details" }, { title: "Payment" }, { title: "Review" }]} />;
}
