// Area: Overlays and feedback
// Use: A short wait, on its own or inside a Button. When you know how far the task is, use ProgressBar.
import { Button, Spinner } from "ruleui";

export default function Example() {
  return <Button disabled><Spinner label="Saving" /></Button>;
}
