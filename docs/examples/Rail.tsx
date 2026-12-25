// Area: Page
// Use: Section links and scroll progress down the left side of a long page. It is hidden on phones.
// Rule: Each id must match the id of a section on the page.
// Rule: Set expanded to keep the section names in view. Without it they show on hover and focus.
// Rule: Add padding-left: var(--rui-rail-width) to the body.
import { Rail } from "ruleui";

export default function Example() {
  return (
    <>
      <Rail brand="Acme" sections={[{ id: "work", label: "Work" }, { id: "contact", label: "Contact" }]} />
      <section id="work">Work</section>
      <section id="contact">Contact</section>
    </>
  );
}
