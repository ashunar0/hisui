import type { ReadonlySignal } from "hono/jsx/signal";
import { Badge, Table } from "../../../lib/library/ui";
import { InlineCode } from "./inlineCode";

type Row = {
  name: string;
  /** React 版で名前が違う場合 */
  reactName?: string;
  type: string;
  /** React 版で型が違う場合 */
  reactType?: string;
  default?: string;
  description?: string;
  signal?: boolean;
};

type AcceptsSignal<T> = [Extract<T, ReadonlySignal<unknown>>] extends [never] ? false : true;

/** コンポーネントの型にない名前や、signal を渡せるかどうかの間違いを、型エラーにする */
export type PropRow<Component> = Component extends (props: infer Props) => unknown
  ? RowOf<Props>
  : never;
type RowOf<Props> = {
  [Name in keyof Props & string]-?: Row & { name: Name } & (AcceptsSignal<Props[Name]> extends true
      ? { signal: true }
      : { signal?: false });
}[keyof Props & string];

export function PropsTable({ title, rows }: { title: string; rows: readonly Row[] }) {
  return (
    <Table.Root aria-label={`${title} の props`} pinnedColumns={1}>
      <Table.Header>
        <Table.Row>
          <Table.Head>名前</Table.Head>
          <Table.Head style={{ minWidth: "14rem" }}>型</Table.Head>
          <Table.Head>デフォルト</Table.Head>
          <Table.Head style={{ minWidth: "18rem" }}>説明</Table.Head>
        </Table.Row>
      </Table.Header>
      <Table.Body>
        {rows.map((row) => (
          <Table.Row key={row.name}>
            <Table.RowHeader>
              <code class="prop-name">{row.name}</code>
            </Table.RowHeader>
            <Table.Cell>
              <span class="row">
                <code>{row.type}</code>
                {row.signal && <Badge size="sm">signal 可</Badge>}
              </span>
            </Table.Cell>
            <Table.Cell fit>{row.default ? <code>{row.default}</code> : "—"}</Table.Cell>
            <Table.Cell>
              {row.description && <InlineCode text={row.description} />}
              {row.reactName && (
                <div class="react-difference">
                  React 版の名前は <code>{row.reactName}</code>
                </div>
              )}
              {row.reactType && (
                <div class="react-difference">
                  React 版の型は <code>{row.reactType}</code>
                </div>
              )}
            </Table.Cell>
          </Table.Row>
        ))}
      </Table.Body>
    </Table.Root>
  );
}
