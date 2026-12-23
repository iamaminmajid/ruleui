// Area: Overlays and feedback
// Use: Holds the place of text or a picture while it loads.
// Rule: Put aria-busy on the area that is loading, because screen readers skip the Skeleton itself.
import { Skeleton } from "ruleui";

export default function Example() {
  return <section aria-label="Latest report" aria-busy="true"><Skeleton lines={4} /></section>;
}
