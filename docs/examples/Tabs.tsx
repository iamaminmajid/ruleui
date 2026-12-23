// Area: Basics
// Use: Several panels in one place, one shown at a time. To filter a list, use FilterPills. If people may need two panels at once, use Accordion.
// Rule: Give every item its own id.
import { Tabs } from "ruleui";

export default function Example() {
  return (
    <Tabs
      label="Plan details"
      items={[
        { id: "features", label: "Features", content: <p>Unlimited projects.</p> },
        { id: "limits", label: "Limits", content: <p>Up to ten people.</p> },
      ]}
    />
  );
}
