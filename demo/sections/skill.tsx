import { SectionHead } from "ruleui";
import Command from "../command.js";

export default function SkillSection() {
  return (
    <section className="block" id="skill">
      <SectionHead index="12" label="Skill" title={<>Let your coding tool <em>build with it.</em></>}>
        <div className="stack">
          <p className="panel-text">The skill teaches a coding tool to install Rule UI, choose components and check the page. Run this in your project folder. It works with Claude Code, Cursor, Codex and others.</p>
          <Command name="skill command" code="npx skills add iamaminmajid/ruleui" />
          <p className="panel-text">Then ask for what you want, such as “Add a contact form with Rule UI”.</p>
        </div>
      </SectionHead>
    </section>
  );
}
