import { Skeleton, Table } from "@hisui-ui/react";

export default function SkeletonTable() {
  return (
    <Table.Root aria-label="請求書（読み込み中）" aria-busy="true">
      <Table.Header>
        <Table.Row>
          <Table.Head>請求書番号</Table.Head>
          <Table.Head>取引先</Table.Head>
        </Table.Row>
      </Table.Header>
      <Table.Body>
        {[1, 2, 3].map((row) => (
          <Table.Row key={row}>
            <Table.Cell>
              <Skeleton text style={{ width: "5rem" }} />
            </Table.Cell>
            <Table.Cell>
              <Skeleton text style={{ width: "10rem" }} />
            </Table.Cell>
          </Table.Row>
        ))}
      </Table.Body>
    </Table.Root>
  );
}
