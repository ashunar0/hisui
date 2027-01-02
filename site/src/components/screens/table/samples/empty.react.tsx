import { Table } from "@hisui-ui/react";

export default function EmptyTable() {
  return (
    <Table.Root aria-label="請求書">
      <Table.Header>
        <Table.Row>
          <Table.Head>請求書番号</Table.Head>
          <Table.Head>取引先</Table.Head>
          <Table.Head numeric>金額</Table.Head>
        </Table.Row>
      </Table.Header>
      <Table.Body>
        <Table.Empty colSpan={3}>該当する請求書がありません</Table.Empty>
      </Table.Body>
    </Table.Root>
  );
}
