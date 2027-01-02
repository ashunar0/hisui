import { useState } from "react";
import { Actions, Button, Steps } from "@hisui-ui/react";

const names = ["ファイル選択", "内容確認", "完了"];

export default function Basic() {
  const [step, setStep] = useState(1);

  return (
    <>
      <Steps steps={names} step={step}>
        <Steps.Content index={0}>取り込むファイルを選択してください。</Steps.Content>
        <Steps.Content index={1}>24 件の明細を取り込みます。</Steps.Content>
        <Steps.Content index={2}>明細を取り込みました。</Steps.Content>
      </Steps>
      <Actions>
        <Button variant="outline" disabled={step === 0} onClick={() => setStep(step - 1)}>
          戻る
        </Button>
        <Button disabled={step === names.length - 1} onClick={() => setStep(step + 1)}>
          次へ
        </Button>
      </Actions>
    </>
  );
}
