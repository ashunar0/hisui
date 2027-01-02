import { signal } from "hono/jsx/signal";
import { Table } from "@hisui-ui/hono";

const expenses = [
  { name: "旅費交通費", amount: 48200 },
  { name: "消耗品費", amount: 12650 },
  { name: "通信費", amount: 31900 },
];

const direction = signal<"asc" | "desc">("desc");

export default function Sort() {
  const sign = direction.value === "asc" ? 1 : -1;
  const rows = expenses.toSorted((a, b) => (a.amount - b.amount) * sign);
  return (
    <Table.Root aria-label="経費">
      <Table.Header>
        <Table.Row>
          <Table.Head>勘定科目</Table.Head>
          <Table.SortableHead
            numeric
            direction={direction}
            onSort={() => (direction.value = direction.value === "asc" ? "desc" : "asc")}
          >
            金額
          </Table.SortableHead>
        </Table.Row>
      </Table.Header>
      <Table.Body>
        {rows.map(({ name, amount }) => (
          <Table.Row key={name}>
            <Table.RowHeader>{name}</Table.RowHeader>
            <Table.Cell numeric>{amount.toLocaleString("ja-JP")}</Table.Cell>
          </Table.Row>
        ))}
      </Table.Body>
    </Table.Root>
  );
}
