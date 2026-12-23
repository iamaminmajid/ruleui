// Area: Choices
// Use: One choice from two to five, all visible. For more, use Select.
// Rule: Give it a label, or put it in a Field with `group`.
// Rule: onChange gets the picked value, not an event.
import { Field, RadioGroup } from "ruleui";

export default function Example() {
  return (
    <Field group label="Delivery" required>
      <RadioGroup name="delivery" options={[{ value: "mail", label: "Mail", description: "Two days." }, { value: "link", label: "Download link" }]} />
    </Field>
  );
}
