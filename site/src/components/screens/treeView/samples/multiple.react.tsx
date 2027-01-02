import { Icon, TreeView } from "@hisui-ui/react";
import { File, Folder } from "lucide-react";

const folder = (
  <Icon>
    <Folder />
  </Icon>
);
const file = (
  <Icon>
    <File />
  </Icon>
);

const files = [
  {
    label: "2026年12月",
    value: "2026-12",
    icon: folder,
    children: [
      { label: "請求書.pdf", value: "invoice", icon: file },
      { label: "領収書.pdf", value: "receipt", icon: file },
    ],
  },
];

export default function Multiple() {
  return (
    <TreeView
      aria-label="書類"
      items={files}
      selectionMode="multiple"
      defaultExpandedValue={["2026-12"]}
      defaultSelectedValue={["invoice", "receipt"]}
    />
  );
}
