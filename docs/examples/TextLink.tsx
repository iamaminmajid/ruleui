// Area: Basics
// Use: A link in text or on its own line. For a link that looks like a button, use Button with an href.
// Rule: In Next.js, pass as={Link} for a same-site href.
import { TextLink } from "ruleui";

export default function Example() {
  return <p>Read the <TextLink href="/guide">guide</TextLink> or see the <TextLink href="https://example.com" external>source</TextLink>.</p>;
}
