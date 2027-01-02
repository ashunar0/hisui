import { Actions, Button } from "@hisui-ui/react";

export default function Start() {
  return (
    <Actions align="start">
      <Button>条件を保存</Button>
      <Button variant="ghost">クリア</Button>
    </Actions>
  );
}
