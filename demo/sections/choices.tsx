import { useState } from "react";
import { Button, Checkbox, Label, RadioGroup, Range, SectionHead, Switch } from "light-ui";

const FIELDS = ["Supplier", "Total", "Due date"];

export default function Choices() {
  const [picked, setPicked] = useState(["Supplier"]);
  const [plan, setPlan] = useState("review");
  const [years, setYears] = useState<[number, number]>([2019, 2024]);
  const toggle = (f: string) => setPicked((p) => (p.includes(f) ? p.filter((x) => x !== f) : [...p, f]));

  return (
    <section className="block" id="choices">
      <SectionHead index="05" label="Choices" title={<>Tick, pick, <em>switch and drag.</em></>}>
        <form className="stack" aria-label="Choices" onSubmit={(e) => e.preventDefault()}>
          <div className="pair">
            <div>
              <Label as="p" quiet>Checkbox</Label>
              <Checkbox
                label="All fields" checked={picked.length === FIELDS.length} indeterminate={picked.length > 0 && picked.length < FIELDS.length}
                onChange={(e) => setPicked(e.currentTarget.checked ? FIELDS : [])}
              />
              {FIELDS.map((f) => <Checkbox key={f} label={f} checked={picked.includes(f)} onChange={() => toggle(f)} />)}
              <Checkbox name="terms" label="Accept the terms" description="Needed before the first import." aria-invalid />
              <Checkbox label="Locked" defaultChecked disabled />
            </div>
            <div>
              <Label as="p" quiet>Switch</Label>
              <Switch name="cite" label="Cite every answer" defaultChecked />
              <Switch name="email" label="Email me" description="Once a day, when something changed." />
              <Switch label="Not on this plan" disabled />
              <Switch label="Always on" defaultChecked disabled />
            </div>
          </div>
          <div className="pair">
            <div>
              <Label as="p" quiet>RadioGroup</Label>
              <RadioGroup
                label="Approval" value={plan} onChange={setPlan}
                options={[
                  { value: "auto", label: "Send on its own" },
                  { value: "review", label: "Ask a person first", description: "They approve with one click." },
                  { value: "off", label: "Only draft" },
                  { value: "team", label: "Whole team", disabled: true },
                ]}
              />
            </div>
            <div>
              <Label as="p" quiet>Range</Label>
              <Range label="Confidence" name="confidence" defaultValue={80} format={(n) => `${n}%`} />
              <Range label="Years" name="years" min={2015} max={2026} value={years} onChange={setYears} handleLabels={["From", "To"]} />
              <Range label="Fixed" defaultValue={30} disabled />
            </div>
          </div>
          <div>
            <Label as="p" quiet>RadioGroup, horizontal</Label>
            <RadioGroup label="Stage" name="stage" orientation="horizontal" defaultValue="parse" options={["load", "parse", "extract", "index"].map((value) => ({ value }))} />
          </div>
          <div className="line"><Button type="reset" variant="outline">Reset choices</Button></div>
        </form>
      </SectionHead>
    </section>
  );
}
