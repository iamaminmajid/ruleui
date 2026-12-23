// Area: Basics
// Use: A word or two that marks an item, such as its state or kind. It cannot be clicked. For a clickable filter, use FilterPills.
import { Tag } from "ruleui";

export default function Example() {
  return <><Tag>beta</Tag> <Tag variant="solid">new</Tag> <Tag variant="dashed">draft</Tag></>;
}
