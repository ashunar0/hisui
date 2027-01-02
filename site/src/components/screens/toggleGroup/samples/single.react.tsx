import { ToggleGroup } from "@hisui-ui/react";

export default function Single() {
  return (
    <ToggleGroup.Root aria-label="期間">
      <ToggleGroup.Item value="this-month">今月</ToggleGroup.Item>
      <ToggleGroup.Item value="last-month">先月</ToggleGroup.Item>
      <ToggleGroup.Item value="this-year">今年度</ToggleGroup.Item>
    </ToggleGroup.Root>
  );
}
