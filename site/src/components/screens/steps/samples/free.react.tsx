import { Steps } from "@hisui-ui/react";

export default function Free() {
  return (
    <Steps steps={["基本情報", "振込先", "通知"]} linear={false} defaultStep={1}>
      <Steps.Content index={0}>会社名と住所を設定します。</Steps.Content>
      <Steps.Content index={1}>請求書に表示する口座を設定します。</Steps.Content>
      <Steps.Content index={2}>通知の送信先を設定します。</Steps.Content>
    </Steps>
  );
}
