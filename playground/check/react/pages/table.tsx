// Table
import { useState, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Table, useTableSort } from "@/components/ui/table";

const ROWS = [
  { name: "B", seats: 2 },
  { name: "A", seats: 3 },
  { name: "C", seats: 1 },
];

function Sortable() {
  const [rows, setRows] = useState(ROWS);
  const { sortKey, direction, toggle, sortedRows } = useTableSort(rows, {
    accessors: { name: (row) => row.name, seats: (row) => row.seats },
    defaultKey: "seats",
    defaultDirection: "desc",
  });
  return (
    <>
      <Table.Root striped size="sm" emphasis="outline" stickyHeader>
        <Table.Header>
          <Table.Row>
            {(["name", "seats"] as const).map((key) => (
              <Table.SortableHead
                key={key}
                active={sortKey === key}
                direction={direction}
                onToggle={() => toggle(key)}
              >
                {key}
              </Table.SortableHead>
            ))}
            <Table.Head>固定</Table.Head>
          </Table.Row>
        </Table.Header>
        <Table.Body>
          {sortedRows.map((row) => (
            <Table.Row key={row.name}>
              <Table.Cell>{row.name}</Table.Cell>
              <Table.Cell>{row.seats}</Table.Cell>
              <Table.Cell />
            </Table.Row>
          ))}
        </Table.Body>
        <Table.Footer>
          <Table.Row>
            <Table.Cell colSpan={3}>合計</Table.Cell>
          </Table.Row>
        </Table.Footer>
      </Table.Root>
      <Button onClick={() => setRows([...rows, { name: `${rows.length}`, seats: rows.length }])}>
        追加
      </Button>
    </>
  );
}

function Unsorted() {
  const { sortKey, direction, toggle, sortedRows } = useTableSort(ROWS, {
    accessors: { name: (row) => row.name },
  });
  return (
    <>
      <Button onClick={() => toggle("name")}>name</Button>
      <output>{`${sortKey} ${direction} ${sortedRows.map((row) => row.name)}`}</output>
    </>
  );
}

const cases: Record<string, ReactNode> = {
  sortable: <Sortable />,
  unsorted: <Unsorted />,
};

export default function Page({ name }: { name: string }) {
  return cases[name];
}
