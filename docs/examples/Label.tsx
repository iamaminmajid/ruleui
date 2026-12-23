// Area: Basics
// Use: Small monospace text above or beside content. For the label of a form control, use Field.
// Rule: It is a span by default. Set `as` to a heading or p where the page needs one.
import { Label } from "ruleui";

export default function Example() {
  return <Label as="p" quiet>Updated 12 December</Label>;
}
