// Area: Forms
// Use: One choice from about five to fifteen. For fewer, use RadioGroup. For a long list, use Combobox.
// Rule: Put it inside a Field.
import { Field, Select } from "ruleui";

export default function Example() {
  return (
    <Field label="Team size" required>
      <Select name="size" placeholder="Choose a size" options={["Just me", { value: "small", label: "2 to 10" }, { value: "large", label: "More than 10" }]} />
    </Field>
  );
}
