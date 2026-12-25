// Area: Page
// Use: The title at the top of a page, with a line above and a sentence below. For sections further down, use SectionHead.
// Rule: Use it once per page. Its title is the h1.
// Rule: Set article above a Prose, so both share one column.
import { PageHead } from "ruleui";

export default function Example() {
  return <PageHead kicker="Writing" title="Blog" lead="Notes on systems, products, and the work behind them." />;
}
