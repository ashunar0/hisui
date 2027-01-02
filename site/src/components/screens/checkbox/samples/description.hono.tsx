import { Checkbox } from "@hisui-ui/hono";

export default function Description() {
  return (
    <Checkbox name="notify" description="申請が届いたときに送信します。">
      メールで通知する
    </Checkbox>
  );
}
