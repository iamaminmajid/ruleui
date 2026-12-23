// Area: Overlays and feedback
// Use: How far a running task has got. For a score, use Meter. When there is no room for a bar, use Spinner.
// Rule: Leave value out while the length is unknown.
import { ProgressBar } from "ruleui";

export default function Example() {
  return <ProgressBar label="Uploading" value={3} max={8} valueText="3 of 8 files" />;
}
