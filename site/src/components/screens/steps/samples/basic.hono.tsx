import { signal } from "hono/jsx/signal";
import { Actions, Button, Steps } from "@hisui-ui/hono";

const names = ["ファイル選択", "内容確認", "完了"];

const step = signal(1);

export default function Basic() {
  return (
    <>
      <Steps steps={names} step={step}>
        <Steps.Content index={0}>取り込むファイルを選択してください。</Steps.Content>
        <Steps.Content index={1}>24 件の明細を取り込みます。</Steps.Content>
        <Steps.Content index={2}>明細を取り込みました。</Steps.Content>
      </Steps>
      <Actions>
        <Button
          variant="outline"
          disabled={step.value === 0}
          onClick={() => (step.value = step.value - 1)}
        >
          戻る
        </Button>
        <Button
          disabled={step.value === names.length - 1}
          onClick={() => (step.value = step.value + 1)}
        >
          次へ
        </Button>
      </Actions>
    </>
  );
}
