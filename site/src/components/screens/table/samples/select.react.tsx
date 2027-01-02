import { useState } from "react";
import { Checkbox, Table } from "@hisui-ui/react";

const clients = ["サンプル商事", "見本製作所", "例示物流"];

export default function Select() {
  const [selected, setSelected] = useState(["見本製作所"]);

  const toggle = (name: string) => {
    setSelected(
      selected.includes(name) ? selected.filter((other) => other !== name) : [...selected, name],
    );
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
          <Table.Row key={name} selected={selected.includes(name)}>
            <Table.Cell fit>
              <Checkbox
                aria-label={`${name} を選択`}
                checked={selected.includes(name)}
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
