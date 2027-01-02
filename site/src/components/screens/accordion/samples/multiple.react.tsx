import { Accordion } from "@hisui-ui/react";

export default function Multiple() {
  return (
    <Accordion.Root multiple defaultValue={["status", "client"]}>
      <Accordion.Item value="status">
        <Accordion.ItemTrigger>ステータス</Accordion.ItemTrigger>
        <Accordion.ItemContent>承認待ち・送付済み</Accordion.ItemContent>
      </Accordion.Item>
      <Accordion.Item value="client">
        <Accordion.ItemTrigger>取引先</Accordion.ItemTrigger>
        <Accordion.ItemContent>サンプル商事</Accordion.ItemContent>
      </Accordion.Item>
    </Accordion.Root>
  );
}
