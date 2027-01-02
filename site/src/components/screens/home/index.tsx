import { detailPath, groups, toSlug, type ComponentName } from "../../../lib/catalog";
import { Card, Heading, Link } from "../../../lib/library/ui";
import { linkTo } from "../../../lib/theme";
import "./home.css";
import { samples } from "./samples";

/** 横幅が必要な見本。1 行に 1 つだけ表示する */
const wide = new Set<ComponentName>(["Button", "Table", "Card", "Splitter", "AppShell"]);

function Item({ name }: { name: ComponentName }) {
  const Sample = samples[name];
  return (
    <Card.Root id={toSlug(name)} class={wide.has(name) ? "gallery-wide" : undefined}>
      <div class="gallery-title">
        <Card.Title>{name}</Card.Title>
        <Link href={linkTo(detailPath(name))} aria-label={`${name} の詳細`}>
          詳細
        </Link>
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
      <Heading size="lg">コンポーネント一覧</Heading>
      {groups.map(({ label, names }) => (
        <section key={label} aria-labelledby={`group-${label}`}>
          <Heading id={`group-${label}`}>{label}</Heading>
          <div class="gallery">
            {names.map((name) => (
              <Item key={name} name={name} />
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
