import { Icon, IconButton, Tooltip } from "@hisui-ui/react";
import { Pencil } from "lucide-react";

export default function IconTooltip() {
  return (
    <Tooltip.Root>
      <Tooltip.Trigger asChild>
        <IconButton variant="outline" label="編集">
          <Icon>
            <Pencil />
          </Icon>
        </IconButton>
      </Tooltip.Trigger>
      <Tooltip.Content>編集</Tooltip.Content>
    </Tooltip.Root>
  );
}
