// Area: Data
// Use: Questions and answers, or details most people skip. When only one panel is ever needed at a time, use Tabs.
// Rule: Set level when the titles should be headings on the page.
import { Accordion } from "ruleui";

export default function Example() {
  return (
    <Accordion
      single
      items={[
        { id: "cost", title: "What does it cost?", content: "Nothing to try.", defaultOpen: true },
        { id: "data", title: "Where are my files kept?", content: "On your computer." },
      ]}
    />
  );
}
