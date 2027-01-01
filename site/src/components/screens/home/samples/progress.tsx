import { Progress } from "../../../../lib/library/ui";

export const ProgressSample = () => (
  <div class="stack">
    <Progress label="明細を読み込み中" showValue value={40} />
    <Progress label="サーバーに接続中" value={null} />
  </div>
);
