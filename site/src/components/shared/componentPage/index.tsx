import { toSlug, type ComponentName } from "../../../lib/catalog";
import { Breadcrumbs, Heading } from "../../../lib/library/ui";
import { linkTo } from "../../../lib/theme";
import "./componentPage.css";
import { Example } from "./example";
import { InlineCode } from "./inlineCode";
import { PropsTable } from "./propsTable";
import type { ExampleProps } from "./samples";

export type { PropRow } from "./propsTable";
export { defineSamples } from "./samples";

type Props = {
  name: ComponentName;
  /** 何をするコンポーネントか。似たコンポーネントがある場合は、使い分けも書く */
  description: string;
  examples: ExampleProps[];
  /** 使い方を間違えやすい点 */
  cautions?: string[];
  tables: (Parameters<typeof PropsTable>[0] & { note?: string })[];
};

/** コンポーネントの詳細ページ。見本、コード、props の表を並べる */
export function ComponentPage({ name, description, examples, cautions, tables }: Props) {
  const hasSignal = tables.some(({ rows }) => rows.some((row) => row.signal));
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
      <div class="component-heading">
        <Heading size="lg">{name}</Heading>
        <p class="component-description">
          <InlineCode text={description} />
        </p>
      </div>
      <section class="component-section">
        <Heading>見本</Heading>
        {examples.map((example) => (
          <Example key={example.title} {...example} />
        ))}
      </section>
      {cautions && (
        <section class="component-section">
          <Heading>注意点</Heading>
          <ul class="cautions">
            {cautions.map((caution) => (
              <li key={caution}>
                <InlineCode text={caution} />
              </li>
            ))}
          </ul>
        </section>
      )}
      {tables.length > 0 && (
        <section class="component-section">
          <Heading>props</Heading>
          <p class="example-note">
            <InlineCode text="Hono 版の `class`・`tabindex` などの属性は、React 版では `className`・`tabIndex` のように書きます。" />
            {hasSignal && "「signal 可」の props には、Hono 版では signal も指定できます。"}
          </p>
          {tables.map(({ title, note, rows }) => (
            <section key={title} class="example">
              <Heading size="sm">{title}</Heading>
              {note && (
                <p class="example-note">
                  <InlineCode text={note} />
                </p>
              )}
              {rows.length > 0 && <PropsTable title={title} rows={rows} />}
            </section>
          ))}
        </section>
      )}
    </div>
  );
}
