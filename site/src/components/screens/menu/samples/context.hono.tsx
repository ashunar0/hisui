import { signal } from "hono/jsx/signal";
import { Menu, Table } from "@hisui-ui/hono";

const invoices = [
  { id: "INV-0128", client: "サンプル商事" },
  { id: "INV-0127", client: "見本製作所" },
];

const target = signal<string | null>(null);
const message = signal("");

export default function Context() {
  return (
    <>
      <Menu.Root
        aria-label="請求書の操作"
        onTriggerValueChange={(details) => (target.value = details.value)}
        onSelect={() => (message.value = `${target.value} を複製しました`)}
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
