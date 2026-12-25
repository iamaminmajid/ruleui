// Area: Page
// Use: Jobs or events in order, on a line that fills as the page scrolls. For the stages of one process, use Steps.
// Rule: Put the newest item first, or the oldest first, and keep to it.
// Rule: Use logos with a clear background. They are black until the line reaches them.
// Rule: To show the dates being read under the section label, pass onActiveChange and give the text to note on SectionHead.
import { TextLink, Timeline } from "ruleui";

export default function Example() {
  return (
    <Timeline
      label="Experience"
      level={2}
      items={[
        { period: "2025 – 2026", title: "Harbour", meta: "Lead engineer", description: "Built the booking system.", status: "Now", current: true, link: <TextLink href="https://example.com" external>example.com</TextLink> },
        { period: "2021 – 2025", title: "Ledger", meta: "Full-stack engineer", description: "Owned invoices from upload to export." },
      ]}
    />
  );
}
