// Area: Data
// Use: A long list split over pages.
// Rule: Use hrefFor when each page has its own address. Use onChange when your code swaps the list.
import { useState } from "react";
import { Pagination } from "ruleui";

export default function Example() {
  const [page, setPage] = useState(1);
  return <Pagination label="Project pages" page={page} pageCount={12} onChange={setPage} />;
}
