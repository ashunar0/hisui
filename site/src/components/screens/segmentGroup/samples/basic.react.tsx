import { useState } from "react";
import { SegmentGroup } from "@hisui-ui/react";

const views = [
  { label: "一覧", value: "list" },
  { label: "カード", value: "card" },
  { label: "カレンダー", value: "calendar" },
];

export default function Basic() {
  const [view, setView] = useState("list");

  return (
    <SegmentGroup
      aria-label="表示"
      items={views}
      value={view}
      onChange={(event) => setView(event.target.value)}
    />
  );
}
