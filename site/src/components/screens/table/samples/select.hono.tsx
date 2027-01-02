import { signal } from "hono/jsx/signal";
import { Checkbox, Table } from "@hisui-ui/hono";

const clients = ["サンプル商事", "見本製作所", "例示物流"];

const selected = signal(["見本製作所"]);

export default function Select() {
  const toggle = (name: string) => {
    selected.value = selected.value.includes(name)
      ? selected.value.filter((other) => other !== name)
      : [...selected.value, name];
  };
  return (
    <Table.Root aria-label="取引先">
      <Table.Header>
        <Table.Row>
          <Table.Head>選択</Table.Head>
          <Table.Head>取引先</Table.Head>
        </Table.Row>
      </Table.Header>
      <Table.Body>
        {clients.map((name) => (
          <Table.Row key={name} selected={selected.value.includes(name)}>
            <Table.Cell fit>
              <Checkbox
                aria-label={`${name} を選択`}
                checked={selected.value.includes(name)}
                onChange={() => toggle(name)}
              />
            </Table.Cell>
            <Table.RowHeader>{name}</Table.RowHeader>
          </Table.Row>
        ))}
      </Table.Body>
    </Table.Root>
  );
}
