// Area: Basics
// Use: A picture, chart or drawing with a caption.
// Rule: The caption does not replace the alt text of an image.
import { Figure } from "ruleui";

export default function Example() {
  return (
    <Figure framed number={1} caption="orders per week">
      <svg viewBox="0 0 120 40" role="img" aria-label="Orders rise from 10 to 35 a week" fill="none" stroke="currentColor">
        <path d="M4 34 40 26 76 18 116 5" />
      </svg>
    </Figure>
  );
}
