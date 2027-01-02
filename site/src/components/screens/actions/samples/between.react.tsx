import { Actions, Button } from "@hisui-ui/react";

export default function Between() {
  return (
    <Actions align="between">
      <Button variant="outline">戻る</Button>
      <Button>次へ</Button>
    </Actions>
  );
}
