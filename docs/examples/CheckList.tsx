// Area: Data
// Use: A short list of features or finished items. For boxes people can tick, use Checkbox. For ordered steps, use Steps.
import { CheckList } from "ruleui";

export default function Example() {
  return <CheckList columns={2} items={["Runs on your computer", "Works with scans", "No account needed"]} />;
}
