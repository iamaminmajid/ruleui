// Area: Forms
// Use: Upload files by choosing or dropping them.
// Rule: Put it inside a Field.
// Rule: `accept` only guides the picker. Check the files again on the server.
import { Field, FileInput } from "ruleui";

export default function Example() {
  return (
    <Field label="Contract" hint="PDF, up to 10 MB.">
      <FileInput name="contract" accept=".pdf" />
    </Field>
  );
}
