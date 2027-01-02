import { Accordion } from "@hisui-ui/react";

export default function Basic() {
  return (
    <Accordion.Root defaultValue={["cancel"]}>
      <Accordion.Item value="cancel">
        <Accordion.ItemTrigger>送付した請求書は取り消せますか？</Accordion.ItemTrigger>
        <Accordion.ItemContent>
          取り消せます。取引先には、取り消しの通知が届きます。
        </Accordion.ItemContent>
      </Accordion.Item>
      <Accordion.Item value="edit">
        <Accordion.ItemTrigger>承認後に金額を変更できますか？</Accordion.ItemTrigger>
        <Accordion.ItemContent>変更できます。変更後に、再度承認が必要です。</Accordion.ItemContent>
      </Accordion.Item>
      <Accordion.Item value="export" disabled>
        <Accordion.ItemTrigger>CSV で出力できますか？（準備中）</Accordion.ItemTrigger>
        <Accordion.ItemContent>準備中です。</Accordion.ItemContent>
      </Accordion.Item>
    </Accordion.Root>
  );
}
