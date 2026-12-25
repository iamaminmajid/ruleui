import { Card, Label, OutlineText, Rail, SectionHead, Stat, Terminal, Ticker } from "ruleui";
import "./page.css";

export default function PageDemo() {
  return (
    <>
      <Rail expanded brand="rule ui" brandHref="#top" sections={[
        { id: "actions", label: "Actions" }, { id: "lists", label: "Lists" }, { id: "tabs", label: "Tabs" },
        { id: "figures", label: "Figures and code" }, { id: "choices", label: "Choices" }, { id: "data", label: "Data" },
        { id: "forms", label: "Forms" }, { id: "overlays", label: "Overlays" }, { id: "page", label: "Page" }, { id: "pickers", label: "Pickers" }, { id: "site", label: "Site pieces" }, { id: "skill", label: "Skill" },
      ]} />
      <section className="block" id="page">
        <SectionHead index="09" label="Page" title={<>Big words <OutlineText>and numbers.</OutlineText></>} />
      </section>
      <Ticker className="bleed" window tilted windowLabel="ONE CORE" windowNote="any domain plugs in" items={["Invoices", "Lab reports", "Contracts", "Your domain"]} />
      <Ticker items={["Paper", "Ink", "No colour", "No dependencies"]} separator="·" />
      <section className="block stack">
        <div className="pair">
          <Card index="A" title="Accuracy targets">
            <div className="stack">
              <Stat value="95" unit="%" label="invoices" />
              <Stat value="90" unit="%" label="lab reports" />
            </div>
          </Card>
          <Card index="B" title="A boxed card" boxed><p className="panel-text">Any content fits here: a chart, a list or a few sentences.</p></Card>
        </div>
        <Terminal title="~/docs" note="sample" commands={[
          { command: "ingest ./docs --pack invoices", output: "parsed 128 · extracted 128 · stored" },
          { command: "eval ./labeled", output: "accuracy written to report" },
          { command: "report", output: "0 fields got worse since last run" },
        ]} />
        <div><Label as="p" quiet>Hover the word</Label><p className="wordmark"><OutlineText heavy fillOnHover>rule ui</OutlineText></p></div>
      </section>
    </>
  );
}
