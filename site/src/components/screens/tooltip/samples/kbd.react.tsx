import { Button, Kbd, Tooltip } from "@hisui-ui/react";

export default function KbdTooltip() {
  return (
    <Tooltip.Root>
      <Tooltip.Trigger asChild>
        <Button variant="outline">保存</Button>
      </Tooltip.Trigger>
      <Tooltip.Content>
        下書きとして保存 <Kbd>⌘</Kbd> <Kbd>S</Kbd>
      </Tooltip.Content>
    </Tooltip.Root>
  );
}
