import { signal } from "hono/jsx/signal";
import { Actions, Button, Steps } from "../../../../lib/library/ui";

const names = ["ファイル選択", "内容確認", "完了"];
const step = signal(1);

export const StepsSample = () => (
  <div class="stack">
    <Steps steps={names} step={step} />
    <Actions>
      <Button
        size="sm"
        emphasis="outline"
        onClick={() => (step.value = Math.max(step.value - 1, 0))}
      >
        戻る
      </Button>
      <Button size="sm" onClick={() => (step.value = Math.min(step.value + 1, names.length))}>
        次へ
      </Button>
    </Actions>
  </div>
);
