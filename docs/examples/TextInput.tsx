// Area: Forms
// Use: One line of text, an email, a password or a web address. For several lines, use TextArea. For numbers with a step, use NumberInput.
// Rule: Put it inside a Field.
import { Field, TextInput } from "ruleui";

export default function Example() {
  return (
    <Field label="Website">
      <TextInput name="site" before="https://" placeholder="example.com" />
    </Field>
  );
}
