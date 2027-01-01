import { Actions, Button } from "../../../../lib/library/ui";

export const ActionsSample = () => (
  <div class="stack">
    <Actions>
      <Button emphasis="outline">キャンセル</Button>
      <Button>保存</Button>
    </Actions>
    <Actions align="between">
      <Button emphasis="outline">戻る</Button>
      <Button>次へ</Button>
    </Actions>
  </div>
);
