import { Button, CodeBlock, toast } from "ruleui";

/** A one-line command with a button that copies it. */
export default function Command({ code, name }: { code: string; name: string }) {
  const copy = () => navigator.clipboard.writeText(code).then(() => toast("Command copied"), () => toast("Copying was blocked. Select the text instead."));
  return (
    <div className="command">
      <CodeBlock code={code} label={name} />
      <Button variant="outline" aria-label={`Copy ${name}`} onClick={copy}>Copy</Button>
    </div>
  );
}
