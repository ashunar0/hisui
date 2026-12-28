"use client";

import { Table } from "@/components/ui/table";

export default function TableEmptyDemo() {
  return (
    <Table.Root emphasis="outline">
      <Table.Header>
        <Table.Row>
          <Table.Head>申請番号</Table.Head>
          <Table.Head>部署</Table.Head>
          <Table.Head numeric>金額</Table.Head>
        </Table.Row>
      </Table.Header>
      <Table.Body>
        <Table.Row empty>
          <Table.Cell colSpan={3}>該当する申請はありません</Table.Cell>
        </Table.Row>
      </Table.Body>
    </Table.Root>
  );
}
