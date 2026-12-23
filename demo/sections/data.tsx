import { useState } from "react";
import { Accordion, CheckList, Dialog, Label, Pagination, SectionHead, Steps, Table, Tag, UnitGrid } from "light-ui";

const ARCHIVE = [
  { year: 2025, name: "Atlas", text: "Route planning for field teams.", type: "Mobile app", hours: 420 },
  { year: 2023, name: "Beacon", text: "Status pages that update themselves.", type: "Web app", hours: 96 },
  { year: 2024, name: "Cedar", text: "Stock counts from a phone camera.", type: "AI", hours: 1180 },
  { year: null, name: "Drift", text: "A prototype that never shipped.", type: "Website", hours: 12 },
];
const NEEDS = ["Read scanned pages", "Keep the original file", "Link every value to its line", "Flag missing values", "Export to a sheet", "Search by meaning", "Run on one machine"];

export default function DataSection() {
  const [page, setPage] = useState(1);
  const [open, setOpen] = useState<(typeof ARCHIVE)[number] | null>(null);
  return (
    <>
      <section className="block" id="data">
        <SectionHead index="06" label="Data" title={<>Rows, pages <em>and squares.</em></>}>
          <div className="stack">
            <Table
              caption="Project archive" rows={ARCHIVE} rowKey={(r) => r.name} onRowClick={setOpen} opensDialog
              columns={[
                { key: "year", header: "Year", width: "80px", mono: true, sortable: true, cell: (r) => r.year ?? "—" },
                { key: "name", header: "Project", rowHeader: true, sortable: true, description: (r) => r.text },
                { key: "type", header: "Type", width: "130px" },
                { key: "hours", header: "Hours", width: "90px", align: "right", mono: true, sortable: true, cell: (r) => r.hours.toLocaleString("en") },
              ]}
            />
            <Table caption="Empty table" hideCaption rows={[]} columns={[{ key: "file", header: "File" }, { key: "size", header: "Size" }]} empty="No files yet." />
            <Pagination page={page} pageCount={12} onChange={setPage} label="Archive pages" />
            <Pagination page={2} pageCount={3} hrefFor={(n) => `#page-${n}`} label="Linked pages" />
            <div className="pair">
              <UnitGrid label="First version" note="weeks 1 to 4" variant="solid" units={NEEDS.map((description, i) => ({ id: `R${i + 1}`, description }))} />
              <UnitGrid label="Later" note="not promised" units={[
                { id: "R8", description: "Works offline", variant: "hatched" }, { id: "R9", description: "Reads handwriting" }, { id: "R10", description: "Suggests fixes to a schema, and waits for a person to accept them", variant: "dashed" },
              ]} />
            </div>
          </div>
        </SectionHead>
      </section>

      <section className="block" id="steps">
        <div className="stack">
          <SectionHead label="Steps and lists" />
          <Steps label="How a document is read" items={[
            { title: "Load", description: "The original file is stored." }, { title: "Parse", description: "Pages become text and tables." },
            { title: "Extract", description: "Values are matched to fields." }, { title: "Approve", description: "A person checks the result." },
          ]} />
          <Steps label="Order progress" current={3} items={[{ title: "Details" }, { title: "Address" }, { title: "Payment" }, { title: "Review" }]} />
          <div className="pair">
            <Steps label="Setup progress" orientation="vertical" current={2} items={[
              { title: "Create a project", description: "Done in a minute." }, { title: "Add a file", description: "PDF or image." }, { title: "Read the report" },
            ]} />
            <CheckList columns={2} items={["Runs on your machine", "Every value has a source", "Works with scans", "No account needed"]} />
          </div>
          <Accordion level={3} single items={[
            { id: "cost", lead: "01", title: "What does it cost?", content: "Nothing to try. Paid plans start when a team shares a project.", defaultOpen: true },
            { id: "data", lead: "02", title: "Where are my files kept?", meta: "privacy", content: "On your machine, unless you choose to sync them." },
            { id: "stop", lead: "03", title: "Can I stop at any time?", meta: <Tag>new</Tag>, content: "Yes. Your files stay yours, and the export has everything." },
          ]} />
        </div>
      </section>

      <Dialog open={!!open} onClose={() => setOpen(null)} title={open?.name} kicker={open?.type}>
        <Label as="p">{open?.text}</Label>
      </Dialog>
    </>
  );
}
