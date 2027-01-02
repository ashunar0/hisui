import { signal } from "hono/jsx/signal";
import { SegmentGroup } from "@hisui-ui/hono";

const views = [
  { label: "一覧", value: "list" },
  { label: "カード", value: "card" },
  { label: "カレンダー", value: "calendar" },
];

const view = signal("list");

export default function Basic() {
  return (
    <SegmentGroup
      aria-label="表示"
      items={views}
      value={view}
      onChange={(event) => (view.value = (event.target as HTMLInputElement).value)}
    />
  );
}
