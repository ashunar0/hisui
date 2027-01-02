import { Button, Tooltip } from "@hisui-ui/react";

const placements = ["top", "right", "bottom", "left"] as const;

export default function Placement() {
  return (
    <>
      {placements.map((placement) => (
        <Tooltip.Root key={placement} positioning={{ placement }}>
          <Tooltip.Trigger asChild>
            <Button variant="outline">{placement}</Button>
          </Tooltip.Trigger>
          <Tooltip.Content>消費税と合計金額を再計算します</Tooltip.Content>
        </Tooltip.Root>
      ))}
    </>
  );
}
