// Area: Page
// Use: Show how a command line tool works, with commands that type themselves. For code to read or copy, use CodeBlock.
import { Terminal } from "ruleui";

export default function Example() {
  return <Terminal title="~/docs" commands={[{ command: "ingest ./docs", output: "128 files stored" }, { command: "report" }]} />;
}
