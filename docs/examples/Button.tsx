// Area: Basics
// Use: An action, or a link that should look like one. For a link inside text, use TextLink.
// Rule: The type is "button" unless you set it. Use type="submit" to send a form.
// Rule: Give it an href to make it a link. In Next.js, also pass as={Link}.
import { Button } from "ruleui";

export default function Example() {
  return (
    <>
      <Button type="submit">Save</Button>
      <Button variant="outline" href="/pricing">See pricing</Button>
    </>
  );
}
