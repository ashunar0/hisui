"use client";

import { useState } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { Table } from "@/components/ui/table";

const EXPENSES = [
  { id: "EX-1042", department: "営業部", amount: 12800 },
  { id: "EX-1043", department: "開発部", amount: 4300 },
  { id: "EX-1044", department: "人事部", amount: 960 },
];

export default function TableSelectionDemo() {
  const [selected, setSelected] = useState<string[]>(["EX-1043"]);
  return (
    <Table.Root emphasis="outline">
      <Table.Header>
        <Table.Row>
          <Table.Head fit>選択</Table.Head>
          <Table.Head fit>申請番号</Table.Head>
          <Table.Head>部署</Table.Head>
          <Table.Head numeric>金額</Table.Head>
        </Table.Row>
      </Table.Header>
      <Table.Body>
        {EXPENSES.map(({ id, department, amount }) => {
          const checked = selected.includes(id);
          return (
            <Table.Row key={id} selected={checked}>
              <Table.Cell fit>
                <Checkbox.Root
                  checked={checked}
                  onCheckedChange={() =>
                    setSelected(
                      checked
                        ? selected.filter((other) => other !== id)
                        : [...selected, id],
                    )
                  }
                >
                  <Checkbox.HiddenInput aria-label={`${id} を選択`} />
                  <Checkbox.Control>
                    <Checkbox.Indicator />
                  </Checkbox.Control>
                </Checkbox.Root>
              </Table.Cell>
              <Table.RowHeader fit>{id}</Table.RowHeader>
              <Table.Cell>{department}</Table.Cell>
              <Table.Cell numeric>{amount.toLocaleString()}円</Table.Cell>
            </Table.Row>
          );
        })}
      </Table.Body>
    </Table.Root>
  );
}
