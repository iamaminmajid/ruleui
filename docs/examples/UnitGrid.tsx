// Area: Data
// Use: Show how many items there are, one square each, with details on hover. For values to compare, use Table.
// Rule: Keep each id to four characters or fewer.
import { UnitGrid } from "ruleui";

export default function Example() {
  return (
    <UnitGrid
      label="First version"
      note="weeks 1 to 4"
      variant="solid"
      units={[{ id: "R1", description: "Read scanned pages" }, { id: "R2", description: "Flag missing values", variant: "hatched" }]}
    />
  );
}
