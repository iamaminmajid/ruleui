import { StrictMode, type ComponentType, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  Button, CodeBlock, Cursor, Dialog, Figure, FilterPills, Footer, Header, Label, Row, RowList, SectionHead, Tabs, Tag, TextLink,
} from "ruleui";
import Command from "./command.js";
import "ruleui/styles.css";
import "./demo.css";

const LOOKS = [{ value: "paper", label: "Paper" }, { value: "ink", label: "Ink" }];
const PROJECTS = [
  { name: "Ledger", kind: "AI", meta: "2026", text: "Reads invoices and links every field to its source line." },
  { name: "Harbour", kind: "Web app", meta: "2025", text: "Bookings, payments and staff rotas in one place." },
  { name: "Signal", kind: "AI", meta: "2024", text: "Search across support tickets, with cited answers." },
];

function GitHubLogo() {
  return (
    <svg className="logo" viewBox="0 0 16 16" role="img" aria-label="GitHub" fill="currentColor">
      <path d="M6.766 11.328c-2.063-.25-3.516-1.734-3.516-3.656 0-.781.281-1.625.75-2.188-.203-.515-.172-1.609.063-2.062.625-.078 1.468.25 1.968.703.594-.187 1.219-.281 1.985-.281.765 0 1.39.094 1.953.265.484-.437 1.344-.765 1.969-.687.218.422.25 1.515.046 2.047.5.593.766 1.39.766 2.203 0 1.922-1.453 3.375-3.547 3.64.531.344.89 1.094.89 1.954v1.625c0 .468.391.734.86.547C13.781 14.359 16 11.53 16 8.03 16 3.61 12.406 0 7.984 0 3.563 0 0 3.61 0 8.031a7.88 7.88 0 0 0 5.172 7.422c.422.156.828-.125.828-.547v-1.25c-.219.094-.5.156-.75.156-1.031 0-1.64-.562-2.078-1.609-.172-.422-.36-.672-.719-.719-.187-.015-.25-.093-.25-.187 0-.188.313-.328.625-.328.453 0 .844.281 1.25.86.313.452.64.655 1.031.655s.641-.14 1-.5c.266-.265.47-.5.657-.656" />
    </svg>
  );
}

function Picture() {
  return (
    <svg viewBox="0 0 320 180" role="img" aria-label="A page with one line highlighted" fill="none" stroke="currentColor">
      <path d="M100 20h92l28 28v112H100z" /><path d="M192 20v28h28" />
      <path d="M116 66h70M116 82h88M116 130h60M116 146h80" opacity=".35" />
      <rect x="112" y="96" width="96" height="18" fill="currentColor" />
    </svg>
  );
}

// Every file in demo/sections is one demo section. The file name sets the order.
const SECTIONS = Object.entries(import.meta.glob<{ default: ComponentType }>("./sections/*.tsx", { eager: true }));

