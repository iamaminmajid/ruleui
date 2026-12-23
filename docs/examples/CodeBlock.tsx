// Area: Basics
// Use: Code or a config file to read. For commands that type themselves, use Terminal.
// Rule: It does not colour the code.
import { CodeBlock } from "ruleui";

export default function Example() {
  return <CodeBlock title="config.json" note="example" code={'{\n  "port": 3000\n}'} />;
}
