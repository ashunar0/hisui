import { Icon, ToggleGroup } from "@hisui-ui/react";
import { Bold, Italic, Underline } from "lucide-react";

export default function IconItems() {
  return (
    <ToggleGroup.Root multiple aria-label="文字の書式">
      <ToggleGroup.Item value="bold" label="太字">
        <Icon>
          <Bold />
        </Icon>
      </ToggleGroup.Item>
      <ToggleGroup.Item value="italic" label="斜体">
        <Icon>
          <Italic />
        </Icon>
      </ToggleGroup.Item>
      <ToggleGroup.Item value="underline" label="下線">
        <Icon>
          <Underline />
        </Icon>
      </ToggleGroup.Item>
    </ToggleGroup.Root>
  );
}
