import { useState } from "react";
import { Button, Checkbox, Field, FileInput, NumberInput, RadioGroup, Range, SectionHead, Select, TextArea, TextInput } from "light-ui";

export default function Forms() {
  const [email, setEmail] = useState("amin@");
  const [seats, setSeats] = useState("2");
  const [sent, setSent] = useState("");
  const wrong = !/^\S+@\S+\.\S+$/.test(email);
  return (
    <section className="block" id="forms">
      <SectionHead index="07" label="Forms" title={<>Boxes for <em>words and files.</em></>}>
        <form
          className="stack"
          onSubmit={(e) => {
            e.preventDefault();
            setSent([...new FormData(e.currentTarget)].map(([k, v]) => `${k}=${typeof v === "string" ? v : v.name}`).join("&"));
          }}
          onReset={() => setSent("")}
        >
          <div className="pair">
            <Field label="Name" required><TextInput name="name" autoComplete="name" /></Field>
            <Field label="Email" error={wrong && "Add the part after the @, such as example.com."}>
              <TextInput type="email" name="email" value={email} onChange={(e) => setEmail(e.target.value)} />
            </Field>
            <Field label="Website" hint="Without the https part."><TextInput name="site" before="https://" placeholder="example.com" /></Field>
            <Field label="Pack"><Select name="pack" placeholder="Choose a pack" options={["Invoices", "Lab reports", { value: "own", label: "Your domain" }]} /></Field>
            <Field label="Seats"><NumberInput name="seats" min={1} max={4} value={seats} onChange={(e) => setSeats(e.target.value)} unit="people" /></Field>
            <Field label="Plan" disabled><TextInput name="plan" defaultValue="Free" /></Field>
          </div>
          <div className="pair">
            <Field group label="Delivery" required error="Pick one."><RadioGroup name="delivery" options={[{ value: "mail", label: "Mail" }, { value: "link", label: "Link" }]} /></Field>
            <Field group label="Budget" hint="In euros."><Range name="budget" defaultValue={[20, 60]} /></Field>
            <Field label="Discount"><Range name="discount" defaultValue={10} /></Field>
            <Field label="Terms" error="Accept these first."><Checkbox name="terms" /></Field>
          </div>
          <Field label="Message" hint="A few lines are enough."><TextArea name="message" /></Field>
          <Field label="Contract"><FileInput name="contract" accept=".pdf,image/*" /></Field>
          <div className="line"><Button type="submit">Send</Button><Button type="reset" variant="outline">Clear form</Button></div>
          <output className="panel-text" data-testid="sent">{sent}</output>
        </form>
      </SectionHead>
    </section>
  );
}
