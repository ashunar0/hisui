import { detailPath, groups, toSlug } from "../../../lib/catalog";
import { Sidebar } from "../../../lib/library/ui";
import { hash, linkTo } from "../../../lib/theme";

type Props = { path: string; onMove?: () => void };

/** 詳細ページがあるコンポーネントは詳細ページへ、ほかは一覧の中の位置へ移動する */
export function Menu({ path, onMove }: Props) {
  const item = (label: string, to: string, id = "") => (
    <Sidebar.MenuItem key={label}>
      <Sidebar.MenuButton
        href={linkTo(to, id)}
        current={path === to && hash.value === id}
        onClick={onMove}
      >
        <Sidebar.MenuLabel>{label}</Sidebar.MenuLabel>
      </Sidebar.MenuButton>
    </Sidebar.MenuItem>
  );
  return (
    <Sidebar.Content size="sm">
      <Sidebar.Group>{item("コンポーネント一覧", "/")}</Sidebar.Group>
      {groups.map(({ label, names, reactOnly }) => (
        <Sidebar.Group key={label} label={label}>
          {[...names, ...reactOnly].map((name) => {
            const detail = detailPath(name);
            return detail ? item(name, detail) : item(name, "/", `#${toSlug(name)}`);
          })}
        </Sidebar.Group>
      ))}
    </Sidebar.Content>
  );
}
