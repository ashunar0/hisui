import { computed, signal } from "hono/jsx/signal";
import {
  Badge,
  Checkbox,
  Table,
  type BadgeTone,
  type SortDirection,
} from "../../../../lib/library/ui";

type Invoice = { id: string; client: string; tone: BadgeTone; status: string; amount: number };
const invoices: Invoice[] = [
  {
    id: "INV-0128",
    client: "株式会社サンプル商事",
    tone: "warning",
    status: "承認待ち",
    amount: 1280000,
  },
  { id: "INV-0127", client: "サンプル製作所", tone: "success", status: "入金済み", amount: 96800 },
  {
    id: "INV-0126",
    client: "サンプル物流株式会社",
    tone: "danger",
    status: "期限超過",
    amount: 452100,
  },
];
const yen = (value: number) => `¥${value.toLocaleString("ja-JP")}`;

const direction = signal<SortDirection>("desc");
const selected = signal(["INV-0127"]);

function Row({ invoice }: { invoice: Invoice }) {
  const isSelected = computed(() => selected.value.includes(invoice.id));
  return (
    <Table.Row selected={isSelected}>
      <Table.Cell>
        <Checkbox
          aria-label={`${invoice.id} を選択`}
          checked={isSelected}
          onChange={() =>
            (selected.value = isSelected.value
              ? selected.value.filter((id) => id !== invoice.id)
              : [...selected.value, invoice.id])
          }
        />
      </Table.Cell>
      <Table.RowHeader fit>{invoice.id}</Table.RowHeader>
      <Table.Cell>{invoice.client}</Table.Cell>
      <Table.Cell fit>
        <Badge tone={invoice.tone}>{invoice.status}</Badge>
      </Table.Cell>
      <Table.Cell numeric fit>
        {yen(invoice.amount)}
      </Table.Cell>
    </Table.Row>
  );
}

function Rows() {
  const sign = direction.value === "asc" ? 1 : -1;
  return (
    <>
      {invoices
        .toSorted((a, b) => (a.amount - b.amount) * sign)
        .map((invoice) => (
          <Row key={invoice.id} invoice={invoice} />
        ))}
    </>
  );
}

export const TableSample = () => (
  <Table.Root aria-label="請求書">
    <Table.Header>
      <Table.Row>
        <Table.Head>選択</Table.Head>
        <Table.Head>請求書番号</Table.Head>
        <Table.Head style={{ minWidth: "12rem" }}>取引先</Table.Head>
        <Table.Head>ステータス</Table.Head>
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
      <Rows />
    </Table.Body>
    <Table.Footer>
      <Table.Row>
        <Table.Cell colspan={4}>合計</Table.Cell>
        <Table.Cell numeric>
          {yen(invoices.reduce((total, { amount }) => total + amount, 0))}
        </Table.Cell>
      </Table.Row>
    </Table.Footer>
  </Table.Root>
);
