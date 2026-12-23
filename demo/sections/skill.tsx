import { Button, CodeBlock, SectionHead, Tabs, toast } from "ruleui";

const install = (folder: string) => `npm install ruleui
mkdir -p ${folder}
cp -R node_modules/ruleui/skills/ruleui ${folder}/`;

const TOOLS = [
  { id: "claude", label: "Claude Code", folder: ".claude/skills" },
  { id: "agents", label: "Cursor and Codex", folder: ".agents/skills" },
];

export default function SkillSection() {
  return (
    <section className="block" id="skill">
      <SectionHead index="11" label="Skill" title={<>Let your coding tool <em>build with it.</em></>}>
        <div className="stack">
          <p className="panel-text">The skill teaches a coding tool to install Rule UI, choose components and check the page. Run these in your project folder.</p>
          <Tabs label="Coding tool" items={TOOLS.map(({ id, label, folder }) => ({
            id, label,
            content: (
              <div className="stack">
                <CodeBlock title="terminal" code={install(folder)} />
                <div className="line">
                  <Button variant="outline" onClick={() => navigator.clipboard.writeText(install(folder)).then(() => toast("Commands copied"), () => toast("Copying was blocked. Select the text instead."))}>Copy commands</Button>
                </div>
              </div>
            ),
          }))} />
          <p className="panel-text">Then ask for what you want, such as “Add a contact form with Rule UI”.</p>
        </div>
      </SectionHead>
    </section>
  );
}
