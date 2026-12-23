// Area: Data
// Use: Several values for each item, to compare or sort. For a title and a line of text per item, use RowList.
// Rule: Set rowKey when rows can be added, removed or sorted.
// Rule: Give a sortable column a sortValue when its key is not a field of the row.
import { Table } from "ruleui";

const files = [{ name: "Invoice 14", pages: 3 }, { name: "Contract", pages: 12 }];

export default function Example() {
  return (
    <Table
      caption="Files"
      rows={files}
      rowKey={(file) => file.name}
      defaultSort={{ key: "pages", direction: "descending" }}
      columns={[
        { key: "name", header: "File", rowHeader: true, sortable: true },
        { key: "pages", header: "Pages", align: "right", mono: true, sortable: true },
      ]}
    />
  );
}
