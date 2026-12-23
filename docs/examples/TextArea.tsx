// Area: Forms
// Use: Text of more than one line, such as a message.
// Rule: Put it inside a Field.
import { Field, TextArea } from "ruleui";

export default function Example() {
  return (
    <Field label="Message" hint="A few lines are enough.">
      <TextArea name="message" />
    </Field>
  );
}