function App() {
  const [look, setLook] = useState(() => new URLSearchParams(location.search).get("look") === "ink" ? "ink" : "paper");
  const [kind, setKind] = useState("All");
  const [open, setOpen] = useState<(typeof PROJECTS)[number] | null>(null);
  useEffect(() => { document.documentElement.dataset.rui = look; }, [look]);

  const shown = PROJECTS.filter((p) => kind === "All" || p.kind === kind);
  const count = (k: string) => PROJECTS.filter((p) => p.kind === k).length;

  return (
    <div className="wrap">
      <Cursor />
      <Header
        brand="Rule UI" brandHref="#top"
        links={[{ label: "Overview", href: "#top", current: true }, { label: "Actions", href: "#actions" }, { label: "Lists", href: "#lists" }, { label: "Tabs", href: "#tabs" }, { label: <GitHubLogo />, href: "https://github.com/iamaminmajid/ruleui", external: true }]}
      />
      <main>
        <section className="hero" id="top">
          <Label as="p" quiet>48 components, two looks</Label>
          <h1>Rule UI.</h1>
          <p className="lead">A small black and white React library. Switch the look to compare.</p>
          <p className="start">Get started quickly. One command adds the library and the skill for your coding tool.</p>
          <Command name="install command" code="npm install ruleui && npx skills add iamaminmajid/ruleui" />
          <FilterPills label="Look" options={LOOKS} value={look} onChange={setLook} />
        </section>

        <section className="block" id="actions">
          <SectionHead index="01" label="Actions" title={<>Buttons, links <em>and tags.</em></>}>
            <div className="stack">
              <div className="line">
                <Button>Get started</Button>
                <Button variant="outline" href="#tabs">How it works</Button>
                <Button variant="dashed">Draft</Button>
                <Button disabled>Coming soon</Button>
              </div>
              <div className="line">
                <TextLink href="#lists">Selected work</TextLink>
                <TextLink href="https://example.com" external>Example</TextLink>
              </div>
              <div className="line"><Tag>pinned</Tag><Tag variant="solid">new</Tag><Tag variant="dashed">sample</Tag></div>
            </div>
          </SectionHead>
        </section>

        <section className="block" id="lists">
          <SectionHead index="02" label="Lists">
            <div className="stack">
              <FilterPills
                label="Filter projects" value={kind} onChange={setKind}
                options={[{ value: "All", count: PROJECTS.length }, { value: "AI", count: count("AI") }, { value: "Web app", count: count("Web app") }]}
              />
              <RowList>
                {shown.map((p, i) => (
                  <Row key={p.name} lead={String(i + 1).padStart(2, "0")} title={p.name} description={p.text} meta={p.meta}
                    tags={p.name === "Ledger" && <Tag>pinned</Tag>} onClick={() => setOpen(p)} opensDialog />
                ))}
              </RowList>
              <RowList>
                <Row lead="12 Dec" title="A row that is a link" href="https://example.com" external />
                <Row lead="02 Dec" title="A row that is only text" description="No hover, no arrow." />
              </RowList>
            </div>
          </SectionHead>
        </section>

        <section className="block stack" id="tabs">
          <SectionHead index="03" label="Tabs" title={<>Pick one, <em>read the rest.</em></>} />
          <Tabs label="Workflows" items={[
            { id: "ask", label: "Ask", content: <p className="panel-text">A guest writes in and asks for a refund.</p> },
            { id: "check", label: "Check", content: <p className="panel-text">The booking and the refund rules are looked up.</p> },
            { id: "approve", label: "Approve", meta: <Tag>Start here</Tag>, content: <p className="panel-text">A person approves with one click.</p> },
          ]} />
          <Tabs label="Domain packs" orientation="vertical" items={["Invoices", "Lab reports", "Your domain"].map((name, i) => ({
            id: name, label: name, lead: `0${i + 1}`, meta: ["12 fields", "tables", "yours"][i],
            content: <CodeBlock raised title={`${name.toLowerCase().replace(" ", "_")}/schema.py`} note="sketch" code={`class ${name.replace(" ", "")}(Pack):\n    id: str\n    total: Decimal\n    issued: date`} />,
          }))} />
        </section>

        <section className="block" id="figures">
          <SectionHead index="04" label="Figures and code">
            <div className="stack">
              <div className="pair">
                <Figure framed number={1} caption="framed"><Picture /></Figure>
                <Figure number={2} caption="open, with a line above the caption."><Picture /></Figure>
              </div>
              <CodeBlock code={'import { Button } from "ruleui";\nimport "ruleui/styles.css";'} />
            </div>
          </SectionHead>
        </section>
        {SECTIONS.map(([file, { default: Section }]) => <Section key={file} />)}
      </main>
      <Footer className="end"><span>Rule UI, made by <a href="https://aminmajid.com" target="_blank" rel="noopener noreferrer">Amin Majid</a></span><a href="#top">↑ back to top</a></Footer>

      <Dialog open={!!open} onClose={() => setOpen(null)} title={open?.name} kicker={open && `${open.kind} · ${open.meta}`}>
        <p className="panel-text">{open?.text}</p>
        <p><TextLink href="https://example.com" external>Visit</TextLink></p>
      </Dialog>
    </div>
  );
}

createRoot(document.getElementById("root")!).render(<StrictMode><App /></StrictMode>);
