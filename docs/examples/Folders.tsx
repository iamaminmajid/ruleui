// Area: Page
// Use: A few links to the main parts of a site, drawn as folders. For a longer list, or one with descriptions, use RowList.
// Rule: Put only Folder inside Folders.
// Rule: Leave out the href for a part that is not ready yet.
// Rule: In Next.js, pass as={Link} on a Folder with a same-site href.
import { Folder, Folders } from "ruleui";

export default function Example() {
  return (
    <Folders label="Work">
      <Folder label="Projects" href="/projects" />
      <Folder label="Writing" href="/blog" />
      <Folder label="Art" />
    </Folders>
  );
}
