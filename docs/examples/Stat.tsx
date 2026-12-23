// Area: Page
// Use: One big number with a label. For a number on a scale, use Meter.
import { Stat } from "ruleui";

export default function Example() {
  return <Stat value="95" unit="%" label="invoices read correctly" />;
}
