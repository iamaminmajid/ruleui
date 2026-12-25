import { useState } from "react";
import { Folder, Folders, PageHead, Prose, SectionHead, TextLink, Timeline } from "ruleui";

/** A drawn logo, in colour to show how the timeline treats it. */
const logo = (path: string, colour: string, width = 44) => (
  <svg viewBox={`0 0 ${width} 44`} width={width} height="44" fill={colour} aria-hidden="true"><path d={path} /></svg>
);
const site = (name: string) => <TextLink href="https://example.com" external>{name}</TextLink>;

const JOBS = [
  { period: "2026", title: "Harbour", meta: "Founding engineer", status: "Side project", current: true, link: site("harbour.example"), media: logo("M22 4 40 40H4z", "#2f5bea"), description: "Bookings, payments and staff rotas for small marinas. Built with one other person, from the first sketch to the first paying customer." },
  { period: "2025 – 2026", title: "Signal", meta: "Senior full-stack engineer", link: site("signal.example"), media: logo("M4 4h16a18 18 0 0 1 0 36H4z", "#111"), description: "Search across support tickets, with cited answers. Joined as the sixth person and owned the parts customers see." },
  { period: "2023 – 2025", title: "Atlas", meta: "Lead developer", link: site("atlas.example"), media: logo("M22 4a18 18 0 1 0 .1 0zm0 9a9 9 0 1 1-.1 0z", "#1f8a5b"), description: "Route planning for field teams, from the system design to the app on the phone." },
  { period: "2015 – 2023", title: "Cedar Studio", meta: "Co-founder", link: site("cedar.example"), media: logo("M4 14h100v16H4z", "#c2491d", 108), description: "A software studio that built its own products and client platforms, on the web and on phones." },
];

export default function SiteSection() {
  const [reading, setReading] = useState(-1);
  return (
    <>
      <section className="block" id="site">
        <SectionHead index="11" label="Site pieces" title={<>Folders, history <em>and long reads.</em></>}>
          <Folders label="Work">
            <Folder label="Agent skills" href="#skill" />
            <Folder label="Projects" href="#lists" />
            <Folder label="UI library" href="#top" />
            <Folder label="Art" />
          </Folders>
        </SectionHead>
      </section>
      <section className="block" id="experience">
        <SectionHead label="Experience" note={JOBS[reading]?.period ?? "2015 – 2026"}>
          <Timeline label="Experience" items={JOBS} onActiveChange={setReading} />
        </SectionHead>
      </section>
      <section className="block stack">
        <PageHead level={2} kicker="Writing" title="Blog" lead="Notes on systems, products, and the work behind them." />
      </section>
      <section className="block stack">
        <PageHead article level={2} kicker={<><a href="#site">Blog</a> · 12 Dec 2026</>} title="What a page needs, and what it can do without" lead="A short article, to show the reading style." />
        <Prose>
          <p>A page earns its length one line at a time. If a sentence can go without anyone missing it, <a href="#site">let it go</a>.</p>
          <h3>Three questions</h3>
          <ul>
            <li>Who is reading this, and what do they already know?</li>
            <li>What should they do when they reach the end?</li>
            <li>Which word is doing no work?</li>
          </ul>
          <blockquote><p>Say the thing, then stop.</p></blockquote>
          <p>The same goes for code. <code>npm run build</code> should be all a new person has to type.</p>
        </Prose>
      </section>
    </>
  );
}
