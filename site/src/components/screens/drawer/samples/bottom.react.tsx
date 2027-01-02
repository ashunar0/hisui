import { Button, Drawer, RadioGroup } from "@hisui-ui/react";

export default function Bottom() {
  return (
    <Drawer.Root placement="bottom">
      <Drawer.Trigger asChild>
        <Button variant="outline">並べ替え</Button>
      </Drawer.Trigger>
      <Drawer.Content>
        <Drawer.Title>並べ替え</Drawer.Title>
        <Drawer.Body>
          <RadioGroup
            aria-label="並べ替え"
            defaultValue="due"
            items={[
              { label: "支払期限の近い順", value: "due" },
              { label: "発行日の新しい順", value: "issued" },
              { label: "金額の大きい順", value: "amount" },
            ]}
          />
        </Drawer.Body>
        <Drawer.Footer>
          <Drawer.CloseTrigger asChild>
            <Button>適用</Button>
          </Drawer.CloseTrigger>
        </Drawer.Footer>
      </Drawer.Content>
    </Drawer.Root>
  );
}
