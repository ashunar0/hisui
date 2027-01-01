import { Button, Icon, IconButton, Tooltip } from "../../../../lib/library/ui";
import { Pencil } from "../../../shared/icons";

export const TooltipSample = () => (
  <div class="row">
    <Tooltip.Root>
      <Tooltip.Trigger asChild>
        <IconButton emphasis="outline" label="編集">
          <Icon>
            <Pencil />
          </Icon>
        </IconButton>
      </Tooltip.Trigger>
      <Tooltip.Content>編集</Tooltip.Content>
    </Tooltip.Root>
    <Tooltip.Root>
      <Tooltip.Trigger asChild>
        <Button emphasis="outline">再計算</Button>
      </Tooltip.Trigger>
      <Tooltip.Content>消費税と合計金額を計算し直します。</Tooltip.Content>
    </Tooltip.Root>
  </div>
);
