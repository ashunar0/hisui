import { Breadcrumbs } from "../../../lib/library/ui";
import { linkTo } from "../../../lib/theme";
import { toSlug, type ComponentName } from "../../../lib/catalog";
import "./componentPage.css";
import { Example, type ExampleProps } from "./example";
import { PropsTable } from "./propsTable";

export type { PropRow } from "./propsTable";

type Props = {
  name: ComponentName;
  examples: ExampleProps[];
  tables: (Parameters<typeof PropsTable>[0] & { note?: string })[];
};

/** コンポーネントの詳細ページ。見本、コード、props の表を並べる */
export function ComponentPage({ name, examples, tables }: Props) {
  return (
    <div class="component-page">
      <Breadcrumbs>
        <Breadcrumbs.Item>
          <Breadcrumbs.Link href={linkTo("/", `#${toSlug(name)}`)}>
            コンポーネント一覧
          </Breadcrumbs.Link>
        </Breadcrumbs.Item>
        <Breadcrumbs.Item current>{name}</Breadcrumbs.Item>
      </Breadcrumbs>
      <h1>{name}</h1>
      <section class="component-section">
        <h2>見本</h2>
        {examples.map((example) => (
          <Example key={example.title} {...example} />
        ))}
      </section>
      <section class="component-section">
        <h2>props</h2>
        <p class="example-note">「signal 可」の props には、Hono 版では signal も指定できます。</p>
        {tables.map(({ title, note, rows }) => (
          <section key={title} class="example">
            <h3>{title}</h3>
            {note && <p class="example-note">{note}</p>}
            <PropsTable title={title} rows={rows} />
          </section>
        ))}
      </section>
    </div>
  );
}
