// Area: Forms
// Use: One date.
// Rule: Put it inside a Field.
// Rule: Values, min and max are written as "2026-12-31". onChange gets the native event.
import { DatePicker, Field } from "ruleui";

export default function Example() {
  return (
    <Field label="Start date">
      <DatePicker name="start" min="2026-01-01" max="2026-12-31" defaultValue="2026-03-02" />
    </Field>
  );
}
