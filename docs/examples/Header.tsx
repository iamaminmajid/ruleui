// Area: Basics
// Use: The site name and main links at the top of every page.
// Rule: Set current on the link of the page being shown.
// Rule: In Next.js, pass linkAs={Link}.
import { Button, Header } from "ruleui";

export default function Example() {
  return (
    <Header
      brand="Acme"
      brandHref="/"
      links={[{ label: "Work", href: "/work", current: true }, { label: "GitHub", href: "https://github.com", external: true }]}
    >
      <Button href="/contact">Contact</Button>
    </Header>
  );
}
