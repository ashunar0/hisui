import { Table } from "@hisui-ui/react";

const months = Array.from({ length: 12 }, (_, index) => `${index + 1}月`);
const departments = ["営業部", "経理部", "人事部", "総務部", "開発部", "情報システム部"];

export default function Scroll() {
  return (
    <Table.Root aria-label="部署ごとの経費" variant="outline" maxHeight="14rem" pinnedColumns={1}>
      <Table.Header>
        <Table.Row>
          <Table.Head fit>部署</Table.Head>
          {months.map((month) => (
            <Table.Head key={month} numeric fit>
              {month}
            </Table.Head>
          ))}
        </Table.Row>
      </Table.Header>
      <Table.Body>
        {departments.map((department, row) => (
          <Table.Row key={department}>
            <Table.RowHeader fit>{department}</Table.RowHeader>
            {months.map((month, column) => (
              <Table.Cell key={month} numeric fit>
                {(120000 + row * 8500 + column * 3200).toLocaleString("ja-JP")}
              </Table.Cell>
            ))}
          </Table.Row>
        ))}
      </Table.Body>
    </Table.Root>
  );
}
