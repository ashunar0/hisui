import { Collapsible } from "@hisui-ui/react";

export default function Basic() {
  return (
    <Collapsible.Root>
      <Collapsible.Trigger>振込手数料について</Collapsible.Trigger>
      <Collapsible.Content>
        振込手数料は、請求金額から差し引かずにお支払いください。
      </Collapsible.Content>
    </Collapsible.Root>
  );
}
