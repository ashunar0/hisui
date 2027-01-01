import { Badge, Card, Link } from "../../../lib/library/ui";
import { linkTo } from "../../../lib/theme";
import { detailPath, groups, toSlug, type ComponentName } from "../../../lib/catalog";
import "./home.css";
import { samples } from "./samples";

/** 横幅が必要な見本。1 行に 1 つだけ表示する */
const wide = new Set<ComponentName>(["Button", "Table", "Card", "AppShell"]);

function Item({ name }: { name: ComponentName }) {
  const Sample = samples[name];
  const path = detailPath(name);
  return (
    <Card.Root id={toSlug(name)} class={wide.has(name) ? "gallery-wide" : undefined}>
      <div class="gallery-title">
        <Card.Title>{name}</Card.Title>
        {path && (
          <Link href={linkTo(path)} aria-label={`${name} の詳細`}>
            詳細
          </Link>
        )}
      </div>
      <Card.Body>
        <Sample />
      </Card.Body>
    </Card.Root>
  );
}

export function Home() {
  return (
    <div class="gallery-page">
      <h1>コンポーネント一覧</h1>
      {groups.map(({ label, names, reactOnly }) => (
        <section key={label} aria-labelledby={`group-${label}`}>
          <h2 id={`group-${label}`}>{label}</h2>
          <div class="gallery">
            {names.map((name) => (
              <Item key={name} name={name} />
            ))}
            {reactOnly.map((name) => (
              <Card.Root key={name} id={toSlug(name)} class="gallery-name-only">
                <div class="gallery-title">
                  <Card.Title>{name}</Card.Title>
                  <Badge>React のみ</Badge>
                </div>
              </Card.Root>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
