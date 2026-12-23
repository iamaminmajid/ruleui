import { useEffect, useState } from "react";
import {
  Alert, Button, Dialog, Label, Menu, Meter, Popover, ProgressBar, SectionHead, Skeleton, Spinner, toast, Toaster, Tooltip,
} from "light-ui";

export default function Overlays() {
  const [sent, setSent] = useState(20);
  const [sending, setSending] = useState(false);
  const [renaming, setRenaming] = useState(false);

  useEffect(() => {
    if (!sending) return;
    if (sent >= 100) {
      setSending(false);
      toast("Upload finished");
      return;
    }
    const timer = setTimeout(() => setSent((n) => Math.min(n + 10, 100)), 200);
    return () => clearTimeout(timer);
  }, [sending, sent]);

  return (
    <>
      <section className="block" id="overlays">
        <SectionHead index="08" label="Popovers and menus" title={<>Open, pick, <em>carry on.</em></>}>
          <div className="stack">
            <div className="line">
              <Popover label="Share" trigger={<Button>Share</Button>}>
                {(close) => (
                  <>
                    <Label as="p" quiet>Share</Label>
                    <p>Anyone with the link can read this page.</p>
                    <Button onClick={() => { close(); toast("Link copied"); }}>Copy link</Button>
                  </>
                )}
              </Popover>
              <Menu
                label="File actions"
                trigger={<Button variant="outline">Actions</Button>}
                items={[
                  { id: "rename", label: "Rename", meta: "R", onSelect: () => setRenaming(true) },
                  { id: "duplicate", label: "Duplicate", meta: "D", onSelect: () => toast("Duplicated", { action: { label: "Undo", onClick: () => toast("Undone") } }) },
                  { id: "source", label: "View source", href: "#overlays" },
                  { id: "delete", label: "Delete", disabled: true },
                ]}
              />
              <Tooltip content="Runs all 19 checks. Takes about a minute."><Button variant="dashed">Run checks</Button></Tooltip>
              <Button variant="outline" onClick={() => toast("Saved")}>Show a toast</Button>
            </div>
          </div>
        </SectionHead>
      </section>

      <section className="block" id="feedback">
        <SectionHead label="Progress and messages">
          <div className="stack">
            <div className="pair">
              <div className="stack">
                <ProgressBar label="Uploading" value={sent} />
                <ProgressBar label="Reading pages" />
                <div className="line">
                  <Button variant="outline" onClick={() => { setSent(0); setSending(true); }}>Upload again</Button>
                  <Spinner label="Working" />
                  <Button disabled><Spinner label="Saving" /></Button>
                </div>
              </div>
              <div className="stack">
                <Meter label="total" value={0.97} max={1} compare={0.94} compareLabel="last run" note="▲ 0.03" format={(n) => n.toFixed(2)} />
                <Meter label="due_date" value={0.81} max={1} compare={0.9} compareLabel="last run" note="▼ worse" worse format={(n) => n.toFixed(2)} />
                <Skeleton />
              </div>
            </div>
            <Alert title="Read-only until Monday">You can still download files.</Alert>
            <Alert tone="error" title="The invoice was not saved">The total does not match the lines. Check line 3.</Alert>
          </div>
        </SectionHead>
      </section>

      <Dialog open={renaming} onClose={() => setRenaming(false)} title="Rename">
        <div className="line">
          <Popover label="Naming help" trigger={<Button variant="outline">Naming help</Button>}>Use the supplier and the date.</Popover>
          <Tooltip content="Keeps the old name"><Button variant="dashed" onClick={() => toast("Name kept")}>Keep</Button></Tooltip>
        </div>
      </Dialog>
      <Toaster />
    </>
  );
}
