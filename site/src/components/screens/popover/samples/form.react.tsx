import { Actions, Button, Field, Popover } from "@hisui-ui/react";

export default function Form() {
  return (
    <Popover.Root positioning={{ placement: "bottom-start" }}>
      <Popover.Trigger asChild>
        <Button variant="outline">金額で絞り込み</Button>
      </Popover.Trigger>
      <Popover.Content aria-label="金額で絞り込み">
        <div style={{ display: "grid", gap: "1rem" }}>
          <Field.Root>
            <Field.Label>下限</Field.Label>
            <Field.Input inputMode="numeric" />
          </Field.Root>
          <Field.Root>
            <Field.Label>上限</Field.Label>
            <Field.Input inputMode="numeric" />
          </Field.Root>
          <Actions>
            <Popover.CloseTrigger asChild>
              <Button size="sm">適用</Button>
            </Popover.CloseTrigger>
          </Actions>
        </div>
      </Popover.Content>
    </Popover.Root>
  );
}
