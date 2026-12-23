// Area: Page
// Use: A titled box in a grid or beside other cards. For items in a list, use RowList.
// Rule: Set level so headings on the page follow in order.
import { Card } from "ruleui";

export default function Example() {
  return <Card index="A" title="Fast setup" boxed><p>Ready in five minutes.</p></Card>;
}
