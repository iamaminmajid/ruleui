// Area: Page
// Use: Words that scroll across the page for decoration. Do not put links or anything essential in it.
import { Ticker } from "ruleui";

export default function Example() {
  return <Ticker separator="·" items={["Invoices", "Lab reports", "Contracts"]} />;
}
