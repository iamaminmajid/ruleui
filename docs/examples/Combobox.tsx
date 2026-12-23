// Area: Forms
// Use: One choice from a long list, found by typing. For a short list, use Select.
// Rule: Put it inside a Field.
// Rule: onChange gets the picked value, not an event. People can only pick from the options.
import { Combobox, Field } from "ruleui";

export default function Example() {
  return (
    <Field label="Country" hint="Type a few letters.">
      <Combobox name="country" options={[{ value: "at", label: "Austria" }, { value: "de", label: "Germany" }, { value: "pt", label: "Portugal" }]} />
    </Field>
  );
}
