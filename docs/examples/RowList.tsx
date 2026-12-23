// Area: Basics
// Use: A list of projects, posts or files, one Row for each. To compare several values per item, use Table.
// Rule: Put only Row inside RowList.
// Rule: Give a Row an href or an onClick, not both. Leave both out for plain text.
// Rule: In Next.js, pass as={Link} on a Row with a same-site href.
import { Row, RowList, Tag } from "ruleui";

export default function Example() {
  return (
    <RowList>
      <Row lead="01" title="Ledger" description="Reads invoices." tags={<Tag>new</Tag>} meta="2026" href="/work/ledger" />
      <Row lead="02" title="Harbour" description="Bookings and rotas." meta="2025" href="/work/harbour" />
    </RowList>
  );
}
