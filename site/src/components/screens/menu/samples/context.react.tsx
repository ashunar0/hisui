import { useState } from "react";
import { Menu, Table } from "@hisui-ui/react";

const invoices = [
  { id: "INV-0128", client: "サンプル商事" },
  { id: "INV-0127", client: "見本製作所" },
];

export default function Context() {
  const [target, setTarget] = useState<string | null>(null);
  const [message, setMessage] = useState("");

  return (
    <>
      <Menu.Root
        aria-label="請求書の操作"
        onTriggerValueChange={(details) => setTarget(details.value)}
        onSelect={() => setMessage(`${target} を複製しました`)}
      >
        <Table.Root aria-label="請求書">
          <Table.Body>
            {invoices.map(({ id, client }) => (
              <Menu.ContextTrigger key={id} value={id} asChild>
                <Table.Row>
                  <Table.RowHeader>{id}</Table.RowHeader>
                  <Table.Cell>{client}</Table.Cell>
                </Table.Row>
              </Menu.ContextTrigger>
            ))}
          </Table.Body>
        </Table.Root>
        <Menu.Content>
          <Menu.Item value="copy">複製</Menu.Item>
        </Menu.Content>
      </Menu.Root>
      <p role="status">{message}</p>
    </>
  );
}
