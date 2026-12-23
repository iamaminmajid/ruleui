// Area: Page
// Use: Hollow letters for part of a very large heading. Do not use it for body text.
// Rule: Use it directly on the page background, because the letters are filled with that colour.
import { OutlineText } from "ruleui";

export default function Example() {
  return <h1 style={{ fontSize: 72 }}>Big words <OutlineText>and numbers</OutlineText></h1>;
}
