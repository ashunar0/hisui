import { Badge, Table } from "@hisui-ui/react";

export default function Basic() {
  return (
    <Table.Root aria-label="請求書">
      <Table.Header>
        <Table.Row>
          <Table.Head>請求書番号</Table.Head>
          <Table.Head style={{ minWidth: "8rem" }}>取引先</Table.Head>
          <Table.Head>ステータス</Table.Head>
          <Table.Head numeric>金額</Table.Head>
        </Table.Row>
      </Table.Header>
      <Table.Body>
        <Table.Row>
          <Table.RowHeader fit>INV-0128</Table.RowHeader>
          <Table.Cell>サンプル商事</Table.Cell>
          <Table.Cell fit>
            <Badge tone="warning">承認待ち</Badge>
          </Table.Cell>
          <Table.Cell numeric fit>
            ¥1,280,000
          </Table.Cell>
        </Table.Row>
        <Table.Row>
          <Table.RowHeader fit>INV-0127</Table.RowHeader>
          <Table.Cell>見本製作所</Table.Cell>
          <Table.Cell fit>
            <Badge tone="success">入金済み</Badge>
          </Table.Cell>
          <Table.Cell numeric fit>
            ¥96,800
          </Table.Cell>
        </Table.Row>
      </Table.Body>
      <Table.Footer>
        <Table.Row>
          <Table.Cell colSpan={3}>合計</Table.Cell>
          <Table.Cell numeric>¥1,376,800</Table.Cell>
        </Table.Row>
      </Table.Footer>
    </Table.Root>
  );
}
