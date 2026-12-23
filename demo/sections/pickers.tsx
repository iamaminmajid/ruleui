import { useState } from "react";
import { Button, Combobox, DatePicker, Drawer, Field, SectionHead } from "light-ui";

const COUNTRIES = ["Austria", "Belgium", "Denmark", "Estonia", "Finland", "France", "Germany", "Greece", "Ireland", "Italy", "Latvia", "Netherlands", "Norway", "Poland", "Portugal", "Spain", "Sweden"]
  .map((label) => ({ value: label.toLowerCase(), label, disabled: label === "Norway", meta: label === "Norway" ? "soon" : undefined }));

export default function Pickers() {
  const [open, setOpen] = useState(false);
  const [sent, setSent] = useState("");
  return (
    <section className="block" id="pickers">
      <SectionHead index="10" label="Pickers" title={<>Search it, date it, <em>slide it in.</em></>}>
        <form
          className="stack"
          onSubmit={(e) => { e.preventDefault(); setSent([...new FormData(e.currentTarget)].map(([k, v]) => `${k}=${v}`).join("&")); }}
        >
          <div className="pair">
            <Field label="Country" hint="Type a few letters."><Combobox name="country" options={COUNTRIES} /></Field>
            <Field label="Start date" hint="In 2026, from March on."><DatePicker name="start" defaultValue="2026-03-31" min="2026-03-05" max="2026-12-31" locale="en-GB" /></Field>
          </div>
          <div className="line">
            <Button type="submit">Save</Button>
            <Button type="reset" variant="outline">Reset</Button>
            <Button variant="outline" onClick={() => setOpen(true)}>Open drawer</Button>
          </div>
          <output className="panel-text" data-testid="picked">{sent}</output>
        </form>
      </SectionHead>
      <Drawer open={open} onClose={() => setOpen(false)} title="Filters" kicker="Drawer">
        <Field label="Region"><Combobox options={COUNTRIES} defaultValue="germany" /></Field>
      </Drawer>
    </section>
  );
}
