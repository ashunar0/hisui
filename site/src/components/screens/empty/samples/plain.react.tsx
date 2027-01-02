import { Button, Card, Empty } from "@hisui-ui/react";

export default function Plain() {
  return (
    <Card.Root>
      <Empty.Root variant="plain">
        <Empty.Title>該当する請求書がありません</Empty.Title>
        <Empty.Actions>
          <Button variant="outline">条件を解除</Button>
        </Empty.Actions>
      </Empty.Root>
    </Card.Root>
  );
}
