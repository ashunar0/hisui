import { detailPath, groups } from "../../../lib/catalog";
import { Sidebar } from "../../../lib/library/ui";
import { linkTo } from "../../../lib/theme";

export function Menu({ path }: { path: string }) {
  const item = (label: string, to: string) => (
    <Sidebar.MenuItem key={label}>
      <Sidebar.MenuButton href={linkTo(to)} current={path === to}>
        <Sidebar.MenuLabel>{label}</Sidebar.MenuLabel>
      </Sidebar.MenuButton>
    </Sidebar.MenuItem>
  );
  return (
    <Sidebar.Content size="sm">
      <Sidebar.Group>{item("コンポーネント一覧", "/")}</Sidebar.Group>
      {groups.map(({ label, names }) => (
        <Sidebar.Group key={label} label={label}>
          {names.map((name) => item(name, detailPath(name)))}
        </Sidebar.Group>
      ))}
    </Sidebar.Content>
  );
}
