import { Sidebar } from "@hisui-ui/react";

const groups = [
  { label: "販売", pages: ["見積書", "請求書", "入金"] },
  { label: "購買", pages: ["発注書", "経費", "支払"] },
];

export default function Size() {
  return (
    <Sidebar.Content size="sm" aria-label="業務のメニュー">
      {groups.map(({ label, pages }) => (
        <Sidebar.Group key={label} label={label}>
          {pages.map((page) => (
            <Sidebar.MenuItem key={page}>
              <Sidebar.MenuButton href={`#${page}`} current={page === "請求書"}>
                <Sidebar.MenuLabel>{page}</Sidebar.MenuLabel>
              </Sidebar.MenuButton>
            </Sidebar.MenuItem>
          ))}
        </Sidebar.Group>
      ))}
    </Sidebar.Content>
  );
}
