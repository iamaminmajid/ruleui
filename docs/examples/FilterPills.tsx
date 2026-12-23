// Area: Basics
// Use: Filter a list by one value. To switch between panels of content, use Tabs. In a form, use RadioGroup.
import { useState } from "react";
import { FilterPills } from "ruleui";

export default function Example() {
  const [kind, setKind] = useState("all");
  return (
    <FilterPills
      label="Filter projects"
      value={kind}
      onChange={setKind}
      options={[{ value: "all", label: "All", count: 12 }, { value: "web", label: "Web", count: 7 }]}
    />
  );
}
