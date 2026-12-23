// Area: Forms
// Use: Wrap every form control in one. It adds the label, hint and error and joins them up for screen readers.
// Rule: Put exactly one control inside.
// Rule: Add `group` when the control is a RadioGroup or a Range with two handles.
// Rule: Set required and disabled on the Field, and the control follows.
// Rule: Write errors that say how to fix the problem.
import { Field, TextInput } from "ruleui";

export default function Example() {
  return (
    <Field label="Email" hint="We only use it to reply." error="Add the part after the @." required>
      <TextInput type="email" name="email" defaultValue="sam@" autoComplete="email" />
    </Field>
  );
}
