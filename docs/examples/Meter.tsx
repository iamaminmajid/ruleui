// Area: Overlays and feedback
// Use: A score or level on a fixed scale, with an optional tick to compare with. For a running task, use ProgressBar.
import { Meter } from "ruleui";

export default function Example() {
  return <Meter label="Accuracy" value={0.97} max={1} compare={0.94} compareLabel="last run" note="▲ 0.03" format={(n) => n.toFixed(2)} />;
}
