// Area: Forms
// Use: An exact number that people may step up or down. For a rough value on a scale, use Range.
// Rule: Put it inside a Field.
// Rule: onChange gets the native event, so the value is a string.
import { Field, NumberInput } from "ruleui";

export default function Example() {
  return (
    <Field label="Seats">
      <NumberInput name="seats" min={1} max={20} defaultValue={2} unit="people" />
    </Field>
  );
}
