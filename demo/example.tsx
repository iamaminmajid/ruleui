// Shows one example from docs/examples, for the tests: /example.html?name=Button
import { StrictMode, type ComponentType } from "react";
import { createRoot } from "react-dom/client";
import "ruleui/styles.css";

const examples = import.meta.glob<{ default: ComponentType }>("../docs/examples/*.tsx");
const name = new URLSearchParams(location.search).get("name");
const { default: Example } = await examples[`../docs/examples/${name}.tsx`]();
createRoot(document.getElementById("root")!).render(<StrictMode><Example /></StrictMode>);
