import { ToggleGroup } from "@hisui-ui/react";

export default function Multiple() {
  return (
    <ToggleGroup.Root multiple defaultValue={["waiting"]} aria-label="状態">
      <ToggleGroup.Item value="waiting">承認待ち</ToggleGroup.Item>
      <ToggleGroup.Item value="returned">差し戻し</ToggleGroup.Item>
      <ToggleGroup.Item value="approved">承認済み</ToggleGroup.Item>
    </ToggleGroup.Root>
  );
}
