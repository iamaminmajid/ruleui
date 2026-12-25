// Area: Page
// Use: The text of an article, a changelog or any rendered Markdown.
// Rule: Put plain HTML tags or Markdown output inside, not library components.
// Rule: Start headings at h2. The title goes in a PageHead with article set.
// Rule: Load Source Serif 4, or set --rui-font-serif.
import { Prose } from "ruleui";

export default function Example() {
  return (
    <Prose>
      <p>Most of the work is <a href="/notes">reading</a>, not writing.</p>
      <h2>Start small</h2>
      <ul>
        <li>One page</li>
        <li>One idea</li>
      </ul>
      <blockquote><p>Leave out what nobody needs.</p></blockquote>
    </Prose>
  );
}
