import { Button, Popover } from "../../../../lib/library/ui";

export const PopoverSample = () => (
  <div>
    <Popover.Root positioning={{ placement: "bottom-start" }}>
      <Popover.Trigger asChild>
        <Button emphasis="outline">締め日の説明</Button>
      </Popover.Trigger>
      <Popover.Content>
        <Popover.Title>締め日</Popover.Title>
        <Popover.Description>
          締め日を過ぎた請求書は、翌月分として集計されます。
        </Popover.Description>
      </Popover.Content>
    </Popover.Root>
  </div>
);
