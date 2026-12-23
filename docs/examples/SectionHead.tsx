// Area: Basics
// Use: The start of each page section: number and label on the left, a large statement or content on the right.
// Rule: Wrap part of the title in <em> to grey it.
// Rule: Set level so headings on the page follow in order.
import { SectionHead } from "ruleui";

export default function Example() {
  return (
    <SectionHead index="01" label="Work" title={<>Tools people <em>use every day.</em></>}>
      <p>Four projects from the last two years.</p>
    </SectionHead>
  );
}
