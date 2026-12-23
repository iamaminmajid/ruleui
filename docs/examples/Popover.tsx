// Area: Overlays and feedback
// Use: A small panel with content or controls beside its button. For a list of actions, use Menu. For a short hint, use Tooltip.
// Rule: The trigger must render a button, such as Button without an href.
import { Button, Popover } from "ruleui";

export default function Example() {
  return (
    <Popover label="Share" trigger={<Button>Share</Button>}>
      {(close) => (
        <>
          <p>Anyone with the link can read this page.</p>
          <Button onClick={close}>Done</Button>
        </>
      )}
    </Popover>
  );
}
