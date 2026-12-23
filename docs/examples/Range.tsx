// Area: Choices
// Use: A rough value, or a span between two values, on a scale. For an exact number, use NumberInput.
// Rule: Pass a pair, such as defaultValue={[20, 60]}, to get two handles.
// Rule: With two handles inside a Field, add `group` to the Field.
// Rule: onChange gets the number or the pair, not an event.
import { Field, Range } from "ruleui";

export default function Example() {
  return (
    <Field group label="Budget">
      <Range name="budget" min={0} max={100} defaultValue={[20, 60]} format={(n) => `${n} €`} />
    </Field>
  );
}
