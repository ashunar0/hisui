import { useState } from "react";
import { TreeView } from "@hisui-ui/react";

const accounts = [
  {
    label: "経費",
    value: "expense",
    children: [
      { label: "旅費交通費", value: "travel" },
      { label: "消耗品費", value: "supplies" },
    ],
  },
  { label: "売上", value: "sales", children: [{ label: "保守費用", value: "maintenance" }] },
  { label: "廃止した科目", value: "old", disabled: true },
];

export default function Basic() {
  const [selected, setSelected] = useState(["travel"]);

  return (
    <TreeView
      aria-label="勘定科目"
      items={accounts}
      defaultExpandedValue={["expense"]}
      selectedValue={selected}
      onSelectionChange={(details) => setSelected(details.selectedValue)}
    />
  );
}
