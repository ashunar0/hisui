import { Actions, Button } from "@hisui-ui/hono";

export default function Between() {
  return (
    <Actions align="between">
      <Button variant="outline">戻る</Button>
      <Button>次へ</Button>
    </Actions>
  );
}
